/* =================================================================
   Virtual Labs Portal + Interactive Guided 2D Lab Assembly
   Lined-up Apparatus Shelf -> Drag/Click Setup -> Run HV Experiment
   Developer : Saurabh Bedi | REC Banda
   ================================================================= */

'use strict';

// =================================================================
//  1. PORTAL NAVIGATION, 10-QUESTION QUIZZES & FEEDBACK
// =================================================================
function toggleSidebar() {
  document.getElementById('vlSidebar').classList.toggle('collapsed');
}

function switchTab(tabId) {
  document.querySelectorAll('.vl-nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  document.querySelectorAll('.section-panel').forEach(sec => {
    sec.classList.toggle('active', sec.id === 'tab-' + tabId);
  });
  if (history.replaceState) {
    history.replaceState(null, '', '#' + tabId);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleFullscreen() {
  const root = document.getElementById('simRoot');
  if (!document.fullscreenElement) {
    root.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

const QUIZZES = {
  pre: [
    {
      question: "What is the primary function of a Lightning Arrester in an electrical substation?",
      answers: {
        a: "To step up the transmission line voltage",
        b: "To divert high-voltage surge currents to ground and limit overvoltages",
        c: "To store reactive power for power factor correction",
        d: "To measure steady-state line current"
      },
      explanations: {
        a: "Voltage step-up is performed by power transformers, not surge arresters.",
        b: "Correct! A lightning arrester diverts lightning/switching surge currents safely to earth and clamps the voltage below equipment BIL.",
        c: "Capacitor banks are used for power factor correction.",
        d: "Current transformers (CTs) are used to measure line current."
      },
      correctAnswer: "b"
    },
    {
      question: "Which semiconductor ceramic material is used in modern gapless surge arresters due to its high non-linearity?",
      answers: {
        a: "Pure Copper (Cu)",
        b: "Silicon Dioxide (SiO2)",
        c: "Zinc Oxide (ZnO)",
        d: "Aluminium Nitride (AlN)"
      },
      explanations: {
        a: "Copper is a linear conductor and cannot block normal system voltage.",
        b: "Silicon dioxide is an insulator.",
        c: "Correct! Sintered Zinc Oxide (ZnO) varistor blocks exhibit an extremely high non-linear exponent (alpha 20-50).",
        d: "Aluminium nitride is mainly used as a thermally conductive ceramic substrate."
      },
      correctAnswer: "c"
    },
    {
      question: "In a standard 8/20 μs lightning impulse current waveform, what do the numbers 8 and 20 represent?",
      answers: {
        a: "8 kV peak voltage and 20 A current",
        b: "8 μs front time and 20 μs time to half-value",
        c: "8 Hz frequency and 20 ms period",
        d: "8 cycles duration and 20 kA rating"
      },
      explanations: {
        a: "The values denote microsecond time parameters of the waveshape, not voltage/current amplitudes.",
        b: "Correct! According to IEC 60099-4, 8 μs is the virtual front time and 20 μs is the time to half-value on the tail.",
        c: "Impulse surges are aperiodic transients, not continuous AC frequencies.",
        d: "Incorrect; 8/20 refers to microseconds (μs)."
      },
      correctAnswer: "b"
    },
    {
      question: "What does BIL stand for in High-Voltage insulation coordination?",
      answers: {
        a: "Basic Impulse Insulation Level",
        b: "Balanced Inductive Load",
        c: "Breaker Interruption Limit",
        d: "Busbar Isolation Length"
      },
      explanations: {
        a: "Correct! BIL stands for Basic Impulse Insulation Level, the reference crest impulse voltage an equipment's insulation can withstand.",
        b: "Incorrect expansion.",
        c: "Incorrect expansion.",
        d: "Incorrect expansion."
      },
      correctAnswer: "a"
    },
    {
      question: "Which laboratory instrument is used alongside a voltage divider to capture fast microsecond impulse waveforms?",
      answers: {
        a: "Moving-coil DC Ammeter",
        b: "Digital Storage Oscilloscope",
        c: "Energy Meter",
        d: "Megger"
      },
      explanations: {
        a: "A mechanical moving-coil meter cannot respond to microsecond transients.",
        b: "Correct! A high-bandwidth Digital Storage Oscilloscope records fast microsecond residual voltage and current impulses.",
        c: "Energy meters integrate kWh over long durations.",
        d: "A Megger measures static insulation resistance."
      },
      correctAnswer: "b"
    },
    {
      question: "How is a Lightning Arrester physically connected relative to the power transformer it protects?",
      answers: {
        a: "In series with the transmission line",
        b: "In parallel (shunt) between the phase conductor and earth, close to the transformer",
        c: "Between two neutral points only",
        d: "Inside the transformer secondary winding"
      },
      explanations: {
        a: "Series connection would carry continuous load current and fail to divert surges to ground.",
        b: "Correct! A surge arrester is always connected in shunt (parallel) between the line terminal and ground close to the protected equipment.",
        c: "Neutral connection alone does not protect phase-to-ground insulation.",
        d: "Arresters are external protective devices."
      },
      correctAnswer: "b"
    },
    {
      question: "Under normal power-frequency operating voltage (MCOV), how does a ZnO lightning arrester behave?",
      answers: {
        a: "It draws several kiloamperes of current continuously",
        b: "It acts like a short circuit to ground",
        c: "It exhibits very high impedance, passing only microamperes of leakage current",
        d: "It opens a mechanical air gap"
      },
      explanations: {
        a: "Kiloampere conduction occurs only during transient overvoltage surges.",
        b: "A short circuit would trip the line immediately.",
        c: "Correct! ZnO varistors remain in a high-resistance insulating state at normal MCOV.",
        d: "Modern ZnO arresters are gapless."
      },
      correctAnswer: "c"
    },
    {
      question: "What is the purpose of the multiple external sheds (skirts) on porcelain or polymer arrester housings?",
      answers: {
        a: "To increase mechanical weight",
        b: "To increase creepage distance and prevent external surface flashover in rain/pollution",
        c: "To increase inductance of the arrester",
        d: "To generate magnetic flux"
      },
      explanations: {
        a: "Weight reduction is actually preferred, especially in polymer housings.",
        b: "Correct! Weather sheds elongate the surface leakage (creepage) path to prevent wet or polluted surface flashover.",
        c: "Minimal inductance is desired in surge arresters.",
        d: "Arresters do not operate on magnetic flux."
      },
      correctAnswer: "b"
    },
    {
      question: "What does MCOV stand for in lightning arrester ratings?",
      answers: {
        a: "Maximum Continuous Operating Voltage",
        b: "Minimum Critical Overvoltage",
        c: "Mean Current Output Value",
        d: "Metal Core Open Voltage"
      },
      explanations: {
        a: "Correct! MCOV is the Maximum Continuous Operating Voltage (rms) that may be applied continuously across the arrester terminals.",
        b: "Incorrect term.",
        c: "Incorrect term.",
        d: "Incorrect term."
      },
      correctAnswer: "a"
    },
    {
      question: "Which component in a high-voltage impulse test bay safely scales kilovolt surge voltages down to measurable levels?",
      answers: {
        a: "Shunt Capacitor Bank",
        b: "Capacitive / Damped Capacitive Voltage Divider",
        c: "Buchholz Relay",
        d: "Current Limiting Reactor"
      },
      explanations: {
        a: "A shunt bank corrects power factor.",
        b: "Correct! A high-voltage capacitive voltage divider steps down fast kV impulses proportionally for the oscilloscope.",
        c: "Buchholz relays detect internal oil-transformer gas faults.",
        d: "Reactors limit short-circuit fault currents."
      },
      correctAnswer: "b"
    }
  ],
  post: [
    {
      question: "For a 33 kV system with BIL = 170 kV, what is the maximum allowable Residual Voltage (Vr) under the 80% protection margin rule?",
      answers: {
        a: "88.0 kV",
        b: "136.0 kV",
        c: "170.0 kV",
        d: "212.5 kV"
      },
      explanations: {
        a: "88.0 kV is the nominal residual voltage at 10 kA, not the 80% upper limit.",
        b: "Correct! 0.80 × 170 kV = 136.0 kV, ensuring at least a 20% protective safety margin.",
        c: "170 kV leaves zero safety margin against insulation breakdown.",
        d: "Exceeding BIL causes insulation failure."
      },
      correctAnswer: "b"
    },
    {
      question: "How does the residual voltage of a ZnO arrester behave when discharge current increases from 1 kA to 40 kA (40x increase)?",
      answers: {
        a: "It also increases 40 times linearly",
        b: "It drops to zero immediately",
        c: "It increases only modestly (~30%) due to high non-linearity",
        d: "It becomes negative"
      },
      explanations: {
        a: "A linear resistor would increase 40x, whereas a ZnO arrester is strongly non-linear.",
        b: "Residual voltage remains finite during conduction (e.g., ~75 kV to ~99 kV for 33 kV).",
        c: "Correct! High non-linearity (I = k·V^alpha) clamps the voltage tightly even when current rises 40-fold.",
        d: "Incorrect polarity."
      },
      correctAnswer: "c"
    },
    {
      question: "Among the tested impulse waveforms, which one produces the highest residual voltage for the same discharge current?",
      answers: {
        a: "30/60 μs (Long Duration)",
        b: "8/20 μs (IEC Standard)",
        c: "4/10 μs (High Current Steep-Front)",
        d: "All waveforms give identical residual voltage"
      },
      explanations: {
        a: "30/60 μs has a slower rise and produces a lower residual voltage (~0.88x).",
        b: "8/20 μs is the 1.00x baseline reference.",
        c: "Correct! Steep-front 4/10 μs impulses produce approximately 10% higher residual voltage (~1.10x).",
        d: "Residual voltage depends on front time and di/dt."
      },
      correctAnswer: "c"
    },
    {
      question: "Why is a Capacitive Voltage Divider connected in parallel with the lightning arrester under test?",
      answers: {
        a: "To increase the surge current magnitude",
        b: "To step down high kilovolt surge voltages safely for oscilloscope measurement",
        c: "To cool the transformer oil",
        d: "To replace the grounding busbar"
      },
      explanations: {
        a: "It does not amplify surge current.",
        b: "Correct! The voltage divider scales down tens or hundreds of kV to safe low-voltage signals for the oscilloscope.",
        c: "Cooling is done by radiator fins on the HV transformer.",
        d: "A grounding busbar is still essential for return current."
      },
      correctAnswer: "b"
    },
    {
      question: "Which international standard governs testing procedures and residual voltage requirements for gapless metal-oxide surge arresters?",
      answers: {
        a: "IEC 60099-4",
        b: "IEEE 802.11",
        c: "ISO 9001",
        d: "ASTM D149"
      },
      explanations: {
        a: "Correct! IEC 60099-4 specifies testing and classification of metal-oxide surge arresters without gaps for AC systems.",
        b: "IEEE 802.11 is the Wi-Fi networking standard.",
        c: "ISO 9001 is a quality management standard.",
        d: "ASTM D149 covers dielectric breakdown of solid insulating materials."
      },
      correctAnswer: "a"
    },
    {
      question: "For a 110 kV system (BIL = 550 kV) tested at 10 kA (8/20 μs), nominal Vr is approximately 288 kV. What is the protective margin (BIL - Vr)?",
      answers: {
        a: "110 kV",
        b: "262 kV",
        c: "550 kV",
        d: "838 kV"
      },
      explanations: {
        a: "110 kV is the system rms voltage.",
        b: "Correct! Protective margin = BIL - Vr = 550 - 288 = 262 kV (~47.6% margin above Vr).",
        c: "550 kV is the total BIL.",
        d: "Incorrect addition instead of subtraction."
      },
      correctAnswer: "b"
    },
    {
      question: "What is a major advantage of Polymer Housing (Class 2) arresters over Porcelain Housing (Class 1) arresters in field installations?",
      answers: {
        a: "Heavier weight and brittle fracture behavior",
        b: "Lighter weight, hydrophobic surface, and shatter-proof safety during internal failure",
        c: "Zero residual voltage",
        d: "No grounding required"
      },
      explanations: {
        a: "Porcelain is heavier and brittle, not polymer.",
        b: "Correct! Silicone polymer housings are lightweight, water-repellent (hydrophobic), and do not shatter explosively.",
        c: "All ZnO arresters have a finite clamping residual voltage.",
        d: "Proper grounding is mandatory for all arresters."
      },
      correctAnswer: "b"
    },
    {
      question: "Why must the grounding lead connecting the arrester base to the copper earth busbar be kept as short and straight as possible?",
      answers: {
        a: "To save copper cost only",
        b: "To minimize inductive voltage drop L·(di/dt) added to the total protective level",
        c: "To increase resistance to ground",
        d: "To make the arrester look neat"
      },
      explanations: {
        a: "Inductance minimization, not cost, is the critical electrical reason.",
        b: "Correct! Fast lightning fronts have huge di/dt; even small lead inductance L adds substantial L·(di/dt) voltage.",
        c: "Low ground impedance is desired, not high resistance.",
        d: "Safety and surge physics dictate short straight leads."
      },
      correctAnswer: "b"
    },
    {
      question: "In the non-linear varistor equation I = k · V^α, what does a higher exponent α signify for a ZnO arrester?",
      answers: {
        a: "Poorer clamping and higher leakage current",
        b: "Flatter V-I curve and tighter voltage clamping across wide current ranges",
        c: "Purely linear Ohmic behavior",
        d: "Lower BIL of the transformer"
      },
      explanations: {
        a: "Higher alpha improves clamping and reduces normal leakage.",
        b: "Correct! Larger alpha produces a much flatter voltage characteristic over orders of magnitude of current.",
        c: "Linear Ohmic behavior corresponds to alpha = 1.",
        d: "Alpha is a property of ZnO blocks, not transformer BIL."
      },
      correctAnswer: "b"
    },
    {
      question: "What is the role of the metallic corona ring mounted at the top of the HV Test Transformer bushing and Impulse Generator?",
      answers: {
        a: "To cool the bushing with air",
        b: "To grade the electric field and suppress corona discharge at sharp high-voltage edges",
        c: "To act as a mechanical handle",
        d: "To measure DC resistance"
      },
      explanations: {
        a: "Corona rings do not provide cooling.",
        b: "Correct! A smooth toroidal corona/grading ring distributes electric stress uniformly and prevents premature corona ionization.",
        c: "It is an electrostatic shield, not a lifting handle.",
        d: "It is not a resistance probe."
      },
      correctAnswer: "b"
    }
  ]
};

function renderQuiz(type) {
  const container = document.getElementById(type === 'pre' ? 'pretestContainer' : 'posttestContainer');
  const items = QUIZZES[type];
  container.innerHTML = items.map((q, idx) => `
    <div class="quiz-card" id="${type}-q-${idx}">
      <div class="quiz-q">Q${idx + 1}. ${q.question}</div>
      <div class="quiz-opts">
        ${Object.entries(q.answers).map(([k, v]) => `
          <label class="quiz-opt">
            <input type="radio" name="${type}-q${idx}" value="${k}">
            <span><strong>${k.toUpperCase()})</strong> ${v}</span>
          </label>
        `).join('')}
      </div>
      <div class="quiz-exp" id="${type}-exp-${idx}"></div>
    </div>
  `).join('');
}

function gradeQuiz(type) {
  const items = QUIZZES[type];
  let score = 0;
  items.forEach((q, idx) => {
    const checked = document.querySelector(`input[name="${type}-q${idx}"]:checked`);
    const expEl = document.getElementById(`${type}-exp-${idx}`);
    if (!checked) {
      expEl.className = 'quiz-exp wrong';
      expEl.textContent = `Please select an option. Correct answer: ${q.correctAnswer.toUpperCase()}) ${q.answers[q.correctAnswer]}`;
      return;
    }
    const val = checked.value;
    if (val === q.correctAnswer) {
      score++;
      expEl.className = 'quiz-exp correct';
      expEl.textContent = '✔ ' + q.explanations[val];
    } else {
      expEl.className = 'quiz-exp wrong';
      expEl.textContent = `✘ ${q.explanations[val]} (Correct: ${q.correctAnswer.toUpperCase()})`;
    }
  });
  const scoreEl = document.getElementById(type === 'pre' ? 'preScore' : 'postScore');
  scoreEl.style.display = 'inline-block';
  scoreEl.textContent = `Score: ${score} / ${items.length}`;
}

function resetQuiz(type) {
  renderQuiz(type);
  const scoreEl = document.getElementById(type === 'pre' ? 'preScore' : 'postScore');
  scoreEl.style.display = 'none';
  scoreEl.textContent = '';
}

function submitFeedback(e) {
  e.preventDefault();
  document.getElementById('fbSuccess').style.display = 'block';
}

// =================================================================
//  2. STEP-BY-STEP GUIDED EQUIPMENT ASSEMBLY
// =================================================================
const SETUP_STEPS = [
  {
    id: 'ground',
    name: 'Copper Grounding Busbar',
    shortName: 'Ground Busbar',
    desc: 'Low-impedance earth bus diverting surge current safely to ground.',
    icon: `<svg width="34" height="24" viewBox="0 0 60 36"><rect x="4" y="8" width="52" height="6" rx="2" fill="#16a34a" stroke="#14532d" stroke-width="1.5"/><line x1="18" y1="14" x2="18" y2="24" stroke="#14532d" stroke-width="2"/><line x1="10" y1="24" x2="26" y2="24" stroke="#14532d" stroke-width="2"/><line x1="13" y1="28" x2="23" y2="28" stroke="#14532d" stroke-width="2"/><line x1="42" y1="14" x2="42" y2="24" stroke="#14532d" stroke-width="2"/><line x1="34" y1="24" x2="50" y2="24" stroke="#14532d" stroke-width="2"/><line x1="37" y1="28" x2="47" y2="28" stroke="#14532d" stroke-width="2"/></svg>`,
    instruction: 'Step 1/7: Drag (or click) the <u>Copper Grounding Busbar</u> from the shelf onto the highlighted Earth Slot.'
  },
  {
    id: 'transformer',
    name: 'HV Test Transformer',
    shortName: 'HV Transformer',
    desc: 'Oil-cooled step-up transformer with 5-shed porcelain bushing.',
    icon: `<svg width="34" height="24" viewBox="0 0 50 40"><rect x="12" y="16" width="26" height="22" rx="2" fill="#2f4938" stroke="#0f172a" stroke-width="1.5"/><rect x="22" y="5" width="6" height="11" fill="#d6cbb8" stroke="#475569" stroke-width="1"/><ellipse cx="25" cy="4" rx="7" ry="2.2" fill="none" stroke="#64748b" stroke-width="1.8"/></svg>`,
    instruction: 'Step 2/7: Drag (or click) the <u>HV Test Transformer</u> onto Slot 2 on the test bench.'
  },
  {
    id: 'arrester',
    name: 'Lightning Arrester (DUT)',
    shortName: 'Lightning Arrester',
    desc: 'ZnO varistor stack that clamps surges to Residual Voltage Vr.',
    icon: `<svg width="34" height="24" viewBox="0 0 50 40"><rect x="22" y="6" width="6" height="28" fill="#d6cbb8" stroke="#475569" stroke-width="1"/><ellipse cx="25" cy="11" rx="10" ry="2.5" fill="#d6cbb8" stroke="#475569"/><ellipse cx="25" cy="18" rx="10" ry="2.5" fill="#d6cbb8" stroke="#475569"/><ellipse cx="25" cy="25" rx="10" ry="2.5" fill="#d6cbb8" stroke="#475569"/><rect x="17" y="33" width="16" height="5" fill="#64748b"/></svg>`,
    instruction: 'Step 3/7: Drag (or click) the <u>Lightning Arrester (DUT)</u> onto the center test stand.'
  },
  {
    id: 'divider',
    name: 'Capacitive Voltage Divider',
    shortName: 'Voltage Divider',
    desc: '6-stage HV divider stepping down surge voltage for measurement.',
    icon: `<svg width="34" height="24" viewBox="0 0 50 40"><rect x="21" y="7" width="8" height="27" fill="#5c2020" stroke="#0f172a" stroke-width="1"/><rect x="16" y="12" width="18" height="3" fill="#1e293b"/><rect x="16" y="20" width="18" height="3" fill="#1e293b"/><rect x="16" y="28" width="18" height="3" fill="#1e293b"/><rect x="17" y="34" width="16" height="4" fill="#334155"/></svg>`,
    instruction: 'Step 4/7: Drag (or click) the <u>Capacitive Voltage Divider</u> onto Slot 4 next to the arrester.'
  },
  {
    id: 'oscilloscope',
    name: 'Digital Storage Oscilloscope',
    shortName: 'Oscilloscope',
    desc: 'Captures microsecond residual voltage waveforms & test timing.',
    icon: `<svg width="34" height="24" viewBox="0 0 56 38"><rect x="4" y="4" width="48" height="30" rx="3" fill="#273430" stroke="#0f172a" stroke-width="1.5"/><rect x="8" y="8" width="30" height="22" rx="2" fill="#0b1f13"/><path d="M10 25 Q16 10 24 18 T36 24" fill="none" stroke="#22c55e" stroke-width="1.8"/><circle cx="45" cy="14" r="2.5" fill="#94a3b8"/><circle cx="45" cy="24" r="2.5" fill="#94a3b8"/></svg>`,
    instruction: 'Step 5/7: Drag (or click) the <u>Oscilloscope (DSO)</u> onto the left measurement table.'
  },
  {
    id: 'generator',
    name: 'Impulse Surge Generator',
    shortName: 'Impulse Generator',
    desc: 'Generates standardized 8/20 μs, 4/10 μs & 30/60 μs surges.',
    icon: `<svg width="34" height="24" viewBox="0 0 50 40"><rect x="11" y="10" width="28" height="27" rx="2" fill="#4a3723" stroke="#0f172a" stroke-width="1.5"/><rect x="15" y="14" width="20" height="7" fill="#1e293b"/><rect x="23" y="4" width="4" height="6" fill="#ea580c"/><circle cx="18" cy="30" r="2.2" fill="#dc2626"/><circle cx="25" cy="30" r="2.2" fill="#22c55e"/><circle cx="32" cy="30" r="2.2" fill="#22c55e"/></svg>`,
    instruction: 'Step 6/7: Drag (or click) the <u>Impulse Surge Generator</u> onto the right test bay.'
  }
];

let setupIdx       = 0;   // 0..5 = equipment steps, 6 = connect wires, 7 = complete
let placedSet      = new Set();
let selectedEquip  = null;
let draggingEquip  = null;
let setupComplete  = false;

function renderApparatusShelf() {
  const tray = document.getElementById('appTray');
  const badge = document.getElementById('setupBadge');
  const btnConn = document.getElementById('btnConnectWires');
  const btnAuto = document.getElementById('btnAutoSetup');
  const btnRe   = document.getElementById('btnRearrange');

  if (setupIdx < 6) {
    badge.textContent = `Step ${setupIdx + 1} of 7`;
    btnConn.style.display = 'none';
    btnAuto.style.display = 'inline-block';
    btnRe.style.display   = 'none';
  } else if (setupIdx === 6) {
    badge.textContent = `Step 7 of 7 — Connect Wires`;
    btnConn.style.display = 'inline-block';
    btnAuto.style.display = 'inline-block';
    btnRe.style.display   = 'none';
  } else {
    badge.textContent = `✔ Setup Complete (7 / 7)`;
    btnConn.style.display = 'none';
    btnAuto.style.display = 'none';
    btnRe.style.display   = 'inline-block';
  }

  tray.innerHTML = SETUP_STEPS.map((st, idx) => {
    const isPlaced = placedSet.has(st.id);
    const isNext   = idx === setupIdx;
    const isSel    = selectedEquip === st.id;
    const cls = [
      'app-card',
      isPlaced ? 'placed' : '',
      isNext ? 'next-step' : '',
      isSel ? 'selected' : ''
    ].filter(Boolean).join(' ');

    return `
      <div class="${cls}"
           draggable="${!isPlaced}"
           data-equip="${st.id}"
           title="${st.name}: ${st.desc}"
           onclick="onShelfCardClick('${st.id}')"
           ondragstart="onShelfDragStart(event, '${st.id}')"
           onmouseenter="showShelfTooltip(event, '${st.id}')"
           onmousemove="moveTooltip(event)"
           onmouseleave="hideTooltip()">
        <div class="app-card-step">${isPlaced ? '✔ Placed' : 'Step ' + (idx + 1)}</div>
        ${st.icon}
        <div class="app-card-name">${st.shortName}</div>
      </div>
    `;
  }).join('');

  updateDropSlotHighlights();
}

function updateDropSlotHighlights() {
  const slots = document.querySelectorAll('.drop-slot');
  const order = ['ground', 'transformer', 'arrester', 'divider', 'oscilloscope', 'generator', 'wires'];

  slots.forEach(sl => {
    const id = sl.dataset.slot;
    if (placedSet.has(id)) {
      sl.style.display = 'none';
    } else {
      sl.style.display = 'block';
      const activeId = order[setupIdx];
      sl.classList.toggle('active-slot', id === activeId);
    }
  });
}

function showShelfTooltip(e, id) {
  const st = SETUP_STEPS.find(s => s.id === id);
  if (!st) return;
  document.getElementById('ttName').textContent = st.name;
  document.getElementById('ttDesc').textContent = st.desc;
  document.getElementById('equipTooltip').style.display = 'block';
  moveTooltip(e);
}

function moveTooltip(e) {
  const stage = document.getElementById('stage2dCol');
  const tt = document.getElementById('equipTooltip');
  const rect = stage.getBoundingClientRect();
  const lx = e.clientX - rect.left + 14;
  const ly = e.clientY - rect.top - 10;
  const maxX = stage.clientWidth - tt.offsetWidth - 10;
  const maxY = stage.clientHeight - tt.offsetHeight - 10;
  tt.style.left = Math.max(8, Math.min(lx, maxX)) + 'px';
  tt.style.top  = Math.max(8, Math.min(ly, maxY)) + 'px';
}

function hideTooltip() {
  document.getElementById('equipTooltip').style.display = 'none';
}

function onShelfDragStart(e, id) {
  draggingEquip = id;
  selectedEquip = id;
  if (e.dataTransfer) {
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  }
}

function onShelfCardClick(id) {
  if (placedSet.has(id)) return;
  const expectedId = SETUP_STEPS[setupIdx]?.id;
  if (id !== expectedId) {
    setInst(`Follow sequence! First place <u>${SETUP_STEPS[setupIdx].name}</u> (Step ${setupIdx + 1}/7).`);
    return;
  }
  selectedEquip = id;
  renderApparatusShelf();
  setInst(`Selected <strong>${SETUP_STEPS[setupIdx].shortName}</strong>! Now click the glowing orange slot on the workbench to place it.`);
}

function onSlotClick(slotId) {
  if (slotId === 'wires') {
    if (setupIdx === 6) connectWiresStep();
    return;
  }
  const expected = SETUP_STEPS[setupIdx];
  if (!expected) return;

  const chosen = selectedEquip || draggingEquip;
  if (slotId !== expected.id) {
    setInst(`Wrong slot! Place <u>${expected.name}</u> onto the glowing orange target slot.`);
    return;
  }
  if (chosen && chosen !== slotId) {
    setInst(`Please select <u>${expected.name}</u> from the Apparatus Shelf first.`);
    return;
  }
  placeEquipment(slotId);
}

function setupDropZones() {
  const svg = document.getElementById('lab2dSvg');
  svg.addEventListener('dragover', e => {
    e.preventDefault();
    const target = e.target.closest('.drop-slot');
    document.querySelectorAll('.drop-slot').forEach(s => s.classList.remove('drag-over'));
    if (target) target.classList.add('drag-over');
  });
  svg.addEventListener('dragleave', () => {
    document.querySelectorAll('.drop-slot').forEach(s => s.classList.remove('drag-over'));
  });
  svg.addEventListener('drop', e => {
    e.preventDefault();
    document.querySelectorAll('.drop-slot').forEach(s => s.classList.remove('drag-over'));
    const droppedId = draggingEquip || (e.dataTransfer ? e.dataTransfer.getData('text/plain') : null);
    const targetSlot = e.target.closest('.drop-slot');
    const expected = SETUP_STEPS[setupIdx];
    if (!expected) return;

    if (!targetSlot) {
      // Dropped anywhere on bench near canvas: only allow if right item & near expected
      return;
    }
    const slotId = targetSlot.dataset.slot;
    if (droppedId !== expected.id) {
      setInst(`Follow sequence! Pick <u>${expected.name}</u> (Step ${setupIdx + 1}/7) first.`);
      return;
    }
    if (slotId !== expected.id) {
      setInst(`Wrong slot! Drop <u>${expected.name}</u> onto the glowing orange slot.`);
      return;
    }
    placeEquipment(slotId);
  });
}

function placeEquipment(id) {
  placedSet.add(id);
  selectedEquip = null;
  draggingEquip = null;

  const eqEl = document.getElementById('eq-' + id);
  if (eqEl) eqEl.style.display = 'block';

  // Show digital HUD pills once Voltage Divider is placed
  if (placedSet.has('divider') && placedSet.has('arrester')) {
    document.getElementById('hudPillsGroup').style.display = 'block';
  }

  setupIdx++;
  renderApparatusShelf();

  if (setupIdx < 6) {
    setInst(SETUP_STEPS[setupIdx].instruction);
  } else if (setupIdx === 6) {
    setInst('Step 7/7: Click <strong>🔗 Connect HV &amp; Ground Wires</strong> (or the top glowing bus slot) to complete wiring!');
  }
}

function connectWiresStep() {
  if (setupIdx !== 6) return;
  placedSet.add('wires');
  document.getElementById('eq-wires').style.display = 'block';
  setupIdx = 7;
  setupComplete = true;

  renderApparatusShelf();
  document.getElementById('bPower').disabled = false;
  document.getElementById('powerArrow').style.display = 'block';
  setInst('Setup Complete! Now click the red <strong>POWER ON</strong> button above to energize the lab.');
}

function autoAssemble() {
  SETUP_STEPS.forEach(st => {
    placedSet.add(st.id);
    const eq = document.getElementById('eq-' + st.id);
    if (eq) eq.style.display = 'block';
  });
  document.getElementById('hudPillsGroup').style.display = 'block';
  setupIdx = 6;
  connectWiresStep();
}

function resetSetup() {
  if (isRunning) return;
  if (isPowered) togglePower();
  resetAll();

  placedSet.clear();
  setupIdx = 0;
  setupComplete = false;
  selectedEquip = null;
  draggingEquip = null;

  document.querySelectorAll('.placed-eq').forEach(el => { el.style.display = 'none'; });
  document.getElementById('hudPillsGroup').style.display = 'none';
  document.getElementById('bPower').disabled = true;
  document.getElementById('powerArrow').style.display = 'none';

  renderApparatusShelf();
  setInst(SETUP_STEPS[0].instruction);
}

// =================================================================
//  3. 2D SIMULATION ENGINE (IEC 60099-4 + SVG Animation + Chart.js)
// =================================================================
let isPowered   = false;
let isRunning   = false;
let canAdd      = false;
let pendingObs  = null;
let observations = [];
let viChart     = null;
let surgeCount  = 0;
let animHandle  = null;

const CURRENT_STEPS = [1, 2.5, 5, 10, 20, 40];

const SYS_DATA = {
  11:  { vr10: 29.5, bil: 75,  rated: 9,  mcov: 7.2  },
  33:  { vr10: 88.0, bil: 170, rated: 30, mcov: 24   },
  66:  { vr10: 172,  bil: 325, rated: 60, mcov: 48   },
  110: { vr10: 288,  bil: 550, rated: 96, mcov: 77   },
};
const CURR_MULT  = { 1: 0.86, 2.5: 0.92, 5: 0.96, 10: 1.00, 20: 1.05, 40: 1.12 };
const WAVE_MULT  = { '8/20': 1.00, '4/10': 1.10, '30/60': 0.88 };
const CLASS_MULT = { porcelain: 1.00, polymer: 1.03 };

window.addEventListener('load', () => {
  renderQuiz('pre');
  renderQuiz('post');
  draw2DArrester();
  setup2DHover();
  setupDropZones();
  renderApparatusShelf();
  onCurrentSlide();

  const hash = location.hash.replace('#', '');
  if (hash && document.getElementById('tab-' + hash)) {
    switchTab(hash);
  }
});

function draw2DArrester() {
  const isPolymer = document.getElementById('aType').value === 'polymer';
  const col = isPolymer ? '#8b5e3c' : '#d6cbb8';
  const stroke = isPolymer ? '#5c3a21' : '#64748b';

  document.getElementById('arrCore').setAttribute('fill', col);
  document.getElementById('arrCore').setAttribute('stroke', stroke);

  const shedsEl = document.getElementById('arrSheds');
  let html = '';
  for (let i = 0; i < 11; i++) {
    const y = 140 + i * 14;
    html += `<ellipse cx="425" cy="${y}" rx="22" ry="4.5" fill="${col}" stroke="${stroke}" stroke-width="1.2"/>`;
    if (!isPolymer) {
      html += `<ellipse cx="425" cy="${y + 5}" rx="14" ry="2.5" fill="${col}" stroke="${stroke}" stroke-width="0.9"/>`;
    }
  }
  shedsEl.innerHTML = html;

  const grp = document.getElementById('eq-arrester');
  grp.dataset.name = isPolymer
    ? 'Lightning Arrester — Polymer (Class 2)'
    : 'Lightning Arrester — Porcelain (Class 1)';
}

function onArresterTypeChange() {
  draw2DArrester();
}

function onParamChange() {
  if (!isPowered || isRunning) return;
  const sysV = +document.getElementById('sVolt').value;
  const bil = SYS_DATA[sysV]?.bil ?? '--';
  document.getElementById('svgBilVal').textContent = `BIL ${bil}kV`;
}

function setup2DHover() {
  document.querySelectorAll('.equip-2d').forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.getElementById('ttName').textContent = el.dataset.name || 'Equipment';
      document.getElementById('ttDesc').textContent = el.dataset.desc || '';
      document.getElementById('equipTooltip').style.display = 'block';
    });
    el.addEventListener('mousemove', moveTooltip);
    el.addEventListener('mouseleave', hideTooltip);
  });
}

