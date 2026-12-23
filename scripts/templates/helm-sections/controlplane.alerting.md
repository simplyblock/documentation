<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Alert Receivers

The `controlplane.alerting` block says where the Alertmanager of a local control plane delivers the alerts of the
installation. Without a receiver, a firing alert is visible in the Alertmanager and is sent nowhere. See
[Alerting](../../kubernetes/operations/monitoring/alerts.md) for the alerts and an example.
