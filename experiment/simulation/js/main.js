/* =================================================================
   Virtual Labs Portal + 3D Lightning Arrester Virtual Lab
   Developer : Saurabh Bedi | REC Banda
   Three.js r128 + Chart.js 3.9.1
   ================================================================= */

'use strict';

// =================================================================
//  PORTAL NAVIGATION, 10-QUESTION QUIZZES & FEEDBACK
// =================================================================
function toggleSidebar() {
  document.getElementById('vlSidebar').classList.toggle('collapsed');
  setTimeout(onResize, 220);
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
  if (tabId === 'simulation') {
    requestAnimationFrame(() => {
      onResize();
      syncCamera();
    });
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
//  3D SIMULATION GLOBALS (Three.js r128 + Chart.js 3.9.1)
// =================================================================
let scene, camera, renderer, raycaster;
let arresterGroup = null;
let lightningLines = [];
let hoverTargets = [];
let hoveredGroup = null;
let frame = 0;

let isDrag = false, prevMX = 0, prevMY = 0;
let camTheta = 0.55, camPhi = 0.42, camR = 13.5;
const CAM_TARGET = new THREE.Vector3(0, 2.5, 0);

const VIEW_PRESETS = [
  { theta: 0.55,            phi: 0.42, r: 13.5 },
  { theta: 0,               phi: 0.35, r: 11   },
  { theta: Math.PI / 2,     phi: 0.38, r: 11   },
  { theta: -Math.PI / 2,    phi: 0.38, r: 11   },
  { theta: 0.55,            phi: 1.42, r: 10   },
];
let viewIdx = 0;

let isPowered  = false;
let isRunning  = false;
let canAdd     = false;
let pendingObs = null;
let observations = [];
let viChart    = null;
let runTimer   = null;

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

// =================================================================
//  ENTRY POINT
// =================================================================
window.addEventListener('load', () => {
  renderQuiz('pre');
  renderQuiz('post');

  initScene();
  buildRoom();
  buildEquipment();
  setupMouse();
  onCurrentSlide();
  animate();

  const hash = location.hash.replace('#', '');
  if (hash && document.getElementById('tab-' + hash)) {
    switchTab(hash);
  }
});
window.addEventListener('resize', onResize);

// =================================================================
//  THREE.JS SCENE SETUP
// =================================================================
function initScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd2dce6);
  scene.fog = new THREE.FogExp2(0xd2dce6, 0.014);

  camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
  syncCamera();

  const canvas = document.getElementById('labCanvas');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  raycaster = new THREE.Raycaster();
  onResize();

  scene.add(new THREE.AmbientLight(0xdbe4ee, 0.38));
  scene.add(new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 0.30));

  const keyLight = new THREE.DirectionalLight(0xffffff, 0.44);
  keyLight.position.set(-6, 10, 7);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const tubes = [
    [-5, 7.6, -5], [0, 7.6, -5], [5, 7.6, -5],
    [-5, 7.6,  2], [0, 7.6,  2], [5, 7.6,  2],
  ];
  tubes.forEach(([x, y, z]) => {
    const pt = new THREE.PointLight(0xf8fbff, 0.08, 16);
    pt.position.set(x, y, z);
    scene.add(pt);
    addMesh(new THREE.BoxGeometry(0.16, 0.06, 1.38),
            new THREE.MeshPhongMaterial({ color: 0x64748b }),
            x, y + 0.04, z);
    addMesh(new THREE.BoxGeometry(0.09, 0.04, 1.3),
            new THREE.MeshBasicMaterial({ color: 0xffffff }),
            x, y, z);
  });

  const strobe = new THREE.PointLight(0xff2200, 0, 9);
  strobe.name = 'strobe';
  strobe.position.set(0, 7.2, 0);
  scene.add(strobe);

  const arcGlow = new THREE.PointLight(0x2563eb, 0, 7);
  arcGlow.name = 'arcGlow';
  arcGlow.position.set(0, 4.5, -1.5);
  scene.add(arcGlow);
}

