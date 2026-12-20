// Motion layer: scroll reveals, progress bar, pointer effects and smooth open/close.
(() => {
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $$ = (s) => [...document.querySelectorAll(s)];

  // highlight the nav link for the section in view
  const links = $$('.nav a[href^="#"]');
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    const link = links.find((a) => a.hash === "#" + e.target.id);
    if (!link) return;
    e.isIntersecting ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));

  // progress bar and the tech strip follow the scroll position
  const bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.querySelector(".site-head").append(bar);
  const rows = $$(".strip-row");
  let queued = false;
  function onScroll() {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (still.matches || !rows.length) return;
    const travelled = innerHeight - rows[0].parentElement.getBoundingClientRect().top;
    rows.forEach((row, i) => {
      const x = i % 2 ? -600 + travelled * 0.35 : -travelled * 0.35;
      row.style.transform = `translateX(${x}px)`;
    });
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  onScroll();

  // each work row takes the colour of its chip
  $$(".work > li").forEach((li) => {
    const kind = li.querySelector(".chip").classList;
    li.style.setProperty("--accent", `var(--${kind.contains("o") ? "organic" : kind.contains("m") ? "mixed" : "metal"})`);
  });

  if (still.matches || !root.classList.contains("motion")) return;

  // scroll reveals, staggered among neighbours
  const reveal = (selector, kind = "", step = 0) => $$(selector).forEach((el, i) => {
    el.dataset.reveal = kind;
    el.style.setProperty("--delay", `${(i % 6) * step}s`);
    seen.observe(el);
  });
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    seen.unobserve(e.target);
  }), { rootMargin: "0px 0px -8% 0px" });
  reveal(".block h2", "wipe");
  reveal(".block .lede, .about p, .work-group, .elsewhere, .contact .email", "", 0.08);
  reveal(".portrait");
  reveal(".work > li", "", 0.07);
  reveal(".timeline li", "", 0.25);
  reveal(".skills > div", "", 0.1);

  // count the hero facts up
  $$(".hero-facts dd").forEach((dd) => {
    const end = parseFloat(dd.textContent), places = dd.textContent.includes(".") ? 1 : 0;
    let from;
    const tick = (t) => {
      from ??= t + 900;
      const p = Math.min(Math.max((t - from) / 1100, 0), 1);
      dd.textContent = (end * (1 - (1 - p) ** 3)).toFixed(places);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  // open and close projects smoothly
  $$(".work details").forEach((details) => {
    const summary = details.querySelector("summary"), body = details.querySelector(".detail");
    let anim, opening;
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      opening = anim ? !opening : !details.open;
      const from = details.open ? body.offsetHeight : 0;
      anim?.cancel();
      details.open = true;
      const full = body.scrollHeight;
      anim = body.animate(
        [{ height: `${from}px`, paddingBottom: from ? "" : "0px" }, { height: `${opening ? full : 0}px`, paddingBottom: opening ? "" : "0px" }],
        { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" });
      anim.onfinish = () => { details.open = opening; anim = null; };
    });
  });

  if (!fine) return;

  // spotlight on work rows
  const track = (el, target = el) => el.addEventListener("pointermove", (e) => {
    const r = target.getBoundingClientRect();
    target.style.setProperty("--mx", `${e.clientX - r.left}px`);
    target.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
  $$(".work > li").forEach((li) => track(li));

  // X-ray lens: a false-colour copy of the surname that shows around the pointer
  const surname = document.querySelector(".hero .surname");
  const lens = document.createElement("span");
  lens.className = "lens";
  lens.setAttribute("aria-hidden", "true");
  lens.dataset.text = surname.textContent; // drawn by CSS, so the name isn't in the page twice
  surname.append(lens);
  track(document.querySelector(".hero h1"), lens);

  // portrait leans towards the pointer
  const box = document.querySelector(".portrait");
  box.addEventListener("pointermove", (e) => {
    const r = box.getBoundingClientRect();
    box.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    box.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  });
  box.addEventListener("pointerleave", () => { box.style.removeProperty("--rx"); box.style.removeProperty("--ry"); });

  // email leans towards the pointer
  const email = document.querySelector(".contact .email");
  email.addEventListener("pointermove", (e) => {
    const r = email.getBoundingClientRect();
    email.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.06}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
  });
  email.addEventListener("pointerleave", () => (email.style.transform = ""));
})();
