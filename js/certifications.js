const certificationGrid = document.querySelector("#certifications-grid");

if (certificationGrid) {
  const controls = document.querySelector(".certifications-controls");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const speed = 16; // Pixels per second.
  let direction = 1;
  let previousTime = null;
  let resumeAt = 0;
  let pointerOver = false;

  // --- Infinite loop setup -------------------------------------------------
  // Clone the whole set of cards before and after the originals, then keep
  // the scroll position inside the middle (original) set. Crossing into a
  // cloned set is visually identical, so jumping back by one set width is
  // invisible and the carousel can scroll forever in either direction.
  const originalCards = Array.from(
    certificationGrid.querySelectorAll(".certification-card"),
  );
  const setCount = originalCards.length;
  let setWidth = 0;

  function cloneCards() {
    const before = document.createDocumentFragment();
    const after = document.createDocumentFragment();
    originalCards.forEach((card) => {
      [before, after].forEach((fragment) => {
        const clone = card.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.inert = true;
        fragment.appendChild(clone);
      });
    });
    certificationGrid.prepend(before);
    certificationGrid.append(after);
  }

  function measureSetWidth() {
    const cards = certificationGrid.querySelectorAll(".certification-card");
    if (cards.length <= setCount) return 0;
    // Distance from the first card of one set to the first card of the next.
    return cards[setCount].offsetLeft - cards[0].offsetLeft;
  }

  // Move the scroll position back into the middle set without any visible
  // change. Returns the (possibly adjusted) position.
  function normalize(position) {
    if (setWidth <= 0) return position;
    let normalized = position;
    while (normalized >= setWidth * 2) normalized -= setWidth;
    while (normalized < setWidth) normalized += setWidth;
    return normalized;
  }

  if (setCount > 1) {
    cloneCards();
    setWidth = measureSetWidth();
    certificationGrid.scrollLeft = setWidth;
  }

  let scrollPosition = certificationGrid.scrollLeft;
  let normalizeTimer = null;

  // After a manual scroll (arrow click, swipe, wheel) settles, quietly
  // re-center into the middle set so the next move has room both ways.
  function scheduleNormalize() {
    window.clearTimeout(normalizeTimer);
    normalizeTimer = window.setTimeout(() => {
      const normalized = normalize(certificationGrid.scrollLeft);
      if (normalized !== certificationGrid.scrollLeft) {
        certificationGrid.scrollLeft = normalized;
      }
      scrollPosition = certificationGrid.scrollLeft;
    }, 120);
  }

  certificationGrid.addEventListener("scroll", scheduleNormalize, {
    passive: true,
  });

  // Card widths change with the viewport; keep the same relative position
  // inside the middle set when that happens.
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const previousSetWidth = setWidth;
      setWidth = measureSetWidth();
      if (previousSetWidth > 0 && setWidth > 0) {
        const offsetInSet =
          (certificationGrid.scrollLeft % previousSetWidth) *
          (setWidth / previousSetWidth);
        certificationGrid.scrollLeft = setWidth + offsetInSet;
        scrollPosition = certificationGrid.scrollLeft;
      }
    }, 120);
  });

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
        // Re-center first (invisibly) so repeated clicks never run out of
        // cloned cards, then step one card in the chosen direction.
        const normalized = normalize(certificationGrid.scrollLeft);
        if (normalized !== certificationGrid.scrollLeft) {
          certificationGrid.scrollLeft = normalized;
        }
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
    const maximumScroll =
      certificationGrid.scrollWidth - certificationGrid.clientWidth;

    if (
      !reducedMotion.matches &&
      !document.hidden &&
      !pointerOver &&
      !focused &&
      time >= resumeAt &&
      maximumScroll > 0
    ) {
      // Gentle automatic movement, looping forever instead of bouncing
      // back at the ends.
      scrollPosition = normalize(
        scrollPosition + (direction * speed * elapsed) / 1000,
      );
      certificationGrid.scrollLeft = scrollPosition;
    } else {
      scrollPosition = certificationGrid.scrollLeft;
    }

    window.requestAnimationFrame(scrollCertifications);
  }

  window.requestAnimationFrame(scrollCertifications);
}
