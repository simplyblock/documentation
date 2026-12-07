---
title: "Securing the Control Plane"
description: "Configure TLS and mutual TLS for simplyblock control plane traffic on Kubernetes and store volume encryption keys in HashiCorp Vault or OpenBao."
weight: 30050
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

This page covers two security features for simplyblock on Kubernetes: transport-layer encryption and mutual
authentication for the control plane (mTLS), and offloading volume encryption keys to an external Key Management
Service (KMS).

mTLS must be configured before an external KMS can be wired up: the KMS authenticates simplyblock components using a
client certificate issued by the operator-managed certificate authority, which is only issued when mTLS is active.

## Transport Layer Security (Mutual TLS / mTLS)

Internal traffic between the control plane, the operator, the CSI driver, and the storage nodes is encrypted with TLS.
When mutual TLS is enabled, every component must additionally present a valid client certificate, which means
components authenticate each other rather than relying on network position alone.

TLS and mutual TLS are **enabled by default**. The settings are made with the `tls.*` Helm values. The chart copies
`tls.enabled` and `tls.mutual_enabled` into the `tls` block of the `ControlPlane` resource (`spec.source.local.tls`) and
of the `SimplyblockDriver` resource (`spec.tls`), and `tls.min_version` into the `ControlPlane` resource only:

| Helm value                                | Default      | Resource field                     |
|-------------------------------------------|--------------|------------------------------------|
| `tls.enabled`                             | `true`       | `enableTLS`                        |
| `tls.mutual_enabled`                      | `true`       | `enableMutualTLS`                  |
| `tls.min_version`                         | `"1.3"`      | `minVersion` (`ControlPlane` only) |
| `tls.cert-manager.cluster-issuer`         | `selfsigned` |                                    |
| `tls.cert-manager.createSelfSignedIssuer` | `true`       |                                    |

