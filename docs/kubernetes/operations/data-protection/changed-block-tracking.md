---
title: "Changed Block Tracking for Backup Tools"
description: "Serve CSI changed block tracking so that backup tools read only the allocated or changed ranges of a snapshot, and set up Velero and Veeam Kasten."
weight: 10515
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Kubernetes backup tools copy a volume by taking a `VolumeSnapshot` and reading the snapshot's data. Without further
information, a tool reads the whole volume on every backup. The Kubernetes CSI changed block tracking API (the CSI
`SnapshotMetadata` service) tells a tool which ranges of a snapshot hold data, and which ranges changed between two
snapshots of the same volume. A tool that uses it reads only those ranges.

The simplyblock CSI driver serves this API. It is off by default and is turned on with `enableSnapshotMetadata` on
the `SimplyblockDriver`. This page covers turning it on, giving a backup tool access to it, and how Velero and Veeam
Kasten work with it.

## How It Works

Simplyblock records which clusters of a logical volume store each snapshot holds. A snapshot holds exactly the
clusters written while it was the newest state of its volume. From this, the control plane answers two questions:

| Call                   | Answer                                                                                |
|------------------------|---------------------------------------------------------------------------------------|
| `GetMetadataAllocated` | The ranges of a snapshot that may hold data. Ranges not listed read as zeroes.        |
| `GetMetadataDelta`     | The ranges that may differ between an earlier snapshot of the volume and a later one. |

Ranges are reported in whole clusters of the logical volume store, as variable-length extents. A cluster with one
changed block is reported in full. The result can therefore contain more than what changed, but never less: a backup
built from it is complete.

A backup tool does not call the CSI driver directly. The request path is:

1. The tool looks up the `SnapshotMetadataService` object named after the CSI driver (`csi.simplyblock.io` by
   default). It holds the address of the service, the CA certificate to verify it with, and the token audience.
2. The tool requests a token for its ServiceAccount with that audience and opens a TLS connection to the address.
3. The `csi-snapshot-metadata` sidecar on the CSI controller checks the token and checks that the ServiceAccount may
   read the `VolumeSnapshot` objects named in the request.
4. The sidecar passes the request on to the CSI controller, which asks the simplyblock control plane and streams the
   ranges back.

## Prerequisites

- **Kubernetes 1.33 or later.** The `SnapshotMetadataService` API (`cbt.storage.k8s.io/v1beta1`) requires it.
- **Volume snapshots.** `enableVolumeSnapshots` is `true` on the `SimplyblockDriver` (the default), so the
  VolumeSnapshotClass exists.
- **The `SnapshotMetadataService` CRD.** It is not part of Kubernetes and is not installed by simplyblock. Install it
  from the external-snapshot-metadata project:

    ```bash title="Installing the SnapshotMetadataService CRD"
    kubectl apply -f https://raw.githubusercontent.com/kubernetes-csi/external-snapshot-metadata/v1.2.0/client/config/crd/cbt.storage.k8s.io_snapshotmetadataservices.yaml
    ```

- **cert-manager.** The service is reached over TLS. Its serving certificate is issued by cert-manager, through the
  same issuer as the other certificates of the operator.
- **Air-gapped clusters** mirror the image `quay.io/simplyblock-io/csi-snapshot-metadata:v1.2.0`, as listed in
  [Air-Gapped Installation](../../installation/air-gap.md).

## Turning It On

Set `driver.enableSnapshotMetadata` in the Helm values of the operator. The value is copied into
`spec.enableSnapshotMetadata` of the `SimplyblockDriver`.

```bash title="Turning on changed block tracking"
helm upgrade simplyblock-operator simplyblock/simplyblock-operator \
    --namespace simplyblock \
    --reuse-values \
    --set driver.enableSnapshotMetadata=true
```

The operator then adds the following objects. Names assume the `SimplyblockDriver` named `simplyblock` in the namespace
`simplyblock`, which the Helm chart creates.

