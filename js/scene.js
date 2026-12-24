const levels = [
  {
    sky: ["#819887", "#d1a26d", "#e7bb7f"],
    sun: "#f6d69a",
    distantRock: "#718676",
    middleRock: "#526c60",
    ground: "#81795b",
    foreground: "#485e4d",
    stone: "#746e55",
    stoneEdge: "#b1a074",
    water: "#67a89a",
    waterLight: "#c5d6a0",
    steam: "239, 230, 202",
    metal: "#586c62",
    metalLight: "#a7a47f",
    glow: "#f0b660",
  },
  {
    sky: ["#172534", "#34424a", "#9b5942"],
    sun: "#f2b76e",
    distantRock: "#384550",
    middleRock: "#303a3d",
    ground: "#55443c",
    foreground: "#333b37",
    stone: "#51453a",
    stoneEdge: "#8e6c4e",
    water: "#ba633d",
    waterLight: "#ffc276",
    steam: "204, 213, 203",
    metal: "#303f43",
    metalLight: "#89938a",
    glow: "#ff9a4f",
  },
];

function polygon(context, points, fill, stroke) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) context.lineTo(x, y);
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = 2;
    context.stroke();
  }
}

let activeSteamRatio = 0.58;

function drawSteam(context, x, y, time, palette, size = 1) {
  const effectiveSize = size * (0.35 + activeSteamRatio * 1.15);
  const alphaScale = 0.25 + activeSteamRatio * 0.95;
  for (let i = 0; i < 5; i += 1) {
    const phase = ((time * 0.62 + i * 0.67) % 3 + 3) % 3;
    const rise = phase / 3;
    const drift = Math.sin(time * 1.1 + i * 1.8) * 15 * effectiveSize;
    context.beginPath();
    context.ellipse(
      x + drift,
      y - rise * 96 * effectiveSize,
      (7 + rise * 17) * effectiveSize,
      (13 + rise * 19) * effectiveSize,
      -0.2,
      0,
      Math.PI * 2,
    );
    context.fillStyle = `rgba(${palette.steam}, ${0.19 * alphaScale * (1 - rise)})`;
    context.fill();
  }
}

function drawPool(context, x, y, rx, ry, time, palette) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fillStyle = palette.stone;
  context.fill();
  context.beginPath();
  context.ellipse(x, y - 3, rx * 0.76, ry * 0.62, 0, 0, Math.PI * 2);
  context.fillStyle = palette.water;
  context.fill();
  context.beginPath();
  context.ellipse(x, y - 4, rx * 0.52, ry * 0.4, 0, 0, Math.PI * 2);
  context.fillStyle = palette.waterLight;
  context.fill();

  const rippleX = x + Math.sin(time * 1.2) * rx * 0.22;
  context.beginPath();
  context.ellipse(rippleX, y - 5, rx * 0.2, ry * 0.12, 0, 0, Math.PI * 2);
  context.strokeStyle = "rgba(255, 242, 194, 0.65)";
  context.lineWidth = 2;
  context.stroke();
  drawSteam(context, x, y - ry, time, palette, Math.min(1, rx / 75));
}

function drawVent(context, x, y, time, palette, scale = 1) {
  polygon(context, [
    [x - 37 * scale, y + 14 * scale],
    [x - 29 * scale, y - 8 * scale],
    [x - 12 * scale, y - 17 * scale],
    [x + 5 * scale, y - 9 * scale],
    [x + 20 * scale, y - 18 * scale],
    [x + 39 * scale, y + 14 * scale],
  ], palette.stone, palette.stoneEdge);
  context.beginPath();
  context.ellipse(x, y + 1 * scale, 19 * scale, 7 * scale, 0, 0, Math.PI * 2);
  context.fillStyle = palette.glow;
  context.fill();
  context.beginPath();
  context.ellipse(x, y, 9 * scale, 3 * scale, 0, 0, Math.PI * 2);
  context.fillStyle = palette.waterLight;
  context.fill();
  drawSteam(context, x, y - 8 * scale, time, palette, 0.7 * scale);
}