function buildRoom() {
  const floorM = mat(0xc6d1dc, 18);
  const floor  = addMesh(new THREE.PlaneGeometry(22, 22), floorM, 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;

  scene.add(new THREE.GridHelper(22, 22, 0x8294a8, 0xa8b6c6));

  const ceil = addMesh(new THREE.PlaneGeometry(22, 22), mat(0xdce4ee, 8), 0, 8, 0);
  ceil.rotation.x = Math.PI / 2;

  const wm = new THREE.MeshLambertMaterial({ color: 0xb8c4d0, side: THREE.DoubleSide });
  addMesh(new THREE.PlaneGeometry(22, 8), wm, 0, 4, -11);
  const lw = addMesh(new THREE.PlaneGeometry(22, 8), wm.clone(), -11, 4, 0);
  lw.rotation.y = Math.PI / 2;
  const rw = addMesh(new THREE.PlaneGeometry(22, 8), wm.clone(), 11, 4, 0);
  rw.rotation.y = -Math.PI / 2;

  for (let x = -10; x <= 10; x++) {
    addMesh(
      new THREE.PlaneGeometry(1, 1.4),
      new THREE.MeshBasicMaterial({ color: x % 2 === 0 ? 0xfacc15 : 0x1e293b, side: THREE.DoubleSide }),
      x, 0.7, -10.98
    );
  }

  const beamM = mat(0x94a3b8);
  for (let z = -9; z <= 7; z += 8) {
    addMesh(new THREE.BoxGeometry(22, 0.18, 0.18), beamM, 0, 7.9, z);
  }
  for (let x = -8; x <= 8; x += 8) {
    addMesh(new THREE.BoxGeometry(0.18, 0.18, 22), beamM.clone(), x, 7.9, 0);
  }

  [-10.98, 10.98].forEach((x, i) => {
    const sign = addMesh(new THREE.PlaneGeometry(1.6, 0.8),
                         new THREE.MeshBasicMaterial({ color: 0xdc2626, side: THREE.DoubleSide }),
                         x, 4, 0);
    sign.rotation.y = i === 0 ? Math.PI / 2 : -Math.PI / 2;
  });

  const stripM = new THREE.MeshBasicMaterial({ color: 0xeab308 });
  for (const [x, z, rY] of [
    [0, -10.5, 0], [0, 10.5, Math.PI],
    [-10.5, 0, Math.PI / 2], [10.5, 0, -Math.PI / 2]
  ]) {
    const s = addMesh(new THREE.BoxGeometry(21, 0.03, 0.12), stripM.clone(), x, 0.02, z);
    s.rotation.y = rY;
  }
}

// =================================================================
//  ALL EQUIPMENT (Each tagged with Hover Name & Function)
// =================================================================
function buildEquipment() {
  buildTestBench();
  buildArrester();
  buildHVTransformer();
  buildImpulseGenerator();
  buildOscilloscope();
  buildVoltageDivider();
  buildGroundBus();
  buildCables();
  buildControlDesk();
  buildSafetyBarrier();
}

function registerHover(group, name, desc) {
  group.userData.equipName = name;
  group.userData.equipDesc = desc;
  if (!hoverTargets.includes(group)) hoverTargets.push(group);
}

function buildTestBench() {
  const grp = new THREE.Group();
  const bm = mat(0x64748b);
  const lm = mat(0x475569);

  addToGroup(grp, new THREE.BoxGeometry(10, 0.12, 2.8), bm, 0, 1.44, -0.6);
  [[-4.6, 0.72, -1.8], [4.6, 0.72, -1.8], [-4.6, 0.72, 0.6], [4.6, 0.72, 0.6]].forEach(p => {
    addToGroup(grp, new THREE.BoxGeometry(0.09, 1.44, 0.09), lm, ...p);
  });
  addToGroup(grp, new THREE.BoxGeometry(10, 0.08, 2.8), mat(0x94a3b8), 0, 0.5, -0.6);
  addToGroup(grp, new THREE.BoxGeometry(9.8, 0.025, 2.6),
             new THREE.MeshPhongMaterial({ color: 0x22773d, shininess: 45 }), 0, 1.52, -0.6);
  addToGroup(grp, new THREE.BoxGeometry(10, 0.04, 0.05),
             new THREE.MeshPhongMaterial({ color: 0x94a3b8, shininess: 120 }), 0, 1.5, 0.74);

  scene.add(grp);
  registerHover(grp, 'HV Insulated Test Bench',
    'Grounded steel test platform topped with a high-voltage rubber insulation mat.');
}

function buildArrester() {
  if (arresterGroup) {
    hoverTargets = hoverTargets.filter(t => t !== arresterGroup);
    scene.remove(arresterGroup);
    arresterGroup = null;
  }

  const grp = new THREE.Group();
  grp.name = 'arrester';

  const isPolymer = document.getElementById('aType').value === 'polymer';
  const bodyColor = isPolymer ? 0x8b6b47 : 0xd6cbb8;
  const shininess = isPolymer ? 20 : 65;

  const bodyM = new THREE.MeshPhongMaterial({
    color: bodyColor, shininess,
    specular: isPolymer ? 0x111111 : 0x333333,
  });
  const metalM = new THREE.MeshPhongMaterial({
    color: 0x94a3b8, shininess: 180, specular: 0x64748b,
  });
  const baseM = new THREE.MeshPhongMaterial({
    color: 0x64748b, shininess: 120,
  });

  const SHEDS = 14, SPACING = 0.37;
  for (let i = 0; i < SHEDS; i++) {
    const y = i * SPACING;
    addToGroup(grp, new THREE.CylinderGeometry(0.09, 0.09, SPACING, 14), bodyM, 0, y + SPACING / 2, 0);
    addToGroup(grp, new THREE.CylinderGeometry(0.31, 0.31, 0.055, 24), bodyM, 0, y + 0.07, 0);
    if (!isPolymer) {
      addToGroup(grp, new THREE.CylinderGeometry(0.21, 0.21, 0.04, 20), bodyM, 0, y + 0.14, 0);
    }
  }

  addToGroup(grp, new THREE.CylinderGeometry(0.11, 0.11, 0.24, 16), metalM, 0, SHEDS * SPACING + 0.08, 0);
  addToGroup(grp, new THREE.SphereGeometry(0.09, 14, 14), metalM.clone(), 0, SHEDS * SPACING + 0.28, 0);
  addToGroup(grp, new THREE.CylinderGeometry(0.21, 0.23, 0.14, 16), baseM, 0, -0.07, 0);
  addToGroup(grp, new THREE.BoxGeometry(0.32, 0.05, 0.08), metalM.clone(), 0.22, -0.07, 0);

  grp.position.set(0, 1.52, -1.5);
  scene.add(grp);
  arresterGroup = grp;

  const label = isPolymer
    ? 'Lightning Arrester — Polymer (Class 2)'
    : 'Lightning Arrester — Porcelain (Class 1)';
  registerHover(grp, label,
    'Device Under Test (ZnO varistor stack). Clamps high-voltage surges to safe Residual Voltage Vr.');
}

function rebuildArrester() {
  buildArrester();
}

function buildHVTransformer() {
  const grp = new THREE.Group();
  const tankM = new THREE.MeshPhongMaterial({ color: 0x2c3f30, shininess: 25 });
  addToGroup(grp, new THREE.BoxGeometry(1.4, 2.1, 1.0), tankM, 0, 0, 0);

  const finM = new THREE.MeshPhongMaterial({ color: 0x1e2e22 });
  for (let z = -0.4; z <= 0.4; z += 0.2) {
    addToGroup(grp, new THREE.BoxGeometry(0.055, 1.6, 0.6), finM, 0.75, 0, z);
    addToGroup(grp, new THREE.BoxGeometry(0.055, 1.6, 0.6), finM.clone(), -0.75, 0, z);
  }

  const bushM = new THREE.MeshPhongMaterial({ color: 0xe8d8b0, shininess: 60 });
  for (let i = 0; i < 7; i++) {
    addToGroup(grp, new THREE.CylinderGeometry(0.1 - i * 0.004, 0.1 - i * 0.004, 0.065, 14), bushM, 0, 1.08 + i * 0.22, 0);
    addToGroup(grp, new THREE.CylinderGeometry(0.055, 0.055, 0.155, 10), bushM, 0, 1.11 + i * 0.22, 0);
  }
  addToGroup(grp, new THREE.TorusGeometry(0.14, 0.02, 8, 24),
             new THREE.MeshPhongMaterial({ color: 0xbbbbbb, shininess: 200 }), 0, 1.08 + 7 * 0.22, 0);

  const lvBushM = new THREE.MeshPhongMaterial({ color: 0xd0c8a0, shininess: 40 });
  for (const z of [-0.25, 0.25]) {
    const lb = addToGroup(grp, new THREE.CylinderGeometry(0.07, 0.07, 0.42, 10), lvBushM, 0, 0, z);
    lb.rotation.x = Math.PI / 2;
    lb.position.set(-0.9, 0.5, z);
  }
  addToGroup(grp, new THREE.BoxGeometry(0.75, 0.38, 0.015),
             new THREE.MeshBasicMaterial({ color: 0x002244 }), 0, -0.6, 0.52);

  grp.position.set(-5, 2.55, -1.5);
  scene.add(grp);
  registerHover(grp, 'HV Test Transformer',
    'Oil-cooled step-up transformer with 7-shed porcelain bushing and top corona grading ring.');
}

function buildImpulseGenerator() {
  const grp = new THREE.Group();
  const cabM = new THREE.MeshPhongMaterial({ color: 0x3a2a18, shininess: 15 });
  addToGroup(grp, new THREE.BoxGeometry(1.1, 1.9, 0.72), cabM, 0, 0, 0);

  const panM = new THREE.MeshPhongMaterial({ color: 0x2c2010, shininess: 8 });
  addToGroup(grp, new THREE.PlaneGeometry(1.0, 1.8), panM, 0, 0, 0.37);

  const lcd = addToGroup(grp, new THREE.PlaneGeometry(0.68, 0.28),
                         new THREE.MeshBasicMaterial({ color: 0x1e293b }), 0, 0.52, 0.375);
  lcd.name = 'genLcd';

  const knobM = new THREE.MeshPhongMaterial({ color: 0x111111, shininess: 100 });
  [[-0.26, 0.1], [0, 0.1], [0.26, 0.1], [-0.2, -0.22], [0.2, -0.22]].forEach(([x, y]) => {
    const k = addToGroup(grp, new THREE.CylinderGeometry(0.052, 0.052, 0.04, 12), knobM, x, y, 0.39);
    k.rotation.x = Math.PI / 2;
  });

  [[0xdd0000, -0.15], [0x00aa00, 0], [0x00aa00, 0.15]].forEach(([c, x]) => {
    const b = addToGroup(grp, new THREE.CylinderGeometry(0.038, 0.038, 0.03, 10),
                          new THREE.MeshPhongMaterial({ color: c, shininess: 80 }), x, -0.5, 0.39);
    b.rotation.x = Math.PI / 2;
  });

  addToGroup(grp, new THREE.CylinderGeometry(0.07, 0.07, 0.3, 10),
             new THREE.MeshPhongMaterial({ color: 0xdd4400, shininess: 80 }), 0, 1.1, 0);
  addToGroup(grp, new THREE.TorusGeometry(0.12, 0.018, 7, 20),
             new THREE.MeshPhongMaterial({ color: 0xbbbbbb, shininess: 180 }), 0, 1.3, 0);

  grp.position.set(5, 2.5, -1.5);
  scene.add(grp);
  registerHover(grp, 'Impulse Surge Generator',
    'Generates calibrated 8/20 μs, 4/10 μs & 30/60 μs high-current surges from 1 kA to 40 kA.');
}

function buildOscilloscope() {
  const grp = new THREE.Group();
  addToGroup(grp, new THREE.BoxGeometry(1.4, 0.95, 0.72),
             new THREE.MeshPhongMaterial({ color: 0x1a2520, shininess: 12 }), 0, 0, 0);
  addToGroup(grp, new THREE.BoxGeometry(0.88, 0.72, 0.02),
             new THREE.MeshPhongMaterial({ color: 0x0d1810, shininess: 5 }), -0.1, 0.06, 0.37);

  const scr = addToGroup(grp, new THREE.PlaneGeometry(0.78, 0.62),
                         new THREE.MeshBasicMaterial({ color: 0x0f172a }), -0.1, 0.06, 0.38);
  scr.name = 'scopeScreen';

  const gridLM = new THREE.LineBasicMaterial({ color: 0x006622 });
  for (let v = -0.25; v <= 0.3; v += 0.1) {
    mkLine(grp, [[-0.4, v + 0.06, 0.39], [0.3, v + 0.06, 0.39]], gridLM);
    mkLine(grp, [[v - 0.1, -0.25, 0.39], [v - 0.1, 0.37, 0.39]], gridLM);
  }

  const kM = new THREE.MeshPhongMaterial({ color: 0x444444, shininess: 80 });
  for (let i = 0; i < 4; i++) {
    const k = addToGroup(grp, new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10), kM, 0.52, 0.28 - i * 0.17, 0.39);
    k.rotation.x = Math.PI / 2;
  }

  const bncM = new THREE.MeshPhongMaterial({ color: 0x888888, shininess: 150 });
  for (const x of [-0.4, -0.2, 0, 0.2]) {
    const c = addToGroup(grp, new THREE.CylinderGeometry(0.025, 0.025, 0.055, 8), bncM, x, -0.4, 0.39);
    c.rotation.x = Math.PI / 2;
  }

  grp.position.set(-5, 2.15, 1.0);
  scene.add(grp);
  registerHover(grp, 'Digital Storage Oscilloscope (DSO)',
    'Captures microsecond surge current and clamped residual voltage waveforms from the divider.');
}

