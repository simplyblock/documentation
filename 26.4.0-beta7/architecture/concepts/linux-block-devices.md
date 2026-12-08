---
title: "Linux Block Devices (lblk)"
description: "How simplyblock clusters use arbitrary Linux block devices, such as SAS or SATA SSDs and cloud volumes, instead of NVMe PCIe devices."
source: "https://docs.simplyblock.io/latest/architecture/concepts/linux-block-devices/"
---

# Linux Block Devices (lblk)

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Storage is onboarded by a simplyblock storage cluster as NVMe PCIe devices by default. At deployment,
NVMe controllers are detected on the PCI bus, unbound from the kernel driver, and attached natively to
the simplyblock storage plane container.

The Linux block device mode (`lblk`) is an alternative, cluster-global device mode. In it, any Linux
block device is accepted and no NVMe hardware is required at all: SAS or SATA SSDs behind an HBA,
virtualized disks (virtio, Xen), or cloud volumes such as EBS.

!!! info
    Linux block devices are attached through the kernel block layer, which adds latency compared with the native
    NVMe path. Where the lowest latency matters, local NVMe devices are recommended.

LUNs of an FC, iSCSI, or NVMe-oF storage array are used the same way in pass-through mode, see
[Storage Arrays](storage-arrays.md). In the [Unified DataStore](unified-datastore.md), the LUNs are instead created,
presented, and taken over by simplyblock itself.

## Device Modes

The device mode is chosen once, at cluster creation, and applies to every storage node in the
cluster:

| Mode             | Storage devices                  | Attachment                                     |
|------------------|----------------------------------|------------------------------------------------|
| `nvme` (default) | NVMe PCIe SSDs                   | SPDK native NVMe driver (kernel driver unbind) |
| `lblk`           | Any Linux disk-type block device | SPDK AIO bdev on top of the kernel block layer |

In `lblk` mode, devices can be selected at deploy time by their block device name (through an allow
list or a deny list) or by their serial number. The deployment process and cluster operations are
otherwise identical.

Because the devices remain owned by the Linux kernel in `lblk` mode, no kernel driver unbinding takes
place, and no device is ever claimed by the simplyblock storage plane PCI layer.

## Device Eligibility

A storage unit in `lblk` mode is either a whole disk or a partition. A block device is eligible for `lblk`
onboarding if all of the following hold:

- It is a whole disk or a partition, not a special device such as a loop, RAM, CD-ROM, or device-mapper device.
- It is not mounted. For a whole disk, no partition of it is mounted either.
- It is not held by another subsystem (LVM, MD RAID, or device-mapper).
- It is not the root disk.
- It is not read-only and reports a non-zero size.
- A whole disk is unpartitioned. A disk with an existing partition table is only accepted if it is explicitly
  force-formatted at node addition, which wipes the partition table and all filesystem signatures.

### Partitions

A partition can be used when the rest of its disk belongs to the operating system or other software:

