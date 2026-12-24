---
title: "Simplyblock Helm Chart Values"
description: "Generated reference of every value of the simplyblock-operator Helm chart, with its type and default, grouped by top-level key."
weight: 20101
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

<!--
This file is generated. Do not edit it by hand.
Run scripts/helm-reference-gen.sh from the documentation repository.
-->

This page lists every value of the `simplyblock-operator` Helm chart, version `26.4-dev`, as it appears in
the chart's `values.yaml`. What the chart renders, and example values files for common deployments, are described in
[Simplyblock Helm Chart](index.md).


## `chartDefaultsVersion`

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `chartDefaultsVersion` | string | `"26.4-dev"` | The chart version whose defaults these are. Leave it out of a values file: the chart fills it in, and refuses values laid over another chart's defaults, which is what `helm upgrade --reuse-values` produces. `make helm-sync` and the release stamp set it. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Images

The `image` block sets the images of the workloads the chart renders directly. The CSI driver image is set with
`driver.image` instead.

!!! warning
    Overriding the pinned images can leave the deployment unusable. Change them only when requested by simplyblock.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `image.csiSnapshotterController.repository` | string | `"quay.io/simplyblock-io/snapshot-controller"` | CSI snapshot controller image, used when `snapshotcontroller.create` is `true`. |
| `image.csiSnapshotterController.tag` | string | `"v8.2.0"` | CSI snapshot controller image tag. |
| `image.csiSnapshotterController.pullPolicy` | string | `"Always"` | CSI snapshot controller image pull policy. One of `Always`, `IfNotPresent`, or `Never`. |
| `image.csiAddonsController.repository` | string | `"quay.io/simplyblock-io/csi-addons-k8s-controller"` | CSI-Addons controller image, used when `csiaddons.create` is `true`. |
| `image.csiAddonsController.tag` | string | `"v0.15.0"` | CSI-Addons controller image tag. |
| `image.csiAddonsController.pullPolicy` | string | `"Always"` | CSI-Addons controller image pull policy. One of `Always`, `IfNotPresent`, or `Never`. |
| `image.simplyblock.repository` | string | `"registry.simplyblock.ai/simplyblock/simplyblock"` | Control plane image, written to `ControlPlane.spec.source.local.image`. It is also the default storage node image. |
| `image.simplyblock.tag` | string | `"main"` | Control plane image tag. |
| `image.simplyblock.pullPolicy` | string | `"Always"` | Control plane image pull policy. One of `Always`, `IfNotPresent`, or `Never`. |
| `image.operator.repository` | string | `"registry.simplyblock.ai/simplyblock/simplyblock-operator"` | Simplyblock Operator image. |
| `image.operator.tag` | string | `"main"` | Simplyblock Operator image tag. |
| `image.operator.pullPolicy` | string | `"Always"` | Simplyblock Operator image pull policy. One of `Always`, `IfNotPresent`, or `Never`. |
| `image.rebalancer.repository` | string | `""` | Rebalancer image repository. Empty runs the rebalancer from the operator's registry, which keeps the two in lockstep. |
| `image.rebalancer.tag` | string | `""` | Rebalancer image tag. Empty uses `image.operator.tag`. |
| `image.numaResource.repository` | string | `"quay.io/simplyblock-io/numa-resource-plugin"` | NUMA resource plugin image. |
| `image.numaResource.tag` | string | `"v1.0.0"` | NUMA resource plugin image tag. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Supporting Resources

These top-level values toggle the supporting resources the chart installs next to the operator: the CSI snapshot
controller, the CSI-Addons controller, and their CRDs where the cluster does not serve them yet.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `rbac.create` | bool | `true` | RBAC switch. Not read by the chart templates. |
| `snapshotcontroller.create` | bool | `true` | Installs the CSI snapshot controller, its RBAC, and the volume group snapshot CRDs where the cluster does not serve them. On OpenShift, which runs its own snapshot controller, only the CRDs are installed. |
| `csiaddons.create` | bool | `false` | Installs the CSI-Addons CRDs (`VolumeReplication` and related kinds) and the CSI-Addons controller, and adds the CSI-Addons sidecar to the CSI controller. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## CSI Credentials

The `externallyManagedSecret`, `csiConfig`, `csiSecret`, and `multiCluster` values render the
`simplyblock-csi-secret-v2` Secret with cluster credentials for the CSI driver. The credentials of the clusters the
operator creates are maintained by the operator, so these values are only needed for clusters it does not create. A
pool named in `csiConfig` or `multiCluster` also gets a block StorageClass, because no `StoragePool` exists for such a
cluster to write one.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `externallyManagedSecret.create` | bool | `true` | Renders the Secret. The Secret is rendered whenever the `externallyManagedSecret` block is present, regardless of this flag. |
| `csiConfig.simplybk.uuid` | string | `nil` | UUID of the simplyblock cluster. The Secret carries credentials only when this and `csiSecret.simplybk.secret` are set. |
| `csiConfig.simplybk.ip` | string | `nil` | Management API endpoint. Empty uses the in-cluster `simplyblock-webappapi` service. |
| `csiConfig.simplybk.pool` | string | `nil` | Storage pool the volumes on this cluster are created in. When set, the chart renders a block StorageClass for the cluster and pool. |
| `csiConfig.simplybk.storageClassName` | string | `nil` | Name of the StorageClass rendered for `csiConfig.simplybk.pool`. Empty uses `simplyblock-<pool>`. |
| `csiConfig.simplybk.stripeWidth` | string | `nil` | Stripes each volume of the rendered StorageClass across this many storage nodes of the cluster, 2 to 128 (`stripe_width`). Empty, 0, or 1 is an ordinary volume. See csi-driver/docs/striped-volumes.md. |
| `csiConfig.simplybk.stripeSize` | string | `nil` | Chunk each member of a striped volume takes, a power of two from `4Ki` to `1Mi` (`stripe_size`). Empty uses the driver's 64Ki. Requires stripeWidth of 2 or more. |
| `csiSecret.simplybk.secret` | string | `nil` | Cluster secret. |
| `multiCluster.enable` | bool | `false` | Writes one entry per item in `multiCluster.clusters` instead of the single cluster above. |
| `multiCluster.clusters` | list | (see `values.yaml`) | Storage clusters the CSI driver connects to, when `multiCluster.enable` is `true`. Each entry has `cluster_id`, `secret`, `workers`, `pool`, `storageClassName`, `stripeWidth`, and `stripeSize`, with the same meaning as the matching `csiConfig` and `csiSecret` values. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Deployment Profile