function togglePower() {
  if (!setupComplete || isRunning) return;
  isPowered = !isPowered;

  const btn   = document.getElementById('bPower');
  const arrow = document.getElementById('powerArrow');
  const sysV  = +document.getElementById('sVolt').value;
  const bil   = SYS_DATA[sysV]?.bil ?? 170;

  if (isPowered) {
    btn.textContent = 'POWER OFF';
    btn.className   = 'btn-power on';
    arrow.style.display = 'none';
    document.getElementById('bRun').disabled = false;

    document.getElementById('genScreen2d').setAttribute('fill', '#064e3b');
    document.getElementById('genScreenTxt').setAttribute('fill', '#6ee7b7');
    document.getElementById('genScreenTxt').textContent = 'READY';
    document.getElementById('genLamp2d').setAttribute('fill', '#22c55e');

    set2DMeters('-- kA', '-- kV', `BIL ${bil}kV`, 'READY', '#059669');
    setInst('Lab energized! Configure parameters & click <strong>▶ RUN TEST</strong>.');
  } else {
    btn.textContent = 'POWER ON';
    btn.className   = 'btn-power off';
    if (setupComplete) arrow.style.display = 'block';
    canAdd     = false;
    pendingObs = null;
    document.getElementById('bRun').disabled = true;
    document.getElementById('bAdd').disabled = true;

    document.getElementById('genScreen2d').setAttribute('fill', '#1e293b');
    document.getElementById('genScreenTxt').setAttribute('fill', '#94a3b8');
    document.getElementById('genScreenTxt').textContent = 'OFF';
    document.getElementById('genLamp2d').setAttribute('fill', '#475569');

    setNeedle(0);
    document.getElementById('scopeWave').setAttribute('d', 'M 75 276 L 149 276');
    set2DMeters('-- kA', '-- kV', 'BIL --', 'OFF', '#64748b');
    if (setupComplete) {
      setInst('Setup Complete! Click the red <strong>POWER ON</strong> button to energize the lab.');
    }
  }
}

