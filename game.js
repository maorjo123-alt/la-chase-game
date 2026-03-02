let unlockedExtreme = false;
let gameInstance = null;

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function computeCarModel({ hp, engine, weight, grip, drive }) {
  // Basic plausibility math (MVP)
  const powerToWeight = hp / (weight / 1000); // hp per ton
  const baseTop = 140 + powerToWeight * 18;   // km/h-ish
  const driveBonus = drive === "AWD" ? 1.08 : drive === "RWD" ? 1.03 : 1.0;
  const handling = clamp((grip / 10) * (weight < 1600 ? 1.05 : 0.95) * driveBonus, 0.55, 1.2);
  const accel = clamp((powerToWeight / 250) * 1.2 * driveBonus, 0.4, 2.2); // arbitrary scale
  const durability = clamp(100 + (weight / 35) - (powerToWeight * 8), 80, 220); // heavier car survives more

  return {
    topSpeed: clamp(baseTop * 3.2, 320, 1200), // convert to Phaser velocity-ish
    accelForce: 220 * accel,
    turnRate: 0.03 * handling,
    grip: handling,
    hpMax: durability,
  };
}

function needsPaywall(hp, engine) {
  return hp >= 900 && engine >= 4.0 && !unlockedExtreme;
}

function uiValues() {
  return {
    hp: Number(document.getElementById("hp").value),
    engine: Number(document.getElementById("engine").value),
    weight: Number(document.getElementById("weight").value),
    grip: Number(document.getElementById("grip").value),
    drive: document.getElementById("drive").value,
    difficulty: document.getElementById("difficulty").value,
  };
}

function showPerf(model) {
  const perf = document.getElementById("perf");
  perf.innerHTML =
    `Performance: topSpeed=${Math.round(model.topSpeed)} | accel=${Math.round(model.accelForce)} | turn=${model.turnRate.toFixed(3)} | durability=${Math.round(model.hpMax)}`;
}

function show(el, yes) { el.style.display = yes ? "block" : "none"; }

document.getElementById("previewBtn").onclick = () => {
  const v = uiValues();
  const model = computeCarModel(v);
  showPerf(model);
};

document.getElementById("startBtn").onclick = () => {
  const v = uiValues();
  const msg = document.getElementById("msg");
  msg.textContent = "";

  if (needsPaywall(v.hp, v.engine)) {
    show(document.getElementById("paywall"), true);
    show(document.getElementById("setup"), true);
    msg.innerHTML = `<span class="error">This build requires unlock.</span>`;
    return;
  }

  startGame(v);
};

document.getElement
