/* EV Charging Station Scheduling & Grid Loading Optimization Engine */

const BASE_LOAD_PROFILE = [
  125, 115, 110, 108, 114, 130, 158, 185, 205, 215, 210, 202,
  196, 198, 204, 218, 245, 288, 325, 336, 318, 275, 215, 160
];

// Normalized solar PV bell curve (peak = 1.0 at 12:00-13:00)
const PV_SHAPE = [
  0, 0, 0, 0, 0, 0.02, 0.12, 0.30, 0.52, 0.72, 0.88, 0.98,
  1.00, 0.96, 0.84, 0.66, 0.42, 0.18, 0.03, 0, 0, 0, 0, 0
];

// Time-of-Use Electricity Tariff (₹/kWh)
const TOU_TARIFF = [
  4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0,
  7.0, 7.0, 7.0, 7.0, 7.0, 11.5, 11.5, 11.5, 11.5, 11.5, 4.5, 4.5
];

// Deterministic default EV templates (extended/sliced to N EVs)
const EV_TEMPLATES = [
  { name: "EV-01 (Sedan)", arr: 18, dep: 7, energy: 44 },
  { name: "EV-02 (SUV)", arr: 19, dep: 7, energy: 52 },
  { name: "EV-03 (Hatch)", arr: 17, dep: 6, energy: 32 },
  { name: "EV-04 (Van)", arr: 9, dep: 17, energy: 36 },
  { name: "EV-05 (Sedan)", arr: 18, dep: 8, energy: 40 },
  { name: "EV-06 (SUV)", arr: 20, dep: 6, energy: 48 },
  { name: "EV-07 (Commuter)", arr: 8, dep: 16, energy: 28 },
  { name: "EV-08 (Taxi)", arr: 21, dep: 5, energy: 45 },
  { name: "EV-09 (Sedan)", arr: 18, dep: 7, energy: 38 },
  { name: "EV-10 (SUV)", arr: 19, dep: 8, energy: 54 },
  { name: "EV-11 (Courier)", arr: 10, dep: 18, energy: 34 },
  { name: "EV-12 (Hatch)", arr: 17, dep: 7, energy: 30 },
  { name: "EV-13 (Fleet)", arr: 22, dep: 6, energy: 46 },
  { name: "EV-14 (Sedan)", arr: 18, dep: 6, energy: 42 },
  { name: "EV-15 (Commuter)", arr: 9, dep: 16, energy: 26 },
  { name: "EV-16 (SUV)", arr: 19, dep: 7, energy: 50 },
  { name: "EV-17 (Hatch)", arr: 20, dep: 8, energy: 34 },
  { name: "EV-18 (Van)", arr: 21, dep: 6, energy: 44 }
];

const MODE_NAMES = {
  uncoordinated: "Uncoordinated (Plug & Charge)",
  tou: "Time-of-Use (TOU) Tariff",
  valley: "Valley-Filling (Quadratic)",
  peakshave: "Peak-Shaving + PV/BESS"
};

let state = {
  mode: "uncoordinated",
  lastSmartMode: "valley",
  currentHour: 18,
  playing: false,
  playTimer: null,
  selectedBay: 0, // 0..5
  switches: {
    grid: true,
    pv: true,
    bess: true,
    ocpp: false
  },
  params: {
    numEvs: 12,
    xfmrLimit: 400,
    chargerKw: 22,
    pvCap: 60,
    bessCap: 80
  },
  fleet: [],
  simResult: null,
  observations: []
};

function buildWindowHours(arr, dep) {
  const hours = [];
  let h = arr;
  let guard = 0;
  while (h !== dep && guard < 24) {
    hours.push(h);
    h = (h + 1) % 24;
    guard++;
  }
  return hours;
}

function buildFleet(numEvs, randomize = false) {
  const fleet = [];
  for (let i = 0; i < numEvs; i++) {
    let tpl;
    if (!randomize && i < EV_TEMPLATES.length) {
      tpl = { ...EV_TEMPLATES[i] };
    } else {
      const profiles = [
        { arrRange: [17, 20], depRange: [6, 8], eRange: [30, 54] },
        { arrRange: [8, 11], depRange: [15, 18], eRange: [22, 38] },
        { arrRange: [20, 22], depRange: [5, 7], eRange: [32, 50] }
      ];
      const p = profiles[i % profiles.length];
      const arr = p.arrRange[0] + Math.floor(Math.random() * (p.arrRange[1] - p.arrRange[0] + 1));
      const dep = p.depRange[0] + Math.floor(Math.random() * (p.depRange[1] - p.depRange[0] + 1));
      const energy = p.eRange[0] + Math.floor(Math.random() * (p.eRange[1] - p.eRange[0] + 1));
      tpl = {
        name: `EV-${String(i + 1).padStart(2, "0")}`,
        arr,
        dep,
        energy
      };
    }
    const windowHours = buildWindowHours(tpl.arr, tpl.dep);
    const avail = new Array(24).fill(false);
    windowHours.forEach((hr) => { avail[hr] = true; });
    fleet.push({
      id: i,
      bay: i % 6,
      name: tpl.name,
      arr: tpl.arr,
      dep: tpl.dep,
      energyReq: tpl.energy,
      windowHours,
      avail
    });
  }
  return fleet;
}

