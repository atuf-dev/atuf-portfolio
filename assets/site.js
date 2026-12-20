// The scanner belt: each project rides the conveyor, and inside the tunnel it
// is drawn again in X-ray material colours (o = organic/orange, m = mixed/green, b = metal/blue).
(() => {
  const ITEMS = [
    { id: "turnstile", name: "Turnstile access control", note: "RS485 · up to 32 gates · QR tickets",
      svg: `<rect class="m" x="52" y="18" width="56" height="24" rx="4"/>
            <rect class="o" x="60" y="24" width="14" height="10" rx="2"/>
            <rect class="b" x="72" y="42" width="16" height="70"/>
            <path class="b ln" d="M80 52 L140 44 M80 52 L132 76 M80 52 L28 60"/>
            <rect class="m" x="20" y="108" width="120" height="6" rx="2"/>` },
    { id: "parking", name: "Car parking with ANPR", note: "React · Node.js · SQL Server · Kotlin",
      svg: `<path class="m" d="M14 92 L22 70 Q28 58 44 56 L66 46 Q78 40 96 40 L112 40 Q126 42 134 56 L146 66 Q152 70 152 80 L152 92 Z"/>
            <path class="o" d="M70 52 L80 46 L108 46 Q118 48 124 58 L70 58 Z"/>
            <rect class="b" x="122" y="74" width="24" height="10" rx="2"/>
            <circle class="b" cx="46" cy="94" r="14"/><circle class="b" cx="120" cy="94" r="14"/>` },
    { id: "xray", name: "X-ray scanner library", note: "C# · .NET · dual-energy imaging",
      svg: `<rect class="o" x="22" y="38" width="116" height="76" rx="10"/>
            <path class="b ln" d="M62 38 L62 24 L98 24 L98 38"/>
            <rect class="b" x="34" y="56" width="44" height="30" rx="3"/>
            <rect class="m" x="88" y="50" width="16" height="50" rx="6"/>
            <circle class="b" cx="120" cy="92" r="9"/>` },
    { id: "crm", name: "Enterprise CRM", note: "React · Node.js · 36 server modules",
      svg: `<rect class="m" x="30" y="16" width="100" height="70" rx="6"/>
            <rect class="o" x="42" y="54" width="12" height="22"/><rect class="o" x="60" y="42" width="12" height="34"/>
            <rect class="o" x="78" y="30" width="12" height="46"/><rect class="o" x="96" y="46" width="12" height="30"/>
            <path class="b" d="M18 92 L142 92 L132 108 L28 108 Z"/>` },
    { id: "ai", name: "Human detection AI", note: "Training data · airport field tests",
      svg: `<circle class="o" cx="80" cy="34" r="14"/>
            <path class="o" d="M56 112 L56 70 Q56 54 80 54 Q104 54 104 70 L104 112 Z"/>
            <path class="ln g" d="M34 30 L34 14 L50 14 M110 14 L126 14 L126 30 M34 98 L34 114 L50 114 M110 114 L126 114 L126 98"/>` },
    { id: "kiosk", name: "Kiosk self-ordering", note: "React · Node.js · MongoDB",
      svg: `<rect class="m" x="50" y="10" width="60" height="96" rx="8"/>
            <rect class="o" x="58" y="18" width="44" height="40" rx="3"/>
            <rect class="b" x="64" y="70" width="32" height="6"/>
            <rect class="b" x="40" y="106" width="80" height="8" rx="2"/>` },
    { id: "lead", name: "Lead management", note: "Capture · de-duplication · assignment",
      svg: `<path class="m" d="M20 22 L140 22 L100 66 L100 104 L60 112 L60 66 Z"/>
            <circle class="o" cx="52" cy="38" r="7"/><circle class="o" cx="80" cy="36" r="7"/><circle class="o" cx="108" cy="38" r="7"/>
            <rect class="b" x="72" y="78" width="16" height="16" rx="3"/>` },
    { id: "onetap", name: "One Tap", note: "Kotlin · Windows + Android",
      svg: `<rect class="m" x="14" y="18" width="96" height="66" rx="5"/>
            <rect class="b" x="52" y="84" width="20" height="18"/><rect class="b" x="36" y="102" width="52" height="6" rx="2"/>
            <rect class="o" x="104" y="44" width="40" height="68" rx="7"/>
            <circle class="b" cx="124" cy="102" r="4"/>` },
  ];

  const scanner = document.querySelector(".scanner");
  if (!scanner) return;
  const line = scanner.querySelector(".track.line");
  const xray = scanner.querySelector(".track.xray");
  const readout = document.querySelector(".readout-now a");
  const readoutNote = document.querySelector(".readout-note");
  const surface = scanner.querySelector(".belt-surface");

  const make = (it) => {
    const el = document.createElement("div");
    el.className = "item";
    el.innerHTML = `<svg viewBox="0 0 160 120" aria-hidden="true">${it.svg}</svg>`;
    return el;
  };
  const lineEls = ITEMS.map((it) => line.appendChild(make(it)));
  const xrayEls = ITEMS.map((it) => xray.appendChild(make(it)));

  let width = scanner.clientWidth;
  // the loop must stay longer than the belt, or icons vanish mid-screen on wide monitors
  const spacingFor = (w) => Math.max(270, (w + 270) / ITEMS.length);
  let SPACING = spacingFor(width), loop = ITEMS.length * SPACING;
  addEventListener("resize", () => {
    width = scanner.clientWidth;
    SPACING = spacingFor(width); loop = ITEMS.length * SPACING;
    place();
  });

  let offset = 0;
  let current = -1;

  function place() {
    const center = width / 2;
    let best = -1, bestDist = Infinity;
    ITEMS.forEach((_, i) => {
      // position along a loop longer than the screen, so items enter from the left
      let x = ((i * SPACING + offset) % loop + loop) % loop - SPACING;
      const t = `translateX(${x}px)`;
      lineEls[i].style.transform = t;
      xrayEls[i].style.transform = t;
      const d = Math.abs(x + 80 - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (best !== current && bestDist < 140) {
      current = best;
      const it = ITEMS[best];
      readout.textContent = it.name;
      readout.href = "#" + it.id;
      readoutNote.textContent = it.note;
    }
  }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let last = 0, running = false, raf = 0, held = false, visible = false;
  function frame(t) {
    const dt = last ? Math.min(t - last, 50) : 0;
    last = t;
    offset += dt * 0.055;
    place();
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running || reduce.matches || held || !visible) return;
    running = true; last = 0; surface.classList.add("moving");
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); surface.classList.remove("moving"); }

  // start with an item already inside the tunnel
  offset = width / 2 - 80 + SPACING;
  place();

  // only run while the scanner is on screen
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(scanner);
  reduce.addEventListener?.("change", () => (reduce.matches ? stop() : start()));

  // hold still while the project name is hovered or focused, so the link doesn't change underfoot
  const hold = (on) => () => { held = on; on ? stop() : start(); };
  ["mouseenter", "focus"].forEach((type) => readout.addEventListener(type, hold(true)));
  ["mouseleave", "blur"].forEach((type) => readout.addEventListener(type, hold(false)));

  // let the readout open the project it names
  readout.addEventListener("click", () => {
    const d = document.getElementById(readout.hash.slice(1))?.querySelector("details");
    if (d) d.open = true;
  });
})();

// Optional avatar clip: if assets/avatar-loop.mp4 exists, it replaces the still portrait.
(() => {
  const box = document.querySelector(".portrait");
  if (!box) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const v = document.createElement("video");
  Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: true, preload: "auto" });
  v.setAttribute("aria-label", box.querySelector("img")?.alt ?? "");
  v.src = "assets/avatar-loop.mp4";
  v.addEventListener("canplay", () => { box.replaceChildren(v); v.play().catch(() => {}); }, { once: true });
})();

document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