| Object                                                                                          | Purpose                                                                                                                  |
|-------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------|
| Container `csi-snapshot-metadata` in the CSI controller                                         | The external-snapshot-metadata sidecar. It serves gRPC over TLS on port 50051.                                           |
| Service `simplyblock-csi-snapshot-metadata`                                                     | The address backup tools connect to, on port 6443.                                                                       |
| Certificate `simplyblock-csi-snapshot-metadata`, Secret `simplyblock-csi-snapshot-metadata-tls` | The serving certificate of the sidecar, issued by cert-manager.                                                          |
| ClusterRole `simplyblock-csi-snapshot-metadata-role` and its binding                            | Lets the sidecar review tokens and check access to snapshots.                                                            |
| ClusterRole `simplyblock-csi-snapshot-metadata-client-role`                                     | Read access a backup tool needs. Not bound to anything; see [Giving a Backup Tool Access](#giving-a-backup-tool-access). |
| `SnapshotMetadataService` `csi.simplyblock.io`                                                  | Tells backup tools the address, the CA certificate, the audience, and that deltas need the base snapshot.                |

The `SnapshotMetadataService` is written within two minutes after cert-manager has issued the certificate.
Check that it exists:

```bash title="Showing the SnapshotMetadataService"
kubectl get snapshotmetadataservice csi.simplyblock.io -o yaml
```

```yaml title="Example output (excerpt)"
apiVersion: cbt.storage.k8s.io/v1beta1
kind: SnapshotMetadataService
metadata:
  name: csi.simplyblock.io
spec:
  address: simplyblock-csi-snapshot-metadata.simplyblock.svc:6443
  audience: csi.simplyblock.io
  caCert: LS0tLS1CRUdJTi...
  requireBaseSnapshotForDelta: true
```

If the CRD is missing, the operator records a `SnapshotMetadataCRDMissing` warning event on the `SimplyblockDriver` and
keeps the rest of the driver running. Install the CRD; the object appears at the next reconcile.

Setting `driver.enableSnapshotMetadata=false` removes the sidecar and every object in the table above.

## Giving a Backup Tool Access

The ServiceAccount a backup tool uses to read snapshot metadata needs read access to `VolumeSnapshot`,
`VolumeSnapshotContent`, and `SnapshotMetadataService` objects. Bind it to the client ClusterRole the operator created:

```bash title="Binding a backup tool's ServiceAccount to the client role"
kubectl create clusterrolebinding <tool>-snapshot-metadata \
    --clusterrole=simplyblock-csi-snapshot-metadata-client-role \
    --serviceaccount=<tool namespace>:<tool service account>
```

The sidecar checks access per request: the ServiceAccount must be allowed to `get` the `VolumeSnapshot` objects named
in the request, in their namespace. A tool that requests tokens for another ServiceAccount also needs `create` on
`serviceaccounts/token` for it. That permission is not part of the client role; the tool's own installation grants it.

## Velero

Velero uses changed block tracking in its block data mover (`velero-block`), introduced in Velero 1.19.0. The block
data mover copies a CSI snapshot into the backup repository of Velero at the block level, for volumes in both
`Filesystem` and `Block` mode.

### Setting Up Velero

1. Turn on changed block tracking as described in [Turning It On](#turning-it-on).
2. Install Velero 1.19.0 or later with CSI support and the node agent, which runs the data mover pods:

    ```bash title="Installing Velero with the node agent"
    velero install \
        --features=EnableCSI \
        --use-node-agent \
        --plugins=<object storage plugin> \
        --bucket=<bucket> \
        --secret-file=<credentials file> \
        --backup-location-config=<location config>
    ```

3. Mark the simplyblock VolumeSnapshotClass for Velero. Velero selects the class by this label:

    ```bash title="Labeling the VolumeSnapshotClass for Velero"
    kubectl label volumesnapshotclass simplyblock-csi-snapshotclass velero.io/csi-volumesnapshot-class=true
    ```

    The class has `deletionPolicy: Delete`, which is what the built-in data movers of Velero expect.

4. If Velero runs without cluster-wide read access to snapshots, bind its ServiceAccount (`velero` in the namespace
   `velero` by default) to the client role, as described in
   [Giving a Backup Tool Access](#giving-a-backup-tool-access). When the CBT calls must use a dedicated
   ServiceAccount, name it in the node agent configuration under `csiSnapshotMetadataServiceConfigs.saName`.

### Running a Backup

```bash title="Backing up a namespace with the block data mover"
velero backup create <backup name> \
    --include-namespaces <namespace> \
    --snapshot-move-data \
    --data-mover velero-block
```

To use the block data mover only for some volumes, set `parameters.dataMover: velero-block` in a volume policy with
`action.type: snapshot` instead of passing `--data-mover`.

### Incremental Backups

For an incremental backup, Velero asks for the ranges that changed between the snapshot of the previous backup and the
new snapshot (`GetMetadataDelta`). Simplyblock computes this from the snapshots themselves, so **the snapshot of the
previous backup must still exist**. It must also be an earlier snapshot of the same volume. The
`SnapshotMetadataService` tells backup tools so with `requireBaseSnapshotForDelta: true`. A CRD older than
external-snapshot-metadata v1.2.0 does not have this field and drops it.

Velero 1.19.0 deletes each snapshot as soon as its data has been moved, whatever the `deletionPolicy` of the class.
The next backup's delta request then fails because its base snapshot is gone, and Velero falls back to a full backup of
the volume. A full backup asks for the allocated ranges (`GetMetadataAllocated`), so it still skips ranges that never
held data, but it reads every allocated range again.

Incremental backups with simplyblock therefore need a Velero release that can keep the base snapshot of a volume until
the next backup has used it. This is tracked in Velero issue
[#10744](https://github.com/velero-io/velero/issues/10744){:target="_blank" rel="noopener"}.

## Veeam Kasten

Veeam Kasten does not use the CSI changed block tracking API. Up to Kasten 9.0.12, its incremental block exports use
vendor-specific interfaces (VMware vSphere, Azure Disk, Amazon EBS) and KubeVirt's own changed block tracking, which is
a technical preview. Turning on `enableSnapshotMetadata` therefore has no effect on Kasten.

Kasten protects simplyblock volumes through CSI snapshots:

1. Mark the simplyblock VolumeSnapshotClass for Kasten:

    ```bash title="Annotating the VolumeSnapshotClass for Kasten"
    kubectl annotate volumesnapshotclass simplyblock-csi-snapshotclass k10.kasten.io/is-snapshot-class=true
    ```

2. Create a policy with a snapshot action, and an export to a location profile for copies outside the cluster.

Exports can also be written in block mode. Check the StorageClass with the `k10tools primer storage check blockmount`
command of Kasten, then annotate it:

```bash title="Allowing block mode exports for a simplyblock StorageClass"
kubectl annotate storageclass <storage class> k10.kasten.io/sc-supports-block-mode-exports=true
```

Without changed block tracking, Kasten reads the whole source volume on every block mode export to produce the
incremental restore point.

## Limitations

- **Cluster granularity.** Ranges are whole clusters of the logical volume store. A small write reports its whole
  cluster as changed.
- **The base snapshot must exist.** `GetMetadataDelta` needs both snapshots, and the base must be an earlier snapshot
  of the same volume. Otherwise, the request fails and the tool falls back to a full backup.
- **Striped volumes.** Snapshots of striped volumes span several logical volume stores and are not supported. Requests
  for them return `Unimplemented`.
- **Snapshots being created or deleted** are refused until the operation completes.
