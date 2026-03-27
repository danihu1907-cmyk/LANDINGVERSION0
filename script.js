/* ============================================================
   AbarrotesReyes — script.js
   ============================================================ */
"use strict";

/* ── DOM refs ─────────────────────────────────────────────── */
const header = document.getElementById("header");
const hamburger = document.getElementById("hamburger");
const navMobile = document.getElementById("nav-mobile");
const navLinks = document.querySelectorAll(".nav__link, .nav-mobile__link");
const sections = document.querySelectorAll("main section[id]");
const revealEls = document.querySelectorAll(".reveal");
const contactForm = document.getElementById("contacto-form");

/* ── 1. HAMBURGER ─────────────────────────────────────────── */
function toggleMenu(open) {
  hamburger.classList.toggle("is-open", open);
  navMobile.classList.toggle("is-open", open);
  hamburger.setAttribute("aria-expanded", open);
  navMobile.setAttribute("aria-hidden", !open);
}

hamburger?.addEventListener("click", () => {
  toggleMenu(!hamburger.classList.contains("is-open"));
});

navMobile?.querySelectorAll(".nav-mobile__link").forEach((link) => {
  link.addEventListener("click", () => toggleMenu(false));
});

document.addEventListener("click", (e) => {
  if (
    navMobile?.classList.contains("is-open") &&
    !navMobile.contains(e.target) &&
    !hamburger.contains(e.target)
  )
    toggleMenu(false);
});

/* ── 2. HEADER SCROLL ─────────────────────────────────────── */
window.addEventListener(
  "scroll",
  () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 20);
  },
  { passive: true },
);

/* ── 3. SPLIT TEXT: divide títulos en spans por palabra ────── */
function splitTextIntoWords(el, baseDelay = 0, delayStep = 0.08) {
  if (!el || el.dataset.split) return;
  el.dataset.split = "true";

  // Guarda el HTML original para no perder <span class="badge-inline"> etc.
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.textContent.trim()) textNodes.push(node);
  }

  let wordIndex = 0;
  textNodes.forEach((textNode) => {
    const words = textNode.textContent.split(/(\s+)/);
    const fragment = document.createDocumentFragment();
    words.forEach((part) => {
      if (part.match(/^\s+$/)) {
        fragment.appendChild(document.createTextNode(part));
      } else if (part.trim()) {
        const span = document.createElement("span");
        span.className = "word-anim";
        span.textContent = part;
        span.style.cssText = `
          display: inline-block;
          opacity: 0;
          transform: translateY(100%) rotate(4deg);
          filter: blur(4px);
          transition:
            opacity 0.6s cubic-bezier(0.22,1,0.36,1) ${(baseDelay + wordIndex * delayStep).toFixed(2)}s,
            transform 0.6s cubic-bezier(0.22,1,0.36,1) ${(baseDelay + wordIndex * delayStep).toFixed(2)}s,
            filter 0.5s ease ${(baseDelay + wordIndex * delayStep).toFixed(2)}s;
        `;
        fragment.appendChild(span);
        wordIndex++;
      }
    });
    textNode.parentNode.replaceChild(fragment, textNode);
  });
}

function revealWords(el) {
  el.querySelectorAll(".word-anim").forEach((span) => {
    span.style.opacity = "1";
    span.style.transform = "none";
    span.style.filter = "blur(0)";
  });
}

// Aplica split a section-titles y hero-title al cargar
document.querySelectorAll(".section-title").forEach((el) => {
  splitTextIntoWords(el, 0.05, 0.07);
});

// Hero title: palabras suben escalonadas, coordinadas con las cards
splitTextIntoWords(document.querySelector(".hero__title"), 0.05, 0.1);

/* ── 4. REVEAL con dirección inteligente ───────────────────── */
function assignRevealDirection(el) {
  if (el.closest(".nosotros__image") || el.closest(".testimonios__image")) {
    el.classList.add("reveal--right");
  } else if (
    el.closest(".nosotros__content") ||
    el.closest(".testimonios__content") ||
    el.closest(".objetivos__content") ||
    el.closest(".contacto__info")
  ) {
    el.classList.add("reveal--left");
  } else if (el.classList.contains("servicio-card")) {
    el.classList.add("reveal--scale");
  } else if (el.classList.contains("oferta-card")) {
    el.classList.add("reveal--fade");
  }
}

