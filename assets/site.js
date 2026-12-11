// Shared motion for gowtham.dev pages
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

// loader: once per visit
const L = $(".loader");
if (L) {
  if (still || sessionStorage.getItem("seen")) L.remove();
  else {
    sessionStorage.setItem("seen", 1);
    const n = $("span", L), bar = $("i", L), t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3);
      n.textContent = String(Math.round(e * 100)).padStart(3, "0") + "%"; bar.style.width = e * 100 + "%";
      if (k < 1) requestAnimationFrame(f); else { L.classList.add("out"); setTimeout(() => L.remove(), 950); } };
    requestAnimationFrame(f);
  }
}

// split headings into words that rise in
$$(".split").forEach(el => {
  const walk = node => [...node.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.append(p); return; }
        const w = document.createElement("span"); w.className = "w";
        const i = document.createElement("span"); i.textContent = p; w.append(i); frag.append(w);
      });
      c.replaceWith(frag);
    } else if (c.nodeType === 1 && !c.classList.contains("w")) walk(c);
  });
  walk(el);
  $$(".gt", el).forEach(g => { if (g.closest(".w")) return; g.classList.remove("gt"); $$(".w>span", g).forEach(s => s.classList.add("gt")); });
  $$(".w>span", el).forEach((s, i) => s.style.transitionDelay = i * 70 + "ms");
});

// reveal on scroll, with counters
const count = n => { const to = +n.dataset.n, dec = to % 1 ? 1 : 0, t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / 1600); n.textContent = (to * (1 - Math.pow(1 - k, 4))).toFixed(dec); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f); };
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return;
  e.target.classList.add("on"); io.unobserve(e.target); $$("[data-n]", e.target).forEach(count); }), { threshold: .14, rootMargin: "0px 0px -6% 0px" });
const reveal = () => $$(".rv,.rv-l,.rv-s,.split").forEach(el => {
  if (el.dataset.obs) return; el.dataset.obs = 1;
  const sib = el.parentElement ? [...el.parentElement.children].filter(c => c.matches(".rv,.rv-l,.rv-s")) : [];
  if (!el.classList.contains("split")) el.style.transitionDelay = Math.max(0, sib.indexOf(el)) % 6 * 90 + "ms";
  io.observe(el); });
window.siteReveal = reveal; reveal();

// cursor + glow
if (fine && !still) {
  const c = document.createElement("div"), d = document.createElement("div"), g = document.createElement("div");
  c.className = "cur"; d.className = "dot"; g.className = "glow"; document.body.append(g, c, d);
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, gx = x, gy = y;
  addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; d.style.transform = `translate(${x}px,${y}px)`;
    c.classList.toggle("big", !!e.target.closest("a,button,[data-hover]")); });
  const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; gx += (x - gx) * .06; gy += (y - gy) * .06;
    c.style.transform = `translate(${cx}px,${cy}px)`; g.style.transform = `translate(${gx}px,${gy}px)`; requestAnimationFrame(loop); };
  loop();
}

// magnetic buttons
if (fine && !still) $$(".btn,.navcta").forEach(b => {
  b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect();
    b.style.setProperty("--mx", (e.clientX - r.left - r.width / 2) * .25 + "px"); b.style.setProperty("--my", (e.clientY - r.top - r.height / 2) * .35 + "px"); });
  b.addEventListener("pointerleave", () => { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
});

// spotlight + tilt
document.addEventListener("pointermove", e => { const g = e.target.closest(".g"); if (!g) return;
  const r = g.getBoundingClientRect(); g.style.setProperty("--x", e.clientX - r.left + "px"); g.style.setProperty("--y", e.clientY - r.top + "px"); });
if (fine && !still) $$("[data-tilt]").forEach(c => {
  c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    const k = +(c.dataset.tilt || 6); c.style.transform = `perspective(1000px) rotateX(${-y * k}deg) rotateY(${x * k}deg) translateY(-4px)`; });
  c.addEventListener("pointerleave", () => c.style.transform = "");
});

