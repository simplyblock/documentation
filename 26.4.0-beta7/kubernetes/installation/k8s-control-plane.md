---
title: "Install Simplyblock Operator"
description: "Install the Simplyblock Operator with Helm. The operator installs the control plane and CSI driver from the ControlPlane and SimplyblockDriver resources."
source: "https://docs.simplyblock.io/latest/kubernetes/installation/k8s-control-plane/"
---

# Install Simplyblock Operator

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

The Simplyblock Operator is deployed with a single Helm chart. The chart installs the operator, all simplyblock CRDs,
the admission webhooks, and the metrics API. It also renders two custom resources, `ControlPlane/simplyblock` and
`SimplyblockDriver/simplyblock`, which are applied by the operator. From these, the operator installs the control plane (FoundationDB and the management
API) and the CSI driver. Storage clusters are created afterward, see
[Create a Storage Cluster](k8s-storage-plane.md).

## Prerequisites

- **Kubernetes:** A cluster that meets the [Software Requirements](../../deployment-preparation/software-requirements.md).
- **Tools:** Helm 3 and `kubectl` configured with cluster-admin access.
- **Storage for FoundationDB:** A StorageClass for the FoundationDB persistent volumes of the control plane. It should not
  be a simplyblock StorageClass, because the control plane has to start before any simplyblock volume can be served.