function buildVoltageDivider() {
  const grp = new THREE.Group();
  const capM  = new THREE.MeshPhongMaterial({ color: 0x3a1515, shininess: 10 });
  const diskM = new THREE.MeshPhongMaterial({ color: 0x1a1a1a, shininess: 5 });
  const stemM = new THREE.MeshPhongMaterial({ color: 0xbbbbbb, shininess: 110 });

  const UNITS = 6, SP = 0.44;
  for (let i = 0; i < UNITS; i++) {
    addToGroup(grp, new THREE.CylinderGeometry(0.14, 0.14, 0.33, 14), capM,  0, i * SP + 0.165, 0);
    addToGroup(grp, new THREE.CylinderGeometry(0.21, 0.21, 0.05,  16), diskM, 0, i * SP + 0.345, 0);
  }
  addToGroup(grp, new THREE.SphereGeometry(0.07, 10, 10), stemM, 0, UNITS * SP + 0.07, 0);
  addToGroup(grp, new THREE.BoxGeometry(0.28, 0.14, 0.02),
             new THREE.MeshBasicMaterial({ color: 0x003366 }), 0, 0.5, 0.17);

  grp.position.set(2.8, 1.52, 1.0);
  scene.add(grp);
  registerHover(grp, 'Capacitive Voltage Divider',
    '6-stage HV divider that steps down kilovolt impulse surges safely for oscilloscope measurement.');
}

