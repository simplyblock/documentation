---
title: "Simplyblock Operator Reference"
description: "Reference for Simplyblock Operator Custom Resource Definitions (CRDs)."
source: "https://docs.simplyblock.io/latest/reference/operator/reference/"
---

# Simplyblock Operator Reference

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

<!--
This file is generated. Do not edit it by hand.
Run scripts/operator-reference-gen.sh from the documentation repository.
-->

# API Reference

## Packages
- [metrics.simplyblock.io/v1alpha2](#metricssimplyblockiov1alpha2)
- [storage.simplyblock.io/v1alpha1](#storagesimplyblockiov1alpha1)
- [storage.simplyblock.io/v1alpha2](#storagesimplyblockiov1alpha2)


## metrics.simplyblock.io/v1alpha2

Package v1alpha2 holds the measurements simplyblock serves under
metrics.simplyblock.io: the metrics of a logical volume, a storage cluster, a
storage node, a storage device, and a storage pool.

A kind here is a sample rather than a stored object. It is computed when a
client reads it, so a read returns the current numbers and there is nothing
to retain. All five resources are namespaced and answer get and list only:
no create, update, delete, or watch, and no field of these types is one a
client sets.

v1alpha2 is the group's only version.


### Resource Types
- [LogicalVolumeMetrics](#logicalvolumemetrics)
- [StorageClusterMetrics](#storageclustermetrics)
- [StorageDeviceMetrics](#storagedevicemetrics)
- [StorageNodeMetrics](#storagenodemetrics)
- [StoragePoolMetrics](#storagepoolmetrics)





#### LogicalVolumeMetrics













#### StorageClusterMetrics













#### StorageDeviceMetrics













#### StorageNodeMetrics













#### StoragePoolMetrics












## storage.simplyblock.io/v1alpha1

Package v1alpha1 contains API Schema definitions for the simplyblock v1alpha1 API group.

### Resource Types
- [ReplicationOps](#replicationops)
- [ReplicationPair](#replicationpair)
- [ReplicationPolicy](#replicationpolicy)
- [ReplicationSlot](#replicationslot)



#### ReplicationOps



ReplicationOps is a one-shot user-driven CR for imperative replication operations:
failover (planned or unplanned), failback, and online migration to the target
cluster. The operator drives the backend calls
to completion and records per-volume outcomes in status.results. Only one ReplicationOps
may be active per ReplicationPolicy at a time, enforced via ReplicationPolicy.status.activeOpsRef.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationOps
metadata:
  name: string
spec:
  action: string
  scope: string
  ref: string
  sourceClusterID: string
  deleteSource: boolean
  policyRef: string
  dryRun: boolean
status:
  phase: string
  subphase: string
  message: string
  startedAt: Time
  completedAt: Time
  results:
    - slotRef: string
      policyRef: string
      generation: integer
      pvcRef: string
      status: string
      detail: string
      targetLvolID: string
      state: string
      targetNodeID: string
      bytesRemaining: integer
      etaSeconds: integer
  planID: string
  forecast:
    bytesRemaining: integer
    etaSeconds: integer
    completesAt: Time
    throughputBytesPerSec: integer
    throughputMeasured: boolean
    converging: boolean
    dirtyBytesPerSec: integer
    notConvergingLVS:
      - string
  warnings:
    - string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha1` | | |
| `kind` _string_ | `ReplicationOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[ReplicationOpsSpec](#replicationopsspec)_ |  |  |  |
| `status` _[ReplicationOpsStatus](#replicationopsstatus)_ |  |  |  |


#### ReplicationOpsForecast



ReplicationOpsForecast is the storage control plane's estimate of how long
a migration takes. It is recomputed on every progress poll, because client
writes during the copy add to the data still to transfer.



_Appears in:_
- [ReplicationOpsStatus](#replicationopsstatus)

_Example:_

```yaml
bytesRemaining: integer
etaSeconds: integer
completesAt: Time
throughputBytesPerSec: integer
throughputMeasured: boolean
converging: boolean
dirtyBytesPerSec: integer
notConvergingLVS:
  - string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `bytesRemaining` _integer_ | BytesRemaining is the data still to be copied across all volumes. |  | Optional: \{\} <br /> |
| `etaSeconds` _integer_ | ETASeconds is the forecast time, in seconds, until the last volume has<br />cut over. |  | Optional: \{\} <br /> |
| `completesAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletesAt is the forecast completion time. |  | Optional: \{\} <br /> |
| `throughputBytesPerSec` _integer_ | ThroughputBytesPerSec is the transfer rate the forecast assumes. |  | Optional: \{\} <br /> |
| `throughputMeasured` _boolean_ | ThroughputMeasured is true when the rate was measured from completed<br />transfers, and false when none has completed yet and a default rate<br />was assumed. |  | Optional: \{\} <br /> |
| `converging` _boolean_ | Converging is false when some source lvstore's volumes are written at<br />least about as fast as it replicates them: their lag never closes, no<br />cutover can start, and ETASeconds and CompletesAt are left unset. Unset<br />when the storage control plane does not report the verdict. |  | Optional: \{\} <br /> |
| `dirtyBytesPerSec` _integer_ | DirtyBytesPerSec is the rate the clients write to the volumes still<br />being copied, which replication has to outrun. |  | Optional: \{\} <br /> |
| `notConvergingLVS` _string array_ | NotConvergingLVS names the source lvstores whose volumes are written<br />faster than they replicate. |  | Optional: \{\} <br /> |




#### ReplicationOpsResult



ReplicationOpsResult holds the outcome for a single volume in a ReplicationOps,
or for a single policy's consistency group in a snapshot.



_Appears in:_
- [ReplicationOpsStatus](#replicationopsstatus)

_Example:_

```yaml
slotRef: string
policyRef: string
generation: integer
pvcRef: string
status: string
detail: string
targetLvolID: string
state: string
targetNodeID: string
bytesRemaining: integer
etaSeconds: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `slotRef` _string_ | SlotRef is the name of the ReplicationSlot CR, as "<namespace>/<name>"<br />when it lives outside this operation's namespace. It is empty for a<br />PersistentVolumeClaim that a cluster-scoped migration did not enroll,<br />and on a snapshot's result, which is a policy's. |  | Optional: \{\} <br /> |
| `policyRef` _string_ | PolicyRef is the name of the ReplicationPolicy a snapshot's result is for. |  | Optional: \{\} <br /> |
| `generation` _integer_ | Generation is the consistency-group generation a snapshot took. |  | Optional: \{\} <br /> |
| `pvcRef` _string_ | PVCRef is the name of the PersistentVolumeClaim, when the operation<br />resolved one, as "<namespace>/<name>" when it lives outside this<br />operation's namespace. |  | Optional: \{\} <br /> |
| `status` _string_ | Status is the outcome for this volume. A migration reports pending<br />while the volume is still replicating or cutting over. |  | Enum: [succeeded skipped failed pending] <br /> |
| `detail` _string_ | Detail is an optional human-readable note (error message or skip reason). |  | Optional: \{\} <br /> |
| `targetLvolID` _string_ | TargetLvolID is the UUID of the volume on the target cluster (failover only). |  | Optional: \{\} <br /> |
| `state` _string_ | State is the migration progress of this volume as the storage control<br />plane reports it: replicating (initial copy or catch-up), queued<br />(caught up, waiting for its turn to cut over), converging (shrinking<br />the final delta), cutting_over (I/O frozen, paths switching), done,<br />failed, canceled, or skipped. |  | Optional: \{\} <br /> |
| `targetNodeID` _string_ | TargetNodeID is the storage node on the target cluster that receives<br />this volume. |  | Optional: \{\} <br /> |
| `bytesRemaining` _integer_ | BytesRemaining is the data still to be copied for this volume. |  | Optional: \{\} <br /> |
| `etaSeconds` _integer_ | ETASeconds is the forecast time, in seconds, until this volume has<br />cut over, counting the volumes queued ahead of it. |  | Optional: \{\} <br /> |




#### ReplicationOpsSpec



ReplicationOpsSpec defines the desired state of a ReplicationOps. A
ReplicationOps is a request, and its spec cannot change once it is created:
to ask for something else, delete it and create a new one.



_Appears in:_
- [ReplicationOps](#replicationops)

_Example:_

```yaml
action: string
scope: string
ref: string
sourceClusterID: string
deleteSource: boolean
policyRef: string
dryRun: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `action` _string_ | Action is the operation to perform.<br />failover is unplanned: it promotes the target's copy, and the source may be<br />down. failback restores the source as primary after a failover. migration is<br />a planned online cutover to the target cluster with both clusters up: every<br />affected volume goes into one migration plan, which copies the data, then<br />cuts the volumes over one at a time per source lvstore so each I/O freeze<br />stays short. The operation runs until every volume has cut over, and reports<br />progress and a forecast. Each slot moves through replicating,<br />cutover_pending, and cutover_done. trigger takes a snapshot of each volume<br />now and replicates it, outside the policy's interval. snapshot takes one<br />crash-consistent generation of a consistency-group policy's volumes now,<br />and takes scope policy or target only. |  | Enum: [failover failback migration trigger snapshot] <br />Required: \{\} <br /> |
| `scope` _string_ | Scope controls which volumes are affected.<br />target: all volumes across every policy that uses the named ReplicationPair.<br />policy: all volumes managed by the named ReplicationPolicy CR.<br />volume: a single ReplicationSlot (planned or unplanned per-volume operation).<br />cluster: every PersistentVolumeClaim, in any namespace, whose volume lives<br />         on the named source storage cluster (migration only). Claims that<br />         are not replicated yet are enrolled under spec.policyRef. |  | Enum: [target policy volume cluster] <br />Required: \{\} <br /> |
| `ref` _string_ | Ref is the name of the resource identified by Scope:<br />a ReplicationPair name for scope=target,<br />a ReplicationPolicy name for scope=policy,<br />a ReplicationSlot name for scope=volume,<br />or a StorageCluster name (or the cluster's UUID) for scope=cluster. |  | Required: \{\} <br /> |
| `sourceClusterID` _string_ | SourceClusterID is used for failback only. Omit to recover to the original source. |  | Optional: \{\} <br /> |
| `deleteSource` _boolean_ | DeleteSource instructs the backend to delete the old volume after a<br />successful cutover. For migration it deletes the original source volume;<br />for failback it deletes the failed-over volume on the target cluster. |  | Optional: \{\} <br /> |
| `policyRef` _string_ | PolicyRef names the ReplicationPolicy, in mode migration, that a<br />cluster-scoped migration enrolls not-yet-replicated claims under. It is<br />required for scope=cluster and not allowed otherwise. A claim that<br />already follows a different policy is reported as skipped, never<br />re-enrolled. |  | Optional: \{\} <br /> |
| `dryRun` _boolean_ | DryRun asks for the migration plan and its forecast only: which<br />volumes would move, to which target nodes, how much data that is, and<br />how long it is expected to take. Nothing is enrolled, replicated, or<br />cut over, and the operation succeeds once the forecast is in status.<br />Allowed for action=migration only. |  | Optional: \{\} <br /> |


#### ReplicationOpsStatus



ReplicationOpsStatus holds the observed state of a ReplicationOps.



_Appears in:_
- [ReplicationOps](#replicationops)

_Example:_

```yaml
phase: string
subphase: string
message: string
startedAt: Time
completedAt: Time
results:
  - slotRef: string
    policyRef: string
    generation: integer
    pvcRef: string
    status: string
    detail: string
    targetLvolID: string
    state: string
    targetNodeID: string
    bytesRemaining: integer
    etaSeconds: integer
planID: string
forecast:
  bytesRemaining: integer
  etaSeconds: integer
  completesAt: Time
  throughputBytesPerSec: integer
  throughputMeasured: boolean
  converging: boolean
  dirtyBytesPerSec: integer
  notConvergingLVS:
    - string
warnings:
  - string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _string_ | Phase is the current lifecycle phase of this operation. |  | Enum: [Pending Running Succeeded Failed] <br />Optional: \{\} <br /> |
| `subphase` _string_ | Subphase describes what the operation is currently doing within the phase<br />(for example, TriggeringFailover, UpdatingSlotStatuses, or ReleasingLock). |  | Optional: \{\} <br /> |
| `message` _string_ | Message is a human-readable description of the current phase. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation began. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when the operation finished (successfully or not). |  | Optional: \{\} <br /> |
| `results` _[ReplicationOpsResult](#replicationopsresult) array_ | Results holds a per-volume summary of the operation outcome. A<br />migration updates it while it runs. |  | Optional: \{\} <br /> |
| `planID` _string_ | PlanID is the storage control plane's migration plan that a migration<br />operation drives. It is set once the plan is created and never replaced. |  | Optional: \{\} <br /> |
| `forecast` _[ReplicationOpsForecast](#replicationopsforecast)_ | Forecast is the latest estimate of how much data a migration still has<br />to copy and when it completes. |  | Optional: \{\} <br /> |
| `warnings` _string array_ | Warnings are the risks the storage control plane found when it planned<br />the migration and did not refuse it for, such as too little free<br />capacity on the source for the snapshots the copy pins. |  | Optional: \{\} <br /> |


#### ReplicationPair



ReplicationPair defines the source and target clusters for a replication relationship.
It is reusable configuration — multiple ReplicationPolicies may reference the same pair
to replicate volumes between the same two clusters with different schedules or retention.
The operator ensures the corresponding backend ReplicationTarget exists and stores its ID
in status.backendTargetID for use by ReplicationPolicy resources.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationPair
metadata:
  name: string
spec:
  sourceCluster: string
  targetCluster: string
  peer:
    endpoint: '^https?://'
    credentialsSecretRef: string
status:
  ready: boolean
  backendTargetID: string
  message: string
  conditions:
    - Condition
  activeOpsRef: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha1` | | |
| `kind` _string_ | `ReplicationPair` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[ReplicationPairSpec](#replicationpairspec)_ |  |  |  |
| `status` _[ReplicationPairStatus](#replicationpairstatus)_ |  |  |  |


#### ReplicationPairSpec



ReplicationPairSpec defines the source and target clusters for a replication relationship.



_Appears in:_
- [ReplicationPair](#replicationpair)

_Example:_

```yaml
sourceCluster: string
targetCluster: string
peer:
  endpoint: '^https?://'
  credentialsSecretRef: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `sourceCluster` _string_ | SourceCluster is the name of the local StorageCluster (the replication source).<br />It cannot change once set. |  | Required: \{\} <br /> |
| `targetCluster` _string_ | TargetCluster is the name or UUID of the remote cluster (the replication target).<br />Immutable after creation. |  | Required: \{\} <br /> |
| `peer` _[ReplicationPeer](#replicationpeer)_ | Peer names the control plane that manages TargetCluster when it is not<br />this site's own: each site runs its own control plane and the two share no<br />database (the control-plane split). The backend target is then created with<br />the peer's endpoint and credential, and the CSI driver gets an entry for<br />TargetCluster through the peer, so a volume handle naming it resolves.<br />Unset: TargetCluster is in this site's control plane, as before. |  | Optional: \{\} <br /> |


#### ReplicationPairStatus



ReplicationPairStatus holds the observed state of a ReplicationPair.



_Appears in:_
- [ReplicationPair](#replicationpair)

_Example:_

```yaml
ready: boolean
backendTargetID: string
message: string
conditions:
  - Condition
activeOpsRef: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `ready` _boolean_ | Ready is true when the backend ReplicationTarget has been created and is available. |  | Optional: \{\} <br /> |
| `backendTargetID` _string_ | BackendTargetID is the UUID of the backend ReplicationTarget resource. |  | Optional: \{\} <br /> |
| `message` _string_ | Message provides a human-readable description of the current state. |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions holds standard Kubernetes condition types. |  | Optional: \{\} <br /> |
| `activeOpsRef` _string_ | ActiveOpsRef is the name of the ReplicationOps currently holding the<br />target-scope lock on this pair. Only one scope=target ReplicationOps may<br />be active per pair at a time. |  | Optional: \{\} <br /> |


#### ReplicationPeer



ReplicationPeer is the control plane that manages a pair's target cluster.



_Appears in:_
- [ReplicationPairSpec](#replicationpairspec)

_Example:_

```yaml
endpoint: '^https?://'
credentialsSecretRef: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `endpoint` _string_ | Endpoint is the root URL of the peer control plane's API, e.g.<br />http://10.70.3.21:15000. |  | Pattern: `^https?://` <br />Required: \{\} <br /> |
| `credentialsSecretRef` _string_ | CredentialsSecretRef names a Secret in the pair's namespace. Its key<br />"secret" holds the bearer credential the peer accepts for TargetCluster;<br />its optional key "ca.crt" holds the PEM bundle that signs the peer's<br />certificate (without it, the system trust store). |  | MinLength: 1 <br />Required: \{\} <br /> |


#### ReplicationPolicy



ReplicationPolicy defines the replication schedule and retention for volumes replicated
between the clusters defined by a ReplicationPair.
A StorageClass or PVC references a policy via the storage.simplyblock.io/replication-policy
annotation. The operator automatically creates one ReplicationSlot per bound PVC.
Deletion is blocked while any ReplicationSlots reference this policy.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationPolicy
metadata:
  name: string
spec:
  pairRef: string
  mode: string
  interval: string
  snapshotRetention: integer
status:
  ready: boolean
  backendPolicyID: string
  slotCount: integer
  activeOpsRef: string
  conditions:
    - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha1` | | |
| `kind` _string_ | `ReplicationPolicy` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[ReplicationPolicySpec](#replicationpolicyspec)_ |  |  |  |
| `status` _[ReplicationPolicyStatus](#replicationpolicystatus)_ |  |  |  |


#### ReplicationPolicySpec



ReplicationPolicySpec defines the desired replication schedule and retention.



_Appears in:_
- [ReplicationPolicy](#replicationpolicy)

_Example:_

```yaml
pairRef: string
mode: string
interval: string
snapshotRetention: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `pairRef` _string_ | PairRef is the name of the ReplicationPair that defines the source and target clusters.<br />Multiple ReplicationPolicies may reference the same pair with different schedules. |  | Required: \{\} <br /> |
| `mode` _string_ | Mode controls replication semantics.<br />failover: target is a DR standby; volumes are read-only on the target.<br />migration: planned online cutover to the target cluster. | failover | Enum: [failover migration] <br />Optional: \{\} <br /> |
| `interval` _string_ | Interval is how often a replication snapshot is taken (e.g. "5m", "1h"). | 5m | Optional: \{\} <br /> |
| `snapshotRetention` _integer_ | SnapshotRetention is the minimum number of snapshots to retain on the target. | 3 | Minimum: 2 <br />Optional: \{\} <br /> |


#### ReplicationPolicyStatus



ReplicationPolicyStatus holds the observed state of a ReplicationPolicy.



_Appears in:_
- [ReplicationPolicy](#replicationpolicy)

_Example:_

```yaml
ready: boolean
backendPolicyID: string
slotCount: integer
activeOpsRef: string
conditions:
  - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `ready` _boolean_ | Ready is true when the backend ReplicationPolicy has been created. |  | Optional: \{\} <br /> |
| `backendPolicyID` _string_ | BackendPolicyID is the UUID of the backend ReplicationPolicy resource. |  | Optional: \{\} <br /> |
| `slotCount` _integer_ | SlotCount is the number of ReplicationSlot CRs currently managed by this policy. |  | Optional: \{\} <br /> |
| `activeOpsRef` _string_ | ActiveOpsRef is the name of the currently running ReplicationOps CR.<br />Empty when no operation is in progress. |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions holds standard Kubernetes condition types. |  | Optional: \{\} <br /> |


#### ReplicationSlot



ReplicationSlot tracks the live replication state for a single PVC.
One ReplicationSlot is created per PVC by the PVCAnnotationWatcher controller when
a PVC references a ReplicationPolicy via annotation. It is owned by its PVC, so
deleting the PVC cascades deletion and triggers a backend detach via the slot finalizer.
The ReplicationSlot reconciler drives all backend calls: attach, monitor, cutover,
failover, and detach.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha1
kind: ReplicationSlot
metadata:
  name: string
spec:
  policyRef: string
  pvcRef: string
  volumeID: string
status:
  state: string
  direction: string
  sourceLvolID: string
  targetLvolID: string
  targetNQN: string
  lastReplicatedAt: Time
  message: string
  conditions:
    - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha1` | | |
| `kind` _string_ | `ReplicationSlot` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[ReplicationSlotSpec](#replicationslotspec)_ |  |  |  |
| `status` _[ReplicationSlotStatus](#replicationslotstatus)_ |  |  |  |




#### ReplicationSlotSpec



ReplicationSlotSpec defines the identity of a per-volume replication slot.



_Appears in:_
- [ReplicationSlot](#replicationslot)

_Example:_

```yaml
policyRef: string
pvcRef: string
volumeID: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `policyRef` _string_ | PolicyRef names the ReplicationPolicy governing this slot: its name in the<br />slot's own namespace, or "<namespace>/<name>" for a policy in another<br />namespace, usually the StorageCluster's. It cannot change once set. |  | Required: \{\} <br /> |
| `pvcRef` _string_ | PVCRef is the name of the PVC being replicated. It cannot change once set. |  | Required: \{\} <br /> |
| `volumeID` _string_ | VolumeID is the backend volume handle of the source volume. The operator<br />updates it when the volume has moved to another cluster, for example after<br />a completed migration, so that replication attaches where the data is.<br />Format: "<clusterUUID>:<poolUUID>:<volumeUUID>" |  | Required: \{\} <br /> |




#### ReplicationSlotStatus



ReplicationSlotStatus holds the observed state of a ReplicationSlot.



_Appears in:_
- [ReplicationSlot](#replicationslot)

_Example:_

```yaml
state: string
direction: string
sourceLvolID: string
targetLvolID: string
targetNQN: string
lastReplicatedAt: Time
message: string
conditions:
  - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `state` _string_ | State is the current replication state for this slot. |  | Enum: [attaching replicating cutover_pending cutover_done failed_over detaching error] <br />Optional: \{\} <br /> |
| `direction` _string_ | Direction is which side of the replication relationship this cluster holds. |  | Enum: [source target] <br />Optional: \{\} <br /> |
| `sourceLvolID` _string_ | SourceLvolID is the UUID of the source volume on the source cluster. |  | Optional: \{\} <br /> |
| `targetLvolID` _string_ | TargetLvolID is the UUID of the replicated volume on the target cluster. |  | Optional: \{\} <br /> |
| `targetNQN` _string_ | TargetNQN is the NVMe NQN on the target cluster (populated after failover). |  | Optional: \{\} <br /> |
| `lastReplicatedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | LastReplicatedAt is the timestamp of the last successful replication snapshot. |  | Optional: \{\} <br /> |
| `message` _string_ | Message provides a human-readable description of the current state. |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions holds standard Kubernetes condition types. |  | Optional: \{\} <br /> |



## storage.simplyblock.io/v1alpha2

Package v1alpha2 is the current version of the storage.simplyblock.io API
group and the version the cluster stores. It declares the kinds that run
simplyblock on Kubernetes: entity kinds such as StorageCluster, StorageNode,
StoragePool, and StorageDevice, whose spec is the desired state simplyblock
converges on, and the Ops kind beside each of them, which requests one
imperative operation against its subject and reports how far that operation
got.

Several of these kinds also exist as v1alpha1, under property names that have
since been renamed. A manifest written against v1alpha1 is still accepted and
converted, and a client that asks for v1alpha1 gets the older spelling back.
A kind introduced in v1alpha2 has no v1alpha1 spelling.


### Resource Types
- [ClusterDeploymentConfig](#clusterdeploymentconfig)
- [ControlPlane](#controlplane)
- [ControlPlaneOps](#controlplaneops)
- [NFSExport](#nfsexport)
- [ObjectStore](#objectstore)
- [OperatorOps](#operatorops)
- [PersistentVolumeOps](#persistentvolumeops)
- [S3Bucket](#s3bucket)
- [SimplyblockDriver](#simplyblockdriver)
- [StorageBackup](#storagebackup)
- [StorageBackupOps](#storagebackupops)
- [StorageBackupPolicy](#storagebackuppolicy)
- [StorageCluster](#storagecluster)
- [StorageClusterOps](#storageclusterops)
- [StorageDevice](#storagedevice)
- [StorageDeviceOps](#storagedeviceops)
- [StorageFenceRemediation](#storagefenceremediation)
- [StorageFenceRemediationTemplate](#storagefenceremediationtemplate)
- [StorageGroupBackup](#storagegroupbackup)
- [StorageNode](#storagenode)
- [StorageNodeOps](#storagenodeops)
- [StoragePool](#storagepool)
- [StoragePoolOps](#storagepoolops)
- [StorageSiteDeployment](#storagesitedeployment)
- [StretchedCluster](#stretchedcluster)
- [TestFailover](#testfailover)
- [VolumeGroupReplicationOps](#volumegroupreplicationops)
- [VolumeGroupSnapshotOps](#volumegroupsnapshotops)



#### AggregateCapacity



AggregateCapacity is capacity summed over a supercluster's members, in bytes.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)
- [SuperclusterMemberStatus](#superclustermemberstatus)

_Example:_

```yaml
totalBytes: integer
usedBytes: integer
provisionedBytes: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `totalBytes` _integer_ | TotalBytes is the physical capacity. |  | Optional: \{\} <br /> |
| `usedBytes` _integer_ | UsedBytes is the physical capacity in use. |  | Optional: \{\} <br /> |
| `provisionedBytes` _integer_ | ProvisionedBytes is the capacity promised to volumes. |  | Optional: \{\} <br /> |


#### ArbitrationSpec



ArbitrationSpec tunes the control plane's arbitration for a cluster of
exactly two storage nodes. All fields are optional; omitted values take the
arbiter's defaults. The arbiter's hold and lease timings are the control
plane's own and have no setting here, because its API takes none.



_Appears in:_
- [ClusterTemplate](#clustertemplate)
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
hostFencing: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `hostFencing` _boolean_ | HostFencing lets Kubernetes follow the arbiter's fence of a node whose<br />state is unknown. The control plane revokes the node's NVMe host<br />identities on its peer, the operator sets the StorageFenced condition on<br />its Kubernetes node, and a NodeHealthCheck with a<br />StorageFenceRemediationTemplate applies the out-of-service taint, so its<br />pods and VMs restart on the peer within seconds. A partition then has a<br />winner instead of stopping I/O on both nodes. Requires the NodeHealthCheck<br />operator. |  | Optional: \{\} <br /> |


#### ArbitrationStatus



ArbitrationStatus is the operator's view of the arbiter's record for the
cluster, as last read from the control plane.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

_Example:_

```yaml
state: string
epoch: integer
fencedNodes:
  - string
hostFences:
  - node: string
    state: string
    winner: string
    epoch: integer
observedAt: Time
message: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `state` _string_ | State is the arbiter's state: steady, deciding, partitioned, degraded or<br />healing. |  | Optional: \{\} <br /> |
| `epoch` _integer_ | Epoch is the arbiter's current epoch. |  | Optional: \{\} <br /> |
| `fencedNodes` _string array_ | FencedNodes are the Kubernetes nodes that carry the storage-fenced taint<br />on the arbiter's request. |  | Optional: \{\} <br /> |
| `hostFences` _[HostFenceStatus](#hostfencestatus) array_ | HostFences are the control plane's host fences (spec.arbitration.hostFencing). |  | Optional: \{\} <br /> |
| `observedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | ObservedAt is when the operator last read the arbiter's record. |  | Optional: \{\} <br /> |
| `message` _string_ | Message explains why the record could not be read or applied. |  | Optional: \{\} <br /> |


#### AttachedClaim



AttachedClaim is one claim the policy currently covers, in Kubernetes terms
rather than in the control plane's.



_Appears in:_
- [StorageBackupPolicyStatus](#storagebackuppolicystatus)

_Example:_

```yaml
name: string
persistentVolumeName: string
lvolID: string
clusterID: string
attachedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the PersistentVolumeClaim's name in this namespace. |  | Required: \{\} <br /> |
| `persistentVolumeName` _string_ | PersistentVolumeName is the volume behind it. |  | Optional: \{\} <br /> |
| `lvolID` _string_ | LvolID is the logical volume the control plane attached the policy to. It<br />is what a detach addresses, and it is recorded per claim so that a claim<br />rebound onto a new volume is detached from the old one rather than<br />silently left attached. |  | Optional: \{\} <br /> |
| `clusterID` _string_ | ClusterID is the backend cluster the claim's volume is in, whose policy<br />it is attached to. |  | Optional: \{\} <br /> |
| `attachedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | AttachedAt is when the claim started matching the selector. |  | Optional: \{\} <br /> |


#### BackupCopy



BackupCopy is the copy itself: what it is, what it cost, and what it depends
on.



_Appears in:_
- [StorageBackupStatus](#storagebackupstatus)

_Example:_

```yaml
backupID: string
s3ID: integer
size: integer
previousBackupID: string
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `backupID` _string_ | BackupID is the control plane's identifier for the copy. |  | Optional: \{\} <br /> |
| `s3ID` _integer_ | S3ID is the object behind the copy in the store. It is what somebody<br />reconciling a bill against a bucket listing matches on. |  | Optional: \{\} <br /> |
| `size` _integer_ | Size is the copy's size in bytes, which is what a bill tracks. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `previousBackupID` _string_ | PreviousBackupID names the backup this one is incremental against, where<br />the control plane reports one. It makes the chain legible, which matters<br />because deleting a backup another depends on is not obviously safe. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt and CompletedAt bound how long the copy took. They are the<br />backup's own reported interval rather than transitions the operator<br />observed, because the stream coalesces and a small backup can be complete<br />before the operator ever saw it start. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ |  |  | Optional: \{\} <br /> |


#### BackupCredentials



BackupCredentials is how a backup store's endpoint is authenticated to.
Source selects the method, and SecretRef is required for Secret and
rejected for ProviderChain.



_Appears in:_
- [BackupStoreSpec](#backupstorespec)

_Example:_

```yaml
source: BackupCredentialsSource
secretRef: LocalObjectReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `source` _[BackupCredentialsSource](#backupcredentialssource)_ | Source selects how credentials are obtained. Secret, the default, reads<br />a static access key and secret key from SecretRef. ProviderChain names<br />no Secret and authenticates through the AWS SDK's default credential<br />provider chain instead, which is how a cluster reaches its bucket with<br />no access key stored anywhere in Kubernetes. | Secret | Enum: [Secret ProviderChain] <br />Required: \{\} <br /> |
| `secretRef` _[LocalObjectReference](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#localobjectreference-v1-core)_ | SecretRef names the Secret holding access_key_id and secret_access_key.<br />Required when source is Secret, and rejected when source is<br />ProviderChain. |  | Optional: \{\} <br /> |


#### BackupCredentialsSource

_Underlying type:_ _string_

BackupCredentialsSource selects how a backup store's credentials are
obtained: a Secret holding a static access key and secret key, or the AWS
SDK's default credential provider chain, which on Amazon EKS resolves
through a service account's IAM role.

_Validation:_
- Enum: [Secret ProviderChain]

_Appears in:_
- [BackupCredentials](#backupcredentials)

| Field | Description |
| --- | --- |
| `Secret` | BackupCredentialsSourceSecret reads a static access key and secret key<br />from the Secret SecretRef names.<br /> |
| `ProviderChain` | BackupCredentialsSourceProviderChain names no Secret at all and<br />authenticates through the AWS SDK's default credential provider chain<br />instead: an EC2 instance profile, environment variables, or a<br />Kubernetes service account's IAM role (IRSA on Amazon EKS, OIDC<br />federation elsewhere).<br /> |


#### BackupGroup



BackupGroup is the consistency-group generation a backup belongs to, when it
is a member of a group backup. It ties the member copies of one generation
together so a group backup is legible as a unit without a separate object.
Part of status.source: written once from the store and never updated.



_Appears in:_
- [BackupSource](#backupsource)

_Example:_

```yaml
groupBackupID: string
consistencyGroupName: string
generation: integer
memberCount: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `groupBackupID` _string_ | GroupBackupID is the control-plane group backup this member belongs to.<br />Every member copy of one generation shares it, which is also carried as the<br />storage.simplyblock.io/group-backup-id label so the members are a selector. |  | Optional: \{\} <br /> |
| `consistencyGroupName` _string_ | ConsistencyGroupName is the consistency group the generation was taken from. |  | Optional: \{\} <br /> |
| `generation` _integer_ | Generation is the group sequence this backup's generation was stamped with,<br />so copies of the same generation can be recognized as one point in time. |  | Optional: \{\} <br /> |
| `memberCount` _integer_ | MemberCount is how many members the generation has, so a reader can tell a<br />complete group backup from a partial one without listing every member. |  | Optional: \{\} <br /> |


#### BackupPolicyMemberStatus



BackupPolicyMemberStatus is the policy in one member cluster of a
supercluster.



_Appears in:_
- [StorageBackupPolicyStatus](#storagebackuppolicystatus)

_Example:_

```yaml
cluster: string
clusterID: string
policyID: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `cluster` _string_ | Cluster is the member StorageCluster. |  |  |
| `clusterID` _string_ | ClusterID is the member's backend cluster. |  | Optional: \{\} <br /> |
| `policyID` _string_ | PolicyID is the control plane's identifier for the policy in that<br />member. |  | Optional: \{\} <br /> |


#### BackupRequest



BackupRequest asks for one backup of one claim.



_Appears in:_
- [StorageBackupSpec](#storagebackupspec)

_Example:_

```yaml
claimName: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `claimName` _string_ | ClaimName is the PersistentVolumeClaim to back up, in this object's own<br />namespace. It must be bound to a volume this product provisioned. |  | MaxLength: 253 <br />MinLength: 1 <br />Required: \{\} <br /> |


#### BackupSource



BackupSource is what the volume was when the copy was taken. It is written
once and never updated: the pool a volume was in when it was backed up is a
fact about the backup, and rewriting it when the volume moves would destroy
the only record of where the data came from. A restore reads it to know what
it is restoring.



_Appears in:_
- [StorageBackupStatus](#storagebackupstatus)

_Example:_

```yaml
claimName: string
claimNamespace: string
persistentVolumeName: string
poolName: string
poolUUID: string
lvolID: string
lvolName: string
fsType: string
volumeMode: PersistentVolumeMode
snapshotID: string
snapshotName: string
nodeID: string
clusterUUID: string
group:
  groupBackupID: string
  consistencyGroupName: string
  generation: integer
  memberCount: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `claimName` _string_ | ClaimName and ClaimNamespace are the PersistentVolumeClaim the copy was<br />taken from. They are the pair a user recognizes, and the reason the claim<br />rather than the volume is the printed column. |  | Optional: \{\} <br /> |
| `claimNamespace` _string_ |  |  | Optional: \{\} <br /> |
| `persistentVolumeName` _string_ | PersistentVolumeName is the PV that was copied. |  | Optional: \{\} <br /> |
| `poolName` _string_ | PoolName and PoolUUID are the StoragePool the volume was in. A restore<br />names its own target pool rather than defaulting to this one, because a<br />backup discovered from a shared store may name a pool this cluster does<br />not have. |  | Optional: \{\} <br /> |
| `poolUUID` _string_ |  |  | Optional: \{\} <br /> |
| `lvolID` _string_ | LvolID and LvolName identify the logical volume that was copied. |  | Optional: \{\} <br /> |
| `lvolName` _string_ |  |  | Optional: \{\} <br /> |
| `fsType` _string_ | FSType is the filesystem the volume was formatted with, which a restore<br />needs in order to produce a mountable claim. |  | Optional: \{\} <br /> |
| `volumeMode` _[PersistentVolumeMode](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#persistentvolumemode-v1-core)_ | VolumeMode is how the source volume was presented to its workload: as a<br />filesystem or as a raw block device. A restore needs it because a claim<br />restored as Filesystem from a Block source is staged as a blank device<br />and formatted over the data. |  | Enum: [Filesystem Block] <br />Optional: \{\} <br /> |
| `snapshotID` _string_ | SnapshotID and SnapshotName identify the snapshot the backup was taken<br />from. |  | Optional: \{\} <br /> |
| `snapshotName` _string_ |  |  | Optional: \{\} <br /> |
| `nodeID` _string_ | NodeID is the storage node the copy was read from. It belongs to the<br />source rather than to the copy: it says which machine held the data, which<br />is what somebody correlating a backup against a node failure needs. |  | Optional: \{\} <br /> |
| `clusterUUID` _string_ | ClusterUUID is the cluster the volume lived in, which differs from the<br />backup's own cluster when another cluster wrote it. |  | Optional: \{\} <br /> |
| `group` _[BackupGroup](#backupgroup)_ | Group is the group backup this copy belongs to, when it is a member of a<br />consistency-group backup. Absent for a standalone single-volume backup. |  | Optional: \{\} <br /> |


#### BackupSpec



BackupSpec parameterizes the Backup action and is ignored by the others.



_Appears in:_
- [ControlPlaneOpsSpec](#controlplaneopsspec)

_Example:_

```yaml
blobStore: string
backupName: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `blobStore` _string_ | BlobStore is the destination, in the form the FoundationDBBackup CRD takes<br />it. The operator copies it through rather than interpreting it, since the<br />backup is the FoundationDB operator's to perform. |  | Required: \{\} <br /> |
| `backupName` _string_ | BackupName is the FoundationDBBackup to create or trigger. Absent uses the<br />one already configured for the cluster, and fails when there is none and<br />no name to create. |  | Optional: \{\} <br /> |


#### BackupStoreSpec



BackupStoreSpec is the S3 location a cluster's backups live in, and the
credentials to reach it. It is a location and nothing else: how backups are
taken and what they contain are the control plane's, and this block only says
where they go. It is both the target copies are written to and the inventory
the operator walks to produce StorageBackup objects.

A cluster can be created without a store and given one later (the field's
own +k8s:immutable marker enforces exactly that transition, once), and what
changes when it is first set is which backups have objects, since the
object set is derived from the location rather than accumulated.

A ClusterDeploymentConfig's template embeds this type, and a draft takes any
edit until it is approved, so the update rules are the
StorageClusterSpec's rather than this type's.



_Appears in:_
- [ClusterTemplate](#clustertemplate)
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
bucket: string
region: string
credentialsSecretRef: LocalObjectReference
credentials:
  source: BackupCredentialsSource
  secretRef: LocalObjectReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `endpoint` _string_ | Endpoint is the S3 endpoint, for example, https://s3.example.com. |  | Pattern: `^https?://[a-zA-Z0-9.-]+(:[0-9]\{1,5\})?(/.*)?$` <br />Required: \{\} <br /> |
| `bucket` _string_ | Bucket is the bucket backups are written to and read from. |  | Required: \{\} <br /> |
| `region` _string_ | Region is the bucket's region, for endpoints that do not imply one. |  | Optional: \{\} <br /> |
| `credentialsSecretRef` _[LocalObjectReference](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#localobjectreference-v1-core)_ | CredentialsSecretRef names the Secret holding the access key and the<br />secret key.<br />Deprecated: set Credentials instead, with source: Secret and this same<br />name under secretRef. This field cannot express ProviderChain, so a<br />store that authenticates without a static key has to use Credentials.<br />Set exactly one of the two. |  | Optional: \{\} <br /> |
| `credentials` _[BackupCredentials](#backupcredentials)_ | Credentials is how this store's endpoint is authenticated to. Replaces<br />CredentialsSecretRef, which could only ever name a Secret. Set exactly<br />one of the two. |  | Optional: \{\} <br /> |


#### BaselineColdStartPolicy

_Underlying type:_ _string_

BaselineColdStartPolicy selects what happens to a node with fewer than
BaselineMinSamples samples in the window: a freshly onboarded node, or one
whose probe sidecar has just started.

_Validation:_
- Enum: [Defer PartialWindow]

_Appears in:_
- [VolumeAutoPlacementSettings](#volumeautoplacementsettings)

| Field | Description |
| --- | --- |
| `Defer` | BaselineColdStartDefer omits an under-sampled node from the cycle: it is<br />neither a migration source nor a target until it has accumulated enough<br />samples, which avoids acting on a noisy baseline.<br /> |
| `PartialWindow` | BaselineColdStartPartialWindow computes the baseline from whatever<br />samples exist, accepting a noisier baseline early on so that rebalancing<br />engages sooner. It is the default.<br /> |


#### BaselineStrategy

_Underlying type:_ _string_

BaselineStrategy selects how the per-node latency baseline, the denominator
of the rebalancing deviation signal, is derived.

_Validation:_
- Enum: [Benchmark RollingWindow]

_Appears in:_
- [VolumeAutoPlacementSettings](#volumeautoplacementsettings)

| Field | Description |
| --- | --- |
| `Benchmark` | BaselineStrategyBenchmark uses the one-shot fio measurement taken on a<br />fresh cluster and frozen on the node's status. It is simple and tends to<br />read too low, because an idle cluster is far faster than a loaded one and<br />every loaded node then shows a large deviation.<br /> |
| `RollingWindow` | BaselineStrategyRollingWindow derives the baseline from a rolling window<br />of the probe sidecar's latency series, using an outlier-rejecting<br />estimator. It reflects each node's recent operating latency rather than<br />an idle measurement, and is the default.<br /> |


#### BlockDeviceUnit

_Underlying type:_ _string_

BlockDeviceUnit is what a logical block device run hands to a cluster: whole
disks or partitions. A cluster is built from one of the two and never both.

_Validation:_
- Enum: [Disks Partitions]

_Appears in:_
- [DiscoverSpec](#discoverspec)

| Field | Description |
| --- | --- |
| `Disks` | BlockDeviceUnitDisks proposes whole disks and no partition. It is what<br />an unset spec.discover.blockDeviceUnit means.<br /> |
| `Partitions` | BlockDeviceUnitPartitions proposes partitions, one of each disk, and no<br />whole disk except the one a dedicated journal device needs.<br /> |


#### CancelTaskSpec



CancelTaskSpec parameterizes the CancelTask action.



_Appears in:_
- [StorageClusterOpsSpec](#storageclusteropsspec)

_Example:_

```yaml
taskID: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `taskID` _string_ | TaskID names the entry of StorageCluster.status.tasks to cancel, by the<br />control plane's identifier for it rather than by its position in the<br />list. |  | Required: \{\} <br /> |


#### CapacityThresholdSpec



CapacityThresholdSpec is one capacity alarm level, as a figure for used
capacity and one for provisioned capacity.



_Appears in:_
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
capacity: integer
provisionedCapacity: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `capacity` _integer_ | Capacity is the used-capacity threshold. |  | Optional: \{\} <br /> |
| `provisionedCapacity` _integer_ | ProvisionedCapacity is the provisioned-capacity threshold. |  | Optional: \{\} <br /> |


#### ClusterDeploymentConfig



ClusterDeploymentConfig is a whole simplyblock deployment written down as one
reviewable document: the environment, the cluster, and the node sets with
their workers, interfaces, and devices. An administrator reviews it, approves
it, and the operator expands it into a StorageCluster and its StorageNodes.

It is ephemeral. Everything the expansion produces is self-describing, so the
document can be edited or deleted once it has been expanded, and nothing reads
it afterward.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: ClusterDeploymentConfig
metadata:
  name: string
spec:
  approved: boolean
  environment: KubernetesEnvironment
  hostOS:
    distro: '^[a-z0-9][a-z0-9._-]*$'
    family: HostOSFamily
  clusterRef: string
  cluster:
    name: string
    network:
      podNetwork: boolean
      spdkOnHostNetwork: boolean
      data:
        - networkAttachmentRef:
            name: string
            addressPool:
              subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
              first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
              last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
    maxSubsystemCount: integer
    vcpuCount: integer
    minHugePagesSize: string
    enableDriveFormat: boolean
    enableJournalDevice: boolean
    socketsToUse:
      - string
    nodesPerSocket: integer
    initContainerResources: ResourceRequirements
    tolerations:
      - Toleration
    containerResources: ResourceRequirements
    nodeProvisioningBudget: integer
    enableChecksumValidation: boolean
    enableAtomicity4K: boolean
    enableMetadataJournal: boolean
    enableCpuTopology: boolean
    enableKubeletConfiguration: boolean
    talosMachineConfig: TalosMachineConfigMode
    stripe:
      dataChunks: integer
      parityChunks: integer
    clusterMode: ClusterMode
    enableArbitration: boolean
    arbitration:
      hostFencing: boolean
    fabricType: string
    openshift:
      machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
    ports:
      nvmf: integer
      rpc: integer
      nodeAgent: integer
    enableFailureDomains: boolean
    enableSyncReplication: boolean
    stretched:
      site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
      peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
      peerCluster: string
      role: StretchedRole
    enableNodeAffinity: boolean
    backup:
      endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
      bucket: string
      region: string
      credentialsSecretRef: LocalObjectReference
      credentials:
        source: BackupCredentialsSource
        secretRef: LocalObjectReference
    kms:
      vault:
        endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
      kmip:
        endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
  images:
    nodeAgent:
      image: ImageReference
      imagePullPolicy: PullPolicy
    spdk:
      image: ImageReference
      imagePullPolicy: PullPolicy
    spdkProxy:
      image: ImageReference
      imagePullPolicy: PullPolicy
    talosctl:
      image: '^($|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]{64})?)$'
  nodeSets:
    - name: string
      groups:
        - name: string
          workers:
            - string
          mgmtInterface: string
          dataInterfaces:
            - string
          networkAttachment:
            management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
            data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
          devices:
            nvme:
              - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
            block:
              - '^/dev/[a-zA-Z0-9._:/-]+$'
          failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
          site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
          spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
          reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
          journalManager:
            count: integer
            percentPerDevice: integer
      cluster:
        vcpuCount: integer
        maxSubsystemCount: integer
        minHugePagesSize: string
        socketsToUse:
          - string
        nodesPerSocket: integer
        stripe:
          dataChunks: integer
          parityChunks: integer
status:
  phase: ClusterDeploymentConfigPhase
  step: KubeSnapshot
  clusterRef: string
  members:
    - nodeSet: string
      cluster: string
  nodeRefs:
    - string
  message: string
  observedGeneration: integer
  expansionStartedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `ClusterDeploymentConfig` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[ClusterDeploymentConfigSpec](#clusterdeploymentconfigspec)_ |  |  |  |
| `status` _[ClusterDeploymentConfigStatus](#clusterdeploymentconfigstatus)_ |  |  |  |


#### ClusterDeploymentConfigPhase

_Underlying type:_ _string_

ClusterDeploymentConfigPhase is where the operator has got to with this
document.

_Validation:_
- Enum: [Draft Expanding Expanded Failed]

_Appears in:_
- [ClusterDeploymentConfigStatus](#clusterdeploymentconfigstatus)

| Field | Description |
| --- | --- |
| `Draft` | ClusterDeploymentConfigPhaseDraft is an unapproved document. It is<br />validated on every reconcile and expanded on none.<br /> |
| `Expanding` | ClusterDeploymentConfigPhaseExpanding is an approved document being<br />turned into a cluster and its nodes.<br /> |
| `Expanded` | ClusterDeploymentConfigPhaseExpanded is a document whose objects exist.<br /> |
| `Failed` | ClusterDeploymentConfigPhaseFailed is a document the expansion refused or<br />could not finish. It is final, with one exception: a document that failed<br />in its last step, waiting for nodes it had already created, becomes<br />Expanded if those nodes come online within a day and the activation it<br />owed is asked for.<br /> |


#### ClusterDeploymentConfigSpec



ClusterDeploymentConfigSpec is a whole simplyblock deployment as one
reviewable document.

The third rule is the device class one. A document describes one cluster and a
cluster is built out of one class of backend storage, so every group of every
node set names the same member of its DeviceSelection. The expansion reads the
class off them and stamps it onto the cluster it creates, which is why the
document carries no field for it.



_Appears in:_
- [ClusterDeploymentConfig](#clusterdeploymentconfig)

_Example:_

```yaml
approved: boolean
environment: KubernetesEnvironment
hostOS:
  distro: '^[a-z0-9][a-z0-9._-]*$'
  family: HostOSFamily
clusterRef: string
cluster:
  name: string
  network:
    podNetwork: boolean
    spdkOnHostNetwork: boolean
    data:
      - networkAttachmentRef:
          name: string
          addressPool:
            subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
            first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
            last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
  maxSubsystemCount: integer
  vcpuCount: integer
  minHugePagesSize: string
  enableDriveFormat: boolean
  enableJournalDevice: boolean
  socketsToUse:
    - string
  nodesPerSocket: integer
  initContainerResources: ResourceRequirements
  tolerations:
    - Toleration
  containerResources: ResourceRequirements
  nodeProvisioningBudget: integer
  enableChecksumValidation: boolean
  enableAtomicity4K: boolean
  enableMetadataJournal: boolean
  enableCpuTopology: boolean
  enableKubeletConfiguration: boolean
  talosMachineConfig: TalosMachineConfigMode
  stripe:
    dataChunks: integer
    parityChunks: integer
  clusterMode: ClusterMode
  enableArbitration: boolean
  arbitration:
    hostFencing: boolean
  fabricType: string
  openshift:
    machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
  ports:
    nvmf: integer
    rpc: integer
    nodeAgent: integer
  enableFailureDomains: boolean
  enableSyncReplication: boolean
  stretched:
    site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
    peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
    peerCluster: string
    role: StretchedRole
  enableNodeAffinity: boolean
  backup:
    endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
    bucket: string
    region: string
    credentialsSecretRef: LocalObjectReference
    credentials:
      source: BackupCredentialsSource
      secretRef: LocalObjectReference
  kms:
    vault:
      endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
    kmip:
      endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
images:
  nodeAgent:
    image: ImageReference
    imagePullPolicy: PullPolicy
  spdk:
    image: ImageReference
    imagePullPolicy: PullPolicy
  spdkProxy:
    image: ImageReference
    imagePullPolicy: PullPolicy
  talosctl:
    image: '^($|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]{64})?)$'
nodeSets:
  - name: string
    groups:
      - name: string
        workers:
          - string
        mgmtInterface: string
        dataInterfaces:
          - string
        networkAttachment:
          management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
          data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
        devices:
          nvme:
            - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
          block:
            - '^/dev/[a-zA-Z0-9._:/-]+$'
        failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
        site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
        spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
        reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
        journalManager:
          count: integer
          percentPerDevice: integer
    cluster:
      vcpuCount: integer
      maxSubsystemCount: integer
      minHugePagesSize: string
      socketsToUse:
        - string
      nodesPerSocket: integer
      stripe:
        dataChunks: integer
        parityChunks: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `approved` _boolean_ | Approved is the review gate. A document is expanded only once it is set,<br />and is validated but otherwise inert before that, which is what makes<br />reviewing a wrong document safe.<br />It is defaulted and serialized rather than omitted when false, and the<br />two are the same requirement read twice. A reviewer has to see the gate<br />they are being asked to open, and the rules above have to find the field<br />they read: a bool omitted when false is a key the apiserver never stores,<br />so a rule reading it fails rather than reading false, and the first rule<br />guarding approval denied every approval there could ever be. The has()<br />guards are what carry documents written before the default existed. | false | Optional: \{\} <br /> |
| `environment` _[KubernetesEnvironment](#kubernetesenvironment)_ | Environment is the Kubernetes distribution this deployment targets. It is a<br />shorthand the expansion spends: it sets enableKubeletConfiguration,<br />enableCpuTopology, and openShiftCluster on the cluster the document<br />produces, after which nothing reads it again. The worker's host OS is not<br />among them and is stated in hostOS, because a distribution decides what<br />Kubernetes does to a machine and not which packages the machine has. |  | Enum: [Vanilla OpenShift Rancher K3s Talos EKS GKE AKS OKE] <br />Optional: \{\} <br /> |
| `hostOS` _[HostOSSpec](#hostosspec)_ | HostOS is the operating system the workers run, which decides what the<br />host itself offers rather than what Kubernetes does to it. The expansion<br />spends the distro on StorageCluster.spec.storageNodes.ubuntuHost and<br />carries the family for the reviewer reading the document. |  | Optional: \{\} <br /> |
| `clusterRef` _string_ | ClusterRef names an existing StorageCluster this document adds to: the<br />nodes of every node set to a standalone cluster or a member, and one new<br />member per node set to a supercluster. Absent means the document creates<br />the cluster in Cluster. Setting it to a<br />cluster that does not exist, or leaving it absent when one already does,<br />is refused rather than reconciled.<br />The maximum is what a StorageCluster name may be and not the 253 an object<br />name may be: a reference between the two names nothing that can exist. |  | MaxLength: 63 <br />Optional: \{\} <br /> |
| `cluster` _[ClusterTemplate](#clustertemplate)_ | Cluster is the StorageCluster to create, or the sizing of the members to<br />add when ClusterRef names a supercluster, whose name is then not used.<br />Ignored when ClusterRef names a standalone cluster or a member. |  | Optional: \{\} <br /> |
| `images` _[DeploymentImages](#deploymentimages)_ | Images are the container images this deployment pins. Unstated, each field<br />the expansion would write keeps its own default. |  | Optional: \{\} <br /> |
| `nodeSets` _[NodeSet](#nodeset) array_ | NodeSets are the nodes the deployment is made of. At least one, and at<br />most 64. |  | MaxItems: 64 <br />MinItems: 1 <br />Required: \{\} <br /> |


#### ClusterDeploymentConfigStatus







_Appears in:_
- [ClusterDeploymentConfig](#clusterdeploymentconfig)

_Example:_

```yaml
phase: ClusterDeploymentConfigPhase
step: KubeSnapshot
clusterRef: string
members:
  - nodeSet: string
    cluster: string
nodeRefs:
  - string
message: string
observedGeneration: integer
expansionStartedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[ClusterDeploymentConfigPhase](#clusterdeploymentconfigphase)_ | Phase is the operator's own view of the document. |  | Enum: [Draft Expanding Expanded Failed] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the expansion machine within Expanding. |  | Optional: \{\} <br /> |
| `clusterRef` _string_ | ClusterRef names the StorageCluster the expansion produced or added to,<br />the supercluster when it produced one. It is a record rather than a<br />dependency: nothing resolves it after expansion, which is what makes the<br />document safe to delete. |  | Optional: \{\} <br /> |
| `members` _[ExpansionMember](#expansionmember) array_ | Members are the member clusters the expansion created or is creating, one<br />per node set, when the document produces a supercluster. Each name is<br />recorded before its member is created, so that a retry creates the same<br />member rather than drawing another name. |  | Optional: \{\} <br /> |
| `nodeRefs` _string array_ | NodeRefs names the StorageNode objects the expansion created, for the same<br />reason. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the document moves, and never a log. On a Draft it is what validation<br />found, which is what a reviewer reads before approving. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `expansionStartedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | ExpansionStartedAt is when the expansion machine was born, which is the<br />first reconcile after the document was approved. A document may sit as a<br />draft for as long as a review takes, so this is not creationTimestamp and<br />the difference is the whole point: how long a deployment takes is measured<br />from the moment somebody said yes.<br />It is the start of the expansion_duration_seconds metric, whose histogram<br />needs an instant that survives the operator restarting mid-expansion,<br />which nothing in memory and no step deadline supplies. |  | Optional: \{\} <br /> |




#### ClusterDeviceGrowthStatus



ClusterDeviceGrowthStatus is what one GrowDevices did to the devices of a
cluster.



_Appears in:_
- [StorageClusterOpsStatus](#storageclusteropsstatus)

_Example:_

```yaml
grown: boolean
factor: string
reason: string
devices:
  - deviceID: string
    size: integer
    unusedBytes: integer
unusedBytes: integer
errors:
  string: string
shrunk:
  - string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `grown` _boolean_ | Grown reports whether the devices grew. Nothing grows unless every data<br />device can grow by the same factor; Reason says why not. |  |  |
| `factor` _string_ | Factor is the growth factor applied to every data device, as a decimal<br />string ("1.5"), or "1" when nothing grew. |  |  |
| `reason` _string_ | Reason says why nothing grew. |  | Optional: \{\} <br /> |
| `devices` _[DeviceGrowthStatus](#devicegrowthstatus) array_ | Devices lists every data device with its new size and the part of its<br />block device that stays unused. |  | Optional: \{\} <br /> |
| `unusedBytes` _integer_ | UnusedBytes is the sum of the devices' unused capacity. |  | Optional: \{\} <br /> |
| `errors` _object (keys:string, values:string)_ | Errors maps the control-plane ID of each device that stopped the growth<br />to the reason. |  | Optional: \{\} <br /> |
| `shrunk` _string array_ | Shrunk lists the control-plane IDs of the devices whose block device is<br />smaller than the device. Shrinking is not supported; restore the LUN. |  | Optional: \{\} <br /> |


#### ClusterMode

_Underlying type:_ _string_

ClusterMode is how many storage nodes a cluster is built for.

_Validation:_
- Enum: [Single Dual Standard]

_Appears in:_
- [ClusterTemplate](#clustertemplate)
- [StorageClusterSpec](#storageclusterspec)

| Field | Description |
| --- | --- |
| `Single` | ClusterModeSingle is a cluster of one storage node.<br /> |
| `Dual` | ClusterModeDual is a cluster of exactly two storage nodes.<br /> |
| `Standard` | ClusterModeStandard is a cluster of three or more storage nodes.<br /> |


#### ClusterPortsSpec



ClusterPortsSpec is where a cluster's storage nodes listen.

The three are one block here and three fields on the StorageCluster, which is
the one place the document deliberately does not mirror the cluster's shape.
They are the same decision taken once — which ports this deployment's nodes
bind — and a reviewer reads them together or not at all, where the cluster
carries them flat because that is what shipped.

Every member is immutable on the cluster: a node binds its ports when it
starts and the control plane hands them out from the bases it was given at
cluster create, so the document is the only place any of them can be stated.

Each carries the control plane's own default, so a document that names the
block shows a reviewer the three numbers a cluster will actually run with
rather than three blanks they would have to know the backend to fill in.



_Appears in:_
- [ClusterTemplate](#clustertemplate)

_Example:_

```yaml
nvmf: integer
rpc: integer
nodeAgent: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nvmf` _integer_ | NVMf is the base of the NVMe-oF port range every node binds. It expands<br />into StorageCluster.spec.nvmfBasePort. | 4420 | Maximum: 65535 <br />Minimum: 1024 <br />Optional: \{\} <br /> |
| `rpc` _integer_ | Rpc is the base of the RPC port range every node binds. It expands into<br />StorageCluster.spec.rpcBasePort. | 8080 | Maximum: 65535 <br />Minimum: 1024 <br />Optional: \{\} <br /> |
| `nodeAgent` _integer_ | NodeAgent is the port each node's agent API listens on. It expands into<br />StorageCluster.spec.snodeApiPort, and it is named for the component<br />rather than for that field: the agent is what spec.images.nodeAgent pins<br />and what the storage-node DaemonSet runs. | 50001 | Maximum: 65535 <br />Minimum: 1024 <br />Optional: \{\} <br /> |


#### ClusterTask



ClusterTask is one asynchronous job the control plane is running, as of the
last frame of the task stream. It is a window rather than a record: a task
that reaches a terminal outcome leaves status.tasks, and what remains of it
is an event.

It carries no progress figure and no creation date, because the control plane
reports neither, which is why the list is in the control plane's order rather
than newest first.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

_Example:_

```yaml
id: string
type: string
status: string
retry: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `id` _string_ | ID is the control plane's identifier, and it is how a CancelTask<br />operation names the task. A position in the list is not an identity,<br />because the next frame may order it differently. |  | Required: \{\} <br /> |
| `type` _string_ | Type is what kind of job it is, in the control plane's own spelling: the<br />value is the backend's rather than this API's. |  | Optional: \{\} <br /> |
| `status` _string_ | Status is the control plane's own status string, and it is why this entry<br />carries no phase: the operator adds nothing to what the backend reports.<br />Its values are new, running, suspended, and done, of which only the<br />first three appear here. |  | Optional: \{\} <br /> |
| `retry` _integer_ | Retry is how many times the control plane has restarted this task. It is<br />the one number that separates a task that is slow from one that is<br />failing, and it is the closest thing the schema has to progress. |  | Minimum: 0 <br />Optional: \{\} <br /> |


#### ClusterTemplate



ClusterTemplate is the StorageCluster the expansion creates, where it creates
one. It carries the layout fields a cluster cannot change later, so that a
reviewer sees them before the cluster exists rather than after.



_Appears in:_
- [ClusterDeploymentConfigSpec](#clusterdeploymentconfigspec)
- [StorageSiteDraft](#storagesitedraft)

_Example:_

```yaml
name: string
network:
  podNetwork: boolean
  spdkOnHostNetwork: boolean
  data:
    - networkAttachmentRef:
        name: string
        addressPool:
          subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
          first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
          last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
maxSubsystemCount: integer
vcpuCount: integer
minHugePagesSize: string
enableDriveFormat: boolean
enableJournalDevice: boolean
socketsToUse:
  - string
nodesPerSocket: integer
initContainerResources: ResourceRequirements
tolerations:
  - Toleration
containerResources: ResourceRequirements
nodeProvisioningBudget: integer
enableChecksumValidation: boolean
enableAtomicity4K: boolean
enableMetadataJournal: boolean
enableCpuTopology: boolean
enableKubeletConfiguration: boolean
talosMachineConfig: TalosMachineConfigMode
stripe:
  dataChunks: integer
  parityChunks: integer
clusterMode: ClusterMode
enableArbitration: boolean
arbitration:
  hostFencing: boolean
fabricType: string
openshift:
  machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
ports:
  nvmf: integer
  rpc: integer
  nodeAgent: integer
enableFailureDomains: boolean
enableSyncReplication: boolean
stretched:
  site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
  peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
  peerCluster: string
  role: StretchedRole
enableNodeAffinity: boolean
backup:
  endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
  bucket: string
  region: string
  credentialsSecretRef: LocalObjectReference
  credentials:
    source: BackupCredentialsSource
    secretRef: LocalObjectReference
kms:
  vault:
    endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
  kmip:
    endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the StorageCluster's name, and is therefore held to what such a<br />name may be rather than to what an object name may be. A longer value is a<br />document the API server accepts and a CreatingCluster step that can never<br />succeed, since the cluster it would write is one the API server refuses. |  | MaxLength: 63 <br />Required: \{\} <br /> |
| `network` _[StorageNetworkSpec](#storagenetworkspec)_ | Network states the networks the storage nodes' SPDK pods attach to, which<br />is spec.storageNodes.network of the cluster this document creates. It is<br />set here and nowhere else, because a cluster's network is fixed when it is<br />created. Unstated, the nodes run on the host network. |  | Optional: \{\} <br /> |
| `maxSubsystemCount` _integer_ | MaxSubsystemCount is the maximum number of NVMe-oF subsystems each storage<br />node of this cluster serves. Required, because the StorageCluster's own<br />field is, and no StorageNode carries a copy of it. |  | Maximum: 500 <br />Minimum: 10 <br />Required: \{\} <br /> |
| `vcpuCount` _integer_ | VCPUCount is the number of vCPUs allocated to SPDK on each storage node of<br />this cluster. It is stated here and nowhere below, because the control<br />plane assumes it uniform across a cluster's nodes; CreatingNodes copies it<br />into every StorageNode.spec.config.sizing it writes. Required, because the<br />StorageCluster's own field is.<br />The floor is 4 rather than a hardware limit: a node must carry one core<br />beyond this budget for the system, and the control plane's core layout<br />assigns no NVMe-oF poller core at all for a 2-vCPU budget. |  | Minimum: 4 <br />Required: \{\} <br /> |
| `minHugePagesSize` _string_ | MinHugePagesSize is the smallest huge-page allocation each storage node of<br />this cluster makes: 100G or 1T, where a bare number is gigabytes. Like<br />VCPUCount it is the cluster's and is copied onto every node the expansion<br />writes. Omitted, each node uses the computed minimum. |  | MaxLength: 32 <br />Optional: \{\} <br /> |
| `enableDriveFormat` _boolean_ | EnableDriveFormat formats every device the document names before a storage<br />node takes it, which is how a drive carrying anything already is made<br />usable.<br />It says what is wanted rather than how, because the how differs by device<br />class: an NVMe device is formatted to a 4K block size, and a logical block<br />device has its signatures wiped. One field covers both, so a document does<br />not have to know which class the expansion will resolve it to.<br />It is on the document rather than defaulted further down because it is<br />destructive and the document is what somebody approves. A reviewer reading<br />a draft has to see that the drives it lists will be formatted, and be able<br />to strike it before approving; the cluster's own field is immutable once<br />the cluster exists, so a default nobody saw could not be undone either. |  | Optional: \{\} <br /> |
| `enableJournalDevice` _boolean_ | EnableJournalDevice dedicates the smallest NVMe device on each of this<br />deployment's workers to the journal manager, instead of carving a journal<br />partition out of every device.<br />For logical block devices it dedicates the smallest device of each node<br />to the journal, instead of carving one journal partition out of that<br />device (the default journal split), and needs two devices per node.<br />It is here rather than on a node set because it is immutable on the cluster<br />it lands on, for the reason SocketsToUse is: the on-disk layout a fleet was<br />built with is not one a later document can vary. It also costs a drive of<br />capacity per node, which is a trade a reviewer approves rather than one a<br />default makes for them. |  | Optional: \{\} <br /> |
| `socketsToUse` _string array_ | SocketsToUse restricts the deployment to selected NUMA sockets, and empty<br />means socket 0 alone. With NodesPerSocket it decides how many storage nodes<br />each worker runs, so a group of two workers on a two-socket layout expands<br />to four nodes.<br />It is here rather than on a node set because it is immutable on the cluster<br />it lands on: the layout a fleet was built with is not one a later document<br />can vary, and a reviewer should see it before the cluster exists. |  | MaxItems: 16 <br />items:MaxLength: 16 <br />Optional: \{\} <br /> |
| `nodesPerSocket` _integer_ | NodesPerSocket is how many storage nodes run per NUMA socket. See<br />SocketsToUse, which it multiplies. |  | Maximum: 8 <br />Minimum: 1 <br />Optional: \{\} <br /> |
| `initContainerResources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ | InitContainerResources sizes both of the storage node's init containers,<br />and expands into the cluster's own spec.storageNodes.initContainerResources.<br />They are sized apart from the container because they do a different job<br />and are gone before it starts: one writes the node's env file and the<br />other runs node_configure.py once, so what they need is a short burst<br />rather than the footprint of a process that runs for the node's life.<br />Stating either half replaces both, as with containerResources, and it is<br />a pointer for the same reason. |  | Optional: \{\} <br /> |
| `tolerations` _[Toleration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#toleration-v1-core) array_ | Tolerations are what the storage-node pods tolerate, and they expand into<br />the cluster's own spec.storageNodes.tolerations.<br />A fleet that dedicates machines to storage taints them, which is what<br />keeps everything else off. The DaemonSet that lands on those machines has<br />to tolerate the taint or it schedules nowhere, and a document that could<br />not say so described a deployment that does not start: the correction was<br />an edit to the cluster the document had just created, on a field the<br />document owns everywhere else.<br />A growth document states none. It names a cluster rather than describing<br />one, and that cluster already carries what its storage nodes tolerate. |  | MaxItems: 32 <br />Optional: \{\} <br /> |
| `containerResources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ | ContainerResources sizes the storage-node container, and expands into the<br />cluster's own spec.storageNodes.containerResources.<br />The container it sizes is the node's management API rather than SPDK,<br />which runs in a pod of its own: what outgrows the default is a node<br />answering for many subsystems, not a node moving more data. It is on the<br />document because a deployment is where a fleet's sizing is decided, and<br />a cluster written from a document that could not say so had to be edited<br />afterward on a field the document owns everywhere else.<br />Stating either half replaces both. The defaults apply to a cluster that<br />states neither requests nor limits, so a document stating requests alone<br />produces a container with no limits rather than one with the default<br />limits, and a memory limit is what has the kubelet evict a leaking agent<br />rather than losing the worker.<br />It is a pointer because a resource block is a struct, and a struct with<br />omitempty is serialized whether or not anything is in it: as a value,<br />every document a discovery run writes would carry an empty<br />containerResources that says nothing and that a reviewer has to decide<br />about. |  | Optional: \{\} <br /> |
| `nodeProvisioningBudget` _integer_ | NodeProvisioningBudget is how many workers the expansion may have in the<br />node-add process at once. It expands into the cluster's own<br />spec.storageNodes.nodeProvisioningBudget, whose meaning it shares: the cap<br />is counted by distinct worker, so a two-socket host spends one of the<br />budget, and a worker hosting a FoundationDB pod is sequential whatever the<br />budget says.<br />It is on the document because a document is what states the size of a<br />deployment, and a deployment of thirty workers added one at a time is the<br />difference between an afternoon and a week. Omitted, the cluster's default<br />of one applies, which is the serial behavior. |  | Minimum: 1 <br />Optional: \{\} <br /> |
| `enableChecksumValidation` _boolean_ | EnableChecksumValidation turns on inline CRC validation of every I/O, for<br />silent-data-error protection.<br />It is on the document because it is immutable on the cluster it lands on:<br />the backend bakes the checksum method into each device when the cluster is<br />created and never re-applies it, so a cluster created without this is one<br />nobody can turn it on for. A deployment that wants its data checked has to<br />say so here or not at all. |  | Optional: \{\} <br /> |
| `enableAtomicity4K` _boolean_ | EnableAtomicity4K enforces 4K write atomicity on every device this<br />deployment names, which is what lets checksum validation run on devices<br />whose logical block size is under the data plane's 4K minimum.<br />It is the route to checked I/O on a device that cannot be reformatted: a<br />logical block device's block size is fixed by the drive, and some NVMe<br />devices offer no 4K format either. Where a device can be reformatted,<br />EnableDriveFormat is the other route and this is unnecessary.<br />It is an enforcement because the question is often unanswerable. A SATA<br />drive presenting 512-byte logical blocks over a 4K physical sector reports<br />512 and nothing more, and a kernel older than 6.11 publishes no atomic<br />write attributes at all. Where a device does answer, the storage node's<br />report carries it, and a reviewer approves this against that rather than<br />against a vendor's datasheet -- because enforcing a guarantee the hardware<br />does not keep is how a torn write becomes a checksum that silently<br />disagrees with it.<br />It means nothing unless EnableChecksumValidation is set, which is the<br />cluster's own rule and is left to the cluster to enforce. |  | Optional: \{\} <br /> |
| `enableMetadataJournal` _boolean_ | EnableMetadataJournal journals the lvstore's metadata pages against torn<br />writes, which a device needs when it does not complete a 4K write whole.<br />It is on the document because it is immutable on the cluster it lands on:<br />the data plane records it when the cluster's lvstores are created. A<br />discovery run derives it from the devices it found: on when any of them<br />is not known to be 4K-write atomic once formatted. |  | Optional: \{\} <br /> |
| `enableCpuTopology` _boolean_ | EnableCpuTopology turns on topology-aware CPU assignment on the storage<br />nodes. Unset leaves it to spec.environment: OpenShift and Talos turn it on,<br />and every other environment leaves it off. Stated, it replaces what the<br />environment decides, for a fleet whose workers the environment does not<br />describe. |  | Optional: \{\} <br /> |
| `enableKubeletConfiguration` _boolean_ | EnableKubeletConfiguration lets the storage nodes rewrite the kubelet<br />configuration of their workers and restart the kubelet. On OpenShift that<br />is the KubeletConfig a storage node creates for its machine-config pool,<br />and the rolling reboot of that pool which applying it takes.<br />Unset leaves it to spec.environment: on for Vanilla, OpenShift, Rancher,<br />K3s, and Talos (whose kubelet is configured through the Talos API), and<br />off for EKS, GKE, AKS, and OKE, whose kubelet<br />configuration is not writable or is rebuilt with every node. Stated, it<br />replaces what the environment decides. A fleet that manages its kubelet<br />configuration itself states it false: a storage node then neither<br />rewrites the kubelet nor, on OpenShift, creates a KubeletConfig or waits<br />for the pool to roll, so CPU pinning holds only if that kubelet already<br />runs the static CPU manager. Stating it true on an environment whose<br />kubelet is not writable makes the storage nodes fail to configure it. |  | Optional: \{\} <br /> |
| `talosMachineConfig` _[TalosMachineConfigMode](#talosmachineconfigmode)_ | TalosMachineConfig is who writes a Talos worker's machine config, the<br />huge-page pool and the kubelet's CPU topology. Preprovisioned, the<br />default, is the cluster's operator, before the nodes are added: a node<br />verifies and fails its add with the patch to apply. Managed is the node<br />itself, through the Talos API, which needs the os:admin credentials<br />Secret in the namespace. It is valid only when spec.environment is<br />Talos, and lands on StorageCluster.spec.storageNodes.talosMachineConfig. |  | Enum: [Preprovisioned Managed] <br />Optional: \{\} <br /> |
| `stripe` _[StripeSpec](#stripespec)_ | Stripe is the erasure-coding layout. |  | Optional: \{\} <br /> |
| `clusterMode` _[ClusterMode](#clustermode)_ | ClusterMode is how many storage nodes the cluster is built for: Single<br />runs every erasure-coding scheme on exactly one storage node, each chunk of<br />a stripe on its own device, so the node needs dataChunks+parityChunks<br />devices and the parity protects against device failures rather than the<br />loss of the node; Dual runs 1+1 on exactly two storage nodes; Standard,<br />the default, keeps every scheme at its usual minimum. It is carried to the<br />cluster's spec.clusterMode. | Standard | Enum: [Single Dual Standard] <br />Optional: \{\} <br /> |
| `enableArbitration` _boolean_ | EnableArbitration turns on the control plane's two-node arbitration, and<br />is carried to the cluster's spec.enableArbitration. Only valid when<br />clusterMode is Dual. |  | Optional: \{\} <br /> |
| `arbitration` _[ArbitrationSpec](#arbitrationspec)_ | Arbitration tunes the two-node arbitration, and is carried to the<br />cluster's spec.arbitration. Only valid when clusterMode is Dual. |  | Optional: \{\} <br /> |
| `fabricType` _string_ | FabricType is the storage fabric. |  | MaxLength: 32 <br />Optional: \{\} <br /> |
| `openshift` _[OpenShiftSpec](#openshiftspec)_ | OpenShift is what this deployment states because it runs on OpenShift. It<br />expands into StorageCluster.spec.storageNodes.openshift, whose shape it<br />shares, and it is read only for a document whose environment is<br />OpenShift: the environment is what says which distribution this is, and<br />the block is what that distribution needs said beyond it. |  | Optional: \{\} <br /> |
| `ports` _[ClusterPortsSpec](#clusterportsspec)_ | Ports are where this cluster's storage nodes listen. Unstated, and for<br />each member left unstated, the cluster's own defaults decide. |  | Optional: \{\} <br /> |
| `enableFailureDomains` _boolean_ | EnableFailureDomains opts the cluster into failure-domain mode, in which<br />every group must label the fault group its workers belong to. |  | Optional: \{\} <br /> |
| `enableSyncReplication` _boolean_ | EnableSyncReplication opts the cluster into synchronous two-site<br />replication. The cluster then spans exactly two sites and every node group<br />declares a site (see NodeGroup.Site). It is on the document because it is<br />immutable on the cluster it lands on: the backend accepts it only at<br />cluster-create, so a cluster created without it is one nobody can turn it<br />on for. |  | Optional: \{\} <br /> |
| `stretched` _[StretchedSpec](#stretchedspec)_ | Stretched makes the cluster one site of a stretched cluster, whose two<br />sites are two Kubernetes clusters: the site this document's nodes join,<br />the other site, and whether this site creates the cluster or adopts it.<br />Written by the hub that manages both sites, and expanded verbatim into the<br />StorageCluster. Requires enableSyncReplication; every node group's site<br />must equal stretched.site. |  | Optional: \{\} <br /> |
| `enableNodeAffinity` _boolean_ | EnableNodeAffinity has the data plane serve an erasure-coded volume's I/O<br />from the local node's own devices where it can, before crossing the<br />network.<br />It is not Kubernetes affinity, and the name is the one place this API<br />invites that reading: nothing about it schedules a pod, labels a worker,<br />or places a volume's primary node. The control plane carries it into the<br />cluster map it pushes to each node, where it sets the local node's index,<br />and what changes is which copy of a chunk is read.<br />Co-locating a workload with the primary node of its volume is a separate<br />mechanism and is not configured here.<br />It is on the document because it is immutable on the cluster: the control<br />plane takes it at cluster create and never re-applies it, so this is the<br />only moment it can be set at all. |  | Optional: \{\} <br /> |
| `backup` _[BackupStoreSpec](#backupstorespec)_ | Backup is where this cluster's backups live, and it expands into<br />StorageCluster.spec.backup unchanged.<br />It is here for the reason KMS is: a store stated on the document is<br />present when the cluster is created rather than patched in afterward by<br />whoever remembers. Unlike most of what this template carries, the field it<br />fills is mutable, so a document that states none costs nothing permanent.<br />A cluster can be given a store whenever there is one to give.<br />The Secret it names is not resolved at admission. It is a core object a<br />deployment legitimately creates alongside the document or after it, and<br />the cluster's own creation is where its absence is reported. |  | Optional: \{\} <br /> |
| `kms` _[KMSSpec](#kmsspec)_ | KMS selects where the cluster stores volume encryption keys. Stating it on<br />the document is what makes it present when the cluster is created, where<br />setting it on the StorageCluster afterward races with that creation. |  | Optional: \{\} <br /> |


#### ConsistencyGroupLeaveStatus



ConsistencyGroupLeaveStatus is how far a volume got in leaving the
consistency group it was a member of. Leaving a group is permanent: a volume
that left keeps its place in the generations taken while it was a member, and
never rejoins that group.



_Appears in:_
- [JoinConsistencyGroupStatus](#joinconsistencygroupstatus)

_Example:_

```yaml
groupUUID: string
splitNQN: string
split: boolean
detached: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `groupUUID` _string_ | GroupUUID is the backend UUID of the group the volume leaves. |  | Required: \{\} <br /> |
| `splitNQN` _string_ | SplitNQN is the NVMe-oF subsystem the volume was moved into when it<br />shared its subsystem with that group's members. It is empty when the<br />volume shared its subsystem with no other volume. |  | Optional: \{\} <br /> |
| `split` _boolean_ | Split is set once the volume no longer shares an NVMe-oF subsystem with<br />the members of the group it leaves. |  | Optional: \{\} <br /> |
| `detached` _boolean_ | Detached is set once the volume is no longer a member of that group. |  | Optional: \{\} <br /> |


#### ControlPlane



ControlPlane is the simplyblock control plane for one Kubernetes cluster:
FoundationDB together with the management API, either installed by the
operator or already existing. It is a singleton named `simplyblock`, and it is
the root of the ownership spine: nothing else in this API group reconciles
meaningfully before it reports Available.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: ControlPlane
metadata:
  name: string
spec:
  source:
    local:
      image: ImageReference
      imagePullPolicy: PullPolicy
      foundationDB:
        replicas: integer
        storageClassName: string
        resources: ResourceRequirements
        nodeSelector:
          string: string
        tolerations:
          - Toleration
      replicas: integer
      resources: ResourceRequirements
      tolerations:
        - Toleration
      nodeSelector:
        string: string
      tls:
        enableTLS: boolean
        enableMutualTLS: boolean
        provider: ControlPlaneTLSProvider
      adminTokenSecretRef: LocalObjectReference
      observability:
        enableMonitoring: boolean
        secretRef: LocalObjectReference
      prerequisites:
        installFoundationDBCRDs: boolean
        installCertManager: boolean
        installLocalPathProvisioner: boolean
        installSnapshotController: boolean
        installEBSCSIDriver: boolean
        installEBSStorageClass: boolean
        installPrometheusOperator: boolean
      eksRoleARN: '^arn:aws[a-zA-Z0-9-]*:iam::[0-9]{12}:role/.+$'
    managed:
      endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
      credentialsSecretRef: LocalObjectReference
      caBundleSecretRef: LocalObjectReference
      storageNodeImage: ImageReference
status:
  phase: ControlPlanePhase
  step: KubeSnapshot
  endpoint: string
  version: string
  storageClassName: string
  lastChecked: Time
  components:
    - name: string
      desired: integer
      ready: integer
      essential: boolean
  activeOpsRef: string
  message: string
  observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `ControlPlane` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  | Optional: \{\} <br /> |
| `spec` _[ControlPlaneSpec](#controlplanespec)_ |  |  | Optional: \{\} <br /> |
| `status` _[ControlPlaneStatus](#controlplanestatus)_ |  |  | Optional: \{\} <br /> |


#### ControlPlaneComponentStatus



ControlPlaneComponentStatus is one workload of a managed control plane and how
much of it is running. The phase is the worst verdict across these and the
readiness probe, and only an essential component at zero ready can make it
Unavailable.



_Appears in:_
- [ControlPlaneStatus](#controlplanestatus)

_Example:_

```yaml
name: string
desired: integer
ready: integer
essential: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the workload's name, as applied. |  | Required: \{\} <br /> |
| `desired` _integer_ | Desired is how many replicas the component should have. For the component<br />carrying its own operator it is that resource's own count, because a<br />FoundationDBCluster reports quorum rather than replicas. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `ready` _integer_ | Ready is how many of them are. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `essential` _boolean_ | Essential states whether this component at zero ready makes the control<br />plane Unavailable rather than Degraded. It is decided by the operator<br />rather than by a user, and it is reported here so that a phase can be<br />explained. |  | Optional: \{\} <br /> |


#### ControlPlaneObservability



ControlPlaneObservability is whether the control plane provisions the
monitoring stack, and the credential it does that with.

The control plane provisions it once, when the first storage cluster is
created: it opens the Graylog input the log collector ships to, creates the
Grafana user every cluster's dashboards use, and widens the OpenSearch result
window. It records the decision with the deployment, so enabling monitoring
after the first cluster exists sets the environment but does not provision
anything.



_Appears in:_
- [LocalControlPlane](#localcontrolplane)

_Example:_

```yaml
enableMonitoring: boolean
secretRef: LocalObjectReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `enableMonitoring` _boolean_ | EnableMonitoring provisions the monitoring stack when the first storage<br />cluster is created. Unset is off. |  | Optional: \{\} <br /> |
| `secretRef` _[LocalObjectReference](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#localobjectreference-v1-core)_ | SecretRef names a Secret in this namespace holding the monitoring stack's<br />admin password under the key MONITORING_SECRET. Required when<br />EnableMonitoring is set, and its name must not be empty. A pod naming a<br />Secret that does not exist does not start. |  | Optional: \{\} <br /> |


#### ControlPlaneOps



ControlPlaneOps is a single operation performed against the control plane. It
runs to a terminal phase and stays afterward as the audit record of what was
done, with which parameters, and how it ended. Only one may act on the
control plane at a time, which the entity's status.activeOpsRef enforces.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: ControlPlaneOps
metadata:
  name: string
spec:
  controlPlaneRef: string
  action: ControlPlaneOpsAction
  abort: boolean
  upgrade:
    image: ImageReference
  restart:
    components:
      - string
  backup:
    blobStore: string
    backupName: string
  hostMaintenance:
    workerNode: string
status:
  phase: ControlPlaneOpsPhase
  step: KubeSnapshot
  message: string
  backupRef: string
  hostMaintenance:
    zone: string
    processGroups:
      - string
    drainObservedAt: Time
    drainObservedBy: HostMaintenanceDrainSignal
    coordinators:
      - string
    coordinatorPlacement: HostMaintenanceCoordinatorPlacement
    excludedProcesses:
      - string
    maintenanceUntil: Time
  observedGeneration: integer
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `ControlPlaneOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[ControlPlaneOpsSpec](#controlplaneopsspec)_ |  |  |  |
| `status` _[ControlPlaneOpsStatus](#controlplaneopsstatus)_ |  |  |  |


#### ControlPlaneOpsAction

_Underlying type:_ _string_

ControlPlaneOpsAction is the operation a ControlPlaneOps performs. Every
action acts on what the operator installed, so every action requires a managed
control plane. An operation naming a control plane the operator did not
install is rejected at creation rather than created and failed.

_Validation:_
- Enum: [Restart Upgrade Backup HostMaintenance]

_Appears in:_
- [ControlPlaneOpsSpec](#controlplaneopsspec)

| Field | Description |
| --- | --- |
| `Restart` | ControlPlaneOpsActionRestart restarts a wedged workload. Its scope is<br />spec.restart.components, and an empty list restarts the whole control<br />plane.<br /> |
| `Upgrade` | ControlPlaneOpsActionUpgrade moves the control plane to a new version and<br />verifies afterward that the version it reports is the one asked for.<br /> |
| `Backup` | ControlPlaneOpsActionBackup asks FoundationDB for a backup outside<br />whatever schedule exists. It asks rather than implements: the snapshot is<br />the FoundationDB operator's to take.<br /> |
| `HostMaintenance` | ControlPlaneOpsActionHostMaintenance takes a Kubernetes worker that runs<br />FoundationDB processes through a node drain: it holds the eviction of<br />those pods from the cordon on, and when the drain reaches the worker it<br />sets FoundationDB's maintenance mode for the worker's zone, moves the<br />coordinators the worker holds onto other hosts, and releases the<br />eviction. It clears the maintenance mode once the worker's processes are<br />back. The operator raises it when such a worker is cordoned.<br /> |


#### ControlPlaneOpsPhase

_Underlying type:_ _string_

ControlPlaneOpsPhase is the operation's own progress.

_Validation:_
- Enum: [Pending Running Succeeded Failed Aborted]

_Appears in:_
- [ControlPlaneOpsStatus](#controlplaneopsstatus)

| Field | Description |
| --- | --- |
| `Pending` | ControlPlaneOpsPhasePending is an operation waiting for its target's lock.<br /> |
| `Running` | ControlPlaneOpsPhaseRunning is an operation holding the lock and working.<br /> |
| `Succeeded` | ControlPlaneOpsPhaseSucceeded is a finished operation that did what it<br />said.<br /> |
| `Failed` | ControlPlaneOpsPhaseFailed is a finished operation that did not.<br /> |
| `Aborted` | ControlPlaneOpsPhaseAborted is an operation stopped on request, whose<br />unwind has finished.<br /> |


#### ControlPlaneOpsSpec



ControlPlaneOpsSpec is one operation to perform against the control plane.

Everything except spec.abort is frozen once the object is admitted, which is
what makes the status an audit of the request that ran rather than of whatever
the object says now. The parameters are consumed several steps apart:
Preflight reads spec.upgrade.image and Applying writes it, Draining reads
spec.restart.components before Restarting rolls them, and Holding labels the
pods of spec.hostMaintenance.workerNode that Releasing unlabels. An edit in
between produces an operation that checked one thing and did another.

What is frozen is each parameter block's presence together with its
contents.



_Appears in:_
- [ControlPlaneOps](#controlplaneops)

_Example:_

```yaml
controlPlaneRef: string
action: ControlPlaneOpsAction
abort: boolean
upgrade:
  image: ImageReference
restart:
  components:
    - string
backup:
  blobStore: string
  backupName: string
hostMaintenance:
  workerNode: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `controlPlaneRef` _string_ | ControlPlaneRef names the ControlPlane this operation acts on, in this<br />object's own namespace. The operation never owns its target, because<br />deleting the record of an operation must not delete the control plane it<br />operated on. |  | Required: \{\} <br /> |
| `action` _[ControlPlaneOpsAction](#controlplaneopsaction)_ | Action is the operation to perform. Immutable, so that the status describes<br />the operation that ran. |  | Enum: [Restart Upgrade Backup HostMaintenance] <br />Required: \{\} <br /> |
| `abort` _boolean_ | Abort asks a running operation to stop at its next step and unwind. It is<br />the one field of this spec an update may change, because it is the one that<br />is meant to be set after the operation started. Whether an abort is<br />expressible from the current step is declared by that action's graph rather<br />than checked here.<br />Setting it is final: an unwind withdrawn midway would resume the forward<br />steps against a partly undone operation, so it cannot be withdrawn. |  | Optional: \{\} <br /> |
| `upgrade` _[UpgradeSpec](#upgradespec)_ | Upgrade parameterizes action Upgrade and is ignored by the others. |  | Optional: \{\} <br /> |
| `restart` _[RestartSpec](#restartspec)_ | Restart parameterizes action Restart and is ignored by the others. |  | Optional: \{\} <br /> |
| `backup` _[BackupSpec](#backupspec)_ | Backup parameterizes action Backup and is ignored by the others. |  | Optional: \{\} <br /> |
| `hostMaintenance` _[HostMaintenanceSpec](#hostmaintenancespec)_ | HostMaintenance parameterizes action HostMaintenance and is ignored by<br />the others. |  | Optional: \{\} <br /> |


#### ControlPlaneOpsStatus



ControlPlaneOpsStatus is the observed state of one control-plane operation.



_Appears in:_
- [ControlPlaneOps](#controlplaneops)

_Example:_

```yaml
phase: ControlPlaneOpsPhase
step: KubeSnapshot
message: string
backupRef: string
hostMaintenance:
  zone: string
  processGroups:
    - string
  drainObservedAt: Time
  drainObservedBy: HostMaintenanceDrainSignal
  coordinators:
    - string
  coordinatorPlacement: HostMaintenanceCoordinatorPlacement
  excludedProcesses:
    - string
  maintenanceUntil: Time
observedGeneration: integer
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[ControlPlaneOpsPhase](#controlplaneopsphase)_ | Phase is the operation's own progress. |  | Enum: [Pending Running Succeeded Failed Aborted] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the running action's state machine. It is<br />persisted before the side effect that step performs, so a step reported<br />here is a step that started. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the operation moves, and never a log. |  | Optional: \{\} <br /> |
| `backupRef` _string_ | BackupRef names the FoundationDBBackup a Backup run created or triggered.<br />The operation does not own it, because deleting the record of a backup<br />must not delete the backup's configuration. |  | Optional: \{\} <br /> |
| `hostMaintenance` _[HostMaintenanceStatus](#hostmaintenancestatus)_ | HostMaintenance is what a HostMaintenance window did, written as it goes. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation acquired its target's lock. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when it reached a terminal phase. |  | Optional: \{\} <br /> |




#### ControlPlanePhase

_Underlying type:_ _string_

ControlPlanePhase is where the operator has got to with this control plane.

_Validation:_
- Enum: [Installing Available Degraded Unavailable]

_Appears in:_
- [ControlPlaneStatus](#controlplanestatus)

| Field | Description |
| --- | --- |
| `Installing` | ControlPlanePhaseInstalling is a control plane that has not worked yet.<br /> |
| `Available` | ControlPlanePhaseAvailable is one whose readiness probe passes and whose<br />workload pods are settled.<br /> |
| `Degraded` | ControlPlanePhaseDegraded is one whose readiness probe passes while a<br />management API or FoundationDB pod is restarting. It answers every<br />request, so nothing holds on it and it exists to be read by a person. A<br />control plane the operator does not manage never reaches it, because the<br />operator owns no pods there to watch.<br /> |
| `Unavailable` | ControlPlanePhaseUnavailable is one whose readiness probe fails: it<br />worked and stopped, which is a different situation from one that never<br />started, and it is what downstream controllers hold on. The word claims<br />only what the probe observed, since a failing probe cannot tell a crashed<br />process from a wedged one or from a partition.<br /> |


#### ControlPlanePrerequisites



ControlPlanePrerequisites lists the add-ons a control plane needs before
installing. Each is detected first and installed only when it is missing and
its flag is on; with the flag off, a missing add-on holds the install.
Installed add-ons are cluster-wide and outlive the ControlPlane.



_Appears in:_
- [LocalControlPlane](#localcontrolplane)

_Example:_

```yaml
installFoundationDBCRDs: boolean
installCertManager: boolean
installLocalPathProvisioner: boolean
installSnapshotController: boolean
installEBSCSIDriver: boolean
installEBSStorageClass: boolean
installPrometheusOperator: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `installFoundationDBCRDs` _boolean_ | InstallFoundationDBCRDs applies the apps.foundationdb.org CRDs when<br />apps.foundationdb.org/v1beta2 is not served. Unset is on. | true | Optional: \{\} <br /> |
| `installCertManager` _boolean_ | InstallCertManager installs cert-manager when cert-manager.io/v1 is not<br />served. It is consulted only when the control plane serves TLS issued by<br />cert-manager. Unset is on. | true | Optional: \{\} <br /> |
| `installLocalPathProvisioner` _boolean_ | InstallLocalPathProvisioner installs local-path-provisioner when no<br />StorageClass uses rancher.io/local-path. Its class is made the default<br />only when the cluster has no default class. Unset is on. | true | Optional: \{\} <br /> |
| `installSnapshotController` _boolean_ | InstallSnapshotController installs the CSI snapshot CRDs and<br />snapshot-controller when snapshot.storage.k8s.io/v1 is not served. Unset<br />is on. | true | Optional: \{\} <br /> |
| `installEBSCSIDriver` _boolean_ | InstallEBSCSIDriver installs the AWS EBS CSI driver on Amazon EKS when<br />the cluster has no CSIDriver ebs.csi.aws.com, neither the EKS add-on nor<br />a driver installed some other way. It is consulted only on EKS, and only<br />while the control plane's volumes name no StorageClass. The node role, or<br />the role in eksRoleARN, needs the AWS managed policy<br />AmazonEBSCSIDriverPolicy. Unset is on. | true | Optional: \{\} <br /> |
| `installEBSStorageClass` _boolean_ | InstallEBSStorageClass creates the gp3 StorageClass simplyblock-gp3 on<br />Amazon EKS when no StorageClass of the EBS CSI driver provisions gp3<br />volumes. An existing one, under any name, is used instead. The class is<br />made the default only when the cluster has no default class. Unset is on. | true | Optional: \{\} <br /> |
| `installPrometheusOperator` _boolean_ | InstallPrometheusOperator installs the prometheus-operator and its CRDs<br />when monitoring.coreos.com/v1 is not served. The control plane's<br />Prometheus runs through it. A missing one does not hold the install; the<br />control plane then runs without Prometheus. Unset is on. | true | Optional: \{\} <br /> |


#### ControlPlaneSource



ControlPlaneSource selects whether this cluster hosts its control plane or is
managed by one elsewhere. Exactly one member is set, which is what makes the
two modes siblings rather than two unrelated top-level fields.

Which member it is cannot change afterward, while the members themselves stay
editable: changing spec.source.local.image is what a ControlPlaneOps upgrade
performs, so the image is operator-managed rather than frozen.



_Appears in:_
- [ControlPlaneSpec](#controlplanespec)

_Example:_

```yaml
local:
  image: ImageReference
  imagePullPolicy: PullPolicy
  foundationDB:
    replicas: integer
    storageClassName: string
    resources: ResourceRequirements
    nodeSelector:
      string: string
    tolerations:
      - Toleration
  replicas: integer
  resources: ResourceRequirements
  tolerations:
    - Toleration
  nodeSelector:
    string: string
  tls:
    enableTLS: boolean
    enableMutualTLS: boolean
    provider: ControlPlaneTLSProvider
  adminTokenSecretRef: LocalObjectReference
  observability:
    enableMonitoring: boolean
    secretRef: LocalObjectReference
  prerequisites:
    installFoundationDBCRDs: boolean
    installCertManager: boolean
    installLocalPathProvisioner: boolean
    installSnapshotController: boolean
    installEBSCSIDriver: boolean
    installEBSStorageClass: boolean
    installPrometheusOperator: boolean
  eksRoleARN: '^arn:aws[a-zA-Z0-9-]*:iam::[0-9]{12}:role/.+$'
managed:
  endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
  credentialsSecretRef: LocalObjectReference
  caBundleSecretRef: LocalObjectReference
  storageNodeImage: ImageReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `local` _[LocalControlPlane](#localcontrolplane)_ | Local is a control plane the operator installs. |  | Optional: \{\} <br /> |
| `managed` _[ManagedControlPlane](#managedcontrolplane)_ | Managed is a control plane that already exists. |  | Optional: \{\} <br /> |


#### ControlPlaneSpec



ControlPlaneSpec is the desired state of the simplyblock control plane for one
namespace.



_Appears in:_
- [ControlPlane](#controlplane)

_Example:_

```yaml
source:
  local:
    image: ImageReference
    imagePullPolicy: PullPolicy
    foundationDB:
      replicas: integer
      storageClassName: string
      resources: ResourceRequirements
      nodeSelector:
        string: string
      tolerations:
        - Toleration
    replicas: integer
    resources: ResourceRequirements
    tolerations:
      - Toleration
    nodeSelector:
      string: string
    tls:
      enableTLS: boolean
      enableMutualTLS: boolean
      provider: ControlPlaneTLSProvider
    adminTokenSecretRef: LocalObjectReference
    observability:
      enableMonitoring: boolean
      secretRef: LocalObjectReference
    prerequisites:
      installFoundationDBCRDs: boolean
      installCertManager: boolean
      installLocalPathProvisioner: boolean
      installSnapshotController: boolean
      installEBSCSIDriver: boolean
      installEBSStorageClass: boolean
      installPrometheusOperator: boolean
    eksRoleARN: '^arn:aws[a-zA-Z0-9-]*:iam::[0-9]{12}:role/.+$'
  managed:
    endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
    credentialsSecretRef: LocalObjectReference
    caBundleSecretRef: LocalObjectReference
    storageNodeImage: ImageReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `source` _[ControlPlaneSource](#controlplanesource)_ | Source selects whether this cluster hosts its control plane or is managed<br />by one elsewhere. Switching a live deployment between the two is not a<br />reconfiguration, because the clusters and their volumes live in the<br />FoundationDB behind the old one, so which mode is chosen is frozen at<br />creation. What is inside the chosen mode stays editable.<br />Both rules are declared on ControlPlaneSource rather than here. See the<br />type for why. |  | Required: \{\} <br /> |


#### ControlPlaneStatus



ControlPlaneStatus is the observed state of the control plane.



_Appears in:_
- [ControlPlane](#controlplane)

_Example:_

```yaml
phase: ControlPlanePhase
step: KubeSnapshot
endpoint: string
version: string
storageClassName: string
lastChecked: Time
components:
  - name: string
    desired: integer
    ready: integer
    essential: boolean
activeOpsRef: string
message: string
observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[ControlPlanePhase](#controlplanephase)_ | Phase is the operator's own view of the control plane. |  | Enum: [Installing Available Degraded Unavailable] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the installation machine, and Installed once the<br />installation is complete. The rule repeats the ControlPlaneStep enum<br />because a marker cannot reach a field of the shared snapshot type. |  | Optional: \{\} <br /> |
| `endpoint` _string_ | Endpoint is the resolved management API base URL, derived in the local<br />case and echoed in the managed one. It is what every controller in the<br />operator reads to reach the control plane, so that one object answers<br />where it is. |  | Optional: \{\} <br /> |
| `version` _string_ | Version is the version the management API reports. |  | Optional: \{\} <br /> |
| `storageClassName` _string_ | StorageClassName is the StorageClass the operator chose for the control<br />plane's volumes (FoundationDB, the object store, and Prometheus) when<br />spec.source.local.foundationDB.storageClassName names none: on Amazon<br />EKS, a gp3 class of the EBS CSI driver. It is chosen once, before the<br />database is first applied, and never changed afterward, because the<br />volumes cannot move to another class. |  | Optional: \{\} <br /> |
| `lastChecked` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | LastChecked is when the readiness probe last ran. |  | Optional: \{\} <br /> |
| `components` _[ControlPlaneComponentStatus](#controlplanecomponentstatus) array_ | Components is the per-component readiness the phase is derived from, one<br />entry per workload the managed install applies. It is empty for a remote<br />control plane, which has no components the operator owns. Without it a<br />Degraded phase says that something is wrong and not what. |  | Optional: \{\} <br /> |
| `activeOpsRef` _string_ | ActiveOpsRef names the ControlPlaneOps currently allowed to act on this<br />control plane. Empty when none is running. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the control plane moves, and never a log. On a failed probe it is the<br />control plane's own error rather than a paraphrase of it. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |




#### ControlPlaneTLS



ControlPlaneTLS is how a control plane this operator installs serves, and what
it requires of the clients that reach it.

The field names are DriverTLS's, because they are the same three decisions
about the same connection seen from its two ends, and a reader who knows one
should not have to learn the other. What differs is the default: the CSI
driver's fields were added to describe deployments that already existed and
default off, and these default on. An installed control plane holds every
cluster definition, node registration, and volume record, and is reached over
the pod network by the operator, the CSI driver, and the metrics scrape alike,
so plaintext is a decision to state rather than the state a deployment lands
in by leaving the block out.



_Appears in:_
- [LocalControlPlane](#localcontrolplane)

_Example:_

```yaml
enableTLS: boolean
enableMutualTLS: boolean
provider: ControlPlaneTLSProvider
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `enableTLS` _boolean_ | EnableTLS serves the management API over TLS. Unset is on. | true | Optional: \{\} <br /> |
| `enableMutualTLS` _boolean_ | EnableMutualTLS additionally requires a caller to present a certificate<br />of its own, rather than reaching the control plane anonymously over the<br />encrypted connection EnableTLS alone provides. Ignored when EnableTLS is<br />false, the same as on DriverTLS. Unset is on. | true | Optional: \{\} <br /> |
| `provider` _[ControlPlaneTLSProvider](#controlplanetlsprovider)_ | Provider issues the serving certificate. | cert-manager | Enum: [cert-manager OpenShift] <br />Optional: \{\} <br /> |


#### ControlPlaneTLSProvider

_Underlying type:_ _string_

ControlPlaneTLSProvider is who issues the control plane's serving certificate.

The two values are each product's own spelling rather than this group's
PascalCase, because they are not this group's words.

_Validation:_
- Enum: [cert-manager OpenShift]

_Appears in:_
- [ControlPlaneTLS](#controlplanetls)

| Field | Description |
| --- | --- |
| `cert-manager` | ControlPlaneTLSCertManager issues through cert-manager, from the CA the<br />deployment's ClusterIssuer mints.<br /> |
| `OpenShift` | ControlPlaneTLSOpenShift issues through the OpenShift service CA, which<br />signs from a Service annotation rather than from an object of its own.<br /> |


#### CreatorReference



CreatorReference names the object that created a PersistentVolumeOps.

It exists because a cluster-scoped object cannot be owned by a namespaced
one: Kubernetes treats such a reference as unresolvable and garbage-collects
the dependent. Core Kubernetes has the same situation twice and answers it
the same way: a PersistentVolume names its claim through spec.claimRef and a
VolumeSnapshotContent names its snapshot through spec.volumeSnapshotRef, both
with a UID, and that shape carries over here unchanged.



_Appears in:_
- [PersistentVolumeOpsSpec](#persistentvolumeopsspec)

_Example:_

```yaml
kind: string
namespace: string
name: string
uid: UID
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `kind` _string_ | Kind is the creating object's kind, which is StorageNodeOps for a drain. |  | Required: \{\} <br /> |
| `namespace` _string_ | Namespace is where the creator lives. |  | Required: \{\} <br /> |
| `name` _string_ | Name is the creator's object name. |  | Required: \{\} <br /> |
| `uid` _[UID](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#uid-types-pkg)_ | UID is what makes the reference address one creator rather than one name:<br />a creator deleted and recreated under the same name must not inherit the<br />fan-out it did not issue, and cascade a delete over it. |  | Required: \{\} <br /> |


#### DataRealignmentSettings



DataRealignmentSettings tunes the post-migration control-plane data
realignment, which re-aligns the control plane's internal structures to where
volumes now are and restores the fault-tolerance and node-affinity guarantees
a move invalidated.

Whether it runs at all is StorageClusterSpec.DisableDataRealignment, a field
of the spec rather than of this block: a toggle named for its subject repeats
itself when the subject is also its parent.



_Appears in:_
- [VolumeMigrationSettings](#volumemigrationsettings)

_Example:_

```yaml
interval: Duration
minMoves: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `interval` _[Duration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#duration-v1-meta)_ | Interval is a floor on the spacing between realignment requests, and not<br />a ceiling on how long one takes: a realignment blocks every volume<br />migration for as long as the control plane needs, measured at tens of<br />minutes on a loaded cluster. The trigger annotation bypasses it. Defaults<br />to 10m. | 10m | Optional: \{\} <br /> |
| `minMoves` _integer_ | MinMoves is how many volume moves accumulate before a realignment is<br />requested. It defaults to 1, which makes migration and realignment<br />alternate, and is the field to raise in order to batch: a higher value<br />trades how promptly the structures are realigned for migration<br />throughput. The trigger annotation bypasses it. | 1 | Minimum: 1 <br />Optional: \{\} <br /> |


#### DeploymentImages



DeploymentImages is every image a deployment pins, in one block.

All three are software that runs on a storage node, which is what the slot
names say and what an earlier spelling of the first one hid. They are together
rather than each beside the object it configures because pinning images is one
decision taken once: an air-gapped installation overrides all three against its
own registry, and a reviewer reading the document has one place to check what
this deployment will run. The expansion is what spends them on two different
objects, since the three fields they land on are not all on the same kind.

The control plane's own image is not here. A ClusterDeploymentConfig creates a
StorageCluster and its StorageNodes and neither creates nor adopts the
ControlPlane, so a slot for it would be a field the expansion has nowhere to
write. It is ControlPlane.spec.source.local.image, and the CSI driver's is
SimplyblockDriver.spec.image.



_Appears in:_
- [ClusterDeploymentConfigSpec](#clusterdeploymentconfigspec)
- [DiscoverSpec](#discoverspec)
- [StretchedClusterSpec](#stretchedclusterspec)

_Example:_

```yaml
nodeAgent:
  image: ImageReference
  imagePullPolicy: PullPolicy
spdk:
  image: ImageReference
  imagePullPolicy: PullPolicy
spdkProxy:
  image: ImageReference
  imagePullPolicy: PullPolicy
talosctl:
  image: '^($|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]{64})?)$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nodeAgent` _[ImageSpec](#imagespec)_ | NodeAgent is the image the storage-node DaemonSet runs: the agent the<br />control plane drives a worker through, and the two init containers that<br />configure the host before it starts. The expansion writes it to<br />StorageCluster.spec.storageNodes, which is where the retired<br />StorageNodeSet.spec.clusterImage went.<br />It is the same artifact the control plane itself runs, which is why<br />spec.storageNodes.image defaults to the ControlPlane singleton's: the agent<br />and the tasks that call it are one codebase, and version skew between them<br />is what breaks a node add.<br />It is spent only where the document creates the cluster. A document that<br />names an existing one in ClusterRef adds nodes to a DaemonSet that is<br />already running under an image the cluster states, and this slot is ignored<br />the same way Cluster is. |  | Optional: \{\} <br /> |
| `spdk` _[ImageSpec](#imagespec)_ | SPDK is the SPDK image, which the expansion writes onto every<br />StorageNode.spec.config it creates rather than onto the cluster: the field<br />is per node so that a later rollout can walk the fleet one machine at a<br />time, and a document states the fleet's starting point. |  | Optional: \{\} <br /> |
| `spdkProxy` _[ImageSpec](#imagespec)_ | SPDKProxy is the SPDK proxy image, written per node for the reason SPDK is. |  | Optional: \{\} <br /> |
| `talosctl` _[ExternalImageSpec](#externalimagespec)_ | Talosctl is the talosctl image a Talos worker's node runs as a Job to<br />reserve its huge pages through the Talos API. It is the fleet's, written<br />to StorageCluster.spec.storageNodes.talosctlImage: one DaemonSet, one Job<br />image. Unstated keeps the node agent's default; a deployment pins it to<br />the cluster's Talos minor, or to a mirror on an air-gapped site. Read only<br />for a document whose environment is Talos. |  | Optional: \{\} <br /> |


#### DeviceCapacity



DeviceCapacity is how big the device is. It carries no used size and no
sample time, because a physical device cannot be resized: the number is a
property of the hardware, it is written when the device is discovered, and
nothing rewrites it. A device reporting a different size is a different
device, which arrives as its own object.

What the device holds is the number that moves, and it is served from
metrics.simplyblock.io as StorageDeviceMetrics rather than published here. A
reading that changes continuously is not desired state, and keeping it in a
status would write etcd on every sample and wake every watcher of the kind
for it.



_Appears in:_
- [StorageDeviceStatus](#storagedevicestatus)

_Example:_

```yaml
totalBytes: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `totalBytes` _integer_ | TotalBytes is the device's usable size, as the control plane reports it<br />with the device. |  | Minimum: 0 <br />Optional: \{\} <br /> |


#### DeviceFilter



DeviceFilter narrows what a discovery run reports as a candidate device. It is
an input to discovery and never appears in the document discovery writes: a
ClusterDeploymentConfig carries the explicit list the filter produced, not the
rule that produced it.

Every member narrows the devices of the class a run scans. Choosing that
class, choosing between whole disks and partitions, and waiving an
availability condition are not members. They are statements about the run:
spec.discover.enableLogicalBlockDevices decides which kind of cluster the
draft describes, spec.discover.blockDeviceUnit decides what a logical block
device run hands over, and spec.discover.enablePartitionedDevices widens what
is reported. The filters come in two sets, one per class, and the rules on
DiscoverSpec reject the set belonging to the class the run is not scanning.



_Appears in:_
- [DiscoverSpec](#discoverspec)

_Example:_

```yaml
pcieAllowList:
  - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
pcieDenyList:
  - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
pcieModel: string
blockAllowList:
  - '^/dev/[a-zA-Z0-9._:/-]+$'
blockDenyList:
  - '^/dev/[a-zA-Z0-9._:/-]+$'
driveSizeRange: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `pcieAllowList` _string array_ | PcieAllowList restricts candidates to these PCI addresses. This and the two<br />PCI filters below narrow the NVMe class alone, because a logical block<br />device has no PCI address to match, so setting any of them on a run that<br />scans the block class is rejected by the rule on this type. Each entry is a<br />PCI address in domain:bus:device.function form, such as 0000:3b:00.0. |  | items:Pattern: `^[0-9a-fA-F]\{4\}:[0-9a-fA-F]\{2\}:[0-9a-fA-F]\{2\}\.[0-9a-fA-F]$` <br />Optional: \{\} <br /> |
| `pcieDenyList` _string array_ | PcieDenyList excludes these PCI addresses. On a fleet that is uniform<br />about which slot holds the boot device, this is what keeps that device out<br />of every group of every draft. Entries take the same form as pcieAllowList. |  | items:Pattern: `^[0-9a-fA-F]\{4\}:[0-9a-fA-F]\{2\}:[0-9a-fA-F]\{2\}\.[0-9a-fA-F]$` <br />Optional: \{\} <br /> |
| `pcieModel` _string_ | PcieModel restricts candidates to devices whose PCI model string matches. |  | Optional: \{\} <br /> |
| `blockAllowList` _string array_ | BlockAllowList restricts candidates to these device paths: the kernel<br />path ("/dev/sdb") or any /dev/disk link of the device, by-id and by-path<br />included ("/dev/disk/by-path/virtio-pci-0000:08:00.0"). This and<br />BlockDenyList are the block class's half of the filter, and they require<br />EnableLogicalBlockDevices for the same reason the PCI filters forbid it. |  | items:Pattern: `^/dev/[a-zA-Z0-9._:/-]+$` <br />Optional: \{\} <br /> |
| `blockDenyList` _string array_ | BlockDenyList excludes these device paths, in the same forms as<br />BlockAllowList. On a fleet that boots from /dev/sda, this is the one entry<br />that keeps the root disk out of every group of every draft. |  | items:Pattern: `^/dev/[a-zA-Z0-9._:/-]+$` <br />Optional: \{\} <br /> |
| `driveSizeRange` _string_ | DriveSizeRange restricts candidates by size ("100G-2T"). Unlike the<br />per-class filters, it applies to whichever class the run is scanning. |  | Optional: \{\} <br /> |


#### DeviceGrowthStatus



DeviceGrowthStatus is one data device after a GrowDevices.



_Appears in:_
- [ClusterDeviceGrowthStatus](#clusterdevicegrowthstatus)

_Example:_

```yaml
deviceID: string
size: integer
unusedBytes: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `deviceID` _string_ | DeviceID is the control-plane ID of the device. |  |  |
| `size` _integer_ | Size is the device's size in bytes after the growth. |  |  |
| `unusedBytes` _integer_ | UnusedBytes is the part of the device's block device beyond Size: grown<br />on the storage array by more than the cluster-wide factor. |  | Optional: \{\} <br /> |


#### DeviceHardware



DeviceHardware identifies the part. These are what somebody walking into a
datacenter with a failed drive needs, and none of them is recoverable from the
control plane's device id alone. Every field is optional, because which ones a
device has depends on how it is attached.

The design's devicePath is absent: the control plane reports no host path for
a device, only the NVMe controller it hangs off, so the field would never be
populated. NVMeController carries what is actually reported.



_Appears in:_
- [StorageDeviceStatus](#storagedevicestatus)

_Example:_

```yaml
pciAddress: string
serialNumber: string
model: string
nvmeController: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `pciAddress` _string_ | PCIAddress is the device's address on the host ("0000:5e:00.0"), where it<br />has one. A logical block device may not: the address can belong to the<br />controller it hangs off rather than to the device. |  | Optional: \{\} <br /> |
| `serialNumber` _string_ | SerialNumber is what is printed on the drive. |  | Optional: \{\} <br /> |
| `model` _string_ | Model is the manufacturer's model string. |  | Optional: \{\} <br /> |
| `nvmeController` _string_ | NVMeController is the controller the device is served through, in the<br />control plane's spelling. |  | Optional: \{\} <br /> |


#### DeviceHealth



DeviceHealth is what the operator has observed about how well the device
works, as distinct from the state the control plane reports for it.



_Appears in:_
- [StorageDeviceStatus](#storagedevicestatus)

_Example:_

```yaml
performance:
  verdict: DevicePerformanceVerdict
  reason: string
  since: Time
  assessedAt: Time
  latencyMicroseconds: integer
  fleetLatencyMicroseconds: integer
  latencyRatioPercent: integer
  iopsRatioPercent: integer
smart:
  verdict: DeviceSMARTVerdict
  reason: string
  checkedAt: Time
  source: string
  criticalWarning: integer
  temperatureCelsius: integer
  availableSparePercent: integer
  availableSpareThresholdPercent: integer
  percentageUsed: integer
  mediaErrors: integer
  powerOnHours: integer
  unsafeShutdowns: integer
  smartPassed: boolean
  reallocatedSectors: integer
  pendingSectors: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `performance` _[DevicePerformance](#deviceperformance)_ | Performance is the device measured against its fleet. |  | Optional: \{\} <br /> |
| `smart` _[DeviceSMART](#devicesmart)_ | SMART is the device's own health log. It is read on a schedule, and a<br />StorageDeviceOps with action CheckHealth reads it immediately. |  | Optional: \{\} <br /> |


#### DevicePerformance



DevicePerformance is the device's performance measured against its fleet:
the devices of the same cluster with the same role. Each device is expected to
carry I/O in proportion to its weight, which is its capacity, because that is
how the cluster places data.



_Appears in:_
- [DeviceHealth](#devicehealth)

_Example:_

```yaml
verdict: DevicePerformanceVerdict
reason: string
since: Time
assessedAt: Time
latencyMicroseconds: integer
fleetLatencyMicroseconds: integer
latencyRatioPercent: integer
iopsRatioPercent: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `verdict` _[DevicePerformanceVerdict](#deviceperformanceverdict)_ | Verdict is the operator's judgment. It changes only after the condition<br />has held for several consecutive assessments, so a single burst does not<br />flip it. |  | Enum: [Ok Slow Unknown] <br />Optional: \{\} <br /> |
| `reason` _string_ | Reason is the measurement behind the verdict, in one sentence. |  | Optional: \{\} <br /> |
| `since` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | Since is when the verdict last changed. |  | Optional: \{\} <br /> |
| `assessedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | AssessedAt is when the device was last assessed. |  | Optional: \{\} <br /> |
| `latencyMicroseconds` _integer_ | LatencyMicroseconds is the device's mean latency per I/O over the<br />assessment window. |  | Optional: \{\} <br /> |
| `fleetLatencyMicroseconds` _integer_ | FleetLatencyMicroseconds is the median latency per I/O of the fleet the<br />device is compared against. |  | Optional: \{\} <br /> |
| `latencyRatioPercent` _integer_ | LatencyRatioPercent is the device's latency as a percentage of the fleet<br />median: 100 is exactly the median. |  | Optional: \{\} <br /> |
| `iopsRatioPercent` _integer_ | IOPSRatioPercent is the I/O the device serves as a percentage of the share<br />its weight entitles it to: 100 is exactly its share. A device far above<br />its share is expected to be slower, and one far below it while slower is<br />one that is not keeping up. |  | Optional: \{\} <br /> |


#### DevicePerformanceVerdict

_Underlying type:_ _string_

DevicePerformanceVerdict is how the device performs against the other devices
of its cluster that carry the same role.

_Validation:_
- Enum: [Ok Slow Unknown]

_Appears in:_
- [DevicePerformance](#deviceperformance)

| Field | Description |
| --- | --- |
| `Ok` | DevicePerformanceOk is a device serving its share of the cluster's I/O at a<br />latency in line with the rest of the fleet.<br /> |
| `Slow` | DevicePerformanceSlow is a device whose latency stands out from the fleet<br />by more than its load explains. Every write that lands on a slow device<br />waits for it, so one slow device sets the latency of the volumes it<br />carries.<br /> |
| `Unknown` | DevicePerformanceUnknown is a device that could not be compared: too<br />little I/O to measure, too few devices to compare against, or no metrics.<br /> |


#### DeviceSMART



DeviceSMART is the device's own health log, as last read, and the verdict
drawn from it. Which fields are present depends on the device: an NVMe drive
reports wear and spare capacity, and a SATA or SAS drive reports its overall
self-assessment and its sector counts.



_Appears in:_
- [DeviceHealth](#devicehealth)

_Example:_

```yaml
verdict: DeviceSMARTVerdict
reason: string
checkedAt: Time
source: string
criticalWarning: integer
temperatureCelsius: integer
availableSparePercent: integer
availableSpareThresholdPercent: integer
percentageUsed: integer
mediaErrors: integer
powerOnHours: integer
unsafeShutdowns: integer
smartPassed: boolean
reallocatedSectors: integer
pendingSectors: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `verdict` _[DeviceSMARTVerdict](#devicesmartverdict)_ | Verdict is the operator's judgment of the health log. |  | Enum: [Ok Warning Failing Unsupported Unknown] <br />Optional: \{\} <br /> |
| `reason` _string_ | Reason names what in the health log decided the verdict. |  | Optional: \{\} <br /> |
| `checkedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CheckedAt is when the health log was last read, successfully or not. |  | Optional: \{\} <br /> |
| `source` _string_ | Source is where the health log came from: `spdk` for a device the<br />storage engine drives directly, `nvme-cli` or `smartctl` for a device the<br />host kernel drives. |  | Optional: \{\} <br /> |
| `criticalWarning` _integer_ | CriticalWarning is the NVMe critical-warning bit field. Zero is healthy. |  | Optional: \{\} <br /> |
| `temperatureCelsius` _integer_ | TemperatureCelsius is the device's composite temperature. |  | Optional: \{\} <br /> |
| `availableSparePercent` _integer_ | AvailableSparePercent is the spare capacity left, from 0 to 100. |  | Optional: \{\} <br /> |
| `availableSpareThresholdPercent` _integer_ | AvailableSpareThresholdPercent is the spare capacity below which the<br />device itself reports a critical warning. |  | Optional: \{\} <br /> |
| `percentageUsed` _integer_ | PercentageUsed is the device's own estimate of how much of its rated life<br />is used. It can exceed 100. |  | Optional: \{\} <br /> |
| `mediaErrors` _integer_ | MediaErrors is how many unrecovered data-integrity errors the device has<br />reported over its life. |  | Optional: \{\} <br /> |
| `powerOnHours` _integer_ | PowerOnHours is how long the device has been powered. |  | Optional: \{\} <br /> |
| `unsafeShutdowns` _integer_ | UnsafeShutdowns is how often the device lost power without a clean<br />shutdown. |  | Optional: \{\} <br /> |
| `smartPassed` _boolean_ | SMARTPassed is a SATA or SAS device's overall self-assessment. It is<br />absent on NVMe, which reports CriticalWarning instead. |  | Optional: \{\} <br /> |
| `reallocatedSectors` _integer_ | ReallocatedSectors is how many sectors a SATA device has remapped. |  | Optional: \{\} <br /> |
| `pendingSectors` _integer_ | PendingSectors is how many sectors a SATA device is waiting to remap. |  | Optional: \{\} <br /> |


#### DeviceSMARTVerdict

_Underlying type:_ _string_

DeviceSMARTVerdict is what the device's own health log says about it.

_Validation:_
- Enum: [Ok Warning Failing Unsupported Unknown]

_Appears in:_
- [DeviceSMART](#devicesmart)

| Field | Description |
| --- | --- |
| `Ok` | DeviceSMARTOk is a device whose health log reports nothing wrong.<br /> |
| `Warning` | DeviceSMARTWarning is a device that is serving and is wearing out or<br />running hot: worth planning a replacement for, not yet worth failing.<br /> |
| `Failing` | DeviceSMARTFailing is a device whose health log reports that its<br />reliability is degraded, that it has gone read-only, or that its spare<br />capacity is exhausted. It is a replacement candidate now.<br /> |
| `Unsupported` | DeviceSMARTUnsupported is a device that exposes no health log, such as a<br />virtual disk inside a virtual machine.<br /> |
| `Unknown` | DeviceSMARTUnknown is a device whose health log could not be read on the<br />last attempt.<br /> |


#### DeviceSelection



DeviceSelection is the explicit list of storage devices a group's workers hand
to simplyblock. It carries no filter of any kind: a document whose meaning
depends on what the hardware turns out to be is not a document a reviewer can
approve, so filtering happens in the discovery run that produces the list and
what lands here is the result. It expands to the matching fields of
StorageNode.spec.config, which carry the same meanings.

One member and not both. A cluster is built out of one class of backend
storage, so a group hands over NVMe devices or logical block devices, and the
rule below is the half of that a single group can be checked against. That
every group of the document agrees is the spec's rule.



_Appears in:_
- [NodeGroup](#nodegroup)

_Example:_

```yaml
nvme:
  - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
block:
  - '^/dev/[a-zA-Z0-9._:/-]+$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nvme` _string array_ | NVMe names NVMe devices by PCI address ("0000:5e:00.0"). |  | MaxItems: 128 <br />items:MaxLength: 32 <br />items:Pattern: `^[0-9a-fA-F]\{4\}:[0-9a-fA-F]\{2\}:[0-9a-fA-F]\{2\}\.[0-9a-fA-F]$` <br />Optional: \{\} <br /> |
| `block` _string array_ | Block names logical block devices by path: a persistent /dev/disk name<br />such as /dev/disk/by-id/wwn-0x5000c500a1b2c3d4, the by-path link<br />/dev/disk/by-path/pci-0000:00:08.0 for a disk that reports no<br />identifier, or a kernel path such as /dev/sdb. It expands into the<br />same config.deviceNames as NVMe, which takes a PCI address and a device<br />path in one list. It is the alternative to NVMe rather than a companion of<br />it: the two classes are not mixed within a cluster. |  | MaxItems: 128 <br />items:MaxLength: 255 <br />items:Pattern: `^/dev/[a-zA-Z0-9._:/-]+$` <br />Optional: \{\} <br /> |


#### DiscoverSpec



DiscoverSpec parameterizes the Discover action.

Which workers a run inspects is stated one of two ways and never both: by name
in Workers, or by label in NodeSelector. They are exclusive rather than
intersected because the intersection of a name list and a label selector is a
question nobody asks deliberately, and reading one as narrowing the other
would make a run inspect fewer machines than either field says.

The device filters come in two sets, one per device class, and a run scans
one class. The two class rules reject the set belonging to the class this run
is not scanning, because a filter that will never be applied is one an
administrator reads as having narrowed a draft that was never narrowed.



_Appears in:_
- [OperatorOpsSpec](#operatoropsspec)

_Example:_

```yaml
configName: string
workers:
  - string
nodeSelector:
  string: string
tolerations:
  - Toleration
enableControlPlaneNodes: boolean
failureDomainLabel: string
enableFailureDomains: boolean
enableLogicalBlockDevices: boolean
blockDeviceUnit: BlockDeviceUnit
enablePartitionedDevices: boolean
enableJournalDevice: boolean
networkAttachment:
  management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
  data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
network:
  podNetwork: boolean
  spdkOnHostNetwork: boolean
  data:
    - networkAttachmentRef:
        name: string
        addressPool:
          subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
          first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
          last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
deviceFilter:
  pcieAllowList:
    - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
  pcieDenyList:
    - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
  pcieModel: string
  blockAllowList:
    - '^/dev/[a-zA-Z0-9._:/-]+$'
  blockDenyList:
    - '^/dev/[a-zA-Z0-9._:/-]+$'
  driveSizeRange: string
clusterRef: string
images:
  nodeAgent:
    image: ImageReference
    imagePullPolicy: PullPolicy
  spdk:
    image: ImageReference
    imagePullPolicy: PullPolicy
  spdkProxy:
    image: ImageReference
    imagePullPolicy: PullPolicy
  talosctl:
    image: '^($|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]{64})?)$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `configName` _string_ | ConfigName is the ClusterDeploymentConfig to write. Absent generates one<br />from the run's timestamp, so that a second discovery never overwrites the<br />first, which may have been reviewed and corrected. |  | Optional: \{\} <br /> |
| `workers` _string array_ | Workers are the workers to inspect, by node name.<br />It is the answer to inspecting two named machines, which a label selector<br />can only express by labeling them first: a selector's entries are ANDed,<br />so two hostnames in one selector match nothing at all.<br />A named worker that does not exist, or that is declined for one of the<br />reasons any worker is declined, is reported by the same event the selector<br />path reports it by. Naming a worker is a statement about which machines to<br />consider, not a claim that each of them will be used. |  | MaxItems: 128 <br />items:MaxLength: 253 <br />Optional: \{\} <br /> |
| `nodeSelector` _object (keys:string, values:string)_ | NodeSelector restricts which workers are inspected. Empty inspects every<br />schedulable worker, and it is exclusive with Workers. |  | Optional: \{\} <br /> |
| `tolerations` _[Toleration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#toleration-v1-core) array_ | Tolerations are what the probe pods tolerate, and what the draft states<br />for the storage nodes it proposes.<br />A probe is pinned to its worker with spec.nodeName rather than scheduled<br />onto it, which bypasses the scheduler and not the taints: a NoSchedule<br />taint still keeps the pod off, and a NoExecute taint evicts one that<br />landed. A fleet that dedicates machines to storage taints them, so a run<br />against one that tolerates nothing inspects nothing. A worker carrying a<br />NoSchedule or NoExecute taint that none of these tolerates is not<br />inspected, and its WorkerDeclined event names that taint.<br />They reach the draft as well, because the taints a run was allowed to<br />probe through are the taints the cluster it proposes has to live with.<br />Stating them in one place is what keeps a reviewer from approving a<br />document whose DaemonSet schedules nowhere. |  | MaxItems: 32 <br />Optional: \{\} <br /> |
| `enableControlPlaneNodes` _boolean_ | EnableControlPlaneNodes lets the run consider machines that run the API<br />server and etcd.<br />It is off by default because a storage node is a data path, and putting one<br />on an etcd host is a placement almost nobody intends. The approval gate is a<br />poor place to catch it: a fifty-worker draft is not a document anybody reads<br />closely enough to spot three control-plane nodes in it. A combined three-node<br />or single-node deployment is the case that wants it, and those are set up<br />deliberately.<br />Left unset, it follows the cluster: when every node is a control-plane node<br />that also carries the worker role, as on an OpenShift compact cluster, there<br />is no other machine to use, and the run includes them. An explicit false<br />keeps them out even then.<br />There is no field beside it for infrastructure nodes, because those are used<br />without asking: an OpenShift infra node is the tier a cluster's own<br />infrastructure runs on, and simplyblock storage is infrastructure. A fleet<br />with disks in its infra nodes meant those disks to be the storage, so a draft<br />proposes them ahead of the workers rather than leaving them out. |  | Optional: \{\} <br /> |
| `failureDomainLabel` _string_ | FailureDomainLabel is the Node label whose value becomes each worker's<br />failure domain in the draft, for fleets that label racks or power feeds.<br />Defaults to topology.kubernetes.io/zone. A worker without the label gets<br />no failure domain, and the run reports it. A value that is not a valid<br />failure domain is reported as well, naming the worker, and not used. | topology.kubernetes.io/zone | MaxLength: 317 <br />Optional: \{\} <br /> |
| `enableFailureDomains` _boolean_ | EnableFailureDomains overrides whether the draft proposes failure-domain<br />mode, which a run otherwise decides from the workers' topology: on when<br />every worker carries a failure-domain label in a layout the control plane<br />accepts, and off otherwise.<br />false turns the mode off and reads no failure domains at all, so a fleet<br />spread over zones it does not want treated as failure domains is grouped by<br />hardware alone, into one cluster the draft marks enableFailureDomains false.<br />true proposes the mode on; the layout still has to pass the control plane's<br />activation rules, which approval checks. Unset leaves the decision to the<br />run, and is the usual first run. |  | Optional: \{\} <br /> |
| `enableLogicalBlockDevices` _boolean_ | EnableLogicalBlockDevices scans a worker's available logical block devices<br />instead of its available NVMe devices. It selects the class rather than<br />adding one, because the draft a run writes describes one cluster and a<br />cluster is built out of one class. Unset scans NVMe, so that upgrading to<br />26.4 does not change what a discovery run reports.<br />It is a statement about the run rather than a member of DeviceFilter,<br />because it does not narrow the devices reported: it decides which class of<br />them is looked at, which filters in DeviceFilter apply, and what<br />EnableJournalDevice resolves, since the two classes lay out a journal<br />differently. |  | Optional: \{\} <br /> |
| `blockDeviceUnit` _[BlockDeviceUnit](#blockdeviceunit)_ | BlockDeviceUnit chooses what a logical block device run proposes: whole<br />disks or partitions. Unset means Disks. It is valid only together with<br />EnableLogicalBlockDevices, because an NVMe device is always taken whole.<br />Disks proposes whole disks and no partition. A disk carrying a partition<br />table is refused, with two exceptions. A disk whose every partition is<br />what a previous simplyblock deployment left is taken whole again. With<br />EnablePartitionedDevices, a disk whose only refusal is its table is taken<br />whole as well.<br />Partitions proposes partitions and no whole disk: of each disk the largest<br />usable partition. A run that also sets EnableJournalDevice to true keeps one<br />whole disk per worker beside the partitions, for the journal.<br />EnablePartitionedDevices has no effect in this mode. |  | Enum: [Disks Partitions] <br />Optional: \{\} <br /> |
| `enablePartitionedDevices` _boolean_ | EnablePartitionedDevices reports a disk that carries a partition table<br />alongside the available ones, and the disk is taken whole. It is for the<br />administrator who knows the table is stale and intends to hand the disk<br />over anyway.<br />The partition table is the only one of the three availability conditions<br />that can be waived: a mounted or otherwise busy device is never reported,<br />because simplyblock taking it would corrupt whatever is using it.<br />It applies to an NVMe run and to a logical block device run that proposes<br />whole disks. It has no effect on a run whose BlockDeviceUnit is<br />Partitions, which takes no disk for its table.<br />It is a statement about the run rather than a member of DeviceFilter for<br />the reason EnableLogicalBlockDevices is: it decides which devices are looked<br />at, where every member of the filter narrows them. |  | Optional: \{\} <br /> |
| `enableJournalDevice` _boolean_ | EnableJournalDevice asks the run to give every storage node a dedicated<br />journal device, a whole disk that carries the journal and no data.<br />Unset, the run decides. An NVMe run proposes a dedicated journal device<br />when every worker hands over one disk smaller than its others, because a<br />fleet built that way was built that way on purpose; where several disks<br />share the smallest size it proposes none, and every drive gets a journal<br />partition. A logical block device run proposes none: each node's journal is<br />carved from its devices, and every device carries data.<br />True, the run dedicates one. On whole disks that is the smallest disk of<br />every node, the first by address where several share the smallest size. In<br />a logical block device run of partitions (BlockDeviceUnit Partitions) it is<br />one whole disk per worker, kept beside the partitions: the smallest that<br />carries no proposed partition and is no larger than the smallest of them.<br />It does not ask for the impossible. A worker handing over a single disk<br />keeps the journal split, and so does a worker of partitions with no such<br />whole disk; one worker like that leaves the dedicated journal device unset<br />for the whole fleet, and the draft says which worker it was.<br />False, the run proposes none, also where an NVMe fleet has a smaller disk<br />on every worker.<br />The draft states the outcome in its own enableJournalDevice, which is what<br />the cluster is built with. |  | Optional: \{\} <br /> |
| `networkAttachment` _[NetworkAttachmentSelection](#networkattachmentselection)_ | NetworkAttachment attaches the proposed storage nodes through Multus<br />NetworkAttachmentDefinitions in the run's namespace instead of host<br />networking. Absent keeps host networking, and the draft names each<br />group's interfaces.<br />The draft names the definitions in place of interfaces, and a worker<br />whose host lacks the interface a definition builds on is left out with<br />the reason. A definition the namespace does not hold fails the run before<br />any worker is probed, naming the definitions the namespace does hold. A<br />cluster that does not serve the NetworkAttachmentDefinition kind keeps<br />host networking, and the run says so with a Warning event. |  | Optional: \{\} <br /> |
| `network` _[StorageNetworkSpec](#storagenetworkspec)_ | Network states the cluster network the draft proposes. Absent, a run<br />proposes spdkOnHostNetwork, binding the host's primary NIC on workers with<br />no additional interface. Set podNetwork: true to run the SPDK pods on the<br />pod network instead. A cluster's network is fixed once it is created. |  | Optional: \{\} <br /> |
| `deviceFilter` _[DeviceFilter](#devicefilter)_ | DeviceFilter narrows which of an inspected worker's devices reach the<br />draft. Empty reports every device the worker advertises, including the one<br />it boots from, which is what the approval gate then has to catch. |  | Optional: \{\} <br /> |
| `clusterRef` _string_ | ClusterRef names an existing StorageCluster the draft grows rather than<br />creates. It is copied to the draft's own clusterRef, so that re-running<br />discovery after an expansion produces a growth document naming the same<br />cluster.<br />Bounded at what a StorageCluster name may be, since a longer value names<br />nothing that can exist. |  | MaxLength: 63 <br />Optional: \{\} <br /> |
| `images` _[DeploymentImages](#deploymentimages)_ | Images are the container images the draft pins, copied into its<br />spec.images, so that an installation testing an SPDK or SPDK proxy build<br />states it once rather than editing every draft before approving it.<br />Unstated, each takes the default the draft's own field documents. |  | Optional: \{\} <br /> |


#### DrainStatus



DrainStatus is the drain's progress over the volumes on the node being removed.
Neither field takes omitempty: zero is meaningful for both, and a field that
disappears at zero makes "nothing to move" and "not yet counted" the same wire
value.



_Appears in:_
- [StorageNodeOpsStatus](#storagenodeopsstatus)

_Example:_

```yaml
volumesTotal: integer
volumesMigrated: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `volumesTotal` _integer_ | VolumesTotal is the number of PV-managed volumes the drain has to move,<br />written once at the end of Validating and not modified afterward. |  | Minimum: 0 <br /> |
| `volumesMigrated` _integer_ | VolumesMigrated is how many of them have completed. |  | Minimum: 0 <br /> |


#### DriverPNFS



DriverPNFS configures pNFS support: ReadWriteMany volumes served by an NFS
metadata server, whose clients read and write the volume's NVMe-oF namespace
directly.



_Appears in:_
- [SimplyblockDriverSpec](#simplyblockdriverspec)

_Example:_

```yaml
mds:
  image: ImageReference
  resources: ResourceRequirements
  nodeSelector:
    string: string
  tolerations:
    - Toleration
  standbys: integer
  dataNetwork:
    subnet: string
    rangeStart: string
    rangeEnd: string
  unhealthyDeadline: Duration
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `mds` _[DriverPNFSMDS](#driverpnfsmds)_ | MDS runs the metadata server: per storage cluster, an active pod and,<br />by default, one standby on another node, each a QEMU guest running the<br />NFS server with its own kernel, so no node runs nfsd, mounts an<br />export, or needs nfs-utils. The pods need nodes with /dev/kvm. Unset,<br />no pNFS volume can be exported: its export waits in Pending until this<br />is set. |  | Optional: \{\} <br /> |


#### DriverPNFSDataNetwork



DriverPNFSDataNetwork is the storage data network the metadata server is
attached to, and the addresses it may take on it.



_Appears in:_
- [DriverPNFSMDS](#driverpnfsmds)

_Example:_

```yaml
subnet: string
rangeStart: string
rangeEnd: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `subnet` _string_ | Subnet is the data network in CIDR form, such as 10.10.10.0/24. A node<br />whose interface holds an address in it can run the metadata server. |  | MaxLength: 18 <br />Required: \{\} <br /> |
| `rangeStart` _string_ | RangeStart is the first address the metadata server pods may take. The<br />range must hold no address anything else on the network uses: one pod<br />takes one address, and a restarted pod can take another. |  | MaxLength: 15 <br />Required: \{\} <br /> |
| `rangeEnd` _string_ | RangeEnd is the last address the metadata server pods may take. |  | MaxLength: 15 <br />Required: \{\} <br /> |


#### DriverPNFSMDS



DriverPNFSMDS is the metadata server: an active guest and standbys on other
nodes, one of which takes over when the active is lost.



_Appears in:_
- [DriverPNFS](#driverpnfs)

_Example:_

```yaml
image: ImageReference
resources: ResourceRequirements
nodeSelector:
  string: string
tolerations:
  - Toleration
standbys: integer
dataNetwork:
  subnet: string
  rangeStart: string
  rangeEnd: string
unhealthyDeadline: Duration
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `image` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Image is the metadata server image: QEMU, the guest kernel, the guest<br />root filesystem, and the runner. Unset takes the operator's own registry<br />in the spdkcsi repository, tagged with the operator's tag prefixed<br />pnfs-mds-, so a deployment that states nothing runs the image belonging<br />to the operator reconciling it. |  | Optional: \{\} <br /> |
| `resources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ | Resources are each pod's requests and limits, so every standby adds<br />one pod's worth. The guest's vCPUs are the whole cores the CPU limit<br />covers, at least one, and its memory is the memory limit less 256Mi for<br />QEMU, so the memory limit has to be at least 512Mi. A CPU or memory<br />limit left unset defaults to 2 and 2Gi, and a memory request left unset<br />to 512Mi, or the limit when that is lower. The guest returns the memory<br />it frees to the node, so each pod uses about what its guest does. |  | Optional: \{\} <br /> |
| `nodeSelector` _object (keys:string, values:string)_ | NodeSelector is merged with the kvm-capable label the pods always<br />require. No two of the guests run on one node. |  | Optional: \{\} <br /> |
| `tolerations` _[Toleration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#toleration-v1-core) array_ | Tolerations let the pods schedule onto tainted KVM nodes. |  | Optional: \{\} <br /> |
| `standbys` _integer_ | Standbys is how many standby guests run beside the active one, each on<br />its own node. A standby takes over when the active is lost, in about the<br />time a restart takes. At 0, exports stay unserved after the loss of the<br />active's node until the lost pod is deleted and started again<br />elsewhere. Each standby needs another node offering KVM, and one<br />without such a node stays pending while the active serves. | 1 | Maximum: 4 <br />Minimum: 0 <br />Optional: \{\} <br /> |
| `dataNetwork` _[DriverPNFSDataNetwork](#driverpnfsdatanetwork)_ | DataNetwork attaches the metadata server to the storage data network, so<br />its guests reach the storage nodes there rather than through the pod<br />network. Each pod gets a macvlan interface on whichever host interface<br />carries the subnet, and runs only on nodes that have one, preferring<br />nodes that are not storage nodes. It needs Multus and the whereabouts IPAM<br />plugin, which OpenShift ships, and a range of at least one address per<br />pod. Unset, the guests reach the storage nodes through the pod network,<br />which needs the nodes to forward traffic arriving on their data<br />interfaces. Changing it rolls every guest onto the new template, the<br />active last. |  | Optional: \{\} <br /> |
| `unhealthyDeadline` _[Duration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#duration-v1-meta)_ | UnhealthyDeadline is how long a booted guest may stay unhealthy before<br />the pod restarts. The metadata server is a singleton in the data path of<br />every pNFS volume, so a restart pauses all of them. 0s never restarts it.<br />Unset keeps the runner's default of 90s. |  | Optional: \{\} <br /> |


#### DriverTLS



DriverTLS configures whether this deployment's two plugins reach the
control plane over TLS. A field left unset follows the ControlPlane in the
same namespace, so a driver that states nothing talks to the control plane
the way it serves. Without a control plane this cluster hosts, unset is off.

The client-certificate Secret each plugin mounts is not named here. It is
`<object name>-csi-controller-client-tls` and
`<object name>-csi-node-client-tls`, derived from the object's name like
every other object this deployment creates, and a field naming them again
would be a second place for the two to disagree.



_Appears in:_
- [SimplyblockDriverSpec](#simplyblockdriverspec)

_Example:_

```yaml
enableTLS: boolean
enableMutualTLS: boolean
provider: DriverTLSProvider
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `enableTLS` _boolean_ | EnableTLS turns on TLS between both plugins and the control plane.<br />Unset follows the ControlPlane's spec.source.local.tls.enableTLS. |  | Optional: \{\} <br /> |
| `enableMutualTLS` _boolean_ | EnableMutualTLS additionally requires each plugin to present a client<br />certificate, rather than dialing the control plane anonymously over<br />the encrypted connection EnableTLS alone provides. Ignored when<br />EnableTLS is false, the same as the Helm value it replaces. Unset follows<br />the ControlPlane's spec.source.local.tls.enableMutualTLS. |  | Optional: \{\} <br /> |
| `provider` _[DriverTLSProvider](#drivertlsprovider)_ | Provider selects where the CA bundle (and, with EnableMutualTLS, the<br />client certificate) comes from. Required reading whenever EnableTLS is<br />true: the two providers mount a differently shaped volume, and neither<br />shape can be inferred from anything else on this object. Unset follows<br />the ControlPlane's provider, and is cert-manager without one. |  | Enum: [OpenShift cert-manager] <br />Optional: \{\} <br /> |


#### DriverTLSProvider

_Underlying type:_ _string_

DriverTLSProvider is where the TLS certificate on this connection comes
from. The values are not this group's to spell: OpenShift and cert-manager
are the two products, and ControlPlaneTLSProvider uses the same words, so a
driver and a control plane in the same namespace agree on the provider.

_Validation:_
- Enum: [OpenShift cert-manager]

_Appears in:_
- [DriverTLS](#drivertls)

| Field | Description |
| --- | --- |
| `OpenShift` | DriverTLSProviderOpenShift is OpenShift's service-ca operator: a<br />ConfigMap carrying the cluster CA, and a Secret an administrator<br />provisions for each plugin's client certificate.<br /> |
| `cert-manager` | DriverTLSProviderCertManager is cert-manager: a ClusterIssuer already<br />installed by this chart mints a Certificate per plugin, and the Secret<br />it writes carries the CA bundle alongside the client keypair.<br /> |


#### ExpansionMember



ClusterDeploymentConfigStatus is the observed state of the document.
ExpansionMember is a member cluster the expansion drew a name for.



_Appears in:_
- [ClusterDeploymentConfigStatus](#clusterdeploymentconfigstatus)

_Example:_

```yaml
nodeSet: string
cluster: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nodeSet` _string_ | NodeSet is the node set the member is made of. |  |  |
| `cluster` _string_ | Cluster is the member StorageCluster's name, <cluster>-<nodeset>-<suffix>. |  |  |


#### ExternalImageSpec



ExternalImageSpec is an image this product does not build, stated the way
ImageSpec states one it does. It exists because ImageSpec holds every image to
simplyblock's own registries, which is right for software simplyblock publishes
and wrong for talosctl: Sidero publishes it on ghcr.io, and a deployment that
mirrors it names its own registry. Any registry is admitted; the shape of a
reference is still checked.



_Appears in:_
- [DeploymentImages](#deploymentimages)

_Example:_

```yaml
image: '^($|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]{64})?)$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `image` _string_ | Image is the repository and tag, optionally digest-pinned, on any<br />registry. An empty value is not written downstream, so the field it would<br />fill keeps its own default. |  | Pattern: `^($\|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]\{64\})?)$` <br />Optional: \{\} <br /> |


#### FailureDomainIndex



FailureDomainIndex is one failure-domain label and the control plane's index
for it.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

_Example:_

```yaml
name: string
index: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the failure-domain label, as StorageNode.spec.config.failureDomain<br />spells it ("rack-b"). |  | MaxLength: 63 <br />MinLength: 1 <br />Required: \{\} <br /> |
| `index` _integer_ | Index is the integer sent to the control plane for every node in the<br />domain. |  | Minimum: 0 <br />Required: \{\} <br /> |


#### FencedMemberStatus



FencedMemberStatus is one member volume of the fenced group.



_Appears in:_
- [VolumeGroupReplicationOpsStatus](#volumegroupreplicationopsstatus)

_Example:_

```yaml
volumeID: string
fenced: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `volumeID` _string_ | VolumeID is the member's volume ID on this site's control plane. |  |  |
| `fenced` _boolean_ | Fenced reports that the member is fenced and no longer replicates. |  | Optional: \{\} <br /> |


#### FoundationDBSpec



FoundationDBSpec is the sizing of the FoundationDB the operator installs.



_Appears in:_
- [LocalControlPlane](#localcontrolplane)

_Example:_

```yaml
replicas: integer
storageClassName: string
resources: ResourceRequirements
nodeSelector:
  string: string
tolerations:
  - Toleration
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `replicas` _integer_ | Replicas is the number of coordinators. Three is the smallest count that<br />survives one loss, which is why it is the default. | 3 | Minimum: 1 <br />Optional: \{\} <br /> |
| `storageClassName` _string_ | StorageClassName is the class the coordinators' volumes are provisioned<br />from. It cannot be a class this operator provides, because the control<br />plane has to exist before any simplyblock volume can. |  | Optional: \{\} <br /> |
| `resources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ | Resources sets requests and limits for the coordinator pods. |  | Optional: \{\} <br /> |
| `nodeSelector` _object (keys:string, values:string)_ | NodeSelector pins the database's own processes, and nothing else the<br />control plane runs. Unset leaves them wherever the control plane as a<br />whole is placed.<br />It is stated apart from that placement because the database is the part<br />whose host matters to something else: adding a storage node reboots its<br />worker, and a worker running a FoundationDB process is added on its own<br />however many nodes the cluster's provisioning budget allows at once.<br />Confining the database to a few workers is what leaves the rest of the<br />fleet free to be added together.<br />It has to select at least as many workers as<br />spec.source.local.foundationDB.replicas, because the worker is the<br />database's fault domain. The anti-affinity between processes of one class<br />is a preference rather than a requirement, so a narrower selector places<br />the coordinators anyway, several to a worker, where one worker's loss<br />takes more of them than the redundancy mode was configured to survive. |  | Optional: \{\} <br /> |
| `tolerations` _[Toleration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#toleration-v1-core) array_ | Tolerations are applied to the database's own processes, and nothing else<br />the control plane runs. Unset leaves them with the control plane's<br />tolerations, spec.source.local.tolerations. When set, they replace those<br />for the database rather than adding to them, the rule NodeSelector<br />follows: the database confined to tainted workers tolerates their taint,<br />and the rest of the control plane does not follow it there. |  | Optional: \{\} <br /> |


#### GroupBackupMember



GroupBackupMember is one member copy of the group backup.



_Appears in:_
- [StorageGroupBackupStatus](#storagegroupbackupstatus)

_Example:_

```yaml
backupID: string
backupName: string
claimName: string
lvolName: string
phase: StorageBackupPhase
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `backupID` _string_ | BackupID is the control plane's identifier for the member copy. |  | Required: \{\} <br /> |
| `backupName` _string_ | BackupName is the StorageBackup recording the copy, in this object's<br />namespace. Empty until the record has been placed here. |  | Optional: \{\} <br /> |
| `claimName` _string_ | ClaimName is the member claim the copy was taken from. |  | Optional: \{\} <br /> |
| `lvolName` _string_ | LvolName is the member volume the copy was taken from. |  | Optional: \{\} <br /> |
| `phase` _[StorageBackupPhase](#storagebackupphase)_ | Phase is the member copy's own phase. |  | Enum: [Pending Creating Available Failed] <br />Optional: \{\} <br /> |


#### GroupBackupSource



GroupBackupSource names the consistency group to back up.



_Appears in:_
- [StorageGroupBackupSpec](#storagegroupbackupspec)

_Example:_

```yaml
consistencyGroupName: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `consistencyGroupName` _string_ | ConsistencyGroupName is the consistency group to back up as one unit: the<br />group the claims in this object's namespace labeled<br />storage.simplyblock.io/consistency-group with this value belong to. The<br />cluster is the one that provisioned them. A group that does not exist yet<br />holds this object in Pending until it does. |  | MaxLength: 63 <br />MinLength: 1 <br />Required: \{\} <br /> |


#### HostFenceStatus



HostFenceStatus is one host fence of the control plane, as the operator last
read it.



_Appears in:_
- [ArbitrationStatus](#arbitrationstatus)

_Example:_

```yaml
node: string
state: string
winner: string
epoch: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `node` _string_ | Node is the Kubernetes node whose host is fenced. |  |  |
| `state` _string_ | State is the fence's state: revoking, revoked, releasable, restoring or<br />unavailable (no host NQN known for the node). |  |  |
| `winner` _string_ | Winner is the Kubernetes node the fence was applied on. |  | Optional: \{\} <br /> |
| `epoch` _integer_ | Epoch is the arbiter's epoch of the verdict that fenced the node. |  | Optional: \{\} <br /> |


#### HostMaintenanceCoordinatorPlacement

_Underlying type:_ _string_

HostMaintenanceCoordinatorPlacement is how a HostMaintenance window placed
the coordinators it moved.

_Validation:_
- Enum: [Spread SharedHost Unchanged]

_Appears in:_
- [HostMaintenanceStatus](#hostmaintenancestatus)

| Field | Description |
| --- | --- |
| `Spread` | HostMaintenanceCoordinatorPlacementSpread is a set with one coordinator<br />per host, which the FoundationDB operator keeps as it is.<br /> |
| `SharedHost` | HostMaintenanceCoordinatorPlacementSharedHost is a set in which two<br />coordinators share a host, written when fewer hosts than coordinators<br />remain off the leaving workers. The FoundationDB operator re-elects a<br />spread set once the worker's processes are back.<br /> |
| `Unchanged` | HostMaintenanceCoordinatorPlacementUnchanged is a window that wrote no<br />set: the worker held no coordinator, too few processes exist off the<br />leaving workers, or the command failed. The operation's events say which.<br /> |


#### HostMaintenanceDrainSignal

_Underlying type:_ _string_

HostMaintenanceDrainSignal is how a HostMaintenance window observed the
drain of its worker.

_Validation:_
- Enum: [Sentinel PodDisruption]

_Appears in:_
- [HostMaintenanceStatus](#hostmaintenancestatus)

| Field | Description |
| --- | --- |
| `Sentinel` | HostMaintenanceDrainSignalSentinel is the eviction of the sentinel pod the<br />window placed on the worker beside the held FoundationDB pods.<br /> |
| `PodDisruption` | HostMaintenanceDrainSignalPodDisruption is the eviction of another pod on<br />the worker, seen as that pod's DisruptionTarget condition.<br /> |


#### HostMaintenanceSpec



HostMaintenanceSpec parameterizes the HostMaintenance action and is ignored
by the others.



_Appears in:_
- [ControlPlaneOpsSpec](#controlplaneopsspec)

_Example:_

```yaml
workerNode: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `workerNode` _string_ | WorkerNode is the Kubernetes Node whose FoundationDB processes the window<br />takes roles off. It is the Node's name, and the zone the window maintains<br />is the Node's kubernetes.io/hostname label. |  | MinLength: 1 <br />Required: \{\} <br /> |


#### HostMaintenanceStatus



HostMaintenanceStatus is what a HostMaintenance window did, written as it
goes so that a later step acts on what an earlier one recorded.



_Appears in:_
- [ControlPlaneOpsStatus](#controlplaneopsstatus)

_Example:_

```yaml
zone: string
processGroups:
  - string
drainObservedAt: Time
drainObservedBy: HostMaintenanceDrainSignal
coordinators:
  - string
coordinatorPlacement: HostMaintenanceCoordinatorPlacement
excludedProcesses:
  - string
maintenanceUntil: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `zone` _string_ | Zone is the FoundationDB fault domain the window maintains, read from<br />the worker's kubernetes.io/hostname label when the window started. |  | Optional: \{\} <br /> |
| `processGroups` _string array_ | ProcessGroups are the FoundationDB process groups whose fault domain was<br />the zone when the window started. They are what AwaitingHost waits for,<br />wherever they come back. |  | Optional: \{\} <br /> |
| `drainObservedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | DrainObservedAt is when a drain of the worker was first seen. Empty while<br />the window holds without one. |  | Optional: \{\} <br /> |
| `drainObservedBy` _[HostMaintenanceDrainSignal](#hostmaintenancedrainsignal)_ | DrainObservedBy is which signal saw the drain: the eviction of the<br />window's sentinel pod, or the eviction of another pod on the worker. |  | Enum: [Sentinel PodDisruption] <br />Optional: \{\} <br /> |
| `coordinators` _string array_ | Coordinators is the set the window wrote, as the addresses the cluster<br />file carries. Empty when the window wrote none. |  | Optional: \{\} <br /> |
| `coordinatorPlacement` _[HostMaintenanceCoordinatorPlacement](#hostmaintenancecoordinatorplacement)_ | CoordinatorPlacement is how the set was placed: one per host, two on<br />one host, or not written at all. |  | Enum: [Spread SharedHost Unchanged] <br />Optional: \{\} <br /> |
| `excludedProcesses` _string array_ | ExcludedProcesses are the process groups the window excluded before the<br />release, by ID, which IncludingProcesses and the terminal teardown<br />include again. Empty when the host had only storage processes. |  | Optional: \{\} <br /> |
| `maintenanceUntil` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | MaintenanceUntil is when the maintenance mode the window set expires on<br />its own. Empty when the mode could not be set. |  | Optional: \{\} <br /> |


#### HostOSFamily

_Underlying type:_ _string_

HostOSFamily is the packaging tradition a Linux distribution belongs to.

It is the coarse half of what a host OS is, and the half most decisions are
actually about: what differs between Ubuntu and Debian is rarely what a
storage node needs, and what differs between Ubuntu and Rocky always is.
There is no member for a host with no package manager: Talos and Flatcar are
not a family with no name, they are machines where the question does not
arise, and a document describing one leaves the family unstated.

_Validation:_
- Enum: [Debian RedHat SUSE Alpine Arch]

_Appears in:_
- [HostOSSpec](#hostosspec)

| Field | Description |
| --- | --- |
| `Debian` |  |
| `RedHat` |  |
| `SUSE` |  |
| `Alpine` |  |
| `Arch` |  |


#### HostOSSpec



HostOSSpec is the operating system a deployment's workers run.

It is a fact about the machines rather than about Kubernetes, which is why it
is stated here and not derived from spec.environment: a fleet on OpenShift
runs Red Hat Enterprise Linux CoreOS, and a fleet on K3s runs whatever its
administrator installed. A discovery run fills it in from what the probes
read, and fills it in only when every worker agrees, so a document that
states one is a document whose fleet is uniform.



_Appears in:_
- [ClusterDeploymentConfigSpec](#clusterdeploymentconfigspec)

_Example:_

```yaml
distro: '^[a-z0-9][a-z0-9._-]*$'
family: HostOSFamily
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `distro` _string_ | Distro is the distribution's os-release ID, lowercase and verbatim:<br />`ubuntu`, `rocky`, `rhel`, `talos`. It is what the expansion reads. |  | MaxLength: 63 <br />Pattern: `^[a-z0-9][a-z0-9._-]*$` <br />Optional: \{\} <br /> |
| `family` _[HostOSFamily](#hostosfamily)_ | Family is the packaging tradition Distro belongs to. A discovery run<br />concludes it from the distribution itself, or from the distributions its<br />os-release says it is built on, which is what places a derivative this<br />product has never heard of. It is left unstated for a host with no<br />package manager. |  | Enum: [Debian RedHat SUSE Alpine Arch] <br />Optional: \{\} <br /> |


#### ImageSpec



ImageSpec is one container image and when to pull it, which is the pair every
image in this product is stated as.

Both members are optional so that each can be stated without the other: an
air-gapped deployment overrides the image and keeps the policy, and a
development one keeps the image and pins the policy to IfNotPresent so a tag
rebuilt in place is not picked up mid-deployment.



_Appears in:_
- [DeploymentImages](#deploymentimages)

_Example:_

```yaml
image: ImageReference
imagePullPolicy: PullPolicy
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `image` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Image is the repository and tag, optionally digest-pinned. An empty value<br />is not written downstream, so the field it would fill keeps its own<br />default rather than being overridden with nothing.<br />Every image field in this API is held to the same reference format and<br />to no particular registry, so an air-gapped deployment can name its own<br />mirror. |  | Optional: \{\} <br /> |
| `imagePullPolicy` _[PullPolicy](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#pullpolicy-v1-core)_ | ImagePullPolicy is when that image is pulled. It defaults to Always,<br />because every image this product ships by default is a moving tag and a<br />node brought up after a release otherwise runs what its kubelet held. | Always | Enum: [Always Never IfNotPresent] <br />Optional: \{\} <br /> |


#### JoinConsistencyGroupSpec



JoinConsistencyGroupSpec parameterizes the JoinConsistencyGroup action.



_Appears in:_
- [PersistentVolumeOpsSpec](#persistentvolumeopsspec)

_Example:_

```yaml
groupName: string
suspendTimeoutSeconds: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `groupName` _string_ | GroupName is the consistency group to join, by the name its members'<br />claims carry in the storage.simplyblock.io/consistency-group label. |  | MaxLength: 63 <br />MinLength: 1 <br />Required: \{\} <br /> |
| `suspendTimeoutSeconds` _integer_ | SuspendTimeoutSeconds is the longest time any node may hold the I/O of a<br />moving volume while its namespace changes subsystem. A node that has not<br />been released by then resumes the volume on its own. Defaults to 10. | 10 | Maximum: 30 <br />Minimum: 1 <br />Optional: \{\} <br /> |


#### JoinConsistencyGroupStatus



JoinConsistencyGroupStatus is the progress of a JoinConsistencyGroup.



_Appears in:_
- [PersistentVolumeOpsStatus](#persistentvolumeopsstatus)

_Example:_

```yaml
groupUUID: string
migrationName: string
joined: boolean
moveID: string
targetNQN: string
targetIsNew: boolean
namespacesAt: SubsystemSide
suspendDeadline: Time
volumes:
  - volumeUUID: string
    persistentVolumeName: string
    sourceNQN: string
    targetNSID: integer
hosts:
  - node: string
    persistentVolumes:
      - string
    instanceUID: string
    prepared: boolean
    suspended: boolean
    resumed: boolean
    released: boolean
rollbackReason: string
leave:
  groupUUID: string
  splitNQN: string
  split: boolean
  detached: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `groupUUID` _string_ | GroupUUID is the group's backend UUID, resolved from spec.groupName. |  | Optional: \{\} <br /> |
| `migrationName` _string_ | MigrationName is the Migrate operation this one created to bring the<br />volume onto the group's node, when it needed one. |  | Optional: \{\} <br /> |
| `joined` _boolean_ | Joined is set once the volume is a member of the group. |  | Optional: \{\} <br /> |
| `moveID` _string_ | MoveID is the backend's identity for the subsystem move. |  | Optional: \{\} <br /> |
| `targetNQN` _string_ | TargetNQN is the subsystem the group ends up in. |  | Optional: \{\} <br /> |
| `targetIsNew` _boolean_ | TargetIsNew is set when the target subsystem was created for this move. |  | Optional: \{\} <br /> |
| `namespacesAt` _[SubsystemSide](#subsystemside)_ | NamespacesAt is the subsystem the moving namespaces are exported by now. |  | Enum: [Source Target] <br />Optional: \{\} <br /> |
| `suspendDeadline` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | SuspendDeadline is the time by which every node resumes, whatever<br />happened. |  | Optional: \{\} <br /> |
| `volumes` _[MovingVolume](#movingvolume) array_ | Volumes are the volumes whose namespaces change subsystem. |  | Optional: \{\} <br /> |
| `hosts` _[SwapHost](#swaphost) array_ | Hosts are the nodes consuming any of those volumes. |  | Optional: \{\} <br /> |
| `rollbackReason` _string_ | RollbackReason is why the move is being taken back, set once the<br />operation stops moving the group forward. The operation ends Failed with<br />it once every node is back on the subsystem it started on. |  | Optional: \{\} <br /> |
| `leave` _[ConsistencyGroupLeaveStatus](#consistencygroupleavestatus)_ | Leave is the progress of leaving the consistency group the volume was a<br />member of when the operation started. It is absent when the volume was in<br />no group, or already in the one spec.groupName names. |  | Optional: \{\} <br /> |


#### JournalManagerSpec



JournalManagerSpec tunes the journal managers on one storage node.



_Appears in:_
- [NodeGroup](#nodegroup)
- [StorageNodeConfig](#storagenodeconfig)

_Example:_

```yaml
count: integer
percentPerDevice: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `count` _integer_ | Count is the number of journal managers to configure. The control plane<br />requires at least 3. |  | Minimum: 3 <br />Optional: \{\} <br /> |
| `percentPerDevice` _integer_ | PercentPerDevice is the share of each device given to the journal. |  | Maximum: 100 <br />Minimum: 1 <br />Optional: \{\} <br /> |


#### KMIPKMS



KMIPKMS configures a KMIP-speaking key management appliance.



_Appears in:_
- [KMSSpec](#kmsspec)

_Example:_

```yaml
endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `endpoint` _string_ | Endpoint is the KMIP server address, host:port, for example,<br />kmip.example.com:5696. Rejected unless it resolves to an external<br />address. No URL scheme: KMIP is a binary TTLV protocol over TLS, not<br />an HTTP API, so it has no scheme convention to validate against. |  | Pattern: `^[a-zA-Z0-9.-]+:[0-9]\{1,5\}$` <br />Required: \{\} <br /> |


#### KMSSpec



KMSSpec selects where the cluster stores volume encryption keys. It is a
block with one member per provider so that the providers are siblings, which
is what makes choosing between them expressible.



_Appears in:_
- [ClusterTemplate](#clustertemplate)
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
vault:
  endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
kmip:
  endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `vault` _[VaultKMS](#vaultkms)_ | Vault stores keys in HashiCorp Vault. |  | Optional: \{\} <br /> |
| `kmip` _[KMIPKMS](#kmipkms)_ | KMIP stores keys in a KMIP-speaking appliance. |  | Optional: \{\} <br /> |


#### KubernetesEnvironment

_Underlying type:_ _string_

KubernetesEnvironment is the distribution a deployment targets. The values are
the distributions' own names: EKS, GKE, AKS, and OKE are the managed services
of Amazon, Google, Microsoft, and Oracle.

_Validation:_
- Enum: [Vanilla OpenShift Rancher K3s Talos EKS GKE AKS OKE]

_Appears in:_
- [ClusterDeploymentConfigSpec](#clusterdeploymentconfigspec)
- [OperatorOpsStatus](#operatoropsstatus)

| Field | Description |
| --- | --- |
| `Vanilla` |  |
| `OpenShift` |  |
| `Rancher` |  |
| `K3s` |  |
| `Talos` |  |
| `EKS` |  |
| `GKE` |  |
| `AKS` |  |
| `OKE` |  |


#### LocalControlPlane



LocalControlPlane is a control plane this cluster hosts, installed and owned
by the operator. Its objects carry a controller reference to the ControlPlane,
so the ownership spine starts at a real edge rather than at a Helm release.



_Appears in:_
- [ControlPlaneSource](#controlplanesource)

_Example:_

```yaml
image: ImageReference
imagePullPolicy: PullPolicy
foundationDB:
  replicas: integer
  storageClassName: string
  resources: ResourceRequirements
  nodeSelector:
    string: string
  tolerations:
    - Toleration
replicas: integer
resources: ResourceRequirements
tolerations:
  - Toleration
nodeSelector:
  string: string
tls:
  enableTLS: boolean
  enableMutualTLS: boolean
  provider: ControlPlaneTLSProvider
adminTokenSecretRef: LocalObjectReference
observability:
  enableMonitoring: boolean
  secretRef: LocalObjectReference
prerequisites:
  installFoundationDBCRDs: boolean
  installCertManager: boolean
  installLocalPathProvisioner: boolean
  installSnapshotController: boolean
  installEBSCSIDriver: boolean
  installEBSStorageClass: boolean
  installPrometheusOperator: boolean
eksRoleARN: '^arn:aws[a-zA-Z0-9-]*:iam::[0-9]{12}:role/.+$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `image` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Image is the management API and control-plane image.<br />Any registry is accepted, mirrors included, as long as the value is a<br />well-formed reference carrying a tag, a digest, or both. Digest pinning<br />(@sha256:...) is recommended.<br />It is set when the ControlPlane is created. Afterward, the operator writes<br />it: a ControlPlaneOps of action Upgrade, which checks the control plane is<br />Available and drains before it applies the image, or the chart's<br />bootstrap apply of a changed image value. An edit by anyone else would<br />skip that check and that drain, so it is refused. |  | Required: \{\} <br /> |
| `imagePullPolicy` _[PullPolicy](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#pullpolicy-v1-core)_ | ImagePullPolicy controls when that image is pulled. | IfNotPresent | Enum: [Always Never IfNotPresent] <br />Optional: \{\} <br /> |
| `foundationDB` _[FoundationDBSpec](#foundationdbspec)_ | FoundationDB sizes the FoundationDB the management API stores its state in. |  | Optional: \{\} <br /> |
| `replicas` _integer_ | Replicas is the number of management API instances. Two is what the chart<br />ships and what the phases assume: a single instance makes Degraded<br />unreachable for this component and every restart an outage. | 2 | Minimum: 1 <br />Optional: \{\} <br /> |
| `resources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ | Resources sets requests and limits for the management API pods. |  | Optional: \{\} <br /> |
| `tolerations` _[Toleration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#toleration-v1-core) array_ | Tolerations are applied to every pod the operator installs for the control<br />plane. |  | Optional: \{\} <br /> |
| `nodeSelector` _object (keys:string, values:string)_ | NodeSelector pins every pod the operator installs for the control plane.<br />It is a selector rather than an affinity term because that is what the<br />chart it replaces took, and a deployment migrating off the chart has the<br />value already written down. |  | Optional: \{\} <br /> |
| `tls` _[ControlPlaneTLS](#controlplanetls)_ | TLS is how this control plane serves and what it asks of its callers.<br />The block is defaulted to its own zero value rather than left absent, so<br />that the field defaults inside it are applied to an object that does not<br />mention TLS at all.<br />It cannot change once the object exists. The database and every storage<br />node are built with it, so turning TLS off on a live control plane leaves<br />peers that still demand it and callers that no longer present anything.<br />Changing it means recreating the control plane, which deletes the<br />FoundationDB behind it. | \{  \} | Optional: \{\} <br /> |
| `adminTokenSecretRef` _[LocalObjectReference](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#localobjectreference-v1-core)_ | AdminTokenSecretRef names a Secret in this namespace holding a static<br />admin bearer token this control plane accepts, under the `token` key, in<br />addition to this deployment's own Kubernetes identity<br />(SB_K8S_ADMIN_SERVICE_ACCOUNTS). It is what lets a cluster this control<br />plane manages remotely (spec.source.managed there,<br />ManagedControlPlane.CredentialsSecretRef naming the same value)<br />authenticate a CreateCluster call, since a Kubernetes TokenReview can<br />never cross a cluster boundary.<br />The Secret is projected into the management API container's environment<br />with secretKeyRef, so this operator never itself reads the plaintext.<br />Absent grants no credential beyond the operator's own service account. |  | Optional: \{\} <br /> |
| `observability` _[ControlPlaneObservability](#controlplaneobservability)_ | Observability connects this control plane to the monitoring stack<br />installed beside it: Graylog, Grafana, and OpenSearch. Absent leaves<br />monitoring off. |  | Optional: \{\} <br /> |
| `prerequisites` _[ControlPlanePrerequisites](#controlplaneprerequisites)_ | Prerequisites says which cluster add-ons the operator installs when the<br />cluster lacks them. One left false is checked for and never installed. | \{  \} | Optional: \{\} <br /> |
| `eksRoleARN` _string_ | EKSRoleARN is the IAM role this control plane's pods and every<br />StorageCluster's storage-node pods in this namespace assume, through a<br />service account annotated with it (eks.amazonaws.com/role-arn). Amazon<br />EKS's pod-identity webhook reads that annotation and injects the<br />credentials the AWS SDK's default provider chain picks up from there,<br />which is what lets a StorageCluster's backup.credentials name<br />ProviderChain on EKS.<br />Left unset, the service accounts this operator creates carry no such<br />annotation, which is correct off Amazon EKS and on an EKS cluster whose<br />pods authenticate another way.<br />The webhook injects the role when a pod is admitted, so a changed role<br />reaches only new pods. The control plane's own workloads roll out on<br />the change. Storage-node pods are not restarted, since a restart<br />interrupts the data path: each StorageCluster records an EKSRoleChanged<br />event, and a StorageClusterOps rolling restart applies the new role. |  | Pattern: `^arn:aws[a-zA-Z0-9-]*:iam::[0-9]\{12\}:role/.+$` <br />Optional: \{\} <br /> |


#### ManagedControlPlane



ManagedControlPlane is a control plane somewhere else, which this cluster's
storage is managed by rather than hosting. The operator installs nothing and
owns nothing here: it resolves the endpoint, probes it, and reports.

The word is about what manages the storage clusters rather than about who
runs the operator. A deployment in this mode registers its clusters with a
control plane it does not host, so the fleet is administered from there.



_Appears in:_
- [ControlPlaneSource](#controlplanesource)

_Example:_

```yaml
endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
credentialsSecretRef: LocalObjectReference
caBundleSecretRef: LocalObjectReference
storageNodeImage: ImageReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `endpoint` _string_ | Endpoint is the management API's base URL. It is validated against the<br />same outbound-URL guard every other outbound endpoint in this group uses,<br />so a loopback or link-local address is rejected. |  | Pattern: `^https?://[a-zA-Z0-9.-]+(:[0-9]\{1,5\})?(/.*)?$` <br />Required: \{\} <br /> |
| `credentialsSecretRef` _[LocalObjectReference](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#localobjectreference-v1-core)_ | CredentialsSecretRef names a Secret in this namespace holding the bearer<br />token the operator authenticates with. It is a reference rather than a<br />field because a token in a spec is a token in every `kubectl get -o yaml`.<br />Absent means the endpoint is reached without one, which is the in-cluster<br />case: a control plane the Helm chart installed answers on a ClusterIP<br />Service in this namespace and does not require a token for the readiness<br />read. Naming a Secret that does not exist stays an error, because naming<br />one is a statement that the control plane needs it. |  | Optional: \{\} <br /> |
| `caBundleSecretRef` _[LocalObjectReference](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#localobjectreference-v1-core)_ | CABundleSecretRef names a Secret holding the CA certificate the endpoint<br />is verified against. Absent means the system trust store. |  | Optional: \{\} <br /> |
| `storageNodeImage` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | StorageNodeImage is the storage-node image a StorageCluster on this<br />Kubernetes cluster defaults to when its own spec.storageNodes.image is<br />unset. A local control plane's own spec.source.local.image doubles as<br />this default (StorageNodeWorkloadReconciler.image), because a<br />self-hosted deployment's control plane and its storage nodes are one<br />release. A managed one is a different Kubernetes cluster's install and<br />says nothing about what this cluster's storage nodes should run, so<br />there is no equivalent to fall back to without this field -- every<br />StorageCluster on a managed deployment must get an image from here or<br />from its own spec. |  | Optional: \{\} <br /> |


#### MigrateSpec



MigrateSpec parameterizes the Migrate action and is ignored by the others.

A migration is not a removal followed by an add: the node keeps its backend
UUID, its partitions, and its logical-volume assignments, and what changes is
the machine the SPDK process runs on. No PersistentVolumeOps is created.



_Appears in:_
- [StorageNodeOpsSpec](#storagenodeopsspec)

_Example:_

```yaml
targetWorkerNode: string
newSsdPcie:
  - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `targetWorkerNode` _string_ | TargetWorkerNode is the Kubernetes worker the node is relocated onto. |  | Required: \{\} <br /> |
| `newSsdPcie` _string array_ | NewSsdPcie lists additional NVMe PCI addresses to bind on the target host,<br />passed through to the control-plane restart as new_ssd_pcie and merged into<br />the node's effective allow list so they survive a later rebuild. Each entry<br />is a PCI address in domain:bus:device.function form, such as 0000:3b:00.0. |  | items:Pattern: `^[0-9a-fA-F]\{4\}:[0-9a-fA-F]\{2\}:[0-9a-fA-F]\{2\}\.[0-9a-fA-F]$` <br />Optional: \{\} <br /> |


#### MigrateVolumeSpec



MigrateVolumeSpec parameterizes the Migrate action.



_Appears in:_
- [PersistentVolumeOpsSpec](#persistentvolumeopsspec)

_Example:_

```yaml
targetNodeRef:
  namespace: string
  name: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `targetNodeRef` _[StorageNodeReference](#storagenodereference)_ | TargetNodeRef locates the StorageNode to move the volume's backing<br />logical volume to. It names the Kubernetes object rather than the backend<br />UUID, so that a migration can be written by hand without looking one up;<br />the controller resolves the UUID from the node's status. The node's<br />cluster must be the volume's, which the webhook checks rather than the<br />type, because that is a fact about two other objects.<br />The marker sits on the reference rather than on its fields, so the pair<br />is immutable together and a target cannot be half-changed into a name in<br />one cluster and a namespace in another. |  | Required: \{\} <br /> |


#### MigrationConnection



MigrationConnection is one NVMe-oF path the migration published on the
target.

The connect parameters travel with the address because the path is connected
on a consuming host rather than here, and what is recorded has to be the
connect that will actually be made: the host attaches every path with the
same controller-loss timeout the CSI driver uses, which is not the hour the
control plane answers with, and a record of the control plane's answer would
describe a connect nobody performs.



_Appears in:_
- [MigrationStatus](#migrationstatus)

_Example:_

```yaml
nqn: string
address: string
port: integer
transport: string
nrIOQueues: integer
reconnectDelaySeconds: integer
ctrlLossTimeoutSeconds: integer
fastIOFailTimeoutSeconds: integer
keepAliveTimeoutSeconds: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nqn` _string_ | NQN is the subsystem the target answers this path for. |  | Optional: \{\} <br /> |
| `address` _string_ | Address and Port are where it answers. |  | Optional: \{\} <br /> |
| `port` _integer_ |  |  | Optional: \{\} <br /> |
| `transport` _string_ | Transport is the fabric, which is TCP. |  | Optional: \{\} <br /> |
| `nrIOQueues` _integer_ |  |  | Optional: \{\} <br /> |
| `reconnectDelaySeconds` _integer_ |  |  | Optional: \{\} <br /> |
| `ctrlLossTimeoutSeconds` _integer_ | CtrlLossTimeoutSeconds and FastIOFailTimeoutSeconds are pointers because<br />zero is a choice ("fail I/O immediately") rather than a missing value. |  | Optional: \{\} <br /> |
| `fastIOFailTimeoutSeconds` _integer_ |  |  | Optional: \{\} <br /> |
| `keepAliveTimeoutSeconds` _integer_ |  |  | Optional: \{\} <br /> |


#### MigrationStatus



MigrationStatus is everything about the migration rather than about the
operation. It is durable working state: a controller that restarts mid-copy
reads it to find the backend migration it started and the Jobs it has to
clean up.



_Appears in:_
- [PersistentVolumeOpsStatus](#persistentvolumeopsstatus)

_Example:_

```yaml
migrationUUID: string
clusterUUID: string
poolUUID: string
volumeUUID: string
subsystemNQN: string
sourceNodeUUID: string
targetNodeUUID: string
continuedAt: Time
memberCount: integer
connections:
  - nqn: string
    address: string
    port: integer
    transport: string
    nrIOQueues: integer
    reconnectDelaySeconds: integer
    ctrlLossTimeoutSeconds: integer
    fastIOFailTimeoutSeconds: integer
    keepAliveTimeoutSeconds: integer
validationJobs:
  - namespace: string
    name: string
    node: string
    succeeded: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `migrationUUID` _string_ | MigrationUUID is the control plane's identifier for the copy. |  | Optional: \{\} <br /> |
| `clusterUUID` _string_ | ClusterUUID, PoolUUID, and VolumeUUID are the three parts of the volume's<br />CSI volume handle, recorded so that later steps address the backend<br />without re-reading the PersistentVolume, and so that a failed operation<br />says which volume it was working on after the volume is gone. |  | Optional: \{\} <br /> |
| `poolUUID` _string_ |  |  | Optional: \{\} <br /> |
| `volumeUUID` _string_ |  |  | Optional: \{\} <br /> |
| `subsystemNQN` _string_ | SubsystemNQN is the volume's NVMe-oF subsystem, which is what the<br />migration is addressed by: the control plane migrates a subsystem rather<br />than one volume inside it. |  | Optional: \{\} <br /> |
| `sourceNodeUUID` _string_ | SourceNodeUUID is where the volume was before the move, recorded so that<br />a failure says what it was and not only what it was going to be. |  | Optional: \{\} <br /> |
| `targetNodeUUID` _string_ | TargetNodeUUID is the backend identifier resolved from<br />spec.migrate.targetNodeRef, recorded so the later steps address the<br />target without resolving the node object again. |  | Optional: \{\} <br /> |
| `continuedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | ContinuedAt is when this operation asked the control plane to start the<br />copy, written before the call rather than after it.<br />The order is what makes the request at-most-once, and that is the point.<br />A repeated continue is the shape that has lost writes here: a read<br />timeout on a call that had in fact committed made the operator retry a<br />transfer, and the retry copied nothing while the source was unfrozen. So<br />a recorded continue is never issued again, and an operation that crashed<br />between this write and the call waits out its step's deadline instead —<br />a rare stall, against a silent data loss. |  | Optional: \{\} <br /> |
| `memberCount` _integer_ | MemberCount is how many volumes the migrated NVMe-oF subsystem holds, as<br />the control plane reports it. More than one member means the sibling<br />volumes move along with the named one, so the count is both the<br />operation's blast radius and the term the copy's deadline scales by. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `connections` _[MigrationConnection](#migrationconnection) array_ | Connections are the paths the migration published on the target.<br />Verifying confirms none of them is left connected. |  | Optional: \{\} <br /> |
| `validationJobs` _[ValidationJob](#validationjob) array_ | ValidationJobs are the Jobs started to check those paths. |  | Optional: \{\} <br /> |


#### MovingVolume



MovingVolume is one volume whose namespace changes NVMe-oF subsystem.



_Appears in:_
- [JoinConsistencyGroupStatus](#joinconsistencygroupstatus)

_Example:_

```yaml
volumeUUID: string
persistentVolumeName: string
sourceNQN: string
targetNSID: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `volumeUUID` _string_ | VolumeUUID is the volume's backend UUID. |  | Required: \{\} <br /> |
| `persistentVolumeName` _string_ | PersistentVolumeName is the volume's PersistentVolume, when it has one. |  | Optional: \{\} <br /> |
| `sourceNQN` _string_ | SourceNQN is the subsystem the namespace leaves. |  | Optional: \{\} <br /> |
| `targetNSID` _integer_ | TargetNSID is the namespace ID the volume takes in the target subsystem. |  | Optional: \{\} <br /> |


#### NFSExport



NFSExport is one pNFS export: a volume, the host serving it, and the address
clients mount.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: NFSExport
metadata:
  name: string
spec:
  volumeRef: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:[^:]+:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  exportPath: '^/var/lib/simplyblock/exports/[A-Za-z0-9._-]+$'
  encrypted: boolean
  sizeBytes: integer
status:
  phase: NFSExportPhase
  phaseDeadline: Time
  mdsPodName: string
  mdsNodeIP: string
  assembledBy: string
  serviceAddress: string
  allowedClients:
    - string
  message: string
  observedGeneration: integer
  conditions:
    - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `NFSExport` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[NFSExportSpec](#nfsexportspec)_ |  |  |  |
| `status` _[NFSExportStatus](#nfsexportstatus)_ |  |  |  |


#### NFSExportPhase

_Underlying type:_ _string_

NFSExportPhase is the lifecycle position of an export.

_Validation:_
- Enum: [Pending Assembling Ready Degraded]

_Appears in:_
- [NFSExportStatus](#nfsexportstatus)

| Field | Description |
| --- | --- |
| `Pending` | Pending is an export with no host bound yet: a wait, not a failure.<br /> |
| `Assembling` | Assembling is the bound host attaching, formatting, mounting, publishing.<br /> |
| `Ready` | Ready is an export a client can mount.<br /> |
| `Degraded` | Degraded is an export the operator will not act further on. Reached by<br />declining to act: a stalled export is recoverable, a double-mounted one<br />is not.<br /> |


#### NFSExportSpec



NFSExportSpec is the desired state. The bound host is deliberately not here:
it is an observed binding the operator owns, so it lives in status where a
user edit cannot race it.



_Appears in:_
- [NFSExport](#nfsexport)

_Example:_

```yaml
volumeRef: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:[^:]+:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
exportPath: '^/var/lib/simplyblock/exports/[A-Za-z0-9._-]+$'
encrypted: boolean
sizeBytes: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `volumeRef` _string_ | VolumeRef is the CSI volume handle of the volume this export serves, in<br />the ordinary \{clusterID\}:\{poolID\}:\{lvolID\} form. It names no Kubernetes<br />object, so it is validated by pattern rather than resolved by a webhook.<br />It is the whole identity of the export. The backing namespace UUID and<br />the NFS fsid are both the volume's own id, so they are read from here<br />rather than stored beside it, where they could disagree with it.<br />Deliberately not a form of its own. A pNFS volume is an lvol with an<br />export in front of it, so its claim keeps the lvol's handle and every<br />other CSI call -- snapshot, clone, expand -- addresses it without having<br />to know an export is there. |  | Pattern: `^[0-9a-f]\{8\}-[0-9a-f]\{4\}-[0-9a-f]\{4\}-[0-9a-f]\{4\}-[0-9a-f]\{12\}:[^:]+:[0-9a-f]\{8\}-[0-9a-f]\{4\}-[0-9a-f]\{4\}-[0-9a-f]\{4\}-[0-9a-f]\{12\}$` <br />Required: \{\} <br /> |
| `exportPath` _string_ | ExportPath is the server-side mount point. It carries the namespace,<br />because a PVC name is unique only within one. |  | Pattern: `^/var/lib/simplyblock/exports/[A-Za-z0-9._-]+$` <br />Required: \{\} <br /> |
| `encrypted` _boolean_ | Encrypted says the control plane stacks a crypto bdev under this volume,<br />which makes an unwritten block read as pseudo-random plaintext rather<br />than as zeros. Assembly needs it: without it an empty encrypted volume<br />is mistaken for an occupied one, never formatted, and never mounts.<br />No omitempty: the field is immutable once set (below), and the CRD<br />enforces that by requiring it stay present once it is. The CSI<br />controller's unstructured Create always writes it explicitly, so an<br />unencrypted export's record already carries `encrypted: false` in<br />etcd; a typed client's own writes have to carry it too; omitempty<br />drops a false value from the JSON entirely, which reads to the CRD as<br />the field being removed and every subsequent write from this type --<br />starting with the reconciler's own finalizer add -- is then refused,<br />permanently, before the export can even begin assembling. |  | Optional: \{\} <br /> |
| `sizeBytes` _integer_ | SizeBytes is the capacity the backing volume was last grown to.<br />It is not a request: the control plane has already resized the volume by<br />the time this is written. It is here so that growing one bumps the<br />record's generation, which is what tells the operator to re-assemble and<br />run xfs_growfs on the host -- the one machine that can, and the one no<br />CSI call ever reaches. The CSI controller writes it on an expansion. |  | Optional: \{\} <br /> |


#### NFSExportStatus



NFSExportStatus is what the export currently is.



_Appears in:_
- [NFSExport](#nfsexport)

_Example:_

```yaml
phase: NFSExportPhase
phaseDeadline: Time
mdsPodName: string
mdsNodeIP: string
assembledBy: string
serviceAddress: string
allowedClients:
  - string
message: string
observedGeneration: integer
conditions:
  - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[NFSExportPhase](#nfsexportphase)_ | Phase is the export's lifecycle position. |  | Enum: [Pending Assembling Ready Degraded] <br />Optional: \{\} <br /> |
| `phaseDeadline` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | PhaseDeadline is when the current phase must be given up on. Persisted<br />because an operator restarted mid-assembly would otherwise grant a fresh<br />deadline on every pass and never time out. |  | Optional: \{\} <br /> |
| `mdsPodName` _string_ | MDSPodName is the metadata server pod serving this export, in the<br />operator's namespace. Empty until the export is bound.<br />One metadata server per export: no second one is a candidate until this<br />field is rewritten. |  | Optional: \{\} <br /> |
| `mdsNodeIP` _string_ | MDSNodeIP is the metadata server pod's IP. Not what a client mounts: it<br />is what the export's Service's EndpointSlice points at, so a client's<br />mount address (ServiceAddress) does not have to change when this does. |  | Optional: \{\} <br /> |
| `assembledBy` _string_ | AssembledBy is the metadata server instance that last assembled this<br />export: the pod's UID and its runner container's ID. A guest that<br />restarted, in a new pod or in the same one, has lost its mounts and<br />exports, so a mismatch with the running instance means the export is<br />assembled again. |  | Optional: \{\} <br /> |
| `serviceAddress` _string_ | ServiceAddress is the ClusterIP of the Service fronting this export,<br />which is the address a client mounts. It outlives any one MDSNodeIP: the<br />operator repoints the Service's EndpointSlice at whichever host is bound<br />rather than changing this value, so a client's mount survives the export<br />moving to a different host (design-pnfs-rwx.md §13.3). |  | Optional: \{\} <br /> |
| `allowedClients` _string array_ | AllowedClients is what goes into the exports(5) entry: the internal<br />address of every node that could run a pod using this volume. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is a human-readable note on the current phase. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the spec generation this status was computed from. |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions report what the phase does not. MDSReady is True while the<br />metadata server answers for this export and its health check passes,<br />and False while clients cannot be served, with the reason and the<br />failure in its message. The phase stays Ready meanwhile, so a fault<br />that clears on its own needs nobody to act. |  | Optional: \{\} <br /> |


#### NamespacedDnsReference



NamespacedDnsReference is a NamespacedReference whose name is at most 63
characters (a DNS label), the bound on a StorageCluster name. controller-gen
takes the bound from the field marker, so it cannot be a clone of NamespacedReference.



_Appears in:_
- [StorageBackupOpsSpec](#storagebackupopsspec)

_Example:_

```yaml
name: string
namespace: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the referenced object's name. |  | MaxLength: 63 <br />MinLength: 1 <br />Required: \{\} <br /> |
| `namespace` _string_ | Namespace is the object's namespace. When it is empty, the namespace of the<br />object that holds the reference. |  | MaxLength: 63 <br />Optional: \{\} <br /> |


#### NamespacedReference



NamespacedReference names a namespaced object. An empty namespace means the
namespace of the object that holds the reference.



_Appears in:_
- [StorageBackupOpsSpec](#storagebackupopsspec)

_Example:_

```yaml
name: string
namespace: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the object's name. |  | MaxLength: 253 <br />MinLength: 1 <br />Required: \{\} <br /> |
| `namespace` _string_ | Namespace is the object's namespace. When it is empty, the namespace of the<br />object that holds the reference. |  | MaxLength: 63 <br />Optional: \{\} <br /> |


#### NetworkAddressPool



NetworkAddressPool is the subnet a network's node addresses are taken from.
The operator gives each node of the namespace the first address of the range
that no other node holds, and keeps it for the life of the node.



_Appears in:_
- [NetworkDefinitionReference](#networkdefinitionreference)

_Example:_

```yaml
subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `subnet` _string_ | Subnet is the network's IPv4 subnet, such as 10.10.10.0/24. Its prefix<br />length is the one each node's address carries. |  | MaxLength: 18 <br />Pattern: `^((25[0-5]\|2[0-4][0-9]\|1[0-9][0-9]\|[1-9]?[0-9])\.)\{3\}(25[0-5]\|2[0-4][0-9]\|1[0-9][0-9]\|[1-9]?[0-9])/(3[0-2]\|[12]?[0-9])$` <br />Required: \{\} <br /> |
| `first` _string_ | First is the lowest address the operator may hand out. Unset, the range<br />starts at the subnet's first host address. It is set together with Last. |  | MaxLength: 15 <br />Pattern: `^((25[0-5]\|2[0-4][0-9]\|1[0-9][0-9]\|[1-9]?[0-9])\.)\{3\}(25[0-5]\|2[0-4][0-9]\|1[0-9][0-9]\|[1-9]?[0-9])$` <br />Optional: \{\} <br /> |
| `last` _string_ | Last is the highest address the operator may hand out. Unset, the range<br />ends at the subnet's last host address. It is set together with First. |  | MaxLength: 15 <br />Pattern: `^((25[0-5]\|2[0-4][0-9]\|1[0-9][0-9]\|[1-9]?[0-9])\.)\{3\}(25[0-5]\|2[0-4][0-9]\|1[0-9][0-9]\|[1-9]?[0-9])$` <br />Optional: \{\} <br /> |


#### NetworkAttachmentSelection



NetworkAttachmentSelection names the Multus NetworkAttachmentDefinitions a
storage node is attached through instead of the host's network. The names
are definitions in the namespace the storage nodes run in.

Management is required. With Data left out, data traffic flows through the
management attachment, as it flows through the management interface of a
host-networked node that names no data interfaces.



_Appears in:_
- [DiscoverSpec](#discoverspec)
- [NodeGroup](#nodegroup)

_Example:_

```yaml
management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `management` _string_ | Management is the definition the storage node's management traffic is<br />attached through. |  | MaxLength: 253 <br />MinLength: 1 <br />Pattern: `^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$` <br />Required: \{\} <br /> |
| `data` _string_ | Data is the definition the storage node's data traffic is attached<br />through. Absent sends data through the management attachment. |  | MaxLength: 253 <br />Pattern: `^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$` <br />Optional: \{\} <br /> |


#### NetworkDefinitionReference



NetworkDefinitionReference names a NetworkAttachmentDefinition in the
namespace of the object that holds the reference.



_Appears in:_
- [StorageNetwork](#storagenetwork)

_Example:_

```yaml
name: string
addressPool:
  subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
  first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
  last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the definition's name. |  | MaxLength: 253 <br />MinLength: 1 <br />Required: \{\} <br /> |
| `addressPool` _[NetworkAddressPool](#networkaddresspool)_ | AddressPool is the range the operator takes each node's address on this<br />network from. Unset, the network takes the address the NIC the definition<br />moves holds on the worker. |  | Optional: \{\} <br /> |


#### NodeGroup



NodeGroup is a set of workers that share one configuration, which is what
makes ten identical machines one entry rather than ten.



_Appears in:_
- [NodeSet](#nodeset)

_Example:_

```yaml
name: string
workers:
  - string
mgmtInterface: string
dataInterfaces:
  - string
networkAttachment:
  management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
  data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
devices:
  nvme:
    - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
  block:
    - '^/dev/[a-zA-Z0-9._:/-]+$'
failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
journalManager:
  count: integer
  percentPerDevice: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name identifies the group within its node set, for a reader and for the<br />events a validation failure emits. |  | MaxLength: 253 <br />Required: \{\} <br /> |
| `workers` _string array_ | Workers are the Kubernetes worker hostnames in this group. |  | MaxItems: 200 <br />MinItems: 1 <br />Required: \{\} <br />items:MaxLength: 253 <br /> |
| `mgmtInterface` _string_ | MgmtInterface is the management network interface the storage nodes bind. |  | MaxLength: 63 <br />Optional: \{\} <br /> |
| `dataInterfaces` _string array_ | DataInterfaces are the data-plane network interfaces. |  | MaxItems: 32 <br />items:MaxLength: 63 <br />Optional: \{\} <br /> |
| `networkAttachment` _[NetworkAttachmentSelection](#networkattachmentselection)_ | NetworkAttachment attaches the storage nodes through Multus<br />NetworkAttachmentDefinitions instead of host networking. A group names<br />this or its interfaces, and every group of a document uses the same<br />networking. |  | Optional: \{\} <br /> |
| `devices` _[DeviceSelection](#deviceselection)_ | Devices selects the storage devices every worker in the group uses. |  | Optional: \{\} <br /> |
| `failureDomain` _string_ | FailureDomain is the label of the fault group every worker in this group<br />belongs to ("rack-b"), which is usually the name of the rack, zone, or<br />power feed they share. Discovery seeds it from topology.kubernetes.io/zone<br />and leaves it unset where the Kubernetes API carries no topology, which<br />holds provisioning with a clear reason rather than guessing. It expands<br />into StorageNode.spec.config.failureDomain, whose shape it shares. |  | MaxLength: 63 <br />Pattern: `^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$` <br />Optional: \{\} <br /> |
| `site` _string_ | Site is the replication site every worker in this group belongs to, one of<br />the cluster's two sites. Discovery seeds it from topology.kubernetes.io/zone,<br />as it does FailureDomain, since a sync cluster's two sites are its two zones.<br />Required when the cluster has enableSyncReplication=true, rejected otherwise.<br />It expands into StorageNode.spec.config.site, whose shape it shares. |  | MaxLength: 63 <br />Pattern: `^[A-Za-z0-9][A-Za-z0-9._-]\{0,62\}$` <br />Optional: \{\} <br /> |
| `spdkSystemMemory` _string_ | SpdkSystemMemory is the memory the control plane starts SPDK with on these<br />nodes.<br />Deprecated: the control plane sizes SPDK's memory itself, and the field is<br />removed in the next release. It still reaches every node of the group. |  | MaxLength: 32 <br />Pattern: `^[0-9]+(G\|GI\|GB\|GiB\|M\|MI\|MB\|MiB\|g\|gi\|gb\|gib\|m\|mi\|mb\|mib)?$` <br />Optional: \{\} <br /> |
| `reservedSystemCPU` _string_ | ReservedSystemCPU is the CPU set held back from SPDK for the system on<br />these nodes, as a core list such as 0,1 or 0-3.<br />It is a group's rather than the cluster's because it names core ids, and a<br />group is what a document calls the workers that share their hardware: 0,1<br />on a sixteen-core worker and 0,1 on a ninety-six-core worker are different<br />fractions of the machine. It expands into<br />StorageNode.spec.config.reservedSystemCPU, whose shape it shares, and a<br />group that states none leaves the cluster's fleet-wide value to decide.<br />On OpenShift it reaches the kubelet through a KubeletConfig for the<br />machine config pool, which is the cluster's, so groups that disagree there<br />are writing over one another's pool configuration. |  | MaxLength: 63 <br />Pattern: `^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$` <br />Optional: \{\} <br /> |
| `journalManager` _[JournalManagerSpec](#journalmanagerspec)_ | JournalManager tunes the journal managers on these nodes. |  | Optional: \{\} <br /> |


#### NodeLatencyMetrics



NodeLatencyMetrics is the fio-measured 4K NVMe-oF write latency of one backend
storage node, which is the denominator of the rebalancer's deviation signal.

It is a node's reading and it lives on the node. The retired StorageNodeSet
collected one entry per node in a fleet-wide list, which made every node's
measurement a write to one object shared by all of them.



_Appears in:_
- [StorageNodeStatus](#storagenodestatus)

_Example:_

```yaml
nodeUUID: string
baselineP50NS: integer
baselineP99NS: integer
baselineMeasuredAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nodeUUID` _string_ | NodeUUID is the backend storage node the reading was taken against. It is<br />carried beside the reading rather than inferred from status.uuid, because a<br />baseline measured against one backend node stops describing the slot once a<br />replacement fills it. |  | Required: \{\} <br /> |
| `baselineP50NS` _integer_ | BaselineP50NS is the p50 write latency, in nanoseconds, of the initial<br />empty-cluster benchmark. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `baselineP99NS` _integer_ | BaselineP99NS is the p99 write latency, in nanoseconds, of the same<br />benchmark. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `baselineMeasuredAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | BaselineMeasuredAt is when the baseline was established. |  | Optional: \{\} <br /> |


#### NodeLoadMetrics



NodeLoadMetrics is one storage node's latency deviation, as the last
evaluation cycle measured it.



_Appears in:_
- [RebalancingMetrics](#rebalancingmetrics)

_Example:_

```yaml
nodeUUID: string
latencyDeviationPct: float
volumeCount: integer
lastUpdated: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nodeUUID` _string_ |  |  |  |
| `latencyDeviationPct` _float_ |  |  |  |
| `volumeCount` _integer_ |  |  |  |
| `lastUpdated` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ |  |  |  |


#### NodeNetworkPhase

_Underlying type:_ _string_

NodeNetworkPhase is where a node's attachment to one network stands.

_Validation:_
- Enum: [Pending Attached Mismatched Unavailable]

_Appears in:_
- [NodeNetworkStatus](#nodenetworkstatus)

| Field | Description |
| --- | --- |
| `Pending` | NodeNetworkPhasePending means the pod has not reported the network; on<br />the pod network, that the Service in front of the pod does not exist yet.<br /> |
| `Attached` | NodeNetworkPhaseAttached means the pod holds the declared address; on the<br />pod network, that the pod runs behind its Service.<br /> |
| `Mismatched` | NodeNetworkPhaseMismatched means the pod holds a different address from<br />the one the node states.<br /> |
| `Unavailable` | NodeNetworkPhaseUnavailable means the interface the pod held is gone; on<br />the pod network, that the Service exists and the pod does not run.<br /> |


#### NodeNetworkStatus



NodeNetworkStatus is what a node's SPDK pod reports for one network.



_Appears in:_
- [StorageNodeStatus](#storagenodestatus)

_Example:_

```yaml
network: string
interface: string
assigned: string
resource: string
address: string
hostReachable: boolean
phase: NodeNetworkPhase
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `network` _string_ | Network is the name of the cluster network. |  |  |
| `interface` _string_ | Interface is the interface's name inside the pod. |  | Optional: \{\} <br /> |
| `assigned` _string_ | Assigned is the node's address on the network, with its prefix length: the<br />one the operator took from the network's address pool, or, for a network<br />with no pool, the one the NIC the definition moves holds on the worker. It<br />is chosen once, before the node is added, and never changes, so the node<br />keeps it across restarts and reboots. It is empty until it is chosen. |  | Optional: \{\} <br /> |
| `resource` _string_ | Resource is the extended resource the SPDK pod requests for the network's<br />device, from the definition's k8s.v1.cni.cncf.io/resourceName annotation:<br />a device plugin (an SR-IOV VF pool) hands the device out only to a pod<br />that requests it. It is recorded with the address, before the node is<br />added, and is empty for a definition whose plugin creates the interface<br />itself or names its device. |  | Optional: \{\} <br /> |
| `address` _string_ | Address is the address the pod reported. |  | Optional: \{\} <br /> |
| `hostReachable` _boolean_ | HostReachable is whether the initiators on the workers can reach the<br />address, which a volume attach needs. It is unset until the reachability<br />gate has run. |  | Optional: \{\} <br /> |
| `phase` _[NodeNetworkPhase](#nodenetworkphase)_ | Phase is where the attachment stands. |  | Enum: [Pending Attached Mismatched Unavailable] <br /> |


#### NodeRemediationStatus



NodeRemediationStatus reports what the Kubernetes side knows about a storage
node's host, for the arbiter to use as positive fencing evidence.



_Appears in:_
- [StorageNodeStatus](#storagenodestatus)

_Example:_

```yaml
outOfService: boolean
nodeNotReady: boolean
storageFencedEpoch: integer
reportedFenced: boolean
reportedHostNQNs:
  - string
observedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `outOfService` _boolean_ | OutOfService is true when the Kubernetes node carries the<br />node.kubernetes.io/out-of-service taint. |  | Optional: \{\} <br /> |
| `nodeNotReady` _boolean_ | NodeNotReady is true when the Kubernetes node's Ready condition is not<br />True (Node Health Check and remediation act on the same signal). |  | Optional: \{\} <br /> |
| `storageFencedEpoch` _integer_ | StorageFencedEpoch is the epoch in the storage-fenced taint the operator<br />set on the node, or zero when the node is not fenced. |  | Optional: \{\} <br /> |
| `reportedFenced` _boolean_ | ReportedFenced is the fencing evidence the control plane last accepted<br />for this node (PUT .../arbitration/remediation): true while the node is<br />out of service. Unset until the first report succeeds; a failed report<br />leaves it unchanged, so the next reconcile retries. |  | Optional: \{\} <br /> |
| `reportedHostNQNs` _string array_ | ReportedHostNQNs are the NVMe host NQNs of the Kubernetes node the<br />control plane last accepted for this storage node: the kernel default the<br />CSI node plugin publishes, and the simplyblock form derived from the node's<br />UID. A host fence revokes all of them on the peer. |  | Optional: \{\} <br /> |
| `observedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | ObservedAt is when the operator last looked at the node. |  | Optional: \{\} <br /> |


#### NodeSet



NodeSet is the organizational grouping of a deployment, usually a rack: the
workers a document adds or grows together. It carries no sizing, because sizing
is uniform across a cluster and is stated once in ClusterTemplate.



_Appears in:_
- [ClusterDeploymentConfigSpec](#clusterdeploymentconfigspec)
- [StorageSiteDraft](#storagesitedraft)

_Example:_

```yaml
name: string
groups:
  - name: string
    workers:
      - string
    mgmtInterface: string
    dataInterfaces:
      - string
    networkAttachment:
      management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
      data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
    devices:
      nvme:
        - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
      block:
        - '^/dev/[a-zA-Z0-9._:/-]+$'
    failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
    site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
    spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
    reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
    journalManager:
      count: integer
      percentPerDevice: integer
cluster:
  vcpuCount: integer
  maxSubsystemCount: integer
  minHugePagesSize: string
  socketsToUse:
    - string
  nodesPerSocket: integer
  stripe:
    dataChunks: integer
    parityChunks: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the node set's name. It is copied to StorageNode.spec.nodeSet, so<br />that a node can be traced back to the part of the document that produced<br />it. |  | MaxLength: 253 <br />Required: \{\} <br /> |
| `groups` _[NodeGroup](#nodegroup) array_ | Groups are the sets of workers sharing one configuration. |  | MaxItems: 64 <br />MinItems: 1 <br />Required: \{\} <br /> |
| `cluster` _[NodeSetClusterOverrides](#nodesetclusteroverrides)_ | Cluster overrides the document's cluster template for the member cluster<br />this node set becomes, for a node set whose hardware differs from the<br />rest. A field left unset takes the template's value. Valid on a document<br />with more than one node set, or one naming a cluster in clusterRef. |  | Optional: \{\} <br /> |


#### NodeSetClusterOverrides



NodeSetClusterOverrides is the sizing a node set's member cluster takes in
place of the document's cluster template. A field left unset takes the
template's value.



_Appears in:_
- [NodeSet](#nodeset)

_Example:_

```yaml
vcpuCount: integer
maxSubsystemCount: integer
minHugePagesSize: string
socketsToUse:
  - string
nodesPerSocket: integer
stripe:
  dataChunks: integer
  parityChunks: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `vcpuCount` _integer_ | VCPUCount is the number of vCPUs allocated to SPDK on each storage node of<br />this member. |  | Minimum: 4 <br />Optional: \{\} <br /> |
| `maxSubsystemCount` _integer_ | MaxSubsystemCount is the maximum number of NVMe-oF subsystems each storage<br />node of this member serves. |  | Maximum: 500 <br />Minimum: 10 <br />Optional: \{\} <br /> |
| `minHugePagesSize` _string_ | MinHugePagesSize is the smallest huge-page allocation each storage node of<br />this member makes: 100G or 1T, where a bare number is gigabytes. |  | MaxLength: 32 <br />Optional: \{\} <br /> |
| `socketsToUse` _string array_ | SocketsToUse are the NUMA sockets that run storage nodes on this member's<br />workers. With NodesPerSocket it decides how many storage nodes each worker<br />runs. |  | MaxItems: 16 <br />items:MaxLength: 16 <br />Optional: \{\} <br /> |
| `nodesPerSocket` _integer_ | NodesPerSocket is how many storage nodes run per NUMA socket on this<br />member's workers. |  | Maximum: 8 <br />Minimum: 1 <br />Optional: \{\} <br /> |
| `stripe` _[StripeSpec](#stripespec)_ | Stripe is this member's erasure-coding layout. |  | Optional: \{\} <br /> |


#### ObjectStore



ObjectStore is the desired existence of one S3 gateway: its Deployment,
its Service, and that Service's serving certificate. Every gateway pod
carries the label storage.simplyblock.io/objectstore=<name>, which is how
S3BucketReconciler finds them without reading this object.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: ObjectStore
metadata:
  name: string
spec:
  image: ImageReference
  imagePullPolicy: PullPolicy
  port: integer
  region: string
  replicas: integer
  nodeSelector:
    string: string
  tolerations:
    - Toleration
  resources: ResourceRequirements
  envFrom:
    - EnvFromSource
  tlsProvider: string
  buckets:
    storageClassName: string
    capacityBytes: integer
status:
  phase: ObjectStorePhase
  readyReplicas: integer
  conditions:
    - Condition
  message: string
  observedGeneration: integer
  phaseDeadline: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `ObjectStore` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[ObjectStoreSpec](#objectstorespec)_ |  |  |  |
| `status` _[ObjectStoreStatus](#objectstorestatus)_ |  |  |  |


#### ObjectStoreBuckets



ObjectStoreBuckets is the backing-volume shape of a bucket created through
the gateway's S3 API.



_Appears in:_
- [ObjectStoreSpec](#objectstorespec)

_Example:_

```yaml
storageClassName: string
capacityBytes: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `storageClassName` _string_ | StorageClassName becomes each S3Bucket's spec.storageClassName. It<br />must select the pnfs fstype, the same requirement S3Bucket states. |  | MinLength: 1 <br />Required: \{\} <br /> |
| `capacityBytes` _integer_ | CapacityBytes becomes each S3Bucket's spec.capacityBytes. |  | Minimum: 1 <br />Required: \{\} <br /> |


#### ObjectStorePhase

_Underlying type:_ _string_

ObjectStorePhase is the lifecycle phase of a gateway's provisioning.

_Validation:_
- Enum: [Pending Provisioning Ready Degraded]

_Appears in:_
- [ObjectStoreStatus](#objectstorestatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Provisioning` |  |
| `Ready` |  |
| `Degraded` |  |


#### ObjectStoreSpec



ObjectStoreSpec is the desired state of one S3 gateway's workload.



_Appears in:_
- [ObjectStore](#objectstore)

_Example:_

```yaml
image: ImageReference
imagePullPolicy: PullPolicy
port: integer
region: string
replicas: integer
nodeSelector:
  string: string
tolerations:
  - Toleration
resources: ResourceRequirements
envFrom:
  - EnvFromSource
tlsProvider: string
buckets:
  storageClassName: string
  capacityBytes: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `image` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Image is the gateway image: embedgw plus the simplyblock POSIX backend.<br />Required: unlike the CSI driver and the operator, this repository and<br />the gateway's are not released together, so there is no sensible<br />default. |  | Required: \{\} <br /> |
| `imagePullPolicy` _[PullPolicy](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#pullpolicy-v1-core)_ | ImagePullPolicy controls when that image is pulled. Defaults to Always:<br />the default tag is a moving one, and IfNotPresent against a tag that<br />moved leaves workers at different versions invisibly. | Always | Enum: [Always Never IfNotPresent] <br />Optional: \{\} <br /> |
| `port` _integer_ | Port is the gateway's listening port, used as both the container port<br />and the Service's port. |  | Maximum: 65535 <br />Minimum: 1 <br />Required: \{\} <br /> |
| `region` _string_ | Region is the AWS region string this gateway's S3 API answers to.<br />Every client must sign its requests for exactly this region; the<br />gateway rejects any other with AuthorizationHeaderMalformed. Also<br />reported by GetBucketLocation. | us-east-1 | Optional: \{\} <br /> |
| `replicas` _integer_ | Replicas is the gateway Deployment's replica count. | 1 | Minimum: 1 <br />Optional: \{\} <br /> |
| `nodeSelector` _object (keys:string, values:string)_ | NodeSelector restricts which workers run gateway pods. Empty means<br />every schedulable worker: ordinary Deployment scheduling, no<br />gateway-specific node-pool concept. |  | Optional: \{\} <br /> |
| `tolerations` _[Toleration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#toleration-v1-core) array_ | Tolerations let gateway pods schedule onto tainted nodes. |  | Optional: \{\} <br /> |
| `resources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ | Resources are the gateway container's requests and limits. Unset<br />enforces no limits. |  | Optional: \{\} <br /> |
| `envFrom` _[EnvFromSource](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#envfromsource-v1-core) array_ | EnvFrom is injected into the gateway container's environment<br />unmodified: the gateway's own credentials and Vault-backed IAM<br />configuration. This operator reads none of it. |  | Optional: \{\} <br /> |
| `tlsProvider` _string_ | TLSProvider selects how the Service's serving certificate is issued.<br />Always issued: an S3 gateway is assumed to always serve over TLS.<br />Changing it deletes the previous issuer's Certificate and Secret and<br />waits in Provisioning for the new issuer's certificate. Running<br />gateway pods keep serving the old certificate until then. | OpenShift | Enum: [OpenShift cert-manager] <br />Optional: \{\} <br /> |
| `buckets` _[ObjectStoreBuckets](#objectstorebuckets)_ | Buckets is what every S3Bucket the gateway creates for an S3<br />CreateBucket request is provisioned with: the request itself carries<br />no size or storage class. |  | Required: \{\} <br /> |


#### ObjectStoreStatus



ObjectStoreStatus is what the gateway's provisioning currently is.



_Appears in:_
- [ObjectStore](#objectstore)

_Example:_

```yaml
phase: ObjectStorePhase
readyReplicas: integer
conditions:
  - Condition
message: string
observedGeneration: integer
phaseDeadline: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[ObjectStorePhase](#objectstorephase)_ | Phase is the operator's own view of the deployment. |  | Enum: [Pending Provisioning Ready Degraded] <br />Optional: \{\} <br /> |
| `readyReplicas` _integer_ | ReadyReplicas mirrors Deployment.Status.ReadyReplicas, so a reader<br />does not have to look at the owned Deployment to answer "how many<br />gateway pods are actually serving." |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions carries why an ObjectStore is Degraded, which a phase<br />alone cannot express. Expected types: DeploymentAvailable,<br />DeploymentProgressing, CertificateReady. |  | Optional: \{\} <br /> |
| `message` _string_ |  |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ |  |  | Optional: \{\} <br /> |
| `phaseDeadline` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | PhaseDeadline is when the current phase gives up waiting and degrades,<br />carried in status rather than only in memory so a restarted operator<br />resumes the same deadline instead of granting a fresh one (§6, a design<br />gap the same field closed for S3BucketStatus: see<br />design-bucket-provisioning.md's own appendix note). |  | Optional: \{\} <br /> |


#### OpenShiftSpec



OpenShiftSpec is what a deployment onto OpenShift states beyond what every
distribution states.

Its presence is the statement. A cluster carrying the block runs on OpenShift
and one without it does not, which is why there is no boolean beside it: a
block naming a machine-config pool on a cluster that also said it was not
OpenShift was expressible before and meant nothing.

A ClusterDeploymentConfig's template embeds this type, and a draft takes any
edit until it is approved, so the update rules are the
StorageNodesSpec's rather than this type's.



_Appears in:_
- [ClusterTemplate](#clustertemplate)
- [StorageNodesSpec](#storagenodesspec)

_Example:_

```yaml
machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `machineConfigPool` _string_ | MachineConfigPool names a machine-config role the storage nodes' own pool<br />inherits from, beyond the worker role it always inherits.<br />It is not the pool the nodes end up in, which the description it carried<br />before said and which cost a reader the reboot they were trying to avoid.<br />Adding a node creates a pool of its own, storage-<cluster>, and moves the<br />node into it; a node belongs to exactly one custom pool, so whatever<br />machine configuration its previous pool carried is lost unless that<br />pool's role is named here for the new one to select as well. The default<br />is the role every pool already selects, which is what makes it a no-op<br />for a fleet whose workers are ordinary workers. | worker | MaxLength: 253 <br />Pattern: `^[a-z0-9]([-a-z0-9]*[a-z0-9])?$` <br />Optional: \{\} <br /> |


#### OperatorOps



OperatorOps is a single operation performed against the operator itself,
which today means a discovery run that writes a ClusterDeploymentConfig. It
runs to a terminal phase and stays afterward as the audit record.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: OperatorOps
metadata:
  name: string
spec:
  action: OperatorOpsAction
  abort: boolean
  discover:
    configName: string
    workers:
      - string
    nodeSelector:
      string: string
    tolerations:
      - Toleration
    enableControlPlaneNodes: boolean
    failureDomainLabel: string
    enableFailureDomains: boolean
    enableLogicalBlockDevices: boolean
    blockDeviceUnit: BlockDeviceUnit
    enablePartitionedDevices: boolean
    enableJournalDevice: boolean
    networkAttachment:
      management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
      data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
    network:
      podNetwork: boolean
      spdkOnHostNetwork: boolean
      data:
        - networkAttachmentRef:
            name: string
            addressPool:
              subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
              first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
              last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
    deviceFilter:
      pcieAllowList:
        - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
      pcieDenyList:
        - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
      pcieModel: string
      blockAllowList:
        - '^/dev/[a-zA-Z0-9._:/-]+$'
      blockDenyList:
        - '^/dev/[a-zA-Z0-9._:/-]+$'
      driveSizeRange: string
    clusterRef: string
    images:
      nodeAgent:
        image: ImageReference
        imagePullPolicy: PullPolicy
      spdk:
        image: ImageReference
        imagePullPolicy: PullPolicy
      spdkProxy:
        image: ImageReference
        imagePullPolicy: PullPolicy
      talosctl:
        image: '^($|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]{64})?)$'
status:
  phase: OperatorOpsPhase
  step: KubeSnapshot
  configRef: string
  workers:
    - string
  environment: KubernetesEnvironment
  message: string
  observedGeneration: integer
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `OperatorOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[OperatorOpsSpec](#operatoropsspec)_ |  |  |  |
| `status` _[OperatorOpsStatus](#operatoropsstatus)_ |  |  |  |


#### OperatorOpsAction

_Underlying type:_ _string_

OperatorOpsAction is the operation an OperatorOps performs.

The field stays with one value in it. Every Ops kind in this group is
dispatched on spec.action, so a kind that left its single action implicit
would be the one kind whose shape has to change the day it gains a second.

_Validation:_
- Enum: [Discover]

_Appears in:_
- [OperatorOpsSpec](#operatoropsspec)

| Field | Description |
| --- | --- |
| `Discover` |  |


#### OperatorOpsPhase

_Underlying type:_ _string_

OperatorOpsPhase is the operation's own progress.

_Validation:_
- Enum: [Pending Running Succeeded Failed Aborted]

_Appears in:_
- [OperatorOpsStatus](#operatoropsstatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Running` |  |
| `Succeeded` |  |
| `Failed` |  |
| `Aborted` |  |


#### OperatorOpsSpec



OperatorOpsSpec is one operation to perform against the operator itself.

It carries no target reference. Every other Ops kind in this group names the
entity it acts on; this one acts on the operator process, which is not a
resource in this API group, and the absent field is the signal.



_Appears in:_
- [OperatorOps](#operatorops)

_Example:_

```yaml
action: OperatorOpsAction
abort: boolean
discover:
  configName: string
  workers:
    - string
  nodeSelector:
    string: string
  tolerations:
    - Toleration
  enableControlPlaneNodes: boolean
  failureDomainLabel: string
  enableFailureDomains: boolean
  enableLogicalBlockDevices: boolean
  blockDeviceUnit: BlockDeviceUnit
  enablePartitionedDevices: boolean
  enableJournalDevice: boolean
  networkAttachment:
    management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
    data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
  network:
    podNetwork: boolean
    spdkOnHostNetwork: boolean
    data:
      - networkAttachmentRef:
          name: string
          addressPool:
            subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
            first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
            last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
  deviceFilter:
    pcieAllowList:
      - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
    pcieDenyList:
      - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
    pcieModel: string
    blockAllowList:
      - '^/dev/[a-zA-Z0-9._:/-]+$'
    blockDenyList:
      - '^/dev/[a-zA-Z0-9._:/-]+$'
    driveSizeRange: string
  clusterRef: string
  images:
    nodeAgent:
      image: ImageReference
      imagePullPolicy: PullPolicy
    spdk:
      image: ImageReference
      imagePullPolicy: PullPolicy
    spdkProxy:
      image: ImageReference
      imagePullPolicy: PullPolicy
    talosctl:
      image: '^($|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]{64})?)$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `action` _[OperatorOpsAction](#operatoropsaction)_ | Action is the operation to perform. |  | Enum: [Discover] <br />Required: \{\} <br /> |
| `abort` _boolean_ | Abort asks a running operation to stop at its next step and unwind.<br />Whether an abort is expressible from the current step is declared by that<br />action's graph rather than checked here. Discovery changes nothing, so an<br />aborted run leaves behind at most the config it had already written.<br />Setting it is final: an unwind withdrawn midway would resume the forward<br />steps against a partly undone operation, so it cannot be withdrawn. |  | Optional: \{\} <br /> |
| `discover` _[DiscoverSpec](#discoverspec)_ | Discover parameterizes action Discover. Immutable: a different discovery<br />is a new run. |  | Optional: \{\} <br /> |


#### OperatorOpsStatus



OperatorOpsStatus is the observed state of one operator operation.



_Appears in:_
- [OperatorOps](#operatorops)

_Example:_

```yaml
phase: OperatorOpsPhase
step: KubeSnapshot
configRef: string
workers:
  - string
environment: KubernetesEnvironment
message: string
observedGeneration: integer
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[OperatorOpsPhase](#operatoropsphase)_ | Phase is the operation's own progress. |  | Enum: [Pending Running Succeeded Failed Aborted] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the running action's state machine. |  | Optional: \{\} <br /> |
| `configRef` _string_ | ConfigRef names the ClusterDeploymentConfig a Discover run wrote. |  | Optional: \{\} <br /> |
| `workers` _string array_ | Workers are the workers this run is inspecting, decided once in<br />Inspecting so that a node joining the cluster mid-run does not change<br />what the run is about. |  | Optional: \{\} <br /> |
| `environment` _[KubernetesEnvironment](#kubernetesenvironment)_ | Environment is the Kubernetes distribution Inspecting concluded, which<br />Writing copies into the draft. It is recorded here as well so that a run<br />that failed later still says what it found. |  | Enum: [Vanilla OpenShift Rancher K3s Talos EKS GKE AKS OKE] <br />Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the operation moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation started. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when it reached a terminal phase. |  | Optional: \{\} <br /> |




#### PersistentVolumeOps



PersistentVolumeOps is a single operation performed against one
PersistentVolume. It is the one Ops kind in this group whose target is a core
Kubernetes type rather than a kind this group defines, so it locks its target
with an annotation rather than a status field, is cluster-scoped because its
target is, cannot be owned by the namespaced operation that created it, and
derives its cluster, pool, and volume from the volume's CSI handle rather
than being told.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: PersistentVolumeOps
metadata:
  name: string
spec:
  persistentVolumeName: string
  action: PersistentVolumeOpsAction
  abort: boolean
  migrate:
    targetNodeRef:
      namespace: string
      name: string
  relocate:
    targetClusterRef: string
  joinConsistencyGroup:
    groupName: string
    suspendTimeoutSeconds: integer
  creatorRef:
    kind: string
    namespace: string
    name: string
    uid: UID
status:
  phase: PersistentVolumeOpsPhase
  step: KubeSnapshot
  migration:
    migrationUUID: string
    clusterUUID: string
    poolUUID: string
    volumeUUID: string
    subsystemNQN: string
    sourceNodeUUID: string
    targetNodeUUID: string
    continuedAt: Time
    memberCount: integer
    connections:
      - nqn: string
        address: string
        port: integer
        transport: string
        nrIOQueues: integer
        reconnectDelaySeconds: integer
        ctrlLossTimeoutSeconds: integer
        fastIOFailTimeoutSeconds: integer
        keepAliveTimeoutSeconds: integer
    validationJobs:
      - namespace: string
        name: string
        node: string
        succeeded: boolean
  relocate:
    sourceClusterUUID: string
    targetClusterUUID: string
    targetPoolUUID: string
    committed: boolean
    volumes:
      - volumeUUID: string
        persistentVolumeName: string
        taskID: string
        proceeded: boolean
        cutOver: boolean
        targetVolumeUUID: string
    pathJobs:
      - namespace: string
        name: string
        node: string
        succeeded: boolean
    nodesMissingPaths:
      - string
  joinConsistencyGroup:
    groupUUID: string
    migrationName: string
    joined: boolean
    moveID: string
    targetNQN: string
    targetIsNew: boolean
    namespacesAt: SubsystemSide
    suspendDeadline: Time
    volumes:
      - volumeUUID: string
        persistentVolumeName: string
        sourceNQN: string
        targetNSID: integer
    hosts:
      - node: string
        persistentVolumes:
          - string
        instanceUID: string
        prepared: boolean
        suspended: boolean
        resumed: boolean
        released: boolean
    rollbackReason: string
    leave:
      groupUUID: string
      splitNQN: string
      split: boolean
      detached: boolean
  deferredSince: Time
  message: string
  observedGeneration: integer
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `PersistentVolumeOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[PersistentVolumeOpsSpec](#persistentvolumeopsspec)_ |  |  |  |
| `status` _[PersistentVolumeOpsStatus](#persistentvolumeopsstatus)_ |  |  |  |


#### PersistentVolumeOpsAction

_Underlying type:_ _string_

PersistentVolumeOpsAction is the operation a PersistentVolumeOps performs.
The kind is named for its target rather than for the action, so that a
second action did not rename it.

_Validation:_
- Enum: [Migrate Relocate JoinConsistencyGroup]

_Appears in:_
- [PersistentVolumeOpsSpec](#persistentvolumeopsspec)

| Field | Description |
| --- | --- |
| `Migrate` | PersistentVolumeOpsActionMigrate moves the volume's backing logical<br />volume to a different storage node.<br /> |
| `Relocate` | PersistentVolumeOpsActionRelocate moves the volume to another member<br />cluster of its supercluster, together with every volume sharing its<br />NVMe-oF subsystem.<br /> |
| `JoinConsistencyGroup` | PersistentVolumeOpsActionJoinConsistencyGroup moves the volume onto its<br />consistency group's node, adds it to the group, and brings it into the<br />group's NVMe-oF subsystem while its consumers keep running.<br /> |


#### PersistentVolumeOpsPhase

_Underlying type:_ _string_

PersistentVolumeOpsPhase is the operation's own progress. Succeeded rather
than the registered kind's Completed, so that every Ops kind in this group
reports the same five phases and an alert on completion matches one value.

_Validation:_
- Enum: [Pending Running Succeeded Failed Aborted]

_Appears in:_
- [PersistentVolumeOpsStatus](#persistentvolumeopsstatus)

| Field | Description |
| --- | --- |
| `Pending` | PersistentVolumeOpsPhasePending is an operation waiting for the volume's<br />lock, or holding nothing yet.<br /> |
| `Running` | PersistentVolumeOpsPhaseRunning is an operation holding the lock and<br />working.<br /> |
| `Succeeded` | PersistentVolumeOpsPhaseSucceeded is a finished operation that did what<br />it said.<br /> |
| `Failed` | PersistentVolumeOpsPhaseFailed is a finished operation that did not.<br /> |
| `Aborted` | PersistentVolumeOpsPhaseAborted is an operation stopped on request, or<br />stopped because its volume went away, whose unwind has finished.<br /> |


#### PersistentVolumeOpsSpec



PersistentVolumeOpsSpec is one operation to perform against one
PersistentVolume.

The action and its parameter block have to agree: Migrate requires
spec.migrate, Relocate requires spec.relocate, and JoinConsistencyGroup
requires spec.joinConsistencyGroup, and no action accepts another's block.



_Appears in:_
- [PersistentVolumeOps](#persistentvolumeops)

_Example:_

```yaml
persistentVolumeName: string
action: PersistentVolumeOpsAction
abort: boolean
migrate:
  targetNodeRef:
    namespace: string
    name: string
relocate:
  targetClusterRef: string
joinConsistencyGroup:
  groupName: string
  suspendTimeoutSeconds: integer
creatorRef:
  kind: string
  namespace: string
  name: string
  uid: UID
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `persistentVolumeName` _string_ | PersistentVolumeName names the PersistentVolume this operation acts on.<br />It is a name rather than a reference because a PersistentVolume is<br />cluster-scoped, and it names the volume rather than the claim because a<br />claim can be deleted while its volume is retained — under a Retain<br />reclaim policy the logical volume still occupies capacity on a node that<br />may be draining, and is still worth moving. |  | Required: \{\} <br /> |
| `action` _[PersistentVolumeOpsAction](#persistentvolumeopsaction)_ | Action is the operation to perform. Immutable: an operation that changed<br />what it was doing halfway through would have a status describing neither. |  | Enum: [Migrate Relocate JoinConsistencyGroup] <br />Required: \{\} <br /> |
| `abort` _boolean_ | Abort asks a running operation to stop at its next step and unwind. It is<br />expressible from Validating and Migrating and not from Verifying, which<br />the action's graph declares rather than this field: once the copy has<br />finished, the volume has moved and there is nothing to undo.<br />Setting it is final: an unwind withdrawn midway would resume the forward<br />steps against a partly undone operation, so it cannot be withdrawn. |  | Optional: \{\} <br /> |
| `migrate` _[MigrateVolumeSpec](#migratevolumespec)_ | Migrate parameterizes action Migrate. |  | Optional: \{\} <br /> |
| `relocate` _[RelocateVolumeSpec](#relocatevolumespec)_ | Relocate parameterizes action Relocate. |  | Optional: \{\} <br /> |
| `joinConsistencyGroup` _[JoinConsistencyGroupSpec](#joinconsistencygroupspec)_ | JoinConsistencyGroup parameterizes action JoinConsistencyGroup. |  | Optional: \{\} <br /> |
| `creatorRef` _[CreatorReference](#creatorreference)_ | CreatorRef names the object that created this one, and that object's<br />finalizer is what aborts and deletes this one when it goes. Absent on an<br />operation written by hand, which has no creator to cascade from.<br />Immutable, because an operation changing whose fan-out it belongs to<br />would change who cascades over it.<br />Left unset at creation, it cannot be set later. |  | Optional: \{\} <br /> |


#### PersistentVolumeOpsStatus



PersistentVolumeOpsStatus is the observed state of one volume operation.



_Appears in:_
- [PersistentVolumeOps](#persistentvolumeops)

_Example:_

```yaml
phase: PersistentVolumeOpsPhase
step: KubeSnapshot
migration:
  migrationUUID: string
  clusterUUID: string
  poolUUID: string
  volumeUUID: string
  subsystemNQN: string
  sourceNodeUUID: string
  targetNodeUUID: string
  continuedAt: Time
  memberCount: integer
  connections:
    - nqn: string
      address: string
      port: integer
      transport: string
      nrIOQueues: integer
      reconnectDelaySeconds: integer
      ctrlLossTimeoutSeconds: integer
      fastIOFailTimeoutSeconds: integer
      keepAliveTimeoutSeconds: integer
  validationJobs:
    - namespace: string
      name: string
      node: string
      succeeded: boolean
relocate:
  sourceClusterUUID: string
  targetClusterUUID: string
  targetPoolUUID: string
  committed: boolean
  volumes:
    - volumeUUID: string
      persistentVolumeName: string
      taskID: string
      proceeded: boolean
      cutOver: boolean
      targetVolumeUUID: string
  pathJobs:
    - namespace: string
      name: string
      node: string
      succeeded: boolean
  nodesMissingPaths:
    - string
joinConsistencyGroup:
  groupUUID: string
  migrationName: string
  joined: boolean
  moveID: string
  targetNQN: string
  targetIsNew: boolean
  namespacesAt: SubsystemSide
  suspendDeadline: Time
  volumes:
    - volumeUUID: string
      persistentVolumeName: string
      sourceNQN: string
      targetNSID: integer
  hosts:
    - node: string
      persistentVolumes:
        - string
      instanceUID: string
      prepared: boolean
      suspended: boolean
      resumed: boolean
      released: boolean
  rollbackReason: string
  leave:
    groupUUID: string
    splitNQN: string
    split: boolean
    detached: boolean
deferredSince: Time
message: string
observedGeneration: integer
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[PersistentVolumeOpsPhase](#persistentvolumeopsphase)_ | Phase is the operation's own progress. |  | Enum: [Pending Running Succeeded Failed Aborted] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the running action's state machine. It is<br />persisted before the side effect that step performs, so a step reported<br />here is a step that started. |  | Optional: \{\} <br /> |
| `migration` _[MigrationStatus](#migrationstatus)_ | Migration is everything about the migration rather than about the<br />operation. |  | Optional: \{\} <br /> |
| `relocate` _[RelocateStatus](#relocatestatus)_ | Relocate is the progress of a Relocate. |  | Optional: \{\} <br /> |
| `joinConsistencyGroup` _[JoinConsistencyGroupStatus](#joinconsistencygroupstatus)_ | JoinConsistencyGroup is the progress of a JoinConsistencyGroup. |  | Optional: \{\} <br /> |
| `deferredSince` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | DeferredSince is when the operation was first held — behind another<br />operation's lock, or behind a control plane that is not accepting<br />migrations yet. It is what the auto-rebalancer reads to decide whether a<br />migration has waited long enough to give up on, and it is in status<br />rather than in memory because the operator may restart and an observer<br />needs to see that the operation is waiting and since when. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the operation moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation began. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when it reached a terminal phase. |  | Optional: \{\} <br /> |




#### PlacementStrategy

_Underlying type:_ _string_

PlacementStrategy is how the operator ranks the members of a supercluster
when it places a new volume.

_Validation:_
- Enum: [MostAvailableCapacity LeastProvisioned LeastVolumes]

_Appears in:_
- [SuperclusterPlacement](#superclusterplacement)

| Field | Description |
| --- | --- |
| `MostAvailableCapacity` | PlacementMostAvailableCapacity places a volume in the member with the most<br />free physical capacity.<br /> |
| `LeastProvisioned` | PlacementLeastProvisioned places a volume in the member with the lowest<br />ratio of provisioned to physical capacity.<br /> |
| `LeastVolumes` | PlacementLeastVolumes places a volume in the member holding the fewest<br />volumes.<br /> |


#### PoolLimits



PoolLimits are the ceilings the pool as a whole is held to. They are the
pool's budget rather than a volume's: a volume's own defaults are in
StoragePoolSpec.VolumeDefaults, and the two use the same units so that a
reader can compare them.



_Appears in:_
- [StoragePoolSpec](#storagepoolspec)

_Example:_

```yaml
capacity: string
maxVolumeSize: string
iops: integer
throughput:
  read: integer
  write: integer
  readWrite: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `capacity` _string_ | Capacity is the total capacity the pool may allocate, written the way an<br />administrator writes one: `10T`, `500G`. Empty is unlimited. |  | Optional: \{\} <br /> |
| `maxVolumeSize` _string_ | MaxVolumeSize is the largest single logical volume the pool will create.<br />Empty is unlimited. |  | Optional: \{\} <br /> |
| `iops` _integer_ | IOPS is the pool-wide ceiling on operations per second, both directions<br />together. Zero is unlimited, which is the control plane's own convention<br />for these values. Not yet settable: the rule on PoolLimits refuses it, and<br />it is immutable so the console shows it locked rather than offering an<br />edit the API server refuses. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `throughput` _[ThroughputLimits](#throughputlimits)_ | Throughput is the pool-wide throughput ceiling. Not yet settable, for the<br />reason IOPS is not, and immutable so the console shows it locked. |  | Optional: \{\} <br /> |


#### PoolLimitsStatus



PoolLimitsStatus is what the control plane reports the pool's ceilings
actually are, which is not necessarily what Limits asked for.



_Appears in:_
- [PoolMemberStatus](#poolmemberstatus)
- [StoragePoolStatus](#storagepoolstatus)

_Example:_

```yaml
host: string
capacity: string
iops: integer
throughput:
  read: integer
  write: integer
  readWrite: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `host` _string_ | Host is the backend host enforcing the pool's QoS. |  | Optional: \{\} <br /> |
| `capacity` _string_ | Capacity is the capacity limit the control plane is enforcing, written<br />as a quantity. Empty is unlimited. |  | Optional: \{\} <br /> |
| `iops` _integer_ | IOPS is the combined ceiling the control plane is enforcing. |  | Optional: \{\} <br /> |
| `throughput` _[ThroughputLimits](#throughputlimits)_ | Throughput is the throughput ceiling the control plane is enforcing. |  | Optional: \{\} <br /> |


#### PoolMemberStatus



PoolMemberStatus is the pool in one member cluster of a supercluster.



_Appears in:_
- [StoragePoolStatus](#storagepoolstatus)

_Example:_

```yaml
cluster: string
uuid: string
phase: StoragePoolPhase
limits:
  host: string
  capacity: string
  iops: integer
  throughput:
    read: integer
    write: integer
    readWrite: integer
message: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `cluster` _string_ | Cluster is the member StorageCluster. |  |  |
| `uuid` _string_ | UUID is the backend pool UUID in that member, empty until it is created. |  | Optional: \{\} <br /> |
| `phase` _[StoragePoolPhase](#storagepoolphase)_ | Phase is this member's pool's phase. |  | Enum: [Pending Ready Deleting] <br />Optional: \{\} <br /> |
| `limits` _[PoolLimitsStatus](#poollimitsstatus)_ | Limits are what the member's control plane enforces for its pool. Its<br />capacity is this member's share of spec.limits.capacity. |  | Optional: \{\} <br /> |
| `message` _string_ | Message says why the phase is what it is. |  | Optional: \{\} <br /> |


#### ProvisioningSlot



StorageClusterStatus is the observed state of one backend cluster.
ProvisioningSlot is one worker's hold on the cluster's node-add concurrency,
held from the moment its add is posted until the node has a backend UUID or
has given up.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

_Example:_

```yaml
worker: string
node: string
takenAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `worker` _string_ | Worker is the Kubernetes node the add was posted for, and it is what the<br />cap counts. |  |  |
| `node` _string_ | Node is the StorageNode object that took the slot. A release removes only<br />the entry naming its own object, which is what keeps a node from freeing<br />somebody else's slot, and a slot whose object is gone is reaped. |  |  |
| `takenAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | TakenAt is when the slot was taken, so a hold that outlives its node's<br />deadlines is visible in the object rather than only in the events. |  | Optional: \{\} <br /> |


#### RebalancingMetrics



RebalancingMetrics is written by the auto-rebalancer each evaluation cycle.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

_Example:_

```yaml
avgDeviationPct: float
maxDeviationPct: float
hottestNodeUUID: string
coolestNodeUUID: string
imbalancePercent: float
lastEvaluatedAt: Time
lastMigrationAt: Time
nodeMetrics:
  - nodeUUID: string
    latencyDeviationPct: float
    volumeCount: integer
    lastUpdated: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `avgDeviationPct` _float_ | AvgDeviationPct is the mean latency deviation across the cluster's nodes. |  |  |
| `maxDeviationPct` _float_ | MaxDeviationPct is the highest per-node latency deviation, which is what<br />ImbalancePercent reports. |  |  |
| `hottestNodeUUID` _string_ |  |  |  |
| `coolestNodeUUID` _string_ |  |  |  |
| `imbalancePercent` _float_ |  |  |  |
| `lastEvaluatedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ |  |  |  |
| `lastMigrationAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ |  |  |  |
| `nodeMetrics` _[NodeLoadMetrics](#nodeloadmetrics) array_ |  |  |  |


#### RelocateStatus



RelocateStatus is the progress of a Relocate.



_Appears in:_
- [PersistentVolumeOpsStatus](#persistentvolumeopsstatus)

_Example:_

```yaml
sourceClusterUUID: string
targetClusterUUID: string
targetPoolUUID: string
committed: boolean
volumes:
  - volumeUUID: string
    persistentVolumeName: string
    taskID: string
    proceeded: boolean
    cutOver: boolean
    targetVolumeUUID: string
pathJobs:
  - namespace: string
    name: string
    node: string
    succeeded: boolean
nodesMissingPaths:
  - string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `sourceClusterUUID` _string_ | SourceClusterUUID is the member the volume started in. |  | Optional: \{\} <br /> |
| `targetClusterUUID` _string_ | TargetClusterUUID is the member the volume is moving to. |  | Optional: \{\} <br /> |
| `targetPoolUUID` _string_ | TargetPoolUUID is the pool in the target member the volumes land in: the<br />target's pool of the same supercluster pool as the source's. |  | Optional: \{\} <br /> |
| `committed` _boolean_ | Committed is set before the first commit is requested. It refuses an<br />abort from then on, because a committed cutover cannot be taken back. |  | Optional: \{\} <br /> |
| `volumes` _[RelocatedVolume](#relocatedvolume) array_ | Volumes are every volume moving together: the named one and those<br />sharing its subsystem. |  | Optional: \{\} <br /> |
| `pathJobs` _[ValidationJob](#validationjob) array_ | PathJobs are the Jobs that connect the target's paths on the nodes<br />consuming the subsystem, one per node. |  | Optional: \{\} <br /> |
| `nodesMissingPaths` _string array_ | NodesMissingPaths are the consuming nodes that did not hold the target's<br />paths when the control plane cut a volume over without waiting for them.<br />Pods on these nodes lose the volume until they are restarted, and the<br />operation fails once the volume's new location is recorded. |  | Optional: \{\} <br /> |


#### RelocateVolumeSpec



RelocateVolumeSpec parameterizes the Relocate action.



_Appears in:_
- [PersistentVolumeOpsSpec](#persistentvolumeopsspec)

_Example:_

```yaml
targetClusterRef: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `targetClusterRef` _string_ | TargetClusterRef names the member StorageCluster to move the volume to,<br />in the namespace of the volume's current member. It must be another<br />member of the same supercluster, and must accept new volumes. |  | MaxLength: 63 <br />MinLength: 1 <br />Required: \{\} <br /> |


#### RelocatedVolume



RelocatedVolume is one volume a Relocate moves, and how far its cutover is.

The control plane cuts the volumes of one subsystem over one at a time, so
each carries its own task and its own release rather than the operation
carrying one for all of them.



_Appears in:_
- [RelocateStatus](#relocatestatus)

_Example:_

```yaml
volumeUUID: string
persistentVolumeName: string
taskID: string
proceeded: boolean
cutOver: boolean
targetVolumeUUID: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `volumeUUID` _string_ | VolumeUUID is the volume's backend UUID in the source member. |  | Required: \{\} <br /> |
| `persistentVolumeName` _string_ | PersistentVolumeName is the PersistentVolume carrying the volume, when one<br />does. It is what the volume's new location is recorded on. |  | Optional: \{\} <br /> |
| `taskID` _string_ | TaskID is the control plane's task carrying the volume's cutover and the<br />deletion of its source, from the commit's answer. |  | Optional: \{\} <br /> |
| `proceeded` _boolean_ | Proceeded is set before the volume's cutover is first released. The<br />release is resent while the cutover waits for it. |  | Optional: \{\} <br /> |
| `cutOver` _boolean_ | CutOver is set once the target serves the volume. |  | Optional: \{\} <br /> |
| `targetVolumeUUID` _string_ | TargetVolumeUUID is the volume's backend UUID in the target member. |  | Optional: \{\} <br /> |


#### RemoteStorageCluster



RemoteStorageCluster is a storage cluster whose control plane runs outside
this Kubernetes cluster, and which the CSI driver provisions volumes on.



_Appears in:_
- [SimplyblockDriverSpec](#simplyblockdriverspec)

_Example:_

```yaml
clusterID: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
endpoint: string
credentialsSecretRef: LocalObjectReference
caBundleSecretRef: LocalObjectReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `clusterID` _string_ | ClusterID is the storage cluster's UUID. |  | Pattern: `^[0-9a-f]\{8\}-[0-9a-f]\{4\}-[0-9a-f]\{4\}-[0-9a-f]\{4\}-[0-9a-f]\{12\}$` <br /> |
| `endpoint` _string_ | Endpoint is the base URL of the management API serving the cluster. An<br />HTTPS endpoint must present a certificate from a publicly trusted CA,<br />unless caBundleSecretRef names the CA that signs it. |  | MaxLength: 2048 <br /> |
| `credentialsSecretRef` _[LocalObjectReference](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#localobjectreference-v1-core)_ | CredentialsSecretRef names a Secret in this namespace that holds the<br />cluster secret under the key cluster_secret. |  |  |
| `caBundleSecretRef` _[LocalObjectReference](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#localobjectreference-v1-core)_ | CABundleSecretRef names a Secret in this namespace that holds the PEM CA<br />bundle signing the endpoint's certificate, under the key ca.crt. When set,<br />the operator and the CSI driver trust only this bundle for the cluster,<br />and the endpoint must be an HTTPS URL. |  | Optional: \{\} <br /> |


#### RemoteStorageClusterState

_Underlying type:_ _string_

RemoteStorageClusterState is the outcome of the last check of a remote cluster.

_Validation:_
- Enum: [Connected Unreachable Unauthorized CredentialsMissing Conflict]

_Appears in:_
- [RemoteStorageClusterStatus](#remotestorageclusterstatus)

| Field | Description |
| --- | --- |
| `Connected` | RemoteStorageClusterConnected is a cluster whose management API accepted<br />the cluster secret.<br /> |
| `Unreachable` | RemoteStorageClusterUnreachable is a cluster whose management API did not<br />answer. Its entry is kept, so a transient outage does not remove it.<br /> |
| `Unauthorized` | RemoteStorageClusterUnauthorized is a cluster whose management API refused<br />the cluster secret. Its entry is kept.<br /> |
| `CredentialsMissing` | RemoteStorageClusterCredentialsMissing is a cluster whose Secret or its<br />cluster_secret key does not exist, or whose CA bundle Secret is missing<br />or holds no certificate under ca.crt. No new entry is written for it, and<br />an entry written before is kept.<br /> |
| `Conflict` | RemoteStorageClusterConflict is a cluster ID a local StorageCluster<br />already manages. The local entry stays.<br /> |


#### RemoteStorageClusterStatus



RemoteStorageClusterStatus is the observed state of one remote cluster.



_Appears in:_
- [SimplyblockDriverStatus](#simplyblockdriverstatus)

_Example:_

```yaml
clusterID: string
state: RemoteStorageClusterState
lastProbeTime: Time
message: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `clusterID` _string_ | ClusterID is the cluster this item reports on. |  |  |
| `state` _[RemoteStorageClusterState](#remotestorageclusterstate)_ | State is the outcome of the last check. |  | Enum: [Connected Unreachable Unauthorized CredentialsMissing Conflict] <br /> |
| `lastProbeTime` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | LastProbeTime is when the management API was last asked. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason for the state, in one sentence. |  | Optional: \{\} <br /> |


#### RemovalStatus



RemovalStatus is the control plane's progress through a node removal it has
accepted, as the operation last read it while waiting in AwaitingRemoval.

Any change in it counts as progress. Each change moves the step's deadline out
by the full budget again, so a removal that keeps moving is waited on for as
long as it moves, and one that stops is failed once a full budget passes with
nothing changing.



_Appears in:_
- [StorageNodeOpsStatus](#storagenodeopsstatus)

_Example:_

```yaml
nodeStatus: string
devices:
  string: string
lastProgressTime: Time
prepareAttempts: integer
lastPrepareTime: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nodeStatus` _string_ | NodeStatus is the node's status as the control plane last reported it,<br />in the control plane's own spelling: pending_removal, migrating_devices,<br />migrating_lvols, in_removal, removed, or removed_failed. |  | Optional: \{\} <br /> |
| `devices` _object (keys:string, values:string)_ | Devices is the control-plane status each of the node's StorageDevices<br />last reported, keyed by the StorageDevice's name. A device moves from<br />online through failed to failed_and_migrated, or to removed, as the<br />removal rebuilds its data onto the peers. |  | Optional: \{\} <br /> |
| `lastProgressTime` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | LastProgressTime is when NodeStatus or any of Devices last changed. |  | Optional: \{\} <br /> |
| `prepareAttempts` _integer_ | PrepareAttempts is how many times the removal's first step was sent<br />again for a node that stayed pending_removal, because the control plane<br />reported the step failed or nothing moved for longer than a shutdown<br />takes. The operation fails once the attempts run out. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `lastPrepareTime` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | LastPrepareTime is when the removal's first step was last sent again. |  | Optional: \{\} <br /> |


#### RemoveSpec



RemoveSpec parameterizes the Remove action and is ignored by the others.



_Appears in:_
- [StorageNodeOpsSpec](#storagenodeopsspec)

_Example:_

```yaml
systemVolumeFilterRegex: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `systemVolumeFilterRegex` _string_ | SystemVolumeFilterRegex matches backend volume names that are system<br />volumes: excluded from the drain's migration and deleted during<br />verification rather than blocking it. | ^sb-fio-baseline-.* | Optional: \{\} <br /> |


#### RestartSpec



RestartSpec parameterizes the Restart action and is ignored by the others.



_Appears in:_
- [ControlPlaneOpsSpec](#controlplaneopsspec)

_Example:_

```yaml
components:
  - string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `components` _string array_ | Components names the workloads to restart. Empty restarts the whole<br />control plane. Naming only components that status.components reports as<br />non-essential skips the drain, because restarting them interrupts nothing. |  | Optional: \{\} <br /> |


#### RestoreOpsSpec



RestoreOpsSpec carries the parameters of the Restore action.



_Appears in:_
- [VolumeGroupSnapshotOpsSpec](#volumegroupsnapshotopsspec)

_Example:_

```yaml
namePrefix: string
storageClassName: string
consistencyGroup: string
enablePartialRestore: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `namePrefix` _string_ | NamePrefix prefixes every restored claim's name:<br /><namePrefix>-<source PVC name>, the source name read from the member<br />snapshot's spec.source.persistentVolumeClaimName. Defaults to the<br />operation's own name. |  | Optional: \{\} <br /> |
| `storageClassName` _string_ | StorageClassName is the class every restored claim requests. When empty,<br />each claim inherits the class of its member snapshot's source claim, and<br />the restore fails for a member whose source claim no longer exists. |  | Optional: \{\} <br /> |
| `consistencyGroup` _string_ | ConsistencyGroup labels every restored claim with<br />storage.simplyblock.io/consistency-group: <value>, so the clones form a<br />new group at provisioning under the mandatory placement rule. Empty<br />leaves the clones as independent, mutually consistent volumes. |  | Optional: \{\} <br /> |
| `enablePartialRestore` _boolean_ | EnablePartialRestore restores the members an incomplete generation still<br />has instead of failing the operation. Off by default: an incomplete<br />generation fails, naming the missing members. |  | Optional: \{\} <br /> |


#### RestoreSpec



RestoreSpec parameterizes the Restore action.

It carries no size, no access mode, and no volume mode, which the registered
BackupRestore took as a whole PersistentVolumeClaim template. All three are
facts about the backup rather than choices: a restored volume is the size of
the copy, and asking for a different one is either a truncation or a lie. The
controller reads the size off status.backup.size and mounts the filesystem
status.source.fsType records.



_Appears in:_
- [StorageBackupOpsSpec](#storagebackupopsspec)

_Example:_

```yaml
claimName: string
targetPool: string
claimLabels:
  string: string
claimAnnotations:
  string: string
volumeMode: PersistentVolumeMode
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `claimName` _string_ | ClaimName is the PersistentVolumeClaim to create, in this operation's<br />namespace. It must not already exist: a restore that adopted an existing<br />claim would replace a running workload's data with the backup's. |  | Required: \{\} <br /> |
| `targetPool` _string_ | TargetPool is the StoragePool to restore into. It is required rather than<br />defaulted: a backup found in the store may have been written by another<br />cluster, so status.source.poolName names a pool this cluster need not<br />have, and which pool a volume lands in is a tenancy and QoS decision<br />nobody should make by omission. |  | Required: \{\} <br /> |
| `claimLabels` _object (keys:string, values:string)_ | ClaimLabels and ClaimAnnotations are applied to the created claim, so that<br />a restored volume can be selected by a policy or an application the same<br />way its original was.<br />Immutable with the rest of the block. The claim is written at the last<br />step, so a value edited while the operation waited for its volume would<br />produce a claim built from inputs the admitted and audited operation never<br />carried, which is the audit record disagreeing with what happened. |  | Optional: \{\} <br /> |
| `claimAnnotations` _object (keys:string, values:string)_ |  |  | Optional: \{\} <br /> |
| `volumeMode` _[PersistentVolumeMode](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#persistentvolumemode-v1-core)_ | VolumeMode is the volume mode of the restored claim and its volume. It<br />defaults to the mode recorded in the backup's status.source, and has to be<br />set for a backup that recorded none, such as one whose source volume was<br />gone when the backup was discovered. A Block source restored as Filesystem<br />is formatted over on first mount. |  | Enum: [Filesystem Block] <br />Optional: \{\} <br /> |


#### RestoredGroupMember



RestoredGroupMember is one volume a group restore produced: the logical volume
the control plane created, the source member it came from, and the claim it is
bound to once Binding produces one.



_Appears in:_
- [StorageBackupOpsStatus](#storagebackupopsstatus)

_Example:_

```yaml
lvolID: string
memberName: string
claimName: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `lvolID` _string_ | LvolID is the restored logical volume's backend id. |  | Required: \{\} <br /> |
| `memberName` _string_ | MemberName is the source member's volume name, which the restored claim's<br />name is formed from (claimName-memberName) and which tells the members apart. |  | Optional: \{\} <br /> |
| `claimName` _string_ | ClaimName is the PersistentVolumeClaim this member was bound to, written by<br />Binding. Empty until the claim is produced. |  | Optional: \{\} <br /> |


#### RestoredMemberStatus



RestoredMemberStatus records one member snapshot and the claim restored
from it.



_Appears in:_
- [VolumeGroupSnapshotOpsStatus](#volumegroupsnapshotopsstatus)

_Example:_

```yaml
volumeSnapshotName: string
persistentVolumeClaimName: string
bound: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `volumeSnapshotName` _string_ | VolumeSnapshotName is the member VolumeSnapshot the claim restores from. |  |  |
| `persistentVolumeClaimName` _string_ | PersistentVolumeClaimName is the restored claim. |  |  |
| `bound` _boolean_ | Bound reports whether the restored claim has bound. |  | Optional: \{\} <br /> |


#### RollingRestartCall



RollingRestartCall records that a step's control-plane call was made for one
node of the batch, and until when that call is trusted to still be in flight.



_Appears in:_
- [RollingRestartStatus](#rollingrestartstatus)

_Example:_

```yaml
node: string
step: StorageClusterOpsStep
leaseUntil: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `node` _string_ | Node is the UUID of the storage node the call was made for. |  | Required: \{\} <br /> |
| `step` _[StorageClusterOpsStep](#storageclusteropsstep)_ | Step is the step the call belongs to. An entry of an earlier step is<br />spent and is replaced by the next call for its node. |  | Enum: [Requesting Awaiting ShuttingDown Starting CheckingPeers ShuttingDownNode RefreshingPod AwaitingPod RestartingNode Rebalancing Switching Completed] <br />Required: \{\} <br /> |
| `leaseUntil` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | LeaseUntil is when the call may be made again, which happens only when<br />the node did not move in the meantime. |  | Required: \{\} <br /> |


#### RollingRestartSelection

_Underlying type:_ _string_

RollingRestartSelection decides which nodes a rolling restart walks.

_Validation:_
- Enum: [All OutOfDate]

_Appears in:_
- [RollingRestartSpec](#rollingrestartspec)

| Field | Description |
| --- | --- |
| `All` | RollingRestartSelectionAll restarts every node not leaving the cluster.<br /> |
| `OutOfDate` | RollingRestartSelectionOutOfDate restarts only the nodes whose running<br />images differ from their desired images.<br /> |


#### RollingRestartSpec



RollingRestartSpec parameterizes the RollingRestart action.



_Appears in:_
- [StorageClusterOpsSpec](#storageclusteropsspec)

_Example:_

```yaml
refreshSNodeAPI: boolean
selection: RollingRestartSelection
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `refreshSNodeAPI` _boolean_ | RefreshSNodeAPI restarts each node's storage-node DaemonSet pod between<br />its shutdown and its restart, so the latest image is running when the<br />node returns. |  | Optional: \{\} <br /> |
| `selection` _[RollingRestartSelection](#rollingrestartselection)_ | Selection decides which nodes the walk restarts. All restarts every node<br />that is not leaving the cluster. OutOfDate restarts only the nodes whose<br />running images differ from their desired images, so a rerun continues<br />where a stopped walk ended. Every restart carries the node's desired<br />images whatever the selection. | All | Enum: [All OutOfDate] <br />Optional: \{\} <br /> |


#### RollingRestartStatus



RollingRestartStatus is the walk's position over the cluster's nodes. Where
the machine has got to within the batch of nodes currently being restarted
is status.step, and neither field is complete without the other.



_Appears in:_
- [StorageClusterOpsStatus](#storageclusteropsstatus)

_Example:_

```yaml
nodes:
  - string
nodeIndex: integer
batchSize: integer
calls:
  - node: string
    step: StorageClusterOpsStep
    leaseUntil: Time
skipped:
  - string
current:
  - string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nodes` _string array_ | Nodes is the ordered list of storage node UUIDs this action covers,<br />written once when the walk starts and not modified afterward, so a node<br />added mid-walk is not restarted and one removed mid-walk is skipped when<br />the walk reaches it. The nodes of one failure domain are listed next to<br />each other. |  | Optional: \{\} <br /> |
| `nodeIndex` _integer_ | NodeIndex is the position in Nodes of the first node of the batch being<br />restarted. Advancing the walk moves it past the batch, and the walk is<br />complete when it reaches len(Nodes).<br />No omitempty: zero is a valid index, and a field that disappears at zero<br />makes "the first node" and "unset" the same wire value. |  | Minimum: 0 <br /> |
| `batchSize` _integer_ | BatchSize is how many nodes, starting at NodeIndex, are being restarted<br />together. It is more than one only when the cluster is in failure-domain<br />mode and its failure domains, less status.maxFaultTolerance of the<br />StorageCluster, are at least as many as a stripe has chunks, where<br />a whole failure domain may be down at once: the batch is then the nodes<br />of one failure domain, which Nodes lists next to each other. Advancing<br />the walk moves NodeIndex past the batch and writes the next one's size<br />in the same write. Zero is an object written before the field existed<br />and reads as one. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `calls` _[RollingRestartCall](#rollingrestartcall) array_ | Calls are the control-plane calls made for the batch's nodes in the<br />current step, each trusted to be in flight until its lease runs out. A<br />batch makes one call per node in a step, so status.step.claim, which<br />holds one claim for the step, cannot say which of them were made. |  | Optional: \{\} <br /> |
| `skipped` _string array_ | Skipped are the nodes of Nodes the walk passed over without restarting<br />them, in walk order: a node the control plane stopped listing, or one<br />whose removal started after the walk was planned. A node leaving the<br />cluster belongs to its removal, and the walk sends it nothing. |  | Optional: \{\} <br /> |
| `current` _string array_ | Current are the nodes an OutOfDate walk passed over because they already<br />ran their desired images when the walk reached them, in walk order. |  | Optional: \{\} <br /> |


#### S3Bucket



S3Bucket is the desired existence of one S3 bucket: its backing volume,
its pNFS export, and the per-node mount deliveries that make its gateway's
pods see it.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: S3Bucket
metadata:
  name: string
spec:
  objectStoreRef: string
  bucketName: '^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$'
  capacityBytes: integer
  storageClassName: string
status:
  phase: S3BucketPhase
  phaseDeadline: Time
  persistentVolumeClaimName: string
  nfsExportName: string
  mountDeliveredNodes:
    - string
  conditions:
    - Condition
  message: string
  observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `S3Bucket` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[S3BucketSpec](#s3bucketspec)_ |  |  |  |
| `status` _[S3BucketStatus](#s3bucketstatus)_ |  |  |  |


#### S3BucketPhase

_Underlying type:_ _string_

S3BucketPhase is the lifecycle phase of a bucket's provisioning.

_Validation:_
- Enum: [Pending Provisioning Ready Degraded Deleting]

_Appears in:_
- [S3BucketStatus](#s3bucketstatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Provisioning` |  |
| `Ready` |  |
| `Degraded` |  |
| `Deleting` |  |


#### S3BucketSpec



S3BucketSpec is the desired state of one S3 bucket's backing volume.



_Appears in:_
- [S3Bucket](#s3bucket)

_Example:_

```yaml
objectStoreRef: string
bucketName: '^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$'
capacityBytes: integer
storageClassName: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `objectStoreRef` _string_ | ObjectStoreRef names the ObjectStore whose gateway Deployment serves<br />this bucket. Immutable: a bucket does not move between gateways. |  | Required: \{\} <br /> |
| `bucketName` _string_ | BucketName is the S3 bucket name as presented to clients, validated<br />against the S3 bucket-naming grammar rather than the Kubernetes<br />object-name grammar, since the two disagree on underscores and case.<br />Immutable. |  | Pattern: `^[a-z0-9][a-z0-9.-]\{1,61\}[a-z0-9]$` <br />Required: \{\} <br /> |
| `capacityBytes` _integer_ | CapacityBytes is the backing volume's requested size. An increase<br />reconciles to a PVC expansion. A decrease is rejected, the same<br />restriction the PVC it wraps already carries. |  | Minimum: 1 <br />Required: \{\} <br /> |
| `storageClassName` _string_ | StorageClassName names the StorageClass the backing PVC is created<br />against. It must select the pnfs fstype, or the bucket never leaves<br />Pending: versitygw's --bucketlinks mapping depends on every gateway<br />pod sharing this volume RWX. Immutable. |  | Required: \{\} <br /> |


#### S3BucketStatus



S3BucketStatus is what the bucket's provisioning currently is.



_Appears in:_
- [S3Bucket](#s3bucket)

_Example:_

```yaml
phase: S3BucketPhase
phaseDeadline: Time
persistentVolumeClaimName: string
nfsExportName: string
mountDeliveredNodes:
  - string
conditions:
  - Condition
message: string
observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[S3BucketPhase](#s3bucketphase)_ | Phase is the bucket's lifecycle position. |  | Enum: [Pending Provisioning Ready Degraded Deleting] <br />Optional: \{\} <br /> |
| `phaseDeadline` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | PhaseDeadline is when the current phase must be given up on. Persisted<br />so an operator restarted mid-Provisioning resumes the same deadline<br />rather than granting a fresh one every time it comes back up. |  | Optional: \{\} <br /> |
| `persistentVolumeClaimName` _string_ | PersistentVolumeClaimName is the PVC this reconciler created for the<br />bucket's backing volume, recorded rather than recomputed so a later<br />change to the naming scheme cannot orphan an existing bucket's volume. |  | Optional: \{\} <br /> |
| `nfsExportName` _string_ | NFSExportName is the NFSExport CR the CSI controller created for the<br />PVC, found by matching its spec.volumeRef against the bound<br />PersistentVolume's CSI volume handle. Empty until the PVC is Bound. |  | Optional: \{\} <br /> |
| `mountDeliveredNodes` _string array_ | MountDeliveredNodes lists the nodes whose CSI node plugin has<br />confirmed this bucket staged and published, mirrored from the<br />ObjectStore's gateway Deployment's pod placement. Observed, not<br />desired. |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions carries why a bucket is Degraded, which a phase alone<br />cannot express. Expected types: VolumeBound, ExportReady,<br />MountDelivered. |  | Optional: \{\} <br /> |
| `message` _string_ |  |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ |  |  | Optional: \{\} <br /> |


#### ServiceClass



ServiceClass is one user-defined I/O service class.



_Appears in:_
- [ServiceClassesSpec](#serviceclassesspec)

_Example:_

```yaml
name: '^[A-Za-z][A-Za-z0-9_.-]*$'
weight: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is how a StoragePool's volumeDefaults.priorityClass selects the<br />class. Default is reserved. |  | MaxLength: 64 <br />MinLength: 1 <br />Pattern: `^[A-Za-z][A-Za-z0-9_.-]*$` <br />Required: \{\} <br /> |
| `weight` _integer_ | Weight is the class's weight relative to Default and the other classes. |  | Maximum: 1000 <br />Minimum: 1 <br />Required: \{\} <br /> |


#### ServiceClassStatus



ServiceClassStatus is one service class as the control plane holds it.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

_Example:_

```yaml
name: string
id: integer
weight: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the class's name. |  |  |
| `id` _integer_ | ID is the control plane's number for the class, which is what its<br />command-line tools show and accept. |  |  |
| `weight` _integer_ | Weight is the class's relative weight. |  |  |


#### ServiceClassesSpec



ServiceClassesSpec configures the cluster's I/O service classes.

Every volume runs in one class. Default is always there, and up to five more
can be defined. The weights of Default and the defined classes are relative
to each other and divide what remains after the share reserved for internal
metadata I/O and the replicationShare.



_Appears in:_
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
defaultWeight: integer
classes:
  - name: '^[A-Za-z][A-Za-z0-9_.-]*$'
    weight: integer
replicationShare: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `defaultWeight` _integer_ | DefaultWeight is the relative weight of the Default class, which every<br />volume without a class runs in. | 100 | Maximum: 1000 <br />Minimum: 1 <br />Optional: \{\} <br /> |
| `classes` _[ServiceClass](#serviceclass) array_ | Classes are the service classes besides Default. A class keeps the<br />number the control plane gave it for as long as it exists, and a class a<br />volume still uses cannot be removed. |  | MaxItems: 5 <br />Optional: \{\} <br /> |
| `replicationShare` _integer_ | ReplicationShare is the percentage of I/O scheduling given to snapshot<br />replication traffic, which runs in a class of its own: the source<br />snapshot while it is read, and the receiving copy while it is written. A<br />share is a weight rather than a cap: replication uses more when nothing<br />else competes. Zero leaves it only the scheduler's minimum. | 10 | Maximum: 74 <br />Minimum: 0 <br />Optional: \{\} <br /> |


#### SidecarImages



SidecarImages overrides the CSI sidecar images this deployment runs. An unset
field takes the version this operator release ships, which is the combination
it was tested against, and the fields exist so that a pin a Helm release made
survives the adoption of that release's deployment.

Every field carries the registry pattern Image carries. The node plugin is
privileged and mounts /dev, /sys, and the kubelet's plugin directory from the
host, so a sidecar beside it runs with the same access.



_Appears in:_
- [SimplyblockDriverSpec](#simplyblockdriverspec)

_Example:_

```yaml
provisioner: ImageReference
attacher: ImageReference
resizer: ImageReference
snapshotter: ImageReference
healthMonitor: ImageReference
nodeDriverRegistrar: ImageReference
csiAddons: ImageReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `provisioner` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Provisioner is csi-provisioner, on the controller plugin. |  | Optional: \{\} <br /> |
| `attacher` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Attacher is csi-attacher, on the controller plugin. |  | Optional: \{\} <br /> |
| `resizer` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Resizer is csi-resizer, on the controller plugin. |  | Optional: \{\} <br /> |
| `snapshotter` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Snapshotter is csi-snapshotter, on the controller plugin. It is this<br />driver's sidecar and not the cluster's snapshot-controller, whose image<br />is not overridable here because that component belongs to the cluster. |  | Optional: \{\} <br /> |
| `healthMonitor` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | HealthMonitor is csi-external-health-monitor-controller, on the<br />controller plugin. |  | Optional: \{\} <br /> |
| `nodeDriverRegistrar` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | NodeDriverRegistrar is node-driver-registrar, on the node plugin. |  | Optional: \{\} <br /> |
| `csiAddons` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | CSIAddons is the kubernetes-csi-addons sidecar, on the controller<br />plugin. It connects to the plugin's socket, probes the csi-addons<br />Identity service for capabilities, and publishes a CSIAddonsNode so the<br />kubernetes-csi-addons controller-manager (design<br />design-csi-addons-replication.md §4.1) can reach the Replication<br />service this driver serves.<br />Unlike the other sidecars above, this one's upstream home is the<br />csi-addons project's own registry (quay.io/csiaddons), not simplyblock's. |  | Optional: \{\} <br /> |


#### SimplyblockDriver



SimplyblockDriver is the deployment of simplyblock's CSI driver: the node
plugin, the controller plugin, their RBAC, and the core CSIDriver registration
they produce. It is named for the brand rather than the interface because
CSIDriver is already a kind in core storage.k8s.io/v1, and the two are not the
same object: the core kind is the cluster's registration record, and this one
is the deployment that produces it.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: SimplyblockDriver
metadata:
  name: string
spec:
  image: ImageReference
  imagePullPolicy: PullPolicy
  driverName: string
  controllerReplicas: integer
  nodeSelector:
    string: string
  tolerations:
    - Toleration
  controllerNodeSelector:
    string: string
  controllerTolerations:
    - Toleration
  controllerResources: ResourceRequirements
  nodeResources: ResourceRequirements
  sidecarImages:
    provisioner: ImageReference
    attacher: ImageReference
    resizer: ImageReference
    snapshotter: ImageReference
    healthMonitor: ImageReference
    nodeDriverRegistrar: ImageReference
    csiAddons: ImageReference
  enableServiceAccountAuth: boolean
  enableVolumeSnapshots: boolean
  enableCSIAddons: boolean
  disableDeviceMapperIndirection: boolean
  enableNVMeTCPModuleInstall: boolean
  maxAttachedVolumesPerWorker: integer
  tls:
    enableTLS: boolean
    enableMutualTLS: boolean
    provider: DriverTLSProvider
  pnfs:
    mds:
      image: ImageReference
      resources: ResourceRequirements
      nodeSelector:
        string: string
      tolerations:
        - Toleration
      standbys: integer
      dataNetwork:
        subnet: string
        rangeStart: string
        rangeEnd: string
      unhealthyDeadline: Duration
  remoteClusters:
    - clusterID: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      endpoint: string
      credentialsSecretRef: LocalObjectReference
      caBundleSecretRef: LocalObjectReference
status:
  phase: SimplyblockDriverPhase
  snapshotSupport: SnapshotSupportOrigin
  origin: SimplyblockDriverOrigin
  version: string
  nodesReady: integer
  nodesTotal: integer
  controllerReady: boolean
  message: string
  observedGeneration: integer
  remoteClusters:
    - clusterID: string
      state: RemoteStorageClusterState
      lastProbeTime: Time
      message: string
  remoteClustersTotal: integer
  remoteClustersConnected: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `SimplyblockDriver` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[SimplyblockDriverSpec](#simplyblockdriverspec)_ |  |  |  |
| `status` _[SimplyblockDriverStatus](#simplyblockdriverstatus)_ |  |  |  |


#### SimplyblockDriverOrigin

_Underlying type:_ _string_

SimplyblockDriverOrigin is where the running deployment came from. Every
cluster upgraded from a chart install reads Adopted, because the chart had
applied the objects before this kind existed.

_Validation:_
- Enum: [Created Adopted]

_Appears in:_
- [SimplyblockDriverStatus](#simplyblockdriverstatus)

| Field | Description |
| --- | --- |
| `Created` | SimplyblockDriverOriginCreated is a deployment whose objects the operator<br />applied from nothing.<br /> |
| `Adopted` | SimplyblockDriverOriginAdopted is a deployment the operator took over in<br />place, taking field ownership from Helm and removing the release's<br />metadata once the handover was verified.<br /> |


#### SimplyblockDriverPhase

_Underlying type:_ _string_

SimplyblockDriverPhase is where the operator has got to with the CSI driver.
Installing covers the applies, and the three values after it are decided by
what the node plugins and the controller plugin report.

_Validation:_
- Enum: [Installing Ready Degraded Unavailable]

_Appears in:_
- [SimplyblockDriverStatus](#simplyblockdriverstatus)

| Field | Description |
| --- | --- |
| `Installing` | SimplyblockDriverPhaseInstalling is a deployment whose objects are not all<br />applied yet.<br /> |
| `Ready` | SimplyblockDriverPhaseReady is every plugin pod serving.<br /> |
| `Degraded` | SimplyblockDriverPhaseDegraded is a node plugin restarting while the<br />controller plugin still provisions, which strands one worker's volumes<br />rather than the namespace's.<br /> |
| `Unavailable` | SimplyblockDriverPhaseUnavailable is a controller plugin that is not<br />running, which is when provisioning stops.<br /> |


#### SimplyblockDriverSpec



SimplyblockDriverSpec is the CSI driver deployment: the node plugin, the
controller plugin, their RBAC, and the CSIDriver registration they produce.



_Appears in:_
- [SimplyblockDriver](#simplyblockdriver)

_Example:_

```yaml
image: ImageReference
imagePullPolicy: PullPolicy
driverName: string
controllerReplicas: integer
nodeSelector:
  string: string
tolerations:
  - Toleration
controllerNodeSelector:
  string: string
controllerTolerations:
  - Toleration
controllerResources: ResourceRequirements
nodeResources: ResourceRequirements
sidecarImages:
  provisioner: ImageReference
  attacher: ImageReference
  resizer: ImageReference
  snapshotter: ImageReference
  healthMonitor: ImageReference
  nodeDriverRegistrar: ImageReference
  csiAddons: ImageReference
enableServiceAccountAuth: boolean
enableVolumeSnapshots: boolean
enableCSIAddons: boolean
disableDeviceMapperIndirection: boolean
enableNVMeTCPModuleInstall: boolean
maxAttachedVolumesPerWorker: integer
tls:
  enableTLS: boolean
  enableMutualTLS: boolean
  provider: DriverTLSProvider
pnfs:
  mds:
    image: ImageReference
    resources: ResourceRequirements
    nodeSelector:
      string: string
    tolerations:
      - Toleration
    standbys: integer
    dataNetwork:
      subnet: string
      rangeStart: string
      rangeEnd: string
    unhealthyDeadline: Duration
remoteClusters:
  - clusterID: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    endpoint: string
    credentialsSecretRef: LocalObjectReference
    caBundleSecretRef: LocalObjectReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `image` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Image is the CSI driver image, used by both plugins. Unset takes the<br />operator's own registry and tag with the CSI driver's repository, so a<br />deployment that states nothing runs the driver belonging to the operator<br />reconciling it, which is the pairing the release was tested as. |  | Optional: \{\} <br /> |
| `imagePullPolicy` _[PullPolicy](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#pullpolicy-v1-core)_ | ImagePullPolicy controls when that image is pulled. It defaults to Always<br />because the default Image is a moving tag: it follows the operator's own,<br />and a development build's tag is rebuilt in place. IfNotPresent against a<br />tag that moved leaves the workers that already pulled it running the old<br />plugin and the workers that had not running the new one, which is version<br />skew inside one deployment and invisible from the object. | Always | Enum: [Always Never IfNotPresent] <br />Optional: \{\} <br /> |
| `driverName` _string_ | DriverName is the CSI driver name a StorageClass provisions with. Every<br />PersistentVolume the driver created records it in spec.csi.driver and<br />every VolumeAttachment records it too, so changing it orphans every volume<br />in the namespace rather than renaming anything. | csi.simplyblock.io | Optional: \{\} <br /> |
| `controllerReplicas` _integer_ | ControllerReplicas is the number of controller-plugin instances. | 1 | Minimum: 1 <br />Optional: \{\} <br /> |
| `nodeSelector` _object (keys:string, values:string)_ | NodeSelector restricts which workers run the node plugin. Empty means<br />every schedulable worker, which is the usual case: a node that cannot<br />attach a volume cannot run a workload that needs one. |  | Optional: \{\} <br /> |
| `tolerations` _[Toleration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#toleration-v1-core) array_ | Tolerations are applied to the node plugin, which usually needs to run<br />where workloads run rather than where the operator does. |  | Optional: \{\} <br /> |
| `controllerNodeSelector` _object (keys:string, values:string)_ | ControllerNodeSelector and ControllerTolerations place the controller<br />plugin. The unprefixed pair above is the node plugin's, because that<br />placement decides which workers can attach a volume, and this pair is<br />ordinary pod placement for the one workload that provisions them. |  | Optional: \{\} <br /> |
| `controllerTolerations` _[Toleration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#toleration-v1-core) array_ |  |  | Optional: \{\} <br /> |
| `controllerResources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ | ControllerResources and NodeResources set requests and limits for the two<br />plugins. Unset enforces no limits. |  | Optional: \{\} <br /> |
| `nodeResources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ |  |  | Optional: \{\} <br /> |
| `sidecarImages` _[SidecarImages](#sidecarimages)_ | SidecarImages overrides the seven CSI sidecars, one field each. Unset<br />takes the version this operator release ships. |  | Optional: \{\} <br /> |
| `enableServiceAccountAuth` _boolean_ | EnableServiceAccountAuth makes both plugins authenticate to the management<br />API with their pod's Kubernetes service-account token instead of the<br />static cluster secret. The control plane has to list those accounts in<br />SB_K8S_ADMIN_SERVICE_ACCOUNTS for it to work, which is why this is a<br />deployment-wide switch rather than a per-plugin one. | false | Optional: \{\} <br /> |
| `enableVolumeSnapshots` _boolean_ | EnableVolumeSnapshots decides whether snapshot support is part of this<br />deployment: the VolumeSnapshotClass for DriverName, and the CRDs and a<br />controller where the cluster serves neither. False applies none of them,<br />and turning it false removes the VolumeSnapshotClass this deployment<br />applied. Existing snapshots are kept: their content carries the driver<br />and the deletion policy itself. | true | Optional: \{\} <br /> |
| `enableCSIAddons` _boolean_ | EnableCSIAddons adds the kubernetes-csi-addons sidecar to the controller<br />plugin, with the Role and bindings it needs. The sidecar publishes a<br />CSIAddonsNode object, so it only works on a cluster that serves the<br />csiaddons.openshift.io CRDs. Without them it restarts in a loop, so leave<br />it false unless those CRDs are installed. | false | Optional: \{\} <br /> |
| `disableDeviceMapperIndirection` _boolean_ | DisableDeviceMapperIndirection stages new volumes directly on their NVMe<br />device instead of behind a device-mapper linear device. Without that<br />layer a volume cannot move to another NVMe subsystem while a pod uses<br />it, so it cannot join a consistency group live. The layer costs a little<br />CPU per I/O. A change applies to volumes staged after it; a volume keeps<br />the layout it was staged with until its pods stop and it is staged again. |  | Optional: \{\} <br /> |
| `enableNVMeTCPModuleInstall` _boolean_ | EnableNVMeTCPModuleInstall loads the nvme-tcp kernel module on every<br />worker that runs the node plugin, before the plugin starts. A privileged<br />init container mounts the host's root and reads its /etc/os-release. On an<br />Ubuntu host it loads nvme-tcp, installs linux-modules-extra for the<br />running kernel with apt when the module is missing, and adds nvme-tcp to<br />/etc/modules-load.d so it loads again after a reboot. Any other host is<br />left unchanged with a warning in the init container's log. An Ubuntu<br />worker needs its apt mirror when the package is missing, which is again<br />the case after a kernel upgrade, and an install that fails holds the node<br />plugin in Init and stalls a rolling update of the DaemonSet. Turning it<br />off leaves /etc/modules-load.d/nvme-tcp.conf on the hosts. Changing it<br />restarts every node plugin. | false | Optional: \{\} <br /> |
| `maxAttachedVolumesPerWorker` _integer_ | MaxAttachedVolumesPerWorker is how many simplyblock volumes one Kubernetes<br />worker may have attached at a time. The node plugin reports it to the<br />scheduler, which places no pod on a worker whose attached volumes would go<br />past it, so such a pod goes to a worker with room or stays Pending rather<br />than waiting on an attach the worker cannot take. It counts what a worker<br />consumes, from any storage node, and is unrelated to how many volumes one<br />storage node serves, which is StorageCluster spec.maxSubsystemCount. 0 is<br />no limit. Changing it restarts every node plugin, and a worker already<br />past a lowered limit keeps its volumes and takes no new ones. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `tls` _[DriverTLS](#drivertls)_ | TLS configures whether both plugins reach the control plane over TLS.<br />Unset is plaintext, the shape every deployment ran before this field<br />existed. Adopting a deployment that already runs TLS requires this to<br />agree with what its plugins are configured for, because it is not read<br />off the running objects. |  | Optional: \{\} <br /> |
| `pnfs` _[DriverPNFS](#driverpnfs)_ | PNFS configures pNFS support on the node plugin. |  | Optional: \{\} <br /> |
| `remoteClusters` _[RemoteStorageCluster](#remotestoragecluster) array_ | RemoteClusters are storage clusters served by a management API outside<br />this Kubernetes cluster. The operator writes one entry per item into the<br />Secret the CSI driver reads its clusters from. |  | MaxItems: 64 <br />Optional: \{\} <br /> |


#### SimplyblockDriverStatus



SimplyblockDriverStatus is the observed state of the CSI driver deployment.



_Appears in:_
- [SimplyblockDriver](#simplyblockdriver)

_Example:_

```yaml
phase: SimplyblockDriverPhase
snapshotSupport: SnapshotSupportOrigin
origin: SimplyblockDriverOrigin
version: string
nodesReady: integer
nodesTotal: integer
controllerReady: boolean
message: string
observedGeneration: integer
remoteClusters:
  - clusterID: string
    state: RemoteStorageClusterState
    lastProbeTime: Time
    message: string
remoteClustersTotal: integer
remoteClustersConnected: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[SimplyblockDriverPhase](#simplyblockdriverphase)_ | Phase is the operator's own view of the deployment. |  | Enum: [Installing Ready Degraded Unavailable] <br />Optional: \{\} <br /> |
| `snapshotSupport` _[SnapshotSupportOrigin](#snapshotsupportorigin)_ | SnapshotSupport is whether the cluster already had snapshot support or the<br />operator installed it, which is what says whether other drivers depend on<br />what this one applied. Empty while volume snapshots are turned off. |  | Enum: [Detected Installed Missing] <br />Optional: \{\} <br /> |
| `origin` _[SimplyblockDriverOrigin](#simplyblockdriverorigin)_ | Origin is whether the first reconcile created this deployment's objects<br />or met ones it did not create. It is decided once and never revised,<br />because what it records is where the running deployment came from rather<br />than what the controller did most recently. |  | Enum: [Created Adopted] <br />Optional: \{\} <br /> |
| `version` _string_ | Version is the version the deployed driver reports, published so that a<br />skew against ControlPlane.status.version is visible on one screen. |  | Optional: \{\} <br /> |
| `nodesReady` _integer_ | NodesReady is how many workers run a ready node plugin, and NodesTotal how<br />many are expected to. Neither takes omitempty: zero ready plugins is the<br />condition worth seeing. |  | Minimum: 0 <br /> |
| `nodesTotal` _integer_ |  |  | Minimum: 0 <br /> |
| `controllerReady` _boolean_ | ControllerReady is whether the controller plugin is serving. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the deployment moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `remoteClusters` _[RemoteStorageClusterStatus](#remotestorageclusterstatus) array_ | RemoteClusters reports each remote cluster the CSI secret carries an<br />entry for on behalf of spec.remoteClusters. It is also the record of<br />which entries this driver wrote, so an item removed from the spec has its<br />entry removed. |  | Optional: \{\} <br /> |
| `remoteClustersTotal` _integer_ | RemoteClustersTotal is the number of listed remote clusters, and<br />RemoteClustersConnected how many of them are Connected. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `remoteClustersConnected` _integer_ |  |  | Minimum: 0 <br />Optional: \{\} <br /> |


#### SnapshotSupportOrigin

_Underlying type:_ _string_

SnapshotSupportOrigin is where the cluster's snapshot support came from, or
that it has none.

_Validation:_
- Enum: [Detected Installed Missing]

_Appears in:_
- [SimplyblockDriverStatus](#simplyblockdriverstatus)

| Field | Description |
| --- | --- |
| `Detected` | SnapshotSupportOriginDetected is a cluster that already served<br />snapshot.storage.k8s.io/v1, so the operator applied no CRDs and no<br />controller.<br /> |
| `Installed` | SnapshotSupportOriginInstalled is a cluster where the operator applied<br />them. They are cluster-scoped and shared, so they carry no controller<br />reference and outlive this object.<br /> |
| `Missing` | SnapshotSupportOriginMissing is a cluster that serves no snapshot API, so<br />VolumeSnapshots cannot work until the CRDs and a snapshot-controller exist.<br /> |


#### StorageBackup



StorageBackup is one point-in-time copy of one volume that exists in a
cluster's store.

Objects are created by the operator from what the store holds and are never
written by a user: creating one by hand would claim a backup exists that the
store does not hold, and deleting one would hide a backup that is still there
and still restorable. Deleting the object never deletes the copy.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageBackup
metadata:
  name: string
spec:
  clusterRef: string
  source:
    claimName: string
status:
  phase: StorageBackupPhase
  apiStatus: string
  clusterID: string
  backup:
    backupID: string
    s3ID: integer
    size: integer
    previousBackupID: string
    startedAt: Time
    completedAt: Time
  source:
    claimName: string
    claimNamespace: string
    persistentVolumeName: string
    poolName: string
    poolUUID: string
    lvolID: string
    lvolName: string
    fsType: string
    volumeMode: PersistentVolumeMode
    snapshotID: string
    snapshotName: string
    nodeID: string
    clusterUUID: string
    group:
      groupBackupID: string
      consistencyGroupName: string
      generation: integer
      memberCount: integer
  activeOpsRef: string
  message: string
  observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageBackup` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  | Optional: \{\} <br /> |
| `spec` _[StorageBackupSpec](#storagebackupspec)_ | spec identifies the backup this object reports on |  | Required: \{\} <br /> |
| `status` _[StorageBackupStatus](#storagebackupstatus)_ | status defines the observed state of StorageBackup |  | Optional: \{\} <br /> |


#### StorageBackupOps



StorageBackupOps is a single operation performed against one StorageBackup. It
runs to a terminal phase and stays afterward as the audit record of what was
restored, into which pool, and how it ended.

The claim a restore produces is not owned by the operation and outlives it:
nobody restores a backup in order to keep a StorageBackupOps, so deleting the
audit record must not delete the recovered volume.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageBackupOps
metadata:
  name: string
spec:
  clusterRef:
    name: string
    namespace: string
  backupRef:
    name: string
    namespace: string
  groupBackupID: string
  groupBackupRef:
    name: string
    namespace: string
  action: StorageBackupOpsAction
  abort: boolean
  restore:
    claimName: string
    targetPool: string
    claimLabels:
      string: string
    claimAnnotations:
      string: string
    volumeMode: PersistentVolumeMode
status:
  phase: StorageBackupOpsPhase
  step: KubeSnapshot
  clusterID: string
  backupID: string
  restoredLvolID: string
  restoredGroupID: string
  restoredGroupMembers:
    - lvolID: string
      memberName: string
      claimName: string
  poolUUID: string
  persistentVolumeName: string
  claimName: string
  message: string
  observedGeneration: integer
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageBackupOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  | Optional: \{\} <br /> |
| `spec` _[StorageBackupOpsSpec](#storagebackupopsspec)_ | spec defines the operation to perform |  | Required: \{\} <br /> |
| `status` _[StorageBackupOpsStatus](#storagebackupopsstatus)_ | status defines the observed state of StorageBackupOps |  | Optional: \{\} <br /> |


#### StorageBackupOpsAction

_Underlying type:_ _string_

StorageBackupOpsAction is the operation a StorageBackupOps performs. Restore
acts on a StorageBackup, which is every backup in the cluster's store.

_Validation:_
- Enum: [Restore]

_Appears in:_
- [StorageBackupOpsSpec](#storagebackupopsspec)

| Field | Description |
| --- | --- |
| `Restore` |  |


#### StorageBackupOpsPhase

_Underlying type:_ _string_

StorageBackupOpsPhase is the operation's own progress. It is the same small
set every Ops kind in the group carries: Pending before the operation holds
its target's lock, Running while it works, and three terminal values.

_Validation:_
- Enum: [Pending Running Succeeded Failed Aborted]

_Appears in:_
- [StorageBackupOpsStatus](#storagebackupopsstatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Running` |  |
| `Succeeded` |  |
| `Failed` |  |
| `Aborted` |  |


#### StorageBackupOpsSpec



StorageBackupOpsSpec is one operation to perform against a backup.



_Appears in:_
- [StorageBackupOps](#storagebackupops)

_Example:_

```yaml
clusterRef:
  name: string
  namespace: string
backupRef:
  name: string
  namespace: string
groupBackupID: string
groupBackupRef:
  name: string
  namespace: string
action: StorageBackupOpsAction
abort: boolean
restore:
  claimName: string
  targetPool: string
  claimLabels:
    string: string
  claimAnnotations:
    string: string
  volumeMode: PersistentVolumeMode
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `clusterRef` _[NamespacedDnsReference](#namespaceddnsreference)_ | ClusterRef names the StorageCluster the operation runs against. Its<br />namespace defaults to this operation's. The cluster's StoragePool, which<br />spec.restore.targetPool names, is read from the cluster's namespace.<br />A cluster in another namespace needs the requesting user to be allowed to<br />read it there. |  | Required: \{\} <br /> |
| `backupRef` _[NamespacedReference](#namespacedreference)_ | BackupRef names the single StorageBackup this operation acts on. Its<br />namespace defaults to this operation's. A backup in another namespace needs<br />the requesting user to be allowed to read it there. Set exactly one of this<br />and GroupBackupID: an operation acts on one backup or on a whole group<br />backup. |  | Optional: \{\} <br /> |
| `groupBackupID` _string_ | GroupBackupID restores a whole consistency-group backup instead of the<br />single backup named by BackupRef, producing one PersistentVolumeClaim per<br />member labeled into one restored consistency group. Its value is the<br />control-plane group backup id carried by the storage.simplyblock.io/group-backup-id<br />label on the member StorageBackups, which are resolved beside the cluster,<br />so a requester in another namespace needs to be allowed to list<br />StorageBackups there. It is the path for a group backup no request object<br />stands for: one a StorageBackupPolicy scheduled, or one imported. Set<br />exactly one of this, GroupBackupRef, and BackupRef. |  | MaxLength: 253 <br />Optional: \{\} <br /> |
| `groupBackupRef` _[NamespacedReference](#namespacedreference)_ | GroupBackupRef restores the whole group backup a StorageGroupBackup<br />produced. Its namespace defaults to this operation's, and a<br />StorageGroupBackup in another namespace needs the requesting user to be<br />allowed to read it there, the same rule as BackupRef. The member copies are<br />recorded beside the StorageGroupBackup, so restoring a group taken in an<br />application's namespace needs no access to any other namespace's backups.<br />Set exactly one of this, GroupBackupID, and BackupRef. |  | Optional: \{\} <br /> |
| `action` _[StorageBackupOpsAction](#storagebackupopsaction)_ | Action is the operation to perform. |  | Enum: [Restore] <br />Required: \{\} <br /> |
| `abort` _boolean_ | Abort asks a running operation to stop at its next step and unwind. It is<br />the one field of this spec that may be edited after the object is created,<br />because it is the one thing about an operation that can legitimately be<br />decided after it started.<br />A restore cannot be aborted once it has created a logical volume, and the<br />action's graph declares that rather than this field: an abort arriving<br />later is reported as an illegal transition while the operation runs on,<br />rather than leaving the work half undone.<br />Setting it is final: an unwind withdrawn midway would resume the forward<br />steps against a partly undone operation, so it cannot be withdrawn. |  | Optional: \{\} <br /> |
| `restore` _[RestoreSpec](#restorespec)_ | Restore parameterizes action Restore. |  | Optional: \{\} <br /> |


#### StorageBackupOpsStatus



StorageBackupOpsStatus is the observed state of one backup operation.



_Appears in:_
- [StorageBackupOps](#storagebackupops)

_Example:_

```yaml
phase: StorageBackupOpsPhase
step: KubeSnapshot
clusterID: string
backupID: string
restoredLvolID: string
restoredGroupID: string
restoredGroupMembers:
  - lvolID: string
    memberName: string
    claimName: string
poolUUID: string
persistentVolumeName: string
claimName: string
message: string
observedGeneration: integer
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageBackupOpsPhase](#storagebackupopsphase)_ | Phase is the operation's own progress. |  | Enum: [Pending Running Succeeded Failed Aborted] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the running action's state machine. It is<br />persisted before the side effect that step performs, so a step reported<br />here is a step that started. |  | Optional: \{\} <br /> |
| `clusterID` _string_ | ClusterID is the backend cluster the operation ran against. |  | Optional: \{\} <br /> |
| `backupID` _string_ | BackupID is the copy the restore read from, recorded so the operation says<br />what it restored after the object list has moved on. |  | Optional: \{\} <br /> |
| `restoredLvolID` _string_ | RestoredLvolID is the logical volume the control plane created. It is<br />written before the claim, so a restarted Binding step knows what it is<br />binding. For a group restore it holds the first member's volume; the full<br />set is tracked per member as the group drive binds them. |  | Optional: \{\} <br /> |
| `restoredGroupID` _string_ | RestoredGroupID is the consistency group a group restore formed, written<br />once the control-plane group restore returns, so the operation says which<br />group it produced. Empty for a single-backup restore. |  | Optional: \{\} <br /> |
| `restoredGroupMembers` _[RestoredGroupMember](#restoredgroupmember) array_ | RestoredGroupMembers is one entry per restored member volume of a group<br />restore, written when the control plane accepts the restore and carrying the<br />claim each is bound to as Binding produces them. It is how a restarted<br />AwaitingVolumes or Binding step knows which volumes to wait on and which<br />claims to produce. Empty for a single-backup restore. |  | Optional: \{\} <br /> |
| `poolUUID` _string_ | PoolUUID is the backend identifier of spec.restore.targetPool, resolved<br />once at Validating. |  | Optional: \{\} <br /> |
| `persistentVolumeName` _string_ | PersistentVolumeName is the PV the operation wrote for the restored<br />volume. |  | Optional: \{\} <br /> |
| `claimName` _string_ | ClaimName is the PersistentVolumeClaim a Restore produced. It is written<br />before the claim is created rather than after, because the claim carries<br />no owner reference back: a restarted Binding step recognizes its own work<br />by this name together with the storage.simplyblock.io/restored-by label on<br />the claim, and refuses a claim of the right name that carries neither. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the operation moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from. On this kind it advances at most twice, and the second advance is<br />precisely the signal that spec.abort has been observed. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation acquired its target's lock. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when it reached a terminal phase. |  | Optional: \{\} <br /> |




#### StorageBackupPhase

_Underlying type:_ _string_

StorageBackupPhase is where the operator has got to with this backup.
Available is the terminal success rather than Succeeded, because a backup is
not an operation: what matters afterward is that the copy can be restored, not
that the copying finished.

_Validation:_
- Enum: [Pending Creating Available Failed]

_Appears in:_
- [GroupBackupMember](#groupbackupmember)
- [StorageBackupStatus](#storagebackupstatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Creating` |  |
| `Available` |  |
| `Failed` |  |


#### StorageBackupPolicy



StorageBackupPolicy schedules and retains the backups of the claims it
selects. It is the only thing that decides a backup is taken; the copies
themselves are the control plane's, are pruned by its retention, and reach
Kubernetes as StorageBackup objects the operator discovers.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageBackupPolicy
metadata:
  name: string
spec:
  clusterRef: string
  claimSelector: LabelSelector
  consistencyGroupName: string
  schedule: '^(\d+[mhdw],\d+)( +\d+[mhdw],\d+)*$'
  maxVersions: integer
  maxAge: '^[1-9]\d*[mhdw]$'
status:
  phase: StorageBackupPolicyPhase
  clusterID: string
  policyID: string
  members:
    - cluster: string
      clusterID: string
      policyID: string
  attachedClaims:
    - name: string
      persistentVolumeName: string
      lvolID: string
      clusterID: string
      attachedAt: Time
  lastBackupAt: Time
  message: string
  observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageBackupPolicy` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  | Optional: \{\} <br /> |
| `spec` _[StorageBackupPolicySpec](#storagebackuppolicyspec)_ | spec defines the desired state of StorageBackupPolicy |  | Required: \{\} <br /> |
| `status` _[StorageBackupPolicyStatus](#storagebackuppolicystatus)_ | status defines the observed state of StorageBackupPolicy |  | Optional: \{\} <br /> |


#### StorageBackupPolicyPhase

_Underlying type:_ _string_

StorageBackupPolicyPhase is where the operator has got to with this policy.

_Validation:_
- Enum: [Pending Active Failed]

_Appears in:_
- [StorageBackupPolicyStatus](#storagebackuppolicystatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Active` |  |
| `Failed` |  |


#### StorageBackupPolicySpec



StorageBackupPolicySpec schedules and retains the backups of the claims it
selects, or of one consistency group it names. The operator reconciles it into
the control plane and reports what the control plane did; it does not run the
schedule itself, because a backup schedule that stopped when the operator was
down would be one nobody could rely on.



_Appears in:_
- [StorageBackupPolicy](#storagebackuppolicy)

_Example:_

```yaml
clusterRef: string
claimSelector: LabelSelector
consistencyGroupName: string
schedule: '^(\d+[mhdw],\d+)( +\d+[mhdw],\d+)*$'
maxVersions: integer
maxAge: '^[1-9]\d*[mhdw]$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `clusterRef` _string_ | ClusterRef names the StorageCluster whose backup target this policy writes<br />to.<br />Bounded at what a StorageCluster name may be, since a longer value names<br />nothing that can exist. |  | MaxLength: 63 <br />Required: \{\} <br /> |
| `claimSelector` _[LabelSelector](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#labelselector-v1-meta)_ | ClaimSelector selects the PersistentVolumeClaims this policy backs up. An<br />absent selector selects nothing, which is deliberate: the cost of backing<br />up too much is silent and recurring, and the cost of backing up too little<br />is an error somebody sees. The controller reports an inert policy with a<br />SelectorEmpty event rather than refusing it. |  | Optional: \{\} <br /> |
| `consistencyGroupName` _string_ | ConsistencyGroupName names the consistency group this policy backs up as<br />one unit, resolved in ClusterRef's cluster. When set, the policy takes one<br />crash-consistent generation of the group per scheduled interval and backs<br />up every member together, rather than backing up selected claims<br />independently. The group is named rather than selected by label because the<br />membership label's key is constant and only its value, the group name,<br />varies. Set at most one of this and ClaimSelector. |  | MaxLength: 63 <br />Optional: \{\} <br /> |
| `schedule` _string_ | Schedule is the tiered schedule the control plane runs the policy on, as a<br />space-separated list of interval,keep_count pairs ("15m,4 60m,11 24h,7").<br />Intervals must be strictly increasing, and the supported units are m, h,<br />d, and w.<br />Immutable, and that is a property of the control plane rather than a<br />choice. The control plane offers no call that applies a changed schedule:<br />it creates, deletes, attaches, and detaches a policy and nothing else. A<br />mutable field the operator cannot reconcile would leave the declaration<br />and the backups actually being taken permanently disagreeing, with the<br />object still reporting Active, so the schedule is fixed at creation until<br />that call exists. Changing one means replacing the policy.<br />Left unset at creation, it cannot be set later. |  | Pattern: `^(\d+[mhdw],\d+)( +\d+[mhdw],\d+)*$` <br />Optional: \{\} <br /> |
| `maxVersions` _integer_ | MaxVersions is how many backups of one claim to keep. Zero means no limit<br />by count. Immutable, for the reason Schedule is.<br />Left unset at creation, it cannot be set later. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `maxAge` _string_ | MaxAge is how long to keep a backup ("30d," "720h"). Empty means no limit<br />by age. Retention is enforced by the control plane, not here. Immutable,<br />for the reason Schedule is.<br />Left unset at creation, it cannot be set later. |  | Pattern: `^[1-9]\d*[mhdw]$` <br />Optional: \{\} <br /> |


#### StorageBackupPolicyStatus



StorageBackupPolicyStatus is the observed state of the policy.



_Appears in:_
- [StorageBackupPolicy](#storagebackuppolicy)

_Example:_

```yaml
phase: StorageBackupPolicyPhase
clusterID: string
policyID: string
members:
  - cluster: string
    clusterID: string
    policyID: string
attachedClaims:
  - name: string
    persistentVolumeName: string
    lvolID: string
    clusterID: string
    attachedAt: Time
lastBackupAt: Time
message: string
observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageBackupPolicyPhase](#storagebackuppolicyphase)_ | Phase is the operator's own view of this policy. |  | Enum: [Pending Active Failed] <br />Optional: \{\} <br /> |
| `clusterID` _string_ | ClusterID is the backend cluster the policy was created in. |  | Optional: \{\} <br /> |
| `policyID` _string_ | PolicyID is the control plane's identifier for the policy. |  | Optional: \{\} <br /> |
| `members` _[BackupPolicyMemberStatus](#backuppolicymemberstatus) array_ | Members is the policy in each member, when spec.clusterRef names a<br />supercluster: one control-plane policy per member, each covering the<br />claims whose volumes are in that member. ClusterID and PolicyID stay<br />empty for such a policy. |  | Optional: \{\} <br /> |
| `attachedClaims` _[AttachedClaim](#attachedclaim) array_ | AttachedClaims are the claims the policy currently covers. Detaching one<br />stops new backups being taken and deletes none of the existing ones. |  | Optional: \{\} <br /> |
| `lastBackupAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | LastBackupAt is when the control plane last completed a backup under this<br />policy, and it is what an age alert is computed from. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the policy moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |


#### StorageBackupSpec



StorageBackupSpec is a record of a copy the store holds (clusterRef, written
by the operator) or a request for a new one (source, written by a person).
The backup's identifier is in status.backup.backupID in both cases.



_Appears in:_
- [StorageBackup](#storagebackup)

_Example:_

```yaml
clusterRef: string
source:
  claimName: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `clusterRef` _string_ | ClusterRef is the StorageCluster that holds this backup. The operator sets<br />it on a record of an existing backup. Leave it unset when source is set:<br />the cluster is then the one that provisioned the claim's volume. |  | MaxLength: 63 <br />Optional: \{\} <br /> |
| `source` _[BackupRequest](#backuprequest)_ | Source asks for a new backup of a claim, the way a VolumeSnapshot asks<br />for a snapshot. It stays after the backup is taken and marks this object<br />as a request. Leave it unset when clusterRef is set. |  | Optional: \{\} <br /> |


#### StorageBackupStatus



StorageBackupStatus is the observed state of one backup, in three groups: the
copy, what the volume was, and the operator's own view.



_Appears in:_
- [StorageBackup](#storagebackup)

_Example:_

```yaml
phase: StorageBackupPhase
apiStatus: string
clusterID: string
backup:
  backupID: string
  s3ID: integer
  size: integer
  previousBackupID: string
  startedAt: Time
  completedAt: Time
source:
  claimName: string
  claimNamespace: string
  persistentVolumeName: string
  poolName: string
  poolUUID: string
  lvolID: string
  lvolName: string
  fsType: string
  volumeMode: PersistentVolumeMode
  snapshotID: string
  snapshotName: string
  nodeID: string
  clusterUUID: string
  group:
    groupBackupID: string
    consistencyGroupName: string
    generation: integer
    memberCount: integer
activeOpsRef: string
message: string
observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageBackupPhase](#storagebackupphase)_ | Phase is the operator's own view of this backup. |  | Enum: [Pending Creating Available Failed] <br />Optional: \{\} <br /> |
| `apiStatus` _string_ | APIStatus is the control plane's own lifecycle string, in the control<br />plane's spelling, which is why it carries no Enum here. It is what keeps<br />the states the four-value phase folds together — merging, deleting —<br />legible. |  | Optional: \{\} <br /> |
| `clusterID` _string_ | ClusterID is the backend cluster whose stream this backup was last<br />observed on. An object outliving its backup has to say which scope's<br />silence is authoritative before it may be deleted, and spec.clusterRef<br />names a Kubernetes object rather than a backend one. StorageDevice carries<br />the same field for the same reason. |  | Optional: \{\} <br /> |
| `backup` _[BackupCopy](#backupcopy)_ | Backup is the copy itself. |  | Optional: \{\} <br /> |
| `source` _[BackupSource](#backupsource)_ | Source is what the volume was when the copy was taken. |  | Optional: \{\} <br /> |
| `activeOpsRef` _string_ | ActiveOpsRef names the StorageBackupOps currently allowed to act on this<br />backup, as namespace/name when it is in another namespace. Empty when none<br />is running. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the backup moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. On this kind it<br />moves at most once, since every spec field is fixed when the object is<br />created. |  | Optional: \{\} <br /> |


#### StorageCluster



StorageCluster is one simplyblock backend cluster, or a supercluster that
aggregates several of them. A backend cluster owns the storage nodes beneath
it, the pools carved out of it, and the Kubernetes workload its nodes run as.
A supercluster has no nodes: its members do.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageCluster
metadata:
  name: string
spec:
  maxSubsystemCount: integer
  vcpuCount: integer
  minHugePagesSize: string
  stripe:
    dataChunks: integer
    parityChunks: integer
  fabricType: string
  clientDataIfname: string
  nvmfBasePort: integer
  rpcBasePort: integer
  snodeApiPort: integer
  enableFailureDomains: boolean
  enableSyncReplication: boolean
  stretched:
    site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
    peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
    peerCluster: string
    role: StretchedRole
  enableNodeAffinity: boolean
  enableChecksumValidation: boolean
  enableAtomicity4K: boolean
  enableMetadataJournal: boolean
  deviceClass: StorageClusterDeviceClass
  kms:
    vault:
      endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
    kmip:
      endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
  warningThreshold:
    capacity: integer
    provisionedCapacity: integer
  criticalThreshold:
    capacity: integer
    provisionedCapacity: integer
  maxConcurrentWorkerRestarts: integer
  storageNodes:
    image: ImageReference
    imagePullPolicy: PullPolicy
    spdkImage: ImageReference
    spdkProxyImage: ImageReference
    mgmtInterface: string
    dataInterfaces:
      - string
    network:
      podNetwork: boolean
      spdkOnHostNetwork: boolean
      data:
        - networkAttachmentRef:
            name: string
            addressPool:
              subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
              first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
              last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
    socketsToUse:
      - string
    nodesPerSocket: integer
    nodeProvisioningBudget: integer
    enableJournalDevice: boolean
    enableFormat4K: boolean
    enableBlockFormat: boolean
    enableCpuTopology: boolean
    reservedSystemCPU: string
    enableKubeletConfiguration: boolean
    ubuntuHost: boolean
    talos: boolean
    talosctlImage: string
    talosMachineConfig: TalosMachineConfigMode
    openshift:
      machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
    tolerations:
      - Toleration
    containerResources: ResourceRequirements
    initContainerResources: ResourceRequirements
  backup:
    endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
    bucket: string
    region: string
    credentialsSecretRef: LocalObjectReference
    credentials:
      source: BackupCredentialsSource
      secretRef: LocalObjectReference
  disableDataRealignment: boolean
  enableVolumeAutoPlacement: boolean
  volumeMigrationSettings:
    rebalancerImage: string
    dataRealignment:
      interval: Duration
      minMoves: integer
  volumeAutoPlacement:
    disableMigration: boolean
    evaluationInterval: Duration
    imbalanceThreshold: integer
    minHotColdDifferencePct: integer
    defaultCoolDownSeconds: integer
    maxVolumeMigrationsPerCycle: integer
    storageNodeCandidateCount: integer
    prometheusURL: string
    enableLatencyBenchmark: boolean
    latencyBenchmarkInterval: Duration
    baselineStrategy: BaselineStrategy
    baselineWindow: Duration
    baselineColdStart: BaselineColdStartPolicy
    baselineMinSamples: integer
    baselineOutlierK: float
    iopsWeight: float
    throughputWeight: float
  clusterMode: ClusterMode
  enableArbitration: boolean
  arbitration:
    hostFencing: boolean
  supercluster:
    placement:
      strategy: PlacementStrategy
  superclusterRef: string
  disablePlacement: boolean
  serviceClasses:
    defaultWeight: integer
    classes:
      - name: '^[A-Za-z][A-Za-z0-9_.-]*$'
        weight: integer
    replicationShare: integer
status:
  phase: StorageClusterPhase
  step: KubeSnapshot
  uuid: string
  clusterName: string
  nqn: string
  erasureCodingScheme: string
  status: string
  configured: boolean
  rebalancing: boolean
  maxFaultTolerance: integer
  maxConcurrentWorkerRestarts: integer
  volumeMoveGeneration: integer
  realignedGeneration: integer
  lastDataRealignmentAt: Time
  tasks:
    - id: string
      type: string
      status: string
      retry: integer
  provisioningSlots:
    - worker: string
      node: string
      takenAt: Time
  failureDomains:
    - name: string
      index: integer
  activeOpsRef: string
  rebalancingMetrics:
    avgDeviationPct: float
    maxDeviationPct: float
    hottestNodeUUID: string
    coolestNodeUUID: string
    imbalancePercent: float
    lastEvaluatedAt: Time
    lastMigrationAt: Time
    nodeMetrics:
      - nodeUUID: string
        latencyDeviationPct: float
        volumeCount: integer
        lastUpdated: Time
  serviceClasses:
    - name: string
      id: integer
      weight: integer
  message: string
  arbitration:
    state: string
    epoch: integer
    fencedNodes:
      - string
    hostFences:
      - node: string
        state: string
        winner: string
        epoch: integer
    observedAt: Time
    message: string
  stretched:
    role: StretchedRole
    lostSite: string
    siteRecord: string
    peerNodes: integer
    peerNodesOnline: integer
    siteLink: StretchedSiteLink
  role: StorageClusterRole
  workloadNames:
    nodeAPIService: string
    nodeAPITLSSecret: string
    spdkProxyService: string
    spdkProxyTLSSecret: string
    nodeLabelSuffix: string
  members:
    - name: string
      uuid: string
      phase: StorageClusterPhase
      placementEligible: boolean
      capacity:
        totalBytes: integer
        usedBytes: integer
        provisionedBytes: integer
  memberCount: integer
  capacity:
    totalBytes: integer
    usedBytes: integer
    provisionedBytes: integer
  observedGeneration: integer
  writeProtection: WriteProtectionVersion
  defaultSpdkImage: string
  defaultSpdkProxyImage: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageCluster` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StorageClusterSpec](#storageclusterspec)_ |  |  |  |
| `status` _[StorageClusterStatus](#storageclusterstatus)_ |  |  |  |


#### StorageClusterDeviceClass

_Underlying type:_ _string_

StorageClusterDeviceClass is the class of backend storage a cluster is built
out of. The values are the two classes simplyblock accepts, spelled as the
standards that name them are.

_Validation:_
- Enum: [NVMe LogicalBlock]

_Appears in:_
- [StorageClusterSpec](#storageclusterspec)

| Field | Description |
| --- | --- |
| `NVMe` | StorageClusterDeviceClassNVMe is a cluster whose nodes hand over NVMe<br />devices, named by PCI address.<br /> |
| `LogicalBlock` | StorageClusterDeviceClassLogicalBlock is a cluster whose nodes hand over<br />logical block devices, named by path. The backend accepts them from 26.4.<br /> |


#### StorageClusterOps



StorageClusterOps is a single operation performed against one StorageCluster.
It runs to a terminal phase and stays afterward as the audit record of what
was done, to which cluster, with which parameters, and how it ended. Only one
operation acts on a cluster at a time; a second is admitted, waits at
Pending, and runs when the lock frees.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageClusterOps
metadata:
  name: string
spec:
  clusterRef: string
  action: StorageClusterOpsAction
  abort: boolean
  cancelTask:
    taskID: string
  rollingRestart:
    refreshSNodeAPI: boolean
    selection: RollingRestartSelection
status:
  phase: StorageClusterOpsPhase
  step: KubeSnapshot
  message: string
  rollingRestart:
    nodes:
      - string
    nodeIndex: integer
    batchSize: integer
    calls:
      - node: string
        step: StorageClusterOpsStep
        leaseUntil: Time
    skipped:
      - string
    current:
      - string
  deviceGrowth:
    grown: boolean
    factor: string
    reason: string
    devices:
      - deviceID: string
        size: integer
        unusedBytes: integer
    unusedBytes: integer
    errors:
      string: string
    shrunk:
      - string
  observedGeneration: integer
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageClusterOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StorageClusterOpsSpec](#storageclusteropsspec)_ |  |  |  |
| `status` _[StorageClusterOpsStatus](#storageclusteropsstatus)_ |  |  |  |


#### StorageClusterOpsAction

_Underlying type:_ _string_

StorageClusterOpsAction is the operation a StorageClusterOps performs. The
values are PascalCase, as every enum in the group is; v1alpha1 spelled them
lowercase and hyphenated, and the conversion maps between the two.

_Validation:_
- Enum: [Activate Expand Shutdown Start Restart RollingRestart CancelTask GrowDevices SwitchWriteProtection]

_Appears in:_
- [StorageClusterOpsSpec](#storageclusteropsspec)

| Field | Description |
| --- | --- |
| `Activate` |  |
| `Expand` |  |
| `Shutdown` |  |
| `Start` |  |
| `Restart` |  |
| `RollingRestart` |  |
| `CancelTask` | StorageClusterOpsActionCancelTask is the one action whose target is<br />inside the cluster: it names a task of the cluster's status.tasks by its<br />control-plane ID.<br /> |
| `GrowDevices` | StorageClusterOpsActionGrowDevices grows every Linux block device (lblk)<br />of the cluster online by the same factor, after the LUNs were grown on<br />the storage array: the smallest growth of any of their block devices.<br />Device weights and data placement never change, so the part of a LUN<br />that grew by more stays unused (status.deviceGrowth.devices). If one<br />block device did not grow, nothing grows. A block device that shrank,<br />or a device that is not online, fails the operation without growing<br />anything; a shrink also raises the control plane's device_shrunk alert.<br /> |
| `SwitchWriteProtection` | StorageClusterOpsActionSwitchWriteProtection moves the cluster's<br />distribs from v1 to v2 write protection. The control plane switches every<br />online node at runtime and stores v2 for the others, so nothing restarts.<br /> |


#### StorageClusterOpsPhase

_Underlying type:_ _string_

StorageClusterOpsPhase is the operation's own progress. Aborted is terminal
and distinct from Failed, because a canceled operation did not go wrong.

_Validation:_
- Enum: [Pending Running Succeeded Failed Aborted]

_Appears in:_
- [StorageClusterOpsStatus](#storageclusteropsstatus)

| Field | Description |
| --- | --- |
| `Pending` | StorageClusterOpsPhasePending: the operation holds no lock and has<br />issued nothing. It is both where an operation starts and where it waits<br />behind another one's lock.<br /> |
| `Running` | StorageClusterOpsPhaseRunning: the operation holds the lock and its<br />first side effect may have been issued.<br /> |
| `Succeeded` |  |
| `Failed` |  |
| `Aborted` | StorageClusterOpsPhaseAborted: the operation was called off. A rolling<br />restart holding on a degraded cluster is the one operation an<br />administrator has a reason to stop, and stopping it is not a failure.<br /> |


#### StorageClusterOpsSpec



StorageClusterOpsSpec is one operation to perform against one StorageCluster.



_Appears in:_
- [StorageClusterOps](#storageclusterops)

_Example:_

```yaml
clusterRef: string
action: StorageClusterOpsAction
abort: boolean
cancelTask:
  taskID: string
rollingRestart:
  refreshSNodeAPI: boolean
  selection: RollingRestartSelection
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `clusterRef` _string_ | ClusterRef names the StorageCluster this operation acts on. The operation<br />never owns its target, because deleting the record of an operation must<br />not delete the cluster it operated on.<br />Bounded at what a StorageCluster name may be, since a longer value names<br />nothing that can exist. |  | MaxLength: 63 <br />Required: \{\} <br /> |
| `action` _[StorageClusterOpsAction](#storageclusteropsaction)_ | Action is the operation to perform. |  | Enum: [Activate Expand Shutdown Start Restart RollingRestart CancelTask GrowDevices SwitchWriteProtection] <br />Required: \{\} <br /> |
| `abort` _boolean_ | Abort asks a running operation to stop at its next step and unwind.<br />Whether an abort is expressible from the current step is declared by that<br />action's graph rather than checked here.<br />Setting it is final: an unwind withdrawn midway would resume the forward<br />steps against a partly undone operation, so it cannot be withdrawn. |  | Optional: \{\} <br /> |
| `cancelTask` _[CancelTaskSpec](#canceltaskspec)_ | CancelTask parameterizes action CancelTask and is ignored by the others. |  | Optional: \{\} <br /> |
| `rollingRestart` _[RollingRestartSpec](#rollingrestartspec)_ | RollingRestart parameterizes action RollingRestart and is ignored by the<br />others. |  | Optional: \{\} <br /> |


#### StorageClusterOpsStatus



StorageClusterOpsStatus is the observed state of one cluster operation.



_Appears in:_
- [StorageClusterOps](#storageclusterops)

_Example:_

```yaml
phase: StorageClusterOpsPhase
step: KubeSnapshot
message: string
rollingRestart:
  nodes:
    - string
  nodeIndex: integer
  batchSize: integer
  calls:
    - node: string
      step: StorageClusterOpsStep
      leaseUntil: Time
  skipped:
    - string
  current:
    - string
deviceGrowth:
  grown: boolean
  factor: string
  reason: string
  devices:
    - deviceID: string
      size: integer
      unusedBytes: integer
  unusedBytes: integer
  errors:
    string: string
  shrunk:
    - string
observedGeneration: integer
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageClusterOpsPhase](#storageclusteropsphase)_ | Phase is the operation's own progress. |  | Enum: [Pending Running Succeeded Failed Aborted] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the running action's state machine. The value is<br />one of the steps the running action declares. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the operation moves, and never a log. |  | Optional: \{\} <br /> |
| `rollingRestart` _[RollingRestartStatus](#rollingrestartstatus)_ | RollingRestart is the walk's position, set only for action<br />RollingRestart. |  | Optional: \{\} <br /> |
| `deviceGrowth` _[ClusterDeviceGrowthStatus](#clusterdevicegrowthstatus)_ | DeviceGrowth is what a GrowDevices did, set only for that action. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation acquired its target's lock. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when it reached a terminal phase. |  | Optional: \{\} <br /> |


#### StorageClusterOpsStep

_Underlying type:_ _string_

StorageClusterOpsStep is one step of a running cluster operation. The enum is
the union of every action's steps; which steps belong to which action is
declared by the graph rather than by this type.

_Validation:_
- Enum: [Requesting Awaiting ShuttingDown Starting CheckingPeers ShuttingDownNode RefreshingPod AwaitingPod RestartingNode Rebalancing Switching Completed]

_Appears in:_
- [RollingRestartCall](#rollingrestartcall)

| Field | Description |
| --- | --- |
| `Requesting` | Activate, Expand, Shutdown, Start, and CancelTask.<br /> |
| `Awaiting` |  |
| `ShuttingDown` | Restart.<br /> |
| `Starting` |  |
| `CheckingPeers` | RollingRestart, one machine lifetime per node.<br /> |
| `ShuttingDownNode` |  |
| `RefreshingPod` |  |
| `AwaitingPod` |  |
| `RestartingNode` |  |
| `Rebalancing` |  |
| `Switching` | SwitchWriteProtection: the switch call, and the wait for the cluster to<br />report V2. It follows CheckingPeers.<br /> |
| `Completed` | StorageClusterOpsStepCompleted is the terminal step of an operation that succeeded.<br /> |


#### StorageClusterPhase

_Underlying type:_ _string_

StorageClusterPhase is where the operator has got to with this cluster. The
first two values are the operator's own creation path; the rest are its
reading of the lifecycle status.status carries in the control plane's own
spelling.

_Validation:_
- Enum: [Pending Creating Provisioning Activating Online Shrinking Rebalancing Degraded Unavailable Suspended]

_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)
- [SuperclusterMemberStatus](#superclustermemberstatus)

| Field | Description |
| --- | --- |
| `Pending` | StorageClusterPhasePending: the object exists and nothing has been<br />claimed for it yet.<br /> |
| `Creating` | StorageClusterPhaseCreating: the creation machine is running.<br /> |
| `Provisioning` | StorageClusterPhaseProvisioning: the cluster exists in the control plane<br />and is being built up — its first nodes are joining, or an expansion is<br />adding more. It is not serving and there is nothing wrong with it, which<br />is the distinction Unavailable cannot carry.<br /> |
| `Activating` | StorageClusterPhaseActivating: the control plane is activating the<br />cluster.<br />It is a phase of its own rather than part of Provisioning because it is<br />not only the last step of a deployment: an expansion ends in one, and so<br />does recovering from a suspension, long after anything was being built.<br /> |
| `Online` | StorageClusterPhaseOnline: the control plane reports the cluster active<br />and serving.<br /> |
| `Shrinking` | StorageClusterPhaseShrinking: serving, and removing at least one of its<br />nodes. It replaces Rebalancing, Online, and Degraded for as long as the<br />control plane reports a removal in progress, because a removal moves the<br />departing node's data onto its peers and degrades the cluster while it<br />does, and the removal is the cause of both. It never replaces a phase<br />that is not serving.<br /> |
| `Rebalancing` | StorageClusterPhaseRebalancing: serving, and moving data between its<br />nodes or devices. It replaces Online and Degraded for as long as the<br />control plane reports a rebalance running, because a rebalance is what<br />makes most operations on the cluster unavailable and the phase is the one<br />column a watch shows. It never replaces a phase that is not serving.<br />status.status keeps the control plane's own word beside it, which is how<br />a rebalance on a degraded cluster is told from one on an active cluster.<br /> |
| `Degraded` | StorageClusterPhaseDegraded: serving, with less than the redundancy it<br />was built for.<br /> |
| `Unavailable` | StorageClusterPhaseUnavailable: not serving, and not because anybody<br />asked.<br />It is what is left once the statuses that mean something has been asked<br />for are read as themselves, which is what keeps it worth reporting: a<br />cluster in this phase is one whose status this operator has no reading<br />for, rather than every cluster that is not currently serving.<br /> |
| `Suspended` | StorageClusterPhaseSuspended: shut down deliberately, which is where a<br />Shutdown operation leaves it.<br /> |


#### StorageClusterRole

_Underlying type:_ _string_

StorageClusterRole is what a StorageCluster is within a supercluster.

_Validation:_
- Enum: [Standalone Supercluster PlacementGroup]

_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

| Field | Description |
| --- | --- |
| `Standalone` | StorageClusterRoleStandalone is an ordinary cluster that belongs to no<br />supercluster.<br /> |
| `Supercluster` | StorageClusterRoleSupercluster is a cluster made of member clusters, with<br />no nodes of its own.<br /> |
| `PlacementGroup` | StorageClusterRolePlacementGroup is an ordinary cluster that belongs to<br />a supercluster, one of the groups its volumes are placed in.<br /> |


#### StorageClusterSpec



StorageClusterSpec is the desired state of one simplyblock backend cluster.



_Appears in:_
- [StorageCluster](#storagecluster)

_Example:_

```yaml
maxSubsystemCount: integer
vcpuCount: integer
minHugePagesSize: string
stripe:
  dataChunks: integer
  parityChunks: integer
fabricType: string
clientDataIfname: string
nvmfBasePort: integer
rpcBasePort: integer
snodeApiPort: integer
enableFailureDomains: boolean
enableSyncReplication: boolean
stretched:
  site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
  peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
  peerCluster: string
  role: StretchedRole
enableNodeAffinity: boolean
enableChecksumValidation: boolean
enableAtomicity4K: boolean
enableMetadataJournal: boolean
deviceClass: StorageClusterDeviceClass
kms:
  vault:
    endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
  kmip:
    endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
warningThreshold:
  capacity: integer
  provisionedCapacity: integer
criticalThreshold:
  capacity: integer
  provisionedCapacity: integer
maxConcurrentWorkerRestarts: integer
storageNodes:
  image: ImageReference
  imagePullPolicy: PullPolicy
  spdkImage: ImageReference
  spdkProxyImage: ImageReference
  mgmtInterface: string
  dataInterfaces:
    - string
  network:
    podNetwork: boolean
    spdkOnHostNetwork: boolean
    data:
      - networkAttachmentRef:
          name: string
          addressPool:
            subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
            first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
            last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
  socketsToUse:
    - string
  nodesPerSocket: integer
  nodeProvisioningBudget: integer
  enableJournalDevice: boolean
  enableFormat4K: boolean
  enableBlockFormat: boolean
  enableCpuTopology: boolean
  reservedSystemCPU: string
  enableKubeletConfiguration: boolean
  ubuntuHost: boolean
  talos: boolean
  talosctlImage: string
  talosMachineConfig: TalosMachineConfigMode
  openshift:
    machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
  tolerations:
    - Toleration
  containerResources: ResourceRequirements
  initContainerResources: ResourceRequirements
backup:
  endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
  bucket: string
  region: string
  credentialsSecretRef: LocalObjectReference
  credentials:
    source: BackupCredentialsSource
    secretRef: LocalObjectReference
disableDataRealignment: boolean
enableVolumeAutoPlacement: boolean
volumeMigrationSettings:
  rebalancerImage: string
  dataRealignment:
    interval: Duration
    minMoves: integer
volumeAutoPlacement:
  disableMigration: boolean
  evaluationInterval: Duration
  imbalanceThreshold: integer
  minHotColdDifferencePct: integer
  defaultCoolDownSeconds: integer
  maxVolumeMigrationsPerCycle: integer
  storageNodeCandidateCount: integer
  prometheusURL: string
  enableLatencyBenchmark: boolean
  latencyBenchmarkInterval: Duration
  baselineStrategy: BaselineStrategy
  baselineWindow: Duration
  baselineColdStart: BaselineColdStartPolicy
  baselineMinSamples: integer
  baselineOutlierK: float
  iopsWeight: float
  throughputWeight: float
clusterMode: ClusterMode
enableArbitration: boolean
arbitration:
  hostFencing: boolean
supercluster:
  placement:
    strategy: PlacementStrategy
superclusterRef: string
disablePlacement: boolean
serviceClasses:
  defaultWeight: integer
  classes:
    - name: '^[A-Za-z][A-Za-z0-9_.-]*$'
      weight: integer
  replicationShare: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `maxSubsystemCount` _integer_ | MaxSubsystemCount is the maximum number of NVMe-oF subsystems per storage<br />node. It is the cluster's and no node carries a copy: every node's<br />configuration is generated from this field. It is fixed at creation,<br />because the operator sends it to the control plane only in the request<br />that creates the cluster. A later value would reach each node's<br />configuration as the node restarts while the control plane kept the<br />original, so nodes and the cluster record would disagree.<br />Required on every cluster except a supercluster: it sizes huge pages, and<br />a node that receives no value fails config generation outright rather<br />than falling back to a default. |  | Maximum: 500 <br />Minimum: 10 <br />Optional: \{\} <br /> |
| `vcpuCount` _integer_ | VCPUCount is the number of vCPUs allocated to SPDK on each storage node,<br />as an explicit core count rather than a percentage. Unlike<br />MaxSubsystemCount it is stamped onto a node when the node is created,<br />because it describes the host that node runs on. Required: the core<br />layout it produces must match across the cluster in steady state, so it<br />is stated rather than left to a per-node heuristic.<br />The floor is 4 rather than a hardware limit: a node must carry one core<br />beyond this budget for the system, and the control plane's core layout<br />assigns no NVMe-oF poller core at all for a 2-vCPU budget. Required on<br />every cluster except a supercluster. |  | Minimum: 4 <br />Optional: \{\} <br /> |
| `minHugePagesSize` _string_ | MinHugePagesSize is the smallest huge-page allocation each storage node<br />makes, as a size string such as 100G or 1T, where a bare number is<br />gigabytes. It is a floor and not a limit: the effective allocation is the<br />larger of this value and the minimum the node's device and subsystem<br />count requires, so simplyblock takes more when it needs more. Omitted,<br />the computed minimum is used. |  | Optional: \{\} <br /> |
| `stripe` _[StripeSpec](#stripespec)_ | Stripe is the erasure-coding layout every volume in the cluster is<br />written with. It describes on-disk layout, so it cannot change under a<br />live cluster. |  | Optional: \{\} <br /> |
| `fabricType` _string_ | FabricType is the storage fabric the cluster serves volumes over. It<br />describes on-wire layout, so it cannot change under a live cluster. |  | Optional: \{\} <br /> |
| `clientDataIfname` _string_ | ClientDataIfname is the network interface clients reach the data plane<br />on. It is fixed at creation: the operator sends it to the control plane<br />only in the request that creates the cluster, so an edit here would<br />change nothing the clients connect over. |  | Optional: \{\} <br /> |
| `nvmfBasePort` _integer_ | NvmfBasePort is the base of the NVMe-oF port range every node binds.<br />The default is the control plane's own, which is what it applies to a<br />cluster that sends none, so the field states the number the cluster<br />actually runs with rather than leaving a reader to know the backend. | 4420 | Maximum: 65535 <br />Minimum: 1024 <br />Optional: \{\} <br /> |
| `rpcBasePort` _integer_ | RpcBasePort is the base of the RPC port range every node binds. Its<br />default is the control plane's, as NvmfBasePort's is. | 8080 | Maximum: 65535 <br />Minimum: 1024 <br />Optional: \{\} <br /> |
| `snodeApiPort` _integer_ | SnodeApiPort is the port each node's storage-node API listens on. Its<br />default is the control plane's, as NvmfBasePort's is. | 50001 | Maximum: 65535 <br />Minimum: 1024 <br />Optional: \{\} <br /> |
| `enableFailureDomains` _boolean_ | EnableFailureDomains opts the cluster into failure-domain mode, where<br />every node must label the fault group it belongs to so the control plane<br />can spread erasure-coding chunks across independent ones. |  | Optional: \{\} <br /> |
| `enableSyncReplication` _boolean_ | EnableSyncReplication opts the cluster into synchronous two-site<br />replication, where the cluster spans exactly two sites, every node<br />declares a site, and each logical volume store is replicated to the other<br />site. Immutable: the backend accepts it only at cluster-create, so a<br />cluster created without it cannot be converted. |  | Optional: \{\} <br /> |
| `stretched` _[StretchedSpec](#stretchedspec)_ | Stretched marks this StorageCluster as one site of a synchronously<br />replicated cluster whose two sites are two Kubernetes clusters. Every node<br />this StorageCluster adds joins stretched.site. A leader creates the backend<br />cluster; a follower adopts the one its leader created and never creates or<br />deletes it. Delivered by the hub with the site's deployment; a standalone<br />cluster leaves it unset. Requires enableSyncReplication, and cannot be added<br />to or removed from an existing cluster. |  | Optional: \{\} <br /> |
| `enableNodeAffinity` _boolean_ | EnableNodeAffinity has the data plane serve an erasure-coded volume's I/O<br />from the local node's own devices where it can, before crossing the<br />network.<br />It is not Kubernetes affinity, and the name is the one place this API<br />invites that reading: nothing about it schedules a pod, labels a worker,<br />or places a volume's primary node. The control plane carries it into the<br />cluster map it pushes to each node, where it sets the local node's index,<br />and what changes is which copy of a chunk is read.<br />Co-locating a workload with the primary node of its volume is a separate<br />mechanism and is not configured here. |  | Optional: \{\} <br /> |
| `enableChecksumValidation` _boolean_ | EnableChecksumValidation turns on inline CRC validation of every I/O, for<br />silent-data-error protection. The backend bakes the checksum method into<br />each device at cluster-create time and never re-applies it, so it cannot<br />change under a live cluster. | false | Optional: \{\} <br /> |
| `enableAtomicity4K` _boolean_ | EnableAtomicity4K enforces 4K write atomicity on devices that report a<br />smaller logical block size, which lets checksum fallback mode run on them<br />despite the data plane's usual 4K minimum.<br />It is an enforcement rather than a reading, and that is what it is for.<br />A device may complete a 4K write whole across a power failure and have no<br />way to say so: a SATA drive presenting 512-byte logical blocks over a 4K<br />physical sector reports 512 and nothing else, and a kernel older than 6.11<br />publishes no atomic write attributes at all, so the fleet it runs on<br />cannot be asked. Where the hardware can answer, the storage node's report<br />carries what it said; where it cannot, this is how an administrator states<br />what they know and the cluster proceeds on it.<br />Which is why it is the setting that loses data when it is wrong. An<br />enforced guarantee the hardware does not keep is a torn write under a<br />checksum that disagrees with it, so it is approved against the devices'<br />own report where one exists.<br />It means nothing unless EnableChecksumValidation is set, and it cannot<br />change under a live cluster. | false | Optional: \{\} <br /> |
| `enableMetadataJournal` _boolean_ | EnableMetadataJournal journals the lvstore's metadata pages, so a write<br />torn by a power loss cannot leave a half-written page behind. A device<br />needs it when it does not complete a 4K write whole: its block size is<br />under 4K, and the atomic write unit it reports does not cover 4K.<br />It is on unless stated off. Turning it off is safe only when every device<br />is known to complete a 4K write whole, which a discovery run checks<br />before it writes false.<br />The data plane records the choice in the lvstore's super block when the<br />cluster's lvstores are created, so it cannot change under a live cluster. | true | Optional: \{\} <br /> |
| `deviceClass` _[StorageClusterDeviceClass](#storageclusterdeviceclass)_ | DeviceClass is the class of backend storage every node in this cluster<br />hands over: NVMe devices named by PCI address, or logical block devices<br />named by path. A cluster is built out of one of them, because an<br />erasure-coding stripe placed across both is written and rebuilt at the<br />slower class's rate. It describes on-disk layout, so it cannot change<br />under a live cluster, and it defaults to NVMe because that is the only<br />class the backend accepted before 26.4. | NVMe | Enum: [NVMe LogicalBlock] <br /> |
| `kms` _[KMSSpec](#kmsspec)_ | KMS selects where the cluster stores volume encryption keys. Switching<br />providers on a live cluster is at least as unsupportable as changing one<br />provider's endpoint, which is why the whole block is immutable rather<br />than its members. |  | Optional: \{\} <br /> |
| `warningThreshold` _[CapacityThresholdSpec](#capacitythresholdspec)_ | WarningThreshold is the capacity level at which the cluster warns. |  | Optional: \{\} <br /> |
| `criticalThreshold` _[CapacityThresholdSpec](#capacitythresholdspec)_ | CriticalThreshold is the capacity level at which the cluster alarms. |  | Optional: \{\} <br /> |
| `maxConcurrentWorkerRestarts` _integer_ | MaxConcurrentWorkerRestarts caps how many Kubernetes workers may be in<br />maintenance at once, for the sake of whatever else runs on them. It is<br />counted in workers on every cluster, and a cluster that states none has no<br />cap of this kind.<br />It is applied on top of what the storage can afford and cannot widen it.<br />That limit is status.maxFaultTolerance, counted in failure domains on a<br />cluster with enableFailureDomains set whose failure domains, less that<br />tolerance, are at least as many as a stripe has chunks, and in workers<br />everywhere else. |  | Minimum: 1 <br />Optional: \{\} <br /> |
| `storageNodes` _[StorageNodesSpec](#storagenodesspec)_ | StorageNodes is the Kubernetes workload the cluster's storage nodes run<br />as, and the cluster owns every object in it by controller reference: a<br />cluster deleted takes its DaemonSet, Services, certificate, and per-node<br />ConfigMap with it. One workload serves the whole cluster, because growth is<br />nodes rather than sets and what differs between hardware generations is per<br />node already. |  | Optional: \{\} <br /> |
| `backup` _[BackupStoreSpec](#backupstorespec)_ | Backup is the S3 location this cluster's backups live in, and it is both<br />the target copies are written to and the inventory the operator walks to<br />produce StorageBackup objects. Settable once: a cluster that has never<br />had a store gains one by acquiring the field, and every backup already in<br />that bucket becomes visible. It cannot be cleared once set (CRD-enforced,<br />below). Changing its content once the control plane has accepted it is<br />refused at admission by the StorageCluster validating webhook, which asks<br />the control plane whether this cluster already has one -- not by a CEL<br />rule, since that fact lives outside this object and CEL cannot reach it. |  | Optional: \{\} <br /> |
| `disableDataRealignment` _boolean_ | DisableDataRealignment turns off the post-migration data realignment,<br />which runs by default. It is spelled as a disable because the behavior it<br />governs is on: realignment restores the fault-tolerance and node-affinity<br />guarantees every volume move invalidates, so a cluster that says nothing<br />gets them back rather than silently accumulating unaligned structures.<br />Turning it off is for a cluster migrating continuously, where a run that<br />blocks migrations for tens of minutes costs more than the delay in<br />realigning; volumeMigrationSettings.dataRealignment.minMoves is the<br />gentler answer to the same problem.<br />It is a field of the spec rather than of the block it governs, because<br />volumeMigrationSettings.dataRealignment.disableDataRealignment says the<br />same word twice. There is no DisableVolumeMigration beside it: migration<br />cannot be turned off, since a drain, a rebalance, and a device<br />replacement are all performed by moving volumes. |  | Optional: \{\} <br /> |
| `enableVolumeAutoPlacement` _boolean_ | EnableVolumeAutoPlacement turns on automatic, latency-driven rebalancing. |  | Optional: \{\} <br /> |
| `volumeMigrationSettings` _[VolumeMigrationSettings](#volumemigrationsettings)_ | VolumeMigrationSettings controls how volume migration and the<br />post-migration realignment behave, not whether they happen. It is<br />separate from volumeAutoPlacement because realignment applies to every<br />volume move, whatever asked for it. |  | Optional: \{\} <br /> |
| `volumeAutoPlacement` _[VolumeAutoPlacementSettings](#volumeautoplacementsettings)_ | VolumeAutoPlacement configures automatic, latency-driven rebalancing. |  | Optional: \{\} <br /> |
| `clusterMode` _[ClusterMode](#clustermode)_ | ClusterMode is how many storage nodes the cluster is built for. Single is<br />one storage node, created on the control plane non-HA with a single<br />journal, with every erasure-coding scheme placed across that node's<br />devices (one chunk of a stripe per device): the node needs<br />dataChunks+parityChunks devices, and the parity protects against device<br />failures rather than the loss of the node. Dual is exactly two storage<br />nodes running 1+1, one copy on each, optionally under the control plane's<br />two-node arbitration. Standard, the default, is three or more storage<br />nodes. A cluster cannot be changed to or from Single after it is created. | Standard | Enum: [Single Dual Standard] <br />Optional: \{\} <br /> |
| `enableArbitration` _boolean_ | EnableArbitration turns on the control plane's two-node arbitration:<br />nodes hold writes when they lose their peer, and only a node the arbiter<br />grants may continue alone. Without it a Dual cluster tolerates the loss<br />of either node without arbitration. Only valid when clusterMode is Dual. |  | Optional: \{\} <br /> |
| `arbitration` _[ArbitrationSpec](#arbitrationspec)_ | Arbitration tunes the two-node arbitration that enableArbitration turns<br />on. Omitted values take the arbiter's defaults. Only valid when<br />clusterMode is Dual. |  | Optional: \{\} <br /> |
| `supercluster` _[SuperclusterSpec](#superclusterspec)_ | Supercluster makes this cluster a supercluster: one cluster to<br />Kubernetes, made of the StorageClusters in this namespace whose<br />superclusterRef names it, each with its own nodes and data. A new volume<br />is placed in one member and stays there unless it is moved. A supercluster<br />carries no nodes and no sizing, and may carry only this field and the<br />capacity thresholds. Set at creation and never added or removed. |  | Optional: \{\} <br /> |
| `superclusterRef` _string_ | SuperclusterRef makes this cluster a member of the named supercluster in<br />this namespace. The supercluster has to exist when the member is<br />created. Set at creation and never changed. |  | MaxLength: 63 <br />Optional: \{\} <br /> |
| `disablePlacement` _boolean_ | DisablePlacement stops new volumes being placed in this member. Volumes<br />already in it stay where they are and keep working. Valid only on a<br />member. |  | Optional: \{\} <br /> |
| `serviceClasses` _[ServiceClassesSpec](#serviceclassesspec)_ | ServiceClasses are the I/O service classes volumes are placed in, and the<br />share of I/O scheduling snapshot replication gets. A volume selects a<br />class by name through its StoragePool's volumeDefaults.priorityClass.<br />Omitted, the cluster's classes are left as they are. Mutable: classes can<br />be added, reweighted, and removed on a live cluster, except that a class a<br />volume still uses cannot be removed. |  | Optional: \{\} <br /> |


#### StorageClusterStatus







_Appears in:_
- [StorageCluster](#storagecluster)

_Example:_

```yaml
phase: StorageClusterPhase
step: KubeSnapshot
uuid: string
clusterName: string
nqn: string
erasureCodingScheme: string
status: string
configured: boolean
rebalancing: boolean
maxFaultTolerance: integer
maxConcurrentWorkerRestarts: integer
volumeMoveGeneration: integer
realignedGeneration: integer
lastDataRealignmentAt: Time
tasks:
  - id: string
    type: string
    status: string
    retry: integer
provisioningSlots:
  - worker: string
    node: string
    takenAt: Time
failureDomains:
  - name: string
    index: integer
activeOpsRef: string
rebalancingMetrics:
  avgDeviationPct: float
  maxDeviationPct: float
  hottestNodeUUID: string
  coolestNodeUUID: string
  imbalancePercent: float
  lastEvaluatedAt: Time
  lastMigrationAt: Time
  nodeMetrics:
    - nodeUUID: string
      latencyDeviationPct: float
      volumeCount: integer
      lastUpdated: Time
serviceClasses:
  - name: string
    id: integer
    weight: integer
message: string
arbitration:
  state: string
  epoch: integer
  fencedNodes:
    - string
  hostFences:
    - node: string
      state: string
      winner: string
      epoch: integer
  observedAt: Time
  message: string
stretched:
  role: StretchedRole
  lostSite: string
  siteRecord: string
  peerNodes: integer
  peerNodesOnline: integer
  siteLink: StretchedSiteLink
role: StorageClusterRole
workloadNames:
  nodeAPIService: string
  nodeAPITLSSecret: string
  spdkProxyService: string
  spdkProxyTLSSecret: string
  nodeLabelSuffix: string
members:
  - name: string
    uuid: string
    phase: StorageClusterPhase
    placementEligible: boolean
    capacity:
      totalBytes: integer
      usedBytes: integer
      provisionedBytes: integer
memberCount: integer
capacity:
  totalBytes: integer
  usedBytes: integer
  provisionedBytes: integer
observedGeneration: integer
writeProtection: WriteProtectionVersion
defaultSpdkImage: string
defaultSpdkProxyImage: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageClusterPhase](#storageclusterphase)_ | Phase is the operator's own view of this cluster. |  | Enum: [Pending Creating Provisioning Activating Online Shrinking Rebalancing Degraded Unavailable Suspended] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the creation machine. The value is one of the<br />steps that machine declares. |  | Optional: \{\} <br /> |
| `uuid` _string_ | UUID is the backend cluster UUID. Empty means the cluster has not been<br />created or adopted, and non-empty means steady state. On a supercluster<br />it is the aggregate's identifier, the object's metadata.uid, which a<br />StorageClass names in cluster_id and the control plane does not know. |  | Optional: \{\} <br /> |
| `clusterName` _string_ | ClusterName is the resolved backend name. |  | Optional: \{\} <br /> |
| `nqn` _string_ | NQN is the cluster subsystem qualified name. |  | Optional: \{\} <br /> |
| `erasureCodingScheme` _string_ | ErasureCodingScheme is the active layout, rendered as ndcs, an x, and<br />npcs: a two-plus-one cluster reads 2x1. |  | Optional: \{\} <br /> |
| `status` _string_ | Status is the lifecycle the control plane reports, and its values are the<br />control plane's, which is why they are neither PascalCase nor constrained<br />by an Enum here. |  | Optional: \{\} <br /> |
| `configured` _boolean_ | Configured records that initial setup completed. |  | Optional: \{\} <br /> |
| `rebalancing` _boolean_ | Rebalancing is the control plane's report that a rebalance is in<br />progress, which is one of the two conditions that hold a node operation. |  | Optional: \{\} <br /> |
| `maxFaultTolerance` _integer_ | MaxFaultTolerance is how many nodes may be simultaneously offline without<br />violating redundancy, as the control plane reports it. |  | Optional: \{\} <br /> |
| `maxConcurrentWorkerRestarts` _integer_ | MaxConcurrentWorkerRestarts is the worker cap in force: the one<br />spec.maxConcurrentWorkerRestarts states, and absent when it states none.<br />What the storage can afford is maxFaultTolerance, and the maintenance<br />gate applies the two apart. |  | Optional: \{\} <br /> |
| `volumeMoveGeneration` _integer_ | VolumeMoveGeneration is incremented by every migration reaching its<br />successful terminal phase and by nothing else, so it only grows. |  | Optional: \{\} <br /> |
| `realignedGeneration` _integer_ | RealignedGeneration is the generation the last successfully requested<br />realignment covers. A realignment is outstanding while<br />volumeMoveGeneration exceeds it. The value recorded is the one read<br />before the request was sent, which is what that realignment can actually<br />account for: a migration completing while the request is in flight raises<br />volumeMoveGeneration past it and correctly leaves another realignment<br />outstanding. |  | Optional: \{\} <br /> |
| `lastDataRealignmentAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | LastDataRealignmentAt is when a realignment was last requested, and it is<br />what the configured interval spaces requests against. |  | Optional: \{\} <br /> |
| `tasks` _[ClusterTask](#clustertask) array_ | Tasks are the control plane's running and pending jobs, capped at twenty<br />and in the order the control plane reports them, which is not newest<br />first. Completed and canceled tasks are not here: they leave the list and<br />become events, so the length tracks concurrency rather than history. |  | MaxItems: 20 <br />Optional: \{\} <br /> |
| `provisioningSlots` _[ProvisioningSlot](#provisioningslot) array_ | ProvisioningSlots are the workers whose node add is outstanding. The list<br />is the metadata of the Provisioning phase, and it is also the mutex that<br />caps concurrent adds at spec.storageNodes.nodeProvisioningBudget.<br />It is one list on one object because that is what makes taking a slot<br />atomic. A node takes one with an optimistic-locked patch of this field, so<br />exactly one node wins a given resourceVersion and every other is told to<br />count again. A slot recorded per node could not do that: six objects carry<br />six resourceVersions, and two nodes reading a cold cache would both see the<br />same one free and both take it.<br />A worker rather than an object is what holds a slot, because one POST adds<br />every socket of a worker and a two-socket host must consume one slot. |  | MaxItems: 64 <br />Optional: \{\} <br /> |
| `failureDomains` _[FailureDomainIndex](#failuredomainindex) array_ | FailureDomains maps each failure-domain label the cluster's nodes declare<br />(StorageNode.spec.config.failureDomain) to the integer the control plane<br />identifies that domain by. A deployment adds an entry for every label it<br />introduces, both when it creates the cluster and when it grows one, and<br />never changes or removes an entry: the control plane has already placed<br />data by that index. A label that is a number keeps that number as its<br />index when the number is free. A cluster holds at most 256 failure<br />domains, and a deployment that would exceed that is refused before it is<br />approved. |  | MaxItems: 256 <br />Optional: \{\} <br /> |
| `activeOpsRef` _string_ | ActiveOpsRef names the StorageClusterOps currently allowed to operate on<br />this cluster. Empty when none is running. |  | Optional: \{\} <br /> |
| `rebalancingMetrics` _[RebalancingMetrics](#rebalancingmetrics)_ | RebalancingMetrics is written by the auto-rebalancer each evaluation<br />cycle. |  | Optional: \{\} <br /> |
| `serviceClasses` _[ServiceClassStatus](#serviceclassstatus) array_ | ServiceClasses are the cluster's service classes besides Default as the<br />control plane last reported them. Written only while spec.serviceClasses<br />is set. |  | MaxItems: 8 <br />Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the cluster moves, and never a log. |  | Optional: \{\} <br /> |
| `arbitration` _[ArbitrationStatus](#arbitrationstatus)_ | Arbitration is the two-node arbiter's record as the operator last read<br />it; set only when spec.enableArbitration is on. |  | Optional: \{\} <br /> |
| `stretched` _[StretchedStatus](#stretchedstatus)_ | Stretched is this site's view of its stretched cluster, read from the<br />control plane; set only when spec.stretched is. |  | Optional: \{\} <br /> |
| `role` _[StorageClusterRole](#storageclusterrole)_ | Role is what this cluster is within a supercluster: Standalone,<br />Supercluster, or PlacementGroup for a member. |  | Enum: [Standalone Supercluster PlacementGroup] <br />Optional: \{\} <br /> |
| `workloadNames` _[WorkloadNames](#workloadnames)_ | WorkloadNames are the names this cluster's workload is reached by,<br />recorded before the workload exists and never changed afterward,<br />because every storage node's hostname is built from them. A cluster<br />created before they were recorded is given the constant names. |  | Optional: \{\} <br /> |
| `members` _[SuperclusterMemberStatus](#superclustermemberstatus) array_ | Members is each member as last read, on a supercluster only. |  | Optional: \{\} <br /> |
| `memberCount` _integer_ | MemberCount is the number of members, on a supercluster only. |  | Optional: \{\} <br /> |
| `capacity` _[AggregateCapacity](#aggregatecapacity)_ | Capacity is the members' capacity summed, on a supercluster only. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `writeProtection` _[WriteProtectionVersion](#writeprotectionversion)_ | WriteProtection is the distrib write-protection scheme the control plane<br />reports for the cluster. A StorageClusterOps SwitchWriteProtection moves<br />it from V1 to V2. Empty until the control plane has reported it. |  | Enum: [V1 V2] <br />Optional: \{\} <br /> |
| `defaultSpdkImage` _string_ | DefaultSpdkImage is the SPDK image the control plane starts a node with<br />when nothing names one, which a node's desired image falls back to. |  | Optional: \{\} <br /> |
| `defaultSpdkProxyImage` _string_ | DefaultSpdkProxyImage is the SPDK proxy image the control plane starts a<br />node with when nothing names one. |  | Optional: \{\} <br /> |




#### StorageDevice



StorageDevice is one storage backend device belonging to one storage node. It
is the bottom of the ownership spine and the narrowest thing an operation can
target.

Objects are created by the operator from what the control plane reports and
are never written by a user: the device's existence follows from the node
having it, and which devices a node uses is decided in the node's own spec.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageDevice
metadata:
  name: string
spec:
  nodeRef: string
  deviceID: string
status:
  phase: StorageDevicePhase
  deviceStatus: string
  role: StorageDeviceRole
  capacity:
    totalBytes: integer
  hardware:
    pciAddress: string
    serialNumber: string
    model: string
    nvmeController: string
  clusterID: string
  nodeID: string
  site: string
  remote: boolean
  activeOpsRef: string
  health:
    performance:
      verdict: DevicePerformanceVerdict
      reason: string
      since: Time
      assessedAt: Time
      latencyMicroseconds: integer
      fleetLatencyMicroseconds: integer
      latencyRatioPercent: integer
      iopsRatioPercent: integer
    smart:
      verdict: DeviceSMARTVerdict
      reason: string
      checkedAt: Time
      source: string
      criticalWarning: integer
      temperatureCelsius: integer
      availableSparePercent: integer
      availableSpareThresholdPercent: integer
      percentageUsed: integer
      mediaErrors: integer
      powerOnHours: integer
      unsafeShutdowns: integer
      smartPassed: boolean
      reallocatedSectors: integer
      pendingSectors: integer
  message: string
  observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageDevice` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  | Optional: \{\} <br /> |
| `spec` _[StorageDeviceSpec](#storagedevicespec)_ | spec identifies the mirrored control-plane device |  | Required: \{\} <br /> |
| `status` _[StorageDeviceStatus](#storagedevicestatus)_ | status defines the observed state of the device |  | Optional: \{\} <br /> |


#### StorageDeviceOps



StorageDeviceOps is a single operation performed against one StorageDevice.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageDeviceOps
metadata:
  name: string
spec:
  deviceRef: string
  action: StorageDeviceOpsAction
  abort: boolean
status:
  phase: StorageDeviceOpsPhase
  step: KubeSnapshot
  deviceStatusBefore: string
  message: string
  observedGeneration: integer
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageDeviceOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StorageDeviceOpsSpec](#storagedeviceopsspec)_ |  |  |  |
| `status` _[StorageDeviceOpsStatus](#storagedeviceopsstatus)_ |  |  |  |


#### StorageDeviceOpsAction

_Underlying type:_ _string_

StorageDeviceOpsAction is the operation a StorageDeviceOps performs.

There is no Add: a device that appears is discovered. There is no bare Remove
either: a removal is a step of Replace and of Migrate, and taking a device out
of the data path without replacing it is Fail.

_Validation:_
- Enum: [Restart Fail CheckHealth]

_Appears in:_
- [StorageDeviceOpsSpec](#storagedeviceopsspec)

| Field | Description |
| --- | --- |
| `Restart` | StorageDeviceOpsActionRestart is the action the kind exists for:<br />recycling one device rather than its node.<br /> |
| `Fail` | StorageDeviceOpsActionFail declares a device untrustworthy and takes it<br />out of the data path for good, so the cluster rebuilds the redundancy it<br />held elsewhere and stops reading from it.<br />It is two calls rather than one: the control plane refuses to fail a<br />device that is still serving, so the device is removed and then failed.<br />The removal alone is reversible and the failure is not, which is why the<br />graph splits them and declares the abort edge on the first.<br /> |
| `CheckHealth` | StorageDeviceOpsActionCheckHealth reads the device's health log now,<br />rather than at the next scheduled read, and records it and its verdict in<br />the device's status.health.smart. It takes the device out of nothing and<br />changes nothing on it: it is the way to confirm a suspicion, or a<br />replacement, without waiting hours for the schedule.<br /> |
| `SelfTest` | These three actions are declared but not accepted: the control plane has<br />no verb for them yet, so an object naming one is refused at admission<br />rather than created and failed.<br /> |
| `Replace` |  |
| `Migrate` |  |


#### StorageDeviceOpsPhase

_Underlying type:_ _string_

StorageDeviceOpsPhase is the operation's own progress.

_Validation:_
- Enum: [Pending Running Succeeded Failed Aborted]

_Appears in:_
- [StorageDeviceOpsStatus](#storagedeviceopsstatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Running` |  |
| `Succeeded` |  |
| `Failed` |  |
| `Aborted` |  |


#### StorageDeviceOpsSpec



StorageDeviceOpsSpec is one operation to perform against one StorageDevice.



_Appears in:_
- [StorageDeviceOps](#storagedeviceops)

_Example:_

```yaml
deviceRef: string
action: StorageDeviceOpsAction
abort: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `deviceRef` _string_ | DeviceRef names the StorageDevice this operation acts on, in this<br />operation's own namespace. The operation never owns its target, because<br />deleting the record of an operation must not delete the device record it<br />operated on. |  | MaxLength: 253 <br />Required: \{\} <br /> |
| `action` _[StorageDeviceOpsAction](#storagedeviceopsaction)_ | Action is the operation to perform. |  | Enum: [Restart Fail CheckHealth] <br />Required: \{\} <br /> |
| `abort` _boolean_ | Abort asks a running operation to stop at its next step and unwind.<br />Each action can be aborted before it has issued anything and not after: a<br />restart the control plane has accepted is one nothing can recall, and a<br />device a failure has already removed is one this operator has no call to<br />put back. The graph declares where the edge exists rather than this field<br />promising one.<br />Setting it is final: an unwind withdrawn midway would resume the forward<br />steps against a partly undone operation, so it cannot be withdrawn. |  | Optional: \{\} <br /> |


#### StorageDeviceOpsStatus



StorageDeviceOpsStatus is the observed state of one device operation.



_Appears in:_
- [StorageDeviceOps](#storagedeviceops)

_Example:_

```yaml
phase: StorageDeviceOpsPhase
step: KubeSnapshot
deviceStatusBefore: string
message: string
observedGeneration: integer
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageDeviceOpsPhase](#storagedeviceopsphase)_ | Phase is the operation's own progress. |  | Enum: [Pending Running Succeeded Failed Aborted] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the running action's state machine. It is<br />persisted before the side effect that step performs. |  | Optional: \{\} <br /> |
| `deviceStatusBefore` _string_ | DeviceStatusBefore is what the control plane reported the device's status<br />to be when the operation took its lock, so a wait can tell the device<br />coming back from its never having gone. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the operation moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation acquired its target's lock. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when it reached a terminal phase. |  | Optional: \{\} <br /> |




#### StorageDevicePhase

_Underlying type:_ _string_

StorageDevicePhase is the operator's own view of a device. Degraded and Failed
are deliberately distinct: a degraded device is serving and should not be,
while a failed one is not serving and the cluster is running with less
redundancy than it thinks until it is replaced.

_Validation:_
- Enum: [Online Degraded Unknown Removed Failed Migrated]

_Appears in:_
- [StorageDeviceStatus](#storagedevicestatus)

| Field | Description |
| --- | --- |
| `Online` |  |
| `Degraded` |  |
| `Unknown` | StorageDevicePhaseUnknown is a device whose node cannot be reached, so its<br />state is not observable rather than bad. A terminal phase is not<br />overwritten by it.<br /> |
| `Removed` |  |
| `Failed` |  |
| `Migrated` | StorageDevicePhaseMigrated is a device taken out of service whose data the<br />control plane has rebuilt onto the node's peers, so the cluster carries no<br />less redundancy for it. It is where the devices of a removed node end up,<br />and like Failed and Removed it is terminal.<br /> |


#### StorageDeviceRole

_Underlying type:_ _string_

StorageDeviceRole is what the device carries. It is decided when the node is
created, by spec.storageNodes.enableJournalDevice, and it is what makes one
device's failure worse than another's.

_Validation:_
- Enum: [Storage Journal]

_Appears in:_
- [StorageDeviceStatus](#storagedevicestatus)

| Field | Description |
| --- | --- |
| `Storage` |  |
| `Journal` |  |


#### StorageDeviceSpec



StorageDeviceSpec identifies the device this object reports on, and carries
nothing else. Everything a user could change about a device is on the node, so
a spec field here would be a second place to set the same thing.



_Appears in:_
- [StorageDevice](#storagedevice)

_Example:_

```yaml
nodeRef: string
deviceID: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nodeRef` _string_ | NodeRef names the StorageNode this device belongs to. The node owns this<br />object by controller reference, so deleting the node deletes its devices.<br />The operator's device mirror writes it when it creates the object. |  | Required: \{\} <br /> |
| `deviceID` _string_ | DeviceID is the control plane's identifier for the device. With NodeRef it<br />is the whole of this object's identity, and the device mirror writes it the<br />same way. |  | Required: \{\} <br /> |


#### StorageDeviceStatus



StorageDeviceStatus is everything observed about the device.



_Appears in:_
- [StorageDevice](#storagedevice)

_Example:_

```yaml
phase: StorageDevicePhase
deviceStatus: string
role: StorageDeviceRole
capacity:
  totalBytes: integer
hardware:
  pciAddress: string
  serialNumber: string
  model: string
  nvmeController: string
clusterID: string
nodeID: string
site: string
remote: boolean
activeOpsRef: string
health:
  performance:
    verdict: DevicePerformanceVerdict
    reason: string
    since: Time
    assessedAt: Time
    latencyMicroseconds: integer
    fleetLatencyMicroseconds: integer
    latencyRatioPercent: integer
    iopsRatioPercent: integer
  smart:
    verdict: DeviceSMARTVerdict
    reason: string
    checkedAt: Time
    source: string
    criticalWarning: integer
    temperatureCelsius: integer
    availableSparePercent: integer
    availableSpareThresholdPercent: integer
    percentageUsed: integer
    mediaErrors: integer
    powerOnHours: integer
    unsafeShutdowns: integer
    smartPassed: boolean
    reallocatedSectors: integer
    pendingSectors: integer
message: string
observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageDevicePhase](#storagedevicephase)_ | Phase is the operator's own view of the device. |  | Enum: [Online Degraded Unknown Removed Failed Migrated] <br />Optional: \{\} <br /> |
| `deviceStatus` _string_ | DeviceStatus is the control plane's own string, in the control plane's<br />spelling, which is why it carries no Enum here. |  | Optional: \{\} <br /> |
| `role` _[StorageDeviceRole](#storagedevicerole)_ | Role is what the device carries. |  | Enum: [Storage Journal] <br />Optional: \{\} <br /> |
| `capacity` _[DeviceCapacity](#devicecapacity)_ | Capacity is how big the device is. What it holds is served as<br />StorageDeviceMetrics instead. |  | Optional: \{\} <br /> |
| `hardware` _[DeviceHardware](#devicehardware)_ | Hardware identifies the part. |  | Optional: \{\} <br /> |
| `clusterID` _string_ | ClusterID and NodeID are the backend ids of the stream this device was<br />last observed on. They are recorded because an object outliving its device<br />has to say which scope's absence would be authoritative before the mirror<br />may delete it; the object's own spec names Kubernetes objects rather than<br />backend ones, so it cannot answer that on its own. |  | Optional: \{\} <br /> |
| `nodeID` _string_ |  |  | Optional: \{\} <br /> |
| `site` _string_ | Site is the sync-replication site of the device's node, copied from the<br />node; empty off a sync cluster. |  | Optional: \{\} <br /> |
| `remote` _boolean_ | Remote marks a device of a stretched cluster's remote node: listed here<br />from the control plane so either site shows every device, and operated on<br />only by its own site. |  | Optional: \{\} <br /> |
| `activeOpsRef` _string_ | ActiveOpsRef names the StorageDeviceOps currently allowed to act on this<br />device, and is empty when none is. It is the operation lock every entity<br />of this group carries, and until StorageDeviceOps exists nothing takes it,<br />so the field is present and always empty. Declaring it now is what lets a<br />reader tell "no operation is running" from "this kind cannot say," and it<br />keeps the lock out of the change that introduces the operations. |  | Optional: \{\} <br /> |
| `health` _[DeviceHealth](#devicehealth)_ | Health is how well the device works: its performance against the fleet<br />and its own health log. It is assessed by the operator rather than<br />reported by the control plane, and a device that is slow or failing<br />raises an alert on the control plane's alerts endpoint as well. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the device moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from. On this kind it moves at most once, since every spec field is fixed<br />when the object is created. |  | Optional: \{\} <br /> |


#### StorageFenceRemediation



StorageFenceRemediation applies the out-of-service taint to a node whose
host the control plane fenced. NodeHealthCheck creates and deletes it.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageFenceRemediation
metadata:
  name: string
spec:
  allowForeignVolumes: boolean
status:
  phase: StorageFenceRemediationPhase
  node: string
  epoch: integer
  taintedAt: Time
  message: string
  conditions:
    - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageFenceRemediation` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StorageFenceRemediationSpec](#storagefenceremediationspec)_ |  |  |  |
| `status` _[StorageFenceRemediationStatus](#storagefenceremediationstatus)_ |  |  |  |


#### StorageFenceRemediationPhase

_Underlying type:_ _string_

StorageFenceRemediationPhase is where a remediation stands.

_Validation:_
- Enum: [Pending Blocked Tainted]

_Appears in:_
- [StorageFenceRemediationStatus](#storagefenceremediationstatus)

| Field | Description |
| --- | --- |
| `Pending` | StorageFenceRemediationPending: the node is not (yet) confirmed fenced by<br />the control plane; nothing applied.<br /> |
| `Blocked` | StorageFenceRemediationBlocked: the node is fenced, but a check refuses the<br />taint (a foreign volume is attached); status.message says which.<br /> |
| `Tainted` | StorageFenceRemediationTainted: the out-of-service taint is on the node.<br /> |


#### StorageFenceRemediationSpec



StorageFenceRemediationSpec is what one remediation does.



_Appears in:_
- [StorageFenceRemediation](#storagefenceremediation)
- [StorageFenceRemediationTemplateResource](#storagefenceremediationtemplateresource)

_Example:_

```yaml
allowForeignVolumes: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `allowForeignVolumes` _boolean_ | AllowForeignVolumes lets the remediation apply the out-of-service taint<br />although a volume of another CSI driver is attached to the node. The<br />taint force-detaches every volume of the node, and only simplyblock<br />volumes are fenced, so by default such a node is left to an administrator. |  | Optional: \{\} <br /> |


#### StorageFenceRemediationStatus



StorageFenceRemediationStatus is the remediation's progress.



_Appears in:_
- [StorageFenceRemediation](#storagefenceremediation)

_Example:_

```yaml
phase: StorageFenceRemediationPhase
node: string
epoch: integer
taintedAt: Time
message: string
conditions:
  - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageFenceRemediationPhase](#storagefenceremediationphase)_ | Phase is where the remediation stands. |  | Enum: [Pending Blocked Tainted] <br />Optional: \{\} <br /> |
| `node` _string_ | Node is the Kubernetes node remediated. |  | Optional: \{\} <br /> |
| `epoch` _integer_ | Epoch is the arbiter's epoch of the host fence the taint was applied for. |  | Optional: \{\} <br /> |
| `taintedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | TaintedAt is when the out-of-service taint was applied. |  | Optional: \{\} <br /> |
| `message` _string_ | Message explains a Pending or Blocked phase. |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions are Processing and Succeeded, which NodeHealthCheck reads. |  | Optional: \{\} <br /> |


#### StorageFenceRemediationTemplate



StorageFenceRemediationTemplate is what a NodeHealthCheck names as its
remediationTemplate to remediate storage-fenced nodes.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageFenceRemediationTemplate
metadata:
  name: string
spec:
  template:
    spec:
      allowForeignVolumes: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageFenceRemediationTemplate` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StorageFenceRemediationTemplateSpec](#storagefenceremediationtemplatespec)_ |  |  |  |


#### StorageFenceRemediationTemplateResource



StorageFenceRemediationTemplateResource is the remediation NodeHealthCheck
creates from a template.



_Appears in:_
- [StorageFenceRemediationTemplateSpec](#storagefenceremediationtemplatespec)

_Example:_

```yaml
spec:
  allowForeignVolumes: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `spec` _[StorageFenceRemediationSpec](#storagefenceremediationspec)_ |  |  |  |


#### StorageFenceRemediationTemplateSpec



StorageFenceRemediationTemplateSpec holds the template, in the shape every
NodeHealthCheck external remediation template has.



_Appears in:_
- [StorageFenceRemediationTemplate](#storagefenceremediationtemplate)

_Example:_

```yaml
template:
  spec:
    allowForeignVolumes: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `template` _[StorageFenceRemediationTemplateResource](#storagefenceremediationtemplateresource)_ |  |  |  |


#### StorageGroupBackup



StorageGroupBackup is one backup of a whole consistency group, taken on
demand: one crash-consistent generation, every member backed up, committed as
one unit. The member copies are recorded as StorageBackups beside it.
Deleting it deletes no copy and no record.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageGroupBackup
metadata:
  name: string
spec:
  source:
    consistencyGroupName: string
status:
  phase: StorageGroupBackupPhase
  message: string
  clusterID: string
  groupBackupID: string
  generation: integer
  memberCount: integer
  members:
    - backupID: string
      backupName: string
      claimName: string
      lvolName: string
      phase: StorageBackupPhase
  size: integer
  completedAt: Time
  conditions:
    - Condition
  observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageGroupBackup` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  | Optional: \{\} <br /> |
| `spec` _[StorageGroupBackupSpec](#storagegroupbackupspec)_ | spec names the consistency group to back up |  | Required: \{\} <br /> |
| `status` _[StorageGroupBackupStatus](#storagegroupbackupstatus)_ | status defines the observed state of StorageGroupBackup |  | Optional: \{\} <br /> |


#### StorageGroupBackupPhase

_Underlying type:_ _string_

StorageGroupBackupPhase is where a group backup taken on demand has got to.
Available is the terminal success, as on StorageBackup: what matters is that
the group can be restored, not that the copying finished.

_Validation:_
- Enum: [Pending Creating Available Failed]

_Appears in:_
- [StorageGroupBackupStatus](#storagegroupbackupstatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Creating` |  |
| `Available` |  |
| `Failed` |  |


#### StorageGroupBackupSpec



StorageGroupBackupSpec asks for one group backup.



_Appears in:_
- [StorageGroupBackup](#storagegroupbackup)

_Example:_

```yaml
source:
  consistencyGroupName: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `source` _[GroupBackupSource](#groupbackupsource)_ | Source is the consistency group to back up. |  | Required: \{\} <br /> |


#### StorageGroupBackupStatus



StorageGroupBackupStatus is the observed state of one group backup.



_Appears in:_
- [StorageGroupBackup](#storagegroupbackup)

_Example:_

```yaml
phase: StorageGroupBackupPhase
message: string
clusterID: string
groupBackupID: string
generation: integer
memberCount: integer
members:
  - backupID: string
    backupName: string
    claimName: string
    lvolName: string
    phase: StorageBackupPhase
size: integer
completedAt: Time
conditions:
  - Condition
observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageGroupBackupPhase](#storagegroupbackupphase)_ | Phase is where the group backup has got to. |  | Enum: [Pending Creating Available Failed] <br />Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is, in one sentence. |  | Optional: \{\} <br /> |
| `clusterID` _string_ | ClusterID is the backend cluster the group backup was taken on. |  | Optional: \{\} <br /> |
| `groupBackupID` _string_ | GroupBackupID is the control plane's identifier for the group backup. A<br />StorageBackupOps restores it by naming this object in spec.groupBackupRef. |  | Optional: \{\} <br /> |
| `generation` _integer_ | Generation is the group sequence of the generation that was backed up. |  | Optional: \{\} <br /> |
| `memberCount` _integer_ | MemberCount is how many member copies must complete before the group<br />backup is Available. |  | Optional: \{\} <br /> |
| `members` _[GroupBackupMember](#groupbackupmember) array_ | Members is one entry per member copy. |  | Optional: \{\} <br /> |
| `size` _integer_ | Size is the sum of the member copies' sizes in bytes. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when the last member copy completed. |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions carries Available, which a restore waiting on this object reads. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from. |  | Optional: \{\} <br /> |


#### StorageNetwork



StorageNetwork is one data network a storage node's SPDK pod attaches to
through a NetworkAttachmentDefinition.



_Appears in:_
- [StorageNetworkSpec](#storagenetworkspec)

_Example:_

```yaml
networkAttachmentRef:
  name: string
  addressPool:
    subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
    first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
    last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `networkAttachmentRef` _[NetworkDefinitionReference](#networkdefinitionreference)_ | NetworkAttachmentRef is the Multus NetworkAttachmentDefinition in the<br />namespace of the storage cluster, and the key the nodes' addresses and<br />status use. The pod attaches to it and takes the interface the definition's<br />plugin creates. |  | Required: \{\} <br /> |


#### StorageNetworkSpec



StorageNetworkSpec is how a storage cluster's SPDK pods reach their networks.
The pods are on the host network (spdkOnHostNetwork), or on the pod network
(podNetwork), which Multus data networks may add dedicated interfaces to. The
host network excludes the rest.

A ClusterDeploymentConfig's template embeds this type, and a draft takes any
edit until it is approved, so the update rules are the
StorageNodesSpec's rather than this type's.



_Appears in:_
- [ClusterTemplate](#clustertemplate)
- [DiscoverSpec](#discoverspec)
- [StorageNodesSpec](#storagenodesspec)

_Example:_

```yaml
podNetwork: boolean
spdkOnHostNetwork: boolean
data:
  - networkAttachmentRef:
      name: string
      addressPool:
        subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
        first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
        last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `podNetwork` _boolean_ | PodNetwork puts the SPDK pods on the cluster CNI's network. Alone, the pod's<br />one interface carries the RPC and the data, and a Service in front of the pod<br />is the address peers and clients hold, since the pod's own address changes on<br />every restart. The control plane keeps the Service and the ports it carries.<br />With data networks, the RPC stays on that interface and the data moves to the<br />networks' interfaces, whose addresses are stable, so no Service is kept. |  | Optional: \{\} <br /> |
| `spdkOnHostNetwork` _boolean_ | SpdkOnHostNetwork runs the SPDK pods on the host network, where they bind<br />host NICs. The NICs' names are not stated here, because a fleet's workers<br />do not agree on what their NICs are called: each node names its own in<br />its spec.config.dataInterfaces, which is allowed only in this mode. |  | Optional: \{\} <br /> |
| `data` _[StorageNetwork](#storagenetwork) array_ | Data are the Multus networks the storage nodes serve volumes on, each a<br />NetworkAttachmentDefinition the pod attaches to besides the pod network, which<br />podNetwork must therefore state. |  | MaxItems: 8 <br />Optional: \{\} <br /> |


#### StorageNode



StorageNode is one backend storage node: one SPDK process bound to one NUMA
socket of one Kubernetes worker. One object exists per (workerNode, slot) pair,
owned by the StorageCluster it belongs to.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageNode
metadata:
  name: string
spec:
  clusterRef: string
  nodeSet: string
  workerNode: string
  socketId: string
  nodeIndex: integer
  slot: integer
  config:
    sizing:
      vcpuCount: integer
      minHugePagesSize: string
    spdkImage: string
    spdkImagePullPolicy: PullPolicy
    spdkProxyImage: string
    spdkProxyImagePullPolicy: PullPolicy
    spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
    reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
    journalManager:
      count: integer
      percentPerDevice: integer
    deviceNames:
      - '^([0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]|/dev/[a-zA-Z0-9._:/-]+|[a-zA-Z0-9._-]+)$'
    pcieAllowList:
      - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
    pcieDenyList:
      - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
    pcieModel: string
    driveSizeRange: string
    mgmtInterface: string
    dataInterfaces:
      - string
    failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
    site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
    expand: boolean
  stretched:
    remote: boolean
status:
  phase: StorageNodePhase
  step: KubeSnapshot
  uuid: string
  nodeAddTaskID: string
  status: string
  health: boolean
  hostname: string
  uptime: string
  resources:
    cpu: integer
    memory: string
    volumes: integer
    devices:
      online: integer
      total: integer
    capacity:
      totalBytes: integer
      usedBytes: integer
      sampledAt: Time
  ports:
    management: string
    nvmeof: integer
    lvol: integer
    rpc: integer
  failureDomain: string
  activeOpsRef: string
  spdkImage: string
  spdkProxyImage: string
  desiredSpdkImage: string
  desiredSpdkProxyImage: string
  imagesCurrent: boolean
  latencyMetrics:
    nodeUUID: string
    baselineP50NS: integer
    baselineP99NS: integer
    baselineMeasuredAt: Time
  network:
    - network: string
      interface: string
      assigned: string
      resource: string
      address: string
      hostReachable: boolean
      phase: NodeNetworkPhase
  message: string
  remediation:
    outOfService: boolean
    nodeNotReady: boolean
    storageFencedEpoch: integer
    reportedFenced: boolean
    reportedHostNQNs:
      - string
    observedAt: Time
  conditions:
    - Condition
  observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageNode` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StorageNodeSpec](#storagenodespec)_ |  |  |  |
| `status` _[StorageNodeStatus](#storagenodestatus)_ |  |  |  |


#### StorageNodeCapacity



StorageNodeCapacity is a node's storage occupancy, as the control plane last
measured it.

It carries the same two numbers as a device's capacity, because a node's is the
sum of its devices' and a reader comparing the two should not have to reconcile
different shapes. It is written only when the reading has moved materially: a
sample that changed by a few blocks is not worth an etcd write, and writing
every sample would make the reconciler retrigger itself on its own status
update.



_Appears in:_
- [StorageNodeResources](#storagenoderesources)

_Example:_

```yaml
totalBytes: integer
usedBytes: integer
sampledAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `totalBytes` _integer_ | TotalBytes is the storage the node's devices provide. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `usedBytes` _integer_ | UsedBytes is what they currently hold. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `sampledAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | SampledAt is when the control plane took the reading. It is not when the<br />object was written, and it may be considerably older if metrics collection<br />has stopped. |  | Optional: \{\} <br /> |


#### StorageNodeConfig



StorageNodeConfig is a storage node's complete configuration, copied from the
ClusterDeploymentConfig entry that produced the node. It is a copy rather than a
projection, because that document is ephemeral and nothing reads it once the
node exists.

Most of it is immutable: by marker where a field has no legitimate writer, and
by the validating webhook where it has exactly one.



_Appears in:_
- [StorageNodeSpec](#storagenodespec)

_Example:_

```yaml
sizing:
  vcpuCount: integer
  minHugePagesSize: string
spdkImage: string
spdkImagePullPolicy: PullPolicy
spdkProxyImage: string
spdkProxyImagePullPolicy: PullPolicy
spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
journalManager:
  count: integer
  percentPerDevice: integer
deviceNames:
  - '^([0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]|/dev/[a-zA-Z0-9._:/-]+|[a-zA-Z0-9._-]+)$'
pcieAllowList:
  - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
pcieDenyList:
  - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
pcieModel: string
driveSizeRange: string
mgmtInterface: string
dataInterfaces:
  - string
failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
expand: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `sizing` _[StorageNodeSizing](#storagenodesizing)_ | Sizing is what this node's huge pages and core layout were sized from.<br />Writable by the operator alone. |  | Required: \{\} <br /> |
| `spdkImage` _string_ | SpdkImage overrides the SPDK image the control plane starts for this node,<br />which is what makes a phased image rollout expressible per node. |  | Optional: \{\} <br /> |
| `spdkImagePullPolicy` _[PullPolicy](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#pullpolicy-v1-core)_ | SpdkImagePullPolicy controls when that image is pulled, and defaults to<br />Always because the images this product ships are moving tags.<br />The control plane starts the SPDK pod, not the operator, and its<br />spdk_process_start takes no pull policy: the pod template it renders writes<br />Always itself. So a node states the policy here and the node-add call does<br />not yet carry it, which is a gap the control plane closes rather than this<br />kind. Stating anything but Always is therefore recorded and not yet obeyed. | Always | Enum: [Always Never IfNotPresent] <br />Optional: \{\} <br /> |
| `spdkProxyImage` _string_ | SpdkProxyImage overrides the SPDK proxy image for this node. |  | Optional: \{\} <br /> |
| `spdkProxyImagePullPolicy` _[PullPolicy](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#pullpolicy-v1-core)_ | SpdkProxyImagePullPolicy controls when that image is pulled. It is stated<br />apart from SpdkImagePullPolicy because a node may pin the proxy and follow<br />the SPDK image, and it carries the same not-yet-spent caveat: the template<br />the control plane renders writes Always for both containers. | Always | Enum: [Always Never IfNotPresent] <br />Optional: \{\} <br /> |
| `spdkSystemMemory` _string_ | SpdkSystemMemory is the memory the control plane starts this node's SPDK<br />with, as a size string such as 4G or 512M. It can be raised, because a<br />node whose device count grew legitimately needs more, and who may raise it<br />is decided at admission.<br />Deprecated: the control plane sizes SPDK's memory itself, and the field is<br />removed in the next release. It is still sent when the node is added, so a<br />node that had it raised keeps that memory through a rebuild or a<br />migration, and the node reports a Deprecated condition while it is set. |  | Pattern: `^[0-9]+(G\|GI\|GB\|GiB\|M\|MI\|MB\|MiB\|g\|gi\|gb\|gib\|m\|mi\|mb\|mib)?$` <br />Optional: \{\} <br /> |
| `reservedSystemCPU` _string_ | ReservedSystemCPU is the CPU set held back from SPDK for the system, as a<br />core list such as 0,1 or 0-3.<br />It is per node and not per cluster because it names core ids: 0,1 on a<br />sixteen-core worker and 0,1 on a ninety-six-core worker are different<br />fractions of the machine, and a fleet whose groups differ in core count<br />has no one list that is right for all of them.<br />StorageCluster.spec.storageNodes.reservedSystemCPU is the fleet's value,<br />which the pod carries as an environment variable, and this overrides it<br />for the node that states it.<br />On OpenShift the value reaches the kubelet through a KubeletConfig for<br />the machine config pool rather than through the node alone, so nodes<br />sharing a pool that disagree are writing over one another's pool<br />configuration. It carries no immutability marker, because the CPUs a<br />machine holds back are a tuning decision rather than a layout one, and<br />the webhook that guards spec.config is what decides who may retune<br />them. |  | MaxLength: 63 <br />Pattern: `^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$` <br />Optional: \{\} <br /> |
| `journalManager` _[JournalManagerSpec](#journalmanagerspec)_ | JournalManager tunes the journal manager count and per-device capacity<br />share for this node. Immutable: both are on-disk layout, fixed when the<br />devices were partitioned. |  | Optional: \{\} <br /> |
| `deviceNames` _string array_ | DeviceNames names the devices to use. An entry is a PCI address<br />("0000:5e:00.0") or a device path ("/dev/sdb,") which are the two classes<br />simplyblock accepts as backend storage, and a bare name ("nvme0n1") is read<br />as a path under /dev. One list carries both spellings, and every entry is of<br />the class its cluster declares in StorageCluster.spec.deviceClass: a list<br />mixing the two, or naming the class the cluster is not, is rejected by the<br />StorageNode validating webhook. It is where a node states its devices, and<br />only the operator changes it: a migration adds the drives it bound on the<br />target host, so they survive a later rebuild of the node, and the<br />controller folds the deprecated pcieAllowList into it. The webhook<br />refuses a change from anyone else; an immutability marker would refuse the<br />migration too. |  | items:Pattern: `^([0-9a-fA-F]\{4\}:[0-9a-fA-F]\{2\}:[0-9a-fA-F]\{2\}\.[0-9a-fA-F]\|/dev/[a-zA-Z0-9._:/-]+\|[a-zA-Z0-9._-]+)$` <br />Optional: \{\} <br /> |
| `pcieAllowList` _string array_ | PcieAllowList selects devices by PCI address. Each entry is a PCI address<br />in domain:bus:device.function form, such as 0000:3b:00.0.<br />Deprecated: a node states its devices in deviceNames, and the field is<br />removed in the next release. The StorageNode controller folds it into<br />deviceNames and clears it, which is why it is operator-managed rather<br />than immutable, and until then it is merged into PCI_ALLOWED. A node<br />migrated on a v26.4.0 beta has its target's drives here. |  | items:Pattern: `^[0-9a-fA-F]\{4\}:[0-9a-fA-F]\{2\}:[0-9a-fA-F]\{2\}\.[0-9a-fA-F]$` <br />Optional: \{\} <br /> |
| `pcieDenyList` _string array_ | PcieDenyList excludes devices by PCI address, in the same form as<br />pcieAllowList. It and the two filters below belong to an NVMe cluster:<br />the webhook refuses them on a cluster whose deviceClass is LogicalBlock,<br />because a logical block device has no PCI address to match.<br />Deprecated: removed in the next release. It is still rendered, and the<br />node reports a Deprecated condition while it is set. |  | items:Pattern: `^[0-9a-fA-F]\{4\}:[0-9a-fA-F]\{2\}:[0-9a-fA-F]\{2\}\.[0-9a-fA-F]$` <br />Optional: \{\} <br /> |
| `pcieModel` _string_ | PcieModel filters devices by PCI model string.<br />Deprecated: removed in the next release. It is still rendered, and the<br />node reports a Deprecated condition while it is set. |  | Optional: \{\} <br /> |
| `driveSizeRange` _string_ | DriveSizeRange filters devices by size.<br />Deprecated: removed in the next release. It is still rendered, and the<br />node reports a Deprecated condition while it is set. |  | Optional: \{\} <br /> |
| `mgmtInterface` _string_ | MgmtInterface is the management NIC this node binds. Unset, the cluster's<br />spec.storageNodes.mgmtInterface applies, which is what a node created before<br />the interface was stated per node carries. |  | Optional: \{\} <br /> |
| `dataInterfaces` _string array_ | DataInterfaces are the host NICs this node serves data on, for a cluster<br />whose data network is a hostInterface. Unset, the cluster's<br />spec.storageNodes.dataInterfaces applies. |  | Optional: \{\} <br /> |
| `failureDomain` _string_ | FailureDomain is the label of the fault group this node belongs to<br />such as rack-b, naming the physical grouping it shares with its peers rather<br />than indexing it. Required when the cluster has enableFailureDomains set,<br />and provisioning is held with a FailureDomainMissing event until it is<br />present. Immutable once set, which is what makes it fillable later and then<br />frozen: chunk placement was computed from it.<br />The value takes the shape of a Kubernetes label value, because that is what<br />it is seeded from where a cluster carries topology labels at all. |  | MaxLength: 63 <br />Pattern: `^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$` <br />Optional: \{\} <br /> |
| `site` _string_ | Site is the replication site this node belongs to, one of the cluster's two<br />sites, copied from the ClusterDeploymentConfig node group that produced the<br />node. Required when the cluster has enableSyncReplication=true. Immutable: a<br />host sits entirely on one site for the cluster's life. |  | MaxLength: 63 <br />Pattern: `^[A-Za-z0-9][A-Za-z0-9._-]\{0,62\}$` <br />Optional: \{\} <br /> |
| `expand` _boolean_ | Expand marks this node as an addition to an already-active cluster, which<br />the control plane reads as a request to rebalance onto it rather than to<br />treat it as part of an initial layout. Immutable once set: it describes how<br />the node joined rather than what it is. |  | Optional: \{\} <br /> |


#### StorageNodeDevices



StorageNodeDevices counts the NVMe devices on a node and how many of them are
online. It is a summary rather than an inventory: per-device capacity, health,
and conditions belong to StorageDevice.

Neither field takes omitempty. Zero online devices is the condition worth
seeing, and a field that disappears at zero would report it as nothing at all. A
node the control plane has not reported on is the absent parent instead.



_Appears in:_
- [StorageNodeResources](#storagenoderesources)

_Example:_

```yaml
online: integer
total: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `online` _integer_ | Online is how many of the node's devices the control plane reports as<br />usable. |  | Minimum: 0 <br /> |
| `total` _integer_ | Total is how many devices the node has. |  | Minimum: 0 <br /> |


#### StorageNodeOps



StorageNodeOps is a single operation performed against one StorageNode. It runs
to a terminal phase and stays afterward as the audit record of what was done, to
which node, with which parameters, and how it ended.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageNodeOps
metadata:
  name: string
spec:
  nodeRef: string
  action: StorageNodeOpsAction
  abort: boolean
  force: boolean
  reattachVolume: boolean
  migrate:
    targetWorkerNode: string
    newSsdPcie:
      - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
  remove:
    systemVolumeFilterRegex: string
status:
  phase: StorageNodeOpsPhase
  removal:
    nodeStatus: string
    devices:
      string: string
    lastProgressTime: Time
    prepareAttempts: integer
    lastPrepareTime: Time
  step: KubeSnapshot
  message: string
  drain:
    volumesTotal: integer
    volumesMigrated: integer
  observedGeneration: integer
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageNodeOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StorageNodeOpsSpec](#storagenodeopsspec)_ |  |  |  |
| `status` _[StorageNodeOpsStatus](#storagenodeopsstatus)_ |  |  |  |


#### StorageNodeOpsAction

_Underlying type:_ _string_

StorageNodeOpsAction is the operation a StorageNodeOps performs. Values are
PascalCase, which is the casing every enum this API group defines carries;
v1alpha1 spelled them lowercase, and the conversion maps between the two.

_Validation:_
- Enum: [Shutdown Restart Suspend Resume Remove Migrate HostMaintenance]

_Appears in:_
- [StorageNodeOpsSpec](#storagenodeopsspec)

| Field | Description |
| --- | --- |
| `Shutdown` |  |
| `Restart` |  |
| `Suspend` |  |
| `Resume` |  |
| `Remove` |  |
| `Migrate` |  |
| `HostMaintenance` | StorageNodeOpsActionHostMaintenance takes a node down deliberately so that<br />its Kubernetes worker can be drained and rebooted, then brings it back. The<br />operator raises it when it sees the worker cordoned, and a user creating<br />one by hand behaves identically.<br /> |


#### StorageNodeOpsPhase

_Underlying type:_ _string_

StorageNodeOpsPhase is the operation's own progress. Aborted is terminal and
distinct from Failed, because a canceled operation did not go wrong.

_Validation:_
- Enum: [Pending Running Succeeded Failed Aborted]

_Appears in:_
- [StorageNodeOpsStatus](#storagenodeopsstatus)

| Field | Description |
| --- | --- |
| `Pending` | StorageNodeOpsPhasePending: the operation holds no lock and has issued<br />nothing.<br /> |
| `Running` | StorageNodeOpsPhaseRunning: it holds its node's lock and its first side<br />effect may have been issued.<br /> |
| `Succeeded` |  |
| `Failed` |  |
| `Aborted` | StorageNodeOpsPhaseAborted: called off rather than gone wrong. A drain an<br />administrator stops after an hour reported as Failed would sit in the same<br />bucket as one the control plane rejected.<br /> |


#### StorageNodeOpsSpec



StorageNodeOpsSpec is one operation to perform against one StorageNode.



_Appears in:_
- [StorageNodeOps](#storagenodeops)

_Example:_

```yaml
nodeRef: string
action: StorageNodeOpsAction
abort: boolean
force: boolean
reattachVolume: boolean
migrate:
  targetWorkerNode: string
  newSsdPcie:
    - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
remove:
  systemVolumeFilterRegex: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nodeRef` _string_ | NodeRef names the StorageNode this operation acts on. The operation never<br />owns its target, because deleting the record of an operation must not delete<br />the node it operated on. |  | Required: \{\} <br /> |
| `action` _[StorageNodeOpsAction](#storagenodeopsaction)_ | Action is the operation to perform. |  | Enum: [Shutdown Restart Suspend Resume Remove Migrate HostMaintenance] <br />Required: \{\} <br /> |
| `abort` _boolean_ | Abort asks a running operation to stop at its next step and unwind. It is<br />the only mutable field on this spec, because it is the only thing about an<br />operation that can legitimately be decided after it started; the rules on<br />this type freeze every parameter block and flag. Whether an<br />abort is expressible from the current step is declared by that action's<br />graph rather than checked here.<br />Setting it is final: an unwind withdrawn midway would resume the forward<br />steps against a partly undone operation, so it cannot be withdrawn. |  | Optional: \{\} <br /> |
| `force` _boolean_ | Force passes the control plane's force flag where the action supports it.<br />Migrate defaults it to true, because the control plane rejects a non-forced<br />restart of a node that is not already offline. |  | Optional: \{\} <br /> |
| `reattachVolume` _boolean_ | ReattachVolume asks the control plane to reattach this node's volumes as<br />part of a restart. Applies to Restart, Migrate, and HostMaintenance. |  | Optional: \{\} <br /> |
| `migrate` _[MigrateSpec](#migratespec)_ | Migrate parameterizes action Migrate and is ignored by the others. |  | Optional: \{\} <br /> |
| `remove` _[RemoveSpec](#removespec)_ | Remove parameterizes action Remove and is ignored by the others. |  | Optional: \{\} <br /> |


#### StorageNodeOpsStatus



StorageNodeOpsStatus is the observed state of one node operation.



_Appears in:_
- [StorageNodeOps](#storagenodeops)

_Example:_

```yaml
phase: StorageNodeOpsPhase
removal:
  nodeStatus: string
  devices:
    string: string
  lastProgressTime: Time
  prepareAttempts: integer
  lastPrepareTime: Time
step: KubeSnapshot
message: string
drain:
  volumesTotal: integer
  volumesMigrated: integer
observedGeneration: integer
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageNodeOpsPhase](#storagenodeopsphase)_ | Phase is the operation's own progress. |  | Enum: [Pending Running Succeeded Failed Aborted] <br />Optional: \{\} <br /> |
| `removal` _[RemovalStatus](#removalstatus)_ | Removal is the control plane's progress through the removal, written by<br />a Remove while it waits in AwaitingRemoval. |  | Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the running action's state machine. The value is<br />one of the steps the running action declares. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as the<br />operation moves, and never a log. |  | Optional: \{\} <br /> |
| `drain` _[DrainStatus](#drainstatus)_ | Drain is the drain's progress over the node's volumes, set only for action<br />Remove. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation acquired its target's lock. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when it reached a terminal phase. |  | Optional: \{\} <br /> |




#### StorageNodePhase

_Underlying type:_ _string_

StorageNodePhase is where the operator has got to with this node. The first two
values are the operator's own provisioning path; the rest are its reading of the
lifecycle status.status carries in the control plane's own spelling.

_Validation:_
- Enum: [Pending Provisioning Online Removing Removed Offline Degraded Failed]

_Appears in:_
- [StorageNodeStatus](#storagenodestatus)

| Field | Description |
| --- | --- |
| `Pending` | StorageNodePhasePending: the object exists and no slot has been claimed<br />for it yet.<br /> |
| `Provisioning` | StorageNodePhaseProvisioning: the provisioning machine is running.<br /> |
| `Online` | StorageNodePhaseOnline: the control plane reports the node online and<br />carrying its share.<br /> |
| `Removing` | StorageNodePhaseRemoving: the control plane is removing the node, from the<br />removal being accepted until its devices and volumes have moved off.<br /> |
| `Removed` | StorageNodePhaseRemoved: the control plane has removed the node. It is the<br />last phase a node reaches, and nothing brings it back into service.<br /> |
| `Offline` | StorageNodePhaseOffline: out of service and reachable, which is where<br />Shutdown, Suspend, and a host maintenance window leave it.<br /> |
| `Degraded` | StorageNodePhaseDegraded: serving with less than its devices, which is the<br />node-level half of what StorageDevice reports per device.<br /> |
| `Failed` | StorageNodePhaseFailed: unreachable, timed out, or provisioning that will<br />not complete.<br /> |


#### StorageNodePorts



StorageNodePorts groups the addresses and ports a node listens on.



_Appears in:_
- [StorageNodeStatus](#storagenodestatus)

_Example:_

```yaml
management: string
nvmeof: integer
lvol: integer
rpc: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `management` _string_ | Management is the management IP address of the node. |  | Optional: \{\} <br /> |
| `nvmeof` _integer_ | The NVMe-oF fabric port. |  | Optional: \{\} <br /> |
| `lvol` _integer_ | Lvol is the logical-volume subsystem port. |  | Optional: \{\} <br /> |
| `rpc` _integer_ | Rpc is the RPC and management API port. |  | Optional: \{\} <br /> |


#### StorageNodeReference



StorageNodeReference locates a StorageNode from a cluster-scoped object.

Every other reference in this API group is a bare string, which works because
both objects are namespaced and a name means the same namespace. A
cluster-scoped object has no namespace for a bare name to mean, and two
clusters in two namespaces may each hold a node called worker-3, so this one
carries both — for the same reason pv.spec.claimRef does in core Kubernetes.



_Appears in:_
- [MigrateVolumeSpec](#migratevolumespec)

_Example:_

```yaml
namespace: string
name: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `namespace` _string_ | Namespace is where the StorageNode lives, which is the namespace of the<br />StorageCluster that owns it. |  | Required: \{\} <br /> |
| `name` _string_ | Name is the StorageNode object's name. |  | Required: \{\} <br /> |


#### StorageNodeResources



StorageNodeResources groups the compute and storage figures the control plane
reports for a node.



_Appears in:_
- [StorageNodeStatus](#storagenodestatus)

_Example:_

```yaml
cpu: integer
memory: string
volumes: integer
devices:
  online: integer
  total: integer
capacity:
  totalBytes: integer
  usedBytes: integer
  sampledAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `cpu` _integer_ | CPU is the number of SPDK cores allocated to this node. |  | Optional: \{\} <br /> |
| `memory` _string_ | Memory is the SPDK memory allocation the control plane reports. |  | Optional: \{\} <br /> |
| `volumes` _integer_ | Volumes is the current number of logical volumes on this node. |  | Optional: \{\} <br /> |
| `devices` _[StorageNodeDevices](#storagenodedevices)_ | Devices summarizes the node's NVMe devices. Absent until the control plane<br />has reported, which is what tells a node that has not reported from one that<br />genuinely has no devices. |  | Optional: \{\} <br /> |
| `capacity` _[StorageNodeCapacity](#storagenodecapacity)_ | Capacity is how much of the node's storage is in use, summed over its<br />devices. It is a measurement rather than a declaration, so it is absent<br />until something has measured it, and it lags reality by the interval at<br />which the control plane's metrics are scraped. |  | Optional: \{\} <br /> |


#### StorageNodeSizing



StorageNodeSizing is what this node's SPDK core layout and huge-page floor were
sized from. It is stamped from StorageCluster.spec when the node is created and
is equal across the fleet in steady state; a rolling hardware upgrade is what
makes two nodes differ, and only for as long as the roll takes. The StorageNode
validating webhook admits a change from the operator and rejects it from
everyone else, because unmanaged divergence is what stops the control plane
placing erasure-coding chunks evenly.

The cluster's maxSubsystemCount is not copied in here. It bounds how many
volumes a node can serve rather than describing the host the node runs on, so
it is the same for every node of a cluster and is read from the cluster when the
node's configuration is generated.



_Appears in:_
- [StorageNodeConfig](#storagenodeconfig)

_Example:_

```yaml
vcpuCount: integer
minHugePagesSize: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `vcpuCount` _integer_ | VCPUCount is the number of vCPUs allocated to SPDK on this node, as an<br />explicit core count rather than a percentage. |  | Minimum: 4 <br />Required: \{\} <br /> |
| `minHugePagesSize` _string_ | MinHugePagesSize is the smallest huge-page allocation this node makes, as a<br />size string such as 100G or 1T, where a bare number is gigabytes. It is a<br />floor rather than a limit: the effective allocation is the larger of this<br />value and the minimum the node's device and subsystem count requires. |  | Optional: \{\} <br /> |


#### StorageNodeSpec



StorageNodeSpec is the desired state of one backend storage node, meaning one
SPDK process bound to one NUMA socket of one Kubernetes worker.



_Appears in:_
- [StorageNode](#storagenode)

_Example:_

```yaml
clusterRef: string
nodeSet: string
workerNode: string
socketId: string
nodeIndex: integer
slot: integer
config:
  sizing:
    vcpuCount: integer
    minHugePagesSize: string
  spdkImage: string
  spdkImagePullPolicy: PullPolicy
  spdkProxyImage: string
  spdkProxyImagePullPolicy: PullPolicy
  spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
  reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
  journalManager:
    count: integer
    percentPerDevice: integer
  deviceNames:
    - '^([0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]|/dev/[a-zA-Z0-9._:/-]+|[a-zA-Z0-9._-]+)$'
  pcieAllowList:
    - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
  pcieDenyList:
    - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
  pcieModel: string
  driveSizeRange: string
  mgmtInterface: string
  dataInterfaces:
    - string
  failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
  site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
  expand: boolean
stretched:
  remote: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `clusterRef` _string_ | ClusterRef names the StorageCluster this node belongs to. The cluster also<br />owns this object by controller reference, so deleting the cluster deletes<br />its nodes.<br />Bounded at what a StorageCluster name may be, since a longer value names<br />nothing that can exist. |  | MaxLength: 63 <br />Required: \{\} <br /> |
| `nodeSet` _string_ | NodeSet is the name of the group in ClusterDeploymentConfig.nodeSets[] this<br />node was declared under. It is a label rather than a reference: nothing is<br />fetched by it, and it exists so that a node can be traced back to the<br />document that produced it. |  | Optional: \{\} <br /> |
| `workerNode` _string_ | WorkerNode is the Kubernetes worker hostname this node runs on. It is not<br />immutable, because a migration re-points it, but a change made by anything<br />outside the operator's namespace is rejected. Required for every node of<br />this site; a remote node (stretched.remote) runs on no worker of this<br />cluster and leaves it empty. |  | Optional: \{\} <br /> |
| `socketId` _string_ | SocketID is the NUMA socket this node is bound to, as declared in the node<br />set's socket list, so 0 or 1. With NodeIndex it decomposes Slot into the<br />pair a person reads; nothing but a print column consumes either.<br />It is not marked immutable, because where a node sits is a fact about the<br />host it runs on and a relocation moves it: the target worker's free socket<br />is not necessarily the source's. The StorageNode validating webhook<br />rejects a change made by an identity outside the operator's namespace,<br />which is the same treatment WorkerNode takes and for the same reason. |  | Optional: \{\} <br /> |
| `nodeIndex` _integer_ | NodeIndex is the position among the nodes sharing this socket, in<br />0..nodesPerSocket-1. See SocketID, whose guard it shares. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `slot` _integer_ | Slot is which storage-node slot on this worker the object occupies, counted<br />from zero. A worker runs one node per socket per nodesPerSocket, and the<br />slot is the position among them. It is the identity the operator keys on:<br />the topology label the CSI driver reads is<br />storage.simplyblock.io/storage-node-uuid.<clusterUUID>.<slot>, and the slot<br />outlives the node filling it, because only the UUID behind it changes when a<br />node is replaced or relocated. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `config` _[StorageNodeConfig](#storagenodeconfig)_ | Config is this node's complete configuration, copied from the<br />ClusterDeploymentConfig entry that produced it. It is a copy rather than a<br />projection, because that document is ephemeral: nothing reads it once the<br />node exists, deleting it changes nothing, and editing it reaches only nodes<br />created afterward. |  | Required: \{\} <br /> |
| `stretched` _[StretchedNodeSpec](#stretchednodespec)_ | Stretched marks a node of a stretched cluster that is listed here but<br />belongs to the other site. Unset on every node of this site and on a<br />standalone cluster. Cannot be added or removed after creation. |  | Optional: \{\} <br /> |


#### StorageNodeStatus



StorageNodeStatus is the observed state of one storage node.



_Appears in:_
- [StorageNode](#storagenode)

_Example:_

```yaml
phase: StorageNodePhase
step: KubeSnapshot
uuid: string
nodeAddTaskID: string
status: string
health: boolean
hostname: string
uptime: string
resources:
  cpu: integer
  memory: string
  volumes: integer
  devices:
    online: integer
    total: integer
  capacity:
    totalBytes: integer
    usedBytes: integer
    sampledAt: Time
ports:
  management: string
  nvmeof: integer
  lvol: integer
  rpc: integer
failureDomain: string
activeOpsRef: string
spdkImage: string
spdkProxyImage: string
desiredSpdkImage: string
desiredSpdkProxyImage: string
imagesCurrent: boolean
latencyMetrics:
  nodeUUID: string
  baselineP50NS: integer
  baselineP99NS: integer
  baselineMeasuredAt: Time
network:
  - network: string
    interface: string
    assigned: string
    resource: string
    address: string
    hostReachable: boolean
    phase: NodeNetworkPhase
message: string
remediation:
  outOfService: boolean
  nodeNotReady: boolean
  storageFencedEpoch: integer
  reportedFenced: boolean
  reportedHostNQNs:
    - string
  observedAt: Time
conditions:
  - Condition
observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageNodePhase](#storagenodephase)_ | Phase is the operator's own view of this node, and the field its<br />provisioning branches on. |  | Enum: [Pending Provisioning Online Removing Removed Offline Degraded Failed] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the provisioning machine. The value is one of the<br />steps that machine declares. |  | Optional: \{\} <br /> |
| `uuid` _string_ | UUID is the backend node UUID. Empty means the node has neither been<br />provisioned nor adopted, and non-empty means steady state. |  | Optional: \{\} <br /> |
| `nodeAddTaskID` _string_ | NodeAddTaskID is the control-plane task the last add of this node created. It is how<br />a node that is still being added reads why its own add is failing. |  | Optional: \{\} <br /> |
| `status` _string_ | Status is the lifecycle the control plane reports: online, suspended,<br />offline, in_creation, in_restart, in_shutdown, unreachable, or timeout. The<br />values are the control plane's, which is why they are neither PascalCase nor<br />constrained by an Enum here. |  | Optional: \{\} <br /> |
| `health` _boolean_ | Health is the health flag the control plane reports. |  | Optional: \{\} <br /> |
| `hostname` _string_ | Hostname is the node hostname as the control plane reports it. |  | Optional: \{\} <br /> |
| `uptime` _string_ | Uptime is the node uptime as the control plane reports it. |  | Optional: \{\} <br /> |
| `resources` _[StorageNodeResources](#storagenoderesources)_ | Resources groups the reported compute and storage figures. |  | Optional: \{\} <br /> |
| `ports` _[StorageNodePorts](#storagenodeports)_ | Ports groups the reported addresses and ports. |  | Optional: \{\} <br /> |
| `failureDomain` _string_ | FailureDomain is the failure-domain label the control plane actually<br />assigned, which is not necessarily the one spec.config.failureDomain<br />requested. |  | Optional: \{\} <br /> |
| `activeOpsRef` _string_ | ActiveOpsRef names the StorageNodeOps currently allowed to touch this node.<br />Empty when none is running. |  | Optional: \{\} <br /> |
| `spdkImage` _string_ | SpdkImage is the SPDK image the control plane reports it starts this node<br />with. Empty when the control plane does not report one. |  | Optional: \{\} <br /> |
| `spdkProxyImage` _string_ | SpdkProxyImage is the SPDK proxy image the control plane reports for this<br />node. |  | Optional: \{\} <br /> |
| `desiredSpdkImage` _string_ | DesiredSpdkImage is the SPDK image this node should run: its own<br />spec.config.spdkImage, else its cluster's spec.storageNodes.spdkImage,<br />else the control plane's default. Every restart the operator requests<br />carries it. |  | Optional: \{\} <br /> |
| `desiredSpdkProxyImage` _string_ | DesiredSpdkProxyImage is the SPDK proxy image this node should run,<br />resolved like DesiredSpdkImage. |  | Optional: \{\} <br /> |
| `imagesCurrent` _boolean_ | ImagesCurrent is true when the node runs its desired images and false<br />when it does not, so a restart is due. Unset when the control plane<br />reports no images and the answer is unknown. |  | Optional: \{\} <br /> |
| `latencyMetrics` _[NodeLatencyMetrics](#nodelatencymetrics)_ | LatencyMetrics holds the fio-measured NVMe-oF baseline the volume<br />rebalancer reads. |  | Optional: \{\} <br /> |
| `network` _[NodeNetworkStatus](#nodenetworkstatus) array_ | Network records, per storage network, what the node's SPDK pod reported<br />and whether the attachment matches the declaration. A node on the host<br />network has no entries. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as the<br />node moves, and never a log. |  | Optional: \{\} <br /> |
| `remediation` _[NodeRemediationStatus](#noderemediationstatus)_ | Remediation is what Kubernetes knows about this node's host, reported<br />for the two-node arbiter as positive fencing evidence. |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions are the node's standard conditions. Deprecated is True while<br />the spec sets a field that is removed in the next release, and names<br />them. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |




#### StorageNodesSpec



StorageNodesSpec is the Kubernetes workload every storage node in the cluster
runs as: a DaemonSet, a headless Service and its EndpointSlices, a serving
certificate, a ServiceAccount, and the ConfigMap the init container reads its
per-node configuration out of.

Every field here is cluster-uniform by construction, because a DaemonSet is one
object for every node it schedules and its pod template cannot differ per node.
What can differ is in StorageNode.spec.config: the two images, the SPDK system
memory, and the sizing block, which are per node precisely so that an image
rollout and a hardware re-size can walk the fleet one machine at a time.



_Appears in:_
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
image: ImageReference
imagePullPolicy: PullPolicy
spdkImage: ImageReference
spdkProxyImage: ImageReference
mgmtInterface: string
dataInterfaces:
  - string
network:
  podNetwork: boolean
  spdkOnHostNetwork: boolean
  data:
    - networkAttachmentRef:
        name: string
        addressPool:
          subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
          first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
          last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
socketsToUse:
  - string
nodesPerSocket: integer
nodeProvisioningBudget: integer
enableJournalDevice: boolean
enableFormat4K: boolean
enableBlockFormat: boolean
enableCpuTopology: boolean
reservedSystemCPU: string
enableKubeletConfiguration: boolean
ubuntuHost: boolean
talos: boolean
talosctlImage: string
talosMachineConfig: TalosMachineConfigMode
openshift:
  machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
tolerations:
  - Toleration
containerResources: ResourceRequirements
initContainerResources: ResourceRequirements
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `image` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Image is the storage-node container image. Defaults to the ControlPlane<br />singleton's spec.image when unset, so a deployment states the version once.<br />A pin takes precedence over the ControlPlane's image, so it stays<br />editable: changing it moves the nodes to another release, and clearing<br />it hands the version back to the ControlPlane. |  | Optional: \{\} <br /> |
| `imagePullPolicy` _[PullPolicy](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#pullpolicy-v1-core)_ | ImagePullPolicy controls when that image is pulled. It defaults to Always<br />for the reason SimplyblockDriver's does: the images this product ships are<br />moving tags, so a node brought up after a release that kept IfNotPresent<br />would run whatever its kubelet already held. The workload builder has<br />always meant this and falls back to Always for an unset policy, a fallback<br />the schema default means it never reaches. | Always | Enum: [Always Never IfNotPresent] <br />Optional: \{\} <br /> |
| `spdkImage` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | SpdkImage is the SPDK image every storage node of this cluster runs,<br />unless the node's own spec.config.spdkImage overrides it. Unset follows<br />the control plane's default SPDK image (status.defaultSpdkImage), so a<br />cluster that states no image moves with its control plane. A change takes<br />effect at each node's next restart, and nothing restarts a node because<br />it changed. |  | Optional: \{\} <br /> |
| `spdkProxyImage` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | SpdkProxyImage is the SPDK proxy image every storage node of this cluster<br />runs, unless the node's own spec.config.spdkProxyImage overrides it. It<br />resolves like SpdkImage, against status.defaultSpdkProxyImage. |  | Optional: \{\} <br /> |
| `mgmtInterface` _string_ | MgmtInterface is the management network interface storage nodes bind. |  | Optional: \{\} <br /> |
| `dataInterfaces` _string array_ | DataInterfaces are the data-plane network interfaces. |  | Optional: \{\} <br /> |
| `network` _[StorageNetworkSpec](#storagenetworkspec)_ | Network states the networks the storage nodes' SPDK pods attach to, as<br />references to networks rather than interface names. It replaces<br />dataInterfaces, which are allowed only with network.spdkOnHostNetwork. The<br />management interface is still mgmtInterface. It is set when the cluster is created and never added,<br />changed, or removed afterward: the control plane resolves a node's networks<br />when it adds the node and does not revisit them, and a cluster created<br />without it keeps its pods on the host network. |  | Optional: \{\} <br /> |
| `socketsToUse` _string array_ | SocketsToUse restricts deployment to selected NUMA sockets. Empty means<br />socket 0 alone. |  | Optional: \{\} <br /> |
| `nodesPerSocket` _integer_ | NodesPerSocket is how many storage nodes run per NUMA socket. | 1 | Minimum: 1 <br />Optional: \{\} <br /> |
| `nodeProvisioningBudget` _integer_ | NodeProvisioningBudget limits how many workers may be in the node-add<br />process at once, counted by distinct worker rather than by object so that a<br />two-socket host consumes one slot. Workers hosting a FoundationDB pod are<br />always sequential regardless of this value, because a node add reboots the<br />host and two simultaneous FoundationDB reboots reduce the control plane's<br />own fault tolerance. | 1 | Minimum: 1 <br />Optional: \{\} <br /> |
| `enableJournalDevice` _boolean_ | EnableJournalDevice dedicates the smallest NVMe device on each node to the<br />journal manager, instead of carving a journal partition out of every<br />device. For logical block devices it dedicates the smallest device of<br />each node instead of carving one journal partition out of it (the<br />default journal split). |  | Optional: \{\} <br /> |
| `enableFormat4K` _boolean_ | EnableFormat4K formats NVMe devices to a 4K block size where the device<br />supports it. |  | Optional: \{\} <br /> |
| `enableBlockFormat` _boolean_ | EnableBlockFormat wipes the partition tables and filesystem signatures<br />from this cluster's logical block devices, so that a disk carrying<br />something already becomes one a storage node can take.<br />It is the block class's half of the document's enableDriveFormat, and a<br />separate field because it is a separate operation on a separate channel:<br />EnableFormat4K is a reformat the control plane performs at node-add, and<br />this is a wipefs node_configure.py performs on the worker before the node<br />is added at all. A block device's block size is fixed by the drive, so<br />there is no reformat to ask for, and an NVMe controller is handed to SPDK<br />whole, so there are no signatures to wipe. Neither operation is available<br />in the other's class.<br />Destructive, and immutable for the reason the other is: it describes what<br />was done to the disks a fleet was built on. |  | Optional: \{\} <br /> |
| `enableCpuTopology` _boolean_ | EnableCpuTopology turns on topology-aware CPU assignment. |  | Optional: \{\} <br /> |
| `reservedSystemCPU` _string_ | ReservedSystemCPU is the CPU set held back from SPDK for system workloads. |  | Optional: \{\} <br /> |
| `enableKubeletConfiguration` _boolean_ | EnableKubeletConfiguration lets the storage node apply the kubelet<br />configuration changes it needs. Off by default, which is the behavior the<br />retired skipKubeletConfiguration expressed by being set. |  | Optional: \{\} <br /> |
| `ubuntuHost` _boolean_ | UbuntuHost states that the worker's host OS is Ubuntu, which changes how<br />the node configures huge pages and the kernel modules it loads. |  | Optional: \{\} <br /> |
| `talos` _boolean_ | Talos states that the workers run Talos Linux: an immutable host with no<br />shell, which the node therefore never touches directly. It reserves the<br />huge pages a worker needs through the Talos API instead, and skips the<br />host-configuration Jobs that would nsenter into the host. The expansion<br />sets it from spec.environment, as it sets OpenShift; the node agent reads<br />it as TALOS_CLUSTER. |  | Optional: \{\} <br /> |
| `talosctlImage` _string_ | TalosctlImage is the talosctl image the node runs as a Job on a Talos<br />worker to reach its Talos API. Empty keeps the node agent's own default;<br />a deployment pins it to the cluster's Talos minor, or to a mirror on an<br />air-gapped site. It is spec.images.talosctl on the deployment config. |  | Optional: \{\} <br /> |
| `talosMachineConfig` _[TalosMachineConfigMode](#talosmachineconfigmode)_ | TalosMachineConfig is who writes a Talos worker's machine config: the<br />huge-page pool (machine.sysfs) and the kubelet's CPU topology<br />(machine.kubelet.extraConfig). Preprovisioned, the default, is the<br />cluster's operator, before the node is added: the node verifies both,<br />applies nothing, and fails the add with the patch to apply, so no Talos<br />API credentials exist in the namespace. Managed is the node itself,<br />through the Talos API as talosctl Jobs, which needs the os:admin Secret<br />the Talos API access feature issues. Read only when Talos is stated; the<br />node agent reads it as TALOS_MACHINE_CONFIG. |  | Enum: [Preprovisioned Managed] <br />Optional: \{\} <br /> |
| `openshift` _[OpenShiftSpec](#openshiftspec)_ | OpenShift is what this deployment states because it runs on OpenShift,<br />and its presence is that statement. See OpenShiftSpec. |  | Optional: \{\} <br /> |
| `tolerations` _[Toleration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#toleration-v1-core) array_ | Tolerations are applied to the storage-node pods. |  | Optional: \{\} <br /> |
| `containerResources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ | ContainerResources sets requests and limits for the storage-node container.<br />Unset enforces no limits. |  | Optional: \{\} <br /> |
| `initContainerResources` _[ResourceRequirements](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#resourcerequirements-v1-core)_ | InitContainerResources does the same for the init container. |  | Optional: \{\} <br /> |


#### StoragePool



StoragePool carves a StorageCluster into a unit with its own capacity limit
and QoS ceilings, and it is what a StorageClass is assigned to. It is
therefore the join between the storage administrator's world and the
application developer's, a join held together by three labels, an opaque
parameter map, and a finalizer rather than by the API.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StoragePool
metadata:
  name: string
spec:
  clusterRef: string
  allowedNodes:
    - string
  limits:
    capacity: string
    maxVolumeSize: string
    iops: integer
    throughput:
      read: integer
      write: integer
      readWrite: integer
  volumeDefaults:
    iops: integer
    throughput:
      read: integer
      write: integer
      readWrite: integer
    filesystem: string
    enableCompression: boolean
    enableClientCompression: boolean
    enableClientDeduplication: boolean
    enableReplication: boolean
    enableDHCHAP: boolean
    priorityClass: string
    fabric: string
    maxNamespacesPerSubsystem: integer
    tune2fsReservedBlocks: string
    stripeWidth: integer
    stripeSize: string
status:
  phase: StoragePoolPhase
  uuid: string
  members:
    - cluster: string
      uuid: string
      phase: StoragePoolPhase
      limits:
        host: string
        capacity: string
        iops: integer
        throughput:
          read: integer
          write: integer
          readWrite: integer
      message: string
  status: string
  storageClassNames:
    - string
  defaultStorageClassName: string
  limits:
    host: string
    capacity: string
    iops: integer
    throughput:
      read: integer
      write: integer
      readWrite: integer
  allowedNodes:
    - string
  activeOpsRef: string
  message: string
  observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StoragePool` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StoragePoolSpec](#storagepoolspec)_ |  |  |  |
| `status` _[StoragePoolStatus](#storagepoolstatus)_ |  |  |  |


#### StoragePoolOps



StoragePoolOps is a single operation performed against one StoragePool.
Analogous to a Kubernetes Job: it drives an action to completion and records
the result, and only one StoragePoolOps may be active per StoragePool at a
time, which the pool's status.activeOpsRef enforces.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StoragePoolOps
metadata:
  name: string
spec:
  poolRef: string
  action: StoragePoolOpsAction
  abort: boolean
status:
  phase: StoragePoolOpsPhase
  step: KubeSnapshot
  message: string
  observedGeneration: integer
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StoragePoolOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StoragePoolOpsSpec](#storagepoolopsspec)_ |  |  |  |
| `status` _[StoragePoolOpsStatus](#storagepoolopsstatus)_ |  |  |  |


#### StoragePoolOpsAction

_Underlying type:_ _string_

StoragePoolOpsAction is the operation a StoragePoolOps performs. The kind
holds one action and that action is provisional: nothing implements it and
nothing depends on it. It is declared because the motivation is real and
cheaper to keep than to rediscover, not because it is work in progress.

_Validation:_
- Enum: [Rebalance]

_Appears in:_
- [StoragePoolOpsSpec](#storagepoolopsspec)

| Field | Description |
| --- | --- |
| `Rebalance` | StoragePoolOpsActionRebalance moves the pool's volumes off nodes<br />spec.allowedNodes no longer lists. It is a fan-out of PersistentVolumeOps<br />rather than a backend call: the control plane has no pool-granularity<br />rebalance and does not need one, because moving a volume is already an<br />operation this group has. The decision is the pool's and only the<br />execution is per-volume, which is why the action lives on this kind.<br /> |


#### StoragePoolOpsPhase

_Underlying type:_ _string_

StoragePoolOpsPhase is the operation's own progress.

_Validation:_
- Enum: [Pending Running Succeeded Failed Aborted]

_Appears in:_
- [StoragePoolOpsStatus](#storagepoolopsstatus)

| Field | Description |
| --- | --- |
| `Pending` | StoragePoolOpsPhasePending is an operation waiting for its target's lock.<br /> |
| `Running` | StoragePoolOpsPhaseRunning is an operation holding the lock and working.<br /> |
| `Succeeded` | StoragePoolOpsPhaseSucceeded is a finished operation that did what it said.<br /> |
| `Failed` | StoragePoolOpsPhaseFailed is a finished operation that did not.<br /> |
| `Aborted` | StoragePoolOpsPhaseAborted is an operation stopped on request, whose<br />unwind has finished.<br /> |


#### StoragePoolOpsSpec



StoragePoolOpsSpec is one operation to perform against one StoragePool.



_Appears in:_
- [StoragePoolOps](#storagepoolops)

_Example:_

```yaml
poolRef: string
action: StoragePoolOpsAction
abort: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `poolRef` _string_ | PoolRef names the StoragePool this operation acts on, in this object's own<br />namespace. The operation never owns its target, because deleting the<br />record of an operation must not delete the pool it operated on. |  | Required: \{\} <br /> |
| `action` _[StoragePoolOpsAction](#storagepoolopsaction)_ | Action is the operation to perform. Immutable: an operation that changed<br />what it was doing halfway through would have a status describing neither. |  | Enum: [Rebalance] <br />Required: \{\} <br /> |
| `abort` _boolean_ | Abort asks a running operation to stop at its next step and unwind.<br />Setting it is final: an unwind withdrawn midway would resume the forward<br />steps against a partly undone operation, so it cannot be withdrawn. |  | Optional: \{\} <br /> |


#### StoragePoolOpsStatus



StoragePoolOpsStatus is the observed state of one pool operation.



_Appears in:_
- [StoragePoolOps](#storagepoolops)

_Example:_

```yaml
phase: StoragePoolOpsPhase
step: KubeSnapshot
message: string
observedGeneration: integer
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StoragePoolOpsPhase](#storagepoolopsphase)_ | Phase is the operation's own progress. |  | Enum: [Pending Running Succeeded Failed Aborted] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the running action's state machine. It is<br />persisted before the side effect that step performs, so a step reported<br />here is a step that started. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the operation moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation acquired its target's lock. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when it reached a terminal phase. |  | Optional: \{\} <br /> |




#### StoragePoolPhase

_Underlying type:_ _string_

StoragePoolPhase is where the operator has got to with this pool.

_Validation:_
- Enum: [Pending Ready Deleting]

_Appears in:_
- [PoolMemberStatus](#poolmemberstatus)
- [StoragePoolStatus](#storagepoolstatus)

| Field | Description |
| --- | --- |
| `Pending` | StoragePoolPhasePending is a pool that has no backend UUID yet, whether<br />because its cluster is not finished or because the create has not landed.<br /> |
| `Ready` | StoragePoolPhaseReady is a pool the control plane has created and that<br />volumes can be provisioned from.<br /> |
| `Deleting` | StoragePoolPhaseDeleting is a pool being torn down, which may be held for<br />a long time behind an assigned class or a bound volume.<br /> |


#### StoragePoolSpec



StoragePoolSpec is the desired state of one tenancy unit within a cluster.



_Appears in:_
- [StoragePool](#storagepool)

_Example:_

```yaml
clusterRef: string
allowedNodes:
  - string
limits:
  capacity: string
  maxVolumeSize: string
  iops: integer
  throughput:
    read: integer
    write: integer
    readWrite: integer
volumeDefaults:
  iops: integer
  throughput:
    read: integer
    write: integer
    readWrite: integer
  filesystem: string
  enableCompression: boolean
  enableClientCompression: boolean
  enableClientDeduplication: boolean
  enableReplication: boolean
  enableDHCHAP: boolean
  priorityClass: string
  fabric: string
  maxNamespacesPerSubsystem: integer
  tune2fsReservedBlocks: string
  stripeWidth: integer
  stripeSize: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `clusterRef` _string_ | ClusterRef names the StorageCluster this pool is carved out of, in this<br />pool's own namespace. The cluster owns this object by controller<br />reference, so deleting the cluster deletes its pools, held behind each<br />pool's own finalizer while classes are assigned or volumes are bound.<br />A supercluster may be named: the pool is then created in every member<br />under this pool's name, and spec.limits.capacity is divided evenly among<br />the members that accept new volumes.<br />Immutable from creation: which cluster a pool is in is its identity.<br />The maximum is what a StorageCluster name may be rather than what a<br />reference may be: a longer value names nothing that can exist, and the<br />reference is immutable, so admitting one creates a pool whose only remedy<br />is deletion. |  | MaxLength: 63 <br />Required: \{\} <br /> |
| `allowedNodes` _string array_ | AllowedNodes restricts which hosts may carry this pool's volumes, by<br />Kubernetes Node name. Empty means every node in the cluster. Narrowing it<br />stops new volumes landing on the removed nodes and leaves the existing<br />ones where they are. Requires volumeDefaults.enableDHCHAP to be true.<br />The list is left exactly as authored: a name that no longer resolves is<br />dropped from Status.AllowedNodes rather than pruned from here, so a node<br />removed for maintenance and added back under the same name returns to the<br />pools that named it without anybody re-authoring them. |  | Optional: \{\} <br /> |
| `limits` _[PoolLimits](#poollimits)_ | Limits are the ceilings the pool as a whole is held to. Mutable: raising a<br />pool's capacity is an ordinary operation the control plane supports, and it<br />does not touch any StorageClass. |  | Optional: \{\} <br /> |
| `volumeDefaults` _[VolumeDefaults](#volumedefaults)_ | VolumeDefaults are what every volume in the pool is created with.<br />Immutable once set, because StorageClass.parameters is immutable in the<br />Kubernetes API: a pool whose defaults changed would have a class the<br />operator cannot update. Changing them means creating a new pool. |  | Optional: \{\} <br /> |


#### StoragePoolStatus



StoragePoolStatus is the observed state of one pool.



_Appears in:_
- [StoragePool](#storagepool)

_Example:_

```yaml
phase: StoragePoolPhase
uuid: string
members:
  - cluster: string
    uuid: string
    phase: StoragePoolPhase
    limits:
      host: string
      capacity: string
      iops: integer
      throughput:
        read: integer
        write: integer
        readWrite: integer
    message: string
status: string
storageClassNames:
  - string
defaultStorageClassName: string
limits:
  host: string
  capacity: string
  iops: integer
  throughput:
    read: integer
    write: integer
    readWrite: integer
allowedNodes:
  - string
activeOpsRef: string
message: string
observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StoragePoolPhase](#storagepoolphase)_ | Phase is the operator's own view of this pool. |  | Enum: [Pending Ready Deleting] <br />Optional: \{\} <br /> |
| `uuid` _string_ | UUID is the backend pool UUID. Empty means the pool has not been created.<br />A pool of a supercluster has one backend pool in each member and none of<br />its own, so its UUID stays empty and Members carries each member's. |  | Optional: \{\} <br /> |
| `members` _[PoolMemberStatus](#poolmemberstatus) array_ | Members is the pool in each member, when spec.clusterRef names a<br />supercluster. The pool is Ready once every member that accepts new<br />volumes holds it. |  | Optional: \{\} <br /> |
| `status` _string_ | Status is the lifecycle the control plane reports, in the control plane's<br />own spelling, which is why it carries no Enum here. |  | Optional: \{\} <br /> |
| `storageClassNames` _string array_ | StorageClassNames are the classes assigned to this pool, found by the<br />three storage.simplyblock.io labels a class carries. Empty means no class<br />draws from this pool yet, which is a valid state and what a freshly<br />created cluster's default pool has before anybody writes one. Publishing<br />it is what makes the assignment readable from the pool, and what a<br />deletion is held on. |  | Optional: \{\} <br /> |
| `defaultStorageClassName` _string_ | DefaultStorageClassName is the class the operator wrote for the default<br />pool, set on that pool only. It records that the class was created, so a<br />class missing while this is set was deleted deliberately and is not<br />written again. |  | Optional: \{\} <br /> |
| `limits` _[PoolLimitsStatus](#poollimitsstatus)_ | Limits is what the control plane reports the ceilings to be. |  | Optional: \{\} <br /> |
| `allowedNodes` _string array_ | AllowedNodes is Spec.AllowedNodes resolved against the Node objects that<br />exist, which is what the control plane's host list and the per-pool node<br />labels are derived from. An empty list here is not the same as an absent<br />Spec.AllowedNodes: absent means every node, and empty after resolution<br />means the pool can place nothing. |  | Optional: \{\} <br /> |
| `activeOpsRef` _string_ | ActiveOpsRef names the StoragePoolOps currently allowed to act on this<br />pool. Empty when none is running. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the pool moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |


#### StorageSiteCluster



StorageSiteCluster is the StorageCluster the approved draft produced.



_Appears in:_
- [StorageSiteDeploymentStatus](#storagesitedeploymentstatus)
- [StretchedClusterSiteStatus](#stretchedclustersitestatus)

_Example:_

```yaml
name: string
uuid: string
phase: string
pool: string
nodes:
  - name: string
    phase: string
    hostname: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the StorageCluster object on the site. |  |  |
| `uuid` _string_ | UUID is the storage cluster's id in the control plane, which a<br />StorageClass names in cluster_id. |  | Optional: \{\} <br /> |
| `phase` _string_ | Phase is the StorageCluster's phase on the site. |  | Optional: \{\} <br /> |
| `pool` _string_ | Pool is the pool the cluster was created with, which a StorageClass names<br />in pool_name. |  | Optional: \{\} <br /> |
| `nodes` _[StorageSiteNode](#storagesitenode) array_ | Nodes are the cluster's storage nodes. |  | Optional: \{\} <br /> |


#### StorageSiteDeployment



StorageSiteDeployment requests a managed site's storage cluster from the hub:
a discovery on the site, the sizing of the draft it writes, and the approval
that expands the draft into a StorageCluster. The hub carries the request
through OCM and projects the site's draft and cluster into the status.
Deleting the request leaves the storage cluster alone.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StorageSiteDeployment
metadata:
  name: string
spec:
  cluster: string
  siteNamespace: string
  draftName: string
  discover:
    enableControlPlaneNodes: boolean
    workers:
      - string
    nodeSelector:
      string: string
  sizing:
    name: string
    vcpuCount: integer
    minHugePagesSize: string
    maxSubsystemCount: integer
    enableDriveFormat: boolean
    enableJournalDevice: boolean
    stripe:
      dataChunks: integer
      parityChunks: integer
  approved: boolean
status:
  phase: StorageSiteDeploymentPhase
  message: string
  observedGeneration: integer
  workName: string
  draft:
    name: string
    phase: string
    message: string
    approved: boolean
    cluster:
      name: string
      network:
        podNetwork: boolean
        spdkOnHostNetwork: boolean
        data:
          - networkAttachmentRef:
              name: string
              addressPool:
                subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
                first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
                last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
      maxSubsystemCount: integer
      vcpuCount: integer
      minHugePagesSize: string
      enableDriveFormat: boolean
      enableJournalDevice: boolean
      socketsToUse:
        - string
      nodesPerSocket: integer
      initContainerResources: ResourceRequirements
      tolerations:
        - Toleration
      containerResources: ResourceRequirements
      nodeProvisioningBudget: integer
      enableChecksumValidation: boolean
      enableAtomicity4K: boolean
      enableMetadataJournal: boolean
      enableCpuTopology: boolean
      enableKubeletConfiguration: boolean
      talosMachineConfig: TalosMachineConfigMode
      stripe:
        dataChunks: integer
        parityChunks: integer
      clusterMode: ClusterMode
      enableArbitration: boolean
      arbitration:
        hostFencing: boolean
      fabricType: string
      openshift:
        machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
      ports:
        nvmf: integer
        rpc: integer
        nodeAgent: integer
      enableFailureDomains: boolean
      enableSyncReplication: boolean
      stretched:
        site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
        peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
        peerCluster: string
        role: StretchedRole
      enableNodeAffinity: boolean
      backup:
        endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
        bucket: string
        region: string
        credentialsSecretRef: LocalObjectReference
        credentials:
          source: BackupCredentialsSource
          secretRef: LocalObjectReference
      kms:
        vault:
          endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
        kmip:
          endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
    nodeSets:
      - name: string
        groups:
          - name: string
            workers:
              - string
            mgmtInterface: string
            dataInterfaces:
              - string
            networkAttachment:
              management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
              data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
            devices:
              nvme:
                - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
              block:
                - '^/dev/[a-zA-Z0-9._:/-]+$'
            failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
            site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
            spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
            reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
            journalManager:
              count: integer
              percentPerDevice: integer
        cluster:
          vcpuCount: integer
          maxSubsystemCount: integer
          minHugePagesSize: string
          socketsToUse:
            - string
          nodesPerSocket: integer
          stripe:
            dataChunks: integer
            parityChunks: integer
    nodeRefs:
      - string
  storageCluster:
    name: string
    uuid: string
    phase: string
    pool: string
    nodes:
      - name: string
        phase: string
        hostname: string
  conditions:
    - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StorageSiteDeployment` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StorageSiteDeploymentSpec](#storagesitedeploymentspec)_ |  |  |  |
| `status` _[StorageSiteDeploymentStatus](#storagesitedeploymentstatus)_ |  |  |  |


#### StorageSiteDeploymentPhase

_Underlying type:_ _string_

StorageSiteDeploymentPhase is the request's own progress.

_Validation:_
- Enum: [Pending Discovering Drafted Deploying Online Failed]

_Appears in:_
- [StorageSiteDeploymentStatus](#storagesitedeploymentstatus)
- [StretchedClusterSiteStatus](#stretchedclustersitestatus)

| Field | Description |
| --- | --- |
| `Pending` | StorageSiteDeploymentPhasePending is the request before the hub delivered<br />anything to the site.<br /> |
| `Discovering` | StorageSiteDeploymentPhaseDiscovering is the discovery running on the site:<br />the draft is not written yet, or names no node yet.<br /> |
| `Drafted` | StorageSiteDeploymentPhaseDrafted is a draft with nodes on the site, sized<br />as the request says, awaiting approval.<br /> |
| `Deploying` | StorageSiteDeploymentPhaseDeploying is an approved draft expanding into a<br />StorageCluster that is not Online yet.<br /> |
| `Online` | StorageSiteDeploymentPhaseOnline is the StorageCluster Online on the site.<br /> |
| `Failed` | StorageSiteDeploymentPhaseFailed is the site's own failure: the draft or the<br />StorageCluster failed, or the hub could not deliver the request.<br /> |


#### StorageSiteDeploymentSpec



StorageSiteDeploymentSpec is the request for one site's storage cluster.



_Appears in:_
- [StorageSiteDeployment](#storagesitedeployment)

_Example:_

```yaml
cluster: string
siteNamespace: string
draftName: string
discover:
  enableControlPlaneNodes: boolean
  workers:
    - string
  nodeSelector:
    string: string
sizing:
  name: string
  vcpuCount: integer
  minHugePagesSize: string
  maxSubsystemCount: integer
  enableDriveFormat: boolean
  enableJournalDevice: boolean
  stripe:
    dataChunks: integer
    parityChunks: integer
approved: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `cluster` _string_ | Cluster is the OCM ManagedCluster the storage is deployed on. The request's<br />ManifestWork and views live in its namespace on the hub. Immutable. |  | MaxLength: 63 <br />MinLength: 1 <br />Required: \{\} <br /> |
| `siteNamespace` _string_ | SiteNamespace is the simplyblock operator's namespace on the site, where<br />the discovery and the draft live. | simplyblock | MaxLength: 63 <br />Optional: \{\} <br /> |
| `draftName` _string_ | DraftName is the ClusterDeploymentConfig the discovery writes on the site<br />and the request sizes and approves. Immutable. | site-draft | MaxLength: 63 <br />Optional: \{\} <br /> |
| `discover` _[StorageSiteDiscovery](#storagesitediscovery)_ | Discover is the discovery the site runs first. Immutable: another<br />discovery would not rewrite the draft already written, so a different<br />discovery is a new deployment.<br />The block defaults to empty, so a manifest without it and a typed<br />write, which always carries it, store the same value. | \{  \} | Optional: \{\} <br /> |
| `sizing` _[StorageSiteSizing](#storagesitesizing)_ | Sizing is written onto the draft's cluster template once the draft exists,<br />so the reviewer sees the sized draft before approving it. |  | Optional: \{\} <br /> |
| `approved` _boolean_ | Approved is the review gate, delivered to the draft on the site. One-way,<br />as the draft's own gate is. | false | Optional: \{\} <br /> |


#### StorageSiteDeploymentStatus



StorageSiteDeploymentStatus is what the site reports back, projected.



_Appears in:_
- [StorageSiteDeployment](#storagesitedeployment)

_Example:_

```yaml
phase: StorageSiteDeploymentPhase
message: string
observedGeneration: integer
workName: string
draft:
  name: string
  phase: string
  message: string
  approved: boolean
  cluster:
    name: string
    network:
      podNetwork: boolean
      spdkOnHostNetwork: boolean
      data:
        - networkAttachmentRef:
            name: string
            addressPool:
              subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
              first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
              last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
    maxSubsystemCount: integer
    vcpuCount: integer
    minHugePagesSize: string
    enableDriveFormat: boolean
    enableJournalDevice: boolean
    socketsToUse:
      - string
    nodesPerSocket: integer
    initContainerResources: ResourceRequirements
    tolerations:
      - Toleration
    containerResources: ResourceRequirements
    nodeProvisioningBudget: integer
    enableChecksumValidation: boolean
    enableAtomicity4K: boolean
    enableMetadataJournal: boolean
    enableCpuTopology: boolean
    enableKubeletConfiguration: boolean
    talosMachineConfig: TalosMachineConfigMode
    stripe:
      dataChunks: integer
      parityChunks: integer
    clusterMode: ClusterMode
    enableArbitration: boolean
    arbitration:
      hostFencing: boolean
    fabricType: string
    openshift:
      machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
    ports:
      nvmf: integer
      rpc: integer
      nodeAgent: integer
    enableFailureDomains: boolean
    enableSyncReplication: boolean
    stretched:
      site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
      peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
      peerCluster: string
      role: StretchedRole
    enableNodeAffinity: boolean
    backup:
      endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
      bucket: string
      region: string
      credentialsSecretRef: LocalObjectReference
      credentials:
        source: BackupCredentialsSource
        secretRef: LocalObjectReference
    kms:
      vault:
        endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
      kmip:
        endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
  nodeSets:
    - name: string
      groups:
        - name: string
          workers:
            - string
          mgmtInterface: string
          dataInterfaces:
            - string
          networkAttachment:
            management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
            data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
          devices:
            nvme:
              - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
            block:
              - '^/dev/[a-zA-Z0-9._:/-]+$'
          failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
          site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
          spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
          reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
          journalManager:
            count: integer
            percentPerDevice: integer
      cluster:
        vcpuCount: integer
        maxSubsystemCount: integer
        minHugePagesSize: string
        socketsToUse:
          - string
        nodesPerSocket: integer
        stripe:
          dataChunks: integer
          parityChunks: integer
  nodeRefs:
    - string
storageCluster:
  name: string
  uuid: string
  phase: string
  pool: string
  nodes:
    - name: string
      phase: string
      hostname: string
conditions:
  - Condition
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StorageSiteDeploymentPhase](#storagesitedeploymentphase)_ | Phase is the request's own progress. |  | Enum: [Pending Discovering Drafted Deploying Online Failed] <br />Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the request moves, and never a log. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from. |  | Optional: \{\} <br /> |
| `workName` _string_ | WorkName is the ManifestWork carrying the request to the site. |  | Optional: \{\} <br /> |
| `draft` _[StorageSiteDraft](#storagesitedraft)_ | Draft is the draft as the site reports it. |  | Optional: \{\} <br /> |
| `storageCluster` _[StorageSiteCluster](#storagesitecluster)_ | StorageCluster is the cluster the approved draft produced. |  | Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions: Delivered (the work is applied on the site), Discovered (the<br />draft names nodes), Approved (the site's draft is approved), Ready (the<br />StorageCluster is Online). |  | Optional: \{\} <br /> |


#### StorageSiteDiscovery



StorageSiteDiscovery is the discovery the site runs: which nodes are
inspected. It is the hub-side form of OperatorOps.spec.discover.



_Appears in:_
- [StorageSiteDeploymentSpec](#storagesitedeploymentspec)
- [StretchedSite](#stretchedsite)

_Example:_

```yaml
enableControlPlaneNodes: boolean
workers:
  - string
nodeSelector:
  string: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `enableControlPlaneNodes` _boolean_ | EnableControlPlaneNodes lets the discovery consider the nodes that run the<br />API server. Every server of a small distribution is one, so a three-node<br />site has no storage without it. Left unset, it is implied on a cluster<br />whose every node is a control-plane node that also carries the worker role. |  | Optional: \{\} <br /> |
| `workers` _string array_ | Workers limits the discovery to these nodes. Empty is every worker. |  | Optional: \{\} <br /> |
| `nodeSelector` _object (keys:string, values:string)_ | NodeSelector limits the discovery to the nodes carrying these labels. |  | Optional: \{\} <br /> |


#### StorageSiteDraft



StorageSiteDraft is the draft as the site reports it.



_Appears in:_
- [StorageSiteDeploymentStatus](#storagesitedeploymentstatus)
- [StretchedClusterSiteStatus](#stretchedclustersitestatus)

_Example:_

```yaml
name: string
phase: string
message: string
approved: boolean
cluster:
  name: string
  network:
    podNetwork: boolean
    spdkOnHostNetwork: boolean
    data:
      - networkAttachmentRef:
          name: string
          addressPool:
            subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
            first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
            last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
  maxSubsystemCount: integer
  vcpuCount: integer
  minHugePagesSize: string
  enableDriveFormat: boolean
  enableJournalDevice: boolean
  socketsToUse:
    - string
  nodesPerSocket: integer
  initContainerResources: ResourceRequirements
  tolerations:
    - Toleration
  containerResources: ResourceRequirements
  nodeProvisioningBudget: integer
  enableChecksumValidation: boolean
  enableAtomicity4K: boolean
  enableMetadataJournal: boolean
  enableCpuTopology: boolean
  enableKubeletConfiguration: boolean
  talosMachineConfig: TalosMachineConfigMode
  stripe:
    dataChunks: integer
    parityChunks: integer
  clusterMode: ClusterMode
  enableArbitration: boolean
  arbitration:
    hostFencing: boolean
  fabricType: string
  openshift:
    machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
  ports:
    nvmf: integer
    rpc: integer
    nodeAgent: integer
  enableFailureDomains: boolean
  enableSyncReplication: boolean
  stretched:
    site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
    peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
    peerCluster: string
    role: StretchedRole
  enableNodeAffinity: boolean
  backup:
    endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
    bucket: string
    region: string
    credentialsSecretRef: LocalObjectReference
    credentials:
      source: BackupCredentialsSource
      secretRef: LocalObjectReference
  kms:
    vault:
      endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
    kmip:
      endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
nodeSets:
  - name: string
    groups:
      - name: string
        workers:
          - string
        mgmtInterface: string
        dataInterfaces:
          - string
        networkAttachment:
          management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
          data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
        devices:
          nvme:
            - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
          block:
            - '^/dev/[a-zA-Z0-9._:/-]+$'
        failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
        site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
        spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
        reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
        journalManager:
          count: integer
          percentPerDevice: integer
    cluster:
      vcpuCount: integer
      maxSubsystemCount: integer
      minHugePagesSize: string
      socketsToUse:
        - string
      nodesPerSocket: integer
      stripe:
        dataChunks: integer
        parityChunks: integer
nodeRefs:
  - string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the ClusterDeploymentConfig on the site. |  |  |
| `phase` _string_ | Phase is the draft's own phase on the site (Draft, Expanding, Expanded,<br />Failed). |  | Optional: \{\} <br /> |
| `message` _string_ | Message is what the site says about the draft: validation findings while<br />it is a draft, the expansion's step afterward. |  | Optional: \{\} <br /> |
| `approved` _boolean_ | Approved is whether the draft is approved on the site. |  | Optional: \{\} <br /> |
| `cluster` _[ClusterTemplate](#clustertemplate)_ | Cluster is the draft's cluster template, with the sizing applied. |  | Optional: \{\} <br /> |
| `nodeSets` _[NodeSet](#nodeset) array_ | NodeSets are the nodes and devices the discovery found, for review. At<br />most 64, as on the deployment config the draft is. |  | MaxItems: 64 <br />Optional: \{\} <br /> |
| `nodeRefs` _string array_ | NodeRefs are the StorageNode objects the expansion created. |  | Optional: \{\} <br /> |


#### StorageSiteNode



StorageSiteNode is one storage node of the deployed cluster, as the site
reports it.



_Appears in:_
- [StorageSiteCluster](#storagesitecluster)

_Example:_

```yaml
name: string
phase: string
hostname: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the StorageNode object on the site. |  |  |
| `phase` _string_ | Phase is the node's phase on the site. |  | Optional: \{\} <br /> |
| `hostname` _string_ | Hostname is the Kubernetes node it runs on. |  | Optional: \{\} <br /> |


#### StorageSiteSizing



StorageSiteSizing is the cluster template written onto the draft before it
is approved: the fields of ClusterDeploymentConfig.spec.cluster a reviewer
decides. Absent fields keep what the discovery wrote.



_Appears in:_
- [StorageSiteDeploymentSpec](#storagesitedeploymentspec)
- [StretchedClusterSpec](#stretchedclusterspec)

_Example:_

```yaml
name: string
vcpuCount: integer
minHugePagesSize: string
maxSubsystemCount: integer
enableDriveFormat: boolean
enableJournalDevice: boolean
stripe:
  dataChunks: integer
  parityChunks: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the StorageCluster's name on the site. |  | MaxLength: 63 <br />Optional: \{\} <br /> |
| `vcpuCount` _integer_ | VCPUCount is the number of vCPUs each storage node takes. |  | Minimum: 1 <br />Optional: \{\} <br /> |
| `minHugePagesSize` _string_ | MinHugePagesSize is the hugepage memory each storage node takes, as a<br />quantity ("8G"). |  | Optional: \{\} <br /> |
| `maxSubsystemCount` _integer_ | MaxSubsystemCount is the number of NVMe-oF subsystems each node serves. |  | Minimum: 1 <br />Optional: \{\} <br /> |
| `enableDriveFormat` _boolean_ | EnableDriveFormat lets the deployment format the devices it takes. |  | Optional: \{\} <br /> |
| `enableJournalDevice` _boolean_ | EnableJournalDevice dedicates one device per node to the journal. |  | Optional: \{\} <br /> |
| `stripe` _[StripeSpec](#stripespec)_ | Stripe is the erasure-coding layout. |  | Optional: \{\} <br /> |


#### StretchedCluster



StretchedCluster requests one synchronously replicated storage cluster whose
two sites are two OCM managed clusters: a discovery and a draft on each site,
the sizing of both drafts, and the approval that creates the cluster on the
leading site and joins it from the following one. The hub carries the request
through OCM and projects both sites into the status. Deleting the request
leaves both sites' storage alone.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: StretchedCluster
metadata:
  name: string
spec:
  clusterName: string
  sites:
    - cluster: string
      site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
      role: StretchedRole
      siteNamespace: string
      discover:
        enableControlPlaneNodes: boolean
        workers:
          - string
        nodeSelector:
          string: string
  sizing:
    name: string
    vcpuCount: integer
    minHugePagesSize: string
    maxSubsystemCount: integer
    enableDriveFormat: boolean
    enableJournalDevice: boolean
    stripe:
      dataChunks: integer
      parityChunks: integer
  images:
    nodeAgent:
      image: ImageReference
      imagePullPolicy: PullPolicy
    spdk:
      image: ImageReference
      imagePullPolicy: PullPolicy
    spdkProxy:
      image: ImageReference
      imagePullPolicy: PullPolicy
    talosctl:
      image: '^($|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]{64})?)$'
  approved: boolean
status:
  phase: StretchedClusterPhase
  message: string
  clusterUUID: string
  lostSite: string
  sites:
    - cluster: string
      site: string
      role: StretchedRole
      phase: StorageSiteDeploymentPhase
      message: string
      workName: string
      reachable: boolean
      siteRecord: string
      draft:
        name: string
        phase: string
        message: string
        approved: boolean
        cluster:
          name: string
          network:
            podNetwork: boolean
            spdkOnHostNetwork: boolean
            data:
              - networkAttachmentRef:
                  name: string
                  addressPool:
                    subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
                    first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
                    last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
          maxSubsystemCount: integer
          vcpuCount: integer
          minHugePagesSize: string
          enableDriveFormat: boolean
          enableJournalDevice: boolean
          socketsToUse:
            - string
          nodesPerSocket: integer
          initContainerResources: ResourceRequirements
          tolerations:
            - Toleration
          containerResources: ResourceRequirements
          nodeProvisioningBudget: integer
          enableChecksumValidation: boolean
          enableAtomicity4K: boolean
          enableMetadataJournal: boolean
          enableCpuTopology: boolean
          enableKubeletConfiguration: boolean
          talosMachineConfig: TalosMachineConfigMode
          stripe:
            dataChunks: integer
            parityChunks: integer
          clusterMode: ClusterMode
          enableArbitration: boolean
          arbitration:
            hostFencing: boolean
          fabricType: string
          openshift:
            machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
          ports:
            nvmf: integer
            rpc: integer
            nodeAgent: integer
          enableFailureDomains: boolean
          enableSyncReplication: boolean
          stretched:
            site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
            peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
            peerCluster: string
            role: StretchedRole
          enableNodeAffinity: boolean
          backup:
            endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
            bucket: string
            region: string
            credentialsSecretRef: LocalObjectReference
            credentials:
              source: BackupCredentialsSource
              secretRef: LocalObjectReference
          kms:
            vault:
              endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
            kmip:
              endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
        nodeSets:
          - name: string
            groups:
              - name: string
                workers:
                  - string
                mgmtInterface: string
                dataInterfaces:
                  - string
                networkAttachment:
                  management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
                  data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
                devices:
                  nvme:
                    - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
                  block:
                    - '^/dev/[a-zA-Z0-9._:/-]+$'
                failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
                site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
                spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
                reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
                journalManager:
                  count: integer
                  percentPerDevice: integer
            cluster:
              vcpuCount: integer
              maxSubsystemCount: integer
              minHugePagesSize: string
              socketsToUse:
                - string
              nodesPerSocket: integer
              stripe:
                dataChunks: integer
                parityChunks: integer
        nodeRefs:
          - string
      storageCluster:
        name: string
        uuid: string
        phase: string
        pool: string
        nodes:
          - name: string
            phase: string
            hostname: string
  conditions:
    - Condition
  observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `StretchedCluster` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[StretchedClusterSpec](#stretchedclusterspec)_ |  |  |  |
| `status` _[StretchedClusterStatus](#stretchedclusterstatus)_ |  |  |  |


#### StretchedClusterPhase

_Underlying type:_ _string_

StretchedClusterPhase is the request's own progress across both sites.

_Validation:_
- Enum: [Pending Discovering Drafted LeaderCreating FollowerJoining Ready Degraded Failed]

_Appears in:_
- [StretchedClusterStatus](#stretchedclusterstatus)

| Field | Description |
| --- | --- |
| `Pending` | StretchedClusterPhasePending is a request no site has answered yet.<br /> |
| `Discovering` | StretchedClusterPhaseDiscovering is at least one site still writing its<br />draft.<br /> |
| `Drafted` | StretchedClusterPhaseDrafted is both drafts written and awaiting approval.<br /> |
| `LeaderCreating` | StretchedClusterPhaseLeaderCreating is the approved leader's draft<br />expanding into the backend cluster.<br /> |
| `FollowerJoining` | StretchedClusterPhaseFollowerJoining is the backend cluster existing and<br />the follower adopting it and adding its nodes.<br /> |
| `Ready` | StretchedClusterPhaseReady is both sites' StorageClusters Online on the<br />same backend cluster.<br /> |
| `Degraded` | StretchedClusterPhaseDegraded is a ready cluster one of whose sites is<br />unreachable from the hub, recorded out by the control plane, or not<br />Online.<br /> |
| `Failed` | StretchedClusterPhaseFailed is a site that refused what the hub<br />delivered, or a draft that failed.<br /> |


#### StretchedClusterSiteStatus



StretchedClusterSiteStatus is what one site reports back, projected.



_Appears in:_
- [StretchedClusterStatus](#stretchedclusterstatus)

_Example:_

```yaml
cluster: string
site: string
role: StretchedRole
phase: StorageSiteDeploymentPhase
message: string
workName: string
reachable: boolean
siteRecord: string
draft:
  name: string
  phase: string
  message: string
  approved: boolean
  cluster:
    name: string
    network:
      podNetwork: boolean
      spdkOnHostNetwork: boolean
      data:
        - networkAttachmentRef:
            name: string
            addressPool:
              subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
              first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
              last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
    maxSubsystemCount: integer
    vcpuCount: integer
    minHugePagesSize: string
    enableDriveFormat: boolean
    enableJournalDevice: boolean
    socketsToUse:
      - string
    nodesPerSocket: integer
    initContainerResources: ResourceRequirements
    tolerations:
      - Toleration
    containerResources: ResourceRequirements
    nodeProvisioningBudget: integer
    enableChecksumValidation: boolean
    enableAtomicity4K: boolean
    enableMetadataJournal: boolean
    enableCpuTopology: boolean
    enableKubeletConfiguration: boolean
    talosMachineConfig: TalosMachineConfigMode
    stripe:
      dataChunks: integer
      parityChunks: integer
    clusterMode: ClusterMode
    enableArbitration: boolean
    arbitration:
      hostFencing: boolean
    fabricType: string
    openshift:
      machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
    ports:
      nvmf: integer
      rpc: integer
      nodeAgent: integer
    enableFailureDomains: boolean
    enableSyncReplication: boolean
    stretched:
      site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
      peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
      peerCluster: string
      role: StretchedRole
    enableNodeAffinity: boolean
    backup:
      endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
      bucket: string
      region: string
      credentialsSecretRef: LocalObjectReference
      credentials:
        source: BackupCredentialsSource
        secretRef: LocalObjectReference
    kms:
      vault:
        endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
      kmip:
        endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
  nodeSets:
    - name: string
      groups:
        - name: string
          workers:
            - string
          mgmtInterface: string
          dataInterfaces:
            - string
          networkAttachment:
            management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
            data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
          devices:
            nvme:
              - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
            block:
              - '^/dev/[a-zA-Z0-9._:/-]+$'
          failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
          site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
          spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
          reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
          journalManager:
            count: integer
            percentPerDevice: integer
      cluster:
        vcpuCount: integer
        maxSubsystemCount: integer
        minHugePagesSize: string
        socketsToUse:
          - string
        nodesPerSocket: integer
        stripe:
          dataChunks: integer
          parityChunks: integer
  nodeRefs:
    - string
storageCluster:
  name: string
  uuid: string
  phase: string
  pool: string
  nodes:
    - name: string
      phase: string
      hostname: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `cluster` _string_ | Cluster is the managed cluster this entry reports. |  |  |
| `site` _string_ | Site is the backend site of this managed cluster. |  | Optional: \{\} <br /> |
| `role` _[StretchedRole](#stretchedrole)_ | Role is the role last delivered to this site. |  | Enum: [Leader Follower] <br />Optional: \{\} <br /> |
| `phase` _[StorageSiteDeploymentPhase](#storagesitedeploymentphase)_ | Phase is this site's own progress, in the phases a StorageSiteDeployment<br />reports for one site. |  | Enum: [Pending Discovering Drafted Deploying Online Failed] <br />Optional: \{\} <br /> |
| `message` _string_ | Message is the reason this site's phase is what it is. |  | Optional: \{\} <br /> |
| `workName` _string_ | WorkName is the ManifestWork carrying the request to this site. |  | Optional: \{\} <br /> |
| `reachable` _boolean_ | Reachable reports whether the hub's last read of the managed cluster found<br />it available. An unreachable API server is not a lost site: the control<br />plane judges that from the storage nodes, not from the hub's connection. |  | Optional: \{\} <br /> |
| `siteRecord` _string_ | SiteRecord is the control plane's record of this site, as this site's<br />StorageCluster reports it: empty while the site is in service, otherwise<br />the state of its drain or fence. |  | Optional: \{\} <br /> |
| `draft` _[StorageSiteDraft](#storagesitedraft)_ | Draft is the site's draft as the site reports it. |  | Optional: \{\} <br /> |
| `storageCluster` _[StorageSiteCluster](#storagesitecluster)_ | StorageCluster is the StorageCluster the site's approved draft produced. |  | Optional: \{\} <br /> |


#### StretchedClusterSpec



StretchedClusterSpec is the request for one stretched cluster.



_Appears in:_
- [StretchedCluster](#stretchedcluster)

_Example:_

```yaml
clusterName: string
sites:
  - cluster: string
    site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
    role: StretchedRole
    siteNamespace: string
    discover:
      enableControlPlaneNodes: boolean
      workers:
        - string
      nodeSelector:
        string: string
sizing:
  name: string
  vcpuCount: integer
  minHugePagesSize: string
  maxSubsystemCount: integer
  enableDriveFormat: boolean
  enableJournalDevice: boolean
  stripe:
    dataChunks: integer
    parityChunks: integer
images:
  nodeAgent:
    image: ImageReference
    imagePullPolicy: PullPolicy
  spdk:
    image: ImageReference
    imagePullPolicy: PullPolicy
  spdkProxy:
    image: ImageReference
    imagePullPolicy: PullPolicy
  talosctl:
    image: '^($|[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9][a-z0-9._/-]*:[a-zA-Z0-9][a-zA-Z0-9._-]*(@sha256:[a-f0-9]{64})?)$'
approved: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `clusterName` _string_ | ClusterName is the backend cluster's name, and the name of the<br />StorageCluster on both sites. Immutable. |  | MaxLength: 63 <br />MinLength: 1 <br />Required: \{\} <br /> |
| `sites` _[StretchedSite](#stretchedsite) array_ | Sites are the two managed clusters and the site each represents. Exactly<br />one has role Leader. |  | MaxItems: 2 <br />MinItems: 2 <br />Required: \{\} <br /> |
| `sizing` _[StorageSiteSizing](#storagesitesizing)_ | Sizing is written onto both sites' drafts once they name nodes: the<br />fields no discovery can read. Synchronous replication is enabled on both<br />drafts whatever is written here. |  | Optional: \{\} <br /> |
| `images` _[DeploymentImages](#deploymentimages)_ | Images are the images both sites' storage nodes run, written onto both<br />drafts with the sizing. A stretched cluster's two sites run one data plane,<br />so the images are stated once for both. Unstated, each site's expansion<br />keeps its own defaults. |  | Optional: \{\} <br /> |
| `approved` _boolean_ | Approved is the review gate for both drafts. One-way. The leader's draft<br />is approved as soon as this is set; the follower's only once the leader's<br />cluster exists, so the follower never races the create. | false | Optional: \{\} <br /> |


#### StretchedClusterStatus



StretchedClusterStatus is what both sites report back, projected.



_Appears in:_
- [StretchedCluster](#stretchedcluster)

_Example:_

```yaml
phase: StretchedClusterPhase
message: string
clusterUUID: string
lostSite: string
sites:
  - cluster: string
    site: string
    role: StretchedRole
    phase: StorageSiteDeploymentPhase
    message: string
    workName: string
    reachable: boolean
    siteRecord: string
    draft:
      name: string
      phase: string
      message: string
      approved: boolean
      cluster:
        name: string
        network:
          podNetwork: boolean
          spdkOnHostNetwork: boolean
          data:
            - networkAttachmentRef:
                name: string
                addressPool:
                  subnet: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])/(3[0-2]|[12]?[0-9])$'
                  first: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
                  last: '^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$'
        maxSubsystemCount: integer
        vcpuCount: integer
        minHugePagesSize: string
        enableDriveFormat: boolean
        enableJournalDevice: boolean
        socketsToUse:
          - string
        nodesPerSocket: integer
        initContainerResources: ResourceRequirements
        tolerations:
          - Toleration
        containerResources: ResourceRequirements
        nodeProvisioningBudget: integer
        enableChecksumValidation: boolean
        enableAtomicity4K: boolean
        enableMetadataJournal: boolean
        enableCpuTopology: boolean
        enableKubeletConfiguration: boolean
        talosMachineConfig: TalosMachineConfigMode
        stripe:
          dataChunks: integer
          parityChunks: integer
        clusterMode: ClusterMode
        enableArbitration: boolean
        arbitration:
          hostFencing: boolean
        fabricType: string
        openshift:
          machineConfigPool: '^[a-z0-9]([-a-z0-9]*[a-z0-9])?$'
        ports:
          nvmf: integer
          rpc: integer
          nodeAgent: integer
        enableFailureDomains: boolean
        enableSyncReplication: boolean
        stretched:
          site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
          peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
          peerCluster: string
          role: StretchedRole
        enableNodeAffinity: boolean
        backup:
          endpoint: '^https?://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
          bucket: string
          region: string
          credentialsSecretRef: LocalObjectReference
          credentials:
            source: BackupCredentialsSource
            secretRef: LocalObjectReference
        kms:
          vault:
            endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
          kmip:
            endpoint: '^[a-zA-Z0-9.-]+:[0-9]{1,5}$'
      nodeSets:
        - name: string
          groups:
            - name: string
              workers:
                - string
              mgmtInterface: string
              dataInterfaces:
                - string
              networkAttachment:
                management: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
                data: '^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$'
              devices:
                nvme:
                  - '^[0-9a-fA-F]{4}:[0-9a-fA-F]{2}:[0-9a-fA-F]{2}\.[0-9a-fA-F]$'
                block:
                  - '^/dev/[a-zA-Z0-9._:/-]+$'
              failureDomain: '^[a-zA-Z0-9]([-_.a-zA-Z0-9]*[a-zA-Z0-9])?$'
              site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
              spdkSystemMemory: '^[0-9]+(G|GI|GB|GiB|M|MI|MB|MiB|g|gi|gb|gib|m|mi|mb|mib)?$'
              reservedSystemCPU: '^[0-9]+(-[0-9]+)?(,[0-9]+(-[0-9]+)?)*$'
              journalManager:
                count: integer
                percentPerDevice: integer
          cluster:
            vcpuCount: integer
            maxSubsystemCount: integer
            minHugePagesSize: string
            socketsToUse:
              - string
            nodesPerSocket: integer
            stripe:
              dataChunks: integer
              parityChunks: integer
      nodeRefs:
        - string
    storageCluster:
      name: string
      uuid: string
      phase: string
      pool: string
      nodes:
        - name: string
          phase: string
          hostname: string
conditions:
  - Condition
observedGeneration: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[StretchedClusterPhase](#stretchedclusterphase)_ | Phase is the request's own progress across both sites. |  | Enum: [Pending Discovering Drafted LeaderCreating FollowerJoining Ready Degraded Failed] <br />Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the request moves. |  | Optional: \{\} <br /> |
| `clusterUUID` _string_ | ClusterUUID is the backend cluster, once the leader's StorageCluster<br />reports it. |  | Optional: \{\} <br /> |
| `lostSite` _string_ | LostSite is the site the control plane records as out of service, as a<br />surviving site's StorageCluster reports it. Empty while both sites serve.<br />The roles can be swapped away from a lost leader once its fence is done. |  | Optional: \{\} <br /> |
| `sites` _[StretchedClusterSiteStatus](#stretchedclustersitestatus) array_ | Sites reports each site, keyed by its managed cluster. |  | MaxItems: 2 <br />Optional: \{\} <br /> |
| `conditions` _[Condition](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#condition-v1-meta) array_ | Conditions: Delivered (both works are applied), Drafted (both drafts name<br />nodes), Approved (both drafts are approved), Ready (both StorageClusters<br />are Online on one backend cluster). |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from. |  | Optional: \{\} <br /> |


#### StretchedNodeSpec



StretchedNodeSpec describes a node of a stretched cluster's other site.



_Appears in:_
- [StorageNodeSpec](#storagenodespec)

_Example:_

```yaml
remote: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `remote` _boolean_ | Remote marks a node of the other site, listed on this cluster from the<br />control plane so that either site shows every node. A remote node runs no<br />workload on this cluster, admits no StorageNodeOps, and is recreated from<br />the control plane if deleted; its own site's operator manages it.<br />Immutable. |  | Optional: \{\} <br /> |


#### StretchedRole

_Underlying type:_ _string_

StretchedRole is which of a stretched cluster's two sites owns the backend
cluster's cluster-wide operations.

_Validation:_
- Enum: [Leader Follower]

_Appears in:_
- [StretchedClusterSiteStatus](#stretchedclustersitestatus)
- [StretchedSite](#stretchedsite)
- [StretchedSpec](#stretchedspec)
- [StretchedStatus](#stretchedstatus)

| Field | Description |
| --- | --- |
| `Leader` | StretchedRoleLeader is the site whose operator creates the backend<br />cluster, activates it, and runs every cluster-wide operation.<br /> |
| `Follower` | StretchedRoleFollower is the site whose operator adopts the cluster the<br />leader created and manages only its own site's nodes.<br /> |


#### StretchedSite



StretchedSite is one of the two sites: a managed cluster, the backend site
its nodes join, and its role.



_Appears in:_
- [StretchedClusterSpec](#stretchedclusterspec)

_Example:_

```yaml
cluster: string
site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
role: StretchedRole
siteNamespace: string
discover:
  enableControlPlaneNodes: boolean
  workers:
    - string
  nodeSelector:
    string: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `cluster` _string_ | Cluster is the OCM ManagedCluster hosting this site. Its namespace on the<br />hub holds the site's ManifestWork and views. It identifies the entry, so<br />it cannot change. |  | MaxLength: 63 <br />MinLength: 1 <br />Required: \{\} <br /> |
| `site` _string_ | Site is the backend site name every storage node of this managed cluster<br />joins with. Immutable: it is a property of the installation. |  | MaxLength: 63 <br />Pattern: `^[A-Za-z0-9][A-Za-z0-9._-]\{0,62\}$` <br />Required: \{\} <br /> |
| `role` _[StretchedRole](#stretchedrole)_ | Role is Leader or Follower. It may be swapped between the two sites after<br />creation, as one change to both entries, once both sites' clusters are<br />Ready. |  | Enum: [Leader Follower] <br />Required: \{\} <br /> |
| `siteNamespace` _string_ | SiteNamespace is the simplyblock operator's namespace on the site, where<br />the discovery, the draft, and the StorageCluster live. | simplyblock | MaxLength: 63 <br />Optional: \{\} <br /> |
| `discover` _[StorageSiteDiscovery](#storagesitediscovery)_ | Discover is the discovery this site runs: which workers are inspected.<br />Immutable: another discovery would not rewrite the site's draft already<br />written, so a different discovery is a new stretched cluster.<br />The block defaults to empty, so a manifest without it and a typed<br />write, which always carries it, store the same value. | \{  \} | Optional: \{\} <br /> |


#### StretchedSiteLink

_Underlying type:_ _string_

StretchedSiteLink is the state of the site link to the other site's operator.

_Validation:_
- Enum: [Connected Unreachable]

_Appears in:_
- [StretchedStatus](#stretchedstatus)

| Field | Description |
| --- | --- |
| `Connected` | StretchedSiteLinkConnected: the other site's operator answered over the<br />site link on the last check.<br /> |
| `Unreachable` | StretchedSiteLinkUnreachable: it did not. The operator's log and the<br />SiteLinkUnreachable event carry why.<br /> |


#### StretchedSpec



StretchedSpec is one site's part of a stretched cluster: the backend site its
nodes join, the other site's name, and the role it plays.

A ClusterDeploymentConfig's template embeds this type, and a draft takes any
edit until it is approved, so the update rules are the StorageClusterSpec's
rather than this type's.



_Appears in:_
- [ClusterTemplate](#clustertemplate)
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
site: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
peerSite: '^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$'
peerCluster: string
role: StretchedRole
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `site` _string_ | Site is the backend site every node this StorageCluster adds belongs to.<br />Immutable on a StorageCluster: a site is a property of the installation. |  | MaxLength: 63 <br />Pattern: `^[A-Za-z0-9][A-Za-z0-9._-]\{0,62\}$` <br />Required: \{\} <br /> |
| `peerSite` _string_ | PeerSite is the other site's backend name. Nodes the control plane reports<br />on it are listed here as remote StorageNodes. Immutable on a<br />StorageCluster. |  | MaxLength: 63 <br />Pattern: `^[A-Za-z0-9][A-Za-z0-9._-]\{0,62\}$` <br />Required: \{\} <br /> |
| `peerCluster` _string_ | PeerCluster is the other site's managed cluster: the name the hub knows<br />it by, and the one the site link reaches that site's operator by. Empty<br />means the same as peerSite.<br />The operator writes it on a StorageCluster, and the hub's work agent on a<br />site's ClusterDeploymentConfig, which embeds this type. |  | MaxLength: 63 <br />Optional: \{\} <br /> |
| `role` _[StretchedRole](#stretchedrole)_ | Role is Leader or Follower. A leader creates and activates the backend<br />cluster and runs every cluster-wide operation; a follower adopts the<br />cluster and manages only its own site's nodes. A change is a role swap,<br />delivered from the hub: the hub's work agent re-delivers a site's<br />ClusterDeploymentConfig with the new role, and the operator carries it onto<br />the StorageCluster. |  | Enum: [Leader Follower] <br />Required: \{\} <br /> |


#### StretchedStatus



StretchedStatus is this site's view of its stretched cluster, read from the
control plane.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

_Example:_

```yaml
role: StretchedRole
lostSite: string
siteRecord: string
peerNodes: integer
peerNodesOnline: integer
siteLink: StretchedSiteLink
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `role` _[StretchedRole](#stretchedrole)_ | Role is the role this site's operator last acted on. It differs from<br />spec.stretched.role only while a role swap is being taken up. |  | Enum: [Leader Follower] <br />Optional: \{\} <br /> |
| `lostSite` _string_ | LostSite is the site the control plane records as out of service, empty<br />while both sites serve. |  | Optional: \{\} <br /> |
| `siteRecord` _string_ | SiteRecord is how far the control plane's handling of lostSite got, in the<br />control plane's own words: draining, down, fencing, or done. Empty while<br />both sites serve. |  | Optional: \{\} <br /> |
| `peerNodes` _integer_ | PeerNodes is the number of the other site's storage nodes the control<br />plane lists. |  | Optional: \{\} <br /> |
| `peerNodesOnline` _integer_ | PeerNodesOnline is how many of them are online. |  | Optional: \{\} <br /> |
| `siteLink` _[StretchedSiteLink](#stretchedsitelink)_ | SiteLink is whether this site's operator reaches the other site's over<br />the site link. Empty when the operator runs no site link. |  | Enum: [Connected Unreachable] <br />Optional: \{\} <br /> |


#### StripeSpec



StripeSpec is the erasure-coding layout: how many data chunks a stripe
carries and how many parity chunks protect them.

The pair is one of the seven schemes simplyblock supports, and the rule below
is the same set the control plane holds in SUPPORTED_ERASURE_CODING_SCHEMES.
It is stated here as well because the control plane's refusal arrives at the
cluster create, which is several steps and — for a cluster a deployment config
produced — one irreversible approval after the apply that stated the scheme.

Each scheme also has a storage-node count below which it must not be used,
which is ndcs+npcs nodes to place a stripe across plus one spare per tolerated
failure to rebuild onto: 1 for 1+0, 3 for 1+1, 4 for 2+1, 6 for 4+1, 5 for
1+2, 6 for 2+2, and 8 for 4+2. That is not expressible here, because the nodes
are objects of their own and a cluster is created before any of them exists.
It is answered by the deployment config's validation, by its approval webhook,
and by the cluster's activation gate.



_Appears in:_
- [ClusterTemplate](#clustertemplate)
- [NodeSetClusterOverrides](#nodesetclusteroverrides)
- [StorageClusterSpec](#storageclusterspec)
- [StorageSiteSizing](#storagesitesizing)

_Example:_

```yaml
dataChunks: integer
parityChunks: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `dataChunks` _integer_ | DataChunks is the number of data chunks per stripe (ndcs). |  | Minimum: 1 <br />Optional: \{\} <br /> |
| `parityChunks` _integer_ | ParityChunks is the number of parity chunks per stripe (npcs), and<br />therefore how many chunk losses a stripe survives. |  | Minimum: 0 <br />Optional: \{\} <br /> |


#### SubsystemSide

_Underlying type:_ _string_

SubsystemSide is which NVMe-oF subsystem a moving volume's namespace is
exported by.

_Validation:_
- Enum: [Source Target]

_Appears in:_
- [JoinConsistencyGroupStatus](#joinconsistencygroupstatus)

| Field | Description |
| --- | --- |
| `Source` | SubsystemSideSource is the subsystem the namespace was in before the<br />operation.<br /> |
| `Target` | SubsystemSideTarget is the subsystem the operation moves it to.<br /> |


#### SuperclusterMemberStatus



SuperclusterMemberStatus is one member as the supercluster last read it.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

_Example:_

```yaml
name: string
uuid: string
phase: StorageClusterPhase
placementEligible: boolean
capacity:
  totalBytes: integer
  usedBytes: integer
  provisionedBytes: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `name` _string_ | Name is the member StorageCluster. |  |  |
| `uuid` _string_ | UUID is the member's backend cluster UUID, empty until it is created. |  | Optional: \{\} <br /> |
| `phase` _[StorageClusterPhase](#storageclusterphase)_ | Phase is the member's own phase. |  | Enum: [Pending Creating Provisioning Activating Online Shrinking Rebalancing Degraded Unavailable Suspended] <br />Optional: \{\} <br /> |
| `placementEligible` _boolean_ | PlacementEligible says whether new volumes may be placed in this member:<br />placement not disabled, not being removed, serving, and holding every pool<br />of the supercluster. |  | Optional: \{\} <br /> |
| `capacity` _[AggregateCapacity](#aggregatecapacity)_ | Capacity is the member's own capacity reading. |  | Optional: \{\} <br /> |


#### SuperclusterPlacement



SuperclusterPlacement is how a supercluster places new volumes.



_Appears in:_
- [SuperclusterSpec](#superclusterspec)

_Example:_

```yaml
strategy: PlacementStrategy
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `strategy` _[PlacementStrategy](#placementstrategy)_ | Strategy ranks the members that can take a new volume. Defaults to<br />MostAvailableCapacity. | MostAvailableCapacity | Enum: [MostAvailableCapacity LeastProvisioned LeastVolumes] <br />Optional: \{\} <br /> |


#### SuperclusterSpec



SuperclusterSpec makes a StorageCluster a supercluster: one cluster to
Kubernetes, made of the member clusters whose superclusterRef names it.



_Appears in:_
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
placement:
  strategy: PlacementStrategy
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `placement` _[SuperclusterPlacement](#superclusterplacement)_ | Placement is how new volumes are placed among the members. |  | Optional: \{\} <br /> |


#### SwapHost



SwapHost is one node consuming a moving volume, and how far its part of the
swap got.



_Appears in:_
- [JoinConsistencyGroupStatus](#joinconsistencygroupstatus)

_Example:_

```yaml
node: string
persistentVolumes:
  - string
instanceUID: string
prepared: boolean
suspended: boolean
resumed: boolean
released: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `node` _string_ | Node is the Kubernetes node. |  | Required: \{\} <br /> |
| `persistentVolumes` _string array_ | PersistentVolumes are the moving volumes the node consumes, which are<br />the ones it holds and releases. |  | Optional: \{\} <br /> |
| `instanceUID` _string_ | InstanceUID identifies the CSI node plugin process that acknowledged the<br />steps below. A different value means the plugin restarted since. |  | Optional: \{\} <br /> |
| `prepared` _boolean_ | Prepared is set once the node holds paths to the target subsystem. |  | Optional: \{\} <br /> |
| `suspended` _boolean_ | Suspended is set once the node holds the I/O of every moving volume it<br />consumes. |  | Optional: \{\} <br /> |
| `resumed` _boolean_ | Resumed is set once the node released that I/O on the subsystem named by<br />namespacesAt. |  | Optional: \{\} <br /> |
| `released` _boolean_ | Released is set once the node disconnected the subsystem it no longer<br />uses. |  | Optional: \{\} <br /> |


#### TalosMachineConfigMode

_Underlying type:_ _string_

TalosMachineConfigMode is who writes a Talos worker's machine config, the
huge-page pool and the kubelet's CPU topology.

_Validation:_
- Enum: [Preprovisioned Managed]

_Appears in:_
- [ClusterTemplate](#clustertemplate)
- [StorageNodesSpec](#storagenodesspec)

| Field | Description |
| --- | --- |
| `Preprovisioned` | TalosMachineConfigPreprovisioned: the cluster's operator puts the pool<br />and the kubelet settings in the machine config before the node is<br />added; the node verifies them and applies nothing. The default.<br /> |
| `Managed` | TalosMachineConfigManaged: the node patches the machine config through<br />the Talos API, with the os:admin credentials Secret in the namespace.<br /> |


#### TestFailover



TestFailover is a one-way, non-disruptive test-failover drill. It recovers a
source volume, or a consistency group, from a snapshot into an isolated
namespace on a chosen cluster as bound PVCs, without touching the source. The
hub reads the source on its cluster and places the bubble on the recovery
cluster through OCM. It runs to a terminal phase, or holds Ready until it is
deleted, and deletion reclaims the clones and any snapshots the drill took.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: TestFailover
metadata:
  name: string
spec:
  scope: TestFailoverScope
  sourceCluster: string
  sourceStorageCluster: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
  sourceNamespace: string
  sourceRef: string
  bubbleCluster: string
  bubbleNamespace: string
status:
  phase: TestFailoverPhase
  step: KubeSnapshot
  message: string
  triggered: boolean
  observedGeneration: integer
  clones:
    - sourceRef: string
      sourceHandle: string
      snapshotID: string
      cloneID: string
      pvcName: string
      sizeBytes: integer
      sourceVolumeContext:
        string: string
      sourceFSType: string
      sourceVolumeMode: string
  report:
    bubbleCluster: string
    recoveryPoint: string
    recoveryPointTime: Time
    recoveryPointAgeSeconds: integer
    invariantsHeld: boolean
  startedAt: Time
  readyAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `TestFailover` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[TestFailoverSpec](#testfailoverspec)_ |  |  |  |
| `status` _[TestFailoverStatus](#testfailoverstatus)_ |  |  |  |


#### TestFailoverClone



TestFailoverClone is one recovered volume: the source it came from, the
snapshot and clone the drill built, and the PVC placed on the bubble cluster.



_Appears in:_
- [TestFailoverStatus](#testfailoverstatus)

_Example:_

```yaml
sourceRef: string
sourceHandle: string
snapshotID: string
cloneID: string
pvcName: string
sizeBytes: integer
sourceVolumeContext:
  string: string
sourceFSType: string
sourceVolumeMode: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `sourceRef` _string_ | SourceRef is the source volume, or group member, the recovered volume maps<br />to. |  |  |
| `sourceHandle` _string_ | SourceHandle is the source volume's backend handle, read from its PV. |  | Optional: \{\} <br /> |
| `snapshotID` _string_ | SnapshotID is the recovery-point snapshot: the replicated snapshot already on<br />the bubble cluster's backend that the clone is built from. |  | Optional: \{\} <br /> |
| `cloneID` _string_ | CloneID is the backend id of the writable clone. |  | Optional: \{\} <br /> |
| `pvcName` _string_ | PVCName is the bound PVC in the bubble namespace on the bubble cluster. |  | Optional: \{\} <br /> |
| `sizeBytes` _integer_ | SizeBytes is the recovered volume's size. |  | Optional: \{\} <br /> |
| `sourceVolumeContext` _object (keys:string, values:string)_ | SourceVolumeContext is the source PV's CSI volumeAttributes, minus the<br />identity and provisioner keys, carried onto the bubble PV so the node plugin<br />receives a non-nil VolumeContext when it stages the clone. The clone's own<br />identity (NQN, connections, nsId, and so on) is re-resolved from the clone<br />handle at stage time, so only the class-level parameters are carried; the<br />identity keys are dropped so a failed clone lookup can never point the mount<br />back at the source. |  | Optional: \{\} <br /> |
| `sourceFSType` _string_ | SourceFSType is the source PV's CSI fsType, carried onto the bubble PV so the<br />node plugin stages the clone with the filesystem it actually carries. The<br />clone is a block copy of the source, so its filesystem is the source's; an<br />empty fsType makes the node plugin default to ext4 and refuse to mount an XFS<br />volume. |  | Optional: \{\} <br /> |
| `sourceVolumeMode` _string_ | SourceVolumeMode is the source PV's volumeMode (Filesystem or Block),<br />carried onto the bubble PV and PVC. A VM's disk is a Block claim; a bubble<br />claim that omitted the mode defaulted to Filesystem and the kubelet asked<br />the node plugin to mount a raw guest disk (2026-10-03). |  | Optional: \{\} <br /> |


#### TestFailoverPhase

_Underlying type:_ _string_

TestFailoverPhase is the drill's own progress.

_Validation:_
- Enum: [Pending Provisioning Ready Failed TearingDown]

_Appears in:_
- [TestFailoverStatus](#testfailoverstatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Provisioning` |  |
| `Ready` |  |
| `Failed` |  |
| `TearingDown` |  |


#### TestFailoverReport



TestFailoverReport is the evidence a drill produces.



_Appears in:_
- [TestFailoverStatus](#testfailoverstatus)

_Example:_

```yaml
bubbleCluster: string
recoveryPoint: string
recoveryPointTime: Time
recoveryPointAgeSeconds: integer
invariantsHeld: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `bubbleCluster` _string_ | BubbleCluster is the cluster the drill recovered onto. |  | Optional: \{\} <br /> |
| `recoveryPoint` _string_ | RecoveryPoint is the snapshot or group generation the drill recovered. |  | Optional: \{\} <br /> |
| `recoveryPointTime` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | RecoveryPointTime is when that point was taken. |  | Optional: \{\} <br /> |
| `recoveryPointAgeSeconds` _integer_ | RecoveryPointAgeSeconds is the drill time minus the recovery-point time. |  | Optional: \{\} <br /> |
| `invariantsHeld` _boolean_ | InvariantsHeld is true only when the source fingerprint taken before the<br />drill matches the one taken at Ready. A Ready drill with this false is a<br />defect. |  | Optional: \{\} <br /> |


#### TestFailoverScope

_Underlying type:_ _string_

TestFailoverScope selects what a drill recovers.

_Validation:_
- Enum: [Volume Group]

_Appears in:_
- [TestFailoverSpec](#testfailoverspec)

| Field | Description |
| --- | --- |
| `Volume` | TestFailoverScopeVolume recovers a single source volume, named by a PVC.<br /> |
| `Group` | TestFailoverScopeGroup recovers a consistency group from one<br />group-consistent point.<br /> |


#### TestFailoverSpec



TestFailoverSpec is the request for one non-disruptive test-failover drill.

The source is named by where it runs and what it is, so the hub can find it
without anyone extracting a backend handle by hand. SourceNamespace is
required for a Volume drill, where the source is a PVC, and unused for a Group
drill, where SourceRef names a consistency group.



_Appears in:_
- [TestFailover](#testfailover)

_Example:_

```yaml
scope: TestFailoverScope
sourceCluster: string
sourceStorageCluster: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
sourceNamespace: string
sourceRef: string
bubbleCluster: string
bubbleNamespace: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `scope` _[TestFailoverScope](#testfailoverscope)_ | Scope selects what the drill recovers. Immutable. |  | Enum: [Volume Group] <br />Required: \{\} <br /> |
| `sourceCluster` _string_ | SourceCluster is the OCM ManagedCluster the source runs on. The hub reads<br />the source there through a ManagedClusterView. Immutable. |  | Required: \{\} <br /> |
| `sourceStorageCluster` _string_ | SourceStorageCluster is the backend UUID of the storage cluster the<br />source lives on. A Group drill resolves the group there. Without it the<br />UUID comes from a local StorageCluster named like SourceCluster, which a<br />hub apart from the sites does not have; the DR hub sets it. Immutable.<br />Left unset at creation, it cannot be set later. |  | Pattern: `^[0-9a-fA-F]\{8\}-[0-9a-fA-F]\{4\}-[0-9a-fA-F]\{4\}-[0-9a-fA-F]\{4\}-[0-9a-fA-F]\{12\}$` <br />Optional: \{\} <br /> |
| `sourceNamespace` _string_ | SourceNamespace is the namespace of the source PVC on SourceCluster.<br />Required for scope=Volume. Immutable. |  | Optional: \{\} <br /> |
| `sourceRef` _string_ | SourceRef names the source on SourceCluster: a PersistentVolumeClaim in<br />SourceNamespace (scope=Volume), or a consistency group (scope=Group).<br />Immutable. |  | Required: \{\} <br /> |
| `bubbleCluster` _string_ | BubbleCluster is the OCM ManagedCluster to recover onto: a DR target holding<br />the replicated point, or another cluster. It must differ from SourceCluster;<br />test-failover recovers onto a different cluster, never in place. Immutable. |  | Required: \{\} <br /> |
| `bubbleNamespace` _string_ | BubbleNamespace is the namespace on the bubble cluster where the recovered<br />PVCs are created. Immutable. | bubble | Optional: \{\} <br /> |


#### TestFailoverStatus



TestFailoverStatus is the observed state of one drill.



_Appears in:_
- [TestFailover](#testfailover)

_Example:_

```yaml
phase: TestFailoverPhase
step: KubeSnapshot
message: string
triggered: boolean
observedGeneration: integer
clones:
  - sourceRef: string
    sourceHandle: string
    snapshotID: string
    cloneID: string
    pvcName: string
    sizeBytes: integer
    sourceVolumeContext:
      string: string
    sourceFSType: string
    sourceVolumeMode: string
report:
  bubbleCluster: string
  recoveryPoint: string
  recoveryPointTime: Time
  recoveryPointAgeSeconds: integer
  invariantsHeld: boolean
startedAt: Time
readyAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[TestFailoverPhase](#testfailoverphase)_ | Phase is the drill's own progress. |  | Enum: [Pending Provisioning Ready Failed TearingDown] <br />Optional: \{\} <br /> |
| `step` _[KubeSnapshot](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/statemachine/kubernetes.go)_ | Step is the position of the running drill's state machine. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as the<br />drill moves, and never a log. |  | Optional: \{\} <br /> |
| `triggered` _boolean_ | Triggered records that the current step's side effect was issued, so a<br />restart does not repeat it. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the generation the rest of this status was computed<br />from, so a stale status can be told from a current one. |  | Optional: \{\} <br /> |
| `clones` _[TestFailoverClone](#testfailoverclone) array_ | Clones is one entry per recovered volume. |  | Optional: \{\} <br /> |
| `report` _[TestFailoverReport](#testfailoverreport)_ | Report is the drill's evidence, populated as it reaches Ready. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the drill started. |  | Optional: \{\} <br /> |
| `readyAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | ReadyAt is when every recovered PVC became bound. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when the drill reached a terminal phase. |  | Optional: \{\} <br /> |




#### ThroughputLimits



ThroughputLimits are throughput ceilings in megabytes per second. The unit is
the field's rather than the value's, which is why the class keys these reach
spell it out: a parameter map has no type to carry it.



_Appears in:_
- [PoolLimits](#poollimits)
- [PoolLimitsStatus](#poollimitsstatus)
- [VolumeDefaults](#volumedefaults)

_Example:_

```yaml
read: integer
write: integer
readWrite: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `read` _integer_ | Read is the read-only ceiling, written as max_read_mbytes_per_sec. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `write` _integer_ | Write is the write-only ceiling, written as max_write_mbytes_per_sec. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `readWrite` _integer_ | ReadWrite is the ceiling on both directions together, written as<br />max_mbytes_per_sec. It is not an access mode, which is the confusion the<br />older class key qos_rw_mbytes invited. |  | Minimum: 0 <br />Optional: \{\} <br /> |


#### UpgradeSpec



UpgradeSpec parameterizes the Upgrade action and is ignored by the others.



_Appears in:_
- [ControlPlaneOpsSpec](#controlplaneopsspec)

_Example:_

```yaml
image: ImageReference
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `image` _[ImageReference](https://github.com/simplyblock/simplyblock-operator/blob/main/atlas-lib/crdtypes/image.go)_ | Image is the version to move to. It replaces<br />ControlPlane.spec.source.managed.image when the operation succeeds, so the<br />entity keeps describing what is running. |  | Required: \{\} <br /> |


#### ValidationJob



ValidationJob is one Job started to check a path is reachable from one node.

It is tracked so that Verifying can delete every Job the operation started,
including after a restart. The namespace is recorded for the same reason
spec.migrate.targetNodeRef carries one: a Job is namespaced and this object
is not, so a name alone would not locate it.



_Appears in:_
- [MigrationStatus](#migrationstatus)
- [RelocateStatus](#relocatestatus)

_Example:_

```yaml
namespace: string
name: string
node: string
succeeded: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `namespace` _string_ |  |  | Required: \{\} <br /> |
| `name` _string_ |  |  | Required: \{\} <br /> |
| `node` _string_ | Node is the worker the Job is pinned to, which is a node consuming one of<br />the migrated subsystem's volumes. |  | Optional: \{\} <br /> |
| `succeeded` _boolean_ | Succeeded records a node whose paths were checked and found ready, so a<br />restart does not run the check again on a node that already passed and<br />whose Job its own TTL may already have reaped. |  | Optional: \{\} <br /> |


#### VaultKMS



VaultKMS configures the HashiCorp Vault key store.



_Appears in:_
- [KMSSpec](#kmsspec)

_Example:_

```yaml
endpoint: '^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]{1,5})?(/.*)?$'
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `endpoint` _string_ | Endpoint is the Vault endpoint, for example, https://vault.example.com:8200.<br />It must use HTTPS, because the control plane talks to Vault over TLS only<br />and refuses any other scheme. Rejected unless it resolves to an external<br />address. |  | Pattern: `^[a-zA-Z][a-zA-Z0-9+.-]*://[a-zA-Z0-9.-]+(:[0-9]\{1,5\})?(/.*)?$` <br />Required: \{\} <br /> |


#### VolumeAutoPlacementSettings



VolumeAutoPlacementSettings configures automatic, latency-driven volume
rebalancing. Whether it runs at all is
StorageClusterSpec.EnableVolumeAutoPlacement.



_Appears in:_
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
disableMigration: boolean
evaluationInterval: Duration
imbalanceThreshold: integer
minHotColdDifferencePct: integer
defaultCoolDownSeconds: integer
maxVolumeMigrationsPerCycle: integer
storageNodeCandidateCount: integer
prometheusURL: string
enableLatencyBenchmark: boolean
latencyBenchmarkInterval: Duration
baselineStrategy: BaselineStrategy
baselineWindow: Duration
baselineColdStart: BaselineColdStartPolicy
baselineMinSamples: integer
baselineOutlierK: float
iopsWeight: float
throughputWeight: float
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `disableMigration` _boolean_ | DisableMigration stops the rebalancer creating PersistentVolume<br />migrations while leaving every other part of a cycle running: load is<br />evaluated, deviations are computed, candidates are selected, and metrics<br />are emitted, and the migrations are discarded rather than created. It is<br />the dry run, and it is spelled as a disable because the behavior it<br />governs is on by default. |  | Optional: \{\} <br /> |
| `evaluationInterval` _[Duration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#duration-v1-meta)_ | EvaluationInterval is how often the rebalancer evaluates load. Defaults<br />to 60s. |  | Optional: \{\} <br /> |
| `imbalanceThreshold` _integer_ | ImbalanceThreshold is the latency deviation from baseline, in percent, a<br />node must exceed before it is considered a rebalancing source. Defaults<br />to 80. |  | Optional: \{\} <br /> |
| `minHotColdDifferencePct` _integer_ | MinHotColdDifferencePct is how far below the hot source, in percentage<br />points of deviation, a candidate target must be before a volume is moved.<br />It is what stops a migration between two near-equally loaded nodes.<br />Defaults to 20. |  | Optional: \{\} <br /> |
| `defaultCoolDownSeconds` _integer_ | DefaultCoolDownSeconds is how long a volume is left alone after it has<br />been migrated. Defaults to 600. |  | Optional: \{\} <br /> |
| `maxVolumeMigrationsPerCycle` _integer_ | MaxVolumeMigrationsPerCycle caps how many volumes one cycle moves.<br />Defaults to 10. |  | Optional: \{\} <br /> |
| `storageNodeCandidateCount` _integer_ | StorageNodeCandidateCount is how many of the most loaded nodes are<br />evaluated each cycle to find the best source. Defaults to 3. |  | Optional: \{\} <br /> |
| `prometheusURL` _string_ | PrometheusURL is required when MetricsBackend is Prometheus. |  | Optional: \{\} <br /> |
| `enableLatencyBenchmark` _boolean_ | EnableLatencyBenchmark turns on fio-based NVMe-oF latency measurement<br />through Kubernetes Jobs. It is off unless set to true. The Jobs run the<br />rebalancer image that volume migration runs: rebalancerImage under<br />volumeMigrationSettings, or the operator's own release. |  | Optional: \{\} <br /> |
| `latencyBenchmarkInterval` _[Duration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#duration-v1-meta)_ | LatencyBenchmarkInterval is how often those Jobs run against each storage<br />node. It also sets the step of the rolling-window baseline query, which<br />is the cadence at which the probe sidecar publishes samples. Defaults to<br />5m. |  | Optional: \{\} <br /> |
| `baselineStrategy` _[BaselineStrategy](#baselinestrategy)_ | BaselineStrategy selects how the per-node baseline is derived. Defaults<br />to RollingWindow. |  | Enum: [Benchmark RollingWindow] <br />Optional: \{\} <br /> |
| `baselineWindow` _[Duration](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#duration-v1-meta)_ | BaselineWindow is the look-back the RollingWindow strategy reduces.<br />Defaults to 6h. |  | Optional: \{\} <br /> |
| `baselineColdStart` _[BaselineColdStartPolicy](#baselinecoldstartpolicy)_ | BaselineColdStart selects what happens to an under-sampled node. Defaults<br />to PartialWindow. |  | Enum: [Defer PartialWindow] <br />Optional: \{\} <br /> |
| `baselineMinSamples` _integer_ | BaselineMinSamples is the sample count below which a node counts as<br />under-sampled. Defaults to 6. |  | Optional: \{\} <br /> |
| `baselineOutlierK` _float_ | BaselineOutlierK is the Hampel-identifier threshold: a sample is rejected<br />when it lies more than k·1.4826·MAD from the window median, so a lower<br />value rejects more. Defaults to 3.0. |  | Optional: \{\} <br /> |
| `iopsWeight` _float_ | IOPSWeight weights per-volume IOPS in the volume I/O score. Defaults to<br />1.0. |  | Optional: \{\} <br /> |
| `throughputWeight` _float_ | ThroughputWeight weights per-volume throughput, in MB/s, in the volume<br />I/O score. Defaults to 0.1. |  | Optional: \{\} <br /> |


#### VolumeDefaults



VolumeDefaults are the defaults every volume in the pool is created with. They
are what a StorageClass assigned to this pool is expected to carry in its
parameters, which is how they reach the CSI driver, and the whole block is
immutable once set for that reason: StorageClass.parameters is immutable in
the Kubernetes API, so a pool whose defaults changed would have a class the
operator cannot update and a spec that no longer describes it.

The striping rules repeat what the CSI driver refuses at CreateVolume, so a
pool that could never provision a volume is refused when it is written rather
than on every claim. Whether the width fits the cluster is the admission
webhook's, since it needs the cluster's storage nodes.



_Appears in:_
- [StoragePoolSpec](#storagepoolspec)

_Example:_

```yaml
iops: integer
throughput:
  read: integer
  write: integer
  readWrite: integer
filesystem: string
enableCompression: boolean
enableClientCompression: boolean
enableClientDeduplication: boolean
enableReplication: boolean
enableDHCHAP: boolean
priorityClass: string
fabric: string
maxNamespacesPerSubsystem: integer
tune2fsReservedBlocks: string
stripeWidth: integer
stripeSize: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `iops` _integer_ | IOPS is each volume's ceiling on operations per second, both directions<br />together. Zero is unlimited. It is written into the class as max_iops. |  | Minimum: 0 <br />Optional: \{\} <br /> |
| `throughput` _[ThroughputLimits](#throughputlimits)_ | Throughput is each volume's throughput ceiling, in megabytes per second. |  | Optional: \{\} <br /> |
| `filesystem` _string_ | Filesystem is what a volume is formatted with. The values are the kernel's<br />names for filesystems, which is why they are not recased: this group did<br />not invent the words. | xfs | Enum: [ext4 xfs] <br />Optional: \{\} <br /> |
| `enableCompression` _boolean_ | EnableCompression compresses logical volumes. |  | Optional: \{\} <br /> |
| `enableClientCompression` _boolean_ | EnableClientCompression compresses each volume on the node that consumes<br />it (VDO), before a write ever reaches the wire, rather than on the storage<br />node. Distinct from EnableCompression, and independent of<br />EnableClientDeduplication: either, both, or neither may be set. A volume<br />requesting this is pinned to a node whose kernel can run dm-vdo. |  | Optional: \{\} <br /> |
| `enableClientDeduplication` _boolean_ | EnableClientDeduplication deduplicates each volume on the node that<br />consumes it (VDO), independent of EnableClientCompression. It carries a<br />significant fixed RAM cost per volume for VDO's index, so it is meant for<br />the pools where duplicate data is actually expected (VM images, container<br />layers, backup targets) rather than enabled by default. |  | Optional: \{\} <br /> |
| `enableReplication` _boolean_ | EnableReplication replicates logical volumes. |  | Optional: \{\} <br /> |
| `enableDHCHAP` _boolean_ | EnableDHCHAP authenticates NVMe-oF connections to this pool's volumes.<br />Authentication is only enforced when AllowedNodes is non-empty, because<br />the generated class gets its node selector from that list and a class's<br />parameters cannot be edited afterward. |  | Optional: \{\} <br /> |
| `priorityClass` _string_ | PriorityClass is the I/O service class the pool's volumes run in: the<br />name of one of the cluster's spec.serviceClasses.classes. Omitted, they<br />run in Default. A volume whose class the cluster does not define is not<br />created. |  | Optional: \{\} <br /> |
| `fabric` _string_ | Fabric is the storage fabric a volume is served over, defaulting to the<br />cluster's. |  | Optional: \{\} <br /> |
| `maxNamespacesPerSubsystem` _integer_ | MaxNamespacesPerSubsystem caps how many namespaces share one NVMe-oF<br />subsystem. |  | Minimum: 1 <br />Optional: \{\} <br /> |
| `tune2fsReservedBlocks` _string_ | Tune2fsReservedBlocks is the reserved-block percentage passed to tune2fs<br />on an ext4 volume. Empty means the filesystem's own default, which is not<br />the same as `0`: the node plugin skips the call entirely when this is<br />empty, and runs `tune2fs -m 0` when it is `0`. |  | Optional: \{\} <br /> |
| `stripeWidth` _integer_ | StripeWidth stripes each volume across this many storage nodes of the<br />cluster: the CSI driver creates that many logical volumes of equal size,<br />each on a different node, and the node consuming the volume stripes them<br />into one device with LVM. Omitted, 0, or 1 is an ordinary volume. It has to<br />be no more than the cluster's storage nodes, or every claim is refused, and<br />it cannot be combined with client-side compression or deduplication or with<br />replication. Written into the class as stripe_width<br />(csi-driver/docs/striped-volumes.md). |  | Maximum: 128 <br />Minimum: 0 <br />Optional: \{\} <br /> |
| `stripeSize` _string_ | StripeSize is how much of a striped volume each member takes before the<br />next one does. Omitted, the CSI driver uses 64Ki. Requires a StripeWidth of<br />2 or more. Written into the class as stripe_size. |  | Enum: [4Ki 8Ki 16Ki 32Ki 64Ki 128Ki 256Ki 512Ki 1Mi] <br />Optional: \{\} <br /> |


#### VolumeGroupReplicationOps



VolumeGroupReplicationOps is a one-shot operation on the consistency group of a
VolumeGroupReplication on this site. It drives its action to completion, records
the result, and is then inert. The Fence action fences every member of the group
and stops its replication, for a site whose application was failed over to
another site.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: VolumeGroupReplicationOps
metadata:
  name: string
spec:
  volumeGroupReplicationRef: string
  action: VolumeGroupReplicationOpsAction
status:
  phase: VolumeGroupReplicationOpsPhase
  step:
    state: VolumeGroupReplicationOpsStep
    deadline: Time
  message: string
  observedGeneration: integer
  groupHandle: string
  members:
    - volumeID: string
      fenced: boolean
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `VolumeGroupReplicationOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[VolumeGroupReplicationOpsSpec](#volumegroupreplicationopsspec)_ |  |  |  |
| `status` _[VolumeGroupReplicationOpsStatus](#volumegroupreplicationopsstatus)_ |  |  |  |


#### VolumeGroupReplicationOpsAction

_Underlying type:_ _string_

VolumeGroupReplicationOpsAction is the operation to perform on the target.

_Validation:_
- Enum: [Fence]

_Appears in:_
- [VolumeGroupReplicationOpsSpec](#volumegroupreplicationopsspec)

| Field | Description |
| --- | --- |
| `Fence` | VolumeGroupReplicationOpsActionFence fences every member of the group on<br />this site and stops its replication, with no final snapshot.<br /> |


#### VolumeGroupReplicationOpsPhase

_Underlying type:_ _string_

VolumeGroupReplicationOpsPhase is the lifecycle phase of the operation.

_Validation:_
- Enum: [Pending Running Succeeded Failed]

_Appears in:_
- [VolumeGroupReplicationOpsStatus](#volumegroupreplicationopsstatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Running` |  |
| `Succeeded` |  |
| `Failed` |  |


#### VolumeGroupReplicationOpsSpec



VolumeGroupReplicationOpsSpec defines the requested operation. The whole spec
is immutable: the object is a request.



_Appears in:_
- [VolumeGroupReplicationOps](#volumegroupreplicationops)

_Example:_

```yaml
volumeGroupReplicationRef: string
action: VolumeGroupReplicationOpsAction
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `volumeGroupReplicationRef` _string_ | VolumeGroupReplicationRef names the VolumeGroupReplication, in this<br />namespace, whose consistency group the operation acts on. A name that does<br />not resolve when the operation runs fails it. |  | MinLength: 1 <br />Required: \{\} <br /> |
| `action` _[VolumeGroupReplicationOpsAction](#volumegroupreplicationopsaction)_ | Action is the operation to perform. Fence fences every member of the group<br />on this site and stops its replication, without taking a final snapshot.<br />Use it on a site whose application was failed over to another site while<br />this one was unreachable. |  | Enum: [Fence] <br />Required: \{\} <br /> |


#### VolumeGroupReplicationOpsStatus



VolumeGroupReplicationOpsStatus holds the observed state of the operation.



_Appears in:_
- [VolumeGroupReplicationOps](#volumegroupreplicationops)

_Example:_

```yaml
phase: VolumeGroupReplicationOpsPhase
step:
  state: VolumeGroupReplicationOpsStep
  deadline: Time
message: string
observedGeneration: integer
groupHandle: string
members:
  - volumeID: string
    fenced: boolean
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[VolumeGroupReplicationOpsPhase](#volumegroupreplicationopsphase)_ | Phase is the high-level lifecycle phase. |  | Enum: [Pending Running Succeeded Failed] <br />Optional: \{\} <br /> |
| `step` _[VolumeGroupReplicationOpsStepSnapshot](#volumegroupreplicationopsstepsnapshot)_ | Step is the step the operation is in, and the deadline it expires at. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the spec generation this status was computed from. |  | Optional: \{\} <br /> |
| `groupHandle` _string_ | GroupHandle is the consistency group the operation acts on,<br />cg:<cluster>:<group>, read from the VolumeGroupReplication when the<br />operation started. Later steps act on this value, so deleting the<br />VolumeGroupReplication does not change it. |  | Optional: \{\} <br /> |
| `members` _[FencedMemberStatus](#fencedmemberstatus) array_ | Members lists the group's member volumes after the fence. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation began. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when the operation finished, successfully or not. |  | Optional: \{\} <br /> |


#### VolumeGroupReplicationOpsStep

_Underlying type:_ _string_

VolumeGroupReplicationOpsStep is one step of a running operation.

_Validation:_
- Enum: [Validating Fencing Reporting Completed]

_Appears in:_
- [VolumeGroupReplicationOpsStepSnapshot](#volumegroupreplicationopsstepsnapshot)

| Field | Description |
| --- | --- |
| `Validating` |  |
| `Fencing` |  |
| `Reporting` |  |
| `Completed` | VolumeGroupReplicationOpsStepCompleted is the terminal step of an operation that succeeded.<br /> |


#### VolumeGroupReplicationOpsStepSnapshot



VolumeGroupReplicationOpsStepSnapshot is the step the operation is in and the
deadline it expires at.



_Appears in:_
- [VolumeGroupReplicationOpsStatus](#volumegroupreplicationopsstatus)

_Example:_

```yaml
state: VolumeGroupReplicationOpsStep
deadline: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `state` _[VolumeGroupReplicationOpsStep](#volumegroupreplicationopsstep)_ |  |  | Enum: [Validating Fencing Reporting Completed] <br />Optional: \{\} <br /> |
| `deadline` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ |  |  | Optional: \{\} <br /> |


#### VolumeGroupSnapshotOps



VolumeGroupSnapshotOps is a one-shot operation on a VolumeGroupSnapshot,
analogous to a Kubernetes Job: it drives its action to completion, records
the result, and is then inert. The Restore action creates one
PersistentVolumeClaim per member snapshot of the target's generation and
waits for every claim to bind.





_Example:_

```yaml
apiVersion: storage.simplyblock.io/v1alpha2
kind: VolumeGroupSnapshotOps
metadata:
  name: string
spec:
  volumeGroupSnapshotRef: string
  action: VolumeGroupSnapshotOpsAction
  restore:
    namePrefix: string
    storageClassName: string
    consistencyGroup: string
    enablePartialRestore: boolean
status:
  phase: VolumeGroupSnapshotOpsPhase
  step:
    state: VolumeGroupSnapshotOpsStep
    deadline: Time
  message: string
  observedGeneration: integer
  membersExpected: integer
  membersBound: integer
  members:
    - volumeSnapshotName: string
      persistentVolumeClaimName: string
      bound: boolean
  startedAt: Time
  completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `apiVersion` _string_ | `storage.simplyblock.io/v1alpha2` | | |
| `kind` _string_ | `VolumeGroupSnapshotOps` | | |
| `metadata` _[ObjectMeta](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#objectmeta-v1-meta)_ | Refer to Kubernetes API documentation for fields of `metadata`. |  |  |
| `spec` _[VolumeGroupSnapshotOpsSpec](#volumegroupsnapshotopsspec)_ |  |  |  |
| `status` _[VolumeGroupSnapshotOpsStatus](#volumegroupsnapshotopsstatus)_ |  |  |  |


#### VolumeGroupSnapshotOpsAction

_Underlying type:_ _string_

VolumeGroupSnapshotOpsAction is the operation to perform on the target.

_Validation:_
- Enum: [Restore]

_Appears in:_
- [VolumeGroupSnapshotOpsSpec](#volumegroupsnapshotopsspec)

| Field | Description |
| --- | --- |
| `Restore` | VolumeGroupSnapshotOpsActionRestore restores every member of the target's<br />generation into a new PersistentVolumeClaim.<br /> |


#### VolumeGroupSnapshotOpsPhase

_Underlying type:_ _string_

VolumeGroupSnapshotOpsPhase is the lifecycle phase of the operation.

_Validation:_
- Enum: [Pending Running Succeeded Failed]

_Appears in:_
- [VolumeGroupSnapshotOpsStatus](#volumegroupsnapshotopsstatus)

| Field | Description |
| --- | --- |
| `Pending` |  |
| `Running` |  |
| `Succeeded` |  |
| `Failed` |  |


#### VolumeGroupSnapshotOpsSpec



VolumeGroupSnapshotOpsSpec defines the requested operation. The whole spec is
immutable: the object is a request.



_Appears in:_
- [VolumeGroupSnapshotOps](#volumegroupsnapshotops)

_Example:_

```yaml
volumeGroupSnapshotRef: string
action: VolumeGroupSnapshotOpsAction
restore:
  namePrefix: string
  storageClassName: string
  consistencyGroup: string
  enablePartialRestore: boolean
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `volumeGroupSnapshotRef` _string_ | VolumeGroupSnapshotRef names the VolumeGroupSnapshot, in this namespace,<br />the operation acts on. Resolved at admission: a create naming a<br />VolumeGroupSnapshot that does not exist is rejected. |  | Required: \{\} <br /> |
| `action` _[VolumeGroupSnapshotOpsAction](#volumegroupsnapshotopsaction)_ | Action is the operation to perform. |  | Enum: [Restore] <br />Required: \{\} <br /> |
| `restore` _[RestoreOpsSpec](#restoreopsspec)_ | Restore carries the parameters of the Restore action. Ignored for any<br />other action.<br />Left unset at creation, it cannot be set later. |  | Optional: \{\} <br /> |


#### VolumeGroupSnapshotOpsStatus



VolumeGroupSnapshotOpsStatus holds the observed state of the operation.



_Appears in:_
- [VolumeGroupSnapshotOps](#volumegroupsnapshotops)

_Example:_

```yaml
phase: VolumeGroupSnapshotOpsPhase
step:
  state: VolumeGroupSnapshotOpsStep
  deadline: Time
message: string
observedGeneration: integer
membersExpected: integer
membersBound: integer
members:
  - volumeSnapshotName: string
    persistentVolumeClaimName: string
    bound: boolean
startedAt: Time
completedAt: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `phase` _[VolumeGroupSnapshotOpsPhase](#volumegroupsnapshotopsphase)_ | Phase is the high-level lifecycle phase. |  | Enum: [Pending Running Succeeded Failed] <br />Optional: \{\} <br /> |
| `step` _[VolumeGroupSnapshotOpsStepSnapshot](#volumegroupsnapshotopsstepsnapshot)_ | Step is the durable position of the action's state machine. |  | Optional: \{\} <br /> |
| `message` _string_ | Message is the reason the phase is what it is: one sentence, replaced as<br />the phase moves. |  | Optional: \{\} <br /> |
| `observedGeneration` _integer_ | ObservedGeneration is the spec generation this status was computed from. |  | Optional: \{\} <br /> |
| `membersExpected` _integer_ | MembersExpected is the member count of the target generation. |  | Optional: \{\} <br /> |
| `membersBound` _integer_ | MembersBound is how many restored claims have bound. |  | Optional: \{\} <br /> |
| `members` _[RestoredMemberStatus](#restoredmemberstatus) array_ | Members records each member snapshot and its restored claim. |  | Optional: \{\} <br /> |
| `startedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | StartedAt is when the operation began. |  | Optional: \{\} <br /> |
| `completedAt` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ | CompletedAt is when the operation finished, successfully or not. |  | Optional: \{\} <br /> |


#### VolumeGroupSnapshotOpsStep

_Underlying type:_ _string_

VolumeGroupSnapshotOpsStep is one step of a running operation. The enum is the
union of every action's steps. Which steps belong to which action is declared
by the action's state-machine graph rather than by this type.

_Validation:_
- Enum: [Validating CreatingClaims WaitingForBind Completed]

_Appears in:_
- [VolumeGroupSnapshotOpsStepSnapshot](#volumegroupsnapshotopsstepsnapshot)

| Field | Description |
| --- | --- |
| `Validating` |  |
| `CreatingClaims` |  |
| `WaitingForBind` |  |
| `Completed` | VolumeGroupSnapshotOpsStepCompleted is the terminal step of an operation that succeeded.<br /> |


#### VolumeGroupSnapshotOpsStepSnapshot



VolumeGroupSnapshotOpsStepSnapshot is the durable position of the action's
state machine: the step and the deadline it expires at.



_Appears in:_
- [VolumeGroupSnapshotOpsStatus](#volumegroupsnapshotopsstatus)

_Example:_

```yaml
state: VolumeGroupSnapshotOpsStep
deadline: Time
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `state` _[VolumeGroupSnapshotOpsStep](#volumegroupsnapshotopsstep)_ |  |  | Enum: [Validating CreatingClaims WaitingForBind Completed] <br />Optional: \{\} <br /> |
| `deadline` _[Time](https://kubernetes.io/docs/reference/generated/kubernetes-api/v1.36/#time-v1-meta)_ |  |  | Optional: \{\} <br /> |


#### VolumeMigrationSettings



VolumeMigrationSettings controls how volume migration and the post-migration
realignment behave, not whether they happen. It is separate from
VolumeAutoPlacementSettings because realignment applies to every volume move,
whether it came from the auto-rebalancer, a manual migration, or a drain, so
it cannot sit under the rebalancing policy that is only one of its three
sources.

There is no switch here. Migration cannot be turned off: a drain, a
rebalance, and a device replacement are all performed by moving volumes.



_Appears in:_
- [StorageClusterSpec](#storageclusterspec)

_Example:_

```yaml
rebalancerImage: string
dataRealignment:
  interval: Duration
  minMoves: integer
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `rebalancerImage` _string_ | RebalancerImage is the container image the migration path-validation Job<br />and the rebalancer's latency and baseline Jobs run. It must carry<br />nvme-cli, and for rebalancing also fio and jq. |  | Optional: \{\} <br /> |
| `dataRealignment` _[DataRealignmentSettings](#datarealignmentsettings)_ | DataRealignment tunes the post-migration realignment. |  | Optional: \{\} <br /> |


#### WorkloadNames



WorkloadNames are the Services a cluster's storage nodes are reached through,
their serving-certificate Secrets, and the suffix a node's hostname carries in
both Services. A node's hostname is <worker><suffix>.<service>.<namespace>.svc.



_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

_Example:_

```yaml
nodeAPIService: string
nodeAPITLSSecret: string
spdkProxyService: string
spdkProxyTLSSecret: string
nodeLabelSuffix: string
```

| Field | Description | Default | Validation |
| --- | --- | --- | --- |
| `nodeAPIService` _string_ | NodeAPIService is the headless Service of the storage-node API. |  | MaxLength: 63 <br /> |
| `nodeAPITLSSecret` _string_ | NodeAPITLSSecret is the storage-node API's serving-certificate Secret. |  | MaxLength: 253 <br /> |
| `spdkProxyService` _string_ | SpdkProxyService is the headless Service of the SPDK proxy. |  | MaxLength: 63 <br /> |
| `spdkProxyTLSSecret` _string_ | SpdkProxyTLSSecret is the SPDK proxy's serving-certificate Secret. |  | MaxLength: 253 <br /> |
| `nodeLabelSuffix` _string_ | NodeLabelSuffix is appended to a node's hostname in both Services, so<br />that members of one supercluster on one worker have distinct hostnames.<br />Empty for every other cluster. |  | MaxLength: 4 <br />Optional: \{\} <br /> |


#### WriteProtectionVersion

_Underlying type:_ _string_

WriteProtectionVersion is the distrib write-protection scheme a cluster runs.

_Validation:_
- Enum: [V1 V2]

_Appears in:_
- [StorageClusterStatus](#storageclusterstatus)

| Field | Description |
| --- | --- |
| `V1` | WriteProtectionV1 is the scheme of clusters created before v2 existed.<br /> |
| `V2` | WriteProtectionV2 is the scheme every current cluster is created with.<br /> |