- **Whole disks or partitions:** The devices of a storage node are either whole disks or partitions. A selection
  that names both is refused. The one exception is a [dedicated journal device](#journal), which is a whole disk also
  beside partitions.
- **One partition per disk:** At most one partition of each physical disk is used by simplyblock. The partitions of
  a disk fail together, while every device is counted as a failure unit of its own. A selection that names two
  partitions of one disk is refused.
- **Same size:** All partitions used by a storage node should have the same size.
- **Explicit selection:** Partitions are never selected automatically. They are named explicitly at storage node
  configuration, by a persistent name such as `/dev/disk/by-partuuid/<PARTUUID>` or by serial
  (`sn configure --lblk --blk-names` or `--blk-serials`).
- **Journal:** The journal is carved from the selected devices, or kept on a dedicated whole disk, see
  [Journal](#journal).

The automatic discovery of the Simplyblock Operator (`enableLogicalBlockDevices`) proposes whole disks by default and
refuses a disk that carries a partition table. With `blockDeviceUnit: Partitions`, it proposes partitions instead
and no whole disk: one partition of each disk, the largest, which has to be empty. With `enableJournalDevice` in
addition, one whole disk per worker is proposed beside the partitions, as the dedicated journal device.

A device that carries only what an earlier simplyblock cluster left on it is proposed again without wiping. This
applies to a partition with simplyblock data, and to a whole disk on which every partition is the journal or data
partition of an earlier cluster.

A device that a running process holds open is never proposed, whatever it carries. This keeps the devices of a
running storage node out of every run, including a run in another namespace that scans the same worker. The check
applies to each device on its own: a partition is still proposed when another partition of the same disk is in use.

### Journal

The journal of a storage node is carved from the node's own devices by default. Every selected device, a whole disk
or a partition, is split into a journal partition and a data partition when the storage node is configured. The
journal partitions of a node have the same size, 3 percent of the node's smallest device by default (`--jm-percent`)
and at least 2 GiB. A partition that is split keeps its number and its PARTUUID on the journal partition, so the name
it was selected by stays valid.

The journal partitions are mirrored: two devices form a mirror (RAID 1), and more devices form a mirror of striped
groups (RAID 0+1). The journal of a node with a single device is one partition and is not mirrored.

After a device has failed permanently and its data has been migrated, the mirror is rebuilt over the remaining
devices of the node and the journal is synchronized from the other storage nodes. The same happens when a device is
added to the node. A device that is only temporarily missing keeps its place, and its part of the mirror is rebuilt
when the device returns.

With a dedicated journal device (`--lblk-journal-device`, or `enableJournalDevice` in Kubernetes), the journal is on
one whole disk instead, and no device is split. In a node of whole disks, it is the smallest disk. In a node of
partitions, it is the one whole disk selected beside the partitions, which must not be larger than the smallest
partition. A dedicated journal device is not mirrored, and such a node needs at least two devices.

If a dedicated journal device is lost while its storage node runs, the node keeps serving, but its journal is marked
`unavailable`, a critical event names the device, and the node's health check fails. The node cannot be restarted
without its journal: a restart stops before it starts the node and reports the missing device, and the automatic
restart of the node waits until the device is back and then brings the node online. A journal device that does not
come back is replaced by removing the storage node and adding it again with a new device.

A storage node that was configured before the mirrored journal existed keeps its single journal partition.

## Device Identity

NVMe devices are re-identified across reboots and restarts by their PCIe address and serial number.
Linux block device names (`/dev/sdb`, `/dev/xvdc`) are not stable across reboots, so a serial-first
identity is used in `lblk` mode instead.

The primary identity is the device serial number (or WWN), persisted in the cluster database at node
addition and re-resolved against the live host inventory on every node restart. The stored device
name serves only as a fallback for devices that expose no serial, and a device without any hardware
serial is given a stable synthetic identifier at configuration time.

Renaming is therefore harmless. Two disks that swap kernel names after a reboot are still matched by
serial, and the storage stack is rebuilt on the correct disks.

A partition is identified by the serial of its disk, extended with `-part-` and the partition UUID, and is resolved
by its `/dev/disk/by-partuuid` path.

## Failure Detection and Handling

Device failure handling in `lblk` mode is at parity with the NVMe path. I/O errors on a device are
detected by the storage stack exactly as in NVMe mode and are fed into the same device state machine:
a device is marked unavailable after repeated errors, and a device that keeps failing is removed from
the cluster map, with its data rebuilt from redundancy onto the remaining devices by an automatic data
migration. A device that disappears from the host, through hot removal or a cloud volume detach, is
detected by inventory sweeps and handled like an NVMe hot-remove event.

Hung I/O is handled separately. An I/O timeout is enforced by the SPDK native NVMe driver, by which
stuck I/O is converted into failed I/O, but AIO bdevs have no such timeout. A control-plane hung-IO
watchdog is therefore added in `lblk` mode: a device whose I/O has made no progress for a sustained
window (30 seconds by default) is detected by queue-depth sampling and marked unavailable, entering
the same recovery machinery. The watchdog is the safety net for devices that hang without erroring,
because device stalls are typically converted into I/O errors by kernel-level SCSI and NVMe timeouts
well before it fires.

## Settings by Device Class

Some settings apply to one device class only. A cluster uses either NVMe devices or Linux block devices, so a
setting of the other class has no use in it.

| Setting                                                                | NVMe | Linux block devices |
|------------------------------------------------------------------------|------|---------------------|
| Discovery: `pcieAllowList`, `pcieDenyList`, `pcieModel`                | Yes  | No                  |
| Discovery: `enableLogicalBlockDevices` (selects the Linux block class) | No   | Yes                 |
| Discovery: `blockAllowList`, `blockDenyList`                           | No   | Yes                 |
| Discovery: `enablePartitionedDevices`                                  | Yes  | Yes                 |
| Discovery: `blockDeviceUnit` (whole disks or partitions)               | No   | Yes                 |
| Discovery: `driveSizeRange`                                            | Yes  | Yes                 |
| Device group: `devices.nvme` (PCI addresses)                           | Yes  | No                  |
| Device group: `devices.block` (device paths)                           | No   | Yes                 |
| Migration: `newSsdPcie`                                                | Yes  | No                  |
| CLI: `sn configure --lblk`, `--blk-names`, `--blk-serials`             | No   | Yes                 |
| SMART health telemetry                                                 | Yes  | No                  |

The discovery settings are the `spec.discover.deviceFilter` fields of an `OperatorOps` run and the `discovery.*`
Helm values, see [Create a Storage Cluster](../../kubernetes/installation/k8s-storage-plane.md#device-filters).

## Restrictions

The device mode is cluster-global and deploy-time only: `nvme` and `lblk` devices cannot be mixed
within one cluster, and the mode cannot be changed after cluster creation. In `lblk` mode,
the journal is carved from the devices of each storage node, unless a dedicated journal device is requested (see
[Journal](#journal)). A disk that already carries simplyblock data is never partitioned. Growing a node's device set
at restart time is not supported. A device whose block device has grown, such as a resized LUN, takes its new size
online (see [Operating on Storage Arrays](../../kubernetes/operations/cluster/storage-arrays.md#growing-the-luns)).

SMART health telemetry is not available for AIO-backed devices. Device-level performance depends on
the underlying block device and the kernel block layer, so higher latency than with SPDK-native NVMe
attachment is to be expected.