function buildGroundBus() {
  const grp = new THREE.Group();
  const busM = new THREE.MeshPhongMaterial({ color: 0x226633, shininess: 50 });
  addToGroup(grp, new THREE.BoxGeometry(11, 0.04, 0.07), busM, 0, 1.52, 1.6);

  const studM = new THREE.MeshPhongMaterial({ color: 0x33aa44, shininess: 100 });
  for (let x = -4.5; x <= 4.5; x += 1.5) {
    addToGroup(grp, new THREE.CylinderGeometry(0.025, 0.025, 0.1, 8), studM, x, 1.57, 1.6);
  }
  for (const x of [-4, 0, 4]) {
    addToGroup(grp, new THREE.BoxGeometry(0.03, 0.4, 0.03), busM.clone(), x, 1.3, 1.6);
    for (let j = 0; j < 3; j++) {
      addToGroup(grp, new THREE.BoxGeometry(0.28 - j * 0.08, 0.025, 0.025), busM.clone(), x, 1.1 - j * 0.06, 1.6);
    }
  }
  scene.add(grp);
  registerHover(grp, 'Copper Grounding Busbar',
    'Low-impedance earth busbar safely routing kiloampere arrester discharge currents to ground.');
}

function buildCables() {
  cable([[-5, 3.85, -1.5], [-3.5, 5.3, -1.5], [0, 5.6, -1.5], [0, 5.5, -1.5]], 0xff4400);
  cable([[5, 3.7, -1.5], [3.5, 5.1, -1.5], [0.5, 5.6, -1.5], [0, 5.6, -1.5]], 0xff4400);
  cable([[0.22, 1.52, -1.5], [0.5, 1.53, 1.6]], 0x00cc44);
  cable([[-5, 1.5, -1.5], [-5, 1.52, 1.6], [0, 1.52, 1.6]], 0x00cc44);
  cable([[5, 1.5, -1.5], [5, 1.52, 1.6], [0, 1.52, 1.6]], 0x00cc44);
  cable([[0.3, 2.6, -1.5], [2.8, 3.8, 1.0]], 0x0088ff);
  cable([[2.8, 2.9, 1.0], [-5, 2.5, 1.0]], 0x888800);
}

