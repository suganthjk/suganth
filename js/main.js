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

function render(timestamp) {
  drawBasin(context, width, height, timestamp / 1000, activeLevel);
  window.requestAnimationFrame(render);
}

window.requestAnimationFrame(render);