function drawGeyser(context, x, baseY, time, palette) {
  const surge = 0.5 + 0.5 * Math.sin(time * 1.15);
  const plumeHeight = 100 + surge * 102;
  const topY = baseY - plumeHeight;

  context.beginPath();
  context.moveTo(x - 24, baseY - 5);
  context.bezierCurveTo(x - 14, baseY - 49, x - 17, topY + 28, x - 4, topY);
  context.quadraticCurveTo(x, topY - 13, x + 5, topY + 2);
  context.bezierCurveTo(x + 19, topY + 43, x + 11, baseY - 43, x + 25, baseY - 5);
  context.closePath();
  context.fillStyle = "rgba(225, 238, 215, 0.8)";
  context.fill();

  context.beginPath();
  context.moveTo(x - 8, baseY - 7);
  context.bezierCurveTo(x - 4, baseY - 48, x - 8, topY + 35, x + 1, topY + 8);
  context.bezierCurveTo(x + 11, topY + 50, x + 3, baseY - 45, x + 10, baseY - 7);
  context.closePath();
  context.fillStyle = "rgba(255, 250, 222, 0.82)";
  context.fill();

  for (let i = 0; i < 7; i += 1) {
    const phase = (time * 0.8 + i / 7) % 1;
    const spread = 22 + phase * 59;
    const dropX = x + Math.sin(i * 8.3 + time * 0.7) * spread;
    const dropY = topY + phase * (plumeHeight * 0.66);
    context.beginPath();
    context.ellipse(dropX, dropY, 2 + phase, 4 + phase * 2, 0, 0, Math.PI * 2);
    context.fillStyle = palette.waterLight;
    context.fill();
  }

  polygon(context, [
    [x - 52, baseY + 18],
    [x - 43, baseY - 8],
    [x - 20, baseY - 18],
    [x - 3, baseY - 11],
    [x + 20, baseY - 20],
    [x + 44, baseY - 7],
    [x + 53, baseY + 18],
  ], palette.stone, palette.stoneEdge);
  context.beginPath();
  context.ellipse(x, baseY - 5, 28, 10, 0, 0, Math.PI * 2);
  context.fillStyle = palette.glow;
  context.fill();
  context.beginPath();
  context.ellipse(x, baseY - 7, 16, 5, 0, 0, Math.PI * 2);
  context.fillStyle = palette.waterLight;
  context.fill();
}

function drawSky(context, width, height, time, palette, industrial) {
  const gradient = context.createLinearGradient(0, 0, 0, height * 0.78);
  gradient.addColorStop(0, palette.sky[0]);
  gradient.addColorStop(0.62, palette.sky[1]);
  gradient.addColorStop(1, palette.sky[2]);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.globalAlpha = 0.9;
  context.fillStyle = palette.sun;
  context.beginPath();
  context.arc(industrial ? 744 : 745, industrial ? 140 : 132, industrial ? 31 : 43, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;

  if (industrial) {
    for (let i = 0; i < 24; i += 1) {
      const x = (i * 181 + 37) % width;
      const y = 42 + ((i * 71) % 190);
      context.fillStyle = "rgba(246, 222, 177, 0.55)";
      context.fillRect(x, y, 2, 2);
    }
  }
}

function drawMountains(context, width, height, palette, industrial) {
  if (industrial) {
    polygon(context, [
      [0, 326], [0, 270], [104, 239], [187, 270], [277, 206], [371, 282],
      [464, 249], [564, 299], [678, 220], [774, 286], [869, 235], [960, 274],
      [960, 390], [0, 390],
    ], palette.distantRock);
    polygon(context, [
      [0, 342], [104, 286], [198, 326], [305, 253], [399, 332], [500, 280],
      [622, 337], [731, 269], [824, 328], [923, 273], [960, 290], [960, 420], [0, 420],
    ], palette.middleRock);
    polygon(context, [[112, 275], [185, 218], [239, 274], [216, 267], [187, 250], [157, 281]], "#d08854");
  } else {
    polygon(context, [
      [0, 313], [0, 252], [92, 210], [182, 282], [294, 180], [415, 294],
      [526, 220], [646, 300], [768, 190], [872, 278], [960, 220], [960, 388], [0, 388],
    ], palette.distantRock);
    polygon(context, [
      [0, 349], [107, 276], [197, 326], [318, 239], [414, 338], [535, 267],
      [660, 342], [773, 260], [866, 323], [960, 267], [960, 411], [0, 411],
    ], palette.middleRock);
  }
}

function drawGround(context, width, height, palette, industrial) {
  const ground = context.createLinearGradient(0, 346, 0, height);
  ground.addColorStop(0, palette.ground);
  ground.addColorStop(1, palette.foreground);
  polygon(context, [
    [0, 401], [138, 370], [270, 398], [394, 361], [522, 395], [670, 357],
    [809, 399], [960, 363], [width, height], [0, height],
  ], ground);
  polygon(context, industrial
    ? [[0, 493], [119, 466], [246, 489], [367, 450], [495, 494], [620, 459], [747, 490], [864, 451], [960, 477], [960, height], [0, height]]
    : [[0, 484], [121, 447], [256, 485], [384, 450], [511, 489], [652, 442], [790, 481], [916, 445], [960, 457], [960, height], [0, height]],
  palette.foreground);

  for (let i = 0; i < 22; i += 1) {
    const x = (i * 149 + 39) % width;
    const y = 405 + ((i * 61) % 171);
    context.fillStyle = i % 3 === 0 ? palette.stoneEdge : "rgba(30, 35, 32, 0.24)";
    context.fillRect(x, y, 3 + (i % 4), 2 + (i % 2));
  }
}

function drawPipe(context, points, palette, width = 8) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) context.lineTo(x, y);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "#202d2e";
  context.lineWidth = width + 5;
  context.stroke();
  context.strokeStyle = palette.metal;
  context.lineWidth = width;
  context.stroke();
  context.strokeStyle = palette.metalLight;
  context.lineWidth = 1.5;
  context.stroke();

  const [lastX, lastY] = points[points.length - 1];
  context.beginPath();
  context.arc(lastX, lastY, width * 0.72, 0, Math.PI * 2);
  context.fillStyle = palette.glow;
  context.fill();
}

