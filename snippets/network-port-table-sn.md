<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

| Service              | Direction       | Hosts            | Network | Port(s)                  | Protocol(s)             |
|----------------------|-----------------|------------------|---------|--------------------------|-------------------------|
| ICMP                 | ingress         | control          | Control | -                        | ICMP                    |
| storage-node-api     | ingress         | control          | Control | 5000                     | TCP                     |
| NVMf (client-target) | ingress         | client           | Storage | 4420-4499 <sup>(2)</sup> | TCP, UDP <sup>(1)</sup> |
| NVMf (internal)      | ingress, egress | storage          | Storage | 4420-4499 <sup>(2)</sup> | TCP, UDP <sup>(1)</sup> |
| storage-node-RPC     | ingress         | storage, control | Control | 4420-4499 <sup>(2)</sup> | TCP                     |

<span style="font-size: 0.8em;">
<sup>1</sup> The NVMf port range carries both transports. NVMe-oF/TCP uses it over TCP, NVMe-oF/RDMA
over UDP. Only the protocol of the transport in use has to be opened.<br>
<sup>2</sup> The NVMf ports and the RPC ports share one range, which starts at `nvmfBasePort` (default 4420). Each
storage node takes its RPC port, a port for its devices, and two ports for its logical volume store from it, so
4420-4499 covers about 20 storage nodes. Larger clusters use ports above 4499.
</span>
