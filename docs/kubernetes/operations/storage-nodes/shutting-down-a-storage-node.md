---
title: "Shutting Down a Storage Node"
description: "Stop a single simplyblock storage node with a Shutdown operation of a StorageNodeOps resource, and learn the conditions under which it is held or refused."
weight: 10212
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

A shutdown stops one storage node and leaves the rest of the cluster serving I/O. The volumes whose primary the node
was are served through their failover paths until it returns. The operation succeeds once the node reports the status
`offline`.

```yaml title="Example of a node shutdown (shutdown-node.yaml)"
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageNodeOps
metadata:
  name: shutdown-worker-1
  namespace: simplyblock
spec:
  nodeRef: simplyblock-cluster-worker-1-0
  action: Shutdown
```

```bash title="Shutting down a single storage node"
kubectl apply -f shutdown-node.yaml
```

The operation runs the steps `Requesting` and `Awaiting`. A shutdown of a node that is already `offline` succeeds at
once without a call to the control plane.

## Conditions That Hold or Refuse a Shutdown

The operator does not hold a shutdown on the state of the cluster. The control plane decides: it validates a graceful
shutdown before it accepts it, and it refuses it while

- another storage node of the cluster is restarting,
- another storage node of the cluster is already shutting down,
- a restart task is open for this node,
- a migration task is open for this node, unless the cluster has an effective fault tolerance of two,
- a migration has left data without full fault tolerance, which the cluster reports as `degraded` with every storage
  node online,
- another storage node is not `online`, or a journal is still replicating, and the fault tolerance of the cluster has
  no room for one more node,
- the shutdown would leave the cluster below its minimum of online storage nodes, data devices, or failure domains,
- the node is `online`, the cluster has fewer than `data chunks + 2 × parity chunks` storage nodes or failure domains,
  and it still rebalances after an earlier outage (see
  [Fault-Tolerance Tiers](../../../architecture/high-availability-fault-tolerance.md#fault-tolerance-tiers)),
- the node is in a state other than `online`, `suspended`, or `down`, or
- the node itself is under a restart that the control plane is still driving.

A refusal is written to `status.message`, and the request is repeated until the two-minute deadline of the
`Requesting` step. An operation created while one of the conditions holds therefore proceeds on its own when the
condition clears in that time. Otherwise, it fails with `StepDeadlineExceeded`, and has to be created again.

!!! warning
    `spec.force: true` makes the control plane accept the shutdown although one of the conditions above holds, except
    a restart still being driven on the node itself. A forced shutdown on a cluster that reports data without full
    fault tolerance can make that data unavailable.

After it has accepted a shutdown, the control plane checks two more conditions and does not report a refusal back: the
cluster is in expansion, which `spec.force` overrides, or a volume migration runs on any storage node of the cluster,
which it does not. The node then stays where it is, and the operation fails with `StepDeadlineExceeded` once the 30
minutes of `Awaiting` have run out.

The node is brought back with [Restarting a Storage Node](restarting-a-storage-node.md). Taking a node out of the
cluster for good is [Removing a Storage Node](removing-a-storage-node.md). How an operation is tracked and cleaned up
is described in [Storage Node Actions](storage-node-actions.md).