function getSelectedCurrent() {
  const idx = +document.getElementById('iSlider').value;
  return CURRENT_STEPS[idx] ?? 10;
}

function onCurrentSlide() {
  const iKA = getSelectedCurrent();
  document.getElementById('iSliderVal').textContent = iKA + ' kA';
}

function calcVr(sysV, iKA, waveform, arrType) {
  const d  = SYS_DATA[sysV];   if (!d) return 0;
  const im = CURR_MULT[iKA] ?? 1.0;
  const wm = WAVE_MULT[waveform] ?? 1.0;
  const cm = CLASS_MULT[arrType] ?? 1.0;
  const jitter = 1 + (Math.random() - 0.5) * 0.03;
  return +(d.vr10 * im * wm * cm * jitter).toFixed(1);
}

function getResult(vr, sysV) {
  const bil = SYS_DATA[sysV]?.bil ?? 170;
  return vr < bil * 0.80 ? 'PASS' : 'FAIL';
}

function runTest() {
  if (!setupComplete || !isPowered || isRunning) return;
  isRunning  = true;
  canAdd     = false;
  pendingObs = null;

  document.getElementById('bRun').disabled = true;
  document.getElementById('bRun').textContent = '⏳ TESTING...';
  document.getElementById('bAdd').disabled = true;

  const sysV = +document.getElementById('sVolt').value;
  const iKA  = getSelectedCurrent();
  const wave = document.getElementById('iWave').value;
  const bil  = SYS_DATA[sysV]?.bil ?? 170;

  set2DMeters(`${iKA} kA`, '-- kV', `BIL ${bil}kV`, 'TESTING', '#0284c7');
  document.getElementById('genScreenTxt').textContent = 'FIRING';
  document.getElementById('busFlowArrows').setAttribute('opacity', '1');
  document.getElementById('gndFlowArrows').setAttribute('opacity', '1');
  setInst('Impulse Generator firing! Surge current flowing through arrester to ground...');

  const startMs = performance.now();
  const durationMs = 2800;

  cancelAnimationFrame(animHandle);
  function step(now) {
    const elapsed = now - startMs;
    const progress = Math.min(1, elapsed / durationMs);

    const sec = Math.floor(elapsed / 1000);
    const cs  = Math.floor((elapsed % 1000) / 10);
    document.getElementById('timerText').textContent =
      `00:${String(sec).padStart(2, '0')}:${String(cs).padStart(2, '0')}`;

    drawLightning2D();
    setNeedle(0.3 + Math.sin(progress * Math.PI) * 0.65);
    drawScopeWave(wave, progress);

    if (progress < 1 && isRunning) {
      animHandle = requestAnimationFrame(step);
    } else if (isRunning) {
      finishTest();
    }
  }
  animHandle = requestAnimationFrame(step);
}

