// CSS keeps the middle of each path clear of the biography. Pick new
// endpoints only as a swimmer wraps around, never while it's on screen.
(() => {
  const aquarium = document.querySelector(".aquarium");
  const water = aquarium.querySelector(".water");
  const school = water.querySelector(".school");
  const swimmers = water.querySelectorAll(":scope > .fish");
  const pause = aquarium.querySelector("input");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const front = aquarium.querySelector(".great-white");
  const random = (min, max) => min + Math.random() * (max - min);
  let nextAmbush = 0;

  function tryAmbush() {
    if (document.hidden || pause.checked || reducedMotion.matches ||
        performance.now() < nextAmbush || aquarium.classList.contains("ambush")) return;
    if (nextAmbush === 0 || Math.random() < 0.15) aquarium.classList.add("ambush");
  }

  // Turn toward the nearer edge without reversing the underlying path.
  water.addEventListener("animationstart", ({ animationName, target }) => {
    if (animationName !== "scatter" || !aquarium.classList.contains("ambush")) return;
    const { left, right } = target.getBoundingClientRect();
    target.style.setProperty("--direction", left + right < innerWidth ? -1 : 1);
    target.classList.add("fleeing");
  });

  function finishAmbush() {
    if (!aquarium.classList.contains("ambush")) return;
    // Resume at the next route's offscreen start after the fish have fled.
    for (const fish of swimmers) {
      if (!fish.classList.contains("fleeing")) continue;
      const swim = fish.getAnimations().find(a => a.animationName === "swim" || a.animationName === "cross");
      if (swim) {
        const { duration, delay } = swim.effect.getTiming();
        const lap = swim.effect.getComputedTiming().currentIteration;
        swim.currentTime = delay + (lap + 1) * duration;
      }
      fish.classList.remove("fleeing");
      fish.style.removeProperty("--direction");
    }
    aquarium.classList.remove("ambush");
    nextAmbush = performance.now() + 45_000;
  }

  for (const type of ["animationend", "animationcancel"]) {
    front.addEventListener(type, event => {
      if (event.animationName === "lunge") finishAmbush();
    });
  }
  pause.addEventListener("change", finishAmbush);
  reducedMotion.addEventListener("change", finishAmbush);
  document.addEventListener("visibilitychange", finishAmbush);

  function chooseRoute(group, start) {
    const chase = group === school;
    const set = (name, value) => group.style.setProperty("--" + name, value);
    set("entry", random(8, 96) + "%");
    set("exit", random(8, 96) + "%");
    set("bend", random(0.26, 0.68));
    set("dip", random(0.4, 0.72));

    if (chase) {
      // Turn the whole chase around so both fleeing fish stay in front.
      school.classList.toggle("reverse", Math.random() < 0.5);
      school.classList.toggle("surface", water.offsetTop >= 100 && Math.random() < 0.4);
      set("swoop", random(0.41, 0.56));
      return;
    }

    const left = Math.random() < 0.5;
    group.classList.toggle("leftward", left);
    group.classList.toggle("rightward", !left);
    // Start opposite the chase, then let the fish explore either side.
    const above = school.classList.contains("surface");
    const deep = start === undefined ? Math.random() < (above ? 0.7 : 0.3) : above;
    group.classList.toggle("deep", deep);
    if (start !== undefined) set("start", left ? start - 1 : -start);
    set("height", random(0.35, 0.68));
    set("shelf", random(-28, 40) + "px");
    set("level", random(0, 65) + "px");
  }

  // Stagger the swimmers so they don't all appear on top of each other.
  aquarium.style.setProperty("--progress", -random(0.37, 0.56));
  chooseRoute(school);
  const positions = [random(0.2, 0.29), random(0.41, 0.59), random(0.71, 0.8)];
  for (const fish of swimmers) {
    const [position] = positions.splice(Math.floor(Math.random() * positions.length), 1);
    chooseRoute(fish, position);
  }

  water.addEventListener("animationiteration", ({ animationName, target }) => {
    if (animationName === "swim" || animationName === "cross") {
      chooseRoute(target);
    } else if (target.matches(".shark") && (animationName === "pursue" || animationName === "follow")) {
      tryAmbush();
      chooseRoute(school);
    }
  });
})();
