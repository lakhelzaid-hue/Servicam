/* SERVICAM — shared behaviors (GSAP 3 + ScrollTrigger) */
gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: "power3.out", duration: 0.8 });

/* Header state */
const header = document.querySelector("header.site-header");
if (header) {
  ScrollTrigger.create({
    start: 80,
    onEnter: () => header.classList.add("scrolled"),
    onLeaveBack: () => header.classList.remove("scrolled")
  });
}

/* Mobile menu */
const burger = document.querySelector(".nav-burger");
if (burger && header) {
  burger.addEventListener("click", () => {
    const open = header.classList.toggle("nav-open");
    burger.setAttribute("aria-expanded", open);
  });
  header.querySelectorAll(".nav-links a").forEach(a => {
    a.addEventListener("click", () => {
      header.classList.remove("nav-open");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}

const mm = gsap.matchMedia();

mm.add({
  desktop: "(min-width: 769px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 768px) and (prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)"
}, (ctx) => {
  const { desktop, reduce } = ctx.conditions;

  /* Reduced motion: everything visible, counters final, static hero. */
  if (reduce) {
    document.querySelectorAll("[data-count]").forEach(el => { el.textContent = el.dataset.count; });
    const j = document.querySelector(".journey");
    if (j) j.classList.add("static");
    return;
  }

  gsap.set(".reveal", { opacity: 0, y: 32 });

  /* Watchdog: if rAF never advances (embedded panes), show everything. */
  setTimeout(() => {
    if (gsap.ticker.time < 0.5) {
      gsap.globalTimeline.getChildren().forEach(t => t.progress(1));
      gsap.set(".reveal", { clearProps: "opacity,transform" });
      document.querySelectorAll("[data-count]").forEach(el => { el.textContent = el.dataset.count; });
    }
  }, 1500);

  /* Entrance for above-the-fold marked elements */
  gsap.timeline().to("[data-hero]", { opacity: 1, y: 0, stagger: 0.09, duration: 0.9, delay: 0.15 });

  /* Scroll reveals */
  gsap.utils.toArray(".reveal:not([data-hero])").forEach(el => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 0.9,
      scrollTrigger: { trigger: el, start: "top 82%", once: true }
    });
  });

  /* Count-ups */
  document.querySelectorAll("[data-count]").forEach(el => {
    const end = +el.dataset.count;
    const obj = { v: +el.textContent };
    gsap.to(obj, {
      v: end, duration: 1.2, ease: "power2.out", snap: { v: 1 },
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
      onUpdate: () => { el.textContent = Math.round(obj.v); }
    });
  });

  /* Parallax inside rounded masks */
  gsap.utils.toArray("[data-parallax]").forEach(img => {
    gsap.fromTo(img, { yPercent: -7 }, {
      yPercent: 7, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 }
    });
  });

  /* ---------- Journey hero (homepage, desktop only) ---------- */
  const journey = document.querySelector(".journey");
  if (journey && desktop) {
    journey.classList.remove("static");
    const caps = gsap.utils.toArray(".j-caption .cap");
    const bars = gsap.utils.toArray(".j-progress i");

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: journey,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.8
      },
      defaults: { ease: "none" }
    });

    /* Minibus faces RIGHT: it enters from the left edge
       and the world drifts left beneath it. */
    gsap.set(caps[0], { opacity: 0 });
    gsap.set(".j-truck", { xPercent: -300 });

    tl.to(".j-skyline", { xPercent: -18 }, 0)
      .to(".j-mid",     { xPercent: -34 }, 0)
      .to(".j-dashes",  { xPercent: -60 }, 0)
      .to(".j-sun",     { yPercent: 26, opacity: 0.7 }, 0)
      /* Act 1: empty road, headline owns the frame; minibus drives in as copy fades */
      .to(".j-copy", { opacity: 0, y: -50, duration: 0.18 }, 0.10)
      .to(".j-truck", { xPercent: -50, duration: 0.30, ease: "power1.out" }, 0.06)
      /* Act 2: three métier captions while the minibus holds and drifts */
      .to(caps[0], { opacity: 1, duration: 0.05 }, 0.36)
      .to(caps[0], { opacity: 0, duration: 0.05 }, 0.54)
      .to(".j-truck", { xPercent: -42, duration: 0.3 }, 0.40)
      .to(caps[1], { opacity: 1, duration: 0.05 }, 0.60)
      .to(caps[1], { opacity: 0, duration: 0.05 }, 0.76)
      .to(caps[2], { opacity: 1, duration: 0.05 }, 0.82)
      .to(caps[2], { opacity: 0, duration: 0.05 }, 0.96)
      /* Act 3: minibus exits right */
      .to(".j-truck", { xPercent: 240, duration: 0.18, ease: "power1.in" }, 0.84);

    /* Progress bars fill per phase */
    bars.forEach((bar, i) => {
      const seg = 1 / bars.length;
      ScrollTrigger.create({
        trigger: journey,
        start: () => `top+=${journey.offsetHeight * seg * i} top`,
        end: () => `top+=${journey.offsetHeight * seg * (i + 1)} top`,
        scrub: true,
        onUpdate: self => {
          bar.style.background = `linear-gradient(90deg, #FFD435 ${self.progress * 100}%, rgba(255,247,184,.25) 0)`;
        }
      });
    });

    /* Truck bob (idle life, not scrubbed) */
    gsap.to(".j-truck img", { y: -4, duration: 0.7, yoyo: true, repeat: -1, ease: "sine.inOut" });
  } else if (journey) {
    /* Mobile: static hero */
    journey.classList.add("static");
    return () => journey.classList.remove("static");
  }
});

/* ---------- Contact form (progressive validation, no backend) ---------- */
const form = document.getElementById("quote-form");
if (form) {
  const validators = {
    nom: v => v.trim().length >= 2 || "Merci d'indiquer votre nom.",
    societe: v => v.trim().length >= 2 || "Merci d'indiquer votre société.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Cette adresse e-mail semble incomplète.",
    telephone: v => v.replace(/\D/g, "").length >= 9 || "Merci d'indiquer un numéro joignable.",
    besoin: v => v !== "" || "Choisissez le métier concerné.",
    message: v => v.trim().length >= 10 || "Décrivez votre besoin en quelques mots."
  };
  const check = (input) => {
    const rule = validators[input.name];
    if (!rule) return true;
    const res = rule(input.value);
    const field = input.closest(".field");
    if (res === true) { field.classList.remove("error"); return true; }
    field.querySelector(".error-msg").textContent = res;
    field.classList.add("error");
    return false;
  };
  form.querySelectorAll("input,select,textarea").forEach(input => {
    input.addEventListener("blur", () => check(input));
    input.addEventListener("input", () => { if (input.closest(".field").classList.contains("error")) check(input); });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const inputs = [...form.querySelectorAll("input,select,textarea")];
    const bad = inputs.filter(i => !check(i));
    if (bad.length) { bad[0].focus(); return; }
    form.querySelector("button[type=submit]").disabled = true;
    form.querySelector(".form-success").classList.add("visible");
    form.querySelector(".form-success").setAttribute("role", "status");
  });
}
