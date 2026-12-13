const certificationGrid = document.querySelector("#certifications-grid");

if (certificationGrid) {
  const controls = document.querySelector(".certifications-controls");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const speed = 16; // Pixels per second.
  let direction = 1;
  let previousTime = null;
  let resumeAt = 0;
  let pointerOver = false;
  let scrollPosition = certificationGrid.scrollLeft;

  function pauseForInteraction() {
    resumeAt = performance.now() + 4000;
  }

  if (controls) {
    controls.hidden = false;
    controls.querySelectorAll("button").forEach((button, index) => {
      button.addEventListener("click", () => {
        const card = certificationGrid.querySelector(".certification-card");
        const gap = parseFloat(getComputedStyle(certificationGrid).columnGap);
        direction = index === 0 ? -1 : 1;
        pauseForInteraction();
        certificationGrid.scrollBy({
          left: direction * (card.getBoundingClientRect().width + gap),
          behavior: reducedMotion.matches ? "instant" : "smooth",
        });
      });
    });
  }

  certificationGrid.addEventListener("pointerenter", () => {
    pointerOver = true;
  });
  certificationGrid.addEventListener("pointerleave", () => {
    pointerOver = false;
    pauseForInteraction();
  });
  certificationGrid.addEventListener("pointerdown", pauseForInteraction);
  certificationGrid.addEventListener("wheel", pauseForInteraction, { passive: true });
  certificationGrid.addEventListener("touchmove", pauseForInteraction, { passive: true });
  certificationGrid.addEventListener("keydown", pauseForInteraction);
  certificationGrid.addEventListener("focusout", pauseForInteraction);

  function scrollCertifications(time) {
    const elapsed = previousTime === null ? 0 : Math.min(time - previousTime, 50);
    previousTime = time;
    const focused = certificationGrid.contains(document.activeElement);
    const maximumScroll = certificationGrid.scrollWidth - certificationGrid.clientWidth;

    if (
      !reducedMotion.matches &&
      !document.hidden &&
      !pointerOver &&
      !focused &&
      time >= resumeAt &&
      maximumScroll > 0
    ) {
      const nextPosition = scrollPosition + (direction * speed * elapsed) / 1000;
      scrollPosition = Math.max(0, Math.min(maximumScroll, nextPosition));
      certificationGrid.scrollLeft = scrollPosition;
      if (nextPosition >= maximumScroll || nextPosition <= 0) {
        direction *= -1;
      }
    } else {
      scrollPosition = certificationGrid.scrollLeft;
    }

    window.requestAnimationFrame(scrollCertifications);
  }

  window.requestAnimationFrame(scrollCertifications);
}