function drawLightning2D() {
  let pts = 'M 425 118 ';
  for (let y = 132; y <= 292; y += 16) {
    const x = 425 + (Math.random() - 0.5) * 26;
    pts += `L ${x.toFixed(1)} ${y} `;
  }
  pts += 'L 425 302';
  const arc1 = document.getElementById('lightningArc2d');
  const arc2 = document.getElementById('lightningArcCore');
  arc1.setAttribute('d', pts);
  arc2.setAttribute('d', pts);
  arc1.setAttribute('opacity', '0.95');
  arc2.setAttribute('opacity', '0.95');
}

function drawScopeWave(wave, p) {
  const peakX = wave === '4/10' ? 88 : (wave === '30/60' ? 105 : 95);
  const maxX  = 75 + Math.floor(74 * Math.min(1, p * 1.15));
  let d = 'M 75 276 ';
  for (let x = 76; x <= maxX; x += 2) {
    const t = x - 75;
    const peakT = peakX - 75;
    let yOff = 0;
    if (t <= peakT) {
      yOff = 42 * Math.sin((t / peakT) * (Math.PI / 2));
    } else {
      yOff = 42 * Math.exp(-(t - peakT) / (wave === '30/60' ? 38 : 22));
    }
    d += `L ${x} ${(276 - yOff).toFixed(1)} `;
  }
  document.getElementById('scopeWave').setAttribute('d', d);
}