function buildControlDesk() {
  const grp = new THREE.Group();
  const deskM = mat(0x64748b);
  addToGroup(grp, new THREE.BoxGeometry(5.5, 0.1, 1.5), deskM, 0, 1.0, 7.5);

  [[-2.3, 0.5, 6.9], [2.3, 0.5, 6.9], [-2.3, 0.5, 8.1], [2.3, 0.5, 8.1]].forEach(p => {
    addToGroup(grp, new THREE.BoxGeometry(0.07, 1.0, 0.07), mat(0x475569), ...p);
  });

  addToGroup(grp, new THREE.BoxGeometry(1.6, 0.03, 0.4), deskM.clone(), 0, 1.07, 7.4);
  const mon = addToGroup(grp, new THREE.BoxGeometry(1.4, 0.95, 0.055),
                         new THREE.MeshPhongMaterial({ color: 0x1e293b, shininess: 60 }), 0, 1.63, 7.14);
  mon.rotation.x = 0.14;
  const monScr = addToGroup(grp, new THREE.PlaneGeometry(1.2, 0.8),
                            new THREE.MeshBasicMaterial({ color: 0x1e293b }), 0, 1.63, 7.12);
  monScr.rotation.x = 0.14;
  monScr.name = 'deskMonitor';

  addToGroup(grp, new THREE.BoxGeometry(1.1, 0.03, 0.35),
             new THREE.MeshPhongMaterial({ color: 0x334155, shininess: 50 }), 0, 1.07, 7.75);

  scene.add(grp);
  registerHover(grp, 'Operator Control Desk',
    'Remote monitoring workstation positioned behind the high-voltage exclusion barrier.');
}

function buildSafetyBarrier() {
  const grp = new THREE.Group();
  const poleM = new THREE.MeshPhongMaterial({ color: 0xdd4400, shininess: 40 });
  const ropeM = new THREE.LineBasicMaterial({ color: 0xffcc00 });
  [[-5, 0, 3.5], [0, 0, 3.5], [5, 0, 3.5]].forEach(([x, y, z]) => {
    addToGroup(grp, new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), poleM, x, 0.6, z);
  });
  mkLine(grp, [[-5, 1.1, 3.5], [0, 1.1, 3.5], [5, 1.1, 3.5]], ropeM);
  mkLine(grp, [[-5, 0.8, 3.5], [0, 0.8, 3.5], [5, 0.8, 3.5]], ropeM.clone());
  addToGroup(grp, new THREE.BoxGeometry(1.4, 0.4, 0.02),
             new THREE.MeshBasicMaterial({ color: 0xffcc00 }), 0, 1.15, 3.5);

  scene.add(grp);
  registerHover(grp, 'HV Safety Rope Barrier',
    'Danger High-Voltage perimeter keeping operators clear of energized impulse apparatus.');
}

