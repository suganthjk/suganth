import { drawBasin } from "./scene.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas?.getContext("2d");

if (!(canvas instanceof HTMLCanvasElement) || !context) {
  throw new Error("Unable to initialize the game canvas.");
}

const width = 960;
const height = 600;

function render(timestamp) {
  drawBasin(context, width, height, timestamp / 1000);
  window.requestAnimationFrame(render);
}

window.requestAnimationFrame(render);