[cert-manager](https://cert-manager.io/){:target="_blank" rel="noopener"} is the only certificate issuer the chart
supports. The chart refuses to render if TLS is enabled but the cluster does not serve `cert-manager.io/v1`. A cluster
without cert-manager runs without TLS, with both `tls.enabled=false` and `tls.mutual_enabled=false`.

### Minimum TLS Version

The management API, the storage node API, the SPDK RPC proxy, and the operator's webhook, metrics, and site link servers
require TLS 1.3. FoundationDB's TLS is configured separately and is not covered here. TLS 1.3 is the only TLS version
with post-quantum key exchange. These servers offer the hybrid key exchange `X25519MLKEM768`, which a client uses when
its TLS library supports it: OpenSSL 3.5 or later, or Go 1.24 or later. A TLS 1.3 client on an older library, such as
OpenSSL 3.0 to 3.4, still gets classical key exchange.

The management API is the one of these servers that clients outside the deployment reach, such as the Proxmox plugin
or scripts that call the REST API. Its minimum can be lowered to TLS 1.2 for a client whose TLS library does not
support TLS 1.3. Such a client gets classical key exchange only.

!!! warning "Upgrading drops TLS 1.2 clients"
    Earlier releases accepted TLS 1.2 on the management API. After the upgrade, it requires TLS 1.3 unless
    `tls.min_version` is set to `"1.2"`. Check that every external client supports TLS 1.3 before upgrading, or pass
    `--set tls.min_version=1.2` with the upgrade. An ingress-nginx ingress in front of the management API is such a
    client: it offers only TLS 1.2 to the backend unless the annotation
    `nginx.ingress.kubernetes.io/proxy-ssl-protocols: TLSv1.3` is set.

The minimum is set with `tls.min_version` (`"1.3"` or `"1.2"`, quoted in a values file) and copied into
`ControlPlane.spec.source.local.tls.minVersion`. It applies to the `standalone` profile only and is ignored when
`tls.enabled` is `false`. With the `managed` profile, it is set in the installation that hosts the control plane.
Unlike the other TLS settings, it can be changed after installation, which restarts the management API:

```bash title="Allow TLS 1.2 clients on the management API"
helm upgrade simplyblock-operator simplyblock/simplyblock-operator -n simplyblock --version <installed-version> \
  --reset-then-reuse-values --set tls.min_version=1.2
```

`--version` keeps the release at the installed chart version, so that the command changes only this value.

Where the management API is exposed through an ingress, as described in
[Exposing the Management API of the Storage Cluster](install-csi.md#exposing-the-management-api-of-the-storage-cluster),
the ingress terminates the client's TLS connection. The ingress's own TLS policy then sets the TLS version and key
exchange for those clients, and `tls.min_version` does not apply to them. It applies to the ingress's connection to the
management API, which must offer TLS 1.3 unless `tls.min_version` is `"1.2"`. ingress-nginx offers TLS 1.3 to the
backend only with the annotation `nginx.ingress.kubernetes.io/proxy-ssl-protocols: TLSv1.3`. Operators and CSI drivers in consumer
clusters accept TLS 1.2 from the ingress, and use TLS 1.3 with post-quantum key exchange when the ingress offers it.

### Prerequisites

- **Cert-manager:** cert-manager must be installed in the cluster.
- **Issuer:** By default, the chart creates a self-signed `ClusterIssuer` named `selfsigned`. To use an existing
  issuer instead, for example, one backed by an internal corporate certificate authority (CA), set
  `tls.cert-manager.createSelfSignedIssuer=false` and name the issuer in `tls.cert-manager.cluster-issuer`.

### Enabling mTLS With an Existing Issuer

```yaml title="Helm values for mTLS"
tls:
  enabled: true
  mutual_enabled: true
  cert-manager:
    createSelfSignedIssuer: false
    cluster-issuer: my-cluster-issuer
```

Apply the values during the operator installation (see [Install Simplyblock Operator](k8s-control-plane.md)):

```bash title="Install the operator with mTLS"
helm install simplyblock-operator simplyblock/simplyblock-operator \
    --namespace simplyblock \
    --create-namespace \
    --set tls.enabled=true \
    --set tls.mutual_enabled=true \
    --set tls.cert-manager.createSelfSignedIssuer=false \
    --set tls.cert-manager.cluster-issuer=my-cluster-issuer
```

Replace `my-cluster-issuer` with the name of the `ClusterIssuer` the chart should use to mint its CA certificate.

### What Gets Provisioned

With TLS enabled, the chart mints a CA certificate from the configured issuer and creates a dedicated
`ClusterIssuer` named `simplyblock-certificate-authority-issuer`, which signs all internal component certificates. With
mutual TLS, client certificates are issued for the operator, the two CSI plugins, Prometheus, and the FoundationDB
peers. The same issuer can be used to mint certificates for other workloads that need to talk to simplyblock, in
particular an external KMS, as described in the next section.

### Checking the Effective Settings

```bash title="Show the TLS settings of the control plane and the CSI driver"
kubectl -n simplyblock get controlplane simplyblock -o jsonpath='{.spec.source.local.tls}'
kubectl -n simplyblock get simplyblockdriver simplyblock -o jsonpath='{.spec.tls}'
```

## External Key Management (KMS)

By default, simplyblock manages volume encryption keys internally. For environments that require stricter key handling,
the cluster can be configured to keep the key-encryption material in an external KMS. This especially includes
environments with strict separation of duty between storage administrators and key custodians, regular rotation, or
audit trails.

As of now, [HashiCorp Vault](https://www.vaultproject.io/){:target="_blank" rel="noopener"},
[OpenBao](https://openbao.org/){:target="_blank" rel="noopener"}, and
[KMIP](https://docs.oasis-open.org/kmip/spec/v1.4/os/kmip-spec-v1.4-os.html){:target="_blank" rel="noopener"}-speaking
appliances are supported. The configuration is identical for Vault and OpenBao, and differs for KMIP where noted
below.

### Prerequisites

- **Mutual TLS:** [mTLS](#transport-layer-security-mutual-tls-mtls) has to be configured first, because the control
  plane authenticates to the KMS with a certificate issued by the `simplyblock-certificate-authority-issuer`. The
  serving certificate of the KMS itself has to chain to the same certificate authority. Without mutual TLS, the
  control plane refuses the cluster with `External KMS requires mTLS authentication to be used`, reported in a
  `ClusterCreationFailed` event on the `StorageCluster`.
- **A prepared instance:**
    === "Vault / OpenBao"
        A Vault or OpenBao instance reachable from the simplyblock namespace, initialized, unsealed, and configured
        as described in [Deploying OpenBao as a KMS](openbao-kms.md).
    === "KMIP"
        A KMIP 1.0 or later appliance reachable from the simplyblock namespace, as described in
        [Deploying a KMIP Key Management Appliance](kmip-kms.md).
- **Storage for that instance that is not simplyblock:** A KMS holding its own state on the cluster it serves
  deadlocks on a cold start, as described in
  [Where the KMS Runs](../../architecture/concepts/external-key-management.md#where-the-kms-runs).

### Deploying the Instance

=== "Vault / OpenBao"
    The instance is deployed from the upstream Helm chart, initialized, unsealed, and configured with the policy, the
    certificate authentication, and the secret engines simplyblock expects. Every step of that is described in
    [Deploying OpenBao as a KMS](openbao-kms.md), for OpenBao as well as for Vault.

    The configuration is not free-form. The control plane expects the transit engine at `simplyblock/transit`, the
    key-value engine at `simplyblock/kv`, and a certificate role named `simplyblock-webappapi` that accepts a client
    whose certificate chains to the simplyblock certificate authority and whose DNS SAN is `simplyblock-webappapi`.
    None of the three is configurable through the operator, which exposes the endpoint URL alone.

=== "KMIP"
    The appliance is configured and operated independently of simplyblock, following its vendor's own documentation.
    The only requirements the control plane places on it are a serving certificate that chains to the simplyblock
    certificate authority and a `Create`/`Activate`/`Revoke`/`Destroy`/`Encrypt`/`Decrypt` operation set, which every
    KMIP-conformant appliance implements. See
    [Deploying a KMIP Key Management Appliance](kmip-kms.md) for a reference instance suitable for testing.

### Point the Storage Cluster to the KMS

The KMS is configured with `kms.vault.endpoint` or `kms.kmip.endpoint`. It is set in the cluster template of the
`ClusterDeploymentConfig` before approving it (see [Create a Storage Cluster](k8s-storage-plane.md)):

```yaml title="ClusterDeploymentConfig with an external KMS (HashiCorp Vault or OpenBao)"
apiVersion: storage.simplyblock.io/v1alpha2
kind: ClusterDeploymentConfig
metadata:
  name: production-deployment
  namespace: simplyblock
spec:
  approved: false
  cluster:
    name: production
    maxSubsystemCount: 50
    vcpuCount: 8
    kms:
      vault:
        endpoint: "https://vault.vault.svc:8200"
  nodeSets:
    - name: rack-a
      groups:
        - name: default
          workers: [worker-1, worker-2, worker-3]
          devices:
            nvme: ["0000:01:00.0"]
```

```yaml title="ClusterDeploymentConfig with an external KMS (KMIP)"
apiVersion: storage.simplyblock.io/v1alpha2
kind: ClusterDeploymentConfig
metadata:
  name: production-deployment
  namespace: simplyblock
spec:
  approved: false
  cluster:
    name: production
    maxSubsystemCount: 50
    vcpuCount: 8
    kms:
      kmip:
        endpoint: "kmip.vault.svc:5696"
  nodeSets:
    - name: rack-a
      groups:
        - name: default
          workers: [worker-1, worker-2, worker-3]
          devices:
            nvme: ["0000:01:00.0"]
```

The expansion copies the block to `StorageCluster.spec.kms`. The operator hands the KMS endpoint to the control
plane when it creates the storage cluster, so the KMS has to be configured before the cluster is created.

The Vault or OpenBao endpoint must be an `https` URL whose host name resolves. An endpoint with any other scheme is
rejected by the API server when the resource is applied. The KMIP endpoint
must be a `host:port` pair whose host name resolves instead, carrying no URL scheme, because KMIP is a binary protocol
over TLS rather than an HTTP API. Either form rejects a loopback or a link-local address.

!!! warning "The KMS setting is immutable"
    Once `spec.kms` is set on a `StorageCluster`, it cannot be changed or removed. An approved
    `ClusterDeploymentConfig` cannot be changed either.

!!! warning "The KMS is set when the cluster is created"
    The KMS endpoint reaches the control plane only in the request that creates the cluster. `spec.kms` added to an
    existing `StorageCluster` is accepted, but it is never sent to the control plane, so new volumes keep using the
    internal key store as well. Because the block is immutable once set, it cannot be removed afterward either.

### Verification

Neither the operator nor the creation of the cluster contacts the KMS. The first contact is the creation of the
cluster's default pool, which creates the pool's key-encryption key in the KMS. The default `StoragePool` therefore
has to reach the `Ready` phase. A KMS that cannot create the key leaves the pool with a `PoolCreationFailed` event, and
the control plane logs `Failed to create pool key`:

```bash title="Verify the KMS connection through the default pool"
kubectl -n simplyblock get storagepool production-default
kubectl -n simplyblock describe storagepool production-default
kubectl -n simplyblock logs deploy/simplyblock-webappapi | grep "pool key"
```

Creating a new encrypted volume after the KMS is wired up exercises the path end-to-end. The volume's encryption key
material is then stored in the KMS rather than alongside the cluster. See
[Volume Encryption](../usage/volume-encryption.md).
