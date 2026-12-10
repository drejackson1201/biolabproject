const display = createDisplay(document.getElementById("heart"));

const seed = (Math.random() * 4294967296) >>> 0;
const engine = createEngine(seed);

const buttons = Array.from(document.querySelectorAll(".rhythm-buttons button"));

function showSelected() {
  for (const button of buttons) {
    const selected = Number(button.dataset.rhythm) === engine.rhythm;
    button.setAttribute("aria-pressed", selected ? "true" : "false");
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => {
    const rhythm = Number(button.dataset.rhythm);
    if (rhythm !== engine.rhythm) setRhythm(engine, rhythm);
    showSelected();
  });
}
showSelected();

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
