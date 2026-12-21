---
title: "Unreleased"
description: "Staging area for release note entries of changes that are merged but not released yet. The page is excluded from the build."
weight: 1000000
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

This page collects the release note entries of changes that are merged but not released yet. It is excluded from the
build through `exclude_docs` in `mkdocs.yml`. An entry is added here by the pull request of the documentation change
that belongs to the source change, written as it is meant to appear on the release notes page. When a release notes
page is written, the entries of this page are moved onto it and removed from here.

## Simplyblock

### New Features

- No entries yet.

### Fixes

- No entries yet.

## Kubernetes

### New Features

- No entries yet.

### Fixes

- No entries yet.

## Important Changes

- A volume in a storage pool with DH-HMAC-CHAP enabled admits no host until a host is added to it. Before, such a
  volume without hosts accepted a connection from every host, without authentication. A volume of that kind created
  by an earlier release keeps accepting every host after the upgrade, until its subsystem is recreated on a storage
  node, for example, by a restart of that node. Its paths are therefore closed one storage node at a time. Every host
  that connects to such a volume has to be added to it before the upgrade, or it loses its paths as the storage
  nodes restart.
