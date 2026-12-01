const art = document.querySelector(".art");
const scene = art.querySelector(".scene");
const pointerMotion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

art.addEventListener("pointermove", (event) => {
  if (!pointerMotion.matches) return;
  const bounds = art.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  scene.style.setProperty("--rx", `${-12 * y}deg`);
  scene.style.setProperty("--ry", `${16 * x}deg`);
});
art.addEventListener("pointerleave", () => {
  scene.style.removeProperty("--rx");
  scene.style.removeProperty("--ry");
});
