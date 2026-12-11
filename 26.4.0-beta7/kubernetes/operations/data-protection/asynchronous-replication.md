---
title: "Asynchronous Replication"
description: "Configure snapshot-based asynchronous replication between simplyblock clusters with the ReplicationPair, ReplicationPolicy, and ReplicationOps resources."
source: "https://docs.simplyblock.io/latest/kubernetes/operations/data-protection/asynchronous-replication/"
---

# Asynchronous Replication

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Simplyblock replicates volumes between two storage clusters by transferring copy-on-write snapshots at a fixed
interval. For each interval, a snapshot is taken on the source cluster and replicated into the target cluster, where
the snapshots form an incremental chain. On Kubernetes, replication is declared through custom resources, and every
backend call is issued by the Simplyblock Operator.

For how this storage-level replication relates to application-level disaster recovery, see
[DR Protection Plans](../../../architecture/concepts/dr-protection-plans.md#storage-level-and-application-level-protection).

!!! note "API version"
    The replication kinds (`ReplicationPair`, `ReplicationPolicy`, `ReplicationSlot`, and `ReplicationOps`) remain on
    `storage.simplyblock.io/v1alpha1` and keep their lowercase enum values (for example, `mode: failover` and
    `action: failback`). They were not moved to `v1alpha2` together with the other operator kinds. The clusters they
    reference are `StorageCluster` objects of either version.

!!! info "Application-level disaster recovery"
    The replication described here works per volume between two storage clusters, on one control plane or on a
    control plane per site. Protecting whole
    applications (volumes together with their Kubernetes objects) across sites, with planned and unplanned failover,
    tests, and relocation, is covered by [Disaster Recovery](../../../disaster-recovery/index.md).

## Scope and Prerequisites

Asynchronous replication with controlled failover and failback is a Kubernetes-only feature, managed by the
Simplyblock Operator.

Both clusters are attached to the same simplyblock control plane, or each is managed by the control plane of its own
site, see [Replicating to a Cluster on Another Control Plane](#replicating-to-a-cluster-on-another-control-plane).
The source cluster is referenced by the name of its `StorageCluster` in the namespace of the replication resources,
whose UUID has to be reported in `status.uuid` before replication can be configured. The target cluster is referenced
the same way, or by its UUID. Both clusters have to be active with their storage nodes online, and the two clusters
need network interconnectivity.

!!! note
    For multi-site setups, such as disaster recovery or offsite failover, each site runs its own control plane, so
    that the failure of a site takes no other control plane down with it. Where one control plane serves both sites
    instead, its management nodes are spread across them: a typical setup is two management nodes on the main site
    and three management nodes on the failover site, so that quorum is maintained during a site failure.

## Resource Model

Replication is split across four resources. The first two are created by an administrator, the third is created by
the operator, and the fourth is created to trigger an operation.

| Resource            | Short name | Cardinality            | Purpose                                                                                            |
|---------------------|------------|------------------------|----------------------------------------------------------------------------------------------------|
| `ReplicationPair`   | `relpair`  | One per cluster pair   | Declares the source and the target cluster of a replication relationship.                          |
| `ReplicationPolicy` | `repl`     | One per schedule       | Sets the cadence, the mode, and the snapshot retention of a pair.                                  |
| `ReplicationSlot`   | `relslot`  | One per replicated PVC | Holds the live per-volume replication state. Created by the operator.                              |
| `ReplicationOps`    | `replops`  | One per operation      | Triggers a failover, a failback, a migration, or an immediate replication and records its outcome. |

A pair is reusable. Several policies can reference the same pair to replicate between the same two clusters with
different schedules or retention.

## Declaring the Cluster Pair

A `ReplicationPair` names the local cluster and the remote cluster. Creating it provisions the replication target on
the backend, and deleting it tears that target down.

```yaml title="Example of a ReplicationPair between two clusters (replication-pair.yaml)"
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationPair
metadata:
  name: site-a-to-site-b
  namespace: simplyblock
spec:
  sourceCluster: simplyblock-cluster
  targetCluster: simplyblock-cluster-dr
```

```bash title="Creating the replication pair"
kubectl apply -f replication-pair.yaml
```

The pair is usable once `status.ready` is `true`, at which point the UUID of the backend replication target is
recorded in `status.backendTargetID`.

```bash title="Checking the state of the replication pairs"
kubectl get replicationpair -n simplyblock
```

```plain title="Example output of the replication pair listing"
NAME               SOURCE                TARGET                   READY   AGE
site-a-to-site-b   simplyblock-cluster   simplyblock-cluster-dr   true     2m
```

`spec.targetCluster` is immutable. Replicating to a different cluster requires a new `ReplicationPair`.

### Replicating to a Cluster on Another Control Plane

Each site can run its own control plane, which manages only the storage cluster of that site. The two control planes
share no database, so the source control plane cannot read the records of the target cluster. It reaches the target
through the peer API of the target's control plane instead, which is served under `/api/v2/_peer` of the Management
API and accepts the target cluster's own secret. A pair toward such a cluster names the control plane in `spec.peer`:

```yaml title="Example of a ReplicationPair toward a cluster on the other site's control plane (replication-pair-peer.yaml)"
apiVersion: v1
kind: Secret
metadata:
  name: site-b-control-plane
  namespace: simplyblock
stringData:
  secret: <CLUSTER_SECRET_OF_THE_TARGET_CLUSTER>
---
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationPair
metadata:
  name: site-a-to-site-b
  namespace: simplyblock
spec:
  sourceCluster: simplyblock-cluster
  targetCluster: 4f1c2a7e-9b3d-4c58-a1e2-6d0f8b7c9a10
  peer:
    endpoint: https://cp.site-b.example.com
    credentialsSecretRef: site-b-control-plane
```

| Field                       | Description                                                                                                                                                                                                                                                                                           |
|-----------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `peer.endpoint`             | The root URL of the Management API of the peer control plane, as the source site reaches it, for example, `https://cp.site-b.example.com`.                                                                                                                                                            |
| `peer.credentialsSecretRef` | A Secret in the namespace of the pair. Its key `secret` holds the credential the peer accepts for the target cluster, which is the cluster secret of that cluster. Its optional key `ca.crt` holds the PEM bundle that signs the certificate of the peer; without it, the system trust store is used. |

The target cluster has no `StorageCluster` on the source site, so it is named by its UUID. The operator creates the
backend replication target with the endpoint and the credential of the peer, and the control plane checks the target
through the `/info` endpoint of the peer instead of its own database. A peer that cannot be reached, that refuses the
credential, or that answers for another cluster leaves the pair not ready, with the reason in `status.message`.

The operator also writes an entry for the target cluster into the secret of the CSI driver, `simplyblock-csi-secret-v2`,
marked `peer: true`, so that a volume whose handle names that cluster is resolved by the driver. The entry is
refreshed on every sync of the pair, so a rotated secret reaches the driver, and it is removed together with the pair.

The policy, the slots, and the operations on the pair are declared and run on the source site exactly as with one
control plane. How a lost site is failed over without its control plane is described in
[Failover With a Control Plane per Site](#failover-with-a-control-plane-per-site).

## Defining a Replication Policy

A `ReplicationPolicy` couples a pair to a schedule and a retention rule. It is the resource that volumes are attached
to.

```yaml title="Example of a ReplicationPolicy for disaster recovery (replication-policy.yaml)"
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationPolicy
metadata:
  name: dr-policy
  namespace: simplyblock
spec:
  pairRef: site-a-to-site-b
  mode: failover
  interval: 5m
  snapshotRetention: 3
```

```bash title="Creating the replication policy"
kubectl apply -f replication-policy.yaml
```

The policy waits for its pair to become ready before the backend policy is created. Once `status.ready` is `true`,
the backend policy UUID is held in `status.backendPolicyID`, and `status.slotCount` reports how many volumes are
currently attached.

```bash title="Checking the state of the replication policies"
kubectl get replicationpolicy -n simplyblock
```

```plain title="Example output of the replication policy listing"
NAME        PAIR               MODE       INTERVAL   READY   SLOTS   AGE
dr-policy   site-a-to-site-b   failover   5m         true    4       2m
```

### Policy Fields

| Field               | Type     | Default    | Description                                                                                                                                          |
|---------------------|----------|------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `pairRef`           | string   | -          | Name of the `ReplicationPair` in the same namespace. Required.                                                                                       |
| `mode`              | string   | `failover` | `failover` keeps replicated snapshots on the target, from which a failover creates the volume. `migration` prepares a planned cutover to the target. |
| `interval`          | duration | `5m`       | How often a replication snapshot is taken. Rounded to whole minutes, with one minute as the minimum.                                                 |
| `snapshotRetention` | int      | `3`        | Minimum number of snapshots retained on the target. The lowest accepted value is `2`.                                                                |

An interval that cannot be parsed as a duration falls back to five minutes.

A policy in the `migration` mode moves its volumes to the target cluster online. The move is started by a
`ReplicationOps` with `action: migration` and is described in [Online Cluster Migration](online-cluster-migration.md).

## Selecting the Volumes to Replicate

A volume is opted into replication by the `storage.simplyblock.io/replication-policy` annotation, which names a
`ReplicationPolicy` in the namespace of the PVC. The annotation is read from the PVC and from its StorageClass, and
the annotation on the PVC wins when both carry one. Annotating the StorageClass therefore replicates every volume
provisioned from it, while annotating a single PVC replicates only that volume.

```yaml title="Example of a StorageClass that replicates every volume it provisions"
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: simplyblock-dr
  annotations:
    storage.simplyblock.io/replication-policy: dr-policy
provisioner: csi.simplyblock.io
```

```bash title="Opting a single PVC into a replication policy"
kubectl annotate pvc my-pvc -n simplyblock \
    storage.simplyblock.io/replication-policy=dr-policy
```

The annotation names a policy in the namespace of the PVC, or a policy in another namespace as `<namespace>/<name>`,
for example, `simplyblock/dr-policy`. The annotation is honored on a new PVC and on an already-bound one. A
`ReplicationSlot` is created as soon as the PVC is `Bound` and the named policy is ready, and it is named
`<policy>-<pvc>`. The slot is owned by its PVC, so deleting the PVC deletes the slot and stops replication for that
volume.

### Changing or Removing the Policy

Pointing the annotation at a different policy is carried out as a detach followed by a fresh attach, which means the
new target receives a full copy of the volume. The existing slot is deleted first, and the replacement slot is
created once the detach has completed.

Removing the annotation stops replication. The replication snapshots are deleted on both the source and the target,
and the slot is removed afterward.

```bash title="Removing a PVC from replication"
kubectl annotate pvc my-pvc -n simplyblock \
    storage.simplyblock.io/replication-policy-
```

## Replication Slots

One `ReplicationSlot` exists per replicated volume and carries the state of that volume. The slot records the volume
handle of the source volume in `spec.volumeID`, in the form `<clusterUUID>:<poolUUID>:<volumeUUID>`.

```bash title="Listing the replication slots of a namespace"
kubectl get replicationslot -n simplyblock
```

```plain title="Example output of the replication slot listing"
NAME                POLICY      PVC       STATE         DIRECTION   AGE
dr-policy-my-pvc    dr-policy   my-pvc    replicating   source      4m
dr-policy-logs      dr-policy   logs      replicating   source      4m
```

`status.direction` states which side of the relationship the local cluster holds, so a slot reads `source` under
normal replication and `target` after a failover.

### Slot States

| State             | Description                                                                                   |
|-------------------|-----------------------------------------------------------------------------------------------|
| `replicating`     | Steady state. Snapshots are taken and transferred on the policy's interval.                   |
| `cutover_pending` | A planned cutover has been prepared on the backend and is waiting for the preconnect.         |
| `cutover_done`    | The cutover has completed, and the target cluster serves the volume.                          |
| `failed_over`     | The volume is served by the target cluster. `status.targetNQN` carries the NQN on the target. |
| `detaching`       | Replication is being stopped and the replication snapshots are being deleted on both sides.   |
| `error`           | A backend call failed. `status.message` holds the reason, and the attach is retried.          |
| `attaching`       | Legacy state, only seen on slots created by earlier operator versions.                        |

An attach is synchronous on the backend, so a new slot reaches `replicating` directly rather than passing through an
intermediate state.

## Monitoring Replication

While a slot is replicating, the operator polls the backend every 15 seconds. After a failed backend call, the poll
backs off to 30 seconds.

`status.lastReplicatedAt` is set to the time the volume was attached. The backend reports a newer timestamp only once
a replication relationship exists for the volume, which is the case after a cutover or a failover. During ordinary
replication, the field therefore keeps the attach time and does not show the replication lag.

```bash title="Reading the replication state of a single volume"
kubectl get replicationslot dr-policy-my-pvc -n simplyblock \
    -o jsonpath='{.status}' | jq .
```

```bash title="Listing the replication state of every volume of a namespace"
kubectl get replicationslot -n simplyblock \
    -o custom-columns=NAME:.metadata.name,STATE:.status.state,LAST:.status.lastReplicatedAt
```

A state change that originates on the backend, such as a cutover or an externally triggered failover, is picked up by
the same poll and reflected into the slot.

## Replicating Outside the Interval

A `ReplicationOps` with `action: trigger` takes a snapshot of each affected volume now and replicates it, outside the
interval of its policy. It takes the `policy`, the `target`, or the `volume` scope. A volume whose slot is not
`replicating` is reported as `skipped`, or as `failed` when its slot is in `error`.

```bash title="Replicating every volume of a policy now"
kubectl apply -n simplyblock -f - <<EOF
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationOps
metadata:
  name: trigger-dr-policy
  namespace: simplyblock
spec:
  action: trigger
  scope: policy
  ref: dr-policy
EOF
```

`action: snapshot` takes one crash-consistent generation of the volumes of a policy whose volumes form a consistency
group. It takes the `policy` or the `target` scope only. A `policy`-scoped snapshot of a policy without a consistency
group fails, while a `target`-scoped snapshot skips such policies. The generation taken is recorded per policy in
`status.results`.

## Failover

A failover is never performed automatically. It is triggered by creating a `ReplicationOps` resource with
`action: failover`, for example, after the loss of a site. The planned, online move of volumes to the target cluster
uses `action: migration` instead, as described in [Online Cluster Migration](online-cluster-migration.md).

```bash title="Failing over every volume of a policy to the target cluster"
kubectl apply -n simplyblock -f - <<EOF
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationOps
metadata:
  name: failover-dr-policy
  namespace: simplyblock
spec:
  action: failover
  scope: policy
  ref: dr-policy
EOF
```

Every affected slot is moved to `failed_over` with `direction: target`, and the UUID of the volume on the target
cluster is recorded per volume in `status.results`.

!!! warning
    Data written on the source after the last successful replication snapshot is not present on the target. The data
    gap is up to the configured replication interval, plus any replication lag.

For each volume, the control plane clones the newest fully replicated snapshot on the target cluster into a new volume
with the same NQN and stops replication from the source volume. When the source storage node is reachable, the source
volume is fenced: its listeners are suspended and its namespace is removed. A source cluster that comes back later
therefore does not expose the volume again. A volume that has already failed over is skipped, so a repeated failover
is safe.

When the failover of one volume fails, the operation ends in `Failed` and updates no slot. The volumes that did fail
over are reported by their slots on the next poll. The remaining volumes are failed over by a new `ReplicationOps`,
which skips the volumes already failed over.

### Failover Scopes

`spec.scope` decides which volumes are affected, and `spec.ref` names the resource that the scope refers to.

| Scope    | `spec.ref` names a  | Effect                                                            |
|----------|---------------------|-------------------------------------------------------------------|
| `target` | `ReplicationPair`   | Fails over every volume of every policy that references the pair. |
| `policy` | `ReplicationPolicy` | Fails over every volume attached to that policy.                  |
| `volume` | `ReplicationSlot`   | Fails over a single volume. Exactly one slot has to match.        |

A `spec.ref` that does not resolve to a resource of the matching kind is rejected by a validating webhook when the
`ReplicationOps` is created. An operation that has reached `Succeeded` or `Failed` is never run again, so a repeat,
or a correction, requires a new `ReplicationOps` resource.

Only one operation may run against a policy at a time, tracked in `ReplicationPolicy.status.activeOpsRef`. A
`target`-scoped operation locks its pair instead, tracked in `ReplicationPair.status.activeOpsRef`. A second
operation waits for the lock rather than failing.

### Failover Without the Kubernetes Cluster

A `ReplicationOps` can only be created in the Kubernetes cluster that holds the `ReplicationPair` and the
`ReplicationPolicy`. When that Kubernetes cluster is lost together with the source site, the failover is triggered
through the CLI of the control plane instead. The commands take the backend IDs that the operator records in
`status.backendPolicyID` of the policy and `status.backendTargetID` of the pair. The control plane also lists them with
`sbctl cluster replication-policy-list` and `sbctl cluster replication-target-list`.

```bash title="Failing over every volume of a policy through the control plane"
sbctl cluster replication-policy-failover <POLICY_ID>
```

```bash title="Failing over every volume that replicates to a target through the control plane"
sbctl cluster replication-target-failover <TARGET_ID>
```

### Failover With a Control Plane per Site

With a control plane per site, the pair, the policy, and the records of the replication are held by the control plane
of the source site, and a `ReplicationOps` or one of the commands above runs against it. When the source site is lost,
its control plane is lost with it. The control plane of the target site then fails over from the copies it holds. It
needs no record of the source cluster, the group, or its volumes, because every replicated copy carries what its
clone needs.

The failover from the copies is per consistency group, through the Management API of the target site's control
plane. The group is named by the UUID of its source cluster and its own UUID, as in the volume group handle
`cg:<SOURCE_CLUSTER_ID>:<GROUP_ID>` of its csi-addons `VolumeGroupReplication`:

```bash title="Failing a consistency group over from its copies on the target cluster"
curl -s -X POST -H "Authorization: Bearer <TOKEN>" \
    "https://cp.site-b.example.com/api/v2/clusters/<TARGET_CLUSTER_ID>/replication/replicated-groups/<SOURCE_CLUSTER_ID>/<GROUP_ID>/failover"
```

The call answers with the members of the group that was created from the newest complete generation of the copies.
It answers `409` while no generation holds a copy of every member, or while a member failed, and is then repeated.
With simplyblock Disaster Recovery, the CSI driver of the target site makes this call for the promote of the
application's `VolumeGroupReplication`, so an unplanned failover needs no step by hand. A volume that replicates on
its own, outside a consistency group, is failed over through the control plane of its source site, which has to be
reachable.

When the lost site returns, its control plane still holds the group as the source of its replication, because the
record of the failover is on the other site. It is told otherwise by a `VolumeGroupReplicationOps` with
`action: Fence` on that site, which names the application's `VolumeGroupReplication`. The operator resolves the group
on the control plane of the site and demotes it as superseded: every member is fenced and its replication is stopped,
and no final snapshot is taken, so no stale data reaches the new primary. The fence leaves the paths of the members
up, so a workload that still runs on the returning site can be shut down, and what it writes stays on that site. With
simplyblock Disaster Recovery, the DR hub orders the fence as soon as the site reconnects. Without it, the order is
created by hand:

```yaml title="Fencing a superseded consistency group on the returning site (fence-billing.yaml)"
apiVersion: storage.simplyblock.io/v1alpha2
kind: VolumeGroupReplicationOps
metadata:
  name: fence-billing
  namespace: billing
spec:
  volumeGroupReplicationRef: billing
  action: Fence
```

The operation is applied once the control plane of the site answers, however long the site was unreachable, and it
is retried every 15 seconds while the control plane cannot be reached. It ends in `Succeeded` with every member listed
as fenced in `status.members`, or in `Failed` with the reason in `status.message`. A second order for the same group
finds the members fenced and succeeds as well.

## Failback

Once the original source cluster is available again, the volumes are returned to it by a `ReplicationOps` resource
with `action: failback`. Reverse replication is started for each volume and then committed, which restores
`direction: source` and returns the slot to `replicating`.

```bash title="Failing back every volume of a policy to the source cluster"
kubectl apply -n simplyblock -f - <<EOF
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationOps
metadata:
  name: failback-dr-policy
  namespace: simplyblock
spec:
  action: failback
  scope: policy
  ref: dr-policy
EOF
```

`spec.sourceClusterID` selects the cluster to recover to and is only read for a failback. Left unset, the volumes
return to their original source cluster.

A failback is only supported for the `policy` and the `volume` scope. A `target`-scoped failback is rejected and the
operation fails, so a pair-wide failback is performed one policy at a time.

!!! important
    Failback holds a short freeze while the final delta is transferred and the volume is cut back. For production
    workloads, a maintenance window should be planned.

A failback is driven volume by volume. When one volume fails, the remaining volumes are still failed back, and the
operation ends in `Failed` with the message `Failback failed for one or more volumes; see results for details`.
`status.results` stays empty for a failed failback, so the reason for each volume is found only in the operator log.
A slot that is still `failed_over` shows a volume that was not failed back. The volumes whose commit was accepted are
in `cutover_pending` and complete their failback on their own.

!!! warning
    A failback reaches only the slots in the namespace of the `ReplicationOps`, which has to be the namespace of the
    policy. A slot lives in the namespace of its PVC. A failback over a policy whose PVCs are in other namespaces
    therefore finds no slot and ends in `Succeeded` without failing back any volume. The `volume` scope does not help
    either: the slot has to be in the namespace of the operation, and the policy is then looked up in that namespace
    as well. Where a failback is needed, the pair and the policy are kept in the namespace of the PVCs they protect.
    A failover at the `policy` or `target` scope is not affected in the same way: it is one control-plane call for the
    whole policy or pair, and the slots in other namespaces report it on their next poll.

### Tracking an Operation

```bash title="Watching a replication operation"
kubectl get replicationops -n simplyblock -w
```

```plain title="Example output of the replication operation listing"
NAME                 ACTION     SCOPE    REF         PHASE       SUBPHASE               AGE
failover-dr-policy   failover   policy   dr-policy   Succeeded                          3m
failback-dr-policy   failback   policy   dr-policy   Running     CommittingFailback     8s
```

`status.phase` stays empty while the operation waits for another operation on the same policy or pair. It becomes
`Running` once the operation holds the lock, and ends in `Succeeded` or `Failed`. `status.subphase` names the step
within `Running`: `TriggeringFailover`, `TriggeringTargetFailover`, `UpdatingSlotStatuses`, `StartingFailback`,
`CommittingFailback`, `WaitingForSlots`, `TriggeringReplication`, or `TakingGeneration`. The subphases of a migration
are listed in [Watching a Migration](online-cluster-migration.md#watching-a-migration). The per-volume outcome is held in
`status.results`, where each entry carries the slot it belongs to, a status of `succeeded`, `skipped`, or `failed`, and
a detail message.

```bash title="Reading the per-volume outcome of an operation"
kubectl get replicationops failover-dr-policy -n simplyblock \
    -o jsonpath='{.status.results}' | jq .
```

## Deletion Order

The resources are torn down in the reverse order of their creation, and the operator blocks a deletion that would
break that order.

A `ReplicationPolicy` cannot be removed while any `ReplicationSlot` still references it, so the volumes have to be
detached first, either by removing the annotation or by deleting their PVCs. A `ReplicationPair` cannot be removed
while any `ReplicationPolicy` still references it. Once the last policy is gone, the backend replication target is
deleted with the pair.

## Events

The operator emits Kubernetes events on the affected resources. Useful reasons to filter on:

| Reason                 | Emitted on                          | Meaning                                                                      |
|------------------------|-------------------------------------|------------------------------------------------------------------------------|
| `Replicating`          | `ReplicationSlot`                   | The volume is attached and replicating.                                      |
| `CutoverPending`       | `ReplicationSlot`                   | A planned cutover is waiting for the preconnect.                             |
| `FailedOver`           | `ReplicationSlot`                   | The volume is now served by the target cluster.                              |
| `Detached`             | `ReplicationSlot`                   | Replication was stopped for the volume.                                      |
| `Error`                | `ReplicationSlot`                   | A backend call for the volume failed.                                        |
| `FailoverSucceeded`    | `ReplicationOps`                    | A failover completed for every affected volume.                              |
| `FailbackCommitQueued` | `ReplicationOps`                    | The failback commit was queued for every affected volume.                    |
| `FailbackComplete`     | `ReplicationOps`, `ReplicationSlot` | Every affected volume, or this volume, is replicating from the source again. |
| `ReplicationTriggered` | `ReplicationOps`                    | A `trigger` replicated a new snapshot of every affected volume.              |
| `GenerationTaken`      | `ReplicationOps`                    | A `snapshot` took a consistency-group generation of every affected policy.   |
| `Failed`               | `ReplicationOps`                    | The operation failed. `status.message` holds the reason.                     |

```bash title="Streaming replication events of a namespace"
kubectl get events -n simplyblock --watch \
    --field-selector reason=FailedOver
```