function setNeedle(norm) {
  const angleDeg = -135 + norm * 180;
  const rad = (angleDeg * Math.PI) / 180;
  const x2 = 340 + 16 * Math.cos(rad);
  const y2 = 206 + 16 * Math.sin(rad);
  const needle = document.getElementById('vrNeedle');
  needle.setAttribute('x2', x2.toFixed(1));
  needle.setAttribute('y2', y2.toFixed(1));
}

function finishTest() {
  const sysV  = +document.getElementById('sVolt').value;
  const iKA   = getSelectedCurrent();
  const wave  = document.getElementById('iWave').value;
  const atype = document.getElementById('aType').value;

  const vr     = calcVr(sysV, iKA, wave, atype);
  const bil    = SYS_DATA[sysV]?.bil ?? 170;
  const result = getResult(vr, sysV);

  pendingObs = { sysV, iKA, wave, atype, vr, bil, result };

  isRunning = false;
  canAdd    = true;
  surgeCount++;
  document.getElementById('surgeCountTxt').textContent = String(surgeCount).padStart(2, '0');

  document.getElementById('lightningArc2d').setAttribute('opacity', '0');
  document.getElementById('lightningArcCore').setAttribute('opacity', '0');
  document.getElementById('busFlowArrows').setAttribute('opacity', '0');
  document.getElementById('gndFlowArrows').setAttribute('opacity', '0');
  document.getElementById('genScreenTxt').textContent = 'READY';

  setNeedle(Math.min(0.95, vr / bil));
  drawScopeWave(wave, 1);
  set2DMeters(`${iKA} kA`, `${vr} kV`, `BIL ${bil}kV`, result, result === 'PASS' ? '#059669' : '#dc2626');

  document.getElementById('bRun').disabled = false;
  document.getElementById('bRun').textContent = '▶ RUN TEST';
  document.getElementById('bAdd').disabled = false;

  setInst(`Test complete (Vᵣ = <strong>${vr} kV</strong>). Click <strong>ADD</strong> to record reading &amp; plot V–I Curve.`);
}

