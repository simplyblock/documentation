---
title: "Alerting"
description: "Pre-defined alert rules of simplyblock on Kubernetes, their delivery through the Alertmanager, its receivers, and the alerts endpoint."
weight: 10630
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

On Kubernetes, the alerts of a simplyblock installation are Prometheus alert rules. The Prometheus of a local control
plane evaluates them and sends every firing alert to an Alertmanager that runs next to it. The Alertmanager groups
the alerts, mutes the symptoms of a cause that is already alerted on, and delivers them to the receivers configured
through Helm values. Independently of that, the control plane exposes the currently active conditions through a REST
endpoint.

The rules and the Alertmanager are part of every local control plane. They do not depend on the optional
observability stack (`controlplane.observability.enabled`), and Grafana takes no part in alerting.

!!! info
    Prometheus and the Alertmanager run through the Prometheus Operator. With
    `controlplane.local.prerequisites.installPrometheusOperator` set to `true`, the default, the installation installs
    one when the cluster does not serve `monitoring.coreos.com` resources and uses the existing one when it does. On
    OpenShift, which always serves them, it installs its own Prometheus Operator in the control plane's namespace,
    because the platform's operator does not run the control plane's Prometheus and Alertmanager.

    With the value `false`, no alert is evaluated on a cluster without a Prometheus Operator, where the installation
    leaves Prometheus and the Alertmanager out, or on OpenShift, where it creates both but nothing runs them.

## Pre-Defined Alerts

Every alert carries the label `severity`, which is `critical` or `warning`, and fires once its condition has lasted
for the time in the column _For_.

### Storage Nodes

| Alert                                     | Severity | Fires when                                                          | For |
|-------------------------------------------|----------|---------------------------------------------------------------------|-----|
| `SimplyblockStorageNodeFailed`            | critical | A storage node failed, became unreachable, or is down.              | 1m  |
| `SimplyblockStorageNodeOffline`           | critical | A storage node is offline.                                          | 5m  |
| `SimplyblockStorageNodeDegraded`          | warning  | A storage node serves with devices or connections lost.             | 10m |
| `SimplyblockStorageNodeNotProvisioned`    | warning  | A storage node did not come online.                                 | 30m |
| `SimplyblockStorageNodeImagesOutOfDate`   | warning  | A storage node runs images other than its desired ones.             | 2h  |
| `SimplyblockStorageNodeNetworkDetached`   | warning  | A declared network is not attached and verified.                    | 10m |
| `SimplyblockStorageNodeHostUnreachable`   | warning  | The worker cannot reach the storage node on a network.              | 10m |
| `SimplyblockStorageNodeHealthCheckFailed` | warning  | A storage node is online, but its health check fails.               | 10m |
| `SimplyblockStorageNodeDrainBlocked`      | warning  | A node removal is held by volumes no PersistentVolume accounts for. | 5m  |

### Storage Devices

| Alert                                       | Severity | Fires when                                                     | For |
|---------------------------------------------|----------|----------------------------------------------------------------|-----|
| `SimplyblockStorageDeviceFailed`            | critical | A storage device failed.                                       | 1m  |
| `SimplyblockStorageDeviceDegraded`          | warning  | A storage device is unavailable, read-only, or cannot be read. | 10m |
| `SimplyblockStorageDeviceSMARTFailing`      | critical | The SMART data of a device says it is failing.                 | 5m  |
| `SimplyblockStorageDeviceSMARTWarning`      | warning  | The SMART data of a device carries a warning.                  | 30m |
| `SimplyblockStorageDeviceSlow`              | warning  | A device is slow against the other devices of the cluster.     | 30m |
| `SimplyblockStorageDeviceHealthCheckFailed` | warning  | A storage device is online, but its health check fails.        | 10m |
| `SimplyblockStorageDeviceNearlyFull`        | warning  | A device holds more than the capacity warning threshold.       | 15m |
| `SimplyblockStorageDeviceReadLatencyHigh`   | warning  | The mean read latency of a device is over 50 ms.               | 15m |
| `SimplyblockStorageDeviceWriteLatencyHigh`  | warning  | The mean write latency of a device is over 50 ms.              | 15m |

### Storage Clusters, Pools, and Volumes

