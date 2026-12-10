const display = createDisplay(document.getElementById("heart"));
const engine = createEngine();

let lastTime = null;
let leftover = 0;

function tick(now) {
  if (lastTime === null) lastTime = now;
  const elapsed = Math.min(250, now - lastTime);
  lastTime = now;
  leftover += elapsed;
  let steps = Math.floor(leftover);
  leftover -= steps;
  while (steps-- > 0) stepEngine(engine);
  display.draw(engine);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
