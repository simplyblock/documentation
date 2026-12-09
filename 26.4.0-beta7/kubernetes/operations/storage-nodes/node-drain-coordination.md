---
title: "Coordinated Worker Node Drain"
description: "How the Simplyblock Operator protects storage availability with a HostMaintenance operation when a Kubernetes worker is cordoned and drained."
source: "https://docs.simplyblock.io/latest/kubernetes/operations/storage-nodes/node-drain-coordination/"
---

# Coordinated Worker Node Drain

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

When a Kubernetes worker is cordoned or drained, for example, during a rolling OS upgrade, the Simplyblock Operator
takes the storage node on that worker down gracefully, lets the drain proceed, and brings the node back once the
worker returns. The sequence is a `StorageNodeOps` with the action `HostMaintenance`, which the operator raises on its
own. No manual intervention is required.

This is a temporary absence, after which the storage node returns to the same worker. Taking a node out of the
cluster for good is a different operation, described in [Removing a Storage Node](removing-a-storage-node.md).

## How It Is Triggered

The operator watches the Kubernetes nodes. When the worker of a registered storage node is cordoned, it creates a
`StorageNodeOps` named `<storage-node>-maintenance` with the action `HostMaintenance`, owned by the `StorageNode`. A
worker that hosts several storage nodes gets one operation per node.

```bash title="Cordoning and draining a worker"
kubectl cordon worker-1.example.com
kubectl drain worker-1.example.com --ignore-daemonsets --delete-emptydir-data
```

```bash title="Following the maintenance window"
kubectl get storagenodeops simplyblock-cluster-worker-1-0-maintenance -n simplyblock -o wide -w
```

A `HostMaintenance` operation can also be created by hand, and it then behaves identically, which is useful for
testing the flow without cordoning anything.

The operator raises the operation only if no object named `<storage-node>-maintenance` exists yet. Once the worker is
schedulable again, the operator deletes a finished maintenance record, so the next cordon raises a new window. A window
that is still waiting in `Holding` when the worker is uncordoned is called off and ends as `Aborted`.

## Steps

| Step           | Deadline   | Description                                                                                                 |
|----------------|------------|-------------------------------------------------------------------------------------------------------------|
| `Holding`      | 6 hours    | Waits for a maintenance slot. The eviction of the storage-node pod is already blocked while it waits.       |
| `ShuttingDown` | 15 minutes | Blocks the eviction of the storage-node pod with a `PodDisruptionBudget`, then shuts the backend node down. |
| `Releasing`    | 15 minutes | Relaxes the budget, so that the drain can evict the pod, and waits until the pod is gone.                   |
| `AwaitingHost` | 4 hours    | Waits until the worker is uncordoned and its storage-node API answers again after the reboot.               |
| `Restarting`   | 45 minutes | Restarts the backend node, and waits until it is `online`.                                                  |
| `Cleanup`      | 5 minutes  | Removes the disruption budgets the window put in place.                                                     |

The `PodDisruptionBudget` runs backward from the usual one. It allows no disruption and is created before the
shutdown, so that `kubectl drain` blocks on the storage-node pod while the backend node is being taken down
gracefully. Relaxing it in `Releasing` is what lets the drain proceed. On a hyper-converged worker, the operator also
protects its own pod in the same way until `Releasing`, so that the drain cannot evict the operator before the storage
node is safely offline.

`spec.force` of the operation applies to the restart in `Restarting`. `spec.reattachVolume` has no effect, since the
node returns to the same host.

!!! note
    If the worker is not back and uncordoned within the four hours of `AwaitingHost`, the operation fails and the
    node stays offline. It is then recovered with a [Restart](restarting-a-storage-node.md) once the worker is back.

## Concurrent Maintenance Windows

How many workers may be in maintenance at the same time is decided in `Holding` by two limits, which are applied
separately. The stricter one decides. A window that has to wait holds in `Holding` with a `MaintenanceQueued` event,
whose message names the limit, and it continues once the limit allows it.

| Limit                         | Field                              | Counted in                               | Description                                                                         |
|-------------------------------|------------------------------------|------------------------------------------|-------------------------------------------------------------------------------------|
| What the storage can afford   | `status.maxFaultTolerance`         | Failure domains, or workers without them | Reported by the control plane from the erasure coding scheme. It is not configured. |
| What the cluster owner allows | `spec.maxConcurrentWorkerRestarts` | Workers                                  | Optional, minimum `1`, no default. A cluster that sets none has no such limit.      |