| Alert                                     | Severity | Fires when                                                             | For |
|-------------------------------------------|----------|------------------------------------------------------------------------|-----|
| `SimplyblockStorageClusterUnavailable`    | critical | The cluster is not serving.                                            | 1m  |
| `SimplyblockStorageClusterSuspended`      | critical | The cluster changed to status suspended.                               | 1m  |
| `SimplyblockStorageClusterReadOnly`       | critical | The cluster changed to status read-only.                               | 1m  |
| `SimplyblockStorageClusterDegraded`       | warning  | The cluster changed to status degraded.                                | 5m  |
| `SimplyblockStorageClusterNotProvisioned` | warning  | The cluster did not come online.                                       | 1h  |
| `SimplyblockClusterBelowFloor`            | critical | The online nodes or devices are below an erasure-coding floor.         | 1m  |
| `SimplyblockClusterCapacityCritical`      | critical | The critical absolute capacity utilization of the cluster was reached. | 5m  |
| `SimplyblockClusterCapacityWarning`       | warning  | The warning absolute capacity utilization of the cluster was reached.  | 5m  |
| `SimplyblockStoragePoolInactive`          | warning  | A storage pool is inactive.                                            | 5m  |
| `SimplyblockStoragePoolNearlyFull`        | warning  | A capacity-limited pool has used 90% of its limit.                     | 15m |
| `SimplyblockStoragePoolFullyProvisioned`  | warning  | The volumes of a capacity-limited pool are promised its whole limit.   | 5m  |
| `SimplyblockStoragePoolNotReady`          | warning  | A storage pool did not become ready.                                   | 30m |
| `SimplyblockVolumeOffline`                | warning  | A logical volume changed to status offline.                            | 5m  |

The capacity thresholds are set on the `StorageCluster`, in `spec.warningThreshold` and `spec.criticalThreshold`, each
with a `capacity` and a `provisionedCapacity` value:

```yaml title="Example of the capacity thresholds of a StorageCluster"
spec:
  warningThreshold:
    capacity: 75
    provisionedCapacity: 150
  criticalThreshold:
    capacity: 90
    provisionedCapacity: 200
```

### Control Plane and CSI Driver

| Alert                                      | Severity | Fires when                                                          | For |
|--------------------------------------------|----------|---------------------------------------------------------------------|-----|
| `SimplyblockControlPlaneNotReady`          | critical | The readiness probe of the control plane fails.                     | 5m  |
| `SimplyblockControlPlaneComponentNotReady` | warning  | A control plane component has fewer ready replicas than desired.    | 10m |
| `SimplyblockCSIControllerDown`             | critical | No replica of the CSI controller serves.                            | 5m  |
| `SimplyblockCSINodePluginsNotReady`        | warning  | Fewer workers run a ready CSI node plugin than should.              | 15m |
| `SimplyblockAPIRequestLatencyHigh`         | warning  | Requests to the management API take more than 5 s on average.       | 10m |
| `SimplyblockAPIErrorRateHigh`              | warning  | More than 5% of the requests to the management API fail with a 5xx. | 10m |

Further alerts cover replication, backups, two-node arbitration, fencing, superclusters, the object store, pNFS, and
the reconciliation of the Simplyblock Operator. The Alertmanager shows only the alerts that are firing. Prometheus
lists every alert rule of the installation with its state: forward its port and open `http://localhost:9090/alerts`.

```bash title="Reach Prometheus"
kubectl -n simplyblock port-forward svc/simplyblock-prometheus 9090
```

### Alerts of the Control Plane

