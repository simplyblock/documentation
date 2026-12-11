---
title: "Replication Types"
description: "The asynchronous replication method of simplyblock Disaster Recovery: its settings, recovery point, volume moves, consistency groups, and prerequisites."
source: "https://docs.simplyblock.io/latest/disaster-recovery/configuration/replication-types/"
---

# Replication Types

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

A protection plan declares one or more replication methods. The type of a method decides how the data of a
protected application reaches the other site, and simplyblock DR offers one type: `async`, asynchronous replication
between two clusters. An unplanned failover loses at most the writes of one scheduling interval.

Methods are declared in `spec.methods[]` of a [protection plan](protection-plans.md), and each protected application
uses exactly one of them. Every protection an application has is carried by that one method.

## Method Settings

A method of the type `async` has the following settings:

- **`schedulingInterval`:** The replication interval, for example, `5m`, `1h`, or `1d`.
- **`replicationParameters`:** Up to 16 parameters passed verbatim to the CSI driver.

## Asynchronous Replication

Asynchronous replication (`async`) is regional DR between two independent site clusters, each with
its own simplyblock storage cluster. The two storage clusters are managed by one simplyblock control plane, or each
by the control plane of its own site. The storage replicates volume snapshots to the other cluster at the scheduling
interval.

- **Topology:** Two storage clusters, managed by one simplyblock control plane or by a control plane per site. A
  replication target is named by the UUID of its storage cluster. With a control plane per site, the pair toward the
  other site names that site's control plane as its peer, which is declared on the hub as described in
  [Join Sites](../install/sites.md#sites-with-their-own-control-plane), and the groups of a lost site are failed
  over by the control plane of the surviving site from the copies it holds. The plan then enables consistency groups,
  because a volume outside a group is failed over through the control plane of its source site.
- **Distance:** No latency limit applies, because writes are acknowledged locally.
- **I/O share:** Replication runs in its own service class on both storage clusters. Its share of the I/O, while
  client volumes compete with it, is set by `StorageCluster.spec.serviceClasses.replicationShare` (see
  [Service Classes](../../kubernetes/usage/service-classes.md)).
- **Recovery point:** A failover loses at most the writes since the last completed replication, which is normally at
  most one interval. The achieved RPO of a failover is recorded in its report.
- **Readiness:** If the last group sync of an application is older than 1.5 times the scheduling interval, the
  `ramen-healthy` readiness check fails, and the application is `NotReady` for actions until the replication catches
  up or an administrator overrides the verdict.
- **Backend pairing:** dr-hub creates everything the simplyblock CSI driver needs on the clusters of a plan: a
  `ReplicationPair` and a `ReplicationPolicy` toward the peer storage cluster (through the Simplyblock Operator), one
  VolumeReplicationClass per direction of a DR path, and the replication Secret the csi-addons sidecar requires.
  Nothing has to be authored by hand.

```yaml title="Asynchronous method with a five-minute interval"
methods:
  - name: async-5m
    type: async
    schedulingInterval: 5m
```

A plan can declare several asynchronous methods with different intervals, for example, `async-5m` for critical
applications and `async-1h` for the rest. Each application then chooses one with `spec.method`.

!!! note
    The reported RPO lags behind the real one by up to one interval, because the last sync time is only updated once
    a replication cycle completes.

### How a Volume Moves

Under an asynchronous method, the volume of a protected PVC is replicated as a chain of snapshots: at every interval,
a snapshot is taken on the source and transferred into a landing copy on the target. A planned move demotes the
volume on the source, which fences its paths and ships a final snapshot, and promotes the landing copy on the target
as a new volume. An unplanned move promotes the newest replicated snapshot on the target. The PersistentVolume keeps
its original volume handle through every move, and the CSI driver resolves the chain behind the handle to the volume
that currently serves the data. Each move appends a member to that chain, and a fail-back re-aims the replication at
the previous member, so only the delta since the move is transferred back.

After a planned move, the control plane deletes the demoted predecessor and attaches the new primary to the
replication policy of its storage cluster, but only when that cluster has exactly one active replication policy. With
several active policies, for example, for several asynchronous methods, the new primary stays unreplicated until the
VolumeReplication on the new site enables replication for it. After an unplanned failover, the new primary replicates
nowhere until the old site is back and the volume has been resynced toward it.

The chain is never compacted, so a volume that moved ten times sits ten members out from its handle. The CSI driver
follows the chain to its end and stops only on a loop, which it also assumes beyond 256 members. It acts on the
member the operation belongs to:

- **Demote and disable:** The newest member on the driver's own site, so that a demote on the old primary's site
  never fences the live primary on the other site. A member the storage has already removed counts as done.
- **Promote, resync, and replication status:** The active end of the chain, wherever it lives.
- **Attach:** The volume that currently serves the data, on whichever storage cluster holds it.

Because a moved volume's handle names the storage cluster it was created on, the CSI driver of every site must
reach every storage cluster of the plan. Each site's driver configuration (the secret
`simplyblock-csi-secret-v2` in the operator's namespace) lists both clusters, and the site's own cluster is marked
`local: true`. The Simplyblock Operator keeps this secret up to date on every sync of its `StorageCluster`: it writes
its own cluster as local, adds one entry for every other cluster of the control plane, and drops the entries of
clusters the control plane no longer lists. A `ReplicationPair` toward a cluster on another site's control plane adds
that cluster's entry, marked as a peer, and keeps it as long as the pair exists. The secret is not edited by hand.

## Combining Methods

The following rules apply when a plan declares several methods:

- **One pair and one method per application:** An application is protected toward one target with one method. The
  method decides everything the storage does for it.
- **Changing the method:** Switching an application between methods is a new protection. The application must be
  protected again under a new ProtectedApplication.

## Consistency Groups

With `storageProfile.consistencyGroups: Enabled`, the volumes of an application on its group StorageClasses are
replicated together with one consistency point (VolumeGroupReplication). Membership is a prerequisite the
application's owner meets before the PVCs are provisioned, and DR does not set or repair it:

- **Label:** The PVCs, or a StatefulSet's `volumeClaimTemplates`, carry the label
  `storage.simplyblock.io/consistency-group` before they are created.
- **One group per application and namespace:** Ramen creates one VolumeGroupReplication per namespace and group.
- **Readiness:** The blocking check `consistency-group-labels` fails when a PVC on a group StorageClass has no label,
  the PVCs of a namespace span two groups, or a group also holds PVCs of another namespace.
- **Binding:** dr-hub does not bind a new application while that check fails. The `Bound` condition says why
  (`not protected: ...`). Otherwise, Ramen would create a VolumeGroupReplication that the storage cannot form, and the
  protection could not be removed again. An application that is already bound stays bound when a PVC added later
  breaks the rule, and readiness reports it.
- **Grouped PVCs need groups enabled:** An application whose PVCs carry the consistency-group label, for example,
  from a Helm chart or StatefulSet template, belongs in a plan with `consistencyGroups: Enabled`. Its volumes were
  created in one backend group, and moving them one by one with groups disabled can fail to promote them on the target.

Consistency groups are disabled by default. With a control plane per site, they are enabled, because an application
whose source site is lost is failed over by its groups.

## Prerequisites

An `async` method has the following prerequisites:

- **CSI driver:** The simplyblock CSI driver with csi-addons VolumeReplication.
- **Control plane:** One simplyblock control plane for both storage clusters, or one per site.
- **Consistency groups:** Enabled, with a control plane per site.
- **Network:** A network path for storage replication between the sites.
- **S3:** A DR metadata bucket.

The hardware, network, and S3 requirements are described in
[Disaster Recovery Requirements](../install/requirements.md).
