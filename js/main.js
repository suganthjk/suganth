import { drawBasin } from "./scene.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas?.getContext("2d");

if (!(canvas instanceof HTMLCanvasElement) || !context) {
  throw new Error("Unable to initialize the game canvas.");
}

const width = 960;
const height = 600;
const levelButtons = document.querySelectorAll(".level-button");
const levelCaption = document.querySelector("#level-caption");
const levelNames = ["Sulfur Flats · Upper Basin", "Emberworks · Pressure Fields"];
let activeLevel = 0;
const motorButtons = Array.from(document.querySelectorAll(".motor-toggle"));
const steamModule = document.querySelector(".steam-module");
const steamControl = document.querySelector("#steam-control");
const steamValue = document.querySelector("#steam-value");
const ventVoltage = document.querySelector("#vent-voltage");
const motorOneVoltage = document.querySelector("#motor-one-voltage");
const motorTwoVoltage = document.querySelector("#motor-two-voltage");
const motorOneSpeed = document.querySelector("#motor-one-speed");
const motorTwoSpeed = document.querySelector("#motor-two-speed");
const pressureGauge = document.querySelector("#pressure-gauge");
const pressureValue = document.querySelector("#pressure-value");
const pressureStatus = document.querySelector("#pressure-status");
const thermalResource = document.querySelector("#thermal-resource");
const thermalValue = document.querySelector("#thermal-value");
const waterResource = document.querySelector("#water-resource");
const waterValue = document.querySelector("#water-value");

if (
  motorButtons.length !== 2 ||
  !steamModule ||
  !steamControl ||
  !steamValue ||
  !ventVoltage ||
  !motorOneVoltage ||
  !motorTwoVoltage ||
  !motorOneSpeed ||
  !motorTwoSpeed ||
  !pressureGauge ||
  !pressureValue ||
  !pressureStatus ||
  !thermalResource ||
  !thermalValue ||
  !waterResource ||
  !waterValue
) {
  throw new Error("Unable to initialize the basin control station.");
}

function setLevel(level) {
  activeLevel = level;
  levelButtons.forEach((button) => {
    const isActive = Number(button.dataset.level) === activeLevel;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  if (levelCaption) levelCaption.textContent = levelNames[activeLevel];
  canvas.setAttribute(
    "aria-label",
    `${levelNames[activeLevel]}, a geothermal basin with rocky platforms, steam vents, geysers, and industrial machinery`,
  );
}

levelButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const level = Number(button.dataset.level);
    if (Number.isInteger(level) && level >= 0 && level < levelNames.length) {
      setLevel(level);
    }
  });
});

window.addEventListener("keydown", (event) => {
  if (event.key === "1" || event.key === "2") {
    setLevel(Number(event.key) - 1);
  }
});

function updateControlStation() {
  const steam = Number(steamControl.value);
  const supplyVoltage = 24;
  const minMotorVoltage = 6;
  const bypassVoltage = document.querySelector("#bypass-voltage");
  const motorAVolts = (supplyVoltage * steam) / 100;
  const motorBVolts = supplyVoltage - motorAVolts;
  const motorOnePressed = motorButtons[0].getAttribute("aria-pressed") === "true";
  const motorTwoPressed = motorButtons[1].getAttribute("aria-pressed") === "true";
  const motorOneRunning = motorOnePressed && motorAVolts >= minMotorVoltage;
  const motorTwoRunning = motorTwoPressed && motorBVolts >= minMotorVoltage;
  const motorOneLoad = motorOneRunning ? motorAVolts / supplyVoltage : 0;
  const motorTwoLoad = motorTwoRunning ? motorBVolts / supplyVoltage : 0;
  const totalMotorLoad = motorOneLoad + motorTwoLoad;
  const pressure = Math.round(18 + steam * 0.5 + totalMotorLoad * 16);
  const thermal = Math.max(0, 100 - Math.round(steam * 0.24 + totalMotorLoad * 24));
  const water = Math.max(0, 68 - Math.round(steam * 0.1 + totalMotorLoad * 8));

  steamModule.style.setProperty("--wiper-pos", `${steam}%`);
  steamValue.value = `${steam}%`;
  ventVoltage.value = `${motorAVolts.toFixed(1)}V`;
  if (bypassVoltage) bypassVoltage.value = `${motorBVolts.toFixed(1)}V`;
  motorOneVoltage.value = `${motorAVolts.toFixed(1)}V`;
  motorTwoVoltage.value = `${motorBVolts.toFixed(1)}V`;
  pressureValue.value = String(pressure);
  pressureGauge.setAttribute("aria-valuenow", String(pressure));
  pressureGauge.setAttribute("aria-valuetext", `${pressure} pounds per square inch`);
  pressureGauge.style.setProperty("--needle-angle", `${-110 + pressure * 2.2}deg`);
  pressureStatus.textContent = pressure >= 75 ? "HIGH" : pressure < 30 ? "LOW" : "NOMINAL";
  pressureStatus.dataset.level = pressure >= 75 ? "high" : pressure < 30 ? "low" : "nominal";

  thermalResource.value = thermal;
  thermalResource.textContent = `${thermal}%`;
  thermalValue.value = `${thermal}%`;
  waterResource.value = water;
  waterResource.textContent = `${water}%`;
  waterValue.value = `${water}%`;

  const motorConfigs = [
    { button: motorButtons[0], volts: motorAVolts, pressed: motorOnePressed, running: motorOneRunning, speedEl: motorOneSpeed },
    { button: motorButtons[1], volts: motorBVolts, pressed: motorTwoPressed, running: motorTwoRunning, speedEl: motorTwoSpeed },
  ];

  motorConfigs.forEach(({ button, volts, pressed, running, speedEl }) => {
    const status = button.querySelector(".motor-state");
    if (!status) throw new Error("A motor status indicator is missing.");
    if (!pressed) {
      button.dataset.state = "standby";
      status.textContent = "Standby";
      speedEl.value = "0 RPM";
    } else if (!running) {
      button.dataset.state = "undervolt";
      status.textContent = "Undervolt";
      speedEl.value = "0 RPM";
    } else {
      const ratio = volts / supplyVoltage;
      const rpm = Math.round(ratio * 2400);
      const spinDuration = (1.6 - ratio * 1.2).toFixed(2);
      button.dataset.state = "running";
      button.style.setProperty("--motor-speed", `${spinDuration}s`);
      status.textContent = "Running";
      speedEl.value = `${rpm} RPM`;
    }
  });
}

motorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const isRunning = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!isRunning));
    updateControlStation();
  });
});
steamControl.addEventListener("input", updateControlStation);
steamControl.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const directions = {
    arrowdown: -1,
    arrowleft: -1,
    a: -1,
    arrowright: 1,
    arrowup: 1,
    d: 1,
  };

  if (key === "home" || key === "end") {
    event.preventDefault();
    steamControl.value = key === "home" ? steamControl.min : steamControl.max;
  } else if (key in directions) {
    event.preventDefault();
    const step = event.shiftKey ? 10 : 5;
    const nextValue = Number(steamControl.value) + directions[key] * step;
    steamControl.value = String(Math.max(Number(steamControl.min), Math.min(Number(steamControl.max), nextValue)));
  } else {
    return;
  }

  steamControl.dispatchEvent(new Event("input", { bubbles: true }));
});
updateControlStation();

function render(timestamp) {
  drawBasin(context, width, height, timestamp / 1000, activeLevel, Number(steamControl.value) / 100);
  window.requestAnimationFrame(render);
}

window.requestAnimationFrame(render);
