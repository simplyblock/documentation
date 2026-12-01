---
title: "Upgrading OpenShift to Version 5"
description: "Upgrade simplyblock before upgrading OpenShift from 4 to 5, so that the volume group snapshot CRDs installed by an earlier release are migrated and the OpenShift upgrade can complete."
weight: 10136
---

OpenShift owns the API group `groupsnapshot.storage.k8s.io`, the kinds `VolumeGroupSnapshot`,
`VolumeGroupSnapshotContent`, and `VolumeGroupSnapshotClass`. From OpenShift 5.0, its `csi-snapshot-controller`
operator installs the three CustomResourceDefinitions (CRDs) of the group with `v1` as their only version.

Earlier releases of simplyblock installed these CRDs with `v1beta1` as their only version. OpenShift cannot replace
a CRD whose objects are stored at a version it does not serve, and a cluster that carries such CRDs stops in the
middle of the upgrade to OpenShift 5.

Current releases of simplyblock install the CRDs with the versions `v1`, `v1beta2`, and `v1beta1`, and store the
objects at `v1`. The Simplyblock Operator migrates the CRDs of an earlier release to this form by itself. Afterward,
OpenShift takes the CRDs over during its upgrade, and the volume group snapshots of the cluster are kept.

**Simplyblock therefore has to be upgraded before OpenShift is upgraded from 4 to 5.**

This page covers only this step of an OpenShift upgrade. Upgrading simplyblock itself is described in
[Upgrading a Cluster](cluster-upgrade.md).

## Checking Whether a Cluster Is Affected

```bash title="Listing the volume group snapshot CRDs and the versions they store"
oc get crd \
    volumegroupsnapshots.groupsnapshot.storage.k8s.io \
    volumegroupsnapshotcontents.groupsnapshot.storage.k8s.io \
    volumegroupsnapshotclasses.groupsnapshot.storage.k8s.io \
    -o custom-columns='NAME:.metadata.name,STORED:.status.storedVersions,VERSIONS:.spec.versions[*].name'
```

| `STORED`        | Meaning                                                                                                 |
|-----------------|---------------------------------------------------------------------------------------------------------|
| `NotFound`      | The cluster does not carry the CRDs. Nothing has to be done.                                            |
| `[v1]`          | The CRDs are migrated, or they are the ones of OpenShift 5. The upgrade is not held by them.            |
| `[v1beta1 v1]`  | The migration is running. It finishes within a few minutes.                                             |
| `[v1beta1]`     | The CRDs are not migrated. The upgrade to OpenShift 5 stops on them.                                    |

A cluster that has already been started on the upgrade and is affected stays at about three quarters of it.
`oc get clusterversion` reports that the new version cannot be applied, and `oc get clusteroperator
csi-snapshot-controller` is degraded on the `volumegroupsnapshot` CRDs. Volumes and volume snapshots keep working
in this state.

## Before the Upgrade

1. Upgrade simplyblock as described in [Upgrading a Cluster](cluster-upgrade.md).

2. Wait until all three CRDs report `[v1]` as their stored version, with the command above. The operator starts the
   migration when it starts, and the snapshot controller of simplyblock is restarted once at its end.

3. Verify that the snapshot controller of simplyblock runs the image of the new chart.

    ```bash title="Reading the image of the snapshot controller"
    oc get deployment simplyblock-snapshot-controller -n kube-system         -o jsonpath='{.spec.template.spec.containers[0].image}{"
"}'
    ```

    `helm upgrade --reuse-values` keeps the image tags of the chart the release was installed with. If the tag is
    still the earlier one, set `image.csiSnapshotterController.tag` to the tag in the `values.yaml` of the new chart
    and run `helm upgrade` again. A snapshot controller of the earlier release stops working once OpenShift has taken
    the CRDs over.

4. Upgrade OpenShift.

Nothing has to be deleted, and the volume group snapshots, their contents, and their classes are kept.

## A Cluster That Stopped in the Upgrade

The steps are the same. After simplyblock is upgraded, and the CRDs report `[v1]`, the `csi-snapshot-controller`
operator of OpenShift applies its own CRDs within a few minutes, and the upgrade continues without further action.

!!! danger
    Do not delete the CRDs to let the upgrade continue. Deleting a CRD deletes every object of its kind. A
    `VolumeGroupSnapshot` owns the `VolumeSnapshot` objects of its members, and they are deleted together with it.

!!! danger
    Do not change `status.storedVersions` of the CRDs by hand. If it is changed while an object is still stored at
    `v1beta1`, OpenShift removes that version, and the object can be neither read nor deleted afterward.

## CRDs That Stay at `v1beta1`

The operator migrates only CRDs that simplyblock installed: the ones the operator installed as an add-on, and the ones
installed by the simplyblock Helm release. CRDs that were applied by someone else are left unchanged, and the
operator reports them in its log:

```bash title="Reading what the operator reports about the migration"
oc logs -n simplyblock deployment/simplyblock-operator | grep groupsnapshot-handover
```

Such CRDs are migrated by whoever applied them, before the upgrade to OpenShift 5.

## After the Upgrade

OpenShift 5 serves the group at `v1` only. Manifests that name `groupsnapshot.storage.k8s.io/v1beta1` or
`groupsnapshot.storage.k8s.io/v1beta2` as their `apiVersion` have to be changed to
`groupsnapshot.storage.k8s.io/v1`. The objects that exist in the cluster need no change.