function drawPump(context, x, y, scale, palette) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);

  polygon(context, [[-63, 0], [-56, -41], [-42, -50], [38, -50], [53, -37], [61, 0]], palette.metal, "#263335");
  context.fillStyle = palette.metalLight;
  context.fillRect(-45, -43, 4, 30);
  context.fillRect(40, -41, 4, 27);
  context.fillStyle = "#202d2e";
  context.fillRect(-72, -3, 145, 8);
  context.fillStyle = palette.glow;
  context.beginPath();
  context.arc(0, -26, 13, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#2c3837";
  context.beginPath();
  context.arc(0, -26, 7, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = palette.metalLight;
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-44, -50);
  context.lineTo(-56, -81);
  context.lineTo(41, -81);
  context.lineTo(50, -49);
  context.stroke();
  context.beginPath();
  context.arc(-56, -81, 8, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.arc(41, -81, 8, 0, Math.PI * 2);
  context.stroke();

  context.fillStyle = palette.metal;
  context.fillRect(-34, -104, 19, 53);
  context.fillRect(20, -122, 18, 71);
  context.fillStyle = palette.glow;
  context.fillRect(-31, -100, 13, 9);
  context.fillRect(23, -118, 12, 9);
  context.restore();
}

function drawSulfurFlats(context, width, height, time, palette) {
  drawSky(context, width, height, time, palette, false);
  drawMountains(context, width, height, palette, false);

  polygon(context, [[0, 369], [142, 344], [258, 370], [375, 337], [510, 382], [647, 343], [790, 379], [960, 340], [960, 460], [0, 470]], "#60735d");
  drawPipe(context, [[33, 372], [112, 372], [112, 334], [213, 334], [213, 382], [300, 382]], palette, 7);
  drawPump(context, 166, 346, 0.76, palette);
  drawPipe(context, [[790, 356], [790, 310], [856, 310], [856, 362], [924, 362]], palette, 6);

  drawGround(context, width, height, palette, false);
  polygon(context, [[0, 467], [95, 445], [196, 466], [225, 501], [0, 522]], palette.stone, palette.stoneEdge);
  polygon(context, [[262, 432], [356, 412], [433, 435], [450, 470], [286, 479]], palette.stone, palette.stoneEdge);
  polygon(context, [[616, 421], [721, 394], [820, 420], [851, 458], [640, 464]], palette.stone, palette.stoneEdge);
  polygon(context, [[785, 485], [892, 454], [960, 468], [960, 520], [822, 526]], palette.stone, palette.stoneEdge);

  drawPool(context, 129, 479, 74, 20, time, palette);
  drawPool(context, 353, 446, 54, 15, time + 1.2, palette);
  drawPool(context, 728, 434, 75, 20, time + 2, palette);
  drawPool(context, 872, 500, 52, 14, time + 0.6, palette);
  drawVent(context, 290, 420, time + 0.7, palette, 0.85);
  drawVent(context, 632, 406, time + 1.4, palette, 0.75);
  drawGeyser(context, 507, 422, time, palette);
  drawSteam(context, 243, 466, time + 1, palette, 0.65);

  polygon(context, [[30, 544], [154, 522], [264, 543], [306, 600], [0, 600]], "#59664f");
  polygon(context, [[660, 548], [769, 517], [895, 545], [960, 530], [960, 600], [638, 600]], "#53624b");
}

function drawSmokestack(context, x, baseY, height, palette, time) {
  context.fillStyle = "#293638";
  context.fillRect(x - 18, baseY - height, 36, height);
  context.fillStyle = palette.metal;
  context.fillRect(x - 14, baseY - height + 4, 26, height - 4);
  context.fillStyle = palette.metalLight;
  context.fillRect(x - 22, baseY - height, 44, 8);
  context.fillStyle = palette.glow;
  context.fillRect(x - 7, baseY - 30, 14, 8);
  drawSteam(context, x, baseY - height, time + x * 0.01, palette, 0.75);
}

function drawEmberworks(context, width, height, time, palette) {
  drawSky(context, width, height, time, palette, true);
  drawMountains(context, width, height, palette, true);

  polygon(context, [[0, 374], [113, 339], [229, 365], [332, 327], [450, 371], [562, 333], [692, 375], [825, 338], [960, 374], [960, 461], [0, 463]], "#454b43");
  drawSmokestack(context, 119, 367, 114, palette, time);
  drawSmokestack(context, 168, 360, 77, palette, time + 0.8);
  drawSmokestack(context, 837, 365, 142, palette, time + 1.2);
  drawSmokestack(context, 888, 368, 97, palette, time + 1.8);
  drawPump(context, 326, 375, 0.94, palette);
  drawPump(context, 697, 385, 0.72, palette);
  drawPipe(context, [[0, 390], [75, 390], [75, 331], [258, 331], [258, 366]], palette, 10);
  drawPipe(context, [[367, 366], [425, 366], [425, 325], [615, 325], [615, 365], [789, 365]], palette, 10);
  drawPipe(context, [[749, 386], [791, 386], [791, 310], [922, 310], [922, 388], [960, 388]], palette, 9);
  drawPipe(context, [[199, 422], [199, 451], [258, 451]], palette, 7);
  drawPipe(context, [[670, 422], [670, 450], [736, 450]], palette, 7);

  drawGround(context, width, height, palette, true);
  polygon(context, [[0, 477], [116, 447], [228, 470], [263, 513], [0, 536]], palette.stone, palette.stoneEdge);
  polygon(context, [[242, 460], [338, 432], [434, 457], [459, 493], [273, 512]], palette.stone, palette.stoneEdge);
  polygon(context, [[586, 455], [700, 424], [807, 454], [836, 494], [620, 510]], palette.stone, palette.stoneEdge);
  polygon(context, [[789, 491], [899, 458], [960, 478], [960, 538], [817, 536]], palette.stone, palette.stoneEdge);

  drawPool(context, 145, 492, 66, 19, time, palette);
  drawPool(context, 345, 470, 58, 16, time + 1.1, palette);
  drawPool(context, 715, 466, 67, 18, time + 2, palette);
  drawPool(context, 872, 501, 56, 15, time + 0.7, palette);
  drawVent(context, 271, 442, time + 0.8, palette, 0.78);
  drawVent(context, 637, 435, time + 1.6, palette, 0.8);
  drawGeyser(context, 506, 442, time + 0.4, palette);

  polygon(context, [[0, 551], [128, 521], [258, 554], [294, 600], [0, 600]], "#2c3735");
  polygon(context, [[678, 558], [790, 526], [905, 554], [960, 541], [960, 600], [646, 600]], "#2c3735");
  context.strokeStyle = palette.glow;
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(15, 583);
  context.lineTo(104, 568);
  context.lineTo(157, 579);
  context.stroke();
  context.beginPath();
  context.moveTo(807, 583);
  context.lineTo(868, 565);
  context.lineTo(950, 578);
  context.stroke();
}

export function drawBasin(context, width, height, time, level = 0, steamRatio = 0.58) {
  activeSteamRatio = Math.max(0, Math.min(1, steamRatio));
  context.clearRect(0, 0, width, height);
  const palette = levels[level] ?? levels[0];
  if (level === 1) {
    drawEmberworks(context, width, height, time, palette);
  } else {
    drawSulfurFlats(context, width, height, time, palette);
  }
}