function runSimulation() {
  const { numEvs, xfmrLimit, chargerKw, pvCap, bessCap } = state.params;
  const effectivePv = state.switches.pv ? pvCap : 0;
  const effectiveBess = state.switches.bess ? bessCap : 0;

  const baseLoad = BASE_LOAD_PROFILE.slice();
  const pvGen = PV_SHAPE.map((s) => +(s * effectivePv).toFixed(2));
  const evSchedule = state.fleet.map(() => new Array(24).fill(0));
  const bessDispatch = new Array(24).fill(0); // + discharge, - charge
  const bessSocPct = new Array(24).fill(50);

  if (!state.switches.grid) {
    // Grid feeder open: zero grid supply, EVs cannot draw unless covered locally
    return finalizeMetrics(baseLoad, pvGen, evSchedule, bessDispatch, bessSocPct, xfmrLimit);
  }

  const mode = state.switches.ocpp ? state.mode : "uncoordinated";

  if (mode === "uncoordinated") {
    for (let i = 0; i < state.fleet.length; i++) {
      let rem = state.fleet[i].energyReq;
      for (const t of state.fleet[i].windowHours) {
        if (rem <= 1e-6) break;
        const p = Math.min(chargerKw, rem);
        evSchedule[i][t] = p;
        rem -= p;
      }
    }
  } else if (mode === "tou") {
    // Sort available slots by TOU tariff ascending, respecting transformer limit if possible
    const evLoad = new Array(24).fill(0);
    for (let i = 0; i < state.fleet.length; i++) {
      let rem = state.fleet[i].energyReq;
      const sortedSlots = state.fleet[i].windowHours.slice().sort((a, b) => {
        if (TOU_TARIFF[a] !== TOU_TARIFF[b]) return TOU_TARIFF[a] - TOU_TARIFF[b];
        return a - b;
      });
      for (const t of sortedSlots) {
        if (rem <= 1e-6) break;
        // Pure TOU switches on when cheap without full grid-coordination -> demonstrates rebound peak
        const p = Math.min(chargerKw, rem);
        evSchedule[i][t] = p;
        evLoad[t] += p;
        rem -= p;
      }
    }
  } else {
    // Mode 3 ("valley") and Mode 4 ("peakshave"): Gauss-Seidel Convex Quadratic Water-Filling
    const netBase = baseLoad.map((b, t) => b - pvGen[t]);
    const aggEv = new Array(24).fill(0);

    // Initialize feasibility: cap EV power at each slot by chargerKw and available xfmr headroom
    for (let iter = 0; iter < 30; iter++) {
      for (let i = 0; i < state.fleet.length; i++) {
        const ev = state.fleet[i];
        // Remove EV i's current contribution
        for (const t of ev.windowHours) {
          aggEv[t] -= evSchedule[i][t];
          evSchedule[i][t] = 0;
        }

        // Compute upper bound per slot respecting transformer capacity
        const maxAlloc = {};
        let maxPossible = 0;
        for (const t of ev.windowHours) {
          const headroom = Math.max(0, xfmrLimit - (netBase[t] + aggEv[t]));
          const cap = Math.min(chargerKw, headroom);
          maxAlloc[t] = cap;
          maxPossible += cap;
        }

        const targetEnergy = Math.min(ev.energyReq, maxPossible);
        if (targetEnergy > 1e-6) {
          // Binary search water-level lambda
          let lo = -500;
          let hi = xfmrLimit + 500;
          for (let bs = 0; bs < 36; bs++) {
            const mid = 0.5 * (lo + hi);
            let sum = 0;
            for (const t of ev.windowHours) {
              const other = netBase[t] + aggEv[t];
              const p = Math.max(0, Math.min(maxAlloc[t], mid - other));
              sum += p;
            }
            if (sum < targetEnergy) lo = mid;
            else hi = mid;
          }
          const lam = 0.5 * (lo + hi);
          for (const t of ev.windowHours) {
            const other = netBase[t] + aggEv[t];
            const p = Math.max(0, Math.min(maxAlloc[t], lam - other));
            evSchedule[i][t] = p;
            aggEv[t] += p;
          }
        }
      }
    }

    // Mode 4: Add Stationary BESS Peak-Shaving Dispatch
    if (mode === "peakshave" && effectiveBess > 0) {
      const preBessLoad = baseLoad.map((b, t) => b + aggEv[t] - pvGen[t]);
      const avgTarget = preBessLoad.reduce((a, b) => a + b, 0) / 24;
      const minSoc = 0.10 * effectiveBess;
      const maxSoc = 0.95 * effectiveBess;
      const maxInvKw = Math.max(15, effectiveBess * 0.5); // 0.5C inverter
      let soc = 0.50 * effectiveBess;

      // Two-pass greedy valley-charge / peak-shave simulation
      for (let t = 0; t < 24; t++) {
        const net = preBessLoad[t];
        let pBess = 0;
        if (net > Math.min(xfmrLimit * 0.88, avgTarget + 20) && soc > minSoc) {
          // Discharge to shave peak
          const needed = net - Math.min(xfmrLimit * 0.85, avgTarget + 10);
          pBess = Math.min(maxInvKw, needed, soc - minSoc);
          soc -= pBess;
        } else if (net < avgTarget - 10 && soc < maxSoc) {
          // Charge during valley or PV surplus
          const headroom = Math.min(avgTarget - net, xfmrLimit * 0.92 - net);
          if (headroom > 0) {
            pBess = -Math.min(maxInvKw, headroom, maxSoc - soc);
            soc -= pBess; // subtracting negative adds to SoC
          }
        }
        bessDispatch[t] = pBess;
        bessSocPct[t] = (soc / effectiveBess) * 100;
      }
    }
  }

  return finalizeMetrics(baseLoad, pvGen, evSchedule, bessDispatch, bessSocPct, xfmrLimit);
}

