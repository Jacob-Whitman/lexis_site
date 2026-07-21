(() => {
  const art = document.querySelector("#pixelCliff");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  if (!art || reduceMotion.matches) return;

  let frame = 0;

  const updatePointer = (event) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const x = (event.clientX / innerWidth  - 0.5) * 2;
      const y = (event.clientY / innerHeight - 0.5) * 2;
      art.style.setProperty("--pointer-x", x.toFixed(3));
      art.style.setProperty("--pointer-y", y.toFixed(3));
    });
  };

  const resetPointer = () => {
    art.style.setProperty("--pointer-x", "0");
    art.style.setProperty("--pointer-y", "0");
  };

  addEventListener("pointermove", updatePointer, { passive: true });
  addEventListener("pointerleave", resetPointer,  { passive: true });
})();
