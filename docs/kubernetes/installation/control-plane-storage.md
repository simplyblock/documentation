---
title: "Storage for the Control Plane"
description: "How the StorageClass of the control plane's FoundationDB and Prometheus volumes is chosen, and how the node-local storage driver serves them."
weight: 30020
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

FoundationDB and the Prometheus of the control plane store their data on persistent volumes. These volumes are needed
before any simplyblock volume exists, so they cannot come from a simplyblock StorageClass. Their StorageClass is
chosen by the operator when the control plane is installed. On a platform with a block-storage CSI driver of its own,
the class of that driver is used. Everywhere else, the volumes are served from the root filesystem of the worker
nodes by a node-local CSI driver that ships with simplyblock.

## StorageClass Selection

The class is chosen once, before the FoundationDB cluster is created, and recorded in `status.storageClassName` of the
`ControlPlane`. It is never changed afterward, and the volumes of an existing control plane are never moved to
another class.

| Situation                                                    | StorageClass used                  |
|--------------------------------------------------------------|------------------------------------|
| `spec.source.local.foundationDB.storageClassName` is set     | The named class                    |
| The platform provides a block-storage CSI driver (see below) | The class of the platform's driver |
| Any other cluster                                            | `simplyblock-controlplane-storage` |

With the Helm chart, `spec.source.local.foundationDB.storageClassName` is set with `controlplane.storageclass.name`.

The platforms whose own driver is used are listed below. Platform volumes survive the loss of their node, which
spares the database a reseed.

