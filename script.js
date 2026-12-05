(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const toastEl = document.getElementById("toast");

  // --------------------------------------------------------------------------
  // Theme persistence
  // --------------------------------------------------------------------------
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
  });

  // --------------------------------------------------------------------------
  // Mobile menu toggle
  // --------------------------------------------------------------------------
  function closeMenu() {
    if (!navLinks || !menuToggle) return;
    navLinks.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!navLinks?.classList.contains("is-open")) return;
    const target = event.target;
    if (target instanceof Node && !navLinks.contains(target) && !menuToggle?.contains(target)) {
      closeMenu();
    }
  });

  // --------------------------------------------------------------------------
  // Toast helper & clipboard copy
  // --------------------------------------------------------------------------
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
      }
      showToast(`Copied ${label}: ${text}`);
    } catch {
      showToast(`Could not copy automatically. ${label}: ${text}`);
    }
  }

  document.getElementById("copy-email-hero")?.addEventListener("click", (event) => {
    const email = event.currentTarget.getAttribute("data-email") || "subhojit1679@gmail.com";
    copyText(email, "email");
  });

  document.querySelectorAll(".copy-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy");
      if (value) {
        copyText(value, value.includes("@") ? "email" : "phone");
      }
    });
  });

  // --------------------------------------------------------------------------
  // Hero API / FastAPI code tab switcher
  // --------------------------------------------------------------------------
  const codeTabs = document.querySelectorAll("[data-code-tab]");
  const codePanels = document.querySelectorAll("[data-code-panel]");

  codeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetKey = tab.getAttribute("data-code-tab");

      codeTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      codePanels.forEach((panel) => {
        const match = panel.getAttribute("data-code-panel") === targetKey;
        panel.classList.toggle("is-active", match);
        panel.hidden = !match;
      });
    });
  });

  // --------------------------------------------------------------------------
  // Project category filter
  // --------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";

      filterBtns.forEach((item) => item.classList.toggle("is-active", item === btn));

      projectCards.forEach((card) => {
        const categories = (card.getAttribute("data-category") || "").split(/\s+/);
        const visible = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });

  // --------------------------------------------------------------------------
  // Project architecture modal
  // --------------------------------------------------------------------------
  const PROJECT_DETAILS = {
    linkforge: {
      eyebrow: "FastAPI · Pydantic · HTML/CSS/JS",
      title: "LinkForge: URL Shortener",
      summary:
        "A RESTful URL shortening backend built with FastAPI and Pydantic validation, paired with a JavaScript frontend connected via fetch().",
      bullets: [
        "POST endpoint accepts long URLs, validates format via Pydantic models, and generates a compact short code.",
        "GET redirect endpoint looks up the short code, redirects to the original URL, and returns structured error responses when a code does not exist.",
        "Frontend consumes backend JSON APIs using browser fetch(); planned upgrades include PostgreSQL persistence and pytest test coverage."
      ],
      code: `POST /shorten
Request:  { "url": "https://example.com/long-resource-path" }
Response: 201 Created -> { "short_code": "a8F2k", "short_url": "/a8F2k" }

GET /{short_code}
-> 307 Temporary Redirect to original URL
-> 404 Not Found when short_code is unknown`
    },
    banking: {
      eyebrow: "Python · OOP · File I/O",
      title: "Banking System",
      summary:
        "An object-oriented Python application modeling bank accounts, core financial transactions, persistent file storage, and error handling.",
      bullets: [
        "Encapsulates account attributes and operations (deposit, withdraw, balance check) inside clean OOP classes.",
        "Writes and reloads transaction history using File I/O so account state persists across application runs.",
        "Applies exception handling to reject negative amounts, insufficient-balance withdrawals, and invalid menu actions."
      ],
      code: `class BankAccount:
    def deposit(self, amount: float) -> float: ...
    def withdraw(self, amount: float) -> float: ...
    def get_balance(self) -> float: ...

# Transaction logs persisted to disk with exception handling
# for invalid amounts and overdraft attempts.`
    },
    houseprice: {
      eyebrow: "Python · Pandas · Scikit-learn · REST API",
      title: "House Price Predictor",
      summary:
        "A machine learning pipeline that cleans real estate data with Pandas, trains a Scikit-learn linear regression model, and serves predictions via a REST API.",
      bullets: [
        "Prepared and cleaned tabular real estate data using Pandas prior to feature selection and training.",
        "Trained a Linear Regression model in Scikit-learn to estimate property prices from input features.",
        "Exposed inference through a REST API endpoint so clients can submit property inputs and receive predicted values as JSON."
      ],
      code: `POST /predict
Request:  { "area_sqft": 1450, "bedrooms": 3, "bathrooms": 2 }
Response: 200 OK -> { "predicted_price": "<model_output>" }`
    }
  };

  const modalBackdrop = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalEyebrow = document.getElementById("modal-eyebrow");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalDetails = document.getElementById("modal-details");
  const modalCode = document.getElementById("modal-code");
  let lastTrigger = null;

  function openProjectModal(projectKey, trigger) {
    const data = PROJECT_DETAILS[projectKey];
    if (!data || !modalBackdrop) return;

    lastTrigger = trigger || null;
    modalEyebrow.textContent = data.eyebrow;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;

    modalDetails.innerHTML = "";
    data.bullets.forEach((point) => {
      const li = document.createElement("li");
      li.textContent = point;
      modalDetails.appendChild(li);
    });

    modalCode.textContent = data.code;
    modalBackdrop.hidden = false;
    modalBackdrop.setAttribute("aria-hidden", "false");
    modalCloseBtn?.focus();
  }

  function closeProjectModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    modalBackdrop.setAttribute("aria-hidden", "true");
    if (lastTrigger instanceof HTMLElement) {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll(".project-inspect-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-project");
      if (key) openProjectModal(key, btn);
    });
  });

  modalCloseBtn?.addEventListener("click", closeProjectModal);

  modalBackdrop?.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closeProjectModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeProjectModal();
      closeMenu();
    }
  });

  // --------------------------------------------------------------------------
  // Contact form -> mailto draft
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById("contact-form");
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("sender-name")?.value.trim() || "";
    const subject = document.getElementById("sender-subject")?.value.trim() || "Portfolio Inquiry";
    const message = document.getElementById("sender-message")?.value.trim() || "";

    const body = `Hi Subhojit,\n\n${message}\n\nBest regards,\n${name}`;
    const mailtoUrl = `mailto:subhojit1679@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    showToast("Opening your email client...");
    window.location.href = mailtoUrl;
  });

  // --------------------------------------------------------------------------
  // Scroll reveal & active nav highlight
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window && sections.length && navAnchors.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navAnchors.forEach((anchor) => {
            anchor.classList.toggle("is-active", anchor.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Footer year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // --------------------------------------------------------------------------
  // Background glow spotlight (mouse move + mobile touch) & coding trail
  // --------------------------------------------------------------------------
  const bgGlowEl = document.getElementById("bg-glow");
  const fxCanvas = document.getElementById("cursor-fx-canvas");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (bgGlowEl && !prefersReducedMotion.matches) {
    let glowTargetX = window.innerWidth * 0.5;
    let glowTargetY = window.innerHeight * 0.28;
    let glowCurrentX = glowTargetX;
    let glowCurrentY = glowTargetY;
    let glowTargetAlpha = 0.55;
    let glowCurrentAlpha = 0.55;
    let glowRafId = null;

    function tickGlow() {
      glowCurrentX += (glowTargetX - glowCurrentX) * 0.14;
      glowCurrentY += (glowTargetY - glowCurrentY) * 0.14;
      glowCurrentAlpha += (glowTargetAlpha - glowCurrentAlpha) * 0.08;

      bgGlowEl.style.setProperty("--glow-x", `${glowCurrentX.toFixed(1)}px`);
      bgGlowEl.style.setProperty("--glow-y", `${glowCurrentY.toFixed(1)}px`);
      bgGlowEl.style.setProperty("--glow-alpha", glowCurrentAlpha.toFixed(3));

      const settled =
        Math.abs(glowTargetX - glowCurrentX) < 0.35 &&
        Math.abs(glowTargetY - glowCurrentY) < 0.35 &&
        Math.abs(glowTargetAlpha - glowCurrentAlpha) < 0.005;

      if (!settled) {
        glowRafId = window.requestAnimationFrame(tickGlow);
      } else {
        glowRafId = null;
      }
    }

    function moveGlow(x, y, alpha = 1) {
      glowTargetX = x;
      glowTargetY = y;
      glowTargetAlpha = alpha;
      if (glowRafId === null) {
        glowRafId = window.requestAnimationFrame(tickGlow);
      }
    }

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      moveGlow(e.clientX, e.clientY, 1);
    });

    document.addEventListener("mouseleave", () => {
      moveGlow(glowTargetX, glowTargetY, 0.45);
    });

    window.addEventListener(
      "touchstart",
      (e) => {
        const t = e.touches[0];
        if (!t) return;
        moveGlow(t.clientX, t.clientY, 1);
      },
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      (e) => {
        const t = e.touches[0];
        if (!t) return;
        moveGlow(t.clientX, t.clientY, 1);
      },
      { passive: true }
    );

    window.addEventListener(
      "touchend",
      () => {
        moveGlow(glowTargetX, glowTargetY, 0.5);
      },
      { passive: true }
    );

    window.addEventListener(
      "touchcancel",
      () => {
        moveGlow(glowTargetX, glowTargetY, 0.5);
      },
      { passive: true }
    );
  }

  if (fxCanvas && !prefersReducedMotion.matches) {
    const ctx = fxCanvas.getContext("2d");
    const CODE_TOKENS = [
      "0", "1", "01", "10", "200", "404", "0x1A", "0xFF",
      "0101", "1010", "42", "8000", "{ }", "[ ]", "=>", "def"
    ];

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isPointerDown = false;
    let animFrameId = null;
    let lastSpawnTime = 0;

    const trailPoints = [];
    const codeParticles = [];

    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      fxCanvas.width = Math.floor(width * dpr);
      fxCanvas.height = Math.floor(height * dpr);
      fxCanvas.style.width = `${width}px`;
      fxCanvas.style.height = `${height}px`;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    function getPalette() {
      const isLight = root.getAttribute("data-theme") === "light";
      return isLight
        ? ["#6d28d9", "#0284c7", "#db2777", "#4f46e5"]
        : ["#a78bfa", "#38bdf8", "#f472b6", "#818cf8"];
    }

    function spawnCodeParticle(x, y, burst) {
      const palette = getPalette();
      const count = burst ? 2 : 1;
      for (let i = 0; i < count; i++) {
        if (codeParticles.length > 90) {
          codeParticles.shift();
        }
        codeParticles.push({
          x: x + (Math.random() - 0.5) * (burst ? 18 : 10),
          y: y + (Math.random() - 0.5) * (burst ? 18 : 10),
          vx: (Math.random() - 0.5) * (burst ? 1.4 : 0.7),
          vy: -0.5 - Math.random() * 1.1,
          text: CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)],
          color: palette[Math.floor(Math.random() * palette.length)],
          size: burst ? 12 + Math.random() * 3 : 11 + Math.random() * 2,
          alpha: burst ? 0.92 : 0.72,
          decay: burst ? 0.022 : 0.026
        });
      }
    }

    function startLoop() {
      if (animFrameId !== null) return;
      animFrameId = window.requestAnimationFrame(renderFx);
    }

    function renderFx() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Update & draw dragging line trail
      for (let i = trailPoints.length - 1; i >= 0; i--) {
        trailPoints[i].life -= 0.045;
        if (trailPoints[i].life <= 0) {
          trailPoints.splice(i, 1);
        }
      }

      if (trailPoints.length > 1) {
        const palette = getPalette();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < trailPoints.length; i++) {
          const p0 = trailPoints[i - 1];
          const p1 = trailPoints[i];
          if (p1.breakLine) continue;
          const alpha = Math.min(p0.life, p1.life) * (p1.dragging ? 0.78 : 0.42);
          ctx.strokeStyle = i % 2 === 0 ? palette[0] : palette[1];
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.lineWidth = (p1.dragging ? 2.8 : 1.6) * p1.life;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      // Update & draw floating coding numbers
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = codeParticles.length - 1; i >= 0; i--) {
        const pt = codeParticles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha -= pt.decay;

        if (pt.alpha <= 0) {
          codeParticles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.font = `600 ${pt.size.toFixed(1)}px "JetBrains Mono", monospace`;
        ctx.fillText(pt.text, pt.x, pt.y);
      }

      ctx.globalAlpha = 1;

      if (trailPoints.length > 0 || codeParticles.length > 0) {
        animFrameId = window.requestAnimationFrame(renderFx);
      } else {
        animFrameId = null;
      }
    }

    function pushTrailPoint(x, y, dragging, forceBreak = false) {
      const prev = trailPoints[trailPoints.length - 1];
      const tooFar = prev ? Math.hypot(x - prev.x, y - prev.y) > 150 : false;
      trailPoints.push({ x, y, life: 1, dragging, breakLine: forceBreak || tooFar });
      if (trailPoints.length > 28) {
        trailPoints.shift();
      }
    }

    function triggerBurst(x, y, dragging, forceBreak = false) {
      pushTrailPoint(x, y, dragging, forceBreak);
      const now = performance.now();
      const interval = dragging ? 20 : 48;
      if (forceBreak || now - lastSpawnTime >= interval) {
        lastSpawnTime = now;
        spawnCodeParticle(x, y, dragging);
      }
      startLoop();
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Desktop mouse & stylus support
    window.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      isPointerDown = true;
      triggerBurst(e.clientX, e.clientY, true, true);
    });

    window.addEventListener("pointerup", (e) => {
      if (e.pointerType === "touch") return;
      isPointerDown = false;
    });

    window.addEventListener("pointercancel", (e) => {
      if (e.pointerType === "touch") return;
      isPointerDown = false;
    });

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const dragging = isPointerDown || e.buttons === 1;
      triggerBurst(e.clientX, e.clientY, dragging, false);
    });

    // Mobile touch drag support (passive so scrolling stays silky-smooth)
    window.addEventListener(
      "touchstart",
      (e) => {
        const touch = e.touches[0];
        if (!touch) return;
        triggerBurst(touch.clientX, touch.clientY, true, true);
      },
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      (e) => {
        const touch = e.touches[0];
        if (!touch) return;
        triggerBurst(touch.clientX, touch.clientY, true, false);
      },
      { passive: true }
    );
  }
})();
