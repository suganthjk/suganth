const sky = ["#9a9d79", "#d0ab78", "#e7bb80"];

function polygon(context, points, fill) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) context.lineTo(x, y);
  context.closePath();
  context.fillStyle = fill;
  context.fill();
}

function drawSteam(context, x, y, time, size = 1) {
  for (let i = 0; i < 4; i += 1) {
    const phase = time * 0.7 + i * 1.7;
    const rise = (phase % 3) / 3;
    const drift = Math.sin(phase * 1.3) * 13 * size;
    context.beginPath();
    context.ellipse(
      x + drift,
      y - rise * 92 * size,
      (8 + rise * 17) * size,
      (15 + rise * 21) * size,
      -0.2,
      0,
      Math.PI * 2,
    );
    context.fillStyle = `rgba(242, 232, 204, ${0.13 * (1 - rise)})`;
    context.fill();
  }
}

function drawPool(context, x, y, rx, ry, time) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fillStyle = "#526c58";
  context.fill();
  context.beginPath();
  context.ellipse(x, y - 3, rx * 0.76, ry * 0.62, 0, 0, Math.PI * 2);
  context.fillStyle = "#d39a55";
  context.fill();
  context.beginPath();
  context.ellipse(x, y - 4, rx * 0.54, ry * 0.42, 0, 0, Math.PI * 2);
  context.fillStyle = "#e7bc70";
  context.fill();

  const rippleX = x + Math.sin(time * 1.2) * rx * 0.22;
  context.beginPath();
  context.ellipse(rippleX, y - 5, rx * 0.2, ry * 0.12, 0, 0, Math.PI * 2);
  context.strokeStyle = "rgba(255, 229, 164, 0.58)";
  context.lineWidth = 2;
  context.stroke();
  drawSteam(context, x, y - ry, time, Math.min(1, rx / 75));
}

export function drawBasin(context, width, height, time) {
  context.clearRect(0, 0, width, height);

  const atmosphere = context.createLinearGradient(0, 0, 0, height * 0.72);
  atmosphere.addColorStop(0, sky[0]);
  atmosphere.addColorStop(0.57, sky[1]);
  atmosphere.addColorStop(1, sky[2]);
  context.fillStyle = atmosphere;
  context.fillRect(0, 0, width, height);

  context.globalAlpha = 0.82;
  context.fillStyle = "#f3d09a";
  context.beginPath();
  context.arc(728, 145, 47, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;

  polygon(context, [[0, 300], [118, 195], [222, 279], [340, 170], [485, 304], [610, 201], [760, 298], [861, 216], [960, 301], [960, 430], [0, 430]], "#64776a");
  polygon(context, [[0, 329], [119, 239], [215, 308], [340, 211], [470, 332], [610, 243], [756, 328], [861, 259], [960, 326], [960, 447], [0, 447]], "#536b5d");
  polygon(context, [[0, 381], [130, 327], [248, 354], [365, 306], [506, 378], [654, 320], [797, 376], [915, 324], [960, 344], [960, 600], [0, 600]], "#425c50");

  const ground = context.createLinearGradient(0, 355, 0, height);
  ground.addColorStop(0, "#897d5c");
  ground.addColorStop(0.4, "#6a7055");
  ground.addColorStop(1, "#394d43");
  polygon(context, [[0, 420], [178, 373], [322, 414], [458, 366], [625, 425], [794, 379], [960, 417], [960, 600], [0, 600]], ground);

  polygon(context, [[0, 495], [136, 459], [267, 495], [373, 467], [523, 521], [648, 476], [812, 508], [960, 462], [960, 600], [0, 600]], "#53644e");
  drawPool(context, 232, 505, 112, 31, time);
  drawPool(context, 690, 462, 79, 23, time + 1.2);
  drawPool(context, 484, 559, 75, 20, time + 2.4);

  polygon(context, [[411, 402], [455, 352], [488, 399], [523, 354], [566, 409], [549, 440], [428, 438]], "#7c7459");
  context.beginPath();
  context.ellipse(489, 404, 27, 11, 0, 0, Math.PI * 2);
  context.fillStyle = "#df9e54";
  context.fill();
  context.beginPath();
  context.ellipse(489, 402, 14, 6, 0, 0, Math.PI * 2);
  context.fillStyle = "#f0cc7d";
  context.fill();
  drawSteam(context, 489, 395, time + 0.5, 1.15);

  context.globalAlpha = 0.55;
  context.fillStyle = "#e9c27f";
  for (let i = 0; i < 18; i += 1) {
    const x = (i * 137 + 43) % width;
    const y = 425 + ((i * 47) % 147);
    context.fillRect(x, y, 2 + (i % 3), 1 + (i % 2));
  }
  context.globalAlpha = 1;
}
