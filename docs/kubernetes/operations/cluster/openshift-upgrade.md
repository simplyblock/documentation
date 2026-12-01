---
title: "Upgrading OpenShift to Version 5"
description: "Remove the volume group snapshot CRDs an earlier simplyblock Helm chart installed on OpenShift 4, so that the upgrade to OpenShift 5 can complete."
weight: 10136
---

OpenShift owns the API group `groupsnapshot.storage.k8s.io`, the kinds `VolumeGroupSnapshot`,
`VolumeGroupSnapshotContent`, and `VolumeGroupSnapshotClass`. From OpenShift 5.0, its `csi-snapshot-controller` operator
installs the three CustomResourceDefinitions (CRDs) of the group at version `v1`. It cannot replace CRDs that store
their objects as `v1beta1`, and a cluster that carries such CRDs stops in the middle of the upgrade to OpenShift 5.

Earlier releases of the simplyblock Helm chart installed these CRDs at `v1beta1` on every cluster that did not serve
the group, OpenShift 4 included. The chart no longer installs them on OpenShift (see
[`snapshotcontroller.groupSnapshotCRDs`](../../installation/k8s-control-plane.md)). A cluster installed with an
earlier chart keeps them until they are removed by hand, and they have to be removed before the upgrade to
OpenShift 5.

This page covers only this step of an OpenShift upgrade. Upgrading simplyblock itself is described in
[Upgrading a Cluster](cluster-upgrade.md).

!!! info
    A cluster installed through OperatorHub is not affected. The operator installs no snapshot controller and no
    snapshot CRDs on OpenShift.

!!! warning
    Every `helm upgrade` on this page has to use a chart whose `values.yaml` contains
    `snapshotcontroller.groupSnapshotCRDs`. An earlier chart, run against an OpenShift 4 cluster after the CRDs are
    removed, installs them again.

## Checking Whether a Cluster Is Affected

```bash title="Listing the volume group snapshot CRDs and who installed them"
oc get crd \
    volumegroupsnapshots.groupsnapshot.storage.k8s.io \
    volumegroupsnapshotcontents.groupsnapshot.storage.k8s.io \
    volumegroupsnapshotclasses.groupsnapshot.storage.k8s.io \
    -o custom-columns='NAME:.metadata.name,STORED:.status.storedVersions,RELEASE:.metadata.annotations.meta\.helm\.sh/release-name'
```

| Result                                              | Meaning                                                                            |
|-----------------------------------------------------|------------------------------------------------------------------------------------|
| `NotFound`                                          | The cluster does not carry the CRDs. Nothing has to be done.                       |
| `STORED` is `[v1beta1]` on a cluster below 5.0      | The upgrade to OpenShift 5 stops on these CRDs. Remove them as described below.     |
| `STORED` is `[v1]`                                  | The CRDs are the ones of OpenShift 5. They stay.                                   |

`RELEASE` names the Helm release that installed a CRD. A CRD without a release name was applied by someone else, and
its removal is to be agreed with whoever applied it.

A cluster that has already been started on the upgrade and is affected stays at about three quarters of it.
`oc get clusterversion` reports that the new version cannot be applied, and `oc get clusteroperator
csi-snapshot-controller` is degraded on the `volumegroupsnapshot` CRDs. Volumes and volume snapshots keep working
in this state.

## Group Snapshots That Exist

Deleting a CRD deletes every object of its kind.

```bash title="Listing the volume group snapshot objects of the cluster"
oc get volumegroupsnapshots --all-namespaces
oc get volumegroupsnapshotcontents
oc get volumegroupsnapshotclasses
```

If the first two lists are empty, nothing is lost by the removal.

!!! danger
    Removing the CRDs removes every `VolumeGroupSnapshot`, **and with it the `VolumeSnapshot` objects of its
    members**. Each member snapshot is owned by its group snapshot and is deleted together with it. Setting
    `deletionPolicy: Retain` on a `VolumeGroupSnapshotContent` does not keep the member snapshots available: the data
    stays in the storage cluster, but no Kubernetes object is left to restore a volume from.

For every group snapshot that is still needed as a restore point, an object that does not belong to the group is
created first:

