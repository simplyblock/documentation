---
title: "Deployment Architectures"
description: "Supported simplyblock architectures with and without disaster recovery: single or multiple storage clusters, two sites with a control plane per site, a DR hub, and a central hub."
source: "https://docs.simplyblock.io/latest/deployment-preparation/deployment-architectures/"
---

# Deployment Architectures

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

A simplyblock deployment architecture defines how many Kubernetes clusters and storage clusters are involved, where
the control plane and the Simplyblock Operator run, and whether a hub cluster coordinates disaster recovery (DR)
between sites. This page describes the supported architectures, from a single cluster without DR to a central hub
that manages DR and storage for several clusters, and ends with a decision table. The placement of storage nodes
within a cluster (hyper-converged, disaggregated, or hybrid) is independent of the architecture and is described in
[Deployment Topologies](../architecture/deployment-topologies/index.md).

## Overview

| Architecture                                         | Kubernetes clusters      | Storage clusters              | Hub cluster         | DR                    |
|------------------------------------------------------|--------------------------|-------------------------------|---------------------|-----------------------|
| Single Kubernetes cluster, single storage cluster    | 1                        | 1                             | No                  | No                    |
| Single Kubernetes cluster, multiple storage clusters | 1                        | 2 or more                     | No                  | No                    |
| Two sites with a control plane per site              | 2                        | 1 per site                    | No                  | Storage-level `async` |
| DR hub with local storage: async                     | 1 hub + 2 or more sites  | 1 per site                    | Yes, DR only        | `async`               |
| DR hub with local storage: backup                    | 1 hub + 1 or more sites  | 1 per site                    | Yes, DR only        | `snapshot-s3`         |
| Central hub for DR and storage                       | 1 hub + managed clusters | 1 or more per managed cluster | Yes, DR and storage | All                   |

## Single Kubernetes Cluster, Single Storage Cluster

All components run in one Kubernetes cluster: the Simplyblock Operator, the control plane (management pods and
FoundationDB), the CSI driver, and the storage nodes of one storage cluster. The storage cluster provides a storage
pool that is exposed through one or more storage classes.

![Single Kubernetes cluster with a single storage cluster](../assets/images/architecture/deploy-single-k8s-single-storage.svg)

The architecture has the following properties.

- **When to use:** A single site or availability zone, where one storage cluster covers the capacity and
  performance needs. This is the most common starting point.
- **Components:** Operator, control plane, CSI driver, and storage nodes in the same Kubernetes cluster. Storage
  nodes run hyper-converged, disaggregated on dedicated workers, or both.
- **Failure behavior:** Node, device, and network path failures are handled within the cluster by erasure coding
  and NVMe-oF multipathing. With [failure domains](../architecture/concepts/failure-domains.md), the loss of a whole
  rack or zone can be tolerated. The loss of the entire cluster or site is not covered.
- **Replication types:** No cross-site replication. Volume backups to S3 with the simplyblock
  [Backup and Recovery](../kubernetes/operations/data-protection/backup-recovery.md) resources protect against the
  loss of the cluster, with a restore into a new cluster.

## Single Kubernetes Cluster, Multiple Storage Clusters

One Kubernetes cluster runs one control plane and one operator, which manage several independent storage clusters.
Each storage cluster has its own storage nodes, its own pools, and its own storage classes.

![Single Kubernetes cluster with multiple storage clusters](../assets/images/architecture/deploy-single-k8s-multi-storage.svg)

The architecture has the following properties.

- **When to use:** Workloads that need separate failure or performance isolation, different hardware classes (for
  example, a high-performance and a capacity tier), different erasure coding schemes, or separation between tenants
  within one Kubernetes cluster.
- **Components:** One operator, one control plane, and the CSI driver in the Kubernetes cluster. The storage nodes of
  each storage cluster run on their own set of workers.
