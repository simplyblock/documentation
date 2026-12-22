---
title: "Air Gap Installation"
description: "Air Gap Installation: Simplyblock can be installed in an air-gapped environment."
weight: 30300
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Simplyblock can be installed in an air-gapped Kubernetes environment. The recommended entry point is the
`simplyblock-io/helm-deployer` image, which includes the required deployment tooling.

This deployer image, together with all other required simplyblock images, is available from the
[simplyblock-io organization on Quay](https://quay.io/organization/simplyblock-io){:target="_blank" rel="noopener"}.

This repository contains all required images. Synchronizing this repository with the local container repository
retrieves all required images by simplyblock to install control planes, storage planes, and the CSI driver.

How the container repository is synchronized with the local container repository depends on the solution used and is
outside the scope of this documentation. The documentation of the local container repository provides more
information.

The general installation instructions are similar to non-air-gapped installations, with the need to update the
container download locations to point to the local container repository.

cert-manager must be installed before the operator, unless TLS is disabled. See
[Install Simplyblock Operator](k8s-control-plane.md#prerequisites).

## Images Deployed by the Operator

Besides the operator, the control plane (sbcli), and the storage plane (Ultra), whose tags follow the installed
release, the operator deploys the following images. All of them are synchronized to the local container repository:

```plain title="Images deployed by the operator"
quay.io/simplyblock-io/fdb-kubernetes-operator:v2.13.0
quay.io/simplyblock-io/fdb-kubernetes-monitor:7.3.63
quay.io/simplyblock-io/foundationdb-exporter:3.1.0
quay.io/simplyblock-io/prometheus:v2.51.0
quay.io/simplyblock-io/prometheus-operator:v0.95.2
quay.io/simplyblock-io/prometheus-config-reloader:v0.95.2
quay.io/simplyblock-io/snapshot-controller:v8.2.0
quay.io/simplyblock-io/cert-manager-controller:v1.16.2
quay.io/simplyblock-io/cert-manager-cainjector:v1.16.2
quay.io/simplyblock-io/cert-manager-webhook:v1.16.2
quay.io/simplyblock-io/cert-manager-acmesolver:v1.16.2
quay.io/simplyblock-io/busybox:1.37.0
quay.io/simplyblock-io/simplyblock-rebalancer:v26.4.0-beta7
quay.io/simplyblock-io/spdkcsi:v26.4.0-beta7
quay.io/simplyblock-io/spdkcsi:pnfs-mds-v26.4.0-beta7
quay.io/simplyblock-io/numa-resource-plugin:v1.0.0
quay.io/simplyblock-io/csi-provisioner:v5.1.0
quay.io/simplyblock-io/csi-attacher:v4.7.0
quay.io/simplyblock-io/csi-snapshotter:v8.2.0
quay.io/simplyblock-io/csi-snapshotter:v8.4.0
quay.io/simplyblock-io/csi-snapshotter:v8.7.0
quay.io/simplyblock-io/csi-external-health-monitor-controller:v0.14.0
quay.io/simplyblock-io/csi-node-driver-registrar:v2.12.0
quay.io/simplyblock-io/csi-resizer:v1.14.0
quay.io/simplyblock-io/csi-snapshot-metadata:v1.2.0
quay.io/simplyblock-io/csi-addons-k8s-sidecar:v0.15.0
quay.io/simplyblock-io/csi-addons-k8s-controller:v0.15.0
quay.io/simplyblock-io/kubectl:1.34.1
quay.io/simplyblock-io/alpine:3.20
quay.io/simplyblock-io/alpine-tools:3.21.3
quay.io/simplyblock-io/ubuntu:22.04
quay.io/simplyblock-io/talosctl:v1.14.3
```

On Amazon EKS, the operator also installs the AWS EBS CSI driver when the cluster has none. Its images are mirrored
from Amazon ECR Public:

```plain title="Images of the AWS EBS CSI driver add-on (Amazon EKS only)"
public.ecr.aws/ebs-csi-driver/aws-ebs-csi-driver:v1.67.1
public.ecr.aws/csi-components/csi-attacher:v4.13.0-eksbuild.2
public.ecr.aws/csi-components/csi-node-driver-registrar:v2.18.0-eksbuild.2
public.ecr.aws/csi-components/csi-provisioner:v6.4.0-eksbuild.2
public.ecr.aws/csi-components/csi-resizer:v2.3.0-eksbuild.2
public.ecr.aws/csi-components/livenessprobe:v2.20.0-eksbuild.2
```

Upgrades run by the Helm chart (`upgrade.enabled=true`) additionally pull the upgrade tool, tagged with the chart
version:

```plain title="Image of the release upgrade jobs"
quay.io/simplyblock-io/simplyblock-upgrade:26.4.0-beta7
```

The `kubectl`, `alpine`, `alpine-tools`, and
`ubuntu` images run the jobs that prepare a worker for a storage node.
The `talosctl` image is needed only on Talos.

Prometheus stores the control plane's metrics, such as capacity and I/O statistics, and is always installed, even when
`enableMonitoring` is `false`. One `csi-snapshotter` is used, chosen by the group snapshot API the cluster serves. The
snapshot metadata sidecar is needed only with `enableSnapshotMetadata`. The CSI-Addons sidecar is needed only with
`enableCSIAddons`, and the CSI-Addons controller only when the Helm chart installs
it with `csiaddons.create`.

The add-on images (the snapshot controller, cert-manager, and the prometheus-operator with its config reloader) are
needed only for the add-ons the operator installs. The
[node-local storage driver](control-plane-storage.md#node-local-storage-driver) of the control plane runs from the
`spdkcsi` image with the `csi-provisioner` and `csi-node-driver-registrar` sidecars, and needs no further image. An
installation that was upgraded from an earlier release and still uses the local-path-provisioner installed by the
operator additionally needs `quay.io/simplyblock-io/local-path-provisioner:v0.0.30`. For OpenShift, the ImageSetConfiguration
for `oc-mirror` is described in [Air-Gapped Installation](openshift.md#air-gapped-installation).

## Local Container Repository

For an air-gapped installation, an air-gapped container repository installation is recommended. Tools such as
[JFrog Artifactory](https://jfrog.com/artifactory/){:target="_blank" rel="noopener"} or
[Sonatype Nexus](https://www.sonatype.com/products/sonatype-nexus-repository){:target="_blank" rel="noopener"} help with the setup and management of
container images in air-gapped environments.