// =================================================================
//  ANIMATION LOOP & LIGHTNING BOLTS
// =================================================================
function animate() {
  requestAnimationFrame(animate);
  frame++;

  if (isRunning) {
    const strobe = scene.getObjectByName('strobe');
    if (strobe) strobe.intensity = (Math.sin(frame * 0.18) > 0 ? 2.8 : 0);

    const ag = scene.getObjectByName('arcGlow');
    if (ag) ag.intensity = 0.6 + Math.sin(frame * 0.12) * 0.35;

    if (frame % 6 === 0) spawnBolt();
  }

  for (let i = lightningLines.length - 1; i >= 0; i--) {
    const ln = lightningLines[i];
    ln.userData.life -= 0.07;
    if (ln.material) ln.material.opacity = Math.max(0, ln.userData.life);
    if (ln.userData.life <= 0) {
      scene.remove(ln);
      lightningLines.splice(i, 1);
    }
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

function spawnBolt() {
  const pts = [];
  let x = 0, z = -1.5;
  const startY = 5.6, endY = 1.55;
  pts.push(new THREE.Vector3(x, startY, z));
  for (let i = 1; i <= 12; i++) {
    x += (Math.random() - 0.5) * 0.28;
    z += (Math.random() - 0.5) * 0.18;
    pts.push(new THREE.Vector3(x, startY - (startY - endY) * (i / 12), z));
  }
  const col = Math.random() > 0.35 ? 0x0066ff : 0x7c3aed;
  mkLightningLine(pts, col);

  if (Math.random() > 0.65) {
    const branch = [pts[3].clone()];
    let bx = pts[3].x, bz = pts[3].z;
    for (let i = 0; i < 5; i++) {
      bx += (Math.random() - 0.5) * 0.3;
      bz += (Math.random() - 0.5) * 0.2;
      branch.push(new THREE.Vector3(bx, pts[3].y - i * 0.4, bz));
    }
    mkLightningLine(branch, 0x0284c7);
  }
}

function mkLightningLine(pts, color) {
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 1 });
  const ln  = new THREE.Line(geo, mat);
  ln.userData.life = 1.0;
  scene.add(ln);
  lightningLines.push(ln);
}

// =================================================================
//  HOVER RAYCASTING & MOUSE ORBIT CONTROLS
// =================================================================
function setGroupHighlight(grp, on) {
  if (!grp) return;
  grp.traverse(child => {
    if (child.isMesh && child.material && child.material.emissive) {
      if (on) {
        if (child.userData.origEmissive === undefined) {
          child.userData.origEmissive = child.material.emissive.getHex();
        }
        child.material.emissive.setHex(0x0369a1);
      } else if (child.userData.origEmissive !== undefined) {
        child.material.emissive.setHex(child.userData.origEmissive);
      }
    }
  });
}

function handleHover(clientX, clientY) {
  const col = document.getElementById('sceneCol');
  const cv  = document.getElementById('labCanvas');
  const tt  = document.getElementById('equipTooltip');
  const rect = cv.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const mouse = new THREE.Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1
  );

  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(hoverTargets, true);

  let foundGrp = null;
  if (hits.length > 0) {
    let cur = hits[0].object;
    while (cur && !cur.userData.equipName) cur = cur.parent;
    if (cur && cur.userData.equipName) foundGrp = cur;
  }

  if (foundGrp !== hoveredGroup) {
    setGroupHighlight(hoveredGroup, false);
    hoveredGroup = foundGrp;
    setGroupHighlight(hoveredGroup, true);
  }

  if (foundGrp) {
    cv.style.cursor = 'pointer';
    document.getElementById('ttName').textContent = foundGrp.userData.equipName;
    document.getElementById('ttDesc').textContent = foundGrp.userData.equipDesc;
    tt.style.display = 'block';

    const localX = clientX - rect.left + 14;
    const localY = clientY - rect.top - 12;
    const maxX = col.clientWidth - tt.offsetWidth - 10;
    const maxY = col.clientHeight - tt.offsetHeight - 10;
    tt.style.left = Math.max(8, Math.min(localX, maxX)) + 'px';
    tt.style.top  = Math.max(8, Math.min(localY, maxY)) + 'px';
  } else {
    cv.style.cursor = isDrag ? 'grabbing' : 'grab';
    tt.style.display = 'none';
  }
}

