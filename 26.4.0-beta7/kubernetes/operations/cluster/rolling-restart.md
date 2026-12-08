---
title: "Rolling Restart"
description: "Restart every storage node of a simplyblock cluster with a RollingRestart operation, one node or one failure domain at a time."
source: "https://docs.simplyblock.io/latest/kubernetes/operations/cluster/rolling-restart/"
---

# Rolling Restart

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

A rolling restart restarts every backend storage node of a cluster in batches, and waits for the cluster to finish
rebalancing before it moves on to the next batch. A batch is one storage node, or, on a cluster with enough failure
domains, the storage nodes of one failure domain, as described in [Batches](#batches). It is useful after a change to
the storage-node configuration, and after a new storage-node container image has been rolled out.

The operation is a `StorageClusterOps` with the action `RollingRestart`, like the other
[Storage Cluster Actions](cluster-actions.md).

```yaml title="Example of a rolling restart (rolling-restart.yaml)"
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageClusterOps
metadata:
  name: roll-simplyblock-cluster
  namespace: simplyblock
spec:
  clusterRef: simplyblock-cluster
  action: RollingRestart
```

```bash title="Starting a rolling restart of all storage nodes"
kubectl apply -f rolling-restart.yaml
```

## Refreshing the Storage Node Pod

By default, a rolling restart shuts each backend node down and restarts it, which leaves the storage-node pod on the
worker untouched. A pod that is already running keeps the image it started with.

Setting `spec.rollingRestart.refreshSNodeAPI` to `true` adds a pod replacement to every batch. The storage-node
pod is deleted after the backend node has been shut down and before it is restarted, the DaemonSet recreates it, and
the node comes back on the current image.

```yaml title="Example of a rolling restart that refreshes the storage-node pods"
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageClusterOps
metadata:
  name: roll-simplyblock-cluster-refresh
  namespace: simplyblock
spec:
  clusterRef: simplyblock-cluster
  action: RollingRestart
  rollingRestart:
    refreshSNodeAPI: true
```

This is the form used after a storage-node image change, as described in [Upgrading a Cluster](cluster-upgrade.md).

## Moving Nodes to New Images

Every restart of a rolling restart starts the node on its desired SPDK and SPDK proxy images. A node's desired image is
its own `spec.config.spdkImage`, else its cluster's `spec.storageNodes.spdkImage`, else the control plane's default,
and the SPDK proxy image resolves the same way. The `Images` column of `kubectl get storagenodes` shows whether a node
runs its desired images. It is empty while the control plane does not report the images a node runs.

`spec.rollingRestart.selection` decides which nodes are restarted:

| Selection   | Restarts                                                                                         |
|-------------|--------------------------------------------------------------------------------------------------|
| `All`       | Every node that is not being removed. This is the default.                                       |
| `OutOfDate` | Only the nodes not running their desired images, so a new operation continues where one stopped. |

```yaml title="Example of a rolling restart of the out-of-date nodes"
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageClusterOps
metadata:
  name: roll-simplyblock-cluster-out-of-date
  namespace: simplyblock
spec:
  clusterRef: simplyblock-cluster
  action: RollingRestart
  rollingRestart:
    refreshSNodeAPI: true
    selection: OutOfDate
```

An `OutOfDate` walk checks each node again when it reaches it. A node that runs its desired images by then, because
another operation restarted it, is passed over, listed in `status.rollingRestart.current`, and announced with a
`NodeCurrent` event. A cluster whose nodes all run their desired images succeeds at once. An `OutOfDate` walk fails
when the control plane reports the images of no node, because no node can be found out of date then, and the message
names `All` as the selection to use instead.

Whatever the selection, a walk stops when a node comes back on images other than the ones its restart asked for: the
operation fails with the image the node runs and the one expected, and an `ImageMismatch` warning is emitted. The nodes
after it stay on the images they run until the cause is found.

## Steps

When the operation starts, it lists the storage nodes of the cluster and writes their UUIDs, in the order they will be
restarted, to `status.rollingRestart.nodes`. On a cluster with failure domains, the nodes of one domain are listed
together. The list is not changed afterward: a node that joins the cluster during the walk is not restarted, and a
node that has left it, or whose removal has started, is skipped when the walk reaches it. A skipped node is listed in
`status.rollingRestart.skipped` and announced with a `NodeSkipped` event. `status.rollingRestart.nodeIndex` is the
position of the first node of the batch currently being restarted, and `status.rollingRestart.batchSize` is the number
of nodes in it.

Each batch passes through the steps below, tracked in `status.step.state`.

| Step               | Description                                                                                                      |
|--------------------|------------------------------------------------------------------------------------------------------------------|
| `CheckingPeers`    | The walk holds until every storage node outside the batch is `online`. Nothing is changed in this step.          |
| `ShuttingDownNode` | The backend shutdowns are requested one after another, and the step holds until every node of the batch is down. |
| `RefreshingPod`    | The storage-node pods on the workers of the batch are deleted. Only entered when `refreshSNodeAPI` is `true`.    |
| `AwaitingPod`      | The replacement pods are awaited until they are Ready. Only entered when `refreshSNodeAPI` is `true`.            |
| `RestartingNode`   | The backend restarts are requested together, and the step holds until every node of the batch is `online`.       |
| `Rebalancing`      | The step holds until the cluster reports that rebalancing has finished.                                          |

Once rebalancing is done, the index advances by the size of the batch, and the next batch starts at `CheckingPeers`.
The operation succeeds when the index reaches the end of the list. A cluster without storage nodes completes
immediately.

## Batches

A batch is a single storage node unless the cluster can afford a whole failure domain down at once. That is the case
when `spec.enableFailureDomains` is set on the `StorageCluster`, every storage node is assigned to a domain, the scheme
has at least one parity chunk, and there are more domains than a stripe has chunks, data and parity together, by at
least the fault tolerance of the cluster.
Each domain then holds one chunk of a stripe at most, enough domains stay online while one is down, and the batch is
the storage nodes of one failure domain. With a 2+1 scheme and a fault tolerance of one, that is four domains.

`spec.maxConcurrentWorkerRestarts` of the `StorageCluster` limits a batch as well. With the field set, a batch covers
that many workers of a failure domain at most, and the remaining nodes of the domain form the next batch. The storage
nodes of a multi-socket worker count as one worker. A cluster that does not set the field restarts the whole domain
together. A cluster created with a release in which the field had a default keeps the stored value `1`, and with it
batches of one worker, until the field is removed from its `StorageCluster`.

A batch can end early. When the control plane refuses the shutdown of a later node of a batch, or a storage node
outside the batch stops being `online` while the batch is being shut down, the batch ends at the nodes already down.
They are restarted, a `BatchShortened` warning is emitted, and the remaining nodes are walked afterward.

When the shutdown of the first node of a batch is refused, nothing is down. The request is repeated until the
30-minute deadline of `ShuttingDownNode`, and the operation then fails with `StepDeadlineExceeded`, with every node
still online. The step cannot be aborted while the request is repeated. The conditions under which the control plane
refuses a shutdown are listed in
[Shutting Down a Storage Node](../storage-nodes/shutting-down-a-storage-node.md#conditions-that-hold-or-refuse-a-shutdown).

Every call is skipped when the node is already where the call would put it, so a resumed operation does not shut down
or restart a node twice. A restart of the operator does not start the walk over, since the node list, the index, and
the step are persisted in the status of the operation.

## Holding for Peers

Taking a node down while a node outside its batch is already offline can exceed the fault tolerance of the cluster,
so every shutdown is gated on all storage nodes outside the batch being `online`. The check is made in `CheckingPeers`
for the batch and again before each shutdown of the batch. While a peer is not `online`, the walk holds, and a
`PeerNodeNotOnline` warning names the peers it waits for.

A storage node that is being [removed](../storage-nodes/removing-a-storage-node.md) is not restarted: the walk skips it
when it reaches it. Until the removal has finished, the node is not `online` either, so every batch it is not part of
holds for it. A removal that failed keeps holding the walk until the deadline of `CheckingPeers`, so the removal has
to be completed, or the walk aborted.

```bash title="Checking why a rolling restart holds"
kubectl get events -n simplyblock \
    --field-selector reason=PeerNodeNotOnline
```

`CheckingPeers` has a deadline of two hours. A walk that holds for longer fails with `StepDeadlineExceeded`, which
separates a cluster that is degraded for good from one that recovers on its own.

## Monitoring the Progress

```bash title="Watching the progress of a rolling restart"
kubectl get storageclusterops roll-simplyblock-cluster -n simplyblock -o wide -w
```

```bash title="Reading the position of the walk"
kubectl get storageclusterops roll-simplyblock-cluster -n simplyblock \
    -o jsonpath='{.status}' | jq '{phase, step, rollingRestart}'
```

```plain title="Example of the rolling restart status"
{
  "phase": "Running",
  "rollingRestart": {
    "batchSize": 1,
    "nodeIndex": 1,
    "nodes": [
      "114899a6-d708-499e-8051-bc9ca9713cf8",
      "82198a36-fcbb-43e3-949c-0260bf40f0ac",
      "707dd443-5d0e-470f-bdde-92f1238c4b01"
    ]
  },
  "step": {
    "deadline": "2026-09-25T14:52:10Z",
    "state": "Rebalancing"
  }
}
```

A `NodeRestarted` event is emitted for each restarted node when the walk advances past its batch.

## Aborting a Rolling Restart

A rolling restart can be aborted in `CheckingPeers` and in `Rebalancing`, where no node is down on behalf of the
operation. From `ShuttingDownNode` to `RestartingNode`, nodes of the batch are offline and the operation is the only
thing that brings them back, so an abort there is not honored, and the webhook refuses deleting the operation.

```bash title="Aborting a rolling restart"
kubectl patch storageclusterops roll-simplyblock-cluster -n simplyblock \
    --type=merge -p '{"spec": {"abort": true}}'
```

The abort takes effect at the next step boundary where it is allowed. A walk that holds in `CheckingPeers` on a
degraded cluster is the usual reason to abort one.

!!! warning
    A rolling restart takes one storage node or one failure domain down at a time, so the cluster runs degraded for
    the duration of each batch. The cluster has to tolerate that loss throughout, which the erasure coding scheme has
    to allow for. See [Erasure Coding](../../../deployment-preparation/erasure-coding-scheme.md).
