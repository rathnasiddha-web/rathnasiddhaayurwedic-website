const nav = document.getElementById("nav");
const toggle = document.getElementById("menuToggle");
const links = document.getElementById("navLinks");

toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Language toggle — Sinhala by default
const langBtn = document.getElementById("langToggle");
let lang = localStorage.getItem("rathnasiddha-lang") === "en" ? "en" : "si";

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-si]").forEach((el) => {
    el.textContent = el.dataset[lang];
  });
  langBtn.textContent = lang === "si" ? "English" : "සිංහල";
  localStorage.setItem("rathnasiddha-lang", lang);
}
langBtn.addEventListener("click", () => {
  lang = lang === "si" ? "en" : "si";
  applyLang();
});
applyLang();

// WhatsApp link with the visitor's name and question prefilled
const waBtn = document.getElementById("waBtn");
const nameInput = document.getElementById("name");
const questionInput = document.getElementById("question");
const WA = "https://wa.me/94713225307";

function waHref() {
  const name = nameInput.value.trim();
  const question = questionInput.value.trim();
  const lines = [];
  if (name) lines.push((lang === "si" ? "නම: " : "Name: ") + name);
  if (question) lines.push((lang === "si" ? "ප්‍රශ්නය: " : "Question: ") + question);
  if (!lines.length) return WA;
  return WA + "?text=" + encodeURIComponent(lines.join("\n"));
}
const toast = document.getElementById("toast");
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}
waBtn.addEventListener("click", () => {
  waBtn.href = waHref();
  showToast(lang === "si"
    ? "WhatsApp විවෘත වෙනවා — එහි Send ඔබන්න."
    : "WhatsApp is opening — press Send there.");
});
waBtn.addEventListener("contextmenu", () => {
  waBtn.href = waHref();
});

// Reading progress (GPU transform), nav state, back-to-top, and active section
const progress = document.getElementById("scrollProgress");
const toTop = document.getElementById("toTop");
const sections = [...document.querySelectorAll("main section[id]")];
const navAnchors = [...links.querySelectorAll("a")];

let maxScroll = 1;
let sectionOffsets = [];
let scrollTicking = false;

function measureLayout() {
  maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  sectionOffsets = sections.map((s) => ({ id: s.id, top: s.offsetTop }));
}

