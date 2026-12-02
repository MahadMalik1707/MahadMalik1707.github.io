// Shared behaviour: scroll reveal, typing line, count-up stats, mobile nav, TOC scroll-spy.
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
  }

  // Scroll reveal (also used by charts and section headers)
  const revealEls = document.querySelectorAll(".reveal, .sec-head, .chart");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          e.target.dispatchEvent(new CustomEvent("revealed"));
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => { el.classList.add("in"); el.dispatchEvent(new CustomEvent("revealed")); });
  }

  // Stagger children marked with data-stagger
  document.querySelectorAll("[data-stagger]").forEach((parent) => {
    Array.from(parent.children).forEach((child, i) => {
      child.classList.add("reveal");
      child.style.setProperty("--d", (i * 0.08) + "s");
    });
  });
  // Re-observe newly-tagged stagger children
  if ("IntersectionObserver" in window && !reduce) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io2.unobserve(e.target); } });
    }, { threshold: 0.1 });
    document.querySelectorAll("[data-stagger] > .reveal").forEach((el) => io2.observe(el));
  } else {
    document.querySelectorAll("[data-stagger] > .reveal").forEach((el) => el.classList.add("in"));
  }

  // Terminal typing line
  const term = document.querySelector("[data-type]");
  if (term) {
    const text = term.getAttribute("data-type");
    const cursor = '<span class="cursor"></span>';
    if (reduce) { term.innerHTML = text + cursor; }
    else {
      let i = 0;
      const tick = () => {
        term.innerHTML = text.slice(0, i) + cursor;
        if (i++ < text.length) setTimeout(tick, 28 + Math.random() * 40);
      };
      setTimeout(tick, 300);
    }
  }

  // Count-up numbers: <span data-count="154.8" data-dec="1" data-suffix=" ms">
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || "0", 10);
    const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    const fmt = (v) => pre + (dec === 0 ? Math.round(v).toLocaleString("en-US") : v.toFixed(dec)) + suf;
    if (reduce || !("IntersectionObserver" in window)) { el.textContent = fmt(target); return; }
    el.textContent = fmt(0);
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const start = performance.now(), dur = 1300;
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - t, 3);
        el.textContent = fmt(target * eased);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
  });

  // Pause SVG (SMIL) animations for reduced motion
  if (reduce) document.querySelectorAll("svg").forEach((s) => s.pauseAnimations && s.pauseAnimations());

  // TOC scroll-spy
  const tocLinks = document.querySelectorAll(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const map = new Map();
    tocLinks.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) map.set(s, a); });
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          tocLinks.forEach((a) => a.classList.remove("active"));
          map.get(e.target).classList.add("active");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    map.forEach((_, s) => spy.observe(s));
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();

// Lightbox for [data-lightbox] links, grouped by attribute value.
(function () {
  const links = Array.from(document.querySelectorAll("a[data-lightbox]"));
  if (!links.length) return;
  const box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.innerHTML = '<button class="lb-btn lb-close" aria-label="Close">✕</button><button class="lb-btn lb-prev" aria-label="Previous photo">‹</button><button class="lb-btn lb-next" aria-label="Next photo">›</button><figure><img alt="" /><figcaption></figcaption></figure>';
  document.body.appendChild(box);
  const img = box.querySelector("img"), cap = box.querySelector("figcaption");
  let group = [], idx = 0, lastFocus = null;
  function render(dir) {
    const a = group[idx];
    img.classList.remove("swap"); void img.offsetWidth;
    img.style.setProperty("--dir", (dir || 0) * 24 + "px");
    img.src = a.getAttribute("href");
    img.alt = (a.querySelector("img") || {}).alt || "";
    cap.innerHTML = `<span class="lb-count">${idx + 1}/${group.length}</span>` + (a.dataset.caption || "");
    if (dir) img.classList.add("swap");
    box.querySelector(".lb-prev").style.display = box.querySelector(".lb-next").style.display = group.length > 1 ? "" : "none";
  }
  function open(a) {
    group = links.filter((l) => l.dataset.lightbox === a.dataset.lightbox);
    // de-duplicate by href, keep first occurrence
    group = group.filter((l, i) => group.findIndex((m) => m.getAttribute("href") === l.getAttribute("href")) === i);
    idx = Math.max(0, group.findIndex((l) => l.getAttribute("href") === a.getAttribute("href")));
    lastFocus = document.activeElement;
    render(0);
    box.classList.add("open");
    document.body.style.overflow = "hidden";
    box.querySelector(".lb-close").focus();
  }
  function close() { box.classList.remove("open"); document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  function step(d) { idx = (idx + d + group.length) % group.length; render(d); }
  links.forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); open(a); }));
  box.querySelector(".lb-close").addEventListener("click", close);
  box.querySelector(".lb-prev").addEventListener("click", () => step(-1));
  box.querySelector(".lb-next").addEventListener("click", () => step(1));
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
})();
