// SPDX-FileCopyrightText: 2026 simplyblock GmbH
// SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary

/*
 * Fault tolerance simulator (docs/architecture/fault-tolerance-simulator.md).
 *
 * Mounts on every <div class="sb-ftsim"> of a page. Racks of servers are split
 * into placement groups and failure domains; selecting a server, a rack, or a
 * domain fails it, and every placement group is assessed against the rules of
 * the documentation pages it links to:
 *
 * - activation minimums: docs/architecture/concepts/erasure-coding.md
 * - failure domains, the per-domain risk budget, and the balance rules:
 *   docs/architecture/concepts/failure-domains.md
 * - fault-tolerance tiers: docs/architecture/high-availability-fault-tolerance.md
 * - placement groups and the supercluster rollup:
 *   docs/architecture/concepts/placement-groups.md
 *
 * The model is a pure function of the configuration and the set of failed
 * servers (buildLayout, assessGroup, assessSupercluster); the view renders its
 * result and never decides anything itself.
 */
(function () {
  "use strict";

  // The erasure coding schemes the control plane supports.
  const SCHEMES = ["1+0", "1+1", "2+1", "4+1", "1+2", "2+2", "4+2"];

  // A cluster holds at most this many storage nodes.
  const MAX_CLUSTER_NODES = 32;

  const COLORS = [
    "#4fc3f7", "#ffb74d", "#ba68c8", "#81c784", "#f06292", "#fff176", "#4db6ac", "#a1887f",
    "#90a4ae", "#ff8a65", "#9575cd", "#dce775", "#64b5f6", "#e57373", "#aed581", "#ffd54f",
  ];

  const LAYOUTS = {
    // Each rack holds whole placement groups; the servers of a group are split
    // evenly into its failure domains.
    groupsInRack: "Racks hold placement groups",
    // Each rack is one failure domain, and its servers are dealt across all
    // placement groups, as a discovery run deals zones.
    rackIsDomain: "Racks are failure domains",
  };

  const DEFAULTS = {
    layout: "groupsInRack",
    racks: 4,
    serversPerRack: 8,
    groupsPerRack: 1,
    groups: 2,
    domainsPerGroup: 4,
    scheme: "2+1",
    ftt: 1,
  };

  const STATUS_LABEL = { ok: "online", warn: "degraded", bad: "suspended" };

  // ---------------------------------------------------------------- model --

  function parseScheme(scheme) {
    const [k, m] = scheme.split("+").map(Number);
    return { k, m };
  }

  function plural(count, word) {
    return `${count} ${word}${count === 1 ? "" : "s"}`;
  }

  function padded(number) {
    return String(number).padStart(2, "0");
  }

  /*
   * Lays the configuration out as racks of servers and placement groups of
   * failure domains. Every server carries the key of its failure domain, which
   * is what a domain chip fails.
   */
  function buildLayout(config) {
    const racks = [];
    const groups = [];
    const serverId = (rack, slot) => `r${rack + 1}-s${padded(slot + 1)}`;

    for (let r = 0; r < config.racks; r++) {
      racks.push({ index: r, name: `Rack ${r + 1}`, servers: [] });
    }

    if (config.layout === "groupsInRack") {
      const perRack = Math.min(config.groupsPerRack, config.serversPerRack);
      racks.forEach((rack) => {
        let slot = 0;
        for (let p = 0; p < perRack; p++) {
          const size = Math.floor(config.serversPerRack / perRack) + (p < config.serversPerRack % perRack ? 1 : 0);
          const domainCount = Math.min(config.domainsPerGroup, size);
          const suffix = perRack > 1 ? String.fromCharCode(97 + p) : "";
          const group = { index: groups.length, name: `pg-${rack.index + 1}${suffix}`, rack: rack.index, servers: [], domains: [] };
          for (let d = 0; d < domainCount; d++) {
            group.domains.push({ key: `${group.name}/fd${d + 1}`, label: `fd${d + 1}`, color: COLORS[d % COLORS.length] });
          }
          for (let i = 0; i < size; i++, slot++) {
            const domain = group.domains[Math.floor((i * domainCount) / size)];
            const server = { id: serverId(rack.index, slot), rack: rack.index, group, domain };
            group.servers.push(server);
            rack.servers.push(server);
          }
          groups.push(group);
        }
      });
    } else {
      const total = config.racks * config.serversPerRack;
      const count = Math.min(config.groups, total);
      for (let g = 0; g < count; g++) {
        groups.push({ index: g, name: `pg-${g + 1}`, rack: null, color: COLORS[g % COLORS.length], servers: [], domains: [] });
      }
      const rackDomains = racks.map((rack) => ({ key: `rack${rack.index + 1}`, label: rack.name, color: null }));
      racks.forEach((rack) => {
        for (let s = 0; s < config.serversPerRack; s++) {
          // Dealt globally, so that no group collects every rack's remainder.
          const group = groups[(rack.index * config.serversPerRack + s) % count];
          const domain = rackDomains[rack.index];
          const server = { id: serverId(rack.index, s), rack: rack.index, group, domain };
          if (!group.domains.includes(domain)) group.domains.push(domain);
          group.servers.push(server);
          rack.servers.push(server);
        }
      });
    }
    return { racks, groups };
  }

  // The smallest cluster a scheme activates with: k+1 storage nodes and at
  // least three, except for the one- and two-node edge topologies.
  function minimumNodes(size, k, m) {
    if (size === 1) return 1;
    if (size === 2 && k === 1 && m === 1) return 2;
    return Math.max(k + 1, 3);
  }

  /*
   * Assesses one placement group, which is one storage cluster.
   *
   * With more than one failure domain, the units of loss are domains,
   * otherwise single servers. A unit holds at most ceil((k+m) / units) chunks
   * of a stripe, and losing it spends that many of the m parity chunks; a
   * failure domain spends one per server down, up to that cap, so further
   * servers in a domain that has spent its share cost nothing. The group
   * stays available while the spent parity stays within m and no more units
   * are hit than its maximum fault tolerance (FTT) has failover paths for.
   */
  function assessGroup(group, config, failed) {
    const { k, m } = parseScheme(config.scheme);
    const width = k + m;
    const ftt = m === 0 ? 0 : m === 1 ? 1 : config.ftt;
    const size = group.servers.length;
    const findings = [];
    const notes = [];

    const minimum = minimumNodes(size, k, m);
    if (size < minimum) {
      findings.push(`${plural(size, "server")} cannot activate a ${config.scheme} cluster, which needs at least ${minimum}.`);
    }
    if (size > MAX_CLUSTER_NODES) {
      findings.push(`${size} servers exceed the limit of ${MAX_CLUSTER_NODES} storage nodes per cluster.`);
    }

    const sizes = group.domains.map((domain) => group.servers.filter((s) => s.domain === domain).length);
    let domainMode = group.domains.length > 1;
    if (domainMode) {
      const minimumDomains = Math.max(k + 1, 2);
      const spread = Math.max(...sizes) - Math.min(...sizes);
      if (group.domains.length < minimumDomains) {
        findings.push(`${group.domains.length} failure domains are fewer than the ${minimumDomains} a ${config.scheme} cluster needs to activate with failure domains. The group is assessed by servers.`);
        domainMode = false;
      } else if (spread > 1) {
        findings.push(`Failure domains differ by more than one host (${sizes.join("/")}). The group is assessed by servers.`);
        domainMode = false;
      } else {
        if (spread === 1) {
          notes.push(`Failure domains are uneven (${sizes.join("/")}). Activation requires equal domains; a cluster grown by expansion stays within one host per domain.`);
        }
        if (Math.min(...sizes) < 2) {
          notes.push("Every failure domain has to keep at least two hosts once the cluster holds data.");
        }
      }
    }

    const units = domainMode
      ? group.domains.map((domain) => group.servers.filter((s) => s.domain === domain))
      : group.servers.map((server) => [server]);
    const unitWord = domainMode ? "failure domain" : "server";
    const perUnit = Math.ceil(width / units.length);

    let tier;
    if (m === 0) tier = "none: the scheme has no parity";
    else if (units.length >= k + 2 * m) tier = "full, also while rebalancing";
    else if (units.length >= width) tier = "full once the rebalancing after an outage has completed";
    else tier = "partial, one failure until the cluster is expanded";

    const tolerated = m === 0 ? 0 : Math.min(Math.floor(m / perUnit), ftt);

    const lost = units.map((unit) => unit.filter((server) => failed.has(server.id)).length);
    const spent = lost.reduce((sum, down) => sum + (down === 0 ? 0 : domainMode ? Math.min(down, perUnit) : perUnit), 0);
    const hit = lost.filter((down) => down > 0).length;
    const down = lost.reduce((sum, value) => sum + value, 0);
    const exhausted = domainMode ? group.domains.filter((_, i) => lost[i] >= perUnit) : [];

    let status;
    let message;
    if (down === 0) {
      status = "ok";
      message = tolerated === 0
        ? `No failure is tolerated: the loss of any ${unitWord} suspends the cluster.`
        : `Tolerates the loss of ${plural(tolerated, unitWord)}.`;
    } else if (down === size || spent > m || hit > ftt) {
      status = "bad";
      if (down === size) message = "Every server is down.";
      else if (spent > m) message = `${spent} chunks of a stripe can be lost, more than the ${m} parity ${m === 1 ? "chunk" : "chunks"} of ${config.scheme}.`;
      else message = `${plural(hit, unitWord)} lost, more than the maximum fault tolerance of ${ftt}.`;
      message += " The cluster is suspended and its volumes are unavailable.";
    } else {
      status = "warn";
      const more = Math.max(0, Math.min(Math.floor((m - spent) / perUnit), ftt - hit));
      message = more > 0
        ? `Degraded. Tolerates the loss of ${plural(more, `more ${unitWord}`)}.`
        : `Degraded with no tolerance left: the loss of another ${unitWord} suspends the cluster.`;
      if (exhausted.length) {
        message += ` Further servers in ${exhausted.map((d) => d.label).join(", ")} cost nothing extra.`;
      }
    }

    // A domain that has spent its share matters only while the group still serves.
    const free = status === "warn" ? exhausted : [];
    return { size, sizes, domainMode, unitWord, tier, tolerated, status, message, findings, notes, free, ftt };
  }

  /*
   * Rolls the placement groups up into the supercluster. The groups share no
   * data, so a suspended group takes only its own volumes down, and the
   * supercluster's maximum fault tolerance is its weakest group's.
   */
  function assessSupercluster(layout, assessments) {
    const total = assessments.length;
    const suspended = layout.groups.filter((_, i) => assessments[i].status === "bad");
    const degraded = assessments.filter((a) => a.status === "warn").length;
    const servers = assessments.reduce((sum, a) => sum + a.size, 0);
    const serving = assessments.filter((a) => a.status !== "bad").reduce((sum, a) => sum + a.size, 0);
    const maxFaultTolerance = total ? Math.min(...assessments.map((a) => a.tolerated)) : 0;
    return { total, suspended, degraded, servers, serving, maxFaultTolerance };
  }

  // ----------------------------------------------------------------- view --

  function numberField(label, name, min, max) {
    return `
      <label class="sb-ftsim-field" data-field="${name}">
        <span>${label}</span>
        <input type="number" name="${name}" min="${min}" max="${max}" step="1">
      </label>`;
  }

  function selectField(label, name, options) {
    const items = options.map(([value, text]) => `<option value="${value}">${text}</option>`).join("");
    return `
      <label class="sb-ftsim-field" data-field="${name}">
        <span>${label}</span>
        <select name="${name}">${items}</select>
      </label>`;
  }

  function controlsMarkup() {
    return `
      <div class="sb-ftsim-controls">
        ${selectField("Layout", "layout", Object.entries(LAYOUTS))}
        ${numberField("Racks", "racks", 1, 12)}
        ${numberField("Servers per rack", "serversPerRack", 1, 32)}
        ${numberField("Placement groups per rack", "groupsPerRack", 1, 8)}
        ${numberField("Placement groups", "groups", 1, 16)}
        ${numberField("Failure domains per group", "domainsPerGroup", 1, 16)}
        ${selectField("Erasure coding", "scheme", SCHEMES.map((s) => [s, s]))}
        ${selectField("Max fault tolerance", "ftt", [["1", "1"], ["2", "2"]])}
      </div>
      <div class="sb-ftsim-actions">
        <button type="button" data-action="repair">Repair all</button>
        <button type="button" data-action="undo">Undo</button>
        <button type="button" data-action="server">Fail a random server</button>
        <button type="button" data-action="domain">Fail one domain per group</button>
        <button type="button" data-action="rack">Fail a random rack</button>
      </div>
      <p class="sb-ftsim-notice" hidden></p>
      <div class="sb-ftsim-summary"></div>
      <div class="sb-ftsim-racks"></div>
      <div class="sb-ftsim-groups"></div>`;
  }

  function serverMarkup(server, config, assessment, failed) {
    const down = failed.has(server.id);
    const byGroup = config.layout === "rackIsDomain";
    const tag = byGroup ? server.group.index + 1 : server.domain.label.replace("fd", "");
    const color = byGroup ? server.group.color : server.domain.color;
    const free = !down && assessment.free.includes(server.domain);
    const title = `${server.id}, ${server.group.name}, ${server.domain.label}${down ? ", failed" : ""}`;
    return `
      <button type="button" class="sb-ftsim-server" data-server="${server.id}" aria-pressed="${down}"
              data-down="${down}" data-free="${free}" title="${title}">
        <span class="sb-ftsim-tag" style="--tag:${color}">${tag}</span>
        <span class="sb-ftsim-name">${server.id}</span>
        <span class="sb-ftsim-dot" data-status="${assessment.status}"></span>
      </button>`;
  }

  function racksMarkup(layout, config, assessments, failed) {
    return layout.racks.map((rack) => {
      const dead = rack.servers.every((s) => failed.has(s.id));
      const rackButton = `<button type="button" data-rack="${rack.index}">${dead ? "Repair" : "Fail"} rack</button>`;
      let body;
      if (config.layout === "groupsInRack") {
        body = layout.groups.filter((g) => g.rack === rack.index).map((group) => {
          const a = assessments[group.index];
          return `
            <div class="sb-ftsim-block" data-status="${a.status}">
              <div class="sb-ftsim-block-head"><span>${group.name}</span><b>${STATUS_LABEL[a.status]}</b></div>
              ${group.servers.map((s) => serverMarkup(s, config, a, failed)).join("")}
            </div>`;
        }).join("");
      } else {
        body = `<div class="sb-ftsim-block">${rack.servers.map((s) => serverMarkup(s, config, assessments[s.group.index], failed)).join("")}</div>`;
      }
      return `
        <div class="sb-ftsim-rack" data-dead="${dead}">
          <div class="sb-ftsim-rack-head"><span>${rack.name}</span>${rackButton}</div>
          ${body}
        </div>`;
    }).join("");
  }

  function groupsMarkup(layout, assessments, failed) {
    return layout.groups.map((group) => {
      const a = assessments[group.index];
      const where = group.rack === null ? `${a.size} servers` : `rack ${group.rack + 1}, ${a.size} servers`;
      const chips = group.domains.map((domain, i) => {
        const servers = group.servers.filter((s) => s.domain === domain);
        const hit = servers.some((s) => failed.has(s.id));
        const color = domain.color ? `<i style="background:${domain.color}"></i>` : "";
        return `<button type="button" data-domain="${domain.key}" data-hit="${hit}">${color}${domain.label} \u00b7 ${a.sizes[i]}</button>`;
      }).join("");
      const notes = [
        ...a.findings.map((text) => `<p class="sb-ftsim-finding">${text}</p>`),
        ...a.notes.map((text) => `<p class="sb-ftsim-note">${text}</p>`),
      ].join("");
      return `
        <div class="sb-ftsim-card" data-status="${a.status}">
          <div class="sb-ftsim-card-head"><span><b>${group.name}</b> ${where}</span><em>${STATUS_LABEL[a.status]}</em></div>
          <p>${a.message}</p>
          <p class="sb-ftsim-tier">Assessed by ${a.unitWord}s. Fault-tolerance tier: ${a.tier}.</p>
          <div class="sb-ftsim-chips">${chips}</div>
          ${notes}
        </div>`;
    }).join("");
  }

  function summaryMarkup(layout, config, rollup, failed) {
    const { total, suspended, degraded } = rollup;
    let status = "ok";
    let headline = "All placement groups online";
    let detail = `The supercluster's maximum fault tolerance is ${rollup.maxFaultTolerance}, the lowest of its placement groups.`;
    if (suspended.length) {
      status = "bad";
      headline = suspended.length === total ? "Every placement group is suspended" : `${suspended.length} of ${plural(total, "placement group")} suspended`;
      detail = `Volumes placed in ${suspended.map((g) => g.name).join(", ")} are unavailable. The other placement groups keep serving, because no data is striped across placement groups.`;
    } else if (degraded) {
      status = "warn";
      headline = `${degraded} of ${plural(total, "placement group")} degraded`;
    }
    const figures = [
      [failed.size, "servers failed"],
      [`${total - suspended.length}/${total}`, "placement groups serving"],
      [`${rollup.servers ? Math.round((rollup.serving / rollup.servers) * 100) : 0}%`, "of servers in serving groups"],
      [config.scheme, `erasure coding, FTT ${parseScheme(config.scheme).m === 0 ? 0 : config.ftt}`],
    ];
    return `
      <div class="sb-ftsim-verdict" data-status="${status}">
        <div><strong>${headline}</strong><p>${detail}</p></div>
        <dl>${figures.map(([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
      </div>`;
  }

  // ----------------------------------------------------------- controller --

  function mount(root) {
    if (root.dataset.mounted) return;
    root.dataset.mounted = "true";
    root.innerHTML = controlsMarkup();

    const state = { config: { ...DEFAULTS }, failed: new Set(["r2-s03"]), history: [], layout: null };
    const control = (name) => root.querySelector(`[name="${name}"]`);
    const notice = root.querySelector(".sb-ftsim-notice");

    Object.keys(DEFAULTS).forEach((name) => { control(name).value = state.config[name]; });

    function readConfig() {
      const clamp = (name) => {
        const input = control(name);
        const value = parseInt(input.value, 10);
        return Number.isNaN(value) ? DEFAULTS[name] : Math.max(+input.min, Math.min(+input.max, value));
      };
      return {
        layout: control("layout").value,
        racks: clamp("racks"),
        serversPerRack: clamp("serversPerRack"),
        groupsPerRack: clamp("groupsPerRack"),
        groups: clamp("groups"),
        domainsPerGroup: clamp("domainsPerGroup"),
        scheme: control("scheme").value,
        ftt: Number(control("ftt").value),
      };
    }

    // FTT 2 needs two parity chunks: a stripe with one cannot lose two
    // chunks. Every supported k has a k+2 scheme to switch to. A new scheme
    // takes the CLI's default, min(parity chunks, 2), and FTT 1 can still be
    // chosen for a k+2 scheme afterward.
    function reconcileFtt(changed) {
      const { k, m } = parseScheme(control("scheme").value);
      let text = "";
      if (changed === "ftt" && control("ftt").value === "2" && m < 2) {
        control("scheme").value = `${k}+2`;
        text = `A maximum fault tolerance of 2 needs two parity chunks, so the scheme changed from ${k}+${m} to ${k}+2.`;
      } else if (changed === "scheme" && m < 2 && control("ftt").value === "2") {
        control("ftt").value = "1";
        text = `${k}+${m} has fewer than two parity chunks, so the maximum fault tolerance changed to 1.`;
      } else if (changed === "scheme" && m === 2 && control("ftt").value === "1") {
        control("ftt").value = "2";
        text = `The maximum fault tolerance changed to 2, the default for a scheme with two parity chunks.`;
      }
      notice.textContent = text;
      notice.hidden = !text;
    }

    function render() {
      const config = readConfig();
      state.config = config;
      root.dataset.layout = config.layout;

      const layout = buildLayout(config);
      state.layout = layout;
      const known = new Set(layout.racks.flatMap((rack) => rack.servers.map((s) => s.id)));
      state.failed = new Set([...state.failed].filter((id) => known.has(id)));

      const assessments = layout.groups.map((group) => assessGroup(group, config, state.failed));
      const rollup = assessSupercluster(layout, assessments);

      root.querySelector(".sb-ftsim-summary").innerHTML = summaryMarkup(layout, config, rollup, state.failed);
      root.querySelector(".sb-ftsim-racks").innerHTML = racksMarkup(layout, config, assessments, state.failed);
      root.querySelector(".sb-ftsim-groups").innerHTML = groupsMarkup(layout, assessments, state.failed);
    }

    function setFailed(ids, down) {
      state.history.push([...state.failed]);
      if (state.history.length > 100) state.history.shift();
      ids.forEach((id) => (down ? state.failed.add(id) : state.failed.delete(id)));
      render();
    }

    // Fails the servers, or repairs them when every one is already down.
    function toggle(ids) {
      setFailed(ids, !ids.every((id) => state.failed.has(id)));
    }

    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const allServers = () => state.layout.racks.flatMap((rack) => rack.servers);

    const actions = {
      repair: () => setFailed([...state.failed], false),
      undo: () => {
        if (!state.history.length) return;
        state.failed = new Set(state.history.pop());
        render();
      },
      server: () => {
        const up = allServers().filter((s) => !state.failed.has(s.id));
        if (up.length) setFailed([pick(up).id], true);
      },
      rack: () => setFailed(pick(state.layout.racks).servers.map((s) => s.id), true),
      domain: () => {
        const ids = state.layout.groups.flatMap((group) => {
          const domain = pick(group.domains);
          return group.servers.filter((s) => s.domain === domain).map((s) => s.id);
        });
        setFailed(ids, true);
      },
    };

    root.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button || !root.contains(button)) return;
      const { server, rack, domain, action } = button.dataset;
      if (server) toggle([server]);
      else if (rack) toggle(state.layout.racks[Number(rack)].servers.map((s) => s.id));
      else if (domain) toggle(allServers().filter((s) => s.domain.key === domain).map((s) => s.id));
      else if (action) actions[action]();
    });

    root.addEventListener("change", (event) => {
      if (!event.target.name) return;
      reconcileFtt(event.target.name);
      render();
    });
    root.addEventListener("input", (event) => {
      if (event.target.type === "number") render();
    });

    render();
  }

  function mountAll() {
    document.querySelectorAll(".sb-ftsim").forEach(mount);
  }

  // Material's instant navigation replaces the page without a load event.
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(mountAll);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAll);
  } else {
    mountAll();
  }
})();
