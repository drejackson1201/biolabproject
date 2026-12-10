// app.js: WHAT HAPPENS when the page opens and when a button is clicked
//  * creates the simulation (starting in normal sinus rhythm) and the display
//  * runs a clock: on every screen refresh it advances the simulation by the
//    real time that has passed, in 1 ms steps, then redraws
//  * handles the five buttons and highlights the selected one

const display = createDisplay(document.getElementById("heart"));

// A new random seed on every visit, so fibrillation never looks identical twice.
const seed = (Math.random() * 4294967296) >>> 0;
const engine = createEngine(seed);

const buttons = Array.from(document.querySelectorAll(".rhythm-buttons button"));

// Mark the selected button with aria-pressed="true"; CSS does the highlighting.
function showSelected() {
  for (const button of buttons) {
    const selected = Number(button.dataset.rhythm) === engine.rhythm;
    button.setAttribute("aria-pressed", selected ? "true" : "false");
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => {
    const rhythm = Number(button.dataset.rhythm);
    if (rhythm !== engine.rhythm) setRhythm(engine, rhythm);   // same rhythm: no restart
    showSelected();
  });
}
showSelected();

// ---- the clock -----------------------------------------------------------------
let lastTime = null;   // time of the previous screen refresh (ms)
let leftover = 0;      // fraction of a millisecond not simulated yet

function tick(now) {
  if (lastTime === null) lastTime = now;
  // At most 250 ms per refresh, so returning to a hidden tab does not race ahead.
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