- **Certificate issuer:** TLS is enabled by default and requires cert-manager (`tls.provider=cert-manager`, the
  default) or, on OpenShift, the OpenShift service CA (`tls.provider=openshift`, without mutual TLS). With the default
  provider, the chart refuses to render until [cert-manager](https://cert-manager.io/){:target="_blank" rel="noopener"} is installed,
  so it is installed before `helm install`. The operator's own installation of a missing cert-manager, described in
  [Prerequisite Add-ons](openshift.md#prerequisite-add-ons), applies only to a `ControlPlane` created outside the
  chart, as with OperatorHub. Outside OpenShift, a cluster without cert-manager runs without TLS, with
  `tls.enabled=false` and `tls.mutual_enabled=false`. See [Securing the Control Plane](security.md).
- **Clean cluster:** Remains of an earlier simplyblock installation make the installation fail. They are removed with
  the cleanup script, see [Removing a Previous Installation](#removing-a-previous-installation).

When deploying onto an OpenShift cluster, the environment-specific instructions in the [OpenShift](openshift.md) guide
must be followed first.

## Installing the Operator

```bash title="Install the Simplyblock Operator"
helm repo add simplyblock https://install.simplyblock.io/helm
helm repo update

helm install simplyblock-operator simplyblock/simplyblock-operator \
    --version 26.4.0-beta7 \
    --namespace simplyblock \
    --create-namespace
```

The chart refuses to render if TLS is enabled but no issuer is available. On a cluster without cert-manager, add
`--set tls.enabled=false --set tls.mutual_enabled=false`. The chart's values schema refuses `tls.enabled=false` while
`tls.mutual_enabled` keeps its default of `true`.

The chart's values schema rejects unknown keys in several places, so a misspelled value fails the installation
instead of being ignored.

## Key Helm Values

| Value                                                        | Default                                       | Description                                                                                                                                                                                                                                                                                                                       |
|--------------------------------------------------------------|-----------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `deployment.profile`                                         | `standalone`                                  | `standalone` installs a local control plane (`ControlPlane.spec.source.local`). `managed` connects to a control plane elsewhere (`spec.source.managed`) and installs none. `empty` installs only the operator, its CRDs, and its webhooks, and the `ControlPlane` and `SimplyblockDriver` are written by hand.                    |
| `controlplane.managed.endpoint`                              |                                               | Base URL of the remote management API. Required for the `managed` profile.                                                                                                                                                                                                                                                        |
| `controlplane.managed.credentialsSecretRef`                  |                                               | Secret with the bearer token for the remote control plane.                                                                                                                                                                                                                                                                        |
| `controlplane.managed.caBundleSecretRef`                     |                                               | Secret with the CA certificate the remote endpoint is verified against.                                                                                                                                                                                                                                                           |
| `image.simplyblock.repository`, `.tag`, `.pullPolicy`        | `quay.io/simplyblock-io/simplyblock`          | Control plane image, written to `ControlPlane.spec.source.local.image`. It is also the default storage node image.                                                                                                                                                                                                                |
| `image.operator.repository`, `.tag`                          | `quay.io/simplyblock-io/simplyblock-operator` | Operator image.                                                                                                                                                                                                                                                                                                                   |
| `controlplane.foundationdb.redundancyMode`                   | `double`                                      | `double` runs 3 FoundationDB coordinators and tolerates one failure. `triple` runs 5 coordinators and tolerates two failures.                                                                                                                                                                                                     |
| `controlplane.storageclass.name`                             |                                               | StorageClass for the FoundationDB volumes.                                                                                                                                                                                                                                                                                        |
| `controlplane.nodeSelector.create`, `.key`, `.value`         | `false`                                       | Pins the control plane workloads to labeled nodes.                                                                                                                                                                                                                                                                                |
| `controlplane.tolerations.create`, `.list`                   | `false`                                       | Tolerations for the control plane workloads.                                                                                                                                                                                                                                                                                      |
| `controlplane.local.prerequisites.*`                         | `true`                                        | Installs the cluster add-ons the control plane needs when the cluster lacks them: `installFoundationDBCRDs`, `installCertManager`, `installLocalPathProvisioner`, `installSnapshotController`, and `installPrometheusOperator`. `standalone` profile only.                                                                        |
| `controlplane.observability.enabled`                         | `false`                                       | Installs the optional logging and dashboard stack. `standalone` profile only.                                                                                                                                                                                                                                                     |
| `tls.enabled`                                                | `true`                                        | Encrypts control plane traffic with TLS. Requires the issuer selected by `tls.provider`.                                                                                                                                                                                                                                          |
| `tls.provider`                                               | `cert-manager`                                | Certificate issuer: `cert-manager` or `openshift` (the OpenShift service CA). `openshift` requires `tls.mutual_enabled=false`.                                                                                                                                                                                                    |
| `tls.mutual_enabled`                                         | `true`                                        | Requires client certificates (mutual TLS). Only allowed with `tls.provider=cert-manager`.                                                                                                                                                                                                                                         |
| `tls.cert-manager.createSelfSignedIssuer`, `.cluster-issuer` | `true`, `selfsigned`                          | The cert-manager `ClusterIssuer` the chart mints its CA from.                                                                                                                                                                                                                                                                     |
| `driver.*`                                                   |                                               | Copied into the `SimplyblockDriver` resource: `driverName`, `image.*`, `controllerReplicas`, `nodeSelector`, `tolerations`, `controllerNodeSelector`, `controllerTolerations`, `enableVolumeSnapshots`, `enableServiceAccountAuth`, `enableNVMeTCPModuleInstall`, `maxAttachedVolumesPerWorker`, `sidecarImages.*`, `pnfs.mds.*`. |
| `metricsAPI.enabled`                                         | `true`                                        | Serves the read-only metrics API `metrics.simplyblock.io/v1alpha2`.                                                                                                                                                                                                                                                               |
| `metricsAPI.prometheusURL`                                   | `http://simplyblock-prometheus:9090`          | Where the metrics API reads capacity samples from.                                                                                                                                                                                                                                                                                |
| `snapshotcontroller.create`                                  | `true`                                        | Installs the CSI snapshot controller.                                                                                                                                                                                                                                                                                             |
| `volumeMigration.legacy`                                     | `false`                                       | Re-enables the legacy `VolumeMigration` kind. Only needed while migrations raised against it drain after an upgrade.                                                                                                                                                                                                              |

The full list of values is documented in the [Simplyblock Helm Chart Reference](../../reference/kubernetes/index.md).

!!! warning "The driver name is immutable"
    `driver.driverName` (default `csi.simplyblock.io`) cannot be changed once the `SimplyblockDriver` exists. Every
    persistent volume records it, so changing it later orphans existing volumes.

## Waiting for the Control Plane and the CSI Driver

With the `standalone` profile, the operator installs FoundationDB first and starts the management API once the
database has reached quorum. The first installation therefore takes a few minutes.

```bash title="Wait for the control plane"
kubectl -n simplyblock get controlplane simplyblock -w

kubectl -n simplyblock wait controlplane simplyblock \
    --for=jsonpath='{.status.phase}'=Available --timeout=600s
```

The phase moves from `Installing` to `Available`. `Degraded` means the control plane answers while a component
behind it is short, and `status.components` lists which one. No storage cluster is created before the control plane
is `Available` or `Degraded`.

Afterward, the CSI driver is deployed:

```bash title="Check the CSI driver"
kubectl -n simplyblock get simplyblockdriver simplyblock
```

The `SimplyblockDriver` phase is `Installing`, `Ready`, `Degraded`, or `Unavailable`. The columns `NODESREADY` and
`NODESTOTAL` show how many node plugins are running.

## Managed Profile

With `deployment.profile=managed`, the chart installs the operator and the CSI driver, but no control plane. The
`ControlPlane` resource points at a management API that runs elsewhere, and the operator only resolves and probes
that endpoint. Loopback and link-local endpoints are rejected. See
[Connecting to an External Control Plane](install-csi.md).

## Upgrading the Chart

A chart upgrade is a release upgrade and follows [Upgrading a Cluster](../operations/cluster/cluster-upgrade.md).
With `upgrade.enabled=true`, the chart's upgrade Jobs apply the CRDs of the new version, upgrade the control plane
through a `ControlPlaneOps`, and roll each storage cluster onto the new images. The values of the release are passed
again with `--reset-then-reuse-values` (Helm 3.14 or later), because the chart refuses an upgrade that drops them.

```bash title="Upgrading the chart with its upgrade Jobs"
helm upgrade simplyblock-operator simplyblock/simplyblock-operator \
    -n simplyblock --version <version> --reset-then-reuse-values --set upgrade.enabled=true
```

Without `upgrade.enabled`, `helm upgrade` updates no CRDs and writes the control plane image of the target chart
directly, without the drain and the verification of an upgrade operation. The
[step-by-step procedure](../operations/cluster/cluster-upgrade.md#upgrading-step-by-step) is followed instead.

## Uninstalling

The `ControlPlane` and `SimplyblockDriver` resources carry the annotation `helm.sh/resource-policy: keep`, so
`helm uninstall` leaves them in place. They must be deleted with `kubectl delete` while the operator is still running,
so that the operator can release their finalizers.

!!! warning
    Deleting a local `ControlPlane` deletes the FoundationDB database that holds every cluster definition, node
    registration, and volume record. Deleting the `SimplyblockDriver` removes the CSI driver, and attached volumes
    can no longer be detached.

## Removing a Previous Installation

An installation only succeeds on a cluster without remains of an earlier simplyblock installation. Custom resources,
custom resource definitions, finalizers, node labels, and persistent volumes left behind by a previous attempt make the
new installation fail. On a cluster that had simplyblock installed before, they are removed with the cleanup script of
the Simplyblock Operator. It takes the namespace the operator was installed into, which is `simplyblock` for a Helm
install and for an OperatorHub install on OpenShift alike:

```bash title="Removing a previous installation"
curl -sO https://raw.githubusercontent.com/simplyblock/simplyblock-operator/main/helm-charts/scripts/cleanup-simplyblock.sh
chmod +x cleanup-simplyblock.sh

export KUBECONFIG=/path/to/kubeconfig
./cleanup-simplyblock.sh simplyblock
```

The script shows the cluster, namespace, and Helm release it is about to clean and asks for confirmation. It
permanently deletes all simplyblock resources in that namespace, including volumes and their data, so the
`KUBECONFIG` must point to the right cluster.

## Next Steps

Once the control plane is `Available`, proceed to [Create a Storage Cluster](k8s-storage-plane.md).

For a complete reference of all CRD fields, see [Simplyblock Operator](../../reference/operator/index.md).
