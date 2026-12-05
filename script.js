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
  // Christmas snowfall, interactive reindeer & coding trail
  // --------------------------------------------------------------------------
  const snowCanvas = document.getElementById("snow-canvas");
  const reindeerEl = document.getElementById("reindeer-companion");
  const reindeerBubble = document.getElementById("reindeer-bubble");
  const holidayToggle = document.getElementById("holiday-toggle");
  const fxCanvas = document.getElementById("cursor-fx-canvas");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let holidayEnabled = localStorage.getItem("portfolio-holiday") !== "off";
  if (!holidayEnabled) {
    root.classList.add("is-holiday-disabled");
    holidayToggle?.classList.remove("is-holiday-on");
    holidayToggle?.setAttribute("aria-pressed", "false");
  }

  // --------------------------------------------------------------------------
  // Falling Snowflakes across the whole UI
  // --------------------------------------------------------------------------
  let snowStart = () => {};
  let snowStop = () => {};

  if (snowCanvas && !prefersReducedMotion.matches) {
    const sCtx = snowCanvas.getContext("2d");
    let sDpr = Math.min(window.devicePixelRatio || 1, 2);
    let sW = window.innerWidth;
    let sH = window.innerHeight;
    let snowRafId = null;
    let snowTime = 0;
    let windBias = 0;
    const flakes = [];

    function createFlake(randomY = false) {
      const layer = Math.random();
      const radius = 1.1 + layer * 2.8;
      return {
        x: Math.random() * sW,
        y: randomY ? Math.random() * sH : -12 - Math.random() * 40,
        r: radius,
        speedY: 0.45 + layer * 1.15,
        swayAmp: 0.35 + layer * 0.65,
        swayFreq: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + layer * 0.56,
        crystal: layer > 0.84
      };
    }

    function resizeSnow() {
      sDpr = Math.min(window.devicePixelRatio || 1, 2);
      sW = window.innerWidth;
      sH = window.innerHeight;
      snowCanvas.width = Math.floor(sW * sDpr);
      snowCanvas.height = Math.floor(sH * sDpr);
      snowCanvas.style.width = `${sW}px`;
      snowCanvas.style.height = `${sH}px`;
      if (sCtx) sCtx.setTransform(sDpr, 0, 0, sDpr, 0, 0);

      const targetCount = Math.min(110, Math.max(42, Math.floor((sW * sH) / 14500)));
      while (flakes.length < targetCount) flakes.push(createFlake(true));
      while (flakes.length > targetCount) flakes.pop();
    }

    function drawCrystal(x, y, r, alpha, angle) {
      sCtx.save();
      sCtx.translate(x, y);
      sCtx.rotate(angle);
      sCtx.strokeStyle = `rgba(224, 242, 254, ${alpha})`;
      sCtx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        sCtx.rotate(Math.PI / 3);
        sCtx.beginPath();
        sCtx.moveTo(-r * 1.45, 0);
        sCtx.lineTo(r * 1.45, 0);
        sCtx.stroke();
      }
      sCtx.restore();
    }

    function renderSnow() {
      if (!sCtx || !holidayEnabled) {
        snowRafId = null;
        return;
      }
      snowTime += 1;
      windBias *= 0.96;
      sCtx.clearRect(0, 0, sW, sH);

      const isLight = root.getAttribute("data-theme") === "light";
      const baseRgb = isLight ? "56, 189, 248" : "241, 245, 249";

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(snowTime * f.swayFreq + f.phase) * f.swayAmp + windBias * (f.r * 0.25);

        if (f.y > sH + 14) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > sW + 14) f.x = -10;
        if (f.x < -14) f.x = sW + 10;

        if (f.crystal) {
          drawCrystal(f.x, f.y, f.r, f.alpha * (isLight ? 0.65 : 0.9), snowTime * 0.01 + f.phase);
        } else {
          sCtx.fillStyle = `rgba(${baseRgb}, ${f.alpha * (isLight ? 0.6 : 0.92)})`;
          sCtx.beginPath();
          sCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          sCtx.fill();
        }
      }

      snowRafId = window.requestAnimationFrame(renderSnow);
    }

    snowStart = () => {
      if (!holidayEnabled || snowRafId !== null) return;
      resizeSnow();
      snowRafId = window.requestAnimationFrame(renderSnow);
    };

    snowStop = () => {
      if (snowRafId !== null) {
        window.cancelAnimationFrame(snowRafId);
        snowRafId = null;
      }
      sCtx?.clearRect(0, 0, sW, sH);
    };

    window.addEventListener("resize", resizeSnow);
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "touch") {
        windBias = Math.max(-2.2, Math.min(2.2, (e.movementX || 0) * 0.04));
      }
    });

    if (holidayEnabled) snowStart();
  }

  // --------------------------------------------------------------------------
  // Interactive Christmas Reindeer Companion (Follow, Run, Stop/Vibe, Jump, Spin, Drag)
  // --------------------------------------------------------------------------
  let reindeerStart = () => {};
  let reindeerStop = () => {};

  if (reindeerEl && !prefersReducedMotion.matches) {
    let rx = Math.min(window.innerWidth - 110, Math.max(40, window.innerWidth * 0.72));
    let ry = Math.min(window.innerHeight - 100, Math.max(90, window.innerHeight * 0.24));
    let targetX = rx;
    let targetY = ry;
    let vx = 0;
    let vy = 0;
    let facingLeft = false;

    let jumpY = 0;
    let jumpVel = 0;
    let isSpinning = false;
    let spinTimer = null;
    let bubbleTimer = null;

    let isGrabbed = false;
    let grabOffsetX = 0;
    let grabOffsetY = 0;
    let grabStartX = 0;
    let grabStartY = 0;
    let grabMoved = false;
    let isScreenDragging = false;
    let reindeerRafId = null;

    // Track circular/rapid mouse swirling to trigger playful spin
    let lastAngle = null;
    let cumulativeAngle = 0;
    let angleResetTimer = null;
    let lastMouseX = rx;
    let lastMouseY = ry;

    function showBubble(msg, duration = 1600) {
      if (!reindeerBubble) return;
      reindeerBubble.textContent = msg;
      reindeerBubble.classList.add("is-visible");
      window.clearTimeout(bubbleTimer);
      bubbleTimer = window.setTimeout(() => {
        reindeerBubble.classList.remove("is-visible");
      }, duration);
    }

    function triggerJump(power = -8.5, message = null) {
      if (jumpY > -2) {
        jumpVel = power;
        if (message) showBubble(message, 1200);
      }
    }

    function triggerSpin(message = "Spin! ❄") {
      if (isSpinning) return;
      isSpinning = true;
      reindeerEl.classList.add("state-spinning");
      showBubble(message, 1400);
      window.clearTimeout(spinTimer);
      spinTimer = window.setTimeout(() => {
        isSpinning = false;
        reindeerEl.classList.remove("state-spinning");
      }, 580);
    }

    function setTarget(clientX, clientY, isDragDash = false) {
      if (isGrabbed) return;
      const offsetX = clientX > window.innerWidth * 0.5 ? -56 : 24;
      const offsetY = -36;
      const clampedX = Math.max(12, Math.min(window.innerWidth - 88, clientX + offsetX));
      const clampedY = Math.max(54, Math.min(window.innerHeight - 82, clientY + offsetY));

      const jumpDeltaY = clientY - lastMouseY;
      const distJump = Math.hypot(clampedX - rx, clampedY - ry);

      // Jump when cursor leaps far or flicks sharply upward
      if ((jumpDeltaY < -42 || distJump > 260) && Math.random() > 0.35) {
        triggerJump(-7.8, isDragDash ? "Dash! ❄" : "Hop!");
      }

      // Detect swirling circular motion around reindeer to spin
      const dx = clientX - (rx + 39);
      const dy = clientY - (ry + 36);
      if (Math.hypot(dx, dy) > 25 && Math.hypot(dx, dy) < 220) {
        const angle = Math.atan2(dy, dx);
        if (lastAngle !== null) {
          let diff = angle - lastAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          cumulativeAngle += diff;
          if (Math.abs(cumulativeAngle) > Math.PI * 1.85) {
            cumulativeAngle = 0;
            triggerSpin("Wheee! ✨");
            triggerJump(-8.2);
          }
        }
        lastAngle = angle;
        window.clearTimeout(angleResetTimer);
        angleResetTimer = window.setTimeout(() => {
          cumulativeAngle = 0;
          lastAngle = null;
        }, 320);
      }

      lastMouseX = clientX;
      lastMouseY = clientY;
      targetX = clampedX;
      targetY = clampedY;
    }

    function updateReindeer() {
      if (!holidayEnabled) {
        reindeerRafId = null;
        return;
      }

      if (!isGrabbed) {
        const dx = targetX - rx;
        const dy = targetY - ry;
        const dist = Math.hypot(dx, dy);

        const ease = isScreenDragging ? 0.14 : 0.085;
        vx = dx * ease;
        vy = dy * ease;

        // Clamp max speed so movement stays smooth
        const speed = Math.hypot(vx, vy);
        const maxSpeed = isScreenDragging ? 18 : 13;
        if (speed > maxSpeed) {
          vx = (vx / speed) * maxSpeed;
          vy = (vy / speed) * maxSpeed;
        }

        if (dist > 1.5) {
          rx += vx;
          ry += vy;
        } else {
          vx = 0;
          vy = 0;
        }

        // Face movement direction
        if (Math.abs(dx) > 6) {
          facingLeft = dx < 0;
        }

        // Vertical jump physics
        if (jumpY < 0 || jumpVel < 0) {
          jumpY += jumpVel;
          jumpVel += 0.62;
          if (jumpY >= 0) {
            jumpY = 0;
            jumpVel = 0;
          }
        }

        const isJumping = jumpY < -2;
        const isRunning = !isJumping && dist > 14;
        const isVibing = !isJumping && !isRunning && !isSpinning;

        reindeerEl.classList.toggle("state-jumping", isJumping);
        reindeerEl.classList.toggle("state-running", isRunning);
        reindeerEl.classList.toggle("state-vibing", isVibing);
      } else {
        reindeerEl.classList.remove("state-jumping", "state-running", "state-vibing");
      }

      reindeerEl.classList.toggle("is-facing-left", facingLeft);
      reindeerEl.style.transform = `translate3d(${rx.toFixed(1)}px, ${(ry + jumpY).toFixed(1)}px, 0)`;

      reindeerRafId = window.requestAnimationFrame(updateReindeer);
    }

    reindeerStart = () => {
      if (!holidayEnabled || reindeerRafId !== null) return;
      reindeerRafId = window.requestAnimationFrame(updateReindeer);
      showBubble("Merry Christmas! ❄", 2200);
    };

    reindeerStop = () => {
      if (reindeerRafId !== null) {
        window.cancelAnimationFrame(reindeerRafId);
        reindeerRafId = null;
      }
    };

    // Direct grab/drag & click/tap on the reindeer itself
    reindeerEl.addEventListener("pointerdown", (e) => {
      if (!holidayEnabled) return;
      e.stopPropagation();
      isGrabbed = true;
      grabMoved = false;
      grabStartX = e.clientX;
      grabStartY = e.clientY;
      grabOffsetX = e.clientX - rx;
      grabOffsetY = e.clientY - ry;
      reindeerEl.classList.add("is-grabbed");
      reindeerEl.setPointerCapture?.(e.pointerId);
      showBubble("Caught me!", 1000);
    });

    reindeerEl.addEventListener("pointermove", (e) => {
      if (!isGrabbed) return;
      if (Math.hypot(e.clientX - grabStartX, e.clientY - grabStartY) > 6) {
        grabMoved = true;
      }
      const nextX = Math.max(4, Math.min(window.innerWidth - 82, e.clientX - grabOffsetX));
      const nextY = Math.max(20, Math.min(window.innerHeight - 76, e.clientY - grabOffsetY));
      if (Math.abs(nextX - rx) > 1.5) facingLeft = nextX < rx;
      rx = nextX;
      ry = nextY;
      targetX = rx;
      targetY = ry;
    });

    function releaseReindeer(e) {
      if (!isGrabbed) return;
      isGrabbed = false;
      reindeerEl.classList.remove("is-grabbed");
      if (reindeerEl.hasPointerCapture?.(e.pointerId)) {
        reindeerEl.releasePointerCapture(e.pointerId);
      }
      if (!grabMoved) {
        // Click or tap on reindeer -> Jump + Spin!
        triggerJump(-9.2);
        triggerSpin("Merry Christmas! 🎄");
      } else {
        triggerJump(-6.5, "Wheee! ❄");
      }
    }

    reindeerEl.addEventListener("pointerup", releaseReindeer);
    reindeerEl.addEventListener("pointercancel", releaseReindeer);

    reindeerEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerJump(-9);
        triggerSpin("Happy Holidays! ✨");
      }
    });

    // Global mouse & touch following
    window.addEventListener("pointerdown", (e) => {
      if (!holidayEnabled || e.pointerType === "touch") return;
      if (!reindeerEl.contains(e.target)) {
        isScreenDragging = true;
        setTarget(e.clientX, e.clientY, true);
      }
    });

    window.addEventListener("pointerup", (e) => {
      if (e.pointerType !== "touch") isScreenDragging = false;
    });

    window.addEventListener("pointermove", (e) => {
      if (!holidayEnabled || e.pointerType === "touch" || isGrabbed) return;
      setTarget(e.clientX, e.clientY, isScreenDragging || e.buttons === 1);
    });

    window.addEventListener(
      "touchstart",
      (e) => {
        if (!holidayEnabled || isGrabbed) return;
        const t = e.touches[0];
        if (!t || reindeerEl.contains(e.target)) return;
        isScreenDragging = true;
        setTarget(t.clientX, t.clientY, true);
        triggerJump(-7.2);
      },
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      (e) => {
        if (!holidayEnabled || isGrabbed) return;
        const t = e.touches[0];
        if (!t) return;
        setTarget(t.clientX, t.clientY, true);
      },
      { passive: true }
    );

    window.addEventListener(
      "touchend",
      () => {
        isScreenDragging = false;
      },
      { passive: true }
    );

    if (holidayEnabled) reindeerStart();
  }

  holidayToggle?.addEventListener("click", () => {
    holidayEnabled = !holidayEnabled;
    localStorage.setItem("portfolio-holiday", holidayEnabled ? "on" : "off");
    root.classList.toggle("is-holiday-disabled", !holidayEnabled);
    holidayToggle.classList.toggle("is-holiday-on", holidayEnabled);
    holidayToggle.setAttribute("aria-pressed", String(holidayEnabled));

    if (holidayEnabled) {
      snowStart();
      reindeerStart();
      showToast("Christmas snow & reindeer enabled ❄");
    } else {
      snowStop();
      reindeerStop();
      showToast("Holiday animations paused");
    }
  });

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
