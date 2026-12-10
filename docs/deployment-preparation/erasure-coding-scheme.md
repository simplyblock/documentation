---
title: "Fault Tolerance and Erasure Coding"
description: "Choose the erasure coding scheme and fault tolerance of a simplyblock cluster: supported schemes, minimum nodes, failure domains, small clusters, and arrays."
weight: 29975
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

The erasure coding scheme decides how many failures a storage cluster tolerates, how much capacity protection costs,
and how many storage nodes the cluster needs. It is chosen once, when the cluster is created, and applies to all
volumes of the cluster. How erasure coding works is explained in
[Erasure Coding](../architecture/concepts/erasure-coding.md).

## Supported Schemes

A scheme `k+m` splits data into `k` data chunks and adds `m` parity chunks, each on a different storage node:

- **FTT** (failures to tolerate) is the number of storage nodes that can fail at the same time without data loss
  (`m`).
- **Overhead** is the additional raw capacity stored on top of the usable data.
- **Minimum nodes** is the number of storage nodes a cluster can be activated with: `data chunks + 1`, and at least
  three. With two parity chunks, the cluster then tolerates one failure only, until it is expanded.
- **Full FTT** is the number of storage nodes for the full fault tolerance of the scheme: `data chunks + parity
  chunks`. After an outage, the cluster reports `degraded` until the rebuild onto the remaining nodes has completed.
- **Full FTT while rebalancing** is the number of storage nodes for the full fault tolerance during that rebuild as
  well: `data chunks + 2 × parity chunks`.

| Scheme | FTT | Overhead | IOPS and Latency | Minimum Nodes | Full FTT | Full FTT While Rebalancing |
|--------|-----|----------|------------------|---------------|----------|----------------------------|
| `1+0`  | 0   | 0%       | Very good        | 1             | 1        | 1                          |
| `1+1`  | 1   | 100%     | Excellent        | 3             | 3        | 3                          |
| `2+1`  | 1   | 50%      | Very good        | 3             | 3        | 4                          |
| `4+1`  | 1   | 25%      | Very good        | 5             | 5        | 6                          |
| `1+2`  | 2   | 200%     | Very good        | 3             | 3        | 5                          |
| `2+2`  | 2   | 100%     | Very good        | 3 (FTT 1)     | 4        | 6                          |
| `4+2`  | 2   | 50%      | Very good        | 5 (FTT 1)     | 6        | 8                          |

See [Fault-Tolerance Tiers](../architecture/high-availability-fault-tolerance.md#fault-tolerance-tiers) for how the
cluster status follows these numbers. The same numbers apply to the data devices of a cluster with at most one data
device per node. A cluster needs at least `data chunks + 2 × parity chunks` data devices, or `data chunks + parity
chunks` when its data devices are protected below simplyblock.

## Choosing the Scheme

1. **Failures to tolerate:** One parity chunk survives one node failure, and two parity chunks survive two. Two parity
   chunks also give every volume a second standby path (see
   [High Availability and Fault Tolerance](../architecture/high-availability-fault-tolerance.md)).
2. **Capacity:** Wider schemes cost less capacity. `4+1` and `4+2` have the lowest overhead for their fault tolerance.
3. **Performance:** `1+1` and `1+2` keep full copies, which gives the lowest latency and the fastest rebuilds. Wider
   schemes reconstruct lost data from parity.
4. **Cluster size:** The scheme sets the minimum number of nodes. Small clusters therefore use `1+1` or `2+1`, and
   larger clusters can use the wider schemes.

## Failure Domains

With [failure domains](../architecture/concepts/failure-domains.md), the chunks of a stripe are also spread across
racks or zones. Activation then requires at least `data chunks + 1` domains, and at least two, with an equal number
of hosts each. `4+1` and `4+2` therefore need five domains. As with nodes, `data chunks + parity chunks` domains give
the full fault tolerance once the rebuild after an outage has completed, and `data chunks + 2 × parity chunks`
domains also while it runs. How many whole domains a scheme survives depends on the number of domains, as shown in
[Failure Domains and Erasure Coding Schemes](../architecture/concepts/failure-domains.md#failure-domains-and-erasure-coding-schemes).

## Small Clusters

One-node and two-node [edge clusters](../architecture/deployment-topologies/edge-clusters.md) place the chunks on
different devices of a node instead. A one-node cluster supports every scheme with one data device per chunk, and a
two-node cluster uses `1+1`.

## Storage Arrays and RAID Controllers

A [Unified DataStore](unified-datastore.md) on storage array LUNs runs `1+0`, whatever scheme is stated. The
array's RAID protects the data, and the LUN of a failed storage node is taken over by a standby node.

On [storage array](../architecture/concepts/storage-arrays.md) LUNs in pass-through mode or volumes of a local RAID controller, the RAID
below simplyblock already handles drive failures. An `n+1` scheme, preferably `4+1`, is then sufficient: on top of RAID 5, it tolerates two
failures, similar to RAID 6, with as little as 25% additional overhead.
