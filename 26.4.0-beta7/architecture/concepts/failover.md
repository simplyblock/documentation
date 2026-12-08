---
title: "Failover"
description: "Planned relocation with a final sync and no data loss versus unplanned failover with an RPO, readiness gating, overrides, fencing, and failback."
source: "https://docs.simplyblock.io/latest/architecture/concepts/failover/"
---

# Failover

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

A failover moves a protected application from its current site to the target site of a DR path. Simplyblock
Disaster Recovery (DR) distinguishes a planned move, called a relocation, from an unplanned move, called a failover.
Both are requested explicitly as a `RecoveryAction` on the DR hub, for a single application or for an ordered recovery
plan of several applications. Simplyblock DR never starts a failover on its own, since cluster state alone does not
distinguish a lost site from a transient outage.

## Planned and Unplanned

| Aspect                | Planned (`Relocate`)                                | Unplanned (`Failover`)            |
|-----------------------|-----------------------------------------------------|-----------------------------------|
| Typical cause         | Maintenance, datacenter move, failback              | Loss or outage of the source site |
| Source site           | Reachable and healthy                               | Down or unreliable                |
| Final synchronization | Yes, after the application stopped on the source    | No                                |
| Data loss             | None                                                | Up to the recovery point (RPO)    |
| preSource hooks       | Must succeed, otherwise nothing moves               | Best effort, capped at 2 minutes  |
| Rollback on timeout   | Rolls back to the source site, up to the final sync | No rollback                       |

For a relocation, the application is stopped on the source, the remaining changes are synchronized, and the volumes
are demoted on the source and promoted on the target. A failover promotes the last replicated state on the target
without a final synchronization. The achieved recovery point is the time between the last completed group
synchronization and the start of the failover, and it is recorded in the action report.

## Action Flow

A recovery action passes through a fixed sequence of phases, and it resumes after a restart of the DR hub:

1. **PreFlight:** Checks that the path allows the action, that the application is at the path's source, that no
   other action runs for it, and that its readiness permits the action.
2. **PreSource:** Runs the external preSource hooks on the source site.
3. **RamenHandoff:** Demotes and promotes the volumes and restores the Kubernetes objects in the tier order.
4. **TargetStarting:** Waits until the application is placed and available on the target site.
5. **Workflow:** Waits until all health probes pass. The recovery time (RTO) is measured up to this point.
6. **PostTargetReady:** Runs the external postTargetReady hooks, for example, to switch DNS.
7. **Confirming:** Writes the action report (JSON and PDF) to the S3 archive.

After the move, the DR hub removes the remaining workload objects of the application from the old site, so that it
does not run twice.

## Readiness Gate and Override

Before an action runs, the readiness of the application for the chosen path is checked. `Ready` and `Degraded`
applications move. A `NotReady` or `Unknown` application is refused, which is the normal case for an unplanned
failover while the source site is down. A DR administrator can override the gate by giving a written reason in the
action. The override requires a dedicated permission, and the reason is recorded in the action report. An action that
a path does not declare can never be overridden.

## Fencing

With asynchronous replication, the storage fences the source copy of every volume it fails over, on a best-effort
basis. When the source storage node is reachable, the listeners of the volume are suspended and its namespace is
removed. A source site that recovers later therefore cannot serve stale data for that volume. The site as a whole is
not fenced, so its other workloads keep running.

With a control plane per site, a lost site is failed over without its control plane, which keeps no record of the
failover. When the site returns, the DR hub orders the fence of every consistency group that was failed over away
from it, as a `VolumeGroupReplicationOps` with `action: Fence` on that site: the members are fenced and their
replication is stopped, and no final snapshot of their stale data is taken. See
[Failover With a Control Plane per Site](../../kubernetes/operations/data-protection/asynchronous-replication.md#failover-with-a-control-plane-per-site).

## Failback

Failback returns an application to its original site. It is always a relocation along the reverse DR path, so it
includes a final synchronization and loses no data. After an unplanned failover, the original site must first be
recovered and replication back to it must have resumed (the reverse path reports the peer as ready) before the
failback can run. Only the changes that accumulated while the target site served the application are replicated
back.

If the original site is lost entirely, there is no failback in this sense. A rebuilt or a new cluster is added as a
site, and the application is protected toward it anew, which starts with a full initial synchronization of its
volumes. The application can then be relocated to that site.

## Further Reading

- [Relocation](relocation.md)
- [Planned Failover](../../disaster-recovery/operations/planned-failover.md)
- [Unplanned Failover](../../disaster-recovery/operations/unplanned-failover.md)
- [Relocate and Restart](../../disaster-recovery/operations/relocate-restart.md)
- [Recovery Plans](../../disaster-recovery/operations/recovery-plans.md)
- [Asynchronous Replication (storage level)](../../kubernetes/operations/data-protection/asynchronous-replication.md)
