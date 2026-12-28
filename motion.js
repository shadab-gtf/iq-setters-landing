// Page motion: hero chart, counters, live map, call waveform and testimonial carousel.
// The HTML always holds the final values, so everything still reads correctly without this file
// or when the visitor prefers reduced motion.
(() => {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Runs once, the first time the element scrolls into view.
  function onFirstView(element, callback, threshold = 0.35) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      callback();
    }, { threshold });
    observer.observe(element);
  }

  // Prepares off-screen parts one idle moment at a time, so they never hold up the first screen.
  const whenIdle = (callback) => (window.requestIdleCallback ? requestIdleCallback(callback, { timeout: 1500 }) : setTimeout(callback, 50));

  // ---------- Counters ----------
  // Counts every number in the text and keeps the rest: "1,284", "65%", "24/7", "04:12 recorded".
  function prepareCounter(element) {
    const finalText = element.textContent;
    const render = (progress) => finalText.replace(/\d[\d,]*/g, (match) => {
      const value = Math.round(Number(match.replaceAll(",", "")) * progress);
      return match.includes(",") ? value.toLocaleString("en-IN") : String(value).padStart(match.startsWith("0") ? match.length : 1, "0");
    });
    element.textContent = render(0);

    return (duration = 1800) => {
      const start = performance.now();
      const tick = (now) => {
        const time = Math.min(Math.max(now - start, 0) / duration, 1);
        element.textContent = time < 1 ? render(1 - (1 - time) ** 4) : finalText;
        if (time < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
  }

  if (!still) {
    document.documentElement.classList.add("motion");
    document.querySelectorAll(".dashboard-stats strong, .metric strong, .result-list strong").forEach((element) => {
      if (/\d/.test(element.textContent)) onFirstView(element, prepareCounter(element), 0.6);
    });
  }

  // ---------- Hero chart ----------
  const chart = document.querySelector(".chart");
  if (chart) {
    const bars = [...chart.querySelectorAll("i")];
    const valueOf = (bar) => parseFloat(bar.style.getPropertyValue("--bar"));
    const tallest = bars.reduce((best, bar) => (valueOf(bar) > valueOf(best) ? bar : best));
    const tooltip = document.createElement("span");
    tooltip.className = "chart-tooltip";
    chart.append(tooltip);

    let current = null;
    let shown = 0;
    let frame = 0;

    function rollTo(target) {
      cancelAnimationFrame(frame);
      const from = shown;
      const start = performance.now();
      const tick = (now) => {
        const time = still ? 1 : Math.min(Math.max(now - start, 0) / 400, 1);
        shown = from + (target - from) * (1 - (1 - time) ** 3);
        tooltip.textContent = `${Math.round(shown)}%`;
        if (time < 1) frame = requestAnimationFrame(tick);
      };
      tick(start);
    }

    // One tooltip glides from bar to bar, instead of seven that blink on and off.
    function pointAt(bar, force = false) {
      if (bar === current && !force) return;
      current = bar;
      tooltip.style.setProperty("--x", `${bar.offsetLeft + bar.offsetWidth / 2}px`);
      tooltip.style.setProperty("--y", `${bar.offsetTop}px`);
      rollTo(valueOf(bar));
    }

    function enableTooltip() {
      pointAt(tallest);
      tooltip.classList.add("is-visible");
      const follow = (event) => {
        const nearest = bars.reduce((best, bar) => {
          const distance = (item) => {
            const box = item.getBoundingClientRect();
            return Math.abs(event.clientX - (box.left + box.width / 2));
          };
          return distance(bar) < distance(best) ? bar : best;
        });
        pointAt(nearest);
      };
      chart.addEventListener("pointermove", follow);
      chart.addEventListener("pointerdown", follow);
      chart.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") pointAt(tallest); });
      new ResizeObserver(() => pointAt(current, true)).observe(chart);
    }

    if (still) enableTooltip();
    else onFirstView(chart, async () => {
      chart.classList.add("is-in");
      await wait(1300);
      enableTooltip();
    });
  }

  // ---------- Live field map ----------
  const mapCard = document.querySelector(".map-card");
  if (mapCard && !still) {
    onFirstView(mapCard, () => mapCard.classList.add("is-in"), 0.25);

    const neha = mapCard.querySelector(".map-person.is-neha");
    const fence = mapCard.querySelector(".map-fence");
    const status = mapCard.querySelector("[data-live-status]");
    const tick = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7" /></svg>';
    let visible = false;
    let notifyVisible = () => {};

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      mapCard.classList.toggle("is-live", visible);
      if (visible) notifyVisible();
    }, { threshold: 0.15 }).observe(mapCard);

    const whenVisible = () => (visible ? Promise.resolve() : new Promise((resolve) => { notifyVisible = resolve; }));

    async function setStatus(html, className) {
      status.classList.add("is-swapping");
      await wait(260);
      status.innerHTML = html;
      status.className = `${className} is-swapping`;
      void status.offsetWidth;
      status.classList.remove("is-swapping");
    }

    // Neha follows the dotted route to the site and back, and her row updates along the way.
    async function runRoute() {
      const trip = neha.animate(
        [{ translate: "0px 0px" }, { translate: "0px 83px", offset: 0.8 }, { translate: "-19px 83px" }],
        { duration: 6500, easing: "cubic-bezier(.45, .05, .35, 1)", fill: "both" },
      );
      trip.pause();
      await whenVisible();
      await wait(2200);
      for (;;) {
        await whenVisible();
        trip.playbackRate = 1;
        trip.play();
        await wait(3600);
        await setStatus("Arriving", "is-moving");
        await trip.finished;
        fence.classList.add("is-reached");
        await setStatus(`Inside geo-fence${tick}`, "checkin-success");
        await wait(4500);
        await whenVisible();
        fence.classList.remove("is-reached");
        await setStatus("Heading back", "is-moving");
        trip.reverse();
        await trip.finished;
        await wait(900);
        await setStatus("On the way", "is-moving");
        await wait(1800);
      }
    }
    if (neha && status && CSS.supports("translate", "1px")) runRoute();
  }

  // ---------- Calls: lead score and voice wave ----------
  const callCard = document.querySelector(".call-card");
  if (callCard && !still) {
    const counters = [...callCard.querySelectorAll(".lead-score span, .call-summary strong")]
      .filter((element) => /\d/.test(element.textContent))
      .map(prepareCounter);
    onFirstView(callCard, () => {
      callCard.classList.add("is-in");
      counters.forEach((count) => count());
    });

    // Each bar loops through a blend of sine waves. Neighbours are slightly out of phase, so the
    // movement travels along the wave like speech. Whole cycles only, so the loop has no seam.
    const DURATION = 7000;
    const STEPS = 56;
    const createWaves = () => [...callCard.querySelectorAll(".waveform i")].map((bar, index) => {
      const phase = index * 0.55;
      const keyframes = Array.from({ length: STEPS + 1 }, (_, step) => {
        const angle = (step / STEPS) * Math.PI * 2;
        const level = 0.72
          + 0.24 * Math.sin(angle * 4 - phase)
          + 0.14 * Math.sin(angle * 7 + phase * 1.7)
          + 0.12 * Math.sin(angle * 2 - phase * 0.4);
        return { transform: `scaleY(${level.toFixed(3)})` };
      });
      const wave = bar.animate(keyframes, { duration: DURATION, iterations: Infinity });
      wave.pause();
      return wave;
    });
    let waves = null;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) waves ??= createWaves();
      waves?.forEach((wave) => (entry.isIntersecting ? wave.play() : wave.pause()));
    }).observe(callCard.querySelector(".waveform"));
  }

  // ---------- Testimonials ----------
  // The red card holds the active testimonial and the row below starts at the next one:
  // 1 is red with 2, 3, 4 below, then 2 is red with 3, 4, 5 below, and so on in a loop.
  const carousel = document.querySelector(".testimonial-carousel");
  if (carousel && window.EmblaCarousel) whenIdle(() => {
    const AUTOPLAY_DELAY = 5000;
    const viewport = carousel.querySelector(".testimonial-viewport");
    const story = document.querySelector(".story-feature");
    const featured = story.querySelector(".featured-quote");
    const dots = carousel.querySelector(".carousel-dots");
    const pauseButton = carousel.querySelector(".carousel-pause");
    const cards = [...carousel.querySelectorAll(".testimonial")];
    const count = cards.length;
    carousel.classList.add("is-ready");
    viewport.scrollLeft = 0;

    const quotes = cards.map((card, index) => {
      if (index === 0) return featured.querySelector(".quote-slide");
      const quote = document.createElement("div");
      quote.className = "quote-slide";
      quote.append(card.querySelector("p").cloneNode(true), card.querySelector("footer").cloneNode(true));
      featured.append(quote);
      return quote;
    });

    const embla = window.EmblaCarousel(viewport, { loop: true, align: "start", startIndex: 1, duration: still ? 0 : 42 });
    const activeIndex = () => (embla.selectedScrollSnap() - 1 + count) % count;
    const activate = (index) => embla.scrollTo((index + 1) % count);

    const buttons = cards.map((card, index) => {
      card.addEventListener("click", () => activate(index));
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", `Show testimonial ${index + 1} of ${count}`);
      button.addEventListener("click", () => activate(index));
      dots.append(button);
      return button;
    });

    // Autoplay waits while someone is reading (hover or keyboard focus), or the section is off screen.
    const held = new Set(["offscreen"]);
    let paused = still;
    let timer = 0;
    function schedule() {
      clearTimeout(timer);
      if (!paused && !held.size) timer = setTimeout(() => embla.scrollNext(), AUTOPLAY_DELAY);
    }
    const hold = (reason, on) => {
      if (on) held.add(reason);
      else held.delete(reason);
      schedule();
    };

    function update() {
      const active = activeIndex();
      quotes.forEach((quote, index) => {
        const ahead = (index - active + count) % count;
        quote.classList.toggle("is-active", ahead === 0);
        quote.classList.toggle("is-past", ahead > count / 2);
      });
      buttons.forEach((button, index) => {
        if (index === active) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
      schedule();
    }

    function showPaused() {
      pauseButton.classList.toggle("is-paused", paused);
      pauseButton.setAttribute("aria-label", paused ? "Play testimonials" : "Pause testimonials");
    }

    carousel.querySelector(".carousel-prev").addEventListener("click", () => embla.scrollPrev());
    carousel.querySelector(".carousel-next").addEventListener("click", () => embla.scrollNext());
    pauseButton.addEventListener("click", () => {
      paused = !paused;
      showPaused();
      schedule();
    });
    [featured, viewport].forEach((area, index) => {
      area.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") hold(`hover${index}`, true); });
      area.addEventListener("pointerleave", () => hold(`hover${index}`, false));
    });
    carousel.addEventListener("focusin", (event) => { if (event.target.matches(":focus-visible")) hold("focus", true); });
    carousel.addEventListener("focusout", () => hold("focus", false));
    embla.on("pointerDown", () => hold("drag", true)).on("pointerUp", () => hold("drag", false));
    document.addEventListener("visibilitychange", () => hold("hidden", document.hidden));
    new IntersectionObserver(([entry]) => hold("offscreen", !entry.isIntersecting), { threshold: 0.3 }).observe(viewport);

    embla.on("select", update).on("reInit", update);
    showPaused();
    update();
  });
})();
