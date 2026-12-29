---
title: "Simplyblock Helm Chart"
description: "Overview of the simplyblock-operator Helm chart: what it renders per deployment profile, and example values files for the common deployment scenarios."
weight: 20100
---
<!--
  SPDX-FileCopyrightText: 2025-2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

The `simplyblock-operator` Helm chart installs the Simplyblock Operator, all simplyblock CRDs, the admission webhooks,
and the metrics API. On top of that, it renders the custom resources the operator acts on: `ControlPlane/simplyblock`,
`SimplyblockDriver/simplyblock`, and the first discovery run. From these, the control plane and the CSI driver are
installed by the operator. Storage clusters are not configured through the chart. They are created afterward with a
`ClusterDeploymentConfig`.

This page shows what the chart renders and how the values are combined for common deployments. Every value, with its
default, is listed in the [Simplyblock Helm Chart Values](helm-values.md) reference. The installation procedure is
described in [Install Simplyblock Operator](../../kubernetes/installation/k8s-control-plane.md).

## Deployment Profiles

The value `deployment.profile` decides which custom resources the chart renders. Any other value than the three below
fails the render.

| Profile      | Renders                                                                          | Used for                                                                                                                    |
|--------------|----------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------|
| `standalone` | `ControlPlane` with a `local` source, `SimplyblockDriver`, and the discovery run | A cluster that hosts its own control plane. FoundationDB, the management API, and Prometheus are installed by the operator. |
| `managed`    | `ControlPlane` with a `managed` source and `SimplyblockDriver`                   | A cluster whose storage is registered with a control plane elsewhere. Nothing is installed for the control plane.           |
| `empty`      | None of them                                                                     | An installation where the `ControlPlane` and the `SimplyblockDriver` are written by hand afterward.                         |

The source of a `ControlPlane` cannot be changed after installation. An upgrade to the `empty` profile is refused while
a `ControlPlane` or `SimplyblockDriver` created by the release still exists.

## What the Chart Renders

Besides the operator itself, the following objects are rendered when their values say so.