function finalizeMetrics(baseLoad, pvGen, evSchedule, bessDispatch, bessSocPct, xfmrLimit) {
  const evHourly = new Array(24).fill(0);
  const totalLoad = new Array(24).fill(0);
  const vpu = new Array(24).fill(1.0);
  const tempC = new Array(24).fill(35);

  let totalCost = 0;
  let unmetKwh = 0;
  let overloadHours = 0;

  for (let i = 0; i < state.fleet.length; i++) {
    let delivered = 0;
    for (let t = 0; t < 24; t++) {
      const p = evSchedule[i][t];
      evHourly[t] += p;
      delivered += p;
      totalCost += p * TOU_TARIFF[t];
    }
    unmetKwh += Math.max(0, state.fleet[i].energyReq - delivered);
  }

  let peakLoad = 0;
  let sumLoad = 0;
  let minVpu = 1.2;

  for (let t = 0; t < 24; t++) {
    if (!state.switches.grid) {
      totalLoad[t] = 0;
      vpu[t] = 0;
      tempC[t] = 28;
      minVpu = 0;
      continue;
    }
    const net = Math.max(0, baseLoad[t] + evHourly[t] - pvGen[t] - bessDispatch[t]);
    totalLoad[t] = net;
    if (net > peakLoad) peakLoad = net;
    sumLoad += net;
    if (net > xfmrLimit) overloadHours++;

    const ratio = net / xfmrLimit;
    const v = Math.max(0.82, +(1.02 - 0.065 * ratio).toFixed(3));
    vpu[t] = v;
    if (v < minVpu) minVpu = v;
    tempC[t] = +(30 + 48 * Math.pow(ratio, 1.6)).toFixed(1);
  }

  const avgLoad = sumLoad / 24;
  const loadFactor = peakLoad > 0 ? avgLoad / peakLoad : 0;
  const par = avgLoad > 0 ? peakLoad / avgLoad : 0;

  return {
    baseLoad,
    pvGen,
    evSchedule,
    evHourly,
    bessDispatch,
    bessSocPct,
    totalLoad,
    vpu,
    tempC,
    metrics: {
      peakLoad,
      avgLoad,
      loadFactor,
      par,
      overloadHours,
      totalCost,
      minVpu,
      unmetKwh
    }
  };
}