// mobile menu built from the nav links
{
  const n = $("nav"); if (n) {
    const b = document.createElement("button"); b.className = "burger"; b.setAttribute("aria-label", "Menu"); b.setAttribute("aria-expanded", "false");
    b.innerHTML = "<i></i><i></i><i></i>"; n.append(b);
    const m = document.createElement("div"); m.className = "mm";
    const items = [...$$(".links a", n)].map(a => [a.getAttribute("href"), a.textContent, ""]);
    const contact = ($(".hmenu a:last-child", n) || {}).getAttribute?.("href") || "#contact";
    items.push(["assets/Gowtham_S_Resume.pdf?v=2", "Resume ↓", ' download="Gowtham_S_Resume.pdf?v=2"'], [contact, "Hire me", ""]);
    m.innerHTML = items.map(([h, t, x], i) => `<a href="${h}"${x} style="transition-delay:${120 + i * 60}ms"><small>0${i + 1}</small>${t}</a>`).join("") +
      `<div class="mmf">gtgowtham6@gmail.com · +91 70108 62685</div>`;
    document.body.append(m);
    const set = o => { document.documentElement.classList.toggle("menu-open", o); b.setAttribute("aria-expanded", o); };
    b.addEventListener("click", () => set(!document.documentElement.classList.contains("menu-open")));
    m.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
    addEventListener("resize", () => { if (innerWidth > 860) set(false); });
  }
}

// Hire me dropdown
$$(".hire").forEach(h => {
  const b = $("button", h), set = o => { h.classList.toggle("open", o); b.setAttribute("aria-expanded", o); };
  b.addEventListener("click", e => { e.stopPropagation(); set(!h.classList.contains("open")); });
  document.addEventListener("click", e => { if (!h.contains(e.target)) set(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  $$(".hmenu a", h).forEach(a => a.addEventListener("click", () => set(false)));
  addEventListener("scroll", () => set(false), { passive: true });
});

// light / dark toggle, top right, with a circular reveal
{
  const root = document.documentElement, t = document.createElement("button");
  t.className = "theme";
  t.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><mask id="mc"><rect width="24" height="24" fill="#fff"/><circle class="moon-cut" cx="17" cy="7" r="6" fill="#000"/></mask><circle cx="12" cy="12" r="5.5" fill="currentColor" stroke="none" mask="url(#mc)"/><g class="sun-rays"><path d="M12 1.5v2M12 20.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M1.5 12h2M20.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></g></svg>`;
  document.body.append(t);
  const label = () => t.setAttribute("aria-label", root.dataset.theme === "light" ? "Switch to dark mode" : "Switch to light mode");
  const apply = th => { root.dataset.theme = th; localStorage.setItem("theme", th); label(); };
  label();
  t.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    if (!document.startViewTransition || still) { apply(next); return; }
    const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => apply(next)).ready.then(() =>
      root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(.2,.75,.2,1)", pseudoElement: "::view-transition-new(root)" }));
  });
}

// scale fixed-design previews ([data-fit="minW,baseW,max"]) to their column
const fit = () => $$("[data-fit]").forEach(el => {
  const [minW, baseW, max] = el.dataset.fit.split(",").map(Number), w = el.parentElement.clientWidth;
  let z = w < minW ? w / minW : w > baseW ? Math.min(max, w / baseW) : 1;
  if (el.dataset.fitH) z = Math.min(z, Math.max(.7, innerHeight * .84 / +el.dataset.fitH));
  el.style.zoom = z.toFixed(3);
});
fit(); addEventListener("resize", fit);

// arriving with #section: land there once generated content is in place
if (location.hash) addEventListener("load", () => { const t = $(location.hash); if (t) t.scrollIntoView({ behavior: "instant" }); });

// nav: progress, hide on scroll down, sliding active pill
const nav = $("nav"), prog = $("#prog"), pill = $(".links .pill");
const links = $$(".links a").filter(a => a.hash && a.getAttribute("href").startsWith("#"));
const secs = links.map(a => $(a.hash));
const place = a => { if (!pill) return; if (!a) { pill.style.opacity = 0; return; }
  pill.style.opacity = 1; pill.style.left = a.offsetLeft + "px"; pill.style.width = a.offsetWidth + "px"; };
let lastY = scrollY, cur = null;
const onScroll = () => { const h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
  if (prog) prog.style.transform = `scaleX(${p})`;
  if (nav) { const hid = scrollY > lastY && scrollY > 400 && !document.documentElement.classList.contains("menu-open");
    nav.classList.toggle("hide", hid); document.documentElement.classList.toggle("nav-hidden", hid); } lastY = scrollY;
  let a = null; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .45) a = links[i]; });
  const fixed = $(".links a.act[data-page]"); a = a || fixed;
  if (a !== cur) { links.forEach(l => l.classList.toggle("act", l === a)); cur = a; place(a); } };
addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", () => place(cur)); onScroll();
document.fonts && document.fonts.ready.then(() => place(cur));

// copy buttons
$$("[data-c]").forEach(b => b.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(b.dataset.c); b.textContent = "Copied ✓"; } catch (e) { b.textContent = "Select & copy"; }
  setTimeout(() => b.textContent = "Copy", 1800); }));
})();