| Object                                   | Rendered when                                                | Purpose                                                                                                 |
|------------------------------------------|--------------------------------------------------------------|---------------------------------------------------------------------------------------------------------|
| `ControlPlane/simplyblock`               | `deployment.profile` is `standalone` or `managed`            | The control plane, installed locally or reached remotely.                                               |
| `SimplyblockDriver/simplyblock`          | `deployment.profile` is `standalone` or `managed`            | The CSI driver, deployed from the `driver` block.                                                       |
| `OperatorOps` with the `Discover` action | `standalone` profile and `discovery.enabled` is `true`       | The first discovery run, which writes a draft `ClusterDeploymentConfig`.                                |
| Secret `simplyblock-csi-secret-v2`       | `externallyManagedSecret.create` is `true`                   | Credentials of clusters the operator did not create, from `csiConfig`, `csiSecret`, and `multiCluster`. |
| Block StorageClass                       | A pool is set in `csiConfig.simplybk.pool` or `multiCluster` | A StorageClass for a cluster that has no `StoragePool` object to write one.                             |
| cert-manager `Certificate` objects       | `tls.enabled`                                                | The CA bundle and the client certificates, from `simplyblock-certificate-authority-issuer`.             |
| Observability stack                      | `controlplane.observability.enabled` is `true`               | Graylog, Grafana, Fluent Bit, and the MongoDB and OpenSearch subcharts.                                 |
| CSI snapshot controller                  | `snapshotcontroller.create` is `true`                        | The snapshot controller and the snapshot CRDs a cluster does not serve yet.                             |
| CSI-Addons                               | `csiaddons.create` is `true`                                 | The CSI-Addons CRDs and controller. See [Ramen and CSI-Addons Values](#ramen-and-csi-addons-values).    |
| Control Center                           | `controlCenter.enabled` is `true`                            | The web console. See [Control Center](../../disaster-recovery/control-center.md).                       |
| Ramen operators                          | `ramen.hub.enabled` or `ramen.drCluster.enabled` is `true`   | The upstream Ramen operators. See [Ramen and CSI-Addons Values](#ramen-and-csi-addons-values).          |

The CA chain itself, a root ClusterIssuer (self-signed when `tls.cert-manager.createSelfSignedIssuer` is `true`), the
CA certificate, and the CA ClusterIssuer, is created by the operator, not rendered by the chart. Prometheus is not a
chart object either: with a `local` control plane, the operator runs it through the prometheus-operator, which it
installs when `controlplane.local.prerequisites.installPrometheusOperator` is `true` and the cluster does not serve
`monitoring.coreos.com/v1`.

The `tls`, `driver`, `discovery`, and `controlplane.observability.grafana.notifications` blocks are validated by the
chart's values schema. A key that is misspelled in one of them fails the render instead of being ignored.

### Ramen and CSI-Addons Values

The `ramen` block installs the upstream Ramen operators, for a disaster recovery setup that is not managed by
simplyblock Disaster Recovery. With simplyblock Disaster Recovery, the Ramen operators are installed by the
`dr-simplyblock-hub` chart and delivered to the sites by dr-hub (see
[Installing Disaster Recovery](../../disaster-recovery/install/index.md)). `ramen.hub.enabled` and
`ramen.drCluster.enabled` then stay `false`, because both installations create the same Ramen objects.

- **`ramen.hub.enabled`:** Runs the Ramen hub operator on the management cluster. It requires an Open Cluster
  Management hub on that cluster.
- **`ramen.drCluster.enabled`:** Runs the Ramen DR cluster operator on a cluster that holds protected volumes. It is
  enabled in the release that deploys the Simplyblock Operator on that cluster.
- **`ramen.installCRDs`:** Installs the Ramen CRDs of the enabled operators. It is set to `false` where Ramen is
  already installed, for example, by Red Hat Advanced Cluster Management or OpenShift Data Foundation.
- **`ramen.s3StoreProfiles`:** The S3 stores that Ramen keeps cluster data in, in the Ramen `s3StoreProfiles` format.
  The chart creates no S3 Secret, so the Secret named in `s3SecretRef` is created beforehand.

`csiaddons.create` installs the CSI-Addons CRDs and controller, through which volume replication requests reach the
simplyblock CSI driver. A cluster that holds protected volumes needs them, whichever way Ramen is installed.

## Example Values Files

Each example below is a values file that is passed to `helm install` or `helm upgrade` with `-f`. Values that are not
stated keep their defaults, so a file only carries what differs.

```bash title="Installing the chart with a values file"
helm install simplyblock-operator simplyblock/simplyblock-operator \
    --namespace simplyblock \
    --create-namespace \
    -f values.yaml
```

### Dedicated Control Plane Nodes

The control plane, the operator, and the log collector are pinned to labeled nodes with `controlplane.nodeSelector` and
`controlplane.tolerations`. FoundationDB can be confined further with its own selector. Confining it to a few workers
lets the remaining workers be added to the storage cluster in parallel. At least three workers are selected for the
`double` redundancy mode and five for `triple`.

```yaml title="Example of values placing the control plane on dedicated nodes (values.yaml)"
controlplane:
  nodeSelector:
    create: true
    key: node-role.kubernetes.io/simplyblock-control-plane
    value: ""
  tolerations:
    create: true
    list:
      - key: node-role.kubernetes.io/simplyblock-control-plane
        operator: Exists
        effect: NoSchedule
  storageclass:
    name: fast-block
  foundationdb:
    redundancyMode: triple
    nodeSelector:
      storage.simplyblock.io/foundationdb: ""
```

The StorageClass in `controlplane.storageclass.name` backs the FoundationDB and Prometheus volumes. It must not be a
simplyblock StorageClass, because the storage cluster depends on the control plane. When the value is left empty, the
class is chosen by the operator, see
[Storage for the Control Plane](../../kubernetes/installation/control-plane-storage.md).

### Narrowing the First Discovery Run

By default, the discovery run inspects every schedulable worker, and the run and its draft are placed in the release
namespace. The `discovery` block narrows the workers and devices before the draft is written. The values are copied into `spec.discover` of the rendered
`OperatorOps`. They take effect on the first installation only, because a finished run is not repeated on upgrade.

```yaml title="Example of values narrowing the first discovery run (values.yaml)"
discovery:
  name: production
  namespace: simplyblock-storage
  nodeSelector:
    node-role.kubernetes.io/simplyblock-storage: ""
  tolerations:
    - key: storage.simplyblock.io/dedicated
      operator: Equal
      value: "true"
      effect: NoSchedule
  deviceFilter:
    pcieDenyList:
      - "0000:00:1f.2"
    driveSizeRange: 1T-16T
```

The draft is named `discovered-production` and proposes the storage cluster `discovered-production-cluster`, so
`discovery.name` is limited to 18 characters. The namespace must exist. The tolerations are copied into the draft as
well, so the storage nodes tolerate the same taints. See
[Create a Storage Cluster](../../kubernetes/installation/k8s-storage-plane.md#discover-workers-and-devices).

### Managed Profile

A cluster without its own control plane registers its storage with a remote one. The Secrets named in the values hold
the bearer token and the CA certificate and are created in the release namespace beforehand.

```yaml title="Example of values for the managed profile (values.yaml)"
deployment:
  profile: managed
controlplane:
  managed:
    endpoint: https://cp.example.com
    credentialsSecretRef: cp-token
    caBundleSecretRef: cp-ca
    storageNodeImage: quay.io/simplyblock-io/simplyblock:26.4.0-beta7
```

The `storageNodeImage` is the default image for storage clusters that do not set `spec.storageNodes.image`. A managed
cluster has no local control plane image to fall back to. See
[Connecting to an External Control Plane](../../kubernetes/installation/install-csi.md#installing-with-the-managed-profile).

### Operator Only

The `empty` profile installs the operator, its CRDs, and its webhooks, and nothing for it to act on. The `driver` and
`discovery` blocks are not read.

```yaml title="Example of values installing the operator only (values.yaml)"
deployment:
  profile: empty
```

### Transport Security

TLS is on by default and requires cert-manager, the only certificate issuer the chart supports. Mutual TLS is on by
default as well. An existing cert-manager `ClusterIssuer` is used as shown in
[Securing the Control Plane](../../kubernetes/installation/security.md#enabling-mtls-with-an-existing-issuer).

On a cluster without cert-manager, TLS is turned off, and mutual TLS has to be turned off with it.

```yaml title="Example of values turning off TLS (values.yaml)"
tls:
  enabled: false
  mutual_enabled: false
```

### Observability and Alert Notifications

The observability stack is installed for the `standalone` profile. Graylog's retention is set when Graylog first starts
and is divided across its indices: 14 days over 7 indices rotates every 48 hours. A later change reaches only a new
installation.

```yaml title="Example of values enabling observability, with a Slack receiver for alerts (values.yaml)"
controlplane:
  storageclass:
    name: fast-block
  observability:
    enabled: true
    graylog:
      retentionPeriod: 14d
      maxNumberIndex: "7"
  alerting:
    receivers:
    - name: oncall
      slack:
        webhookURL: https://hooks.slack.com/services/T000/B000/XXXX
```

The alerts of the installation are Prometheus alert rules, delivered by the Alertmanager of the control plane to the
receivers under `controlplane.alerting`. They do not depend on the observability stack. Slack, Microsoft Teams, e-mail,
PagerDuty, and a generic webhook are supported. A credential given as a value is written into a Secret. The channels
under `controlplane.observability.grafana.notifications` only serve alert rules created in Grafana. See
[Alerts](../../kubernetes/operations/monitoring/alerts.md).

!!! warning
    The observability stack ships with default passwords (`controlplane.observability.secret`,
    `controlplane.observability.graylog.rootPasswordSha2`, and `controlplane.observability.graylog.passwordSecret`).
    They must be overridden in production.

### Control Center With an Ingress

The Control Center proxies the Kubernetes API with its own service account by default, so everyone who reaches it
shares its permissions. Authentication therefore belongs in front of the Ingress. The default Ingress annotations
enable NGINX basic authentication as a stop-gap. The NetworkPolicy restricts the console's egress, and its
`apiServerCidrs` are narrowed to the API server before it is enabled.

The basic authentication reads its users from the Secret `simplyblock-control-center-auth`, which is not created by
the chart. It is created in the release namespace beforehand, with an htpasswd file under the key `auth`. Without the
Secret, the Ingress answers every request with HTTP 503.

```bash title="Creating the basic authentication Secret for the Control Center Ingress"
htpasswd -c auth admin
kubectl create secret generic simplyblock-control-center-auth \
    --namespace simplyblock \
    --from-file=auth
```

```yaml title="Example of values exposing the Control Center (values.yaml)"
controlCenter:
  enabled: true
  image:
    tag: 26.4.0
  ingress:
    enabled: true
    className: nginx
    host: console.example.com
    tls:
      - hosts:
          - console.example.com
        secretName: console-tls
  networkPolicy:
    enabled: true
    apiServerCidrs:
      - 10.96.0.1/32
    ingressFromNamespaces:
      - ingress-nginx
```

The image tag is pinned, because an empty tag follows the chart's floating `appVersion`. See
[Control Center](../../disaster-recovery/control-center.md).

## Value Reference

The [Simplyblock Helm Chart Values](helm-values.md) reference lists every value of the chart, with its type, its
default, and a description. It is generated from the chart's `values.yaml`.
