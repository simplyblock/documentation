---
title: "Hub per Site"
description: "Run a simplyblock DR hub on each of two sites, one active and one passive, and activate the surviving site's hub by order when a site is lost."
source: "https://docs.simplyblock.io/latest/disaster-recovery/operations/hub-per-site/"
---

# Hub per Site

<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Two sites with a [control plane per site](../../deployment-preparation/deployment-architectures.md#two-sites-with-a-control-plane-per-site)
each run their own DR hub, so that no third cluster is needed. The hub runs inside the site's own Kubernetes cluster,
next to the site's workloads. Only one of the two hubs acts at a time: the active hub drives
every recovery action, and the passive hub stays held. When the site of the active hub is lost, the hub of the other
site is activated from the newest state bundle and recovers the applications. When the lost site returns, it is
joined to the active hub, and its own hub becomes the passive one.

Which hub is active is decided outside simplyblock Disaster Recovery, by an operator or by an external monitoring
system, and sent to the hub as an order. A hub never activates itself.

## How It Works

The hub-per-site model has the following parts:

- **Activation:** With activation required, a hub acts only while the last `activate` order confirmed its current
  start. Every start of `dr-hub` counts as a new start, so a hub that restarts, or whose site returns after a loss,
  is held again until the next order. While a hub is held, its Ramen operator and its OCM controllers are scaled to
  zero, so that it never acts on stale state.
- **Bundle copies:** The active hub writes every [state bundle](hub-recovery.md#state-bundle) to the archive and to a
  copy store on each site. The site that survives a loss therefore holds the newest bundle in its own store.
- **Activation from a bundle:** The passive hub is activated with the newest bundle from its own site's store. It
  restores the bundle, joins its own site, and takes over the running protection of the applications.
- **Come-back:** The returning site is joined to the active hub. Through the active hub, the application copies the
  site still runs as primary are demoted, and its storage control plane is told to fence the superseded consistency
  groups. Its own hub is then emptied of DR state and stays passive.

The trade-off of this model is that a hub shares the fate of its site's cluster. A failed control plane or upgrade of
that cluster becomes an activation on the other site, and a cluster administrator of either site holds the hub's
rights over both sites.

## Installing a Hub on Each Site

1. **Install the hub chart on both sites:** Install the hub chart on the Kubernetes cluster of each site as described
   in [Install the Hub](../install/hub.md), with the same archive configuration and signing key on both, and with
   activation required:

    ```bash title="Requiring activation"
    helm install dr-simplyblock-hub simplyblock/dr-simplyblock-hub \
      --namespace dr-simplyblock --create-namespace \
      --set activation.required=true \
      --set-file s3Credentials=s3-credentials.conf
    ```

    Both hubs start held.

2. **Configure the bundle copies:** Add a copy store for each site to the DR configuration of the hub that is
   activated first. Each store needs a write-only credential Secret in the `dr-simplyblock` namespace, as the archive
   does:

    ```yaml title="Bundle copies on both sites"
    spec:
      archive:
        bundle:
          copies:
            - name: site-a
              endpoint: s3.eu-central-1.amazonaws.com
              bucket: dr-bundles-site-a
              region: eu-central-1
              credentialsSecretRef:
                name: bundle-copy-site-a
            - name: site-b
              endpoint: s3.eu-west-1.amazonaws.com
              bucket: dr-bundles-site-b
              region: eu-west-1
              credentialsSecretRef:
                name: bundle-copy-site-b
    ```

3. **Activate one hub:** Send the `activate` order to the hub of the site that acts first:

    ```bash title="Activating the first hub"
    kubectl -n dr-simplyblock exec deploy/dr-hub -- dr-hub activate
    ```

4. **Join the sites:** Join both site clusters to the active hub as described in [Join Sites](../install/sites.md).

The role of a hub is shown in its DR configuration:

```bash title="Checking the role of a hub"
kubectl get drconfig default -o jsonpath='{.status.activation}'
```

The last bundle written to each copy store is shown in `DRConfig.status`. A copy store that cannot be written lags
the archive, and the error of its last write is reported there.

## Orders

| Order                   | Sent to                       | Effect                                                                                                                             |
|-------------------------|-------------------------------|------------------------------------------------------------------------------------------------------------------------------------|
| `activate`              | A held hub                    | The hub acts from now on, until it restarts or is deactivated.                                                                     |
| `activate -from-bundle` | The hub of the surviving site | The hub is rebuilt from the newest bundle in its own site's store, joins its own site, and then acts.                              |
| `deactivate`            | The active hub                | The hub is held from now on.                                                                                                       |
| `come-back`             | The active hub                | The returning site is joined to the active hub, its superseded groups are fenced, and its own hub is held and emptied of DR state. |

`activate` and `deactivate` are sent in the `dr-hub` pod. `activate -from-bundle` and `come-back` need administrator
kubeconfigs of the clusters involved and are run with the `dr-hub` image from outside the clusters, for example,
from an operator's workstation, in the same way as `dr-restore`.

## Losing the Site of the Active Hub

When the site of the active hub is lost, the applications on the other site keep running, but no recovery action
can be started until the hub of the surviving site is activated.

1. **Activate the surviving hub from its bundle:** Send `activate -from-bundle` to the hub of the surviving site. The
   read-only credential of that site's copy store is given with the order and is not stored on the cluster:

    ```bash title="Activating the surviving hub"
    export AWS_ACCESS_KEY_ID=<read-only key of the site-b store>
    export AWS_SECRET_ACCESS_KEY=<read-only secret of the site-b store>
    docker run --rm -v "$PWD/keys:/keys:ro" -v "$PWD/kubeconfigs:/k:ro" \
      -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY \
      --entrypoint /usr/local/bin/dr-hub quay.io/simplyblock-io/dr-hub:<version> \
      activate -from-bundle -store site-b -public-key /keys/bundle-signing.pub \
      -kubeconfig /k/site-b.yaml -namespace dr-simplyblock
    ```

    The bundle is verified with the public key before it is applied. During the restore, the hub stays in
    [recovery mode](hub-recovery.md#recovery-mode), and the protection of the applications is adopted as it is.

2. **Check the hub:** `kubectl get drconfig default` on the surviving site shows the hub as active, and
   `kubectl get papp -A` lists the protected applications.
3. **Fail the applications over:** Recover each application of the lost site on the surviving site with an
   [unplanned failover](unplanned-failover.md), or run a [recovery plan](recovery-plans.md).

The lost site is not joined to the new active hub at this point. It is joined with the `come-back` order once it
returns, so that it cannot act on its old state first.

## Bringing a Lost Site Back

When the lost site is available again, send `come-back` to the active hub:

```bash title="Bringing site-a back"
docker run --rm -v "$PWD/kubeconfigs:/k:ro" \
  --entrypoint /usr/local/bin/dr-hub quay.io/simplyblock-io/dr-hub:<version> \
  come-back -kubeconfig /k/site-b.yaml -site-kubeconfig /k/site-a.yaml -protected
```

The order runs the following steps:

1. **Hold the site's own hub:** The returning site's hub is held, in case it kept running through a network
   partition.
2. **Join the site to the active hub:** The site's cluster is joined to the active hub with a join token the active
   hub issues. Through it, the application copies the site still runs as primary are demoted, and the site's storage
   control plane fences the superseded consistency groups.
3. **Empty the old hub:** Once no site is attached to it any more, the site's own hub is emptied of DR state, so that
   it is a passive hub like the other.
4. **Wait for protection:** With `-protected`, the order waits until every application is replicating from the
   active site to the returned site again.

The applications stay on the surviving site. They are moved back with a
[failback](relocate-restart.md#failback-after-a-failover) once they are protected again.

### Order Flags

| Flag               | Order                   | Meaning                                                                                               |
|--------------------|-------------------------|-------------------------------------------------------------------------------------------------------|
| `-from-bundle`     | `activate`              | Rebuilds the hub from the newest bundle in its own site's store before it acts.                       |
| `-store`           | `activate -from-bundle` | The copy store to read, by its name in `spec.archive.bundle.copies`. The archive when empty.          |
| `-public-key`      | `activate -from-bundle` | The PEM public key the bundle must verify with. A bundle that does not verify is never applied.       |
| `-generation`      | `activate -from-bundle` | The bundle generation to restore. The newest when empty.                                              |
| `-kubeconfig`      | All                     | The kubeconfig of the hub's cluster, with administrator rights for `-from-bundle` and `come-back`.    |
| `-site-kubeconfig` | `come-back`             | The administrator kubeconfig of the returning site.                                                   |
| `-hub-server`      | `come-back`             | The active hub's API server as the returning site reaches it. The server of `-kubeconfig` when empty. |
| `-protected`       | `come-back`             | Also waits until every application is replicating to the returned site again.                         |
| `-wait`            | All                     | The maximum time of each wait of the order. Default: `10m`.                                           |
| `-namespace`       | All                     | The namespace of `dr-hub`.                                                                            |

!!! info "Coming soon"
    - **Orders in the Control Center and the API:** Today, the orders are sent with the `dr-hub` command.
    - **Site loss detection:** An external detector that activates the hub of the surviving site. It activates the
      hub only and never fails applications over by itself.
