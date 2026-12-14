"use strict";

(() => {
  const config = EVENT_CONFIG;
  const $ = (selector) => document.querySelector(selector);
  const gate = $("#envelope-gate");
  const main = $("#invitacion");
  const audio = $("#background-audio");
  const audioButton = $("#audio-toggle");

  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  const hasTimeZone = /T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/;
  const eventDate = new Date(config.dateTime);
  const validDate =
    hasTimeZone.test(config.dateTime) && Number.isFinite(eventDate.getTime());
  let opened = false;
  let opening = false;
  let openingRun = 0;
  let countdownInterval;
  let revealObserver;

  // Textos y datos siempre se insertan como texto, nunca como HTML procedente de la URL.
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function resourceUrl(value) {
    if (!value || typeof value !== "string") return "";
    try {
      const url = new URL(value, document.baseURI);
      // file: permite abrir index.html directamente. Nunca se ejecutan URLs javascript:.
      return ["https:", "http:", "file:"].includes(url.protocol)
        ? url.href
        : "";
    } catch {
      return "";
    }
  }

  function httpsUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function formatDate(options) {
    if (!validDate) return config.copy.invalidDate;
    return new Intl.DateTimeFormat(config.locale, {
      timeZone: config.timeZone,
      ...options,
    }).format(eventDate);
  }

  function populateContent() {
    for (const [name, value] of Object.entries(config.theme)) {
      if (/^#[\da-f]{6}$/i.test(value))
        document.documentElement.style.setProperty(`--${name}`, value);
    }
    document.querySelector('meta[name="theme-color"]').content =
      config.theme.rose;
    document.querySelectorAll("[data-copy]").forEach((node) => {
      node.textContent = config.copy[node.dataset.copy] || "";
    });
    const eventName = config.celebrantName || config.title;
    document.querySelectorAll("[data-event-name]").forEach((node) => {
      node.textContent = eventName;
    });
    $("#event-title").textContent = config.title;
    if (config.celebrantName) {
      $("#celebrant-name").textContent = config.celebrantName;
      $("#celebrant-name").hidden = false;
    }
    document.title = `${config.celebrantName ? `${config.celebrantName} · ` : ""}${config.title}`;
    document.querySelector('meta[name="description"]').content =
      config.copy.documentDescription;
    $("#preview-banner").hidden = !config.IS_DEMO_MODE;
    const dateText = formatDate({
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const timeText = formatDate({
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    $("#hero-date").textContent = dateText;
    if (validDate) $("#hero-date").dateTime = config.dateTime;
    $("#hero-time").textContent = validDate ? timeText : "";
    $("#detail-date").textContent = formatDate({
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    $("#detail-time").textContent = validDate ? timeText : "";
    const shortDate = validDate
      ? new Intl.DateTimeFormat(config.locale, {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          timeZone: config.timeZone,
        })
          .format(eventDate)
          .replaceAll("/", " . ")
      : config.copy.invalidDate;
    document.querySelectorAll("[data-short-date]").forEach((node) => {
      node.textContent = shortDate;
    });
    document.querySelectorAll("[data-count-label]").forEach((node) => {
      node.textContent =
        config.copy.countdownLabels[Number(node.dataset.countLabel)];
    });
    $("#location-name").textContent = config.location.name;
    $("#location-address").textContent = config.location.address;

    $("#location-celebration-name").textContent =
      config.locationCelebration.name;
    $("#location-celebration-address").textContent =
      config.locationCelebration.address;
    populateMaps();
    populateItinerary();
    populateImages();
  }

  function populateMaps() {
    const mapsUrl = [
      [
        config.locationCelebration?.mapsUrl,
        "#map-links-celebration",
        config.copy.mapsCelebration,
      ],
      [config.location?.mapsUrl, "#map-links", config.copy.maps],
    ];

    for (const [rawUrl, selector, label] of mapsUrl) {
      const container = $(selector);
      const url = httpsUrl(rawUrl);

      if (!container) continue;

      container.replaceChildren();

      if (url) {
        const link = element(
          "a",
          label || config.copy.maps || "ver mapa",
          "map-link",
        );
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        container.append(link);
        container.hidden = false;
      } else {
        container.hidden = true;
      }
    }
  }

  function populateItinerary() {
    for (const moment of config.itinerary) {
      const item = element("li");
      const time = element("time", moment.time);
      if (/^\d{2}:\d{2}$/.test(moment.time)) time.dateTime = moment.time;
      item.append(
        time,
        element("h3", moment.title),
        element("p", moment.description),
      );
      $("#itinerary").append(item);
    }
    $("#itinerary-section").hidden = config.itinerary.length === 0;
  }

  function populateImages() {
    const portraitUrl = resourceUrl(config.resources.heroImage);
    if (portraitUrl) {
      const portrait = $("#hero-image");
      portrait.alt = config.resources.heroImageAlt;
      portrait.addEventListener("load", () => {
        portrait.hidden = false;
      });
      portrait.addEventListener("error", () => {
        portrait.hidden = true;
      });
      portrait.src = portraitUrl;
    }
    for (const item of config.resources.gallery) {
      const src = resourceUrl(item.src);
      if (!src) continue;
      const figure = element("figure");
      const image = element("img");
      image.alt = item.alt || "";
      image.loading = "lazy";
      image.decoding = "async";
      image.width = 600;
      image.height = 750;
      image.addEventListener("error", () => {
        figure.remove();
        $("#gallery-section").hidden = $("#gallery").childElementCount === 0;
      });
      image.src = src;
      figure.append(image);
      $("#gallery").append(figure);
    }
    $("#gallery-section").hidden = $("#gallery").childElementCount === 0;
  }

  // El contador usa el instante absoluto del ISO; no depende de la zona del visitante.
  function updateCountdown() {
    const secondsLeft = validDate
      ? Math.max(0, Math.floor((eventDate.getTime() - Date.now()) / 1000))
      : 0;
    const values = {
      days: Math.floor(secondsLeft / 86400),
      hours: Math.floor(secondsLeft / 3600) % 24,
      minutes: Math.floor(secondsLeft / 60) % 60,
      seconds: secondsLeft % 60,
    };
    for (const [key, value] of Object.entries(values))
      $(`[data-count="${key}"]`).textContent = String(value).padStart(2, "0");
    const status = $("#countdown-status");
    let message = "";
    if (!validDate) message = config.copy.invalidDate;
    else {
      const now = new Date();
      const dayFormatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: config.timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      const sameDay =
        dayFormatter.format(now) === dayFormatter.format(eventDate);
      if (sameDay)
        message =
          eventDate.getTime() > now.getTime()
            ? config.copy.today
            : config.copy.started;
      else if (now.getTime() >= eventDate.getTime())
        message = config.copy.finished;
    }
    if (status.textContent !== message) status.textContent = message;
    status.hidden = !message;
    $("#countdown").hidden = !validDate || Date.now() >= eventDate.getTime();
  }

  function resumeCountdown() {
    clearInterval(countdownInterval);
    updateCountdown();
    if (!document.hidden && validDate)
      countdownInterval = setInterval(updateCountdown, 1000);
  }

  const audioUrl = resourceUrl(config.resources.audio);
  if (audioUrl) audio.src = audioUrl;

  function updateAudioButton() {
    const playing = !audio.paused && !audio.ended;
    const label = playing ? config.copy.pauseAudio : config.copy.playAudio;
    audioButton.setAttribute("aria-label", label);
    audioButton.title = label;
    audioButton.setAttribute("aria-pressed", String(playing));
    $("#audio-icon").setAttribute(
      "href",
      playing ? "#pause-icon" : "#music-icon",
    );
  }

  async function playAudio(announceFailure = false) {
    if (!audioUrl) return;
    // play() se invoca sincrónicamente desde el gesto del invitado, antes del primer await.
    try {
      await audio.play();
      $("#audio-feedback").textContent = "";
    } catch {
      if (announceFailure)
        $("#audio-feedback").textContent = config.copy.audioUnavailable;
    } finally {
      updateAudioButton();
    }
  }

  ["play", "pause", "ended", "error"].forEach((event) =>
    audio.addEventListener(event, updateAudioButton),
  );

  // transitionend es el camino normal; el temporizador evita un bloqueo si el navegador
  // cancela la transición, oculta la pestaña o cambia prefers-reduced-motion a mitad.
  function waitForTransition(node, property, duration) {
    if (motionPreference.matches) return Promise.resolve();
    return new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timeout);
        node.removeEventListener("transitionend", onTransition);
        node.removeEventListener("transitioncancel", onTransition);
        resolve();
      };
      const onTransition = (event) => {
        if (event.target === node && event.propertyName === property) finish();
      };
      const timeout = setTimeout(finish, duration + 200);
      node.addEventListener("transitionend", onTransition);
      node.addEventListener("transitioncancel", onTransition);
    });
  }

  function revealPage() {
    openingRun += 1;
    opening = false;
    opened = true;
    gate.hidden = true;
    gate.dataset.state = "opened";
    document.body.classList.remove("is-locked");
    main.inert = false;
    main.removeAttribute("aria-hidden");
    audioButton.hidden = !audioUrl;
    $("#event-title").focus({ preventScroll: true });
    setupReveals();
  }

  async function openEnvelope() {
    if (opening || opened) return;

    opening = true;
    const currentRun = ++openingRun;

    void playAudio();

    // $("#skip-envelope").focus({ preventScroll: true });
    $("#open-envelope").disabled = true;

    try {
      const pressed = waitForTransition($(".wax-seal"), "transform", 150);

      gate.classList.add("is-pressing");

      await pressed;

      if (currentRun !== openingRun) return;

      gate.dataset.state = "opening";
      const flapFinished = waitForTransition(
        $("#envelope-flap"),
        "transform",
        600,
      );

      gate.classList.add("is-opening");
      await flapFinished;

      if (currentRun !== openingRun) return;

      gate.classList.add("flap-behind");
      gate.dataset.state = "extracting";
      const cardFinished = waitForTransition(
        $("#inner-card"),
        "transform",
        500,
      );

      gate.classList.add("is-extracting");
      await cardFinished;

      if (currentRun !== openingRun) return;

      const fadeFinished = waitForTransition(gate, "opacity", 300);

      gate.classList.add("is-leaving");

      await fadeFinished;
    } finally {
      if (currentRun === openingRun) revealPage();
    }
  }

  function showEnvelope() {
    openingRun += 1;
    opened = false;
    opening = false;

    audio.pause();
    audioButton.hidden = true;

    gate.classList.remove(
      "is-pressing",
      "is-opening",
      "flap-behind",
      "is-extracting",
      "is-leaving",
    );

    gate.dataset.state = "closed";
    gate.hidden = false;

    $("#open-envelope").disabled = false;

    document.body.classList.add("is-locked");

    main.inert = true;
    main.setAttribute("aria-hidden", "true");

    window.scrollTo({ top: 0, behavior: "instant" });

    $("#open-envelope").focus({ preventScroll: true });
  }

  function setupReveals() {
    if (
      revealObserver ||
      motionPreference.matches ||
      !("IntersectionObserver" in window)
    )
      return;
    try {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.remove("is-pending");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px 40px 0px" },
      );
      document.querySelectorAll(".reveal").forEach((node) => {
        if (node.hidden) return;
        if (node.getBoundingClientRect().top > window.innerHeight)
          node.classList.add("is-pending");
        revealObserver.observe(node);
      });
    } catch {
      document
        .querySelectorAll(".is-pending")
        .forEach((node) => node.classList.remove("is-pending"));
    }
  }

  populateContent();
  updateAudioButton();
  resumeCountdown();
  $("#open-envelope").addEventListener("click", openEnvelope);
  // $("#skip-envelope").addEventListener("click", revealPage);
  $("#replay-button").addEventListener("click", showEnvelope);

  // $(".skip-link").addEventListener("click", (event) => {
  //   event.preventDefault();
  //   revealPage();
  // });

  audioButton.addEventListener("click", () => {
    if (audio.paused) void playAudio(true);
    else audio.pause();
  });

  gate.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      revealPage();
      return;
    }

    if (event.key !== "Tab") return;

    const buttons = [...gate.querySelectorAll("button:not(:disabled)")];
    const first = buttons[0];
    const last = buttons[buttons.length - 1];

    if (
      event.shiftKey &&
      (document.activeElement === first ||
        !buttons.includes(document.activeElement))
    ) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      (document.activeElement === last ||
        !buttons.includes(document.activeElement))
    ) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearInterval(countdownInterval);
      audio.pause();
    } else resumeCountdown();
  });

  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) {
      revealObserver?.disconnect();
      document
        .querySelectorAll(".is-pending")
        .forEach((node) => node.classList.remove("is-pending"));
      if (opening) revealPage();
    }
  });

  // Se bloquea el scroll solo después de inicializar todos los datos y controles.
  showEnvelope();
})();