function updateUI() {
  const res = state.simResult;
  const h = state.currentHour;
  const xfmrLimit = state.params.xfmrLimit;

  const gridKw = res.totalLoad[h];
  const baseKw = res.baseLoad[h];
  const pvKw = res.pvGen[h];
  const evKw = res.evHourly[h];
  const bessKw = res.bessDispatch[h];
  const loadPct = state.switches.grid ? (gridKw / xfmrLimit) * 100 : 0;

  // Update mode badge
  const tariffPeriod = TOU_TARIFF[h] >= 11 ? "Peak Tariff" : (TOU_TARIFF[h] <= 5 ? "Off-Peak Tariff" : "Mid-Peak Tariff");
  document.getElementById("mode-badge").textContent = `Active Hour: ${String(h).padStart(2, "0")}:00 (${tariffPeriod})`;
  document.getElementById("hour-slider").value = h;
  document.getElementById("hour-display").textContent = `${String(h).padStart(2, "0")}:00`;

  // Update SVG Schematic Telemetry
  document.getElementById("svg-grid-kw").textContent = `${gridKw.toFixed(1)} kW`;
  document.getElementById("svg-xfmr-cap").textContent = `Cap: ${xfmrLimit} kW`;
  document.getElementById("svg-xfmr-temp").textContent = `Temp: ${res.tempC[h]} °C`;
  document.getElementById("svg-load-pct").textContent = `${loadPct.toFixed(1)}%`;
  document.getElementById("svg-hour").textContent = `${String(h).padStart(2, "0")}:00`;
  document.getElementById("svg-vpu").textContent = state.switches.grid ? `${res.vpu[h].toFixed(3)} p.u.` : "0.000 p.u.";
  document.getElementById("svg-vpu").setAttribute("fill", res.vpu[h] < 0.95 ? "#f87171" : "#4ade80");
  document.getElementById("svg-tariff").textContent = `₹${TOU_TARIFF[h].toFixed(1)}/kWh`;
  document.getElementById("svg-ev-total").textContent = `${evKw.toFixed(1)} kW`;

  document.getElementById("svg-base-kw").textContent = `${baseKw.toFixed(1)} kW`;
  document.getElementById("svg-pv-cap").textContent = `Installed: ${state.params.pvCap} kWp`;
  document.getElementById("svg-pv-kw").textContent = `${pvKw.toFixed(1)} kW`;

  const bessDisplayCap = state.switches.bess ? state.params.bessCap : 0;
  document.getElementById("svg-bess-soc").textContent = `SoC: ${res.bessSocPct[h].toFixed(0)}% (${bessDisplayCap} kWh)`;
  if (Math.abs(bessKw) < 0.1) {
    document.getElementById("svg-bess-kw").textContent = `0.0 kW (Idle)`;
  } else if (bessKw > 0) {
    document.getElementById("svg-bess-kw").textContent = `+${bessKw.toFixed(1)} kW (Dischg)`;
  } else {
    document.getElementById("svg-bess-kw").textContent = `${bessKw.toFixed(1)} kW (Chg)`;
  }

  // Rotate analog transformer loading needle (-90 deg at 0%, +90 deg at 130%)
  const deg = Math.max(-90, Math.min(95, -90 + (loadPct / 130) * 180));
  document.getElementById("load-needle").style.transform = `rotate(${deg.toFixed(1)}deg)`;

  // Update Switch visuals & flow animation
  updateSwitchGraphic("sw-grid", "sw-grid-txt", state.switches.grid, "GRID ON", "GRID OFF", "#16a34a", "#dc2626");
  updateSwitchGraphic("sw-pv", "sw-pv-txt", state.switches.pv && state.params.pvCap > 0, "PV ON", "PV OFF", "#16a34a", "#64748b");
  updateSwitchGraphic("sw-bess", "sw-bess-txt", state.switches.bess && state.params.bessCap > 0, "BESS ON", "BESS OFF", "#16a34a", "#64748b");
  updateSwitchGraphic(
    "sw-ocpp",
    "sw-ocpp-txt",
    state.switches.ocpp,
    `SMART OCPP: ${MODE_NAMES[state.mode].toUpperCase()}`,
    "SMART OCPP: BYPASSED (UNCOORDINATED)",
    "#2563eb",
    "#b91c1c"
  );

  setFlowActive("line-grid-xfmr", state.switches.grid && gridKw > 1);
  setFlowActive("line-xfmr-bus", state.switches.grid && gridKw > 1);
  setFlowActive("line-bus-base", state.switches.grid && baseKw > 1);
  setFlowActive("line-pv-bus", state.switches.grid && pvKw > 0.5);
  setFlowActive("line-bess-bus", state.switches.grid && Math.abs(bessKw) > 0.5);
  setFlowActive("line-bus-ev", state.switches.grid && evKw > 0.5);

  // Render 6 EV Charging Bays on SVG
  renderBays(res, h);

  // Update KPI Cards & Status Banner
  const m = res.metrics;
  const peakEl = document.getElementById("kpi-peak");
  peakEl.textContent = `${m.peakLoad.toFixed(1)} kW`;
  peakEl.className = `kpi-val ${m.peakLoad > xfmrLimit ? "danger" : (m.peakLoad > 0.85 * xfmrLimit ? "warn" : "ok")}`;

  const lfEl = document.getElementById("kpi-lf");
  lfEl.textContent = m.loadFactor.toFixed(2);
  lfEl.className = `kpi-val ${m.loadFactor >= 0.72 ? "ok" : (m.loadFactor >= 0.60 ? "warn" : "danger")}`;

  const ovEl = document.getElementById("kpi-overload");
  ovEl.textContent = `${m.overloadHours} hrs`;
  ovEl.className = `kpi-val ${m.overloadHours === 0 ? "ok" : "danger"}`;

  document.getElementById("kpi-cost").textContent = `₹${Math.round(m.totalCost).toLocaleString()}`;

  const vminEl = document.getElementById("kpi-vmin");
  vminEl.textContent = `${m.minVpu.toFixed(3)} p.u.`;
  vminEl.className = `kpi-val ${m.minVpu >= 0.95 ? "ok" : "danger"}`;

  const unmetEl = document.getElementById("kpi-unmet");
  unmetEl.textContent = `${m.unmetKwh.toFixed(1)} kWh`;
  unmetEl.className = `kpi-val ${m.unmetKwh < 1 ? "ok" : "warn"}`;

  const banner = document.getElementById("status-banner");
  if (!state.switches.grid) {
    banner.className = "status-banner overload";
    banner.textContent = "Grid Feeder Breaker OPEN — Station De-energized";
  } else if (loadPct > 100) {
    banner.className = "status-banner overload";
    banner.textContent = `OVERLOAD ALERT at ${String(h).padStart(2, "0")}:00 (${loadPct.toFixed(1)}% of ${xfmrLimit} kW)`;
  } else if (loadPct > 85) {
    banner.className = "status-banner warn";
    banner.textContent = `High Loading Warning at ${String(h).padStart(2, "0")}:00 (${loadPct.toFixed(1)}%)`;
  } else if (m.overloadHours > 0) {
    banner.className = "status-banner warn";
    banner.textContent = `Hour ${String(h).padStart(2, "0")}:00 Safe, but ${m.overloadHours} Overload Hr(s) in 24h Cycle`;
  } else {
    banner.className = "status-banner safe";
    banner.textContent = `Optimal Safe Operation (${loadPct.toFixed(1)}% loading, 0 Overload Hrs)`;
  }

  document.getElementById("chart-peak-note").textContent =
    `Peak: ${m.peakLoad.toFixed(1)} kW | Limit: ${xfmrLimit} kW`;

  updateBayInspector();
  drawLoadChart();
  drawScheduleChart();
}

