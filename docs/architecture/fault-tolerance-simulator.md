---
title: "Fault Tolerance Simulator"
description: "Interactive simulator of simplyblock fault tolerance across racks, placement groups, failure domains, and erasure coding schemes."
weight: 20210
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

The simulator lays out racks of servers as the [placement groups](concepts/placement-groups.md) of a
[supercluster](deployment-topologies/superclusters.md), splits each placement group into
[failure domains](concepts/failure-domains.md), and assesses every placement group against its
[erasure coding scheme](concepts/erasure-coding.md) and its maximum fault tolerance. A server is failed or repaired by
selecting it. The button of a rack fails the whole rack, and the domain buttons of a placement group fail one failure
domain. The verdict above the racks rolls the placement groups up into the supercluster.

<div class="sb-ftsim">The simulator requires JavaScript.</div>

## Layouts

Two layouts are available. With **Racks hold placement groups**, every rack holds one or more whole placement groups,
and the servers of a placement group are split evenly into the configured number of failure domains. The failure
domains then protect against failures inside a rack, while the loss of a rack takes its placement groups down entirely.

With **Racks are failure domains**, every rack is one failure domain, and its servers are dealt across all placement
groups, as a discovery run deals the zones of a region. Failure domains and placement groups form the grid described
in [Placement Groups and Failure Domains](concepts/placement-groups.md#placement-groups-and-failure-domains): the loss
of a rack removes some servers from every placement group and all servers from none of them.

## Rules Applied

Every placement group is a storage cluster of its own and is assessed independently. No data is striped across
placement groups, so a suspended placement group makes only the volumes placed in it unavailable. The supercluster
reports the lowest maximum fault tolerance among its placement groups.

A placement group with more than one failure domain is assessed in failure domains, otherwise in servers. Failure
domains apply only to a layout a cluster can activate with: at least `data chunks + 1` domains, and at least two, whose
host counts differ by no more than one. Activation itself requires equal domains, and a cluster grown by expansion
stays within one host per domain. A placement group outside these rules is assessed in servers, and its card names the
rule. A placement group below the activation minimum of its scheme (`data chunks + 1` storage nodes, and at least three
outside the edge topologies) or above 32 storage nodes is flagged as well.

Each failure domain, or each server without failure domains, holds at most
`⌈(data chunks + parity chunks) / units⌉` chunks of a stripe. A lost unit spends that many of the parity chunks, and a
failure domain spends one per server down, up to that cap, so further servers in a domain that has spent its share
cost nothing extra. A placement group stays available while the spent chunks stay within the parity chunks of its
scheme and no more units are lost than its maximum fault tolerance. A maximum fault tolerance of two requires a scheme
with two parity chunks. Beyond that, the cluster is suspended.

The fault-tolerance tier of every placement group follows
[Fault-Tolerance Tiers](high-availability-fault-tolerance.md#fault-tolerance-tiers): full while rebalancing with at least
`data chunks + 2 × parity chunks` units, full once rebalanced with at least `data chunks + parity chunks`, and partial
below that.

The simulator models data availability only. Journal copies, failover path placement, device failures, and the
rebalancing after an outage are not simulated.
