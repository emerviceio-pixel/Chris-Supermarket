// ============================================================
// HERO PHOTO CROSS-FADE
// ============================================================

(function () {
  var slides = document.querySelectorAll(".hero-slide");
  var dots   = document.querySelectorAll(".hero-dot");

  if (slides.length < 2) { return; }

  var current = 0;
  var timer;

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Reduce motion: show only slide 1, no timer, no dot switching.
  if (reduceMotion) {
    for (var i = 0; i < slides.length; i++) {
      slides[i].classList.toggle("is-active", i === 0);
      if (dots[i]) { dots[i].classList.toggle("is-active", i === 0); }
    }
    return;
  }

  function show(index) {
    if (index === current) { return; }

    slides[current].classList.remove("is-active");
    if (dots[current]) { dots[current].classList.remove("is-active"); }

    current = index;

    slides[current].classList.add("is-active");
    if (dots[current]) { dots[current].classList.add("is-active"); }
  }

  function next() {
    show((current + 1) % slides.length);
  }

  function start() {
    stop();
    // Pause while the tab is hidden so we don't waste battery.
    timer = setInterval(function () {
      if (document.hidden) { return; }
      next();
    }, 6000);
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  // Dot clicks
  for (var i = 0; i < dots.length; i++) {
    (function (index) {
      dots[index].addEventListener("click", function () {
        show(index);
        start(); // reset timer so a tap doesn't advance immediately after
      });
    })(i);
  }

  start();
})();