function addObs() {
  if (!pendingObs) return;
  observations.push({ ...pendingObs, sr: observations.length + 1 });
  renderTable();
  renderChart();

  pendingObs = null;
  canAdd     = false;
  document.getElementById('bAdd').disabled = true;
  setInst('Saved! Adjust <strong>Discharge Current</strong> slider &amp; run again to plot multi-point V–I curve.');
}

function resetAll() {
  isRunning  = false;
  canAdd     = false;
  pendingObs = null;
  surgeCount = 0;
  cancelAnimationFrame(animHandle);

  document.getElementById('surgeCountTxt').textContent = '00';
  document.getElementById('timerText').textContent = '00:00:00';
  document.getElementById('lightningArc2d').setAttribute('opacity', '0');
  document.getElementById('lightningArcCore').setAttribute('opacity', '0');
  document.getElementById('busFlowArrows').setAttribute('opacity', '0');
  document.getElementById('gndFlowArrows').setAttribute('opacity', '0');
  document.getElementById('scopeWave').setAttribute('d', 'M 75 276 L 149 276');
  setNeedle(0);

  document.getElementById('bRun').textContent = '▶ RUN TEST';
  document.getElementById('bRun').disabled = !(setupComplete && isPowered);
  document.getElementById('bAdd').disabled = true;

  const sysV = +document.getElementById('sVolt').value;
  const bil  = SYS_DATA[sysV]?.bil ?? 170;

  if (setupComplete && isPowered) {
    document.getElementById('genScreenTxt').textContent = 'READY';
    set2DMeters('-- kA', '-- kV', `BIL ${bil}kV`, 'READY', '#059669');
    setInst('Observations cleared. Set parameters and click <strong>RUN TEST</strong>.');
  } else if (setupComplete) {
    set2DMeters('-- kA', '-- kV', 'BIL --', 'OFF', '#64748b');
    setInst('Setup Complete! Click the red <strong>POWER ON</strong> button to energize the lab.');
  } else {
    set2DMeters('-- kA', '-- kV', 'BIL --', 'OFF', '#64748b');
  }

  observations = [];
  renderTable();
  if (viChart) { viChart.destroy(); viChart = null; }
  const ctx = document.getElementById('viChart').getContext('2d');
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

function printReport() {
  if (observations.length === 0) {
    alert('No observations recorded.\nRun at least one test and click ADD before printing.');
    return;
  }
  window.print();
}

function set2DMeters(curr, volt, bil, stat, color) {
  const cEl = document.getElementById('svgCurrVal');
  const vEl = document.getElementById('svgVoltVal');
  const bEl = document.getElementById('svgBilVal');
  const sEl = document.getElementById('svgStatVal');
  cEl.textContent = curr; cEl.setAttribute('fill', color);
  vEl.textContent = volt; vEl.setAttribute('fill', color);
  bEl.textContent = bil;  bEl.setAttribute('fill', color === '#64748b' ? '#64748b' : '#0f172a');
  sEl.textContent = stat; sEl.setAttribute('fill', color);
}

function setInst(html) {
  document.getElementById('instText').innerHTML = html;
}

function renderTable() {
  const tbody = document.getElementById('obsBody');
  if (observations.length === 0) {
    tbody.innerHTML = '<tr class="no-data"><td colspan="7">Complete setup, turn Power ON, run a test &amp; click ADD.</td></tr>';
    return;
  }
  tbody.innerHTML = observations.map(o => `
    <tr>
      <td>${o.sr}</td>
      <td>${o.sysV}</td>
      <td>${o.iKA}</td>
      <td>${o.vr}</td>
      <td>${o.bil}</td>
      <td>${o.wave}</td>
      <td class="${o.result === 'PASS' ? 'pass' : 'fail'}">${o.result}</td>
    </tr>
  `).join('');
}

function renderChart() {
  const ctx    = document.getElementById('viChart').getContext('2d');
  const sorted = [...observations].sort((a, b) => a.iKA - b.iKA);

  if (viChart) viChart.destroy();

  viChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: sorted.map(o => o.iKA + ' kA'),
      datasets: [{
        label: 'Residual Voltage Vᵣ (kV)',
        data: sorted.map(o => o.vr),
        borderColor:     '#0284c7',
        backgroundColor: 'rgba(2,132,199,0.12)',
        pointBackgroundColor: '#059669',
        pointBorderColor:     '#0284c7',
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2.5,
        tension: 0.35,
        fill: true,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 450 },
      plugins: {
        legend: { labels: { color: '#1e293b', font: { size: 10.5, weight: 'bold' } } },
        tooltip: {
          backgroundColor: 'rgba(15,23,42,0.92)',
          titleColor: '#38bdf8',
          bodyColor:  '#f8fafc',
        },
      },
      scales: {
        x: {
          ticks: { color: '#475569', font: { size: 9.5 } },
          grid:  { color: '#e2e8f0' },
          title: { display: true, text: 'Discharge Current (kA)', color: '#334155', font: { size: 10, weight: 'bold' } },
        },
        y: {
          ticks: { color: '#475569', font: { size: 9.5 } },
          grid:  { color: '#e2e8f0' },
          title: { display: true, text: 'Residual Voltage (kV)', color: '#334155', font: { size: 10, weight: 'bold' } },
        },
      },
    },
  });
}
