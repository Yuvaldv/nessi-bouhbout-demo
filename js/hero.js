/* From the plan, into the room. The floor plan draws itself on load (CSS). On scroll the camera zooms into the dining
   room on the plan (scale about the room's centre), the room's outline becomes a window (a clip-path on the photo
   layer, starting exactly on the room's rectangle), and the window grows to full bleed while the photo settles. */
(() => {
  const hero = document.querySelector("[data-hero]");
  const roomEl = hero && hero.querySelector("[data-room]");
  if (!roomEl) return;
  const stage = hero.querySelector(".hero__stage"), plan = hero.querySelector(".plan"), photo = hero.querySelector(".room");
  const caps = [...hero.querySelectorAll("[data-caps] li")];
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ramp = (p, a, z) => clamp((p - a) / (z - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  let W = 0, H = 0, R = null, O = null, last = -1;
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight;
    const prev = plan.style.transform; plan.style.transform = "none";
    const s = stage.getBoundingClientRect(), r = roomEl.getBoundingClientRect(), pr = plan.getBoundingClientRect();
    R = { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
    O = { x: R.x + R.w / 2 - (pr.left - s.left), y: R.y + R.h / 2 - (pr.top - s.top) }; // origin inside .plan
    plan.style.transform = prev;
  }
  function update(p) {
    if (!R) measure();
    stage.style.setProperty("--p", p.toFixed(4));
    const z = ease(ramp(p, 0.06, 0.62)), t = ease(ramp(p, 0.3, 0.88));
    const s = 1 + 1.25 * z;
    plan.style.transformOrigin = `${O.x.toFixed(1)}px ${O.y.toFixed(1)}px`;
    plan.style.transform = `scale(${s.toFixed(4)})`;
    // the room rectangle after the zoom (it scales about its own centre)
    const cx = R.x + R.w / 2, cy = R.y + R.h / 2, rw = R.w * s, rh = R.h * s;
    const l = lerp(cx - rw / 2, 0, t), r = lerp(W - (cx + rw / 2), 0, t), tp = lerp(cy - rh / 2, 0, t), b = lerp(H - (cy + rh / 2), 0, t);
    photo.style.clipPath = `inset(${tp.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px)`;
    stage.style.setProperty("--ph", clamp(ramp(p, 0.2, 0.34)).toFixed(3)); // photo fades into the room outline
    stage.style.setProperty("--t", t.toFixed(3));
    stage.style.setProperty("--rz", (1.25 - 0.25 * ease(ramp(p, 0.3, 1))).toFixed(4));
    const cap = p < 0.2 ? 0 : p < 0.45 ? 1 : p < 0.7 ? 2 : 3;
    if (cap !== last) { last = cap; caps.forEach((li, i) => li.classList.toggle("is-now", i === cap)); }
  }
  window.HERO = { update };
  addEventListener("resize", () => { R = null; update(+stage.style.getPropertyValue("--p") || 0); });
  update(0);
})();
