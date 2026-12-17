---
title: "Single-Node Seed Cluster"
description: "Create a simplyblock cluster that is activated with one storage node and grow it by expansion, one node at a time, to a fault-tolerant 1+1 cluster."
weight: 10315
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

A single-node seed cluster is activated with one storage node and grown by the ordinary
[expansion](expanding-storage-cluster.md), one node at a time. A cluster is usually activated only when it holds the
minimum number of storage nodes (the node floor) of its erasure coding scheme, which is three for 1+1. A seed cluster
serves volumes from its first node before the other nodes exist.

The cluster is not highly available before its third node. With one and with two nodes, volumes are served by their
primary node only, and every journal runs on its single local copy. Highly available operation on two nodes would be
the dual-node mode, whose failover needs the two-node arbitration, and a migration that passes through two nodes does
not take that on. The third node brings the journal copies and the secondaries, and the volumes become highly available.

A typical use is a rolling migration, in which the hosts of a new cluster are still running the old system and are freed
one after another. The first host becomes the seed, volumes are moved onto it, the next host is freed and added, and so
on, until the cluster reaches the node floor.

A seed cluster is not a single-node cluster (`--is-single-node`, see
[One-Node Edge Clusters](../../../architecture/deployment-topologies/edge-clusters.md#one-node-edge-clusters)). A
single-node cluster is activated in a non-HA shape and never grows. A seed cluster is meant to grow, and it is highly
available from its third node on.

## Requirements

A seed cluster is supported for the 1+1 erasure coding scheme with the HA type `ha` only. Cluster creation is
refused when `--single-node-seed` is combined with any of the following:

- `--is-single-node`
- an erasure coding scheme other than 1+1
- an `--ha-type` other than `ha`
- `--sync-replication`
- `--enable-failure-domain`
- `--multi-attach`
- `--stretched-control-plane`

### Data Devices

With one and with two nodes, the seed needs n+k data devices or partitions after the journal has been carved out of the
devices of the seed node, which is two for 1+1. A single RAID virtual drive or SAN LUN is sufficient when it is split
into partitions.

Below n+2k data devices in the cluster, which is three for 1+1, a device loss leaves no device for the lost chunk. The
device goes to `cannot_allocate`, and new writes fail until the device is replaced or the cluster grows. The cluster
status reports `degraded` with this reason while the cluster is in the seed phase.

## High Availability and Fault Tolerance

Two properties grow with the number of nodes, and they follow different rules.

- **High availability:** A secondary for every logical volume store, three journal copies, and failover need three
  nodes, for any erasure coding scheme and never more. The seed owns this property, and the phase is `seed` until the
  third node is in.
- **Data fault tolerance:** The number of lost nodes that a stripe survives follows the number of nodes against the
  erasure coding scheme, as on any cluster. It is described in the section Fault-Tolerance Tiers of
  [High Availability and Fault Tolerance](../../../architecture/high-availability-fault-tolerance.md). A seed with fewer
  than n+1 nodes has no fault tolerance.

For 1+1, both complete with the third node: the cluster becomes highly available, and n+2k is three nodes.

## Creating a Seed Cluster

The mode is set when the cluster is created and cannot be changed afterward. The erasure coding scheme and the HA type
default to 1+1 and `ha`, so `--single-node-seed` is the only option that is required in addition to the usual ones.

```bash title="Creating a single-node seed cluster"
{{ cliname }} cluster create \
    --data-chunks-per-stripe 1 \
    --parity-chunks-per-stripe 1 \
    --ha-type ha \
    --single-node-seed
```

The same setting is available as `single_node_seed` in the v1 and v2 management API. On Kubernetes, the CLI is run in
the `simplyblock-admin-control` pod (see
[Using the Control Plane Directly](../data-protection/online-cluster-migration.md#using-the-control-plane-directly)).
The first storage node is added and the cluster is activated as usual.

```bash title="Adding the first storage node and activating the cluster"
{{ cliname }} storage-node add-node <CLUSTER_ID> <NODE_ADDR> <IFNAME>
{{ cliname }} cluster activate <CLUSTER_ID>
```

Activation succeeds with the one node. High-availability journaling stays on, with the journal on its one local copy,
and no secondary is assigned, since there is no other node to take the role. The status `degraded` is reported from this
point on, until the growth is complete (see [While Growth Is Pending](#while-growth-is-pending)).

## Volumes in the Seed Phase

A volume created while the cluster has one or two nodes is served by its primary node only, whether its HA type is
`default` or `ha`. The volume is flagged as pending for HA. When the third node joins, every pending volume is converted
to an `ha` volume with its primary node unchanged and a secondary on another node. No action on the volume is required.

A volume created explicitly with the HA type `single` is not flagged and stays a single volume.

A node of a cluster with fewer than three nodes has no failover. When a node is lost, its volumes are offline until the
node returns.

## Growing the Cluster

The cluster grows with the ordinary expansion, using the option `--expansion` of the node addition. Each node is added
separately. The preconditions of an
[expansion](expanding-storage-cluster.md#preconditions) apply to every addition.

```bash title="Adding a storage node to a seed cluster by expansion"
{{ cliname }} storage-node add-node <CLUSTER_ID> <NODE_ADDR> <IFNAME> --expansion
```

Besides the integration of an ordinary expansion, the addition of a node to a seed cluster does the following:

1. **Second node:** The second node gets its own logical volume store, a primary without a secondary. Its journal runs
   on its single local copy, like the journal of the seed node. No journal copy is added, and the pending volumes stay
   single.
2. **Third node, journal copies:** Every existing journal gets its two missing copies, added in place to the running
   journal without stopping it, by the data-plane operation `jc_add_jm`. One copy is leveled by the normal journal
   replication before the next one is added, and the expansion waits until each copy is in sync. The journal of the
   third node takes its copies the regular way.
3. **Third node, secondaries:** The third node brings the secondary of every logical volume store, and the pending
   volumes are converted to `ha` volumes in the same expansion. From here on, an expansion is a regular one.

The data is rebalanced onto the new node afterward by the migration tasks of the expansion, as after any expansion.

While the new copies are leveled, a journal keeps writing on its leveled copies, so a journal with one copy keeps
serving until the new copies are in sync.

### Growth Phases

The growth is tracked in the `ha_growth` field of the cluster. A seed cluster also carries `single_node_seed: true`.

```bash title="Showing the growth state of a cluster"
{{ cliname }} cluster get <CLUSTER_ID>
```

```json title="Example excerpt of the cluster information of a seed cluster with one node"
{
  "single_node_seed": true,
  "ha_growth": {
    "phase": "seed",
    "ha_members": 3,
    "jm_copies_pending": []
  }
}
```

The phase advances after every expansion that completes.

| Phase      | Meaning                                                                                               |
|------------|-------------------------------------------------------------------------------------------------------|
| `seed`     | Fewer than three storage nodes. No secondary, single-copy journals, and volumes that are single.      |
| `complete` | Three storage nodes (`ha_members`) or more. Every journal holds its copies, and the volumes are `ha`. |

`jm_copies_pending` lists the nodes whose journals still miss a copy. It is empty for 1+1 once the third node is in.

## While Growth Is Pending

As long as the phase is `seed`, the cluster is not highly available. This is enforced as follows:

- **Status:** The status monitor reports the cluster as `degraded` and names the reason, for example
  `single-node seed: not highly available before its 3rd node (2 of 3)`. The warning described in
  [Data Devices](#data-devices) is appended while the cluster has fewer than n+2k data devices. The report ends when
  the phase is `complete`.
- **Legacy expansion:** `{{ cliname }} cluster complete-expand` is refused. It pairs new nodes with each other, whereas
  a seed grows one node at a time together with its journals. Nodes are added with `--expansion` instead.
- **Node removal:** The removal of a storage node is refused in the seed phase. The one or two nodes of the cluster
  hold every journal copy and every volume path. Shrinking a grown cluster back below three nodes is not supported.
