const certificationGrid = document.querySelector("#certifications-grid");

if (certificationGrid) {
  const cards = Array.from(
    certificationGrid.querySelectorAll(".certification-card"),
  );
  const controls = document.querySelector(".certifications-controls");
  const visibleCount = 4;
  let firstVisibleIndex = 0;

  function showCertifications() {
    cards.forEach((card, index) => {
      const position = (index - firstVisibleIndex + cards.length) % cards.length;
      card.hidden = position >= visibleCount;
    });
  }

  if (cards.length > visibleCount && controls) {
    controls.hidden = false;
    const previousButton = controls.querySelector("[data-certifications-previous]");
    const nextButton = controls.querySelector("[data-certifications-next]");

    previousButton.addEventListener("click", () => {
      firstVisibleIndex = (firstVisibleIndex - 1 + cards.length) % cards.length;
      certificationGrid.prepend(cards[firstVisibleIndex]);
      showCertifications();
    });
    function showNextCertification() {
      certificationGrid.append(cards[firstVisibleIndex]);
      firstVisibleIndex = (firstVisibleIndex + 1) % cards.length;
      showCertifications();
    }

    nextButton.addEventListener("click", showNextCertification);
    window.setInterval(showNextCertification, 6000);
    showCertifications();
  }
}