A window that has passed `Holding` counts toward both limits. The storage nodes of a multi-socket worker are one
worker, so they go into maintenance together and count once. A failure domain or worker that is down for another
reason, because a storage node failed or a device is out of service, counts toward what the storage can afford as
well.

`spec.maxConcurrentWorkerRestarts` exists for the sake of whatever else runs on the workers. It only narrows what the
storage can afford and never widens it. `status.maxConcurrentWorkerRestarts` repeats the value as set and is absent on
a cluster that sets none.

```yaml title="Example of allowing two workers in maintenance at a time"
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageCluster
metadata:
  name: simplyblock-cluster
  namespace: simplyblock
spec:
  maxConcurrentWorkerRestarts: 2
```

```bash title="Reading the two limits"
kubectl get storagecluster simplyblock-cluster -n simplyblock \
    -o jsonpath='{"workers="}{.spec.maxConcurrentWorkerRestarts}{" faultTolerance="}{.status.maxFaultTolerance}{"\n"}'
```

!!! note
    The field had a default of `1` in earlier releases. A cluster created with such a release has the value `1`
    stored, and keeps one worker at a time until the field is removed from its `StorageCluster`.

### Failure Domains

On a cluster with [failure domains](../cluster/failure-domains.md), a whole failure domain is one unit of what the
storage can afford. All workers of one domain can be in maintenance together, and at a fault tolerance of `1` no
worker of a second domain enters maintenance until the first domain is back. This applies when four conditions hold:
`spec.enableFailureDomains` is set, every storage node registered with the control plane is assigned to a domain, the
scheme has at least one parity chunk, and there are more domains than a stripe has chunks, data and parity together,
by at least the fault tolerance of the cluster. With a 2+1 scheme and a fault tolerance of one, that is four domains.
With fewer domains, taking a whole domain down would leave too few domains online, and workers are counted
individually.

The storage nodes of one domain are still shut down one after another, because the control plane takes one node
through a shutdown at a time. A window therefore waits in `Holding` while another node of the cluster is being shut
down or restarted.

Which workers are cordoned together is decided by whatever cordons them. A worker cordoned from a second failure
domain stays cordoned, with its drain blocked by the `PodDisruptionBudget`, until its domain's turn comes.

### Cluster State

Like a node relocation with `Migrate`, a maintenance window holds with a `ClusterNotReady` event while the cluster
is not `active` or is rebalancing. Two exceptions admit a window to a `degraded` cluster:

- **The window's own failure domain is down.** On a cluster where a failure domain is the unit, a window is admitted
  when a storage node of its own domain is down, no storage node of another domain is, and no device of another
  domain is out. Without this, the first worker of a domain to go down would hold back every other worker of the
  same domain.
- **The window's own host is what degrades the cluster.** On every cluster, a window is admitted when a device of
  its own host is out, or a storage node of its own host is down, and nothing else is, neither a device nor a storage
  node elsewhere. This is the host that has to be drained for the repair. Where a failure domain is the unit, the
  device or the storage node may be on any host of the window's domain.

A device is out when it holds data and does not serve it, for example, in the status `unavailable`, `failed`, or
`removed`. A device that is `read_only` or `cannot_allocate` takes no new writes and still serves its data, so it
is not counted, and neither is one that is `new` or `failed_and_migrated`, which holds no data.

## Aborting a Maintenance Window

A maintenance window can be aborted only in `Holding`, before the node has been taken down. From `ShuttingDown`
onward, the node is going down for a reboot that nothing else brings it back from, so an abort is not honored, and the
webhook refuses deleting the operation until it is terminal.

## Monitoring Maintenance Windows

```bash title="Listing the maintenance windows of a namespace"
kubectl get storagenodeops -n simplyblock \
    -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeRef,ACTION:.spec.action,PHASE:.status.phase,STEP:.status.step.state \
    | grep -E 'NAME|HostMaintenance'
```

```bash title="Checking for queued maintenance windows"
kubectl get events -n simplyblock \
    --field-selector reason=MaintenanceQueued
```