function setupMouse() {
  const cv = document.getElementById('labCanvas');

  cv.addEventListener('mousedown', e => {
    isDrag = true; prevMX = e.clientX; prevMY = e.clientY;
    document.getElementById('equipTooltip').style.display = 'none';
  });
  window.addEventListener('mouseup', () => { isDrag = false; });
  window.addEventListener('mousemove', e => {
    if (isDrag) {
      camTheta -= (e.clientX - prevMX) * 0.008;
      camPhi    = Math.max(0.05, Math.min(1.5, camPhi - (e.clientY - prevMY) * 0.008));
      prevMX = e.clientX; prevMY = e.clientY;
      syncCamera();
    } else if (e.target === cv) {
      handleHover(e.clientX, e.clientY);
    }
  });
  cv.addEventListener('mouseleave', () => {
    setGroupHighlight(hoveredGroup, false);
    hoveredGroup = null;
    document.getElementById('equipTooltip').style.display = 'none';
  });

  cv.addEventListener('wheel', e => {
    camR = Math.max(3, Math.min(26, camR + e.deltaY * 0.022));
    syncCamera();
    e.preventDefault();
  }, { passive: false });

  cv.addEventListener('touchstart', e => {
    isDrag = true;
    prevMX = e.touches[0].clientX;
    prevMY = e.touches[0].clientY;
  });
  window.addEventListener('touchend', () => { isDrag = false; });
  window.addEventListener('touchmove', e => {
    if (!isDrag) return;
    camTheta -= (e.touches[0].clientX - prevMX) * 0.009;
    camPhi    = Math.max(0.05, Math.min(1.5, camPhi - (e.touches[0].clientY - prevMY) * 0.009));
    prevMX = e.touches[0].clientX;
    prevMY = e.touches[0].clientY;
    syncCamera();
  });
}

function syncCamera() {
  if (!camera) return;
  camera.position.set(
    CAM_TARGET.x + camR * Math.sin(camTheta) * Math.cos(camPhi),
    CAM_TARGET.y + camR * Math.sin(camPhi),
    CAM_TARGET.z + camR * Math.cos(camTheta) * Math.cos(camPhi)
  );
  camera.lookAt(CAM_TARGET);
}

