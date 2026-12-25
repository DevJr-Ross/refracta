interface Follow {
  onSection(id: string): void;
  onProgress(value: number): void;
}

const SETTLE_MS = 180;

/** Section in the middle of the screen, progress, and the address following along without filling the history. */
export function followSections({ onSection, onProgress }: Follow) {
  const sections = [...document.querySelectorAll<HTMLElement>("main > section[id]")];
  let frame = 0;
  let settle = 0;
  let active = "";

  const read = () => {
    frame = 0;
    const end = document.documentElement.scrollHeight - innerHeight;
    onProgress(end > 0 ? Math.min(1, Math.max(0, scrollY / end)) : 0);
    // At the end of the page the last one counts, even if shorter than half a screen.
    const atEnd = end > 0 && scrollY >= end - 2;
    const section = atEnd ? sections.at(-1) : (sections.findLast((s) => s.getBoundingClientRect().top <= innerHeight / 2) ?? sections[0]);
    if (section && section.id !== active) onSection((active = section.id));
  };
  const write = () => {
    const url = active === sections[0]?.id ? location.pathname + location.search : `#${active}`;
    const shown = location.hash ? location.hash : location.pathname + location.search;
    // The exact point goes with the history entry: the browser alone would return to the start of the section.
    try {
      history.replaceState({ ...history.state, y: scrollY }, "", active && url !== shown ? url : undefined);
    } catch {
      // Safari limits writes in a row; the next stop tries again.
    }
  };
  const beforeJump = (event: MouseEvent) => {
    if ((event.target as Element).closest?.('a[href^="#"]')) {
      clearTimeout(settle);
      write();
    }
  };
  const onBack = (event: PopStateEvent) => {
    const y = (event.state as { y?: number } | null)?.y;
    if (y === undefined) return;
    // After the browser and the router have dealt with the anchor.
    requestAnimationFrame(() => requestAnimationFrame(() => scrollTo({ top: y, behavior: "instant" })));
  };
  const onScroll = () => {
    frame ||= requestAnimationFrame(read);
    clearTimeout(settle);
    settle = window.setTimeout(write, SETTLE_MS);
  };

  read();
  // Whoever scrolled before JavaScript arrived also gets the right address.
  // With an anchor in the address, wait for the browser to get there before rewriting it.
  if (!location.hash) settle = window.setTimeout(write, SETTLE_MS);
  // Safari, when reloading a page just opened, goes to the anchor and then back to the top.
  // At the top the address never keeps an anchor, so both together can only be that case.
  const anchor = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  const settleAnchor = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (anchor && anchor !== sections[0] && scrollY === 0) anchor.scrollIntoView({ behavior: "instant" });
  }));
  if (document.readyState === "complete") settleAnchor();
  else addEventListener("load", settleAnchor, { once: true });
  const smooth = window.setTimeout(() => (document.documentElement.dataset.smooth = ""), 1000);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  addEventListener("popstate", onBack);
  document.addEventListener("click", beforeJump, { capture: true });
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(settle);
    clearTimeout(smooth);
    removeEventListener("load", settleAnchor);
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", onScroll);
    removeEventListener("popstate", onBack);
    document.removeEventListener("click", beforeJump, { capture: true });
  };
}

/** Lenis, mouse only. Keyboard, find-in-page and Back stay with the browser. */
export function smoothScroll() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let stop = () => {};
  let cancelled = false;

  void import("lenis").then(({ default: Lenis }) => {
    if (cancelled) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.14 });
    const follow = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      lenis.scrollTo(target.getBoundingClientRect().top + scrollY, { duration: 1.1 });
      target.focus({ preventScroll: true });
    };
    // Going back in the middle of an animation interrupts it instead of fighting it.
    const interrupt = () => {
      lenis.stop();
      lenis.start();
    };
    addEventListener("popstate", interrupt);
    document.addEventListener("click", follow);
    stop = () => {
      removeEventListener("popstate", interrupt);
      document.removeEventListener("click", follow);
      lenis.destroy();
    };
  });

  return () => {
    cancelled = true;
    stop();
  };
}
