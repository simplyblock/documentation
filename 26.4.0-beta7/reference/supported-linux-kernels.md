---
title: "Supported Linux Kernels"
description: "Supported Linux Kernels: Simplyblock is built upon NVMe over Fabrics. Hence, it requires a Linux kernel with NVMe and NVMe-oF support."
source: "https://docs.simplyblock.io/latest/reference/supported-linux-kernels/"
---

# Supported Linux Kernels

<!--
  SPDX-FileCopyrightText: 2025-2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Simplyblock is built upon NVMe over Fabrics. Hence, it requires a Linux kernel with NVMe and NVMe-oF support.

As a general rule, every Linux kernel 5.19 or later is expected to work, as long as the kernel modules for NVMe (`nvme`),
NVMe over Fabrics (`nvme-fabrics`), and NVMe over TCP (`nvme-tcp`) are available. In most cases, the latter two kernel
modules need to be loaded manually or persisted.

!!! note
    How to install and persist the `nvme-tcp` module on the client nodes that mount simplyblock volumes is described
    under [NVMe/TCP Initiator on Client Nodes](../kubernetes/installation/install-csi.md#nvmetcp-initiator-on-client-nodes).

The following kernels are known to be compatible and tested. Additional kernel versions may work, but are untested.

| OS                       | Linux Kernel                            | Prerequisite      |
|--------------------------|-----------------------------------------|-------------------|
| Red Hat Enterprise Linux | 4.18.0-xxx Kernel on x86_64             | modprobe nvme-tcp |
| Amazon Linux 2           | Kernel 5.10 AMI 2.0.20230822.0          | modprobe nvme-tcp |
| Amazon Linux 2023        | 2023.1.20230825.0 x86_64 HVM kernel-6.1 | modprobe nvme-tcp |

## Kernel Requirements for pNFS Clients

Nodes that mount [pNFS volumes](../kubernetes/usage/pnfs.md) need the pNFS block layout driver, built with
`CONFIG_PNFS_BLOCK` and usually loaded as the `blocklayoutdriver` module. It also serves the SCSI layout used by
simplyblock. The driver must support NVMe devices, which it finds through `/dev/disk/by-id/nvme-eui.` links created by
the CSI node plugin.

This depends on the kernel build, not on its version number. A node without it still mounts pNFS volumes, but routes
all of their data through the metadata server. How to check a node is described in
[Verifying the Direct Data Path](../kubernetes/usage/pnfs.md#verifying-the-direct-data-path).

| OS                           | Linux Kernel          | pNFS Client Support |
|------------------------------|-----------------------|---------------------|
| Linux                        | 6.11 and later        | Yes                 |
| Red Hat Enterprise Linux 9.8 | 5.14.0-687.13.1.el9_8 | Yes                 |
| Red Hat Enterprise Linux 9.7 | 5.14.0-611.13.1.el9_7 | Yes                 |
| Red Hat Enterprise Linux 9.6 | 5.14.0-570.21.1.el9_6 | Yes                 |
| Red Hat Enterprise Linux 9.5 | 5.14.0-503.22.1.el9_5 | No                  |
| Debian 13                    | 6.12.117+deb13-cloud  | Yes                 |
| Debian 12                    | 6.1.0-56-cloud        | No                  |
| Ubuntu 26.04 and 24.04       | 7.0.0-1017-gcp        | Yes                 |
| Ubuntu 22.04                 | 6.8.0-1073-gcp        | No                  |

The metadata server has no requirements on the host kernel beyond KVM, since it runs its own kernel inside a virtual
machine.

!!! warning
    Amazon Linux 2 and Amazon Linux 2023 have a bug with
    [NVMe over Fabrics Multipathing](../important-notes/terminology.md#multipathing). That means that NVMe over Fabrics on any Amazon Linux operates in a degraded
    state with the risk of connection outages. As an alternative, multipathing must be configured using the Linux Device
    Manager (dm) via DM-MPIO. Use the following DM-MPIO configuration:

    ```plain
    cat /etc/multipath.conf
    defaults {
        polling_interval 1
        user_friendly_names yes
        find_multipaths yes
        enable_foreign nvme
        checker_timeout 3
        failback immediate
        max_polling_interval 3
        detect_checker yes
    }

    devices {
        device {
            vendor "NVMe"
            product ".*"
            path_grouping_policy group_by_prio
            path_selector "service-time 0"
            failback "immediate"
            no_path_retry "queue"
            hardware_handler "1 ana"
        }
    }

    blacklist {
    }
    ```