- **Failure behavior:** A failure in one storage cluster affects only the volumes of that cluster. The control plane
  is shared, so its availability matters for all storage clusters.
- **Replication types:** Storage-level [asynchronous replication](../kubernetes/operations/data-protection/asynchronous-replication.md)
  between the storage clusters and backups to S3. Since both storage clusters live in the same Kubernetes cluster,
  this protects against the loss of a storage cluster but not against the loss of the Kubernetes cluster or the
  site.

## Two Sites With a Control Plane per Site

Two Kubernetes clusters at two sites each run the full local stack: the Simplyblock Operator, the control plane, the
CSI driver, and the storage nodes of one storage cluster. The storage cluster of one site replicates its volumes to
the storage cluster of the other site with simplyblock asynchronous replication, across the two control planes. Each
site also runs a DR hub inside its own cluster: one hub is active and orchestrates the recovery of the applications,
and the other is passive. No third cluster is involved.

![Two sites with a control plane per site and asynchronous replication between them](../assets/images/architecture/deploy-two-sites.svg)

The architecture has the following properties.

- **When to use:** Two sites that protect each other's applications, without a third site.
- **Components:** Two Kubernetes clusters, each with the operator, the control plane, the CSI driver, one storage
  cluster, and a DR hub. A `ReplicationPair` on the source site names the control plane of the target site as its
  peer, and the source control plane reaches the target cluster through the peer API of that control plane. The
  active hub writes its state bundles to a store on each site.
- **Failure behavior:** The loss of a site takes down only the control plane and the hub of that site. The other site
  keeps serving its own volumes, and its control plane keeps its quorum. When the lost site held the active hub, the
  hub of the surviving site is activated by order from the newest bundle in its own store. The active hub fails the
  applications of the lost site over, and their consistency groups are failed over on the control plane of the
  surviving site from the replicated copies it holds. The data written after the last replicated snapshot is lost.
  When the lost site returns, it is joined to the active hub, its groups are fenced before it replicates again, and
  its own hub stays passive.
- **Replication types:** Storage-level asynchronous replication, declared per volume or per storage class. Backups to
  S3 with the simplyblock [Backup and Recovery](../kubernetes/operations/data-protection/backup-recovery.md)
  resources can be added.

