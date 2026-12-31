---
title: "High Availability and Fault Tolerance"
description: "How simplyblock keeps volumes available through device, node, rack, and site failures: erasure coding, failover paths, the write journal, and replication."
weight: 20200
---
<!--
  SPDX-FileCopyrightText: 2025-2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Simplyblock protects data and keeps volumes available at every level, from a single device up to a whole site. No
component is a single point of failure: data, data paths, the storage nodes, and the control plane are all
redundant, and failures are handled automatically.

## Protection at a Glance

| Failure                             | Protection                                                                                     | Section                                                         |
|-------------------------------------|------------------------------------------------------------------------------------------------|-----------------------------------------------------------------|
| Device                              | Erasure coding, automatic detection of failing devices, and rebuild onto the remaining devices | [Device Failures](#device-failures)                             |
| Storage node                        | Erasure coding across nodes, and failover to a secondary (and tertiary) path                   | [Node Failures](#node-failures)                                 |
| Rack, cabinet, or availability zone | Failure domains, which spread data, journal copies, and failover paths across the domains      | [Failure Domains](#failure-domains)                             |
| Control plane                       | Replicated management services and database. The control plane is not in the I/O path          | [Control Plane](#control-plane)                                 |
| Storage cluster or site             | Asynchronous replication to another cluster, and backups to S3                                 | [Protection Beyond One Cluster](#protection-beyond-one-cluster) |

## Erasure Coding

Every stripe of data is split into data chunks and protected by parity chunks, written as `data+parity`, for
example, `2+1` or `4+2`. Each chunk of a stripe is stored on a different storage node, so the parity count is the
number of nodes (or devices) that can fail at the same time without data loss:

- **One parity chunk** (`1+1`, `2+1`, `4+1`) tolerates one failure.
- **Two parity chunks** (`1+2`, `2+2`, `4+2`) tolerate two failures.

Erasure coding needs far less extra capacity than keeping full copies. For example, `4+2` tolerates two failures
with 50% overhead, while three full copies would need 200%. See [Erasure Coding](concepts/erasure-coding.md) for the
supported schemes.

!!! info "Storage arrays and local RAID controllers"
    When simplyblock runs on the LUNs of a storage array (FC, iSCSI, or NVMe-oF), in
    [pass-through mode](concepts/storage-arrays.md) or as a [Unified DataStore](concepts/unified-datastore.md), or
    on the volumes of a local hardware RAID controller, single drive failures are already handled below
    simplyblock by the RAID of the array or controller. Simplyblock then does not need to protect against them and
    focuses on the failures the RAID cannot cover: the loss of an entire storage node, or of an entire array or
    controller with all of its LUNs.

    One parity chunk is therefore usually enough. RAID 5 below simplyblock combined with an `n+1` scheme, such as
    `4+1`, tolerates two failures, similar to RAID 6, at as little as 25% additional capacity overhead. Both kinds of
    devices are used through the [Linux block device mode](concepts/linux-block-devices.md).

!!! info "Superclusters and placement groups"
    The fault tolerance of a cluster is set by its erasure coding scheme and does not grow with the number of nodes,
    while the chance of more concurrent failures than the scheme tolerates does. A storage cluster therefore holds at
    most 32 storage nodes, and larger fleets are built as a [supercluster](deployment-topologies/superclusters.md) of
    several [placement groups](concepts/placement-groups.md).

    Each placement group is a complete storage cluster with its own erasure coding, failure domains, journal, and
    failover paths. A volume's data lives in exactly one placement group and is never spread across them, so each
    placement group also isolates its volumes from failures in the other placement groups. Even a failure beyond
    the tolerance of one placement group affects only the volumes placed in it. Volumes can be moved between
    placement groups online with a [relocation](concepts/relocation.md).

## Device Failures

The control plane watches every device and reacts before a failing device slows down or endangers the cluster:

- **Detection:** A device that returns I/O errors to a quorum of the other nodes is excluded cluster-wide, even if
  its own controller still reports it healthy. Devices are also checked through their SMART data, and devices whose
  latency falls behind the rest of the cluster are flagged as slow (see
  [Device Health](../kubernetes/operations/monitoring/device-health.md)).
- **Continued service:** Reads of the missing data are reconstructed from the remaining chunks, so volumes keep
  serving I/O.
- **Rebuild:** When a device is failed, its data is rebuilt from parity onto the remaining devices of the cluster
  (failure migration), which restores full redundancy without a replacement device (see
  [Automatic Rebalancing](concepts/automatic-rebalancing.md)). A device that was only briefly unavailable is
  re-admitted automatically and catches up.

## Node Failures

Each logical volume is reachable over several NVMe-oF paths, one per storage node that serves it:

- **Primary:** Serves the I/O of the volume. Its path is the optimized one.
- **Secondary:** Holds a ready copy of the volume's metadata. Its path is non-optimized and takes over when the
  primary fails.
- **Tertiary:** A second standby with two parity chunks, so that the volume survives two node failures.

The host's NVMe multipathing uses the optimized path and switches to a standby path within seconds when the primary
fails, without any intervention (NVMe asymmetric namespace access, ANA). Because erasure coding places the data
chunks on other nodes, the new primary reads and writes the same data. When the failed node returns, it catches up
and takes its role back.

Writes are recorded in a distributed, high-availability write journal with copies on several nodes before they are
acknowledged, so a failover continues from a consistent state.

### Failover Paths and Network Paths

Simplyblock uses NVMe multipathing in two different ways, which complement each other:

| Paths                                                             | Purpose                                 | Path selection                                                                                          |
|-------------------------------------------------------------------|-----------------------------------------|---------------------------------------------------------------------------------------------------------|
| To different storage nodes (primary, secondary, tertiary)         | Survive node failures                   | Active/standby through ANA. Only the primary path carries I/O, so there is no load balancing.           |
| To the same storage node over several storage networks (optional) | Survive network failures, add bandwidth | Active/active. I/O is spread round-robin across the paths to the node that currently serves the volume. |

The network paths are optional. Storage nodes and hosts are then attached with several data interfaces, each in its
own VLAN, and every failover path is available on every network. This multiplies the connections, for example, four
connections with one failover path and two networks, or six with two failover paths. It is an alternative to link
aggregation (LACP, MLAG).

### Fault-Tolerance Tiers

After a node outage, the data of the lost node is rebuilt onto the remaining nodes (see
[Automatic Rebalancing](concepts/automatic-rebalancing.md)). How many storage nodes a cluster has beyond the chunks
of a stripe decides whether it keeps its full fault tolerance while that rebuild runs:

| Storage nodes                                  | Fault tolerance                                          | Cluster status after an outage             |
|------------------------------------------------|----------------------------------------------------------|--------------------------------------------|
| `data chunks + 2 × parity chunks` or more      | Full, also while the cluster rebalances                  | `active` as soon as the node is back       |
| From `data chunks + parity chunks`, below that | Full once the rebalancing after the outage has completed | `degraded` until the rebalancing completes |
| `data chunks + 1`, with two parity chunks      | Partial: one failure                                     | `degraded` until the cluster is expanded   |

A cluster can be activated with `data chunks + 1` storage nodes. With one parity chunk, that is already
`data chunks + parity chunks`. With two parity chunks, the cluster tolerates one failure only and reports `degraded`
until it is expanded to `data chunks + parity chunks` storage nodes.

- **Outages:** Every node outage within the fault tolerance reports the cluster `degraded`. An outage beyond it
  suspends the cluster.
- **Rebalancing:** Below `data chunks + 2 × parity chunks` storage nodes, the cluster stays `degraded` while it
  rebalances after an outage, even once every node is back. A planned shutdown or removal of an online storage node
  is refused during that time, so that a second outage does not meet data that is not yet fully protected. Only the
  rebalancing after an outage counts. The rebalancing onto added nodes or devices does not.
- **Failure domains:** The same tiers apply to [failure domains](concepts/failure-domains.md), counted in domains
  instead of nodes.
- **Data devices:** A cluster with at most one data device per node, such as the LUNs of a storage array or the
  volume of a local RAID controller, is judged by its data devices in the same way. A cluster needs at least
  `data chunks + 2 × parity chunks` data devices, or `data chunks + parity chunks` when its data devices are protected
  below simplyblock (`raid_devices`).

The weakest of nodes, failure domains, and data devices decides. The cluster reports the result in
`fault_tolerance_tier` (`full`, `full_after_rebalance`, or `partial`), the number of failures it tolerates in
`effective_fault_tolerance`, and the limiting resources in `fault_tolerance_reasons`.

### Small Clusters

A regular cluster needs at least three storage nodes. Smaller clusters, for example, at edge locations, are
supported with their own trade-offs (see [Edge Clusters](deployment-topologies/edge-clusters.md)):

- **One node:** Protects against device failures through erasure coding across the devices of the node, but not
  against the loss of the node itself.
- **Two nodes:** Each node takes over the volumes of the other. An arbiter decides which node keeps serving. When the
  two lose contact while both are alive, both are fenced by default. With host fencing, one node is kept and the hosts
  of the other node are fenced. Either way, a volume never has two writers.

## Failure Domains

Storage nodes can be grouped into [failure domains](concepts/failure-domains.md), such as racks, cabinets, or
availability zones. Simplyblock then spreads data chunks, journal copies, and failover paths across the domains, so
the cluster keeps serving I/O through the loss of a whole domain. With two parity chunks and enough domains, it also
survives one further node or device failure in another domain.

For example, a cluster spread across six racks with `4+2` survives the loss of one entire rack together with a node
or drive failure in another rack, at a capacity overhead of 50%.

The effect of racks, failure domains, placement groups, and erasure coding schemes on availability can be tried in the
[Fault Tolerance Simulator](fault-tolerance-simulator.md).

## Control Plane

The control plane runs as replicated pods: the management API with two replicas by default, and a FoundationDB
database with three coordinators by default. It survives the loss of a single pod or Kubernetes worker.

The control plane is not in the I/O path. Volumes keep serving I/O while it is unavailable. Only management
operations and automated recovery wait until it is back.

## Protection Beyond One Cluster

Erasure coding and failover protect against failures inside one storage cluster. Against the loss of a whole
cluster or site, simplyblock offers:

- **Asynchronous replication:** Volumes are replicated to a second storage cluster at an interval of one minute or
  more, sending only the changes since the last cycle. Volumes of a consistency group are replicated together. A
  failover promotes the replicated state on the target, and a failback returns to the original cluster after only
  the changes have been sent back. See [Asynchronous Replication](../kubernetes/operations/data-protection/asynchronous-replication.md).
- **Online cluster migration:** Volumes are moved to another cluster while their workloads keep running, with a
  short I/O freeze at the cutover. See
  [Online Cluster Migration](../kubernetes/operations/data-protection/online-cluster-migration.md).
- **Backups to S3:** Volumes are backed up incrementally to an S3-compatible object store, on a schedule with
  retention, and can be restored into the same or another cluster. See
  [Backup and Recovery](../kubernetes/operations/data-protection/backup-recovery.md).
- **Disaster recovery for applications:** Whole applications, their volumes together with their Kubernetes objects,
  are protected across sites with planned and unplanned failover. See
  [Disaster Recovery](../disaster-recovery/index.md).
