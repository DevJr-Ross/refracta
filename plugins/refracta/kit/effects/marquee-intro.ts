import type { Marquee } from "./marquee";

/** How long to wait for the canvas before entering with the still picture only. */
const PATIENCE = 1500;

const skip = () => {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  let paused = false;
  try {
    paused = localStorage.getItem("refracta-motion") === "paused";
  } catch {}
  return paused || matchMedia("(prefers-reduced-motion: reduce)").matches || scrollY > 10 || location.hash !== "" || visit?.type === "back_forward";
};

/** The pictures come from the front, in a wave, until they are behind; then the text appears. Only when opening at the top of the page. */
export function playIntro(rows: HTMLElement, marquee: Marquee) {
  const hero = rows.closest<HTMLElement>(".rf-hero")!;
  const text = [...hero.querySelectorAll<HTMLElement>(".rf-hero-text > *")];
  const done = () => {
    marquee.enter.value = 1;
    hero.dataset.intro = "done";
  };
  if (hero.dataset.intro === "done" || skip()) return done();

  marquee.enter.value = 0;
  let cancelled = false;
  let hurry = false;
  let finish = () => {};
  const stage = rows.querySelector("[data-stage]")!;
  const drawn = new Promise<boolean>((resolve) => {
    const watch = new MutationObserver(() => stage.hasAttribute("data-drawn") && end(true));
    const timer = setTimeout(() => end(false), PATIENCE);
    function end(yes: boolean) {
      watch.disconnect();
      clearTimeout(timer);
      resolve(yes);
    }
    watch.observe(stage, { attributes: true, attributeFilter: ["data-drawn"] });
    if (stage.hasAttribute("data-drawn")) end(true);
  });

  void Promise.all([import("gsap"), drawn]).then(([{ gsap }, canvas]) => {
    if (cancelled) return;
    hero.dataset.intro = canvas ? "play" : "poster";
    const poster = rows.querySelector(".rf-marquee-poster");
    const timeline = gsap.timeline({ onComplete: () => { done(); gsap.set([...text, poster, hero], { clearProps: "all" }); } });
    if (canvas) timeline.to(marquee.enter, { value: 1, duration: 2.3, ease: "power3.out" }, 0);
    else {
      // Without a canvas, the same idea with the still picture: from near to far.
      marquee.enter.value = 1;
      timeline.fromTo(poster, { scale: 2.1, opacity: 0, rotateX: 18, transformPerspective: 900 }, { scale: 1, opacity: 1, rotateX: 0, duration: 1.7, ease: "power3.out" }, 0);
    }
    timeline
      .fromTo(hero, { "--panel": 0 }, { "--panel": 1, duration: 0.9, ease: "power2.out" }, 0.6)
      .fromTo(text, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.95, ease: "power3.out", stagger: 0.14 }, 0.95);
    // Whoever wants to move on does not wait for the rest.
    finish = () => void timeline.timeScale(6);
    if (hurry) finish();
  }, done);

  const gestures = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  const act = () => {
    hurry = true;
    finish();
  };
  gestures.forEach((g) => addEventListener(g, act, { once: true, passive: true }));
  return () => {
    cancelled = true;
    gestures.forEach((g) => removeEventListener(g, act));
  };
}