function updateSwitchGraphic(groupId, textId, isOn, onText, offText, onColor, offColor) {
  const g = document.getElementById(groupId);
  const t = document.getElementById(textId);
  const rect = g.querySelector("rect.sw-box");
  rect.setAttribute("fill", isOn ? onColor : offColor);
  t.textContent = isOn ? onText : offText;
}

function setFlowActive(lineId, active) {
  const el = document.getElementById(lineId);
  if (active) el.classList.remove("paused");
  else el.classList.add("paused");
}

function renderBays(res, h) {
  const container = document.getElementById("bays-container");
  container.innerHTML = "";
  let activeBays = 0;

  for (let b = 0; b < 6; b++) {
    const bayEvs = state.fleet.filter((ev) => ev.bay === b);
    let bayKw = 0;
    let bayReq = 0;
    let bayDelivered = 0;
    let anyParked = false;

    bayEvs.forEach((ev) => {
      bayKw += res.evSchedule[ev.id][h];
      if (ev.avail[h]) anyParked = true;
      bayReq += ev.energyReq;
      for (let t = 0; t <= h; t++) {
        bayDelivered += res.evSchedule[ev.id][t];
      }
    });

    if (bayKw > 0.2) activeBays++;
    const socPct = bayReq > 0 ? Math.min(100, Math.round((bayDelivered / bayReq) * 100)) : 0;
    const x = b * 146;
    const isSelected = state.selectedBay === b;
    const statusColor = bayKw > 0.2 ? "#16a34a" : (anyParked ? "#f59e0b" : "#94a3b8");
    const statusLabel = bayKw > 0.2 ? "CHARGING" : (anyParked ? "WAITING" : "EMPTY");

    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "bay-group");
    g.setAttribute("transform", `translate(${x}, 0)`);
    g.onclick = () => {
      state.selectedBay = b;
      updateBayInspector();
      renderBays(state.simResult, state.currentHour);
    };

    g.innerHTML = `
      <rect class="bay-frame" x="0" y="0" width="136" height="98" rx="8"
        fill="${isSelected ? "#eff6ff" : "#f8fafc"}"
        stroke="${isSelected ? "#2563eb" : "#cbd5e1"}"
        stroke-width="${isSelected ? "2.5" : "1.5"}"/>
      <rect x="0" y="0" width="136" height="22" rx="8" fill="#1e293b"/>
      <text x="68" y="15" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">BAY ${b + 1} (${bayEvs.length} EV)</text>
      <circle cx="18" cy="36" r="5" fill="${statusColor}"/>
      <text x="28" y="40" font-size="10.5" font-weight="800" fill="${statusColor}">${statusLabel}</text>
      <text x="68" y="60" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">${bayKw.toFixed(1)} kW</text>
      <rect x="12" y="70" width="112" height="10" rx="5" fill="#e2e8f0"/>
      <rect x="12" y="70" width="${Math.max(4, (112 * socPct) / 100)}" height="10" rx="5" fill="${bayKw > 0.2 ? "#2563eb" : "#38bdf8"}"/>
      <text x="68" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">Cumul. Delivery: ${socPct}%</text>
    `;
    container.appendChild(g);
  }

  document.getElementById("svg-station-summary").textContent = `Active Bays: ${activeBays} / 6`;
  document.getElementById("svg-fleet-summary").textContent = `Fleet Size: ${state.fleet.length} EVs (${state.params.chargerKw} kW/bay)`;
}