The control plane derives alerts of its own, which the [alerts endpoint](#querying-alerts-directly) returns. They
fire as the alert `SimplyblockControlPlaneAlert`, which carries the kind and the severity of the control plane's alert
in the labels `kind` and `severity`:

| Kind                                    | Severity | Fires when                                                                |
|-----------------------------------------|----------|---------------------------------------------------------------------------|
| `node_restart_hung`                     | critical | A storage node has been restarting for more than 3 minutes.               |
| `node_restart_refused`                  | critical | A storage node is offline, and its restart was refused for good.          |
| `node_unrecoverable_io_error`           | critical | A storage node reported an I/O error it could not recover.                |
| `node_unrecoverable_jc_error`           | critical | A storage node reported a journal error.                                  |
| `node_jc_compression_error`             | critical | A storage node reported a journal compression error.                      |
| `device_unavailable`                    | critical | A device of an online storage node was removed without a request.         |
| `device_shrunk`                         | critical | The block device of a storage device is smaller than the device.          |
| `cluster_provisioned_capacity_critical` | warning  | The critical provisioned capacity utilization of the cluster was reached. |

The other kinds of the alerts endpoint, such as `node_offline` and `cluster_degraded`, are states one of the alerts
above reports. They do not fire a second time as `SimplyblockControlPlaneAlert`.

`SimplyblockControlPlaneAlertsNotEvaluated` (warning) fires when the control plane cannot evaluate the alerts of a
cluster. `SimplyblockControlPlaneAlert` is then silent for that cluster, whatever its state.

## Receivers

Without a receiver, a firing alert is visible in the Alertmanager and is sent nowhere. Receivers are configured under
`controlplane.alerting.receivers` in the Helm values. Each receiver sets a `name`, exactly one channel, and optionally
`severities` (`critical` and `warning`, both when absent) and `sendResolved` (`true` when absent).

| Channel     | Values                                                                                     | Credential                |
|-------------|--------------------------------------------------------------------------------------------|---------------------------|
| `slack`     | `channel` (optional, overrides the channel of the webhook)                                 | `webhookURL`              |
| `msteams`   | none (takes a Teams Workflows webhook)                                                     | `webhookURL`              |
| `email`     | `to`, `from`, `smarthost` (`host:port`), `authUsername`, `requireTLS` (`true` when absent) | `authPassword` (optional) |
| `pagerduty` | none (an Events API v2 integration)                                                        | `routingKey`              |
| `webhook`   | none (receives the JSON payload of the Alertmanager)                                       | `url`                     |

A credential is either the value itself, which the chart writes into the Secret `simplyblock-alert-receiver-<name>`,
or the name and key of a Secret that already exists:

```yaml title="Example of Helm values with a Slack receiver for critical alerts and a Teams receiver"
controlplane:
  alerting:
    receivers:
    - name: oncall
      severities: [critical]
      slack:
        channel: "#storage-alerts"
        webhookURL: https://hooks.slack.com/services/<WEBHOOK_PATH>
    - name: teams
      msteams:
        webhookURL: {name: teams-webhook, key: url}
```

Every receiver gets every alert of its severities. To see the firing alerts and the configuration the Alertmanager
runs, forward its port and open `http://localhost:9093`:

```bash title="Reach the Alertmanager"
kubectl -n simplyblock port-forward svc/simplyblock-alertmanager 9093
```

### Other Channels

A channel the receivers do not offer, such as Opsgenie, is added with an `AlertmanagerConfig` in the namespace of the
control plane that carries the label `storage.simplyblock.io/alertmanager: simplyblock`. To replace the whole
configuration of the Alertmanager, name a Secret that holds it under the key `alertmanager.yaml` in
`controlplane.alerting.configSecret`.

### Muted Alerts

The Alertmanager mutes the symptoms of a cause that is already alerted on, for the same object. A failed device mutes
the degraded, slow, and SMART alerts of that device. A storage node that failed or is offline mutes its degraded and
network alerts and the degraded alerts of its devices. A suspended or read-only cluster mutes its degraded alert. A
control plane that is not ready mutes the alerts on the management API and on the reconciliation of the operator.

## Upgrading From Grafana Alerts

Earlier versions provisioned alert rules into the Grafana of the observability stack and delivered them through the
channels under `controlplane.observability.grafana.notifications`. The chart no longer provisions alert rules into
Grafana. Each of the earlier rules has an alert above:

| Earlier Grafana rule                                                            | Alert                                                                        |
|---------------------------------------------------------------------------------|------------------------------------------------------------------------------|
| `Device_status_online_to_unavailable`, `Device_status_online_to_read_only`      | `SimplyblockStorageDeviceDegraded`                                           |
| `Cluster_status_online_to_degraded`                                             | `SimplyblockStorageClusterDegraded`                                          |
| `Cluster_status_online_to_suspended`                                            | `SimplyblockStorageClusterSuspended`                                         |
| `StorageNode_status_online_to_unreachable`, `StorageNode_status_online_to_down` | `SimplyblockStorageNodeFailed`                                               |
| `StorageNode_health_check_false`                                                | `SimplyblockStorageNodeHealthCheckFailed`                                    |
| `Cluster_absolute_capacity_reached`                                             | `SimplyblockClusterCapacityCritical`                                         |
| `Cluster_provisioned_capacity_reached`                                          | `SimplyblockControlPlaneAlert`, kind `cluster_provisioned_capacity_critical` |
| `Lvol_status_online_to_offline`                                                 | `SimplyblockVolumeOffline`                                                   |
| `Root Filesystem Low Space Alert`                                               | none (it is not specific to simplyblock)                                     |

The channels under `controlplane.observability.grafana.notifications` remain, for alert rules created in Grafana that
carry the label `app=simplyblock`. They deliver none of the alerts above.

!!! warning
    An installation that was notified through a Grafana channel has to move that channel to
    `controlplane.alerting.receivers` before the upgrade. The chart refuses to render with a Grafana channel enabled
    while `controlplane.alerting` has neither `receivers` nor a `configSecret`, so that an upgrade cannot leave the
    alerts delivered to nobody. Opsgenie has no receiver and is delivered to with an `AlertmanagerConfig`.

## Querying Alerts Directly

The control plane also exposes the currently active conditions as a REST resource, which answers what is wrong right
now without going through Prometheus:

```plain title="Alerts endpoint"
GET /api/v2/clusters/<CLUSTER_UUID>/alerts/
```

It suppresses the states an operator caused on purpose, such as a node that was shut down or a device that was
removed, and it drops each alert as soon as the condition ends. The cluster UUID is held in
`StorageCluster.status.uuid`. See [Alerts Endpoint](../../../reference/api/alerts.md) for the full list of alert kinds,
the query parameters, and how to forward the alerts to a Slack webhook.

## Device Health Alerts

The Simplyblock Operator checks every storage device for slow performance against the rest of the cluster and for
SMART health, and reports the results to the control plane. The alerts endpoint raises them as `device_slow` and
`device_unhealthy`, with the same raising and resolving as every other alert. The same results are exported as
Prometheus metrics of the operator, and the installation alerts on them as `SimplyblockStorageDeviceSlow`,
`SimplyblockStorageDeviceSMARTFailing`, and `SimplyblockStorageDeviceSMARTWarning`.
See [Device Health](device-health.md) for the checks, the metrics, and example alert rules.
