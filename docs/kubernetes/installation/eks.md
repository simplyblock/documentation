---
title: "EKS"
description: "Install simplyblock on EKS: node groups, taints, node images, the eksctl cluster configuration, Helm values, discovery, and verification, with complete files."
weight: 40050
---
<!--
  SPDX-FileCopyrightText: 2026 simplyblock GmbH
  SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary
-->

Simplyblock runs on EKS with managed node groups. A production-like layout separates the system add-ons, the
control plane, the storage nodes, and the workloads that consume simplyblock volumes into dedicated node groups. Every
node group except the system node group is tainted, so that nothing else is scheduled onto it.

!!! info
    Hyper-converged deployments (co-location of workloads and storage) are supported on EKS, but complicate upgrades.

## Overview

An installation on EKS takes the following steps. Every file this page uses is shown in full.

1. [Create the cluster](#cluster-configuration) with `eksctl` from `cluster.yaml`, and add the client node group from
   `clients.yaml`.
2. [Install cert-manager](#cert-manager), unless the cluster has it already.
3. [Install the Simplyblock Operator](#installation) with Helm and `values-eks.yaml`. The operator installs what the
   control plane needs on EKS by itself, including the [storage for the control plane](#storage-for-the-control-plane),
   and runs the discovery on the storage node group.
4. [Review and approve the draft](#reviewing-and-approving-the-draft) the discovery wrote. The operator creates the
   storage cluster.
5. [Verify the placement](#verifying-the-placement).

### Tools

The commands on this page run on any machine with credentials for the AWS account: a workstation, a bastion host, or
a CI job. They need the following tools:

| Tool                                                                                                                      | Purpose                                      | Check                         |
|---------------------------------------------------------------------------------------------------------------------------|----------------------------------------------|-------------------------------|
| [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html){:target="_blank" rel="noopener"} | Credentials, account ID, and cluster details | `aws sts get-caller-identity` |
| [eksctl](https://eksctl.io/installation/){:target="_blank" rel="noopener"}                                                | Creates the cluster and the node groups      | `eksctl version`              |
| [kubectl](https://kubernetes.io/docs/tasks/tools/){:target="_blank" rel="noopener"}                                       | Works with the cluster                       | `kubectl version --client`    |
| [Helm](https://helm.sh/docs/intro/install/){:target="_blank" rel="noopener"}                                              | Installs cert-manager and the operator       | `helm version`                |

The AWS identity needs the rights to create EKS clusters, EC2 instances, CloudFormation stacks, and IAM roles.
`eksctl` writes the kubeconfig of the new cluster, so `kubectl` and `helm` work right after it.

!!! note "Windows"
    Every command on this page is written on a single line, so it runs unchanged in PowerShell and in bash. The tools
    have to be on the `PATH`. PowerShell does not run programs from the current directory without `.\`, so a tool
    that is only in the current directory is not found as `helm` or `kubectl`.

## Node Groups

The following node groups are recommended. Instance types are examples. The
[hardware requirements](../../deployment-preparation/hardware-requirements.md) and the
[recommended instance types](#instance-types) apply.

| Node Group    | Purpose                                                                               | Example Instance Type              | Label                  | Taint                                              |
|---------------|---------------------------------------------------------------------------------------|------------------------------------|------------------------|----------------------------------------------------|
| System        | Cluster add-ons: CoreDNS, cert-manager, the EBS CSI controller, the CSI controller    | `t3a.large`                        | `sb-role=system`       | None                                               |
| Control plane | The Simplyblock Operator and the control plane, including FoundationDB and Prometheus | `m6a.xlarge`, 100 GB gp3 boot disk | `sb-role=controlplane` | `simplyblock.io/role=controlplane:NoSchedule`      |
| Storage       | Simplyblock storage nodes                                                             | `m6id`, `i4i`, or `i3en` instances | `sb-role=storage-a`    | `storage.simplyblock.io/dedicated=true:NoSchedule` |
| Clients       | Workloads that mount simplyblock volumes                                              | Any                                | `sb-role=client`       | `simplyblock.io/role=client:NoSchedule`            |

!!! warning "The system node group is required"
    The system node group carries no taint. Without it, every node is tainted, and CoreDNS, cert-manager, the EBS CSI
    controller, and the CSI controller have nowhere to run. They stay `Pending`, and the installation does not
    start.

The labels and taints are examples. Any label and taint work, as long as the same ones are used in `cluster.yaml`,
`clients.yaml`, and `values-eks.yaml`. A storage node group per storage cluster keeps the discovery runs of different
clusters apart.

Storage nodes require instances with local NVMe instance storage. EBS volumes work, but are not recommended for
storage nodes for performance reasons.

## Instance Types

Simplyblock has been tested on and recommends the following instance types. Other instance types can be used as long
as they fulfill the [hardware requirements](../../deployment-preparation/hardware-requirements.md). At least 6 vCPUs are required for a storage
node.

Three criteria drive the choice of an instance type for storage nodes:

- The minimum requirements of vCPUs and RAM
- Locally attached NVMe devices
- Network performance (dedicated, not "up to")

For storage nodes ***in disaggregated clusters***, the following instance types are commonly recommended:

| Instance Type   | vCPU(s) | RAM    | Locally Attached Storage | Network Performance |
|-----------------|---------|--------|--------------------------|---------------------|
| _i4g.8xlarge_   | 32      | 256 GB | 2x 3750 GB               | 18.5 GBit/s         |
| _i4g.16xlarge_  | 64      | 512 GB | 4x 3750 GB               | 37.5 GBit/s         |
| _i3en.6xlarge_  | 24      | 192 GB | 2x 7500 GB               | 25 GBit/s           |
| _i3en.12xlarge_ | 48      | 384 GB | 4x 7500 GB               | 50 GBit/s           |
| _i3en.24xlarge_ | 96      | 768 GB | 8x 7500 GB               | 100 GBit/s          |
| _m5d.4xlarge_   | 16      | 64 GB  | 2x 300 GB                | 10 GBit/s           |
| _i4i.8xlarge_   | 32      | 256 GB | 2x 3750 GB               | 18.75 GBit/s        |
| _i4i.12xlarge_  | 48      | 384 GB | 3x 3750 GB               | 28.12 GBit/s        |

For hyper-converged workers, any instance type with a local NVMe SSD can be chosen.

!!! note "pNFS volumes"
    The pNFS metadata server requires a worker node with a usable `/dev/kvm` (see
    [Virtualization Support for pNFS](../../deployment-preparation/hardware-requirements.md#virtualization-support-for-pnfs)). On EC2, this means
    nested virtualization on a virtualized instance type, where the instance type supports it, or a bare-metal
    instance type, which exposes `/dev/kvm` once the KVM kernel modules are loaded.

### Availability Zones and Placement

Storage nodes and client nodes are best placed in a single availability zone. Traffic between availability zones adds
latency to every write and is billed. Within the zone, storage nodes are placed into a placement group of type
_Spread_, so that no two storage nodes share the same hardware.

!!! important
    A storage cluster spans availability zones with failure domains: the nodes are labeled with the failure domain,
    which is the zone name. Activation needs at least `data chunks + 1` zones, and at least two, with the same
    number of storage nodes in each: two zones for `1+1` and three for `2+2`. With `2+2` across three zones, one
    zone can be down at a time, and the cluster reports `degraded` until a fourth zone is added. With `2+2` across
    four zones, two zones can be down concurrently. The protection overhead is x2 in both schemes. Still use a
    placement group of type _Spread_ for the nodes in the storage node pool per AZ.

## Node Images

This section is the EKS-specific form of the general
[NVMe/TCP initiator requirement for client nodes](install-csi.md#nvmetcp-initiator-on-client-nodes).

!!! warning "Amazon Linux 2023 is not suitable for client nodes"
    Nodes that mount simplyblock volumes require a Linux kernel with native
    [NVMe over Fabrics multipathing](../../important-notes/terminology.md#multipathing) (`CONFIG_NVME_MULTIPATH`).
    The kernel of the default Amazon Linux 2023 EKS node image is built without it. Every path of a volume then appears
    as a separate block device, and the client cannot switch paths. A storage node outage, a failover, and the cutover
    of an online migration interrupt the I/O of the volume.

    Client nodes therefore run an image with native NVMe multipathing, for example, the Ubuntu 24.04 EKS images
    published by Canonical (`ubuntu-eks/k8s_<VERSION>/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*`).

Storage nodes and control plane nodes may run Amazon Linux 2023. The storage engine runs in user space, and the
connections between storage nodes do not use the NVMe initiator of the host kernel.

Whether a node supports native NVMe multipathing is checked on the host:

```bash title="Checking for native NVMe multipathing"
cat /sys/module/nvme_core/parameters/multipath
```

The answer must be `Y`. Once a volume is attached, `nvme list-subsys` shows a single subsystem with one `live` path per
storage node that serves the volume, and the volume appears as one block device.

```plain title="Example output with native NVMe multipathing"
nvme-subsys1 - NQN=nqn.2023-02.io.simplyblock:<CLUSTER_UUID>:lvol:<VOLUME_UUID>
               iopolicy=numa
\
 +- nvme2 tcp traddr=192.168.4.223,trsvcid=4426 live
 +- nvme1 tcp traddr=192.168.20.206,trsvcid=4426 live
```

The NVMe/TCP initiator, the `nvme-tcp` kernel module, is not part of the Ubuntu EKS images. The Ubuntu AWS kernel
ships it in the package `linux-modules-extra-<KERNEL_VERSION>`, which the images do not install. Without it, the CSI
node plugin does not start on that node, and its pod is in `CrashLoopBackOff` with a termination message that names the
package. The package is installed, and the module loaded, before the node joins the cluster:

```bash title="Installing the NVMe/TCP initiator on an Ubuntu EKS node"
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y linux-modules-extra-$(uname -r)
echo nvme-tcp > /etc/modules-load.d/nvme-tcp.conf
modprobe nvme-tcp
```

`/dev/nvme-fabrics` exists once the module is loaded, and the `nvme-tcp.conf` entry loads it again after a reboot.

Instead of this step, the CSI node plugin can load the module itself. With the Helm value
`driver.enableNVMeTCPModuleInstall: true` (`spec.enableNVMeTCPModuleInstall` of the `SimplyblockDriver`), an init
container of the node plugin loads `nvme-tcp` on Ubuntu hosts, installs `linux-modules-extra` for the running kernel
when the module is missing, and adds the module to `/etc/modules-load.d`. The node has to reach its apt mirror for the
install, which is needed again after a kernel upgrade. A failed install holds the node plugin in `Init`.

A node group with a custom image needs an explicit bootstrap command in `eksctl`. The client node group in
[`clients.yaml`](#the-client-node-group) shows it in full. The control plane and storage node groups run the default
Amazon Linux 2023 image and need no bootstrap command.

## Cluster Configuration

The cluster is created in two steps. `cluster.yaml` creates the cluster with the system, control plane, and storage
node groups. The client node group runs a custom image, whose bootstrap command needs the API server endpoint and the
CA of the cluster, so `clients.yaml` adds it once the cluster exists.

The examples use the cluster name `simplyblock-eks` in the region `eu-central-1`. The names, the region, the
availability zones, and the instance types are replaced with the actual ones in both files.

### The Cluster

```yaml title="cluster.yaml"
apiVersion: eksctl.io/v1alpha5
kind: ClusterConfig

metadata:
  name: simplyblock-eks
  region: eu-central-1
  version: "1.33"

# EKS places its own control plane in at least two availability zones, also when
# every node group runs in one of them.
availabilityZones: ["eu-central-1a", "eu-central-1b"]

iam:
  # Required for the IAM role of the EBS CSI driver add-on below, and for keyless
  # backup credentials (IRSA).
  withOIDC: true

addons:
  - name: vpc-cni
  - name: coredns
  - name: kube-proxy
  # Provisions the EBS volumes of the control plane. The operator detects it, and
  # creates a gp3 StorageClass when the cluster has no class to use.
  - name: aws-ebs-csi-driver
    wellKnownPolicies:
      ebsCSIController: true

managedNodeGroups:
  # Untainted: CoreDNS, cert-manager, the EBS CSI controller, and the CSI controller.
  - name: system
    instanceType: t3a.large
    desiredCapacity: 2
    minSize: 2
    maxSize: 3
    availabilityZones: ["eu-central-1a"]
    labels: {sb-role: system}

  - name: controlplane
    instanceType: m6a.xlarge
    desiredCapacity: 3
    minSize: 3
    maxSize: 3
    availabilityZones: ["eu-central-1a"]
    volumeSize: 100
    volumeType: gp3
    labels: {sb-role: controlplane}
    taints: [{key: simplyblock.io/role, value: controlplane, effect: NoSchedule}]
    # Replace one node at a time during node group upgrades.
    updateConfig: {maxUnavailable: 1}

  - name: storage-a
    instanceType: m6id.2xlarge
    desiredCapacity: 3
    minSize: 3
    maxSize: 3
    availabilityZones: ["eu-central-1a"]
    volumeSize: 100
    volumeType: gp3
    labels: {sb-role: storage-a}
    taints: [{key: storage.simplyblock.io/dedicated, value: "true", effect: NoSchedule}]
    updateConfig: {maxUnavailable: 1}
```

`eksctl` checks the file without creating anything when it runs with `--dry-run`, and then creates the cluster. The
creation takes about 20 minutes.

```bash title="Creating the cluster"
eksctl create cluster -f cluster.yaml --dry-run
eksctl create cluster -f cluster.yaml
```

```bash title="Checking the nodes and their roles"
kubectl get nodes -L sb-role
```

Every node is `Ready`, and the `SB-ROLE` column shows two `system`, three `controlplane`, and three `storage-a` nodes.

The local NVMe devices of the storage nodes stay raw. The default Amazon Linux 2023 image neither formats nor mounts
instance storage, and nothing in `cluster.yaml` adds a step that would. The draft lists these devices later, and
discovery formats them before a storage node takes them.

`updateConfig.maxUnavailable: 1` makes an upgrade of a node group replace one node at a time (see
[Upgrading EKS](../operations/cluster/eks-upgrade.md)).

### The Client Node Group

The client node group runs the Ubuntu 24.04 EKS image (see [Node Images](#node-images)). Three values are read from
the AWS account and the new cluster: the image ID, the API server endpoint, and the CA of the cluster.

```bash title="Reading the image ID, the API server endpoint, and the cluster CA"
aws ec2 describe-images --region eu-central-1 --owners 099720109477 --filters "Name=name,Values=ubuntu-eks/k8s_1.33/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*" --query "sort_by(Images,&CreationDate)[-1].ImageId" --output text
aws eks describe-cluster --region eu-central-1 --name simplyblock-eks --query "cluster.endpoint" --output text
aws eks describe-cluster --region eu-central-1 --name simplyblock-eks --query "cluster.certificateAuthority.data" --output text
```

The Kubernetes version in the image name (`k8s_1.33`) is the version of the cluster. The three values replace
`<UBUNTU_EKS_AMI_ID>`, `<API_SERVER_ENDPOINT>`, and `<BASE64_CLUSTER_CA>` below. The cluster DNS IP is the tenth
address of the service CIDR: `10.100.0.10` for the default CIDR `10.100.0.0/16`.

```yaml title="clients.yaml"
apiVersion: eksctl.io/v1alpha5
kind: ClusterConfig

metadata:
  name: simplyblock-eks
  region: eu-central-1

managedNodeGroups:
  - name: clients
    ami: <UBUNTU_EKS_AMI_ID>
    amiFamily: Ubuntu2404
    instanceType: c6a.2xlarge
    desiredCapacity: 3
    minSize: 3
    maxSize: 6
    availabilityZones: ["eu-central-1a"]
    labels: {sb-role: client}
    taints: [{key: simplyblock.io/role, value: client, effect: NoSchedule}]
    overrideBootstrapCommand: |
      #!/bin/bash
      export DEBIAN_FRONTEND=noninteractive
      apt-get update
      apt-get install -y linux-modules-extra-$(uname -r)
      echo nvme-tcp > /etc/modules-load.d/nvme-tcp.conf
      modprobe nvme-tcp
      /etc/eks/bootstrap.sh simplyblock-eks \
        --apiserver-endpoint '<API_SERVER_ENDPOINT>' \
        --b64-cluster-ca '<BASE64_CLUSTER_CA>' \
        --dns-cluster-ip 10.100.0.10 \
        --kubelet-extra-args '--node-labels=sb-role=client --register-with-taints=simplyblock.io/role=client:NoSchedule'
```

A node group with a custom image takes its labels and taints from the bootstrap command, which passes them to the
kubelet. The `labels` and `taints` fields only describe the node group to EKS.

```bash title="Adding the client node group"
eksctl create nodegroup -f clients.yaml
```

```bash title="Checking the client nodes"
kubectl get nodes -l sb-role=client
```

## Dedicated CPUs for Storage Nodes

By default, a storage node on EKS runs without the kubelet CPU topology configuration. The storage engine pins its
threads to CPUs, but the kubelet keeps those CPUs available to other pods, and enforces the CPU limit of the storage
node pod as a quota.

To give the storage engine CPUs of its own, the kubelet of the storage node group is configured for static CPU
management, and the storage cluster is deployed with `enableCpuTopology`. The kubelet settings come from one of two
places:

- **Node group:** The settings are part of the node group and reach every node it creates.
- **Simplyblock:** The settings are written by simplyblock when a storage node is added.

A managed node group builds the kubelet configuration again for every node it replaces. The settings of the node
group are in place before the kubelet of the new node starts, and the settings written by simplyblock reach the new
node once its storage node is added, with one more restart of the kubelet. The node group is therefore recommended.

| Kubelet Setting             | Value              | Purpose                                                                                  |
|-----------------------------|--------------------|------------------------------------------------------------------------------------------|
| `cpuManagerPolicy`          | `static`           | Assigns exclusive CPUs to the storage node pod                                           |
| `cpuManagerReconcilePeriod` | `5s`               | Interval at which the kubelet reapplies the CPU assignment                               |
| `topologyManagerPolicy`     | `single-numa-node` | Keeps the CPUs of the pod on one NUMA node                                               |
| `topologyManagerScope`      | `pod`              | Aligns the containers of the pod together                                                |
| `reservedSystemCPUs`        | For example, `0,8` | CPUs kept for the host and the kubelet, and never assigned to the storage engine         |
| `cpuCFSQuota`               | `false`            | Optional. Stops the kubelet from enforcing CPU limits as a quota for any pod on the node |

`reservedSystemCPUs` names both hardware threads of each reserved core. Otherwise, the storage engine receives the
sibling thread and shares a physical core with the host. The siblings of a CPU are read on the host:

```bash title="Reading the sibling threads of CPU 0"
cat /sys/devices/system/cpu/cpu0/topology/thread_siblings_list
```

With `cpuCFSQuota: false`, the polling threads of the storage engine are not throttled at the CPU limit of the pod.
The setting applies to every pod on the node, so it suits a node group that is dedicated to storage nodes.

### Node Group Configuration

The Ubuntu EKS images keep the kubelet configuration in a file that is edited before the node starts its kubelet.

```yaml title="Storage node group with dedicated CPUs, Ubuntu (eksctl)"
managedNodeGroups:
  - name: storage-a
    instanceType: m6id.4xlarge
    amiFamily: Ubuntu2204
    desiredCapacity: 3
    availabilityZones: ["<AVAILABILITY_ZONE>"]
    labels: {sb-role: storage-a}
    taints: [{key: storage.simplyblock.io/dedicated, value: "true", effect: NoSchedule}]
    preBootstrapCommands:
      - |
        CFG=/etc/kubernetes/kubelet/kubelet-config.json
        jq '.cpuManagerPolicy="static" | .cpuManagerReconcilePeriod="5s"
            | .topologyManagerPolicy="single-numa-node" | .topologyManagerScope="pod"
            | .reservedSystemCPUs="0,8" | .cpuCFSQuota=false' "$CFG" > "$CFG.new" && mv "$CFG.new" "$CFG"
```

Amazon Linux 2023 takes the settings as a `NodeConfig`. Its image assigns cgroups to the reserved resources, and the
kubelet refuses `reservedSystemCPUs` together with them, so the two cgroup settings are cleared.

```yaml title="Storage node group with dedicated CPUs, Amazon Linux 2023 (eksctl)"
managedNodeGroups:
  - name: storage-a
    instanceType: m6id.4xlarge
    amiFamily: AmazonLinux2023
    desiredCapacity: 3
    availabilityZones: ["<AVAILABILITY_ZONE>"]
    labels: {sb-role: storage-a}
    taints: [{key: storage.simplyblock.io/dedicated, value: "true", effect: NoSchedule}]
    overrideBootstrapCommand: |
      apiVersion: node.eks.aws/v1alpha1
      kind: NodeConfig
      spec:
        kubelet:
          config:
            cpuManagerPolicy: static
            cpuManagerReconcilePeriod: 5s
            topologyManagerPolicy: single-numa-node
            topologyManagerScope: pod
            reservedSystemCPUs: "0,8"
            cpuCFSQuota: false
            kubeReservedCgroup: ""
            systemReservedCgroup: ""
```

The storage cluster is then deployed with the CPU topology enabled. The discovery writes a draft with
`environment: EKS`, which leaves the CPU topology off and the kubelet configuration unchanged. The CPU topology is
stated in `spec.cluster` before the draft is approved, and the environment stays as the discovery wrote it.
`enableKubeletConfiguration: false` is what the environment decides already, and it keeps the storage nodes from
changing the kubelet configuration that the node group provides.

```bash title="Enabling the CPU topology in the draft"
kubectl -n simplyblock patch clusterdeploymentconfig discovered-cluster-a --type=merge -p '{
  "spec": {
    "cluster": {"enableCpuTopology": true, "enableKubeletConfiguration": false}
  }
}'
```

### Kubelet Configuration by Simplyblock

On a node group without the settings, the kubelet configuration of the node is written by simplyblock when a storage
node is added. The file that the kubelet names with `--config` is edited, `/etc/kubernetes/kubelet/kubelet-config.json`
on the EKS images, and a copy of the original file is kept beside it. On Amazon Linux 2023, the two cgroup settings are
cleared, as in the node group above. The kubelet is then restarted once, through `snap.kubelet-eks.daemon` on the
Ubuntu image and through `kubelet` on Amazon Linux 2023. Running pods are not stopped by that restart. If the kubelet
does not come back with the new settings, the original file is put back, the kubelet is restarted again, and the
storage node is not added.

The settings are compared with the file before anything is written. A node whose kubelet configuration already holds
them is added without a restart of the kubelet. `reservedSystemCPU` is chosen in the draft before it is approved,
because it cannot be changed on the storage cluster or its storage nodes afterward. `cpuCFSQuota` is not written by simplyblock.

Both settings are stated in `spec.cluster`, because the `EKS` environment leaves the kubelet configuration unchanged
unless the draft says otherwise.

```bash title="Enabling the CPU topology and the kubelet configuration by simplyblock"
kubectl -n simplyblock patch clusterdeploymentconfig discovered-cluster-a --type=merge -p '{
  "spec": {
    "cluster": {"enableCpuTopology": true, "enableKubeletConfiguration": true}
  }
}'
```

`reservedSystemCPU`, set per group of a node set, names the CPUs kept for the host and defaults to `0,1`.

### Verification

After the storage cluster is active, the storage node pods belong to the `Guaranteed` class, which is what the kubelet
assigns exclusive CPUs to.

```bash title="Checking the class of the storage node pods"
kubectl -n simplyblock get pods -o custom-columns=NAME:.metadata.name,QOS:.status.qosClass | grep snode-spdk-pod
```

A node group that was created without these settings keeps its kubelet configuration. The settings reach its nodes
when the node group is replaced by one that carries them, or from simplyblock, as described above.

## Storage for the Control Plane

FoundationDB, the object store, and Prometheus of the control plane store their data on persistent volumes. On EKS, the
operator chooses their StorageClass from the classes of the cluster. The first match in this order is used:

1. **An encrypted EBS class:** A class of the EBS CSI driver, or of EKS Auto Mode, with the parameter
   `encrypted: "true"`. Of several, the default class is used, then the first by name.
2. **The default class of the cluster:** Any class marked as the default, whichever driver provisions it.
3. **A gp3 class:** Any class with the provisioner `ebs.csi.aws.com` and `type: gp3`, whatever its name. When there is
   none, the operator creates the encrypted class `simplyblock-gp3`, and makes it the default class if the cluster has
   none.

StorageClasses of simplyblock itself, and classes that provision no volumes (`kubernetes.io/no-provisioner`), are never
chosen.

!!! warning "An unencrypted default class is used as it is"
    On a cluster with an unencrypted default class and no encrypted EBS class, the volumes of the control plane are not
    encrypted. For encrypted volumes, an EBS class with `encrypted: "true"` is created before the operator is installed.
    It does not have to be the default class. A class that names a KMS key also requires that the EBS CSI driver is
    allowed to use the key. Otherwise, the volumes stay `Pending`.

The operator records the class it chose in the `ControlPlane` resource before the first volume is created, and keeps
it. It never moves the volumes of an existing control plane to another class.

```bash title="Checking the StorageClass of the control plane"
kubectl -n simplyblock get controlplane simplyblock -o jsonpath="{.status.storageClassName}"
```

A specific class is set with `controlplane.storageclass.name` in the Helm values, and the operator then does not choose
one.

### The EBS CSI Driver

When the chosen class needs the EBS CSI driver and the cluster has none, the operator installs the upstream driver into
`kube-system`. Any existing driver, meaning a `CSIDriver` named `ebs.csi.aws.com`, is used and not changed. This includes
the EKS add-on from `cluster.yaml`.

If the operator installs the driver itself, the IAM role of the node the driver's controller runs on needs the AWS
managed policy `AmazonEBSCSIDriverPolicy`. The driver's controller tolerates the taint of the control plane node group,
so in `cluster.yaml`, this is `iam: {withAddonPolicies: {ebs: true}}` on the system and the control plane node groups.
Alternatively, the role in `controlplane.local.eksRoleARN` carries the policy.

!!! warning "Operator 26.4.0-beta6 to 26.4.0-beta7.2"
    These operator versions use an existing gp3 class, or create `simplyblock-gp3`, even when the cluster has an
    encrypted or a default class. Another class is set with `controlplane.storageclass.name`.

    Their own installation of the EBS CSI driver fails, and the control plane does not start. The driver is installed
    beforehand, for example, as the EKS add-on from `cluster.yaml`.

!!! warning "Operator 26.4.0-beta4 and earlier"
    These operator versions neither detect EKS nor create the class. The EBS CSI driver add-on comes from
    `cluster.yaml`, the class is created by hand, and its name is set in the Helm values with
    `controlplane.storageclass.name: ebs-gp3`.

    ```yaml title="ebs-gp3.yaml"
    apiVersion: storage.k8s.io/v1
    kind: StorageClass
    metadata:
      name: ebs-gp3
    provisioner: ebs.csi.aws.com
    volumeBindingMode: WaitForFirstConsumer
    reclaimPolicy: Delete
    allowVolumeExpansion: true
    parameters:
      type: gp3
      encrypted: "true"
    ```

    ```bash title="Creating the class"
    kubectl apply -f ebs-gp3.yaml
    ```

Host-local storage, such as a hostPath StorageClass, is not suitable for the control plane on EKS. An upgrade of a
managed node group replaces its nodes with new instances, and data on the replaced instance is lost. An EBS volume is
attached to the replacement node in the same availability zone.

## cert-manager

TLS of the control plane is on by default, and its certificates are issued by cert-manager. The Helm chart of the
operator refuses to install while the cluster serves no `cert-manager.io/v1`. An existing cert-manager is used as it
is, whatever namespace or version it was installed with, so the first command checks for one:

```bash title="Checking for cert-manager"
kubectl get crd certificates.cert-manager.io
```

If the CRD is found, cert-manager is installed, and this section is skipped. On `NotFound`, cert-manager is installed:

```bash title="Installing cert-manager"
helm repo add jetstack https://charts.jetstack.io
helm repo update
helm install cert-manager jetstack/cert-manager -n cert-manager --create-namespace --set crds.enabled=true --wait
```

```bash title="Checking cert-manager"
kubectl -n cert-manager get pods -o wide
```

Three pods are `Running` on the system node group: `cert-manager`, `cert-manager-cainjector`, and
`cert-manager-webhook`. Without a system node group, they stay `Pending` (see [Node Groups](#node-groups)).

## Keyless S3 Backup Credentials (IRSA)

Backups can reach their S3 bucket with no access key stored in Kubernetes at all, through IAM Roles for Service
Accounts (IRSA): an IAM role is attached to the `simplyblock-storage-node-sa` and `simplyblock-sa` ServiceAccounts, and
EKS's pod-identity webhook injects the credentials every pod running as one of them needs. The backup store then uses
`credentials.source: ProviderChain` instead of `credentials.source: Secret` and the Secret described in
[Backup Credentials Secret](../operations/data-protection/backup-recovery.md#backup-credentials-secret).

### Associating an OIDC Provider

IRSA requires an IAM OIDC provider associated with the cluster. A cluster created from
[`cluster.yaml`](#the-cluster) has one (`iam.withOIDC: true`). For another cluster, it is checked and associated:

```bash title="Checking for, and associating, an OIDC provider"
aws eks describe-cluster --name simplyblock-eks --query "cluster.identity.oidc.issuer" --output text
eksctl utils associate-iam-oidc-provider --cluster simplyblock-eks --approve
```

### Creating the IAM Role

The trust policy scopes the role to this namespace's two accounts specifically, through the OIDC provider's `sub`
claim. Replace `<ACCOUNT_ID>`, `<OIDC_PROVIDER>` (the issuer URL from the previous step, without the `https://`
prefix), and `<NAMESPACE>` (`simplyblock` in the examples throughout these docs). The account ID is the 12-digit ID
of the AWS account the cluster runs in:

```bash title="Reading the account ID"
aws sts get-caller-identity --query Account --output text
```

```json title="Trust policy for the backup role (trust-policy.json)"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/<OIDC_PROVIDER>"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "<OIDC_PROVIDER>:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "<OIDC_PROVIDER>:sub": [
            "system:serviceaccount:<NAMESPACE>:simplyblock-storage-node-sa",
            "system:serviceaccount:<NAMESPACE>:simplyblock-sa"
          ]
        }
      }
    }
  ]
}
```

!!! important
    When the operator installs the EBS CSI driver (see
    [Storage for the Control Plane](#storage-for-the-control-plane)), it annotates the driver's ServiceAccount
    `kube-system/ebs-csi-controller-sa` with the same role, and the EBS CSI controller then authenticates with it. The
    trust policy then also lists `system:serviceaccount:kube-system:ebs-csi-controller-sa`, and the role carries the
    managed policy `AmazonEBSCSIDriverPolicy`. Neither is needed when the EBS CSI driver was installed beforehand, or
    when `controlplane.storageclass.name` names a class.

The permissions policy grants only what the backup bucket needs.

```json title="Permissions policy for the backup role (backup-policy.json)"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::<BUCKET_NAME>"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::<BUCKET_NAME>/*"
    }
  ]
}
```

```bash title="Creating the role and attaching the policy"
aws iam create-role --role-name simplyblock-backup --assume-role-policy-document file://trust-policy.json
aws iam put-role-policy --role-name simplyblock-backup --policy-name simplyblock-backup-s3 --policy-document file://backup-policy.json
```

### Configuring the Operator

The role's ARN goes on the `ControlPlane` singleton, which annotates both ServiceAccounts with it. The Helm chart
exposes this as `controlplane.local.eksRoleARN`, which is set in [`values-eks.yaml`](#helm-values):

```yaml title="The role in values-eks.yaml"
controlplane:
  local:
    eksRoleARN: arn:aws:iam::<ACCOUNT_ID>:role/simplyblock-backup
```

```bash title="Applying the role to an installed operator"
helm upgrade simplyblock-operator simplyblock/simplyblock-operator -n simplyblock -f values-eks.yaml
```

A cluster deployed before the role was set picks it up on the next `helm upgrade`: the operator keeps the annotation
in sync with the value on every reconcile, so no manual annotation is needed. A pod already running when the
annotation changes keeps the credentials it started with, though, since EKS's pod-identity webhook injects them only
when a pod is admitted. The control plane pods are rolled out by the operator when the role changes. Storage node
pods are not restarted, since a restart interrupts the data path. Each storage cluster records an `EKSRoleChanged`
event instead, and a [rolling restart](../operations/cluster/rolling-restart.md) applies the role. Then the
`StorageCluster`'s backup store names `ProviderChain` instead of a Secret:

```yaml title="Backup store authenticating through the EKS role"
spec:
  backup:
    endpoint: https://s3.<REGION>.amazonaws.com
    bucket: <BUCKET_NAME>
    region: <REGION>
    credentials:
      source: ProviderChain
```

No `credentialsSecretRef`, and no Secret, is needed anywhere in the namespace.

## Installation

The Simplyblock Operator is installed with Helm and one values file. The file places every simplyblock component on
its node group and lets it tolerate that group's taint. The operator runs with the control plane on the control
plane node group. The CSI controller runs on the untainted system node group and needs no placement. The general
procedure is described in [Install Simplyblock Operator](k8s-control-plane.md) and [Create a Storage Cluster](k8s-storage-plane.md).

A dedicated network interface for the storage traffic, a second ENI on each storage node, is described in
[Storage Network on Amazon EKS](storage-network/amazon-eks.md).

### Helm Values

```yaml title="values-eks.yaml"
controlplane:
  # The operator and every control plane pod, FoundationDB and Prometheus
  # included, run on the control plane node group. The add-ons the operator
  # installs for the control plane take the same tolerations.
  nodeSelector:
    create: true
    key: sb-role
    value: controlplane
  tolerations:
    create: true
    list:
      - key: simplyblock.io/role
        operator: Equal
        value: controlplane
        effect: NoSchedule
  local:
    # IAM role for keyless backups to S3 (see "Keyless S3 Backup Credentials").
    # Empty: no role. Backups then use a credentials Secret, or are not set up.
    eksRoleARN: ""

driver:
  # The CSI node plugin runs on every node that mounts volumes, the tainted
  # client nodes included.
  tolerations:
    - operator: Exists

# The initial discovery run, restricted to the storage node group. It writes
# the draft discovered-cluster-a.
discovery:
  enabled: true
  name: cluster-a
  nodeSelector:
    sb-role: storage-a
  tolerations:
    - key: storage.simplyblock.io/dedicated
      operator: Equal
      value: "true"
      effect: NoSchedule
```

With operator 26.4.0-beta4 and earlier, `controlplane.storageclass.name: ebs-gp3` is added under `controlplane` (see
[Storage for the Control Plane](#storage-for-the-control-plane)).

### Installing the Operator

```bash title="Installing the operator with the EKS values"
helm repo add simplyblock https://install.simplyblock.io/helm
helm repo update
helm install simplyblock-operator simplyblock/simplyblock-operator -n simplyblock --create-namespace -f values-eks.yaml
```

```bash title="Following the control plane"
kubectl -n simplyblock get controlplane simplyblock -w
```

The control plane moves through `Installing` and reaches `Available` after a few minutes. Before its first step, the
operator installs what the control plane needs and the cluster lacks (see
[Storage for the Control Plane](#storage-for-the-control-plane)). A control plane that stays in `Installing` names
the reason in its message:

```bash title="Reading why the control plane waits"
kubectl -n simplyblock get controlplane simplyblock -o jsonpath="{.status.message}"
kubectl -n simplyblock get events --field-selector involvedObject.kind=ControlPlane
```

## Referring to the Taint During the Storage Cluster Deployment

A storage cluster is created from a discovery run, which writes a draft `ClusterDeploymentConfig`. The probe pods of
the run are pinned to their nodes, which bypasses the scheduler but not the taints. A run that does not tolerate the
taint of the storage node group therefore finds no workers.

The taint is stated once, in the tolerations of the discovery run. The run carries them into the draft
(`spec.cluster.tolerations`), and from there they reach the storage node DaemonSet of the cluster.

### The First Storage Cluster

The initial discovery run is configured with `discovery.nodeSelector` and `discovery.tolerations` in
`values-eks.yaml`. After the control plane becomes `Available`, the operator starts the run and writes the draft
`discovered-cluster-a`.

```bash title="Following the initial discovery"
kubectl -n simplyblock get operatorops cluster-a -w
kubectl -n simplyblock get clusterdeploymentconfig
```

The run moves through `Inspecting`, `Probing`, and `Writing`, and ends in the phase `Succeeded`.

### Additional Storage Clusters

Every further storage cluster gets its own node group, added to `cluster.yaml` like `storage-a` with its own label,
and its own discovery run, an `OperatorOps` resource with the action `Discover`.

```yaml title="discover-cluster-b.yaml"
apiVersion: storage.simplyblock.io/v1alpha2
kind: OperatorOps
metadata:
  name: discover-cluster-b
  namespace: simplyblock
spec:
  action: Discover
  discover:
    configName: cluster-b
    nodeSelector:
      sb-role: storage-b
    tolerations:
      - key: storage.simplyblock.io/dedicated
        operator: Equal
        value: "true"
        effect: NoSchedule
```

```bash title="Running the discovery"
kubectl apply -f discover-cluster-b.yaml
kubectl -n simplyblock get operatorops discover-cluster-b -w
```

### Reviewing and Approving the Draft

The draft lists the workers of the storage node group, their NVMe instance storage, and the tolerations of the run.

```bash title="Reading the draft and the reasons for its values"
kubectl -n simplyblock get clusterdeploymentconfig discovered-cluster-a -o yaml
kubectl -n simplyblock get events --field-selector involvedObject.kind=OperatorOps,involvedObject.name=cluster-a
```

The following draft is an example for three `m6id.2xlarge` storage nodes. The device addresses, the worker names, and
the sizes differ on every cluster.

```yaml title="Example of a draft written for a tainted storage node group"
apiVersion: storage.simplyblock.io/v1alpha2
kind: ClusterDeploymentConfig
metadata:
  labels:
    storage.simplyblock.io/component: nodeprobe
    storage.simplyblock.io/nodeprobe-run: cluster-a
  name: discovered-cluster-a
  namespace: simplyblock
spec:
  approved: false
  cluster:
    enableDriveFormat: true
    maxSubsystemCount: 30
    name: discovered-cluster-a-cluster
    network:
      spdkOnHostNetwork: true
    stripe:
      dataChunks: 1
      parityChunks: 1
    tolerations:
      - effect: NoSchedule
        key: storage.simplyblock.io/dedicated
        operator: Equal
        value: "true"
    vcpuCount: 5
  environment: EKS
  hostOS:
    distro: amzn
    family: RedHat
  nodeSets:
    - groups:
        - devices:
            nvme:
              - 0000:00:1f.0
          mgmtInterface: ens5
          name: group-1-nvme-1x474G
          workers:
            - ip-192-168-20-206.eu-central-1.compute.internal
            - ip-192-168-4-223.eu-central-1.compute.internal
            - ip-192-168-8-222.eu-central-1.compute.internal
      name: discovered
```

The values to check before the approval:

| Field                      | Check                                                                                                                                                                      |
|----------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `spec.cluster.tolerations` | The taint of the storage node group. Without it, the storage node pods are not scheduled.                                                                                  |
| `workers`                  | Exactly the nodes of the storage node group.                                                                                                                               |
| `devices`                  | The NVMe instance storage. The boot disk is a mounted EBS volume and does not appear, but a blank, unmounted EBS volume is proposed (see below).                           |
| `spec.cluster.vcpuCount`   | See [vCPU Count](k8s-storage-plane.md#vcpu-count). It cannot be changed after the approval.                                                                                |
| `spec.cluster.network`     | `spdkOnHostNetwork` on the primary ENI. A second ENI for storage is set up as in [Storage Network on Amazon EKS](storage-network/amazon-eks.md). Fixed after the approval. |

The events of the run explain each drafted value, one event per value.

An additional EBS volume that is attached, unmounted, and blank is an NVMe controller like the instance storage, and
it is proposed. Instance storage reports the model `Amazon EC2 NVMe Instance Storage` and an EBS volume
`Amazon Elastic Block Store`. With `deviceFilter.pcieModel: Instance Storage` on the discovery run
(`discovery.deviceFilter.pcieModel` in the Helm values), the draft is kept to instance storage, since the filter
matches a case-insensitive substring of the model.

A value is corrected in the draft before the approval, for example, the vCPU count. The change is written to a file,
which works the same in bash and in PowerShell:

```yaml title="draft-vcpu.yaml"
spec:
  cluster:
    vcpuCount: 6
```

```bash title="Correcting a value of the draft"
kubectl -n simplyblock patch clusterdeploymentconfig discovered-cluster-a --type=merge --patch-file draft-vcpu.yaml
```

After the review, the draft is approved, and the operator creates the storage cluster.

```yaml title="draft-approve.yaml"
spec:
  approved: true
```

```bash title="Approving the draft"
kubectl -n simplyblock patch clusterdeploymentconfig discovered-cluster-a --type=merge --patch-file draft-approve.yaml
```

```bash title="Following the storage cluster"
kubectl -n simplyblock get storagecluster -w
kubectl -n simplyblock get storagenodes -o wide
```

The review, the approval, and the verification of the cluster are described in detail in
[Create a Storage Cluster](k8s-storage-plane.md#review-the-draft).

## Verifying the Placement

```bash title="Checking where the simplyblock pods run"
kubectl get pods -A -o wide
kubectl get nodes -L sb-role
```

The pods are expected on these node groups:

| Pods                                                                         | Node group    |
|------------------------------------------------------------------------------|---------------|
| CSI controller, cert-manager, EBS CSI controller, CoreDNS                    | System        |
| Simplyblock Operator, FoundationDB, management API, Prometheus, object store | Control plane |
| Storage node (SPDK) pods                                                     | Storage       |
| CSI node plugin                                                              | Every node    |

A pod in `Pending` names the reason in its events, usually a taint it does not tolerate or a missing node group:

```bash title="Reading why a pod is pending"
kubectl -n simplyblock describe pod <POD_NAME>
```

On the client nodes, the volumes are attached with native NVMe multipathing. How to check it is described in
[Node Images](#node-images).
