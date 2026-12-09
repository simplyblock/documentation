---
title: "Single-Node Seed Cluster"
description: "Create a simplyblock cluster that is activated with one storage node in the HA shape, and grow it to a fault-tolerant 1+1 cluster one node at a time."
weight: 10315
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

A single-node seed cluster is activated with one storage node and grown to a normal high-availability cluster by the
ordinary [expansion](expanding-storage-cluster.md), one node at a time. A cluster is usually activated only when it
holds the minimum number of storage nodes (the node floor) of its erasure coding scheme, which is three for 1+1. A seed
cluster serves volumes from its first node before the other nodes exist.

A typical use is a rolling migration, in which the hosts of a new cluster are still running the old system and are freed
one after another. The first host becomes the seed, volumes are moved onto it, the next host is freed and added, and so
on, until the cluster reaches the node floor.

A seed cluster is not a single-node cluster (`--is-single-node`, see
[One-Node Edge Clusters](../../../architecture/deployment-topologies/edge-clusters.md#one-node-edge-clusters)). A
single-node cluster is activated in a non-HA shape and never grows. A seed cluster keeps the HA shape from the start
and is meant to grow.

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

The seed node needs at least two data devices or partitions after the journal has been carved out of its devices. A
single RAID virtual drive or SAN LUN is sufficient when it is split into partitions.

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

Activation succeeds with the one node. The cluster keeps the HA shape: high-availability journaling stays on, with one
journal copy on the local node, and no secondary is assigned, since there is no other node to take the role. The status
`degraded` is reported from this point on, until the growth is complete (see
[While Growth Is Pending](#while-growth-is-pending)).

## Volumes in the Seed Phase

A volume created while the cluster has one node is served by that node only, whether its HA type is `default` or `ha`.
The volume is flagged as pending for HA. When the second node joins, every pending volume is converted to an `ha`
volume with the seed node as primary and the new node as secondary. No action on the volume is required.

A volume created explicitly with the HA type `single` is not flagged and stays a single volume.

## Growing the Cluster

The cluster grows with the ordinary expansion, using the option `--expansion` of the node addition. Each node is added
separately. The preconditions of an
[expansion](expanding-storage-cluster.md#preconditions) apply to every addition.

```bash title="Adding a storage node to a seed cluster by expansion"
{{ cliname }} storage-node add-node <CLUSTER_ID> <NODE_ADDR> <IFNAME> --expansion
```

Besides the integration of an ordinary expansion, the addition of a node to a seed cluster does the following:

1. **Journal growth:** A copy of the journal of every logical volume store that has fewer copies than required is added
   on the new node. The copy is added to the running journal in place, without stopping it, by the data-plane operation
   `jc_add_jm`. The copy is leveled by the normal journal replication, and the expansion waits until it is in sync.
2. **Secondary role:** The seed node's logical volume store gets its secondary on the new node, before the new node
   takes its own roles.
3. **Volume conversion:** The volumes that are pending for HA are converted to `ha` volumes, as described in
   [Volumes in the Seed Phase](#volumes-in-the-seed-phase).

The data is rebalanced onto the new node afterward by the migration tasks of the expansion, until the fault tolerance
of 1+1 is met. The rebalancing is the same as after any expansion.

During the addition of the third node, every logical volume store still runs its journal on two copies. The two-copy
journal mode therefore stays enabled until the third copies are in sync, so that the loss of one copy is tolerated.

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
    "target_nodes": 3,
    "jm_copies_pending": []
  }
}
```

The phase advances after every expansion that completes.

| Phase      | Meaning                                                                                                    |
|------------|------------------------------------------------------------------------------------------------------------|
| `seed`     | One storage node, no secondary. Volumes are served by the one node and are pending for HA.                 |
| `two_node` | Two storage nodes. Volumes are `ha`. The node floor is not reached yet.                                    |
| `complete` | The node floor (`target_nodes`) is reached and every journal holds its copies. The cluster is a normal HA. |

`jm_copies_pending` lists the nodes whose journals still miss a copy. The phase `complete` is only recorded when the
list is empty.

## While Growth Is Pending

As long as the phase is `seed` or `two_node`, the cluster is not fault tolerant. This is enforced as follows:

- **Status:** The status monitor reports the cluster as `degraded` and names the pending growth, for example
  `single-node seed growth pending: 2 of 3 nodes (phase two_node)`. The report ends when the phase is `complete`.
- **Legacy expansion:** `{{ cliname }} cluster complete-expand` is refused. It pairs new nodes with each other, whereas
  a seed grows one node at a time together with its journals. Nodes are added with `--expansion` instead.
- **Node removal:** The removal of a storage node is refused, and the refusal names the pending growth. The one or two
  members of the cluster hold every journal copy and every volume path, so the cluster has to be expanded to its node
  floor first.
