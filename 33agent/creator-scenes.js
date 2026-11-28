/* Quiet illustrations for the nine-second demo. All narration lives in HTML captions. */
(() => {
  'use strict';
  const P = { background:'#f4f3f0', paper:'#fbfaf8', line:'#8c8177', soft:'#ded9d2', accent:'#b9a896' };
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  function stroke(c, points, color = P.line, width = 5) {
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  }
  function rounded(c, x, y, width, height, radius = 14, fill = P.paper, outline = P.line) {
    c.beginPath(); c.roundRect(x, y, width, height, radius);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (outline) { c.strokeStyle = outline; c.lineWidth = 4; c.stroke(); }
  }
  function circle(c, x, y, radius, fill, outline = null, width = 5) {
    c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (outline) { c.strokeStyle = outline; c.lineWidth = width; c.stroke(); }
  }
  function play(c, x = 480, y = 237, scale = 1) {
    c.fillStyle = P.accent; c.beginPath();
    c.moveTo(x - 15 * scale, y - 25 * scale); c.lineTo(x + 25 * scale, y);
    c.lineTo(x - 15 * scale, y + 25 * scale); c.closePath(); c.fill();
  }
  function frame(c, content = 'play') {
    rounded(c, 350, 144, 260, 190, 17);
    if (content === 'play') play(c);
    if (content === 'object') {
      circle(c, 480, 226, 38, P.soft);
      stroke(c, [[438, 285], [522, 285]], P.accent, 5);
    }
    if (content === 'line') {
      stroke(c, [[403, 265], [449, 209], [488, 254], [525, 218], [559, 266]], P.accent, 5);
    }
    if (content === 'sequence') {
      for (let i = 0; i < 3; i++) rounded(c, 383 + i * 68, 199, 57, 76, 7, i === 1 ? P.soft : P.paper, P.accent);
    }
  }
  function question(c) {
    c.strokeStyle = P.line; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(446, 194); c.bezierCurveTo(448, 148, 521, 148, 521, 195);
    c.bezierCurveTo(521, 224, 480, 227, 480, 258); c.stroke();
    circle(c, 480, 292, 5, P.accent);
  }
  function camera(c) {
    rounded(c, 362, 182, 236, 144, 18);
    rounded(c, 408, 156, 83, 30, 7, P.paper, P.line);
    /* The body masks the bottom of the top plate. */
    rounded(c, 362, 182, 236, 144, 18);
    circle(c, 480, 254, 42, null, P.line, 5);
    circle(c, 480, 254, 25, P.soft);
    circle(c, 567, 208, 5, P.accent);
  }
  function bulb(c) {
    c.strokeStyle = P.line; c.lineWidth = 5; c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(458, 281);
    c.bezierCurveTo(457, 252, 424, 241, 424, 203);
    c.bezierCurveTo(424, 133, 536, 133, 536, 203);
    c.bezierCurveTo(536, 241, 503, 252, 502, 281); c.closePath();
    c.fillStyle = P.paper; c.fill(); c.stroke();
    stroke(c, [[458, 294], [502, 294]], P.accent, 5);
    stroke(c, [[465, 307], [495, 307]], P.accent, 5);
  }
  function stack(c, withPlay = false) {
    for (let i = 4; i >= 0; i--) rounded(c, 356 + i * 10, 143 + i * 10, 208, 151, 12, P.paper, i ? P.soft : P.line);
    if (withPlay) play(c, 460, 218, .85);
  }
  function bubble(c) {
    c.beginPath(); c.moveTo(391, 162); c.lineTo(569, 162);
    c.quadraticCurveTo(592, 162, 592, 185); c.lineTo(592, 265);
    c.quadraticCurveTo(592, 288, 569, 288); c.lineTo(445, 288);
    c.lineTo(412, 316); c.lineTo(412, 288); c.lineTo(391, 288);
    c.quadraticCurveTo(368, 288, 368, 265); c.lineTo(368, 185);
    c.quadraticCurveTo(368, 162, 391, 162); c.closePath();
    c.fillStyle = P.paper; c.fill(); c.strokeStyle = P.line; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 3; i++) circle(c, 442 + i * 38, 226, 5, P.accent);
  }
  const stories = {
    hook: [c => stack(c), question, c => frame(c)],
    faceless: [camera, c => frame(c, 'object'), c => frame(c)],
    remix: [bulb, c => stack(c), c => stack(c, true)],
    edit: [c => frame(c, 'line'), bulb, c => frame(c, 'sequence')],
    ideas: [question, bubble, c => frame(c)]
  };
  function draw(ctx, key, time, width = 960, height = 540) {
    if (!ctx) return;
    const bounded = clamp(Number(time) || 0, 0, 8.999);
    const scene = Math.floor(bounded / 3), elapsed = bounded % 3;
    const reveal = clamp(elapsed / .45);
    ctx.save(); ctx.setTransform(width / 960, 0, 0, height / 540, 0, 0);
    ctx.fillStyle = P.background; ctx.fillRect(0, 0, 960, 540);
    /* One soft entrance, followed by a still image. No looping movement. */
    ctx.globalAlpha = .2 + .8 * (1 - Math.pow(1 - reveal, 3));
    (stories[key] || stories.hook)[scene](ctx);
    ctx.restore();
  }
  window.CreatorScenes = { draw };
})();
