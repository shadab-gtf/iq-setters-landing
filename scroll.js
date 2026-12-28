// Scroll motion: Lenis for the wheel, GSAP ScrollTrigger and SplitText for the reveals.
// The libraries load once the page is ready, so they never delay the first paint. Only content still
// below the screen gets hidden for its reveal, so nothing the visitor is already looking at blinks.
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const VENDOR = "assets/vendor/";
  const EASE = "expo.out";
  const popup = document.querySelector("#demo-popup");

  const loadScript = (file) => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = VENDOR + file;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Could not load ${file}`));
    document.head.append(script);
  });

  // Splits the setup into short tasks, so taps and scrolling stay responsive meanwhile.
  const pause = () => new Promise((resolve) => setTimeout(resolve));

  // ---------- Smooth scrolling ----------
  function startLenis(gsap, ScrollTrigger) {
    const lenis = new window.Lenis({
      lerp: 0.1,
      anchors: { duration: 1.5, easing: (time) => (time < 0.5 ? 4 * time ** 3 : 1 - (2 - 2 * time) ** 3 / 2) },
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // The page behind the popup must not move.
    if (popup) {
      const sync = () => (popup.open ? lenis.stop() : lenis.start());
      new MutationObserver(sync).observe(popup, { attributes: true, attributeFilter: ["open"] });
      sync();
    }
  }

  // ---------- Reveals ----------
  function createReveals(gsap, ScrollTrigger, SplitText) {
    // Checked just before each group is hidden, in case the visitor has scrolled meanwhile.
    const isBelowScreen = (element) => element.getBoundingClientRect().top > window.innerHeight;
    const find = (selector) => gsap.utils.toArray(selector).filter(isBelowScreen);

    // During a long jump from a menu link, sections flying past are shown at once instead of animated.
    const isFlyingPast = (trigger) => Math.abs(trigger.getVelocity()) > 3500;

    // Text is split only when its reveal starts and put back afterwards, so line breaks are always
    // right for the current width and screen readers get the original text.
    function revealText(element, { type, ...motion }) {
      const split = SplitText.create(element, { type, mask: type, aria: "none", wordsClass: "word", linesClass: "line" });
      gsap.set(element, { clearProps: "opacity" });
      return gsap.from(split[type], { yPercent: 110, ease: EASE, onComplete: () => split.revert(), ...motion });
    }

    // Eyebrow, then the heading word by word, then the supporting text line by line.
    function heading(block) {
      const parts = [...block.querySelectorAll(":scope > .eyebrow, :scope > h2, :scope > p:not(.eyebrow)")];
      gsap.set(parts, { opacity: 0 });
      ScrollTrigger.create({
        trigger: block,
        start: "top 84%",
        once: true,
        onEnter: (self) => parts.forEach((part) => {
          if (isFlyingPast(self)) {
            gsap.set(part, { clearProps: "opacity" });
            return;
          }
          if (part.matches(".eyebrow")) gsap.fromTo(part, { y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: EASE, clearProps: "opacity,transform" });
          else if (part.matches("h2")) revealText(part, { type: "words", duration: 1.25, stagger: 0.055, delay: 0.08 });
          else revealText(part, { type: "lines", duration: 1.15, stagger: 0.09, delay: 0.35 });
        }),
      });
    }

    // Items rise in sequence. Batching keeps neighbours together on any number of columns.
    function rise(selector, { y = 44, stagger = 0.09, inner } = {}) {
      const items = find(selector);
      if (!items.length) return;
      gsap.set(items, { opacity: 0, y });
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch, triggers) => {
          if (isFlyingPast(triggers[0])) {
            gsap.set(batch, { clearProps: "opacity,transform" });
            return;
          }
          gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: EASE, stagger, clearProps: "opacity,transform" });
          const details = inner ? batch.map((item) => item.querySelector(inner)).filter(Boolean) : [];
          if (details.length) gsap.from(details, { scale: 0.5, rotation: -12, duration: 1.1, ease: "back.out(1.8)", stagger, delay: 0.12, clearProps: "transform" });
        },
      });
    }

    // Each entry runs as its own short task.
    return [
      ...gsap.utils.toArray(".section-heading, .split-copy, .contact-panel").map((block) => () => isBelowScreen(block) && heading(block)),
      () => rise(".metric"),
      () => rise(".problem-card", { y: 56, stagger: 0.12, inner: ".feature-icon" }),
      () => rise(".check-list li", { y: 24, stagger: 0.07, inner: ".check-mark" }),
      () => rise(".tabs-scroller", { y: 24 }),
      () => rise(".feature-card", { y: 40, stagger: 0.07, inner: ".feature-symbol" }),
      () => rise(".workflow-grid li", { y: 56, stagger: 0.14, inner: ".step-number" }),
      () => rise(".featured-quote, .result-list > div", { y: 48, stagger: 0.1 }),
      () => rise(".testimonial-carousel", { y: 48 }),
      () => rise(".accordion details", { y: 28, stagger: 0.06 }),
      () => {
        // One trigger for the whole footer: its last line sits too low on the page to have its own.
        const footer = find(".footer-columns > div, .footer-bottom");
        if (footer.length) gsap.from(footer, { opacity: 0, y: 24, duration: 1.2, ease: EASE, stagger: 0.07, clearProps: "opacity,transform", scrollTrigger: { trigger: ".site-footer", start: "top 95%", once: true } });
      },
      () => {
        // Fades only: buttons already use a transform transition for hover.
        find(".split-copy .button, .contact .demo-form").forEach((element) => {
          gsap.from(element, { opacity: 0, duration: 1, ease: "power2.out", clearProps: "opacity", scrollTrigger: { trigger: element, start: "top 92%", once: true } });
        });
        find(".map-card, .call-card").forEach((card) => {
          gsap.from(card, { opacity: 0, scale: 0.94, duration: 1.4, ease: EASE, clearProps: "opacity", scrollTrigger: { trigger: card, start: "top 85%", once: true } });
        });
        find(".contact .container").forEach((panel) => {
          gsap.from(panel, { scale: 0.92, ease: "none", scrollTrigger: { trigger: panel, start: "top bottom", end: "top 35%", scrub: true } });
        });
      },
    ];
  }

  // Depth that follows the scroll. Only on wide screens, where the cards sit beside the text.
  function addDepth(gsap) {
    gsap.matchMedia().add("(min-width: 961px)", () => {
      const scrub = (trigger, start, end) => ({ trigger, start, end, scrub: true });
      // The two floating tags move with the dashboard, so they always keep their place on it.
      gsap.to(".hero-visual", { y: -36, ease: "none", scrollTrigger: scrub(".hero", "top top", "bottom top") });
      gsap.utils.toArray(".map-card, .call-card").forEach((card) => {
        gsap.fromTo(card, { y: 48 }, { y: -48, ease: "none", scrollTrigger: scrub(card.parentElement, "top bottom", "bottom top") });
      });
    });
  }

  async function start() {
    // Touch screens keep their native scrolling, which is already smooth, and skip the download.
    const wheel = window.matchMedia("(any-pointer: fine)").matches;
    await Promise.all([loadScript("gsap.min.js"), wheel && loadScript("lenis.min.js")]);
    await loadScript("ScrollTrigger.min.js");
    await loadScript("SplitText.min.js");
    await document.fonts.ready;
    await pageReady; // script.js: every section has its real height now
    const { gsap, ScrollTrigger, SplitText } = window;
    await pause();
    gsap.registerPlugin(ScrollTrigger, SplitText);
    await pause();

    if (wheel) startLenis(gsap, ScrollTrigger);
    // GSAP folds an element's current CSS translate into its own transform, so touching the dashboard
    // during its entrance would leave it stuck lower than designed. Let the entrance finish first.
    const entrance = document.querySelector(".hero-visual").getAnimations().map((animation) => animation.finished);
    for (const step of createReveals(gsap, ScrollTrigger, SplitText)) {
      await pause();
      step();
    }
    await Promise.allSettled(entrance);
    addDepth(gsap);

    // Opening an answer or switching feature tabs changes the page height, which moves every trigger.
    let height = document.body.offsetHeight;
    let timer = 0;
    new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(true), 250);
    }).observe(document.body);
  }

  // Begin when the browser is idle after load, or straight away if the visitor scrolls first.
  let started = false;
  const signals = ["wheel", "touchstart", "keydown", "scroll"];
  function begin() {
    if (started) return;
    started = true;
    signals.forEach((name) => window.removeEventListener(name, begin));
    start().catch((error) => console.error(error));
  }
  signals.forEach((name) => window.addEventListener(name, begin, { passive: true }));
  const whenIdle = () => (window.requestIdleCallback ? requestIdleCallback(begin, { timeout: 500 }) : setTimeout(begin, 300));
  if (document.readyState === "complete") whenIdle();
  else window.addEventListener("load", whenIdle, { once: true });
})();