- A volume is restored from each member snapshot that is needed, as described in
  [Restore a Volume from a Snapshot](../../usage/snapshotting.md#restore-a-volume-from-a-snapshot), or the whole group
  is restored as described in
  [Restoring a Volume Group Snapshot](../../usage/snapshotting.md#restoring-a-volume-group-snapshot).
- If the current state of the volumes is what has to be kept, a `VolumeSnapshot` of each volume is taken as described
  in [Snapshotting a PersistentVolume](../../usage/snapshotting.md#snapshotting-a-persistentvolume).

Afterward, the group snapshots are deleted while the snapshot controller is still running:

```bash title="Deleting the volume group snapshots"
oc delete volumegroupsnapshots --all-namespaces --all
oc get volumegroupsnapshots --all-namespaces
oc get volumegroupsnapshotcontents
```

Both lists have to be empty before the CRDs are removed. An object that stays in `Terminating` holds a finalizer that
is removed by the snapshot controller and by the CSI driver. In that case, the `simplyblock-snapshot-controller` pods
in the namespace `kube-system` and the `simplyblock-csi-controller` pod have to be running. A CRD that is deleted while
such objects remain waits for them and does not finish once the snapshot controller is gone.

A `VolumeGroupSnapshotClass` holds no data. It is written again after the upgrade with the API version `v1`. A copy
of the `v1beta1` objects serves as a reference, but cannot be applied unchanged:

```bash title="Keeping a copy of the VolumeGroupSnapshotClass objects"
oc get volumegroupsnapshotclasses -o yaml > volumegroupsnapshotclasses.yaml
```

## Removing the CRDs Before the Upgrade

On a cluster that is still on OpenShift 4, the steps are taken in this order:

1. Delete the CRDs.

    ```bash title="Deleting the volume group snapshot CRDs"
    oc delete crd \
        volumegroupsnapshots.groupsnapshot.storage.k8s.io \
        volumegroupsnapshotcontents.groupsnapshot.storage.k8s.io \
        volumegroupsnapshotclasses.groupsnapshot.storage.k8s.io
    ```

2. Run `helm upgrade` on the simplyblock release immediately, with the values the release was installed with. Until
   then, the snapshot controller of the chart still expects the CRDs and restarts in a loop. The upgrade configures
   the snapshot controller without group snapshots and takes the CRDs out of the release.

    ```bash title="Upgrading the simplyblock release"
    helm upgrade simplyblock-operator simplyblock/simplyblock-operator \
        --namespace simplyblock \
        --reuse-values
    ```

3. Upgrade OpenShift. Nothing has to be done afterward: OpenShift installs its own CRDs, and the simplyblock release
   no longer refers to them.

## A Cluster That Stopped in the Upgrade

1. Check for group snapshots as described in [Group Snapshots That Exist](#group-snapshots-that-exist), and delete
   the CRDs as in step 1 above. The `csi-snapshot-controller` operator installs its own CRDs within a few minutes,
   and the upgrade continues without further action.

2. When the upgrade has finished, set the keep policy of Helm on the three CRDs, which now belong to OpenShift.

    ```bash title="Protecting the CRDs of OpenShift from the next helm upgrade"
    oc annotate crd \
        volumegroupsnapshots.groupsnapshot.storage.k8s.io \
        volumegroupsnapshotcontents.groupsnapshot.storage.k8s.io \
        volumegroupsnapshotclasses.groupsnapshot.storage.k8s.io \
        helm.sh/resource-policy=keep --overwrite
    ```

    !!! danger
        This step comes before the next one. The simplyblock release still lists the CRDs it installed, and the
        chart no longer renders them. Helm deletes what a release no longer renders, unless the object in the cluster
        carries this annotation. The CRDs of OpenShift do not carry it.

3. Run `helm upgrade` on the simplyblock release, with the values the release was installed with. Until then, the
   snapshot controller of the chart watches an API version that the cluster no longer serves and restarts in a loop.

    ```bash title="Upgrading the simplyblock release"
    helm upgrade simplyblock-operator simplyblock/simplyblock-operator \
        --namespace simplyblock \
        --reuse-values
    ```

4. Verify that the CRDs are still present and that the snapshot controller is running.

    ```bash title="Verifying the CRDs and the snapshot controller"
    oc get crd | grep groupsnapshot.storage.k8s.io
    oc get pods -n kube-system | grep simplyblock-snapshot-controller
    ```

## Group Snapshots on OpenShift 4

A Helm installation that needs volume group snapshots on OpenShift 4 sets `snapshotcontroller.groupSnapshotCRDs` to
`true`, which installs the CRDs as earlier charts did. Such a cluster has to follow this page before it is upgraded
to OpenShift 5: the CRDs are removed, and the `helm upgrade` of step 2 sets the value back with
`--set snapshotcontroller.groupSnapshotCRDs=auto`.