function onResize() {
  const col = document.getElementById('sceneCol');
  if (!col || !renderer || !camera) return;
  const w = col.clientWidth, h = col.clientHeight;
  if (w > 0 && h > 0) {
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
}

// =================================================================
//  POWER & PARAMETER HANDLERS
// =================================================================
function togglePower() {
  if (isRunning) return;
  isPowered = !isPowered;

  const btn   = document.getElementById('bPower');
  const arrow = document.getElementById('powerArrow');

  const scopeScr = scene.getObjectByName('scopeScreen');
  const genLcd   = scene.getObjectByName('genLcd');
  const deskMon  = scene.getObjectByName('deskMonitor');

  if (isPowered) {
    btn.textContent = 'POWER OFF';
    btn.className   = 'btn-power on';
    arrow.style.display = 'none';
    setBtn('bRun', '▶ RUN TEST', false);
    setDisp('-- kA', '-- kV', '-- kV', 'READY', 'ready');
    setInst('Lab energized! Hover any 3D equipment to inspect it. Choose parameters & click <strong>RUN TEST</strong>.');
    if (scopeScr) scopeScr.material.color.setHex(0x003300);
    if (genLcd)   genLcd.material.color.setHex(0x004400);
    if (deskMon)  deskMon.material.color.setHex(0x0284c7);
  } else {
    btn.textContent = 'POWER ON';
    btn.className   = 'btn-power off';
    arrow.style.display = 'block';
    canAdd     = false;
    pendingObs = null;
    setBtn('bRun', '▶ RUN TEST', true);
    setBtn('bAdd', '➕ ADD', true);
    setDisp('-- kA', '-- kV', '-- kV', 'POWER OFF', 'off');
    setInst('Welcome to the Simulator! Start the Simulator by clicking the <strong>POWER ON</strong> button.');
    if (scopeScr) scopeScr.material.color.setHex(0x1e293b);
    if (genLcd)   genLcd.material.color.setHex(0x1e293b);
    if (deskMon)  deskMon.material.color.setHex(0x1e293b);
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

// =================================================================
//  PHYSICS CALCULATIONS
// =================================================================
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

// =================================================================
//  TEST EXECUTION & UI ACTIONS
// =================================================================
function runTest() {
  if (!isPowered || isRunning) return;
  isRunning  = true;
  canAdd     = false;
  pendingObs = null;

  setBtn('bRun', '⏳ TESTING…', true);
  setBtn('bAdd', '➕ ADD', true);
  setDisp('--', '--', '--', 'TESTING', 'running');
  setInst('Impulse generator firing! Surge discharging across Lightning Arrester...');

  clearTimeout(runTimer);
  runTimer = setTimeout(finishTest, 3400);
}

function finishTest() {
  const sysV  = +document.getElementById('sVolt').value;
  const iKA   = getSelectedCurrent();
  const wave  = document.getElementById('iWave').value;
  const atype = document.getElementById('aType').value;

  const vr     = calcVr(sysV, iKA, wave, atype);
  const bil    = SYS_DATA[sysV]?.bil ?? 0;
  const result = getResult(vr, sysV);

  pendingObs = { sysV, iKA, wave, atype, vr, bil, result };

  setDisp(iKA + ' kA', vr + ' kV', bil + ' kV', result, result.toLowerCase());

  isRunning = false;
  canAdd    = true;

  setBtn('bRun', '▶ RUN TEST', false);
  setBtn('bAdd', '➕ ADD', false);
  setInst(`Test complete (Vᵣ = <strong>${vr} kV</strong>). Click <strong>ADD</strong> to record reading &amp; plot V–I Curve.`);

  const strobe = scene.getObjectByName('strobe');
  const ag     = scene.getObjectByName('arcGlow');
  if (strobe) strobe.intensity = 0;
  if (ag)     ag.intensity     = 0;
}

function addObs() {
  if (!pendingObs) return;
  observations.push({ ...pendingObs, sr: observations.length + 1 });
  renderTable();
  renderChart();

  pendingObs = null;
  canAdd     = false;
  setBtn('bAdd', '➕ ADD', true);
  setInst('Observation saved! Change <strong>Discharge Current</strong> slider &amp; run again to plot multi-point V–I curve.');
}

function cycleView() {
  viewIdx = (viewIdx + 1) % VIEW_PRESETS.length;
  const v = VIEW_PRESETS[viewIdx];
  camTheta = v.theta; camPhi = v.phi; camR = v.r;
  syncCamera();
}

function resetAll() {
  isRunning  = false;
  canAdd     = false;
  pendingObs = null;
  clearTimeout(runTimer);

  lightningLines.forEach(l => scene.remove(l));
  lightningLines.length = 0;

  ['strobe', 'arcGlow'].forEach(n => {
    const l = scene.getObjectByName(n);
    if (l) l.intensity = 0;
  });

  setBtn('bRun', '▶ RUN TEST', !isPowered);
  setBtn('bAdd', '➕ ADD', true);
  if (isPowered) {
    setDisp('-- kA', '-- kV', '-- kV', 'READY', 'ready');
    setInst('Observations cleared. Configure parameters and click <strong>RUN TEST</strong>.');
  } else {
    setDisp('-- kA', '-- kV', '-- kV', 'POWER OFF', 'off');
    setInst('Welcome to the Simulator! Start the Simulator by clicking the <strong>POWER ON</strong> button.');
  }

  observations = [];
  renderTable();
  if (viChart) { viChart.destroy(); viChart = null; }
  const ctx = document.getElementById('viChart').getContext('2d');
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  viewIdx = 0;
  const v = VIEW_PRESETS[0];
  camTheta = v.theta; camPhi = v.phi; camR = v.r;
  syncCamera();
}

function printReport() {
  if (observations.length === 0) {
    alert('No observations recorded.\nRun at least one test and click ADD before printing.');
    return;
  }
  window.print();
}

// =================================================================
//  TABLE & CHART RENDER
// =================================================================
function renderTable() {
  const tbody = document.getElementById('obsBody');
  if (observations.length === 0) {
    tbody.innerHTML = '<tr class="no-data"><td colspan="7">No observations yet. Turn Power ON, run a test &amp; click ADD.</td></tr>';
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
      animation: { duration: 500 },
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

// =================================================================
//  DISPLAY & UTILITY HELPERS
// =================================================================
function setDisp(curr, volt, bil, stat, cls) {
  const cCls = 'lcd-screen lcd-' + (cls || 'off');
  ['dI', 'dV', 'dBIL', 'dStat'].forEach((id, idx) => {
    const el = document.getElementById(id);
    el.textContent = [curr, volt, bil, stat][idx];
    el.className   = cCls;
  });
}

function setInst(html) {
  document.getElementById('instText').innerHTML = html;
}

function setBtn(id, txt, disabled) {
  const el = document.getElementById(id);
  el.textContent = txt;
  el.disabled    = disabled;
}

function mat(color, shininess = 15) {
  return new THREE.MeshPhongMaterial({ color, shininess });
}

function addMesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow    = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

function addToGroup(grp, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow    = true;
  m.receiveShadow = true;
  grp.add(m);
  return m;
}

function cable(pointArrays, color) {
  const pts = pointArrays.map(p => new THREE.Vector3(...p));
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  scene.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color })));
}

function mkLine(target, pointArrays, material) {
  const pts = pointArrays.map(p => new THREE.Vector3(...p));
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const ln  = new THREE.Line(geo, material);
  target.add(ln);
}