function updateScrollUI() {
  scrollTicking = false;
  const scrolled = window.scrollY;
  nav.classList.toggle("scrolled", scrolled > 8);
  progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrolled / maxScroll))})`;
  toTop.hidden = scrolled < 500;

  const marker = scrolled + 120;
  let current = "";
  for (let i = 0; i < sectionOffsets.length; i++) {
    if (sectionOffsets[i].top <= marker) current = sectionOffsets[i].id;
  }
  for (let i = 0; i < navAnchors.length; i++) {
    navAnchors[i].classList.toggle("active", navAnchors[i].getAttribute("href") === "#" + current);
  }
}

measureLayout();
updateScrollUI();
window.addEventListener("load", measureLayout);
window.addEventListener("resize", () => {
  measureLayout();
  updateScrollUI();
}, { passive: true });
window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(updateScrollUI);
  }
}, { passive: true });

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Gentle rise-in as each block reaches the screen
const revealTargets = document.querySelectorAll(
  ".offer-card, .treat-card, .section-head, .ask-form, .safety, details"
);
revealTargets.forEach((el) => el.classList.add("reveal"));
if ("IntersectionObserver" in window) {
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.style.animationPlayState = "running";
      seen.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((el) => {
    el.style.animationPlayState = "paused";
    seen.observe(el);
  });
}

// Optimized 60fps Live Ayurvedic Canvas Background (DPR capped at 1, offscreen sprite caching)
(() => {
  const canvas = document.getElementById("ayurveda-bg");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LEAF_COUNT = 10;
  const ORB_COUNT = 18;

  let width = 0;
  let height = 0;
  let rafId = null;
  let lastTime = 0;
  let mandalaAngle = 0;

  // Offscreen cached canvases (zero per-frame gradient or vector path work)
  const bgCanvas = document.createElement("canvas");
  const bgCtx = bgCanvas.getContext("2d", { alpha: false });

  const mandalaCanvas = document.createElement("canvas");
  const mandalaCtx = mandalaCanvas.getContext("2d");

  function createLeafSprite(type) {
    const sprite = document.createElement("canvas");
    const dim = 64;
    sprite.width = dim;
    sprite.height = dim;
    const sctx = sprite.getContext("2d");
    const half = dim / 2;
    const s = 22;

    sctx.translate(half, half);
    sctx.beginPath();
    if (type === "neem") {
      sctx.moveTo(0, -s);
      sctx.bezierCurveTo(s * 0.42, -s * 0.45, s * 0.36, s * 0.45, 0, s);
      sctx.bezierCurveTo(-s * 0.36, s * 0.45, -s * 0.42, -s * 0.45, 0, -s);
    } else {
      sctx.moveTo(0, -s * 0.9);
      sctx.bezierCurveTo(s * 0.65, -s * 0.4, s * 0.58, s * 0.5, 0, s * 0.9);
      sctx.bezierCurveTo(-s * 0.58, s * 0.5, -s * 0.65, -s * 0.4, 0, -s * 0.9);
    }
    sctx.fillStyle = "rgba(198, 161, 91, 0.34)";
    sctx.fill();
    sctx.strokeStyle = "#e7c98a";
    sctx.lineWidth = 1.25;
    sctx.stroke();

    sctx.beginPath();
    sctx.moveTo(0, -s * 0.72);
    sctx.lineTo(0, s * 0.78);
    sctx.stroke();

    return sprite;
  }

  function createOrbSprite() {
    const sprite = document.createElement("canvas");
    const dim = 48;
    sprite.width = dim;
    sprite.height = dim;
    const octx = sprite.getContext("2d");
    const c = dim / 2;
    const grad = octx.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0, "rgba(255, 232, 168, 1)");
    grad.addColorStop(0.35, "rgba(231, 201, 138, 0.45)");
    grad.addColorStop(1, "rgba(231, 201, 138, 0)");
    octx.fillStyle = grad;
    octx.fillRect(0, 0, dim, dim);
    return sprite;
  }

  const neemSprite = createLeafSprite("neem");
  const tulsiSprite = createLeafSprite("tulsi");
  const orbSprite = createOrbSprite();

  function renderOffscreenBackdrop() {
    bgCanvas.width = width;
    bgCanvas.height = height;

    const bg = bgCtx.createLinearGradient(0, 0, width * 0.5, height);
    bg.addColorStop(0, "#071a10");
    bg.addColorStop(0.55, "#0d291b");
    bg.addColorStop(1, "#123524");
    bgCtx.fillStyle = bg;
    bgCtx.fillRect(0, 0, width, height);

    const aura = bgCtx.createRadialGradient(
      width * 0.5, height * 0.46, 20,
      width * 0.5, height * 0.46, Math.max(width, height) * 0.55
    );
    aura.addColorStop(0, "rgba(198, 161, 91, 0.08)");
    aura.addColorStop(1, "rgba(7, 26, 16, 0)");
    bgCtx.fillStyle = aura;
    bgCtx.fillRect(0, 0, width, height);
  }

  function renderOffscreenMandala() {
    const radius = Math.max(140, Math.min(width, height) * 0.36);
    const dim = Math.ceil(radius * 2.15);
    mandalaCanvas.width = dim;
    mandalaCanvas.height = dim;

    const mctx = mandalaCtx;
    mctx.translate(dim / 2, dim / 2);
    mctx.strokeStyle = "rgba(231, 201, 138, 0.08)";
    mctx.lineWidth = 1;

    [1, 0.86, 0.64, 0.42, 0.2].forEach((scale) => {
      mctx.beginPath();
      mctx.arc(0, 0, radius * scale, 0, Math.PI * 2);
      mctx.stroke();
    });

    for (let i = 0; i < 12; i++) {
      mctx.save();
      mctx.rotate((i * Math.PI * 2) / 12);
      mctx.beginPath();
      mctx.moveTo(0, -radius * 0.42);
      mctx.quadraticCurveTo(radius * 0.14, -radius * 0.72, 0, -radius * 0.96);
      mctx.quadraticCurveTo(-radius * 0.14, -radius * 0.72, 0, -radius * 0.42);
      mctx.stroke();
      mctx.restore();
    }

    for (let i = 0; i < 8; i++) {
      mctx.save();
      mctx.rotate((i * Math.PI * 2) / 8 + Math.PI / 8);
      mctx.beginPath();
      mctx.moveTo(0, -radius * 0.18);
      mctx.quadraticCurveTo(radius * 0.11, -radius * 0.42, 0, -radius * 0.6);
      mctx.quadraticCurveTo(-radius * 0.11, -radius * 0.42, 0, -radius * 0.18);
      mctx.stroke();
      mctx.restore();
    }

    for (let s = 0; s < 2; s++) {
      mctx.save();
      mctx.rotate((s * Math.PI) / 4);
      const side = radius * 0.54;
      mctx.strokeRect(-side / 2, -side / 2, side, side);
      mctx.restore();
    }
  }

  const leaves = [];
  const orbs = [];

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function spawnLeaf(randomY = false) {
    return {
      x: rand(0, width),
      y: randomY ? rand(0, height) : -32,
      drawSize: rand(34, 62),
      vy: rand(14, 28),
      vx: rand(-12, 12),
      swayPhase: rand(0, Math.PI * 2),
      swaySpeed: rand(0.6, 1.3),
      angle: rand(0, Math.PI * 2),
      spin: rand(-0.4, 0.4),
      alpha: rand(0.14, 0.3),
      sprite: Math.random() > 0.45 ? neemSprite : tulsiSprite
    };
  }

  function spawnOrb(randomY = false) {
    return {
      x: rand(0, width),
      y: randomY ? rand(0, height) : height + rand(12, 60),
      drawSize: rand(16, 40),
      vy: rand(16, 38),
      driftPhase: rand(0, Math.PI * 2),
      driftSpeed: rand(0.7, 1.5),
      pulsePhase: rand(0, Math.PI * 2),
      alpha: rand(0.28, 0.65)
    };
  }

  function resize() {
    // Cap DPR at 1 for locked 60fps across retina & mobile screens
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    renderOffscreenBackdrop();
    renderOffscreenMandala();

    if (!leaves.length) {
      for (let i = 0; i < LEAF_COUNT; i++) leaves.push(spawnLeaf(true));
      for (let i = 0; i < ORB_COUNT; i++) orbs.push(spawnOrb(true));
    }
  }

  function drawFrame(time) {
    const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016;
    lastTime = time;

    // 1. Pre-rendered emerald backdrop
    ctx.globalAlpha = 1;
    ctx.drawImage(bgCanvas, 0, 0);

    // 2. Pre-rendered rotating mandala watermark
    if (!reducedMotion) mandalaAngle += dt * 0.08;
    const mHalf = mandalaCanvas.width / 2;
    ctx.save();
    ctx.translate(width * 0.5, height * 0.5);
    ctx.rotate(mandalaAngle);
    ctx.drawImage(mandalaCanvas, -mHalf, -mHalf);
    ctx.restore();

    // 3. Drifting pre-rendered herbal leaf sprites (max 10)
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i];
      if (!reducedMotion) {
        l.swayPhase += l.swaySpeed * dt;
        l.x += (l.vx + Math.sin(l.swayPhase) * 14) * dt;
        l.y += l.vy * dt;
        l.angle += l.spin * dt;
        if (l.y > height + 40 || l.x < -45 || l.x > width + 45) {
          leaves[i] = spawnLeaf(false);
        }
      }
      const half = l.drawSize / 2;
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);
      ctx.globalAlpha = l.alpha;
      ctx.drawImage(l.sprite, -half, -half, l.drawSize, l.drawSize);
      ctx.restore();
    }

    // 4. Rising pre-rendered golden energy orbs (max 18)
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      if (!reducedMotion) {
        o.driftPhase += o.driftSpeed * dt;
        o.x += Math.sin(o.driftPhase) * 14 * dt;
        o.y -= o.vy * dt;
        if (o.y < -36) {
          orbs[i] = spawnOrb(false);
        }
      }
      const pulse = 0.65 + 0.35 * Math.sin(time * 0.002 + o.pulsePhase);
      const half = o.drawSize / 2;
      ctx.globalAlpha = o.alpha * pulse;
      ctx.drawImage(orbSprite, o.x - half, o.y - half, o.drawSize, o.drawSize);
    }

    ctx.globalAlpha = 1;
  }

  function loop(time) {
    if (document.hidden) {
      rafId = null;
      return;
    }
    drawFrame(time);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (reducedMotion) {
      drawFrame(0);
      return;
    }
    if (!rafId && !document.hidden) {
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      start();
    }
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      if (reducedMotion) drawFrame(0);
    }, 120);
  }, { passive: true });

  resize();
  start();
})();
