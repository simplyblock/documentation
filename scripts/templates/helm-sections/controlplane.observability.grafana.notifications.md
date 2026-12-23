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
