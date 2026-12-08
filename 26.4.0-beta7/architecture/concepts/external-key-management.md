---
title: "External Key Management"
description: "How simplyblock encrypts data at rest against an external key management system, and what separation of duty, key rotation, and audit that buys."
source: "https://docs.simplyblock.io/latest/architecture/concepts/external-key-management/"
---

# External Key Management

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Volume encryption protects data at rest by ciphering every block written to a logical volume. To encrypt data, the
cipher itself needs a key. However, the question of *where that key lives and who controls it* is the responsibility of
the key management layer.

By default, simplyblock manages encryption keys internally. For environments with stricter security policies, such as
regulated environments or any deployment that separates storage and security duties, where the team operating the
storage cluster must not be in possession of the long-lived key material, the key-encryption keys can be offloaded to an
external Key Management Service (KMS).

Simplyblock supports storing keys in external KMS solutions. Currently supported KMS backends are:

- [HashiCorp Vault](https://www.vaultproject.io/){:target="_blank" rel="noopener"}
- [OpenBao](https://openbao.org/){:target="_blank" rel="noopener"}
- Any appliance that speaks [KMIP](https://docs.oasis-open.org/kmip/spec/v1.4/os/kmip-spec-v1.4-os.html){:target="_blank" rel="noopener"} 1.0 or later

## Two-Layer Key Model

When an external KMS is configured, simplyblock applies a two-layer key model of data-encryption keys and
key-encryption keys. The unseal keys of a Vault or OpenBao instance belong to the KMS itself:

- **Data Encryption Keys (DEKs)** are generated per volume and used to encrypt the at-rest data blocks of that volume.
  These keys are short-lived in cluster memory and never stored in plaintext at rest. With Vault and OpenBao, the
  wrapped DEKs are stored in the key-value engine of the KMS. With KMIP, they are stored in the control plane's
  FoundationDB, together with the mapping of each KEK to its ID on the appliance, and the appliance holds only the
  KEKs. Neither is usable without the other, so FoundationDB and the appliance are backed up together.
- **Key Encryption Keys (KEKs)** live inside the KMS. The cluster asks the KMS to wrap each DEK on creation and to
  unwrap it when the volume is brought online. The KEKs never leave the KMS.
- **Unseal Keys** are generated once and presented at the time of the KMS setup (for example, HashiCorp Vault).
  Typically, a certain number of all the unseal keys are required to unseal the KMS (e.g., 3 of 5 keys). These keys
  should be stored in separate secure locations.

## Authentication and Trust

The KMS authenticates simplyblock components using a client certificate issued by the
`simplyblock-certificate-authority-issuer` ClusterIssuer, which the operator creates as part of its mTLS setup.
Because the KMS depends on this CA, [mTLS](../../kubernetes/installation/security.md#transport-layer-security-mutual-tls-mtls)
must be configured on the control plane before an external KMS can be wired up. The same certificate authority has
to sign the serving certificate of the KMS itself, so that the control plane trusts it in turn.

Operationally, this means the KMS team and the storage team share only the CA bundle and an agreed-upon DNS-name for
the simplyblock client. No static passwords or long-lived tokens must be exchanged.

A KMIP appliance is authenticated the same way. The control plane presents its client certificate during the TLS
handshake and sends no separate KMIP credential, so the appliance has to derive the caller's identity from the
certificate rather than from a username, a password, or a KMIP `Credential` object in the request.

## Where the KMS Runs

A volume of the cluster is only usable once its DEK has been unwrapped, which makes the KMS a dependency of the data
path. The KMS must therefore not store its own state on the cluster it holds the keys for. Such a deployment
deadlocks on a cold start: the KMS waits for its data volume, and that volume waits for the KMS to unwrap its key.
The state cannot be recovered from inside the cluster, so the KMS is placed on storage that is available before
simplyblock is.

While the KMS is unreachable or sealed, every operation that creates or reads a key fails: pool creation, the creation
of an encrypted volume, a clone of an encrypted snapshot, and a backup of an encrypted volume. A storage node cannot
bring its encrypted volumes back online after a restart either. Encrypted volumes that are already online keep serving
I/O, because their keys are held in memory by the storage node.

For the setup steps, see [Securing the Control Plane: External KMS](../../kubernetes/installation/security.md#external-key-management-kms).
A worked deployment of an instance is in [Deploying OpenBao as a KMS](../../kubernetes/installation/openbao-kms.md) and
[Deploying a KMIP Key Management Appliance](../../kubernetes/installation/kmip-kms.md).