revealEls.forEach(assignRevealDirection);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        // Si tiene palabras spliteadas, las revela
        revealWords(entry.target);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
);

revealEls.forEach((el) => revealObserver.observe(el));

// Hero: revela palabras del título al cargar
window.addEventListener("load", () => {
  setTimeout(() => {
    const heroTitle = document.querySelector(".hero__title");
    if (heroTitle) revealWords(heroTitle);
  }, 100);
});

/* ── 5. SCROLL SPY ────────────────────────────────────────── */
const spyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("nav__link--active", isActive);
        link.style.color = isActive ? "var(--color-primary)" : "";
      });
    });
  },
  { threshold: 0.45 },
);
sections.forEach((s) => spyObserver.observe(s));

/* ── 6. PARALLAX en hero ──────────────────────────────────── */
const heroBlobs = document.querySelectorAll(".blob");
const heroContent = document.querySelector(".hero__content");

function onScrollParallax() {
  const scrollY = window.scrollY;
  const heroEl = document.getElementById("inicio");
  if (!heroEl) return;
  const heroH = heroEl.offsetHeight;
  if (scrollY > heroH) return;

  heroBlobs.forEach((blob, i) => {
    const speed = [0.12, 0.22, 0.08][i] ?? 0.15;
    blob.style.transform = `translateY(${scrollY * speed}px)`;
  });

  if (heroContent) {
    const progress = scrollY / heroH;
    heroContent.style.transform = `translateY(${scrollY * 0.06}px)`;
    heroContent.style.opacity = String(Math.max(0, 1 - progress * 1.6));
  }
}

window.addEventListener("scroll", onScrollParallax, { passive: true });

/* ── 7. TILT 3D en cards ──────────────────────────────────── */
function addTilt(selector) {
  document.querySelectorAll(selector).forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  addTilt(".mission-card");
  addTilt(".servicio-card");
}

/* ── 8. CONTACT FORM ──────────────────────────────────────── */
const validators = {
  nombre: (v) =>
    !v.trim()
      ? "Por favor ingresa tu nombre."
      : v.trim().length < 2
        ? "Mínimo 2 caracteres."
        : "",
  correo: (v) =>
    !v.trim()
      ? "Por favor ingresa tu correo."
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
        ? "Correo inválido."
        : "",
  mensaje: (v) =>
    !v.trim()
      ? "Por favor escribe tu mensaje."
      : v.trim().length < 10
        ? "Mínimo 10 caracteres."
        : "",
};

function showError(id, msg) {
  const err = document.getElementById(`${id}-error`);
  const input = document.getElementById(id);
  if (!err || !input) return;
  err.textContent = msg;
  input.style.borderColor = msg ? "#e53e3e" : "";
  input.style.boxShadow = msg ? "0 0 0 3px rgba(229,62,62,.12)" : "";
}

contactForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  ["nombre", "correo", "mensaje"].forEach((id) => showError(id, ""));

  const nombre = document.getElementById("nombre");
  const correo = document.getElementById("correo");
  const mensaje = document.getElementById("mensaje");
  const vals = {
    nombre: nombre?.value,
    correo: correo?.value,
    mensaje: mensaje?.value,
  };
  const errors = Object.fromEntries(
    Object.entries(validators).map(([k, fn]) => [k, fn(vals[k] ?? "")]),
  );

  const hasErrors = Object.values(errors).some(Boolean);
  if (hasErrors) {
    Object.entries(errors).forEach(([f, m]) => showError(f, m));
    const first = Object.entries(errors).find(([, m]) => m);
    if (first) document.getElementById(first[0])?.focus();
    return;
  }

  const successEl = document.getElementById("form-success");
  const btn = contactForm.querySelector('[type="submit"]');
  btn.disabled = true;
  btn.textContent = "Enviando…";

  setTimeout(() => {
    if (successEl)
      successEl.textContent =
        "✓ ¡Mensaje enviado! Nos pondremos en contacto pronto.";
    contactForm.reset();
    btn.disabled = false;
    btn.textContent = "Enviar mensaje";
    setTimeout(() => {
      if (successEl) successEl.textContent = "";
    }, 5000);
  }, 900);
});

/* ── 9. SMOOTH SCROLL ─────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const target = document.querySelector(anchor.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    const offset =
      parseInt(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--header-h",
        ),
      ) || 64;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - offset,
      behavior: "smooth",
    });
  });
});