| Platform                  | CSI driver                        | StorageClass                                                        |
|---------------------------|-----------------------------------|---------------------------------------------------------------------|
| Amazon EKS                | `ebs.csi.aws.com`                 | A gp3 class, see [Amazon EKS](eks.md#storage-for-the-control-plane) |
| Google GKE                | `pd.csi.storage.gke.io`           | The default class if it belongs to the driver, else `standard-rwo`  |
| Azure AKS                 | `disk.csi.azure.com`              | The default class if it belongs to the driver, else `managed-csi`   |
| Oracle OKE                | `blockvolume.csi.oraclecloud.com` | The default class if it belongs to the driver, else `oci-bv`        |
| OpenShift on AWS          | `ebs.csi.aws.com`                 | The default class if it belongs to the driver, else `gp3-csi`       |
| OpenShift on Google Cloud | `pd.csi.storage.gke.io`           | The default class if it belongs to the driver, else `standard-csi`  |
| OpenShift on Azure        | `disk.csi.azure.com`              | The default class if it belongs to the driver, else `managed-csi`   |

The cloud provider is read from the `spec.providerID` of the nodes. A cluster whose nodes name different providers, or
none, is not treated as one of these platforms, whatever its default StorageClass is. A listed platform on which
neither class exists uses `simplyblock-controlplane-storage` as well.

```bash title="Reading the StorageClass chosen for the control plane"
kubectl -n simplyblock get controlplane simplyblock \
    -o jsonpath='{.status.storageClassName}'
```

## Node-Local Storage Driver

The CSI driver `controlplane-storage.csi.simplyblock.io` serves the StorageClass `simplyblock-controlplane-storage`.
It is installed by the operator only when that class is in use, as the DaemonSet `simplyblock-controlplane-storage`
in the namespace of the control plane. The DaemonSet runs on every node that the FoundationDB processes or the
control plane's Prometheus can be scheduled to, including tainted nodes these workloads tolerate, and on every node
that still holds one of its volumes.

The driver makes no call to the control plane. A cluster therefore recovers from a full power loss without help,
because the volumes of FoundationDB are attached before the control plane runs.

Each volume is a preallocated file below `/var/lib/simplyblock/controlplane-storage/` on the node of its pod. The
file is formatted with ext4 and attached as a loop device. The requested size is taken from the root filesystem when
the volume is created, and the volume cannot grow past it.

The data of a volume exists on one node only. When a node is lost, the FoundationDB processes on it are replaced on
other nodes and reseeded from the remaining replicas, and Prometheus keeps running on its second replica. A released
volume whose node no longer exists is removed by the operator.

The driver has the following limits:

- The class is reserved for the namespace of the control plane. A claim from any other namespace is rejected when it
  is created.
- The class is never marked as the default class of the cluster. A manual attempt is reverted by the operator.
- Volume expansion, snapshots, clones, and raw block volumes are not supported.

### Node Requirements

A node that runs a FoundationDB log process, a FoundationDB storage process, and a Prometheus replica holds two
10 GB volumes and one 20 GiB volume. About 40 GB of the root filesystem have to be free on such a node, above the
[free-space reserve](#free-space-reserve).

Loop devices have to be available on the node. The `loop` kernel module is loaded by the driver when it is available
but not loaded.

On a node without loop devices, a volume is created as a plain directory instead. Such a volume works, but its size is
not enforced, so it can fill the root filesystem of its node. The backing of a volume is fixed when the volume is
created. The nodes that hold a directory volume are listed in `status.localStorage.unboundedNodes` of the
`ControlPlane`, and a `ControlPlaneVolumeUnbounded` warning event is raised for each such volume.

```bash title="Listing the nodes that hold a volume without a size limit"
kubectl -n simplyblock get controlplane simplyblock \
    -o jsonpath='{.status.localStorage.unboundedNodes}'
```

### Free-Space Reserve

A share of each node's root filesystem is never handed out, so that the control plane's volumes do not push a node
into the kubelet's disk-pressure eviction. The default is 15%: the kubelet's default eviction threshold of 10% plus a
margin for logs and images. A volume that does not fit above the reserve is refused on that node.

The remaining capacity of each node is published to the Kubernetes scheduler, by which a pod is placed only on a node
with room for its volume. When no eligible node has room, the pod stays `Pending` with the scheduler's
insufficient-capacity message.

The reserve is set with `spec.source.local.localStorage.reservePercent` of the `ControlPlane`, from 0 to 90, or with
the Helm value `controlplane.localStorage.reservePercent`. A cluster whose kubelet is configured with a stricter
eviction threshold needs a larger value.

```yaml title="Example of a ControlPlane with a larger free-space reserve (excerpt)"
spec:
  source:
    local:
      localStorage:
        reservePercent: 25
```

A change applies to the capacity published and to the volumes created from then on. Existing volumes keep their
size. After the reserve is raised, a node that is left below it offers no capacity until a volume is deleted.

### Checking the Driver

The driver needs no installation step of its own. When the installation of the control plane does not progress, the
reason is reported in `status.message` of the `ControlPlane`: no node matches the placement of the control plane, the
driver is not ready on enough nodes, or too few nodes have room for a FoundationDB volume.

```bash title="Checking the storage driver of the control plane"
kubectl -n simplyblock get controlplane simplyblock \
    -o jsonpath='{.status.message}{"\n"}'
kubectl -n simplyblock get daemonset simplyblock-controlplane-storage
kubectl get csistoragecapacity -n simplyblock
```

When the nodes have room for the FoundationDB volumes but not for the Prometheus volumes, the Prometheus pods stay
`Pending` and the control plane reports `Degraded`.

## Encryption

The volumes of `simplyblock-controlplane-storage` can be encrypted on the node's disk. Each volume is a LUKS2
container (`aes-xts-plain64` with a 512-bit key) with a volume key of its own. The volume keys are wrapped by one
key-encryption key (KEK), which is kept in a key store. Encryption applies to this class only. The volumes of a
platform's driver are encrypted with the means of that platform.

Encryption is enabled by setting `spec.source.local.localStorage.encryption.keyStore`, or the Helm value
`controlplane.localStorage.encryption.keyStore`. The setting applies to the volumes created from then on. An existing
volume is never converted, and an encrypted volume stays readable after the setting is removed.

An encrypted volume needs loop devices and the `dm_crypt` kernel module on its node. On a node without them, the
volume is refused and no directory volume is created in its place.

### Key Stores

| `keyStore` | Location of the key-encryption key                                                          |
|------------|---------------------------------------------------------------------------------------------|
| `Secret`   | The Secret `simplyblock-controlplane-storage-kek` in the namespace of the control plane     |
| `KMIP`     | A KMIP server, by which every volume key is wrapped and unwrapped. The KEK never leaves it. |

**Secret**

The Secret is created by the operator and never updated or deleted by it, not even when the `ControlPlane` is
deleted.

```yaml title="Example of a ControlPlane with encrypted volumes and the Secret key store (excerpt)"
spec:
  source:
    local:
      localStorage:
        encryption:
          keyStore: Secret
```

!!! warning "The Secret has to be backed up"
    Without the key-encryption key, no encrypted volume of the control plane can be opened, on any node. The Secret
    `simplyblock-controlplane-storage-kek` belongs into the backup of the cluster. During a restore, the backed-up
    entries are merged into the existing Secret. The Secret is not replaced, because volumes created since the backup
    are wrapped under its newer entries.

The Secret is protected at rest only as far as the API server encrypts Secrets in etcd. Without etcd encryption, the
volumes are protected against a stolen node disk, but not against a reader of etcd or of its backups.

**KMIP**

The key-encryption key is an AES-256 key that is created and activated on the KMIP server beforehand. Its KMIP Name
is `simplyblock-controlplane-storage`, unless `keyName` names another. The key is never created, rotated, or destroyed
by the operator. The server has to implement KMIP 1.4 with the `Encrypt` and `Decrypt` operations.

```yaml title="Example of a ControlPlane with encrypted volumes and the KMIP key store (excerpt)"
spec:
  source:
    local:
      localStorage:
        encryption:
          keyStore: KMIP
          kmip:
            endpoint: kmip.example.com:5696
            keyName: simplyblock-controlplane-storage
            credentialsSecretRef:
              name: controlplane-storage-kmip
            keyExchange: PostQuantumPreferred
```

| Field                  | Description                                                                                                                                                                                         |
|------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `endpoint`             | The KMIP server as `host:port`. An IPv6 address is written in brackets.                                                                                                                             |
| `keyName`              | The KMIP Name of the key-encryption key. Defaults to `simplyblock-controlplane-storage`.                                                                                                            |
| `credentialsSecretRef` | A Secret in the namespace of the control plane with the client certificate as `tls.crt` and `tls.key`, and optionally the server's CA as `ca.crt`. A renewed certificate is used without a restart. |
| `keyExchange`          | `PostQuantumPreferred` (default) or `PostQuantumRequired`.                                                                                                                                          |

The volume keys cross the TLS connection to the server. With `PostQuantumPreferred`, the hybrid key exchange
`X25519MLKEM768` is offered first. A server that chooses a classical key exchange is still used, and a
`ControlPlaneKMSKeyExchangeClassical` warning event is raised on the `Node`. With `PostQuantumRequired`, such a server
is refused.

Every encrypted volume depends on the KMIP server to be attached. After a full power loss, FoundationDB starts only
once the server answers. The server must therefore run outside the cluster, and never on a simplyblock volume.

This key store is configured separately from the key management service of a storage cluster
([KMIP](kmip-kms.md)). Both may name the same server.

The `kmip` block is kept for as long as a volume wrapped by the KMIP server exists, also after `keyStore` is changed
back to `Secret`. Without the block, these volumes cannot be attached.

### Recovery Key

A recovery key is an optional second way to open the encrypted volumes after the key-encryption key is lost. It is a
key pair. Every volume key is also wrapped under the public half, which is stored in the `ControlPlane`. The private
half is kept outside the cluster.

The key pair is generated with the `simplyblock-recovery` tool. Its binaries for Linux, macOS, Windows, and FreeBSD
are attached to every release of the Simplyblock Operator, together with their SHA-256 checksums.

```bash title="Generating a recovery key"
simplyblock-recovery keygen --out recovery.key
```

The private key is written to the file, and the ID and the public key are printed. The public key is set as
`spec.source.local.localStorage.encryption.recoveryKey`, or as the Helm value
`controlplane.localStorage.encryption.recoveryKey`.

```yaml title="Example of a ControlPlane with a recovery key (excerpt)"
spec:
  source:
    local:
      localStorage:
        encryption:
          keyStore: Secret
          recoveryKey: <PUBLIC_KEY>
```

Existing volumes receive their recovery copy within about ten minutes. When the recovery key is replaced, the copies
under the previous key are replaced with it. When it is removed, the existing copies are kept.

**Recovering from a lost key-encryption key**

A lost Secret `simplyblock-controlplane-storage-kek` is created again by the operator with a new key. New volumes are
provisioned again, while the existing volumes cannot be attached. They are recovered in the cluster with the private
recovery key:

1. Create the Secret `simplyblock-controlplane-storage-recovery` with the private key file as its `privateKey` entry.

    ```bash title="Providing the private recovery key to the cluster"
    kubectl -n simplyblock create secret generic \
        simplyblock-controlplane-storage-recovery \
        --from-file=privateKey=recovery.key
    ```

2. Wait until a `ControlPlaneVolumeKeyRecovered` event is reported for every encrypted volume. The events are raised
    on the `Node` objects, within about ten minutes.

    ```bash title="Listing the recovered volumes"
    kubectl get events -A \
        --field-selector reason=ControlPlaneVolumeKeyRecovered
    ```

3. Delete the Secret `simplyblock-controlplane-storage-recovery`.
4. Generate a new recovery key and set its public key as `recoveryKey`.

The last step is required. The private key was readable in the cluster during the recovery, and it opens every
recovery copy that was created under it.

**Reading a volume without the cluster**

On a node whose cluster is gone, a volume is opened with the node's disk and the private key alone. The volume key is
printed by `simplyblock-recovery` from the metadata file of the volume and passed to `cryptsetup`.

```bash title="Opening an encrypted volume on a node without its cluster"
ROOT=/var/lib/simplyblock/controlplane-storage
LOOP=$(sudo losetup --find --show "$ROOT/<VOLUME>.img")

simplyblock-recovery key \
    --private-key recovery.key \
    "$ROOT/<VOLUME>.json" \
    | sudo cryptsetup open --type luks2 --key-file - "$LOOP" recovered

sudo mount /dev/mapper/recovered /mnt
```

### Key Rotation

After a rotation, new volumes are wrapped under the new key-encryption key, and every existing volume is moved to it
within about ten minutes. Volumes are rewrapped while they are mounted, and their data is not rewritten. A
`ControlPlaneVolumeKeyRewrapped` event is raised on the `Node` for every rewrapped volume. A rotation is never started
by the operator.

With the `Secret` key store, a rotation adds an entry to the Secret. The name of the entry is the next version number,
a hyphen, and eight random lowercase hexadecimal digits. Its value is 32 random bytes.

```bash title="Adding the second key-encryption key to the Secret"
kubectl -n simplyblock patch secret \
    simplyblock-controlplane-storage-kek --type=merge \
    -p "{\"data\":{\"2-$(openssl rand -hex 4)\":\"$(openssl rand -base64 32)\"}}"
```

The previous entry is left in place until every volume is rewrapped. Once it is removed, a backup of the Secret from
before the rotation no longer opens the volumes.

With the `KMIP` key store, a rotation is a new active key with the same Name on the server, or a KMIP `ReKey`. Some
servers refuse to decrypt under a deactivated key. On such a server, the previous key is deactivated only after every
volume is rewrapped.

## Monitoring

The DaemonSet of the driver is reported in `status.components` of the `ControlPlane` as `controlplane-storage`. It is
not an essential component: running pods keep their volumes while the driver is down, and only a pod that starts or
stops on the affected node has to wait. The control plane then reports `Degraded`.

| Event reason                          | Type      | Raised on      | Meaning                                                                                |
|---------------------------------------|-----------|----------------|----------------------------------------------------------------------------------------|
| `ControlPlaneVolumeUnbounded`         | `Warning` | `ControlPlane` | A volume was created without a size limit, because its node provides no loop devices.  |
| `ControlPlaneStorageUnavailable`      | `Warning` | `ControlPlane` | A node that holds volumes has no ready driver pod, so pods there cannot start or stop. |
| `ControlPlaneVolumeOrphanRemoved`     | `Normal`  | `ControlPlane` | A released volume whose node no longer exists was removed.                             |
| `ControlPlaneVolumeLeftoverDeleted`   | `Normal`  | `Node`         | A volume left on a rejoined node, which no PersistentVolume describes, was deleted.    |
| `ControlPlaneVolumeKeyRewrapped`      | `Normal`  | `Node`         | A volume key was wrapped under the newest key-encryption key or the recovery key.      |
| `ControlPlaneVolumeKeyRecovered`      | `Normal`  | `Node`         | A volume key was recovered from its recovery copy.                                     |
| `ControlPlaneKMSKeyExchangeClassical` | `Warning` | `Node`         | The KMIP server chose a classical TLS key exchange.                                    |

The operator exports the following metrics, see [Prometheus Metrics](../operations/monitoring/prometheus-metrics.md):

| Metric                                                   | Labels                         | Description                                 |
|----------------------------------------------------------|--------------------------------|---------------------------------------------|
| `simplyblock_controlplane_storage_volumes_count`         | `namespace`, `node`, `backing` | Volumes per node, by backing                |
| `simplyblock_controlplane_storage_available_bytes`       | `namespace`, `node`            | Capacity each node offers for new volumes   |
| `simplyblock_controlplane_storage_orphans_removed_total` | `namespace`                    | Volumes removed because their node was gone |

Two conditions are worth an alert. A value above zero for
`simplyblock_controlplane_storage_volumes_count{backing="Directory"}` means that a volume can fill its node. When
`simplyblock_controlplane_storage_available_bytes` falls below the size of a FoundationDB volume on every node, the
next replaced FoundationDB process cannot be placed.

## Upgraded Installations

A control plane installed with an earlier release keeps the StorageClass its volumes were created with. The
node-local storage driver is not installed for it.

Earlier releases installed local-path-provisioner for the control plane on clusters without a suitable StorageClass.
A local-path-provisioner that was installed by the operator is kept up to date for as long as one of its
PersistentVolumes exists. Afterward, it is left in place and no longer managed, and a `LocalPathProvisionerReleased`
event is raised. It is never deleted by the operator, because other workloads may use its class. With
`spec.source.local.prerequisites.installLocalPathProvisioner` set to `false`, it is not kept up to date either. The
field is deprecated and has no other effect.

## Uninstalling

The driver is not removed when the `ControlPlane` is deleted, because a volume cannot be unmounted without it. Its
volumes, the DaemonSet, the StorageClass, and the admission policy that reserves the class are removed by the
[cleanup script](k8s-control-plane.md#removing-a-previous-installation), which also deletes the volume files on the
nodes. Deleting the namespace directly can leave pods in `Terminating` with their volumes mounted.
