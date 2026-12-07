<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

## Transport Security

The `tls` block is copied into the `tls` blocks of `ControlPlane/simplyblock` and `SimplyblockDriver/simplyblock`. TLS
requires cert-manager, the only certificate issuer this chart supports. `tls.min_version` is copied into the
`ControlPlane` only, because it applies to the management API alone. See
[Securing the Control Plane](../../kubernetes/installation/security.md).