The two sites are the sites of an `async` protection plan, see
[DR Hub with Local Storage](#dr-hub-with-local-storage). The hubs are installed and operated as described in
[Hub per Site](../disaster-recovery/operations/hub-per-site.md). The replication across the control planes is described in
[Replicating to a Cluster on Another Control Plane](../kubernetes/operations/data-protection/asynchronous-replication.md#replicating-to-a-cluster-on-another-control-plane),
and the placement of the control planes in
[Control Plane and Operator](../architecture/deployment-topologies/control-plane-and-operator.md#control-plane-per-site).

## DR Hub with Local Storage

For disaster recovery across sites, a separate hub cluster runs simplyblock Disaster Recovery: the Open Cluster
Management (OCM) hub, the Ramen hub operator, and dr-hub. Every site is its own Kubernetes cluster. The simplyblock
storage clusters, their operators, and their control planes run locally at the sites, not on the hub. The hub holds the DR configuration (protection plans, DR paths, and protected
applications) and drives failover, relocation, and tests. It never serves storage and never holds a kubeconfig of a
site.

Components common to both variants:

- **Hub cluster:** OCM hub, Ramen hub operator, dr-hub, and optionally the DR console.
- **Site clusters:** OCM klusterlet, dr-agent, Ramen DR cluster operator, Velero, simplyblock storage (including the
  CSI driver, the snapshot controller, and csi-addons), and the applications. dr-hub delivers the DR software stack
  to every site after it joins.
- **S3:** A DR metadata bucket for volume metadata and Velero captures, shared by the sites or one per site, and an
  archive bucket for reports and hub state bundles.

If the hub fails, protected applications keep running and replicating, but no DR action can be started until the hub
is available again or has been rebuilt. See [Hub Recovery](../disaster-recovery/operations/hub-recovery.md). The
requirements for the hub and the sites are listed in [Disaster Recovery Requirements](../disaster-recovery/install/requirements.md).

### Async: Separate Site Clusters with Asynchronous Replication

Every site runs its own Kubernetes cluster with its own storage cluster. The volumes of protected applications are
replicated from the source site to the target site at a fixed scheduling interval, and the Kubernetes objects are
captured by Velero into the site's S3 bucket.

![Regional DR with asynchronous replication between separate site clusters](../assets/images/architecture/deploy-dr-async.svg)

The architecture has the following properties.

- **When to use:** Sites in different regions, where a recovery point of minutes is acceptable.
- **Components:** Hub cluster and two or more site clusters, each with the Simplyblock Operator, the CSI driver, its
  own storage cluster, and the DR site stack.
- **Failure behavior:** On the loss of a site, the applications are failed over to their target site. Data written
  after the last completed replication cycle is lost, which is roughly up to one scheduling interval. Planned moves
  (relocations) and failbacks lose no data. A third site can be added as a one-way fallback target.
- **Replication types:** `async`, optionally combined with `snapshot-s3`.

!!! note
    The storage-level replication between the storage clusters is provided by simplyblock
    [asynchronous replication](../kubernetes/operations/data-protection/asynchronous-replication.md). Its
    prerequisites, such as the network connectivity between the storage clusters and between their control planes,
    apply to this architecture as well. Each site's control plane manages the storage cluster of its own site, and
    the replication pair toward the other site names that site's control plane as its peer, see
    [Two Sites With a Control Plane per Site](#two-sites-with-a-control-plane-per-site).

### Backup: Backup and Restore via S3

Application objects and volume records are backed up to S3 on a cron schedule. This protects against the case where
the hub and all sites are lost, for example, after a ransomware attack, and only the object storage remains.

![Backup and restore through S3](../assets/images/architecture/deploy-dr-backup.svg)

The architecture has the following properties.

- **When to use:** As a last line of defense in addition to `async` replication, or as the only protection
  where a recovery point of one backup interval and a longer restore time are acceptable.
- **Components:** Hub cluster, one or more site clusters, and S3 buckets per site. The buckets should use versioning
  and object lock.
- **Failure behavior:** After the loss of everything, the hub is restored from its state bundle, the rebuilt sites
  rejoin, and each application is restored onto its rebuilt source site. Data written after the last complete backup
  is lost.
- **Replication types:** `snapshot-s3`. Volume-level backups of simplyblock itself are described in
  [Backup and Recovery](../kubernetes/operations/data-protection/backup-recovery.md).

## Central Hub for DR and Storage

One hub cluster runs both the DR components and the centralized simplyblock control plane. The managed clusters run
the OCM klusterlet, dr-agent, and the Ramen DR cluster operator for DR, and the Simplyblock Operator in the `managed`
profile, the CSI driver, and the storage nodes for storage. Storage and DR are then managed in one place.

![Central hub for DR and simplyblock storage management](../assets/images/architecture/deploy-central-hub.svg)

The architecture has the following properties.

- **When to use:** Many small clusters, for example, edge locations, that should be managed centrally and keep a
  minimal footprint.
- **Components:** Hub cluster with OCM hub, Ramen hub operator, dr-hub, DR console, and the simplyblock control
  plane with its operator. Managed clusters with the DR site stack, the Simplyblock Operator in the `managed`
  profile, the CSI driver, and the storage nodes.
- **Failure behavior:** Volumes keep serving I/O while the hub is unavailable, but neither storage management nor DR
  actions are possible, so the hub has to be highly available and its state recoverable.
- **Replication types:** `async` and `snapshot-s3`, depending on the protection plans.

The management model is described in
[Control Plane and Operator](../architecture/deployment-topologies/control-plane-and-operator.md), and the
installation in [Connecting to an External Control Plane](../kubernetes/installation/install-csi.md).

## Shared File Storage (pNFS)

[Distributed file storage](../architecture/concepts/distributed-file-storage.md) (`ReadWriteMany` volumes through
pNFS) is not a separate architecture. It is added to any of the architectures above that run simplyblock on
Kubernetes, and it is not available on a legacy Docker-based deployment.

It adds one component: a metadata server per storage cluster. The metadata server runs as a StatefulSet in the
operator's namespace: an active pod and, by default, one standby, each on its own worker node with a usable
`/dev/kvm`. The CSI node plugin labels such nodes with `storage.simplyblock.io/kvm-capable=true`. The metadata server is created when the first pNFS volume of a storage
cluster is provisioned, after pNFS has been enabled on the `SimplyblockDriver` resource
([Enabling pNFS](../kubernetes/usage/pnfs.md#enabling-pnfs)).

How it fits each architecture:

- **Single Kubernetes cluster, single storage cluster:** One metadata server serves every pNFS volume. Client nodes
  (every node running a pod that uses a pNFS volume) attach the volumes over NVMe/TCP like block volumes and mount
  the exports from the metadata server.
- **Single Kubernetes cluster, multiple storage clusters:** One metadata server per storage cluster that has pNFS
  volumes. Each serves only the volumes of its own cluster, so tenants or tiers stay separated for shared volumes too.
- **Hyper-converged, disaggregated, or hybrid topologies:** The metadata server and the clients are ordinary worker
  pods and nodes. In a disaggregated topology, the client nodes and the metadata server node need NVMe/TCP access to
  the storage nodes, as for block volumes.
- **DR hub architectures:** pNFS volumes run at each site like any other volume. Protecting pNFS volumes with the DR
  stack (protection plans, failover, and relocation) is not available yet.

Placement considerations:

- At least one KVM-capable worker node per metadata server pod is needed, that is, one plus the number of standbys.
  One more is recommended, so that a replacement pod can start while a node is down. When the active pod is deleted
  or its node is lost, a standby takes over. During the takeover, metadata operations on its volumes stall, and
  clients resume without remounting.
- The metadata server pods must be allowed to run privileged in the operator's namespace (it uses `/dev/kvm` and
  `/dev/net/tun`), but it uses neither the host network nor the host PID namespace.
- Network access to the metadata server pods (NFS over TCP port 2049, through one Service ClusterIP per metadata
  server) and to the storage cluster's NVMe/TCP targets should be limited to the cluster's nodes.

The node requirements are listed in
[Hardware Requirements](hardware-requirements.md#virtualization-support-for-pnfs) and
[Software Requirements](software-requirements.md#pnfs).

## Decision Table

| Requirement                                                                              | Recommended architecture                                               |
|------------------------------------------------------------------------------------------|------------------------------------------------------------------------|
| One site, one storage tier                                                               | Single Kubernetes cluster, single storage cluster                      |
| One site, several isolated storage tiers or tenants                                      | Single Kubernetes cluster, multiple storage clusters                   |
| Protection against loss of the cluster, recovery point of one backup interval acceptable | Single cluster plus simplyblock backups to S3                          |
| Two sites that protect each other's applications, no third site                          | Two sites with a control plane per site, a DR hub on each              |
| Sites in different regions, recovery point of minutes                                    | DR hub with async (separate site clusters, `async`)                    |
| Recovery from loss of all clusters or ransomware                                         | Add `snapshot-s3` backups to an async plan                             |
| Many small or edge clusters, central management                                          | Central hub for DR and storage                                         |
| Strict isolation between clusters, independent upgrades                                  | Local control plane and operator per cluster, with or without a DR hub |
| Files shared by pods on many nodes (`ReadWriteMany`)                                     | Any architecture above, plus [pNFS](#shared-file-storage-pnfs)         |