function updateBayInspector() {
  const b = state.selectedBay;
  const h = state.currentHour;
  const res = state.simResult;
  const bayEvs = state.fleet.filter((ev) => ev.bay === b);

  const lines = bayEvs.map((ev) => {
    const curP = res.evSchedule[ev.id][h];
    const totalDeliv = res.evSchedule[ev.id].reduce((a, c) => a + c, 0);
    return `<div style="margin-top:4px; padding-top:4px; border-top:1px dashed #cbd5e1;">
      <strong>${ev.name}</strong> | Window: ${String(ev.arr).padStart(2, "0")}:00&ndash;${String(ev.dep).padStart(2, "0")}:00<br>
      Req: ${ev.energyReq} kWh | Scheduled: ${totalDeliv.toFixed(1)} kWh | Now (${String(h).padStart(2, "0")}:00): <strong>${curP.toFixed(1)} kW</strong>
    </div>`;
  });

  document.getElementById("bay-inspector").innerHTML =
    `<strong>Bay ${b + 1} Inspector</strong> (${bayEvs.length} assigned EV${bayEvs.length === 1 ? "" : "s"})` +
    (lines.length ? lines.join("") : "<br>No EVs assigned to this bay.");
}

function drawLoadChart() {
  const canvas = document.getElementById("load-chart");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const res = state.simResult;
  const xfmrLimit = state.params.xfmrLimit;
  const maxVal = Math.max(
    xfmrLimit * 1.15,
    ...res.totalLoad,
    ...res.baseLoad,
    100
  );

  const pad = { top: 20, right: 20, bottom: 34, left: 52 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  const xOf = (t) => pad.left + (t / 23) * cw;
  const yOf = (val) => pad.top + ch - (val / maxVal) * ch;

  // Shaded Peak Tariff Zone (17:00 - 21:00)
  ctx.fillStyle = "rgba(254, 226, 226, 0.45)";
  ctx.fillRect(xOf(17), pad.top, xOf(21.5) - xOf(17), ch);

  // Shaded Off-Peak Zone (00:00 - 06:00)
  ctx.fillStyle = "rgba(220, 252, 231, 0.45)";
  ctx.fillRect(xOf(0), pad.top, xOf(5.5) - xOf(0), ch);

  // Horizontal Grid Lines
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.font = "11px Open Sans, sans-serif";
  ctx.fillStyle = "#475569";
  for (let i = 0; i <= 5; i++) {
    const val = (maxVal * i) / 5;
    const y = yOf(val);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(W - pad.right, y);
    ctx.stroke();
    ctx.fillText(Math.round(val), 8, y + 4);
  }

  // X-axis hour ticks
  for (let t = 0; t < 24; t += 3) {
    const x = xOf(t);
    ctx.fillText(`${String(t).padStart(2, "0")}:00`, x - 14, H - 10);
  }

  // Transformer Limit Line
  const yLim = yOf(xfmrLimit);
  ctx.save();
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(pad.left, yLim);
  ctx.lineTo(W - pad.right, yLim);
  ctx.stroke();
  ctx.fillStyle = "#dc2626";
  ctx.font = "bold 11px Open Sans, sans-serif";
  ctx.fillText(`Xfmr Limit (${xfmrLimit} kW)`, pad.left + 8, yLim - 5);
  ctx.restore();

  // Solar PV Curve
  drawSeries(ctx, res.pvGen, xOf, yOf, "#16a34a", 2, "rgba(22, 163, 74, 0.12)");

  // Base Load Curve
  drawSeries(ctx, res.baseLoad, xOf, yOf, "#64748b", 2, "rgba(148, 163, 184, 0.16)");

  // Total Net Load Curve
  drawSeries(ctx, res.totalLoad, xOf, yOf, "#2563eb", 3, "rgba(37, 99, 235, 0.16)");

  // Current Hour Vertical Cursor
  const xCur = xOf(state.currentHour);
  ctx.strokeStyle = "#f97316";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(xCur, pad.top);
  ctx.lineTo(xCur, pad.top + ch);
  ctx.stroke();

  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.arc(xCur, yOf(res.totalLoad[state.currentHour]), 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSeries(ctx, arr, xOf, yOf, strokeColor, lineWidth, fillColor) {
  ctx.save();
  ctx.beginPath();
  arr.forEach((v, t) => {
    const x = xOf(t);
    const y = yOf(v);
    if (t === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.stroke();

  if (fillColor) {
    ctx.lineTo(xOf(23), yOf(0));
    ctx.lineTo(xOf(0), yOf(0));
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  ctx.restore();
}

function drawScheduleChart() {
  const canvas = document.getElementById("schedule-chart");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const res = state.simResult;
  const N = state.fleet.length;
  const pad = { top: 16, right: 14, bottom: 30, left: 54 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  const cellW = cw / 24;
  const cellH = ch / Math.max(1, N);
  const maxP = state.params.chargerKw;

  for (let i = 0; i < N; i++) {
    const ev = state.fleet[i];
    const y = pad.top + i * cellH;
    ctx.fillStyle = "#334155";
    ctx.font = "10px Open Sans, sans-serif";
    ctx.fillText(`EV-${i + 1}`, 6, y + Math.min(cellH * 0.72, 13));

    for (let t = 0; t < 24; t++) {
      const x = pad.left + t * cellW;
      const p = res.evSchedule[i][t];
      if (!ev.avail[t]) {
        ctx.fillStyle = "#f8fafc";
      } else if (p <= 0.1) {
        ctx.fillStyle = "#e2e8f0";
      } else {
        const ratio = Math.min(1, p / maxP);
        ctx.fillStyle = ratio > 0.65 ? "#1d4ed8" : "#38bdf8";
      }
      ctx.fillRect(x + 1, y + 1, Math.max(2, cellW - 2), Math.max(2, cellH - 2));
    }
  }

  // Highlight current hour column
  ctx.strokeStyle = "#f97316";
  ctx.lineWidth = 2;
  ctx.strokeRect(pad.left + state.currentHour * cellW, pad.top, cellW, ch);

  // X-axis hour ticks
  ctx.fillStyle = "#475569";
  ctx.font = "10.5px Open Sans, sans-serif";
  for (let t = 0; t < 24; t += 3) {
    ctx.fillText(`${String(t).padStart(2, "0")}`, pad.left + t * cellW + 2, H - 10);
  }
}

/* Interactive Handlers */
function onModeChange() {
  const val = document.getElementById("mode-select").value;
  state.mode = val;
  if (val === "uncoordinated") {
    state.switches.ocpp = false;
  } else {
    state.switches.ocpp = true;
    state.lastSmartMode = val;
  }
  state.simResult = runSimulation();
  updateUI();
}

function onParamChange() {
  const newEvs = parseInt(document.getElementById("sl-evs").value, 10);
  const xfmr = parseInt(document.getElementById("sl-xfmr").value, 10);
  const charger = parseFloat(document.getElementById("sl-charger").value);
  const pv = parseInt(document.getElementById("sl-pv").value, 10);
  const bess = parseInt(document.getElementById("sl-bess").value, 10);

  if (newEvs !== state.params.numEvs) {
    state.fleet = buildFleet(newEvs, false);
  }
  state.params = { numEvs: newEvs, xfmrLimit: xfmr, chargerKw: charger, pvCap: pv, bessCap: bess };

  document.getElementById("val-evs").textContent = `${newEvs} EVs`;
  document.getElementById("val-xfmr").textContent = `${xfmr} kW`;
  document.getElementById("val-charger").textContent = `${charger} kW`;
  document.getElementById("val-pv").textContent = `${pv} kWp`;
  document.getElementById("val-bess").textContent = `${bess} kWh`;

  state.simResult = runSimulation();
  updateUI();
}

function toggleSwitch(key) {
  state.switches[key] = !state.switches[key];
  if (key === "ocpp") {
    if (state.switches.ocpp) {
      state.mode = state.mode === "uncoordinated" ? state.lastSmartMode : state.mode;
      document.getElementById("mode-select").value = state.mode;
    } else {
      state.mode = "uncoordinated";
      document.getElementById("mode-select").value = "uncoordinated";
    }
  }
  state.simResult = runSimulation();
  updateUI();
}

function setHour(hr) {
  state.currentHour = ((parseInt(hr, 10) % 24) + 24) % 24;
  updateUI();
}

function prevHour() {
  setHour(state.currentHour - 1);
}

function nextHour() {
  setHour(state.currentHour + 1);
}

function togglePlay() {
  state.playing = !state.playing;
  const btn = document.getElementById("btn-play");
  if (state.playing) {
    btn.textContent = "Pause";
    state.playTimer = setInterval(() => {
      nextHour();
    }, 650);
  } else {
    btn.textContent = "Play 24h";
    clearInterval(state.playTimer);
    state.playTimer = null;
  }
}

function randomizeFleet() {
  state.fleet = buildFleet(state.params.numEvs, true);
  state.simResult = runSimulation();
  updateUI();
}

function resetDefaults() {
  if (state.playing) togglePlay();
  state.mode = "uncoordinated";
  state.lastSmartMode = "valley";
  state.currentHour = 18;
  state.selectedBay = 0;
  state.switches = { grid: true, pv: true, bess: true, ocpp: false };
  document.getElementById("mode-select").value = "uncoordinated";
  document.getElementById("sl-evs").value = 12;
  document.getElementById("sl-xfmr").value = 400;
  document.getElementById("sl-charger").value = "22";
  document.getElementById("sl-pv").value = 60;
  document.getElementById("sl-bess").value = 80;
  state.params = { numEvs: 12, xfmrLimit: 400, chargerKw: 22, pvCap: 60, bessCap: 80 };
  state.fleet = buildFleet(12, false);
  onParamChange();
}

function recordObservation() {
  const m = state.simResult.metrics;
  const row = {
    trial: state.observations.length + 1,
    strategy: state.switches.ocpp ? MODE_NAMES[state.mode] : MODE_NAMES.uncoordinated,
    evs: `${state.params.numEvs} / ${state.params.chargerKw} kW`,
    xfmr: state.params.xfmrLimit,
    der: `${state.switches.pv ? state.params.pvCap : 0} kWp / ${state.switches.bess ? state.params.bessCap : 0} kWh`,
    peak: m.peakLoad.toFixed(1),
    lf: m.loadFactor.toFixed(2),
    par: m.par.toFixed(2),
    overload: m.overloadHours,
    vmin: m.minVpu.toFixed(3),
    cost: Math.round(m.totalCost),
    unmet: m.unmetKwh.toFixed(1)
  };
  state.observations.push(row);
  renderObservations();
}

function clearObservations() {
  state.observations = [];
  renderObservations();
}

function renderObservations() {
  const tbody = document.getElementById("obs-tbody");
  if (!state.observations.length) {
    tbody.innerHTML = `<tr><td colspan="12" style="color:#64748b; padding:14px;">No observations recorded yet. Run a scheduling mode and click <strong>Record Observation</strong>.</td></tr>`;
    return;
  }
  tbody.innerHTML = state.observations
    .map(
      (r) => `<tr>
        <td>${r.trial}</td>
        <td style="text-align:left;">${r.strategy}</td>
        <td>${r.evs}</td>
        <td>${r.xfmr}</td>
        <td>${r.der}</td>
        <td style="color:${parseFloat(r.peak) > r.xfmr ? "#b91c1c" : "#15803d"}; font-weight:800;">${r.peak}</td>
        <td>${r.lf}</td>
        <td>${r.par}</td>
        <td style="color:${r.overload > 0 ? "#b91c1c" : "#15803d"}; font-weight:800;">${r.overload}</td>
        <td>${r.vmin} p.u.</td>
        <td>₹${r.cost.toLocaleString()}</td>
        <td>${r.unmet}</td>
      </tr>`
    )
    .join("");
}

function exportCSV() {
  if (!state.observations.length) return;
  const headers = [
    "Trial", "Strategy", "EVs_Charger", "Smax_kW", "PV_BESS",
    "PeakLoad_kW", "LoadFactor", "PAR", "OverloadHrs", "MinVoltage_pu", "TotalCost_INR", "Unserved_kWh"
  ];
  const lines = [headers.join(",")];
  state.observations.forEach((r) => {
    lines.push([
      r.trial, `"${r.strategy}"`, `"${r.evs}"`, r.xfmr, `"${r.der}"`,
      r.peak, r.lf, r.par, r.overload, r.vmin, r.cost, r.unmet
    ].join(","));
  });
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ev_grid_optimization_observations.csv";
  a.click();
  URL.revokeObjectURL(url);
}

// Initialize on load
window.addEventListener("DOMContentLoaded", () => {
  state.fleet = buildFleet(state.params.numEvs, false);
  state.simResult = runSimulation();
  updateUI();
});
