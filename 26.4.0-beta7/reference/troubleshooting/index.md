---
title: "Troubleshooting"
description: "Troubleshooting: Simplyblock is designed as a system for minimal manual intervention."
source: "https://docs.simplyblock.io/latest/reference/troubleshooting/"
---

# Troubleshooting

<!--
  SPDX-FileCopyrightText: 2025-2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Simplyblock is designed as a system for minimal manual intervention. However, once in a while, there may be issues that
require some special treatment.

This section provides practical solutions for common issues encountered when deploying or operating simplyblock.
Whether the problem is a deployment hiccup, a performance anomaly, a connectivity problem, or a configuration error,
the step-by-step guidance below helps to diagnose and resolve it quickly. Use this guide to keep a simplyblock
environment running smoothly and with confidence.

## Collecting a Log Bundle

For a support case, the logs of a time window are collected into one archive with the script
`/app/scripts/collect_logs.py`. On Kubernetes, it runs inside the `simplyblock-control` container of the
admin-control pod, which provides `sbctl` and a service account that may read pod logs. The bundle contains:

- **Control plane:** the current and previous container logs of `simplyblock-tasks`, `simplyblock-webappapi`,
  `simplyblock-monitoring`, and `simplyblock-admin-control`.
- **Storage plane:** the logs of the `snode-spdk-pod-*` pods, the storage node DaemonSet, and the CSI driver pods,
  and the kernel log of each CSI node.
- **Cluster state:** `sbctl` snapshots of the cluster, including its full task list.

The logs are read from the Kubernetes API, so the bundle is complete without the optional observability stack. Where
Graylog runs, its copy of the logs is added as well.

The script takes the start of the window in UTC and its length in minutes. It collects from the namespace the pod
runs in, unless `--namespace` names another one:

```bash title="Collecting the logs of a 60-minute window"
NS=simplyblock
POD=$(kubectl -n $NS get pods -o name | grep admin-control | head -1)
kubectl -n $NS exec $POD -c simplyblock-control -- \
  python3 /app/scripts/collect_logs.py "2026-11-17T17:30:00" 60 \
    --mode kubernetes --output-dir /tmp/sb-logs
```

Without the observability stack, the requests to Graylog fail with a warning, and the collection continues. With
the observability stack, Graylog accepts the password `MONITORING_SECRET` from the Secret
`simplyblock-grafana-secrets`, not the cluster secret the script uses by default. Without `--monitoring-secret`,
every Graylog request is refused:

```bash title="Collecting the logs with the observability stack"
MON=$(kubectl -n $NS get secret simplyblock-grafana-secrets \
  -o jsonpath='{.data.MONITORING_SECRET}' | base64 -d)
kubectl -n $NS exec $POD -c simplyblock-control -- \
  python3 /app/scripts/collect_logs.py "2026-11-17T17:30:00" 60 \
    --mode kubernetes --output-dir /tmp/sb-logs --monitoring-secret "$MON"
```

The archive is written to the output directory inside the pod and copied out from there:

```bash title="Copying the log bundle out of the pod"
F=$(kubectl -n $NS exec $POD -c simplyblock-control -- sh -c 'ls /tmp/sb-logs/*.tar.gz' | tail -1)
kubectl -n $NS cp -c simplyblock-control ${POD#pod/}:$F ./$(basename $F)
```

| Option                | Description                                                                           |
|-----------------------|---------------------------------------------------------------------------------------|
| `--mode kubernetes`   | Required on Kubernetes. The default, `docker`, uses Docker Swarm service names.       |
| `--output-dir`        | Directory the archive is written to. Defaults to the current directory.               |
| `--namespace`         | Namespace the pods are collected from. Defaults to the namespace of the script's pod. |
| `--cluster-id`        | Storage cluster to collect. Defaults to the first cluster `sbctl` lists.              |
| `--monitoring-secret` | Graylog password, used instead of the cluster secret.                                 |