The `deployment` block selects which of the control plane, the CSI driver, and the first discovery run the chart
renders. See [Deployment Profiles](index.md#deployment-profiles).

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `deployment.profile` | string | `"standalone"` | Selects what the chart renders. `standalone` hosts the control plane in this cluster, and FoundationDB, the object store, and the management API are installed by the operator. `managed` registers the storage with a control plane elsewhere, named by `controlplane.managed`, and installs none. `empty` installs only the operator, its CRDs, and its webhooks. The `ControlPlane` and `SimplyblockDriver` are then written by hand. One of `standalone`, `managed`, or `empty`. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Discovery

The `discovery` block configures the first discovery run, rendered for the `standalone` profile as an `OperatorOps`
with the `Discover` action. The run inspects the workers and writes a `ClusterDeploymentConfig` in `Draft`. Nothing is
deployed until the draft is approved. A finished run is not repeated on upgrade, so a changed value has no effect after
the first installation. See
[Narrowing the First Discovery Run](index.md#narrowing-the-first-discovery-run).

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `discovery.enabled` | bool | `true` | Renders an `OperatorOps` with the `Discover` action on a fresh `standalone` install. The run inspects the workers and writes a `ClusterDeploymentConfig` in `Draft`. Nothing is deployed until the draft is approved. A finished run is not repeated on upgrade, so another run needs a new `OperatorOps`. With `false`, the `ClusterDeploymentConfig` is written by hand. |
| `discovery.name` | string | `"initial-discovery"` | Name of the discovery run, at most 35 characters. The draft is named `discovered-<name>`, and its storage cluster `discovered-<name>-<uid>-cluster`, where `<uid>` is the first 8 characters of the `kube-system` namespace UID. |
| `discovery.namespace` | string | `""` | Namespace of the discovery run and the draft. Approving the draft builds the storage cluster in the same namespace. The namespace must exist. Empty uses the release namespace. |
| `discovery.nodeSelector` | object | `{}` | Labels selecting the workers the discovery run inspects. All entries must match. Empty inspects every schedulable worker. |
| `discovery.tolerations` | list | `[]` | Tolerations of the discovery probe pods. They are copied into the draft, so the storage nodes tolerate the same taints. |
| `discovery.enableControlPlaneNodes` | bool | `false` | Lets the discovery run inspect Kubernetes control plane nodes, tolerating their control-plane taint. Implied when every node is a control-plane node that also carries the worker role. |
| `discovery.enableLogicalBlockDevices` | bool | `false` | Scans logical block devices instead of NVMe devices. A cluster uses one class of device, so this selects the class rather than adding one. |
| `discovery.enableJournalDevice` | bool | `false` | Dedicates one of several equal-sized disks as the journal device. Without it, an NVMe cluster carves journal partitions out of every device, and a discovery run over logical block devices fails. The draft notes which disk was taken. |
| `discovery.network` | object | `{"podNetwork":false,"spdkOnHostNetwork":false}` | Overrides whether the draft proposes failure-domain mode. `false` reads no failure domains and groups the fleet as one cluster; `true` proposes the mode on. Omitted leaves the decision to the run. The cluster network the draft proposes. With neither set, the SPDK pods run on the host network. The two are exclusive. |
| `discovery.network.spdkOnHostNetwork` | bool | `false` | Runs the SPDK pods on the host network. The default when neither is set. |
| `discovery.network.podNetwork` | bool | `false` | Runs the SPDK pods on the pod network instead of the host network. |
| `discovery.networkAttachment.management` | string | `""` | NetworkAttachmentDefinition, in the discovery namespace, that the storage nodes' management traffic is attached through. Empty keeps host networking. Alone, it carries data traffic as well. |
| `discovery.networkAttachment.data` | string | `""` | NetworkAttachmentDefinition, in the discovery namespace, that the storage nodes' data traffic is attached through. Requires `management`. |
| `discovery.deviceFilter.blockAllowList` | list | `[]` | Block devices to include, such as `/dev/nvme0n1`. Requires `discovery.enableLogicalBlockDevices`. An allow list that matches nothing produces an empty draft. |
| `discovery.deviceFilter.blockDenyList` | list | `[]` | Block devices to exclude, such as the boot disk `/dev/sda`. Requires `discovery.enableLogicalBlockDevices`. |
| `discovery.deviceFilter.pcieAllowList` | list | `[]` | NVMe devices to include, by PCI address. |
| `discovery.deviceFilter.pcieDenyList` | list | `[]` | NVMe devices to exclude, by PCI address. |
| `discovery.deviceFilter.pcieModel` | string | `""` | Includes only NVMe devices whose PCI model string matches. |
| `discovery.deviceFilter.driveSizeRange` | string | `""` | Size range a device must fall in, for example, `1T-16T`. Applies to either device class. |
| `discovery.draft` | object | (see `values.yaml`) | Not used. Accepted so that values files of earlier releases still install. Edit the draft before approving it instead. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## CSI Driver

The `driver` block is copied into `SimplyblockDriver/simplyblock`. From it, the CSI node and controller plugins, their
RBAC, and the CSIDriver registration are deployed by the operator. An empty field takes the version shipped with the
operator release.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `driver.driverName` | string | `"csi.simplyblock.io"` | CSI driver name that StorageClasses provision with. Immutable once the `SimplyblockDriver` exists, and changing it orphans every existing PersistentVolume. |
| `driver.image.repository` | string | `""` | CSI plugin image repository. Empty uses the image shipped with the operator release. When set, `driver.image.tag` is required. |
| `driver.image.tag` | string | `""` | CSI plugin image tag. |
| `driver.image.pullPolicy` | string | `"Always"` | CSI plugin image pull policy. One of `Always`, `Never`, or `IfNotPresent`. |
| `driver.controllerReplicas` | int | `1` | Number of CSI controller plugin instances. Minimum `1`. |
| `driver.nodeSelector` | object | `{}` | Node selector for the CSI node plugin. Empty runs it on every schedulable worker. |
| `driver.tolerations` | list | `[]` | Tolerations for the CSI node plugin. |
| `driver.enableNVMeTCPModuleInstall` | bool | `false` | Loads the `nvme-tcp` kernel module on the workers running the CSI node plugin, installing `linux-modules-extra-$(uname -r)` with apt on Ubuntu hosts when the module is missing. Other distributions are left unchanged. |
| `driver.maxAttachedVolumesPerWorker` | int | `0` | Maximum number of simplyblock volumes attached to one worker at a time, enforced by the scheduler. `0` is no limit. |
| `driver.controllerNodeSelector` | object | `{}` | Node selector for the CSI controller plugin. |
| `driver.controllerTolerations` | list | `[]` | Tolerations for the CSI controller plugin. |
| `driver.enableVolumeSnapshots` | bool | `true` | Deploys snapshot support for `driverName`: the VolumeSnapshotClass, and the snapshot CRDs and controller where the cluster serves neither. |
| `driver.enableServiceAccountAuth` | bool | `false` | Authenticates both plugins to the management API with their pod service account token instead of the static cluster secret. The control plane must list both plugins' service accounts in `SB_K8S_ADMIN_SERVICE_ACCOUNTS`; the one this chart installs does not. |
| `driver.enableSnapshotMetadata` | bool | `false` | Serves the Kubernetes SnapshotMetadata API (changed block tracking) for backup tools. |
| `driver.sidecarImages.provisioner` | string | `""` | Override for the CSI provisioner sidecar, as a full `repository:tag` reference from a simplyblock registry. |
| `driver.sidecarImages.attacher` | string | `""` | Override for the CSI attacher sidecar. |
| `driver.sidecarImages.resizer` | string | `""` | Override for the CSI resizer sidecar. |
| `driver.sidecarImages.snapshotter` | string | `""` | Override for the CSI snapshotter sidecar. |
| `driver.sidecarImages.healthMonitor` | string | `""` | Override for the CSI external health monitor sidecar. |
| `driver.sidecarImages.nodeDriverRegistrar` | string | `""` | Override for the CSI node driver registrar sidecar. |
| `driver.sidecarImages.csiAddons` | string | `""` | CSI-Addons sidecar image. |
| `driver.sidecarImages.snapshotMetadata` | string | `""` | external-snapshot-metadata sidecar image, used when `enableSnapshotMetadata` is `true`. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## pNFS Metadata Server

The `driver.pnfs` block configures the pNFS metadata server, which serves ReadWriteMany volumes. One active metadata
server pod and its standby pods run per storage cluster, each on its own node with `/dev/kvm`. The number of standbys
is set by `driver.pnfs.mds.standbys` (0 to 4), which is commented out in the chart's `values.yaml`. Unset, the
driver's default of one standby applies. See [pNFS Volumes](../../kubernetes/usage/pnfs.md).

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `driver.pnfs.mds.enabled` | bool | `true` | Runs the pNFS metadata server, an active and standby pods per storage cluster, which serves ReadWriteMany volumes. It requires a node with `/dev/kvm`. With `false`, pNFS volumes stay `Pending`. |
| `driver.pnfs.mds.nodeSelector` | object | `{}` | Node selector of the metadata server pods, merged with the KVM-capable label the pods always require. |
| `driver.pnfs.mds.tolerations` | list | `[]` | Tolerations of the metadata server. |
| `driver.pnfs.mds.resources` | object | `{}` | Resource requests and limits of the metadata server. Empty uses limits of 2 CPUs and 2Gi of memory. |
| `driver.pnfs.mds.dataNetwork` | object | `{"rangeEnd":"","rangeStart":"","subnet":""}` | Standby guests beside the active one, each on its own KVM node, 0 to 4. Unset uses the driver's default of 1. A standby without a node stays pending while the active serves. standbys: 1 The storage data network the metadata server is attached to, through a Multus macvlan on the host interface carrying the subnet. All three are needed, and the range must hold no address anything else on the network uses. Empty, the guest reaches the storage nodes through the pod network. A cluster without Multus runs it on the pod network either way. |
| `driver.pnfs.mds.dataNetwork.subnet` | string | `""` | Storage data network subnet the metadata server is attached to, through a Multus macvlan. Set together with `rangeStart` and `rangeEnd`. Empty uses the pod network. |
| `driver.pnfs.mds.dataNetwork.rangeStart` | string | `""` | First address the metadata server may use on the storage data network. The range must not overlap with other addresses in use. |
| `driver.pnfs.mds.dataNetwork.rangeEnd` | string | `""` | Last address the metadata server may use on the storage data network. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Control Plane

The `controlplane` block configures the control plane that `ControlPlane/simplyblock` describes, and the placement of
the workloads the chart renders around it. The `local` values apply to the `standalone` profile, the `managed` values
to the `managed` profile.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `controlplane.name` | string | `"simplyblock"` |  |
| `controlplane.local.adminTokenSecretRef` | string | `""` | Secret holding a static admin bearer token, under `token`, that this control plane accepts. A remote cluster with the `managed` profile names the same token in `controlplane.managed.credentialsSecretRef`. Empty grants no additional credential. |
| `controlplane.local.peerAPI.expose` | string | `""` | Publishes the management API to another site's control plane: `LoadBalancer` or `NodePort`. Empty publishes nothing. |
| `controlplane.local.peerAPI.port` | int | `15000` | Port of the load balancer. Cannot be 5000, the storage nodes' own API port. |
| `controlplane.local.peerAPI.advertisedAddress` | string | `""` | Host, or host:port, the other site connects to when it is not the load balancer's address (NAT, a DNS name, or `NodePort`). Required with `NodePort`. |
| `controlplane.local.prerequisites.installFoundationDBCRDs` | bool | `true` | Installs the FoundationDB CRDs when `apps.foundationdb.org/v1beta2` is not served. |
| `controlplane.local.prerequisites.installCertManager` | bool | `true` | Installs cert-manager when `cert-manager.io/v1` is not served and TLS is issued by cert-manager. The chart renders without cert-manager only when this is on. |
| `controlplane.local.prerequisites.installLocalPathProvisioner` | bool | `true` | Deprecated. local-path-provisioner is never installed again: the control plane's own local storage driver serves its volumes. While true, a local-path-provisioner the operator installed earlier is kept upgraded as long as a PersistentVolume of it exists. |
| `controlplane.local.prerequisites.installSnapshotController` | bool | `true` | Installs the CSI snapshot CRDs and snapshot-controller when `snapshot.storage.k8s.io/v1` is not served. |
| `controlplane.local.prerequisites.installPrometheusOperator` | bool | `true` | Installs the prometheus-operator and its CRDs when `monitoring.coreos.com/v1` is not served. The control plane's Prometheus runs through it. |
| `controlplane.local.eksRoleARN` | string | `""` | IAM role ARN to annotate this release's ServiceAccounts with (`eks.amazonaws.com/role-arn`), for S3 backup credentials through Amazon EKS's pod-identity webhook. Empty adds no annotation. |
| `controlplane.managed.endpoint` | string | `""` | Base URL of the remote management API. Required for `deployment.profile=managed`. Loopback and link-local addresses are rejected. |
| `controlplane.managed.credentialsSecretRef` | string | `""` | Secret in the release namespace holding the bearer token under `token` or `secret`. Empty sends no token. |
| `controlplane.managed.caBundleSecretRef` | string | `""` | Secret holding the CA the endpoint is verified against, under `ca.crt` or `tls.crt`. Empty uses the system trust store. |
| `controlplane.managed.storageNodeImage` | string | `""` | Default storage node image for storage clusters whose `spec.storageNodes.image` is unset. Required in practice for the `managed` profile. |
| `controlplane.tolerations.create` | bool | `false` | Adds the tolerations in `controlplane.tolerations.list` to the control plane, the operator, and the log collector. |
| `controlplane.tolerations.list` | list | (see `values.yaml`) | Tolerations of the control plane pods, when `controlplane.tolerations.create` is `true`. |
| `controlplane.nodeSelector.create` | bool | `false` | Pins the control plane, the operator, and the log collector to nodes carrying the label below. |
| `controlplane.nodeSelector.key` | string | `nil` | Node label key. |
| `controlplane.nodeSelector.value` | string | `nil` | Node label value. |
| `controlplane.storageclass.name` | string | `nil` | StorageClass for the FoundationDB volumes and the observability database. Should not be a simplyblock StorageClass. |
| `controlplane.localStorage.reservePercent` | int | `15` | Share of each node's root filesystem, in percent (0 to 90), that the control plane's own storage driver never hands out. It applies only where the control plane's volumes use simplyblock-controlplane-storage, which the operator chooses where the platform provides no block-storage driver. The default is the kubelet's default eviction threshold plus five points. |
| `controlplane.localStorage.encryption.keyStore` | string | `""` | Where the key-encryption key of encrypted control-plane volumes is kept. Secret encrypts every volume of simplyblock-controlplane-storage created from then on, under a key in the Secret simplyblock-controlplane-storage-kek, which the operator creates and never deletes: back it up with the namespace. Empty leaves new volumes unencrypted. Encrypted volumes need loop devices and dm_crypt on the node, and the API server should encrypt Secrets at rest. |
| `controlplane.localStorage.encryption.recoveryKey` | string | `""` | The public half of a recovery key, in base64, as `simplyblock-recovery keygen` prints it. Every volume key is also sealed under it, so a volume whose key-encryption key is lost is recovered with the private half, which stays outside the cluster. Needs keyStore. Empty adds no recovery copies and keeps existing ones. |
| `controlplane.localStorage.encryption.kmip` | object | (see `values.yaml`) | The KMIP key store, which keyStore KMIP uses and which keeps the key-encryption key on a KMIP server that wraps every volume key itself. Kept set beside keyStore Secret, it lets the volumes it wrapped stage, and removing it leaves them unable to stage until restored. |
| `controlplane.localStorage.encryption.kmip.endpoint` | string | `""` | The KMIP server, host:port. |
| `controlplane.localStorage.encryption.kmip.keyName` | string | `""` | The KMIP Name of the key-encryption key, an active AES-256 key created on the server. Empty is simplyblock-controlplane-storage. |
| `controlplane.localStorage.encryption.kmip.credentialsSecretRef.name` | string | `""` | A Secret in the release namespace with the client certificate as tls.crt and tls.key, and optionally the server's CA as ca.crt. |
| `controlplane.localStorage.encryption.kmip.keyExchange` | string | `""` | The TLS key exchange with the server. Empty is PostQuantumPreferred, which offers X25519MLKEM768 and accepts a classical exchange with a Warning event on the node. PostQuantumRequired refuses a server without X25519MLKEM768. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Alert Receivers

The `controlplane.alerting` block says where the Alertmanager of a local control plane delivers the alerts of the
installation. Without a receiver, a firing alert is visible in the Alertmanager and is sent nowhere. See
[Alerting](../../kubernetes/operations/monitoring/alerts.md) for the alerts and an example.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `controlplane.alerting.configSecret` | string | `""` | Name of a Secret in the release namespace holding a complete Alertmanager configuration under the key `alertmanager.yaml`. It replaces the default configuration, which delivers alerts to no receiver. Empty keeps the default; a receiver can then be added with an AlertmanagerConfig labelled `storage.simplyblock.io/alertmanager: simplyblock`. |
| `controlplane.alerting.receivers` | list | `[]` | Channels the install's alerts are delivered to. Each receiver sets a `name` (lowercase letters, digits and dashes), optionally `severities` (`critical`, `warning`; default both) and `sendResolved` (default true), and exactly one of `slack`, `msteams`, `email`, `pagerduty`, `webhook`. A credential (`slack.webhookURL`, `msteams.webhookURL`, `email.authPassword`, `pagerduty.routingKey`, `webhook.url`) is either the value itself, which the chart writes into the Secret `simplyblock-alert-receiver-<name>`, or `{name: <secret>, key: <key>}` of a Secret you create. Teams takes a Workflows (Power Automate) webhook. Example:   receivers:   - name: oncall     severities: [critical]     slack:       channel: "#storage-alerts"       webhookURL: https://hooks.slack.com/services/...   - name: teams     msteams:       webhookURL: {name: teams-webhook, key: url}   - name: mail     email:       to: storage-team@example.com       from: alerts@example.com       smarthost: smtp.example.com:587       authUsername: alerts       authPassword: {name: smtp, key: password} |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Observability

The `controlplane.observability` block installs the optional logging, metrics, and dashboard stack: Graylog, Grafana,
Thanos, Fluent Bit, and the MongoDB and OpenSearch subcharts. It is intended for the `standalone` profile. See
[Observability and Alert Notifications](index.md#observability-and-alert-notifications).

!!! warning
    The observability stack ships with default passwords. They must be overridden in production.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `controlplane.observability.enabled` | bool | `false` | Installs the observability stack, including the MongoDB and OpenSearch subcharts. |
| `controlplane.observability.secret` | string | (shipped default, see `values.yaml`) | Password of the observability stack (Grafana admin, Graylog MongoDB user). Must be overridden in production. |
| `controlplane.observability.mongodb.installCRDs` | bool | `true` | Installs the `MongoDBCommunity` CRD that Graylog requires. Turn it off only when the CRD is installed separately. |
| `controlplane.observability.logParser` | string | `"cri"` | Fluent Bit parser for container logs. `cri` is correct for containerd and CRI-O. `docker` is only for dockershim clusters (Kubernetes 1.23 and earlier). One of `cri` or `docker`. |
| `controlplane.observability.graylog.repository` | string | `"quay.io/simplyblock-io/graylog"` | Graylog image. |
| `controlplane.observability.graylog.tag` | string | `"5.0"` | Graylog image tag. |
| `controlplane.observability.graylog.pullPolicy` | string | `"Always"` | Graylog image pull policy. One of `Always`, `IfNotPresent`, or `Never`. |
| `controlplane.observability.graylog.rootPasswordSha2` | string | (shipped default, see `values.yaml`) | SHA-256 hash of the Graylog root password. Must be overridden in production. |
| `controlplane.observability.graylog.passwordSecret` | string | (shipped default, see `values.yaml`) | Graylog password secret (pepper). Must be overridden in production. |
| `controlplane.observability.graylog.maxNumberIndex` | string | `"3"` | Number of Graylog indices kept. The oldest is deleted when a new one starts. Applies only when Graylog first starts. |
| `controlplane.observability.graylog.retentionPeriod` | string | `"7d"` | How long Graylog keeps logs, as a count followed by `h`, `d`, or `w`. The period is divided across `maxNumberIndex` indices: `7d` over 3 indices rotates every 56 hours. Applies only when Graylog first starts. A later change reaches only a new installation. |
| `controlplane.observability.graylog.resources` | object | (see `values.yaml`) | Resources of the Graylog container. The memory limit has to leave room above `heapSize`. |
| `controlplane.observability.graylog.heapSize` | string | `"3g"` | Java heap of Graylog (`-Xms` and `-Xmx`). About half the memory limit. |
| `controlplane.observability.graylog.processbufferProcessors` | int | `4` | Threads that decode and process incoming messages. |
| `controlplane.observability.graylog.outputbufferProcessors` | int | `3` | Threads that write processed messages to OpenSearch. |
| `controlplane.observability.graylog.outputBatchSize` | int | `5000` | Messages per bulk write to OpenSearch. |
| `controlplane.observability.graylog.journal.persistence` | bool | `true` | Keeps the message journal on a persistent volume, so the messages Graylog has received but not yet written to OpenSearch survive a restart of its pod. Off, the journal is an `emptyDir` and a restart drops them. |
| `controlplane.observability.graylog.journal.size` | string | `"20Gi"` | Size of the journal volume. Uses `controlplane.storageclass.name`. |
| `controlplane.observability.graylog.journal.maxSize` | string | `"15gb"` | Largest journal Graylog keeps before it drops incoming messages. Below the volume size. |
| `controlplane.observability.grafana.repository` | string | `"quay.io/simplyblock-io/grafana"` | Grafana image. |
| `controlplane.observability.grafana.tag` | string | `"10.0.12"` | Grafana image tag. |
| `controlplane.observability.grafana.pullPolicy` | string | `"IfNotPresent"` | Grafana image pull policy. One of `Always`, `IfNotPresent`, or `Never`. |
| `controlplane.observability.grafana.endpoint` | string | `""` | External Grafana endpoint reported to the control plane. |
| `controlplane.observability.fluentbit.repository` | string | `"quay.io/simplyblock-io/fluent-bit"` | Fluent Bit image. |
| `controlplane.observability.fluentbit.tag` | string | `"1.8.11"` | Fluent Bit image tag. |
| `controlplane.observability.fluentbit.pullPolicy` | string | `"IfNotPresent"` | Fluent Bit image pull policy. One of `Always`, `IfNotPresent`, or `Never`. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Grafana Contact Points

The `controlplane.observability.grafana.notifications` block provisions receivers into the `grafana-alerts` contact
point of the Grafana of the observability stack, for alert rules created in Grafana that carry the label
`app=simplyblock`. The chart provisions no alert rules into Grafana: the alerts of the installation are delivered by
its Alertmanager, to the receivers under `controlplane.alerting`. With a channel enabled here, the chart refuses to
render unless `controlplane.alerting` has `receivers` or a `configSecret`. With none enabled, no contact point and no
notification policy are provisioned. The credentials are rendered into the `simplyblock-grafana-alerting` ConfigMap, so
read access to the release namespace is read access to them.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `controlplane.observability.grafana.notifications.slack.enabled` | bool | `false` | Enables the Slack receiver. |
| `controlplane.observability.grafana.notifications.slack.url` | string | `""` | Incoming webhook URL of the Slack channel. |
| `controlplane.observability.grafana.notifications.teams.enabled` | bool | `false` | Enables the Microsoft Teams receiver. |
| `controlplane.observability.grafana.notifications.teams.url` | string | `""` | Incoming webhook or workflow URL. |
| `controlplane.observability.grafana.notifications.pagerduty.enabled` | bool | `false` | Enables the PagerDuty receiver. |
| `controlplane.observability.grafana.notifications.pagerduty.integrationKey` | string | `""` | Integration key of an Events API v2 service. |
| `controlplane.observability.grafana.notifications.pagerduty.severity` | string | `"critical"` | Event severity. One of `info`, `warning`, `error`, or `critical`. |
| `controlplane.observability.grafana.notifications.pagerduty.class` | string | `""` | Optional event class. Accepts a Grafana notification template. |
| `controlplane.observability.grafana.notifications.pagerduty.component` | string | `""` | Optional event component. Accepts a Grafana notification template. |
| `controlplane.observability.grafana.notifications.pagerduty.group` | string | `""` | Optional event group. Accepts a Grafana notification template. |
| `controlplane.observability.grafana.notifications.opsgenie.enabled` | bool | `false` | Enables the Opsgenie receiver. |
| `controlplane.observability.grafana.notifications.opsgenie.apiKey` | string | `""` | Opsgenie API key. |
| `controlplane.observability.grafana.notifications.opsgenie.apiUrl` | string | `"https://api.opsgenie.com/v2/alerts"` | Opsgenie alerts API. EU accounts use `https://api.eu.opsgenie.com/v2/alerts`. |
| `controlplane.observability.grafana.notifications.opsgenie.autoClose` | bool | `true` | Closes the Opsgenie alert when the Grafana alert resolves. |
| `controlplane.observability.grafana.notifications.opsgenie.overridePriority` | bool | `false` | Derives the Opsgenie priority from an `og_priority` alert label. |
| `controlplane.observability.grafana.notifications.opsgenie.sendTagsAs` | string | `"tags"` | How alert labels are carried over to Opsgenie. One of `tags`, `details`, or `both`. |
| `controlplane.observability.grafana.notifications.webhook.enabled` | bool | `false` | Enables the generic webhook receiver, which is sent the Grafana alert JSON payload unmodified. |
| `controlplane.observability.grafana.notifications.webhook.url` | string | `""` | Webhook URL. |
| `controlplane.observability.grafana.notifications.webhook.httpMethod` | string | `"POST"` | HTTP method of the webhook request. One of `POST` or `PUT`. |
| `controlplane.observability.grafana.notifications.webhook.username` | string | `""` | Basic authentication user name. Basic authentication is omitted when empty. |
| `controlplane.observability.grafana.notifications.webhook.password` | string | `""` | Basic authentication password. |
| `controlplane.observability.grafana.notifications.webhook.authorizationScheme` | string | `""` | Authorization header scheme (for example, `Bearer`), as an alternative to basic authentication. |
| `controlplane.observability.grafana.notifications.webhook.authorizationCredentials` | string | `""` | Authorization header credentials. |
| `controlplane.observability.grafana.notifications.webhook.maxAlerts` | int | `0` | Maximum number of alerts per notification. `0` sends all of them. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## FoundationDB

The `controlplane.foundationdb` block configures the FoundationDB cluster that stores the control plane state of the
`standalone` profile. See [Dedicated Control Plane Nodes](index.md#dedicated-control-plane-nodes).

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `controlplane.foundationdb.installCRDs` | bool | `true` | Installs the FoundationDB CRDs. Turn it off only when the CRDs are installed separately. |
| `controlplane.foundationdb.redundancyMode` | string | `"double"` | `double` runs 3 FoundationDB coordinators and tolerates one failure. `triple` runs 5 and tolerates two. `single` runs 1, for a one-node cluster that grows later. One of `single`, `double`, or `triple`. |
| `controlplane.foundationdb.nodeSelector` | object | `{}` | Workers the FoundationDB processes run on. Confining them to a few workers lets the other workers be added in parallel during expansion. Select at least three workers for `double` and five for `triple`. Empty places them with the rest of the control plane. |
| `controlplane.foundationdb.tolerations` | list | `[]` | Tolerations of the FoundationDB processes. When set, they replace `controlplane.tolerations` for FoundationDB. Empty uses `controlplane.tolerations`. |
| `controlplane.foundationdb.exporter.enabled` | bool | `true` | Adds the Prometheus scrape job and the Grafana dashboard for the FoundationDB exporter. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## CSI Link

The `csiLink` block configures the endpoint the CSI node and controller pods dial on the operator. Through it, the
operator queries the storage state of a node without anything listening on the node.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `csiLink.port` | int | `9500` | Port the operator listens on, and the port of its Service. |
| `csiLink.certSecret` | string | `""` | Secret with a serving certificate (`tls.crt`, `tls.key`) used instead of the one the chart issues. Its SANs must cover `serviceName`, and it must be signed by the CA the CSI pods mount. Requires `tls.enabled`. Empty uses the issued certificate. With TLS disabled, the link is plaintext. |
| `csiLink.serviceName` | string | `"simplyblock-csi-link"` | Service name the CSI pods dial and verify the certificate against. |
| `csiLink.audience` | string | `"simplyblock-csi-link"` | Audience of the projected service account tokens the CSI pods present. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Metrics API

The `metricsAPI` block configures the aggregated API `metrics.simplyblock.io/v1alpha2`. It serves capacity readings of
storage clusters, storage nodes, storage pools, storage devices, and logical volumes, computed on demand and never
stored. See [Capacity Metrics API](../../kubernetes/operations/monitoring/index.md#capacity-metrics-api).

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `metricsAPI.enabled` | bool | `true` | Serves the metrics API. `false` removes the APIService, its Service, and the delegated authentication bindings. |
| `metricsAPI.port` | int | `6443` | Container port the Kubernetes API server is proxied to. |
| `metricsAPI.prometheusURL` | string | `"http://simplyblock-prometheus:9090"` | Prometheus the capacity samples are read from. Empty serves provisioned sizes only. |

## `operatorMetrics`

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `operatorMetrics.enabled` | bool | `true` | Serves the operator's own metrics and publishes them through a Service. `false` closes the port and removes the Service, the ServiceMonitor, and the reader bindings. |
| `operatorMetrics.port` | int | `8443` | Container port of the operator's metrics endpoint, and the port of its Service. |
| `operatorMetrics.serviceMonitor.enabled` | bool | `false` | Renders a ServiceMonitor for another Prometheus. Rendered only where `monitoring.coreos.com/v1` is served. |
| `operatorMetrics.serviceMonitor.labels` | object | `{}` | Labels the ServiceMonitor carries, for the Prometheus's `serviceMonitorSelector` (kube-prometheus-stack: `release: <its release name>`). |
| `operatorMetrics.readers` | list | `[]` | ServiceAccounts (`name`, `namespace`) bound to the `simplyblock-operator-metrics-reader` ClusterRole, so they may scrape the operator. |

## `operatorControllers`

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `operatorControllers.maxConcurrentReconciles` | int | `4` | Workers per operator controller that sets no value of its own. At least 1. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## MongoDB

The `mongodb-kubernetes` block is passed to the upstream `mongodb-kubernetes` chart, which is installed with
`controlplane.observability.enabled` and runs the Graylog database.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `mongodb-kubernetes.name` | string | `"simplyblock-mongodb"` | Name of the MongoDB operator. |
| `mongodb-kubernetes.deployment_name` | string | `"simplyblock-mongodb"` | Deployment name of the MongoDB operator. |
| `mongodb-kubernetes.resources.requests.cpu` | string | `"100m"` | CPU request. |
| `mongodb-kubernetes.resources.requests.memory` | string | `"300Mi"` | Memory request. |
| `mongodb-kubernetes.resources.limits.cpu` | string | `"250m"` | CPU limit. |
| `mongodb-kubernetes.resources.limits.memory` | string | `"1Gi"` | Memory limit. |
| `mongodb-kubernetes.community.mongodb.repo` | string | `"quay.io/simplyblock-io"` | MongoDB image repository. |
| `mongodb-kubernetes.community.mongodb.imageType` | string | `"ubi8"` | MongoDB image type. |
| `mongodb-kubernetes.community.agent.name` | string | `"mongodb-agent"` | MongoDB agent image name. |
| `mongodb-kubernetes.community.agent.version` | string | `"108.0.2.8729-1"` | MongoDB agent version. |
| `mongodb-kubernetes.community.registry.agent` | string | `"quay.io/simplyblock-io"` | MongoDB agent registry. |
| `mongodb-kubernetes.registry.operator` | string | `"quay.io/simplyblock-io"` | Operator image registry. |
| `mongodb-kubernetes.registry.agent` | string | `"quay.io/simplyblock-io"` | Agent image registry. |
| `mongodb-kubernetes.registry.readinessProbe` | string | `"quay.io/simplyblock-io"` | Readiness probe image registry. |
| `mongodb-kubernetes.registry.versionUpgradeHook` | string | `"quay.io/simplyblock-io"` | Version upgrade hook image registry. |
| `mongodb-kubernetes.nodeSelector` | object | `{}` | Node selector. |
| `mongodb-kubernetes.tolerations` | list | `[]` | Tolerations. |
| `mongodb-kubernetes.affinity` | object | (see `values.yaml`) | Affinity of the MongoDB pods. The default spreads them across nodes. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## OpenSearch

The `opensearch` block is passed to the upstream `opensearch` chart, which is installed with
`controlplane.observability.enabled` and stores the Graylog log data.

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `opensearch.fullnameOverride` | string | `"simplyblock-opensearch"` | Name of the OpenSearch resources. |
| `opensearch.singleNode` | bool | `true` | Runs OpenSearch as a single node. |
| `opensearch.replicas` | int | `1` | Number of OpenSearch replicas. |
| `opensearch.nodeSelector` | object | `{}` | Node selector. |
| `opensearch.tolerations` | list | `[]` | Tolerations. |
| `opensearch.antiAffinity` | string | `"hard"` | Pod anti-affinity mode. |
| `opensearch.persistence.enabled` | bool | `true` | Stores the data on a persistent volume. |
| `opensearch.persistence.image` | string | `"quay.io/simplyblock-io/busybox"` | Image of the volume permission init container. |
| `opensearch.persistence.storageClass` | string | `nil` | StorageClass of the data volume. Empty uses the cluster default. |
| `opensearch.persistence.size` | string | `"40Gi"` | Size of the data volume. |
| `opensearch.image.repository` | string | `"quay.io/simplyblock-io/opensearch"` | OpenSearch image. |
| `opensearch.image.tag` | string | `""` | OpenSearch image tag. Empty uses the chart app version. |
| `opensearch.resources.requests.cpu` | string | `"100m"` | CPU request. |
| `opensearch.resources.requests.memory` | string | `"512Mi"` | Memory request. |
| `opensearch.resources.limits.cpu` | string | `"500m"` | CPU limit. |
| `opensearch.resources.limits.memory` | string | `"3Gi"` | Memory limit. |
| `opensearch.extraEnvs` | list | (see `values.yaml`) | Additional OpenSearch environment variables. The defaults lock memory, disable automatic index creation, and turn off the OpenSearch security plugin. |
| `opensearch.securityConfig.enabled` | bool | `false` | Enables the OpenSearch security configuration. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Control Center

The `controlCenter` block deploys the Control Center web console. The console proxies the Kubernetes API, so
authentication has to be put in front of it before it is exposed. See
[Control Center With an Ingress](index.md#control-center-with-an-ingress).

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `controlCenter.enabled` | bool | `false` | Deploys the Control Center web console. It proxies the Kubernetes API, so put authentication in front of it before exposing it. |
| `controlCenter.nameOverride` | string | `""` | Overrides the name part of the Control Center objects. |
| `controlCenter.fullnameOverride` | string | `""` | Overrides the full name of the Control Center objects. Empty uses `<release>-control-center`. |
| `controlCenter.image.repository` | string | `"registry.simplyblock.ai/simplyblock/control-center"` | Control Center image repository. |
| `controlCenter.image.tag` | string | `"main"` | Control Center image tag. Empty uses the chart's `appVersion`. Pin a released tag in production. |
| `controlCenter.image.pullPolicy` | string | `"IfNotPresent"` | Control Center image pull policy. One of `Always`, `IfNotPresent`, or `Never`. |
| `controlCenter.imagePullSecrets` | list | `[]` | Image pull secrets of the Control Center pods. |
| `controlCenter.replicas` | int | `2` | Number of Control Center replicas. |
| `controlCenter.mode` | string | `"full"` | `full` runs the storage console, including the disaster recovery section. `dr` runs the disaster recovery console only. One of `full` or `dr`. |
| `controlCenter.drNamespace` | string | `"ramen-ops"` | Ramen operations namespace on the disaster recovery hub. |
| `controlCenter.drHubNamespace` | string | `"dr-simplyblock"` | Namespace of the disaster recovery hub release. |
| `controlCenter.authMode` | string | `"serviceaccount"` | `serviceaccount` proxies requests with the console's own service account, so everyone who reaches the console shares its permissions. `passthrough` passes on the user's bearer token, so each user's own RBAC applies. It requires an authentication proxy that injects the token. One of `serviceaccount` or `passthrough`. |
| `controlCenter.tokenRefreshSeconds` | int | `600` | Interval, in seconds, at which the service account token is reread. |
| `controlCenter.kubernetesApi` | string | `"https://kubernetes.default.svc"` | Kubernetes API server URL. |
| `controlCenter.kubernetesApiHost` | string | `"kubernetes.default.svc"` | Host name presented to the Kubernetes API server. It must be on the server certificate. Change it together with `kubernetesApi`. |
| `controlCenter.kubernetesApiCaFile` | string | `"/var/run/secrets/kubernetes.io/serviceaccount/ca.crt"` | CA file the Kubernetes API server is verified against. |
| `controlCenter.operatorUrl` | string | `""` | Simplyblock Operator API URL. Empty uses the operator of this release. |
| `controlCenter.helmUrl` | string | `""` | Helm API URL. Empty uses the default of this release. |
| `controlCenter.prometheusUrl` | string | `""` | Prometheus URL. Empty uses the Prometheus of this release. |
| `controlCenter.controlPlane.enabled` | bool | `true` | Gives the console read-only access to the control plane API. |
| `controlCenter.controlPlane.url` | string | `""` | Control plane API URL. Empty uses the management API of this release for the `standalone` profile. |
| `controlCenter.controlPlane.trustServiceAccount` | bool | `true` | Adds the console's service account to the control plane admin accounts, in `serviceaccount` mode. |
| `controlCenter.controlPlane.tokenSecret` | string | `""` | Secret holding a static control plane admin token, under `token`. It takes precedence over `trustServiceAccount`. |
| `controlCenter.logStore.enabled` | bool | `true` | Lets the Logs view search Graylog. Without it, the view shows a pod's live log. |
| `controlCenter.logStore.url` | string | `""` | Graylog URL. Empty uses the Graylog of this release when observability is enabled. |
| `controlCenter.logStore.user` | string | `"admin"` | Graylog user name. |
| `controlCenter.logStore.passwordSecret` | string | `""` | Secret holding the Graylog password. Empty uses the observability stack's own secret. |
| `controlCenter.logStore.passwordKey` | string | `""` | Key of the password in `passwordSecret`. |
| `controlCenter.logStore.tokenSecret` | string | `""` | Secret holding a Graylog access token, under `token`. It takes precedence over the password. |
| `controlCenter.rbac.create` | bool | `true` | Creates the console's RBAC rules. Required in `serviceaccount` mode. Set it to `false` only with `passthrough`. |
| `controlCenter.rbac.hubLabelling` | bool | `false` | Lets the console label StorageClasses, nodes, PersistentVolumeClaims, and workloads of the hub for disaster recovery. This grants `patch` on those kinds. |
| `controlCenter.service.type` | string | `"ClusterIP"` | Service type of the console. |
| `controlCenter.service.port` | int | `80` | Service port of the console. |
| `controlCenter.ingress.enabled` | bool | `false` | Creates an Ingress for the console. |
| `controlCenter.ingress.className` | string | `"nginx"` | Ingress class name. |
| `controlCenter.ingress.host` | string | `""` | Host name of the Ingress. |
| `controlCenter.ingress.annotations` | object | (see `values.yaml`) | Ingress annotations. The default enables NGINX basic authentication. Replace it with the annotations of an OIDC or OAuth2 proxy. |
| `controlCenter.ingress.tls` | list | `[]` | TLS configuration of the Ingress. |
| `controlCenter.networkPolicy.enabled` | bool | `false` | Restricts the console's egress to its upstreams and DNS. Narrow `apiServerCidrs` before enabling it. |
| `controlCenter.networkPolicy.apiServerCidrs` | list | `["10.0.0.0/8","172.16.0.0/12","192.168.0.0/16"]` | CIDRs of the Kubernetes API server. The defaults cover all private ranges. |
| `controlCenter.networkPolicy.ingressFromNamespaces` | list | `[]` | Namespaces allowed to reach the console, in addition to the release namespace, such as the Ingress controller's namespace. |
| `controlCenter.mock` | object | (see `values.yaml`) | Runs the console against a simulated cluster, for UI tests and demos only. Never enable it in production. |
| `controlCenter.resources` | object | (see `values.yaml`) | Resource requests and limits of the console. |
| `controlCenter.nodeSelector` | object | `{}` | Node selector of the console. |
| `controlCenter.tolerations` | list | `[]` | Tolerations of the console. |
| `controlCenter.podAnnotations` | object | `{}` | Pod annotations of the console. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Ramen

The `ramen` block installs the upstream Ramen disaster recovery operators. The hub operator runs on the management
cluster and requires Open Cluster Management. The DR cluster operator runs on each managed cluster that holds protected
volumes. Both are off by default. See [Installing Disaster Recovery](../../disaster-recovery/install/index.md).

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `ramen.image.repository` | string | `"quay.io/ramendr/ramen-operator"` | Ramen operator image. |
| `ramen.image.tag` | string | `"v0.1.0-rc1"` | Ramen operator image tag. |
| `ramen.image.pullPolicy` | string | `"IfNotPresent"` | Ramen operator image pull policy. One of `Always`, `IfNotPresent`, or `Never`. |
| `ramen.namespace` | string | `"ramen-system"` | Namespace of the Ramen objects. |
| `ramen.createNamespace` | bool | `true` | Creates `ramen.namespace`. Set it to `false` when the namespace exists. |
| `ramen.installCRDs` | bool | `true` | Installs the Ramen CRDs of the enabled operators. Set it to `false` where Ramen is already installed, for example, by Red Hat Advanced Cluster Management or OpenShift Data Foundation. The CRDs are kept on uninstall. |
| `ramen.s3StoreProfiles` | list | `[]` | S3 store profiles that Ramen keeps cluster data in for failover, in the Ramen `s3StoreProfiles` format. |
| `ramen.hub.enabled` | bool | `false` | Runs the Ramen hub operator, on the management cluster. It requires Open Cluster Management. |
| `ramen.hub.replicas` | int | `1` | Number of hub operator replicas. |
| `ramen.hub.config` | object | `{}` | Ramen configuration of the hub operator, merged over the Ramen defaults. |
| `ramen.hub.resources` | object | (see `values.yaml`) | Resource requests and limits of the hub operator. |
| `ramen.drCluster.enabled` | bool | `false` | Runs the Ramen DR cluster operator, on a managed cluster that holds protected volumes. |
| `ramen.drCluster.replicas` | int | `1` | Number of DR cluster operator replicas. |
| `ramen.drCluster.config` | object | `{}` | Ramen configuration of the DR cluster operator, merged over the Ramen defaults. |
| `ramen.drCluster.resources` | object | (see `values.yaml`) | Resource requests and limits of the DR cluster operator. |
| `ramen.nodeSelector` | object | `{}` | Node selector of the Ramen operators. |
| `ramen.tolerations` | list | `[]` | Tolerations of the Ramen operators. |

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Transport Security

The `tls` block is copied into the `tls` blocks of `ControlPlane/simplyblock` and `SimplyblockDriver/simplyblock`. TLS
requires cert-manager, the only certificate issuer this chart supports. `tls.min_version` is copied into the
`ControlPlane` only, because it applies to the management API alone. See
[Securing the Control Plane](../../kubernetes/installation/security.md).

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `tls.enabled` | bool | `true` | Encrypts control plane traffic with TLS. Where cert-manager is unavailable, the render succeeds only when the operator installs it (`controlplane.local.prerequisites.installCertManager` with the `standalone` profile); otherwise install cert-manager or set this to `false`. |
| `tls.cert-manager.createSelfSignedIssuer` | bool | `true` | Creates a self-signed ClusterIssuer named by `cluster-issuer`. `false` uses an existing issuer. |
| `tls.cert-manager.cluster-issuer` | string | `"selfsigned"` | ClusterIssuer the chart mints its CA certificate from. |
| `tls.mutual_enabled` | bool | `true` | Requires client certificates (mutual TLS) and issues them for the operator, the CSI plugins, Prometheus, and the FoundationDB peers. |
| `tls.min_version` | string | `"1.3"` | Lowest TLS version the management API accepts, `"1.3"` or `"1.2"`. All other servers require TLS 1.3. One of `1.2` or `1.3`. |

## `upgrade`

| Value | Type | Default | Description |
|-------|------|---------|-------------|
| `upgrade.enabled` | bool | `false` | Runs the release upgrade from the chart. Off until the `simplyblock-upgrade` image is published for every release; with it off, `helm upgrade` behaves as before and the upgrade is run by hand (`simplyblock-upgrade release prepare`, `helm upgrade`, `release rollout`). With it on, the chart no longer moves the control-plane image on an upgrade: the rollout Job does, through a `ControlPlaneOps` of the action `Upgrade`. |
| `upgrade.image.repository` | string | `"quay.io/simplyblock-io/simplyblock-upgrade"` | The `simplyblock-upgrade` image. |
| `upgrade.image.tag` | string | `""` | Its tag. Empty is the chart's `appVersion`, which is the release the tool upgrades to. |
| `upgrade.image.pullPolicy` | string | `"IfNotPresent"` | Its pull policy. One of `Always`, `IfNotPresent`, or `Never`. |
| `upgrade.skip` | list | `[]` | Rule identities passed to `--skip`, for a check the operator has accepted. |
| `upgrade.spdkImage` | string | `""` | The SPDK image the target control plane reports as its default. Set, the storage plane waits for every cluster to report exactly it before the rolling restart; empty, it waits a settle period after the control-plane upgrade instead. |
| `upgrade.rollout.enabled` | bool | `true` | Runs the rollout Job. Off runs only the pre-upgrade hook, for a deployment that rolls the control plane and the storage plane in its own maintenance window. |
| `upgrade.allowDroppedValues` | bool | `false` | Lets an upgrade reset values the release set before to the chart's defaults. The chart refuses such an upgrade otherwise, because a `helm upgrade` that passes no values resets every one of them. Pass the values again instead, with `--reset-then-reuse-values` or `-f`. |
