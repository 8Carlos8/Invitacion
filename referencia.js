"use strict";

(() => {
  const C = EVENT_CONFIG;
  const R = C.reference;

  if (!R) return;

  const main = document.querySelector("#invitacion");
  const gate = document.querySelector("#envelope-gate");
  const hero = document.querySelector(".hero");
  const intro = document.querySelector(".introduction");
  const footer = document.querySelector(".closing");
  const audio = document.querySelector("#background-audio");
  const labels = R.labels;

  function node(tag, className, text) {
    const el = document.createElement(tag);

    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;

    return el;
  }

  function safeUrl(value) {
    if (!value) return "";

    try {
      const url = new URL(value, document.baseURI);

      return ["https:", "http:", "file:"].includes(url.protocol)
        ? url.href
        : "";
    } catch {
      return "";
    }
  }

  function loadFont(name, path) {
    const url = safeUrl(path);

    if (!url || !("FontFace" in window)) return;

    new FontFace(name, "url(" + JSON.stringify(url) + ")")
      .load()
      .then((font) => document.fonts.add(font))
      .catch(() => {});
  }

  function section(title) {
    const el = node("section", "section-pad reveal reference-section");

    el.append(node("h2", "", title));

    return el;
  }

  // Portada y Tipografia
  const portrait = document.querySelector("#hero-image");

  hero.prepend(portrait);
  portrait.fetchPriority = "high";

  function updatePortrait() {
    hero.classList.toggle(
      "has-photo",
      !portrait.hidden && portrait.complete && portrait.naturalWidth > 0,
    );
  }

  portrait.addEventListener("load", updatePortrait);
  portrait.addEventListener("error", updatePortrait);
  updatePortrait();

  function syncOpening() {
    main.classList.toggle("invitation-open", gate.hidden);
  }

  new MutationObserver(syncOpening).observe(gate, {
    attributes: true,
    attributeFilter: ["hidden"],
  });

  syncOpening();

  loadFont("XV Script", R.fonts.script);
  loadFont("XV Serif", R.fonts.serif);

  // Papas y Madrina
  const family = node("section", "section-pad reveal family-section");

  [
    [labels.parents, R.family.parents],
    [labels.godparents, R.family.godparents],
  ].forEach(([title, names]) => {
    const entries = names.filter(
      (name) => typeof name === "string" && name.trim(),
    );

    if (!entries.length) return;

    const group = node("div", "family-group");

    group.append(node("h2", "", title));

    entries.forEach((name) => {
      group.append(node("p", "script-name", name));
    });

    family.append(group);
  });

  if (family.childElementCount) {
    main.insertBefore(family, intro);
  }

  // Musica
  if (audio.getAttribute("src")) {
    const music = section(labels.music);

    music.classList.add("music-section");

    const svgNamespace = "http://www.w3.org/2000/svg";
    const decoration = document.createElementNS(svgNamespace, "svg");

    decoration.setAttribute("viewBox", "0 0 100 70");
    decoration.setAttribute("class", "butterfly");
    decoration.setAttribute("aria-hidden", "true");

    const butterflyTemplate = document.querySelector("#butterfly-icon");

    if (butterflyTemplate) {
      for (const part of butterflyTemplate.children) {
        decoration.append(part.cloneNode(true));
      }

      music.prepend(decoration);
    }

    if (R.songTitle) {
      music.append(node("p", "song-title", R.songTitle));
    }

    const play = node("button", "music-play");
    const status = node("p", "small-copy");

    play.type = "button";
    status.setAttribute("role", "status");

    function syncAudio() {
      const playing = !audio.paused && !audio.ended;

      play.textContent = playing ? C.copy.pauseAudio : C.copy.playAudio;

      play.setAttribute("aria-pressed", String(playing));
      music.classList.toggle("is-playing", playing);

      if (playing) status.textContent = "";
    }

    play.addEventListener("click", () => {
      document.querySelector("#audio-toggle").click();
    });

    ["play", "pause", "ended", "error"].forEach((event) => {
      audio.addEventListener(event, syncAudio);
    });

    audio.addEventListener("error", () => {
      status.textContent = C.copy.audioUnavailable;
    });

    music.append(play, status);
    main.insertBefore(music, intro);
    syncAudio();
  }

  // Calendario
  const eventDate = new Date(C.dateTime);

  if (Number.isFinite(eventDate.getTime())) {
    const parts = new Intl.DateTimeFormat("en", {
      timeZone: C.timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(eventDate);

    const value = (type) =>
      Number(parts.find((part) => part.type === type).value);

    const year = value("year");
    const month = value("month");
    const day = value("day");

    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();

    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    const monthTitle = new Intl.DateTimeFormat(C.locale, {
      timeZone: C.timeZone,
      month: "long",
      year: "numeric",
    }).format(eventDate);

    const calendar = section(monthTitle);
    const table = node("table", "month-table");

    calendar.classList.add("month-section");
    table.setAttribute("aria-label", labels.calendar);

    const head = table.createTHead().insertRow();

    labels.weekdays.forEach(([short, full]) => {
      const th = node("th", "", short);

      th.scope = "col";
      th.abbr = full;

      head.append(th);
    });

    const body = table.createTBody();
    const total = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    let row;

    for (let index = 0; index < total; index++) {
      if (index % 7 === 0) {
        row = body.insertRow();
      }

      const cell = row.insertCell();
      const number = index - firstWeekday + 1;

      if (number < 1 || number > daysInMonth) continue;

      const content = node("span", "", String(number));

      cell.append(content);

      if (number === day) {
        cell.className = "event-day";

        const fullDate = new Intl.DateTimeFormat(C.locale, {
          timeZone: C.timeZone,
          dateStyle: "full",
        }).format(eventDate);

        content.setAttribute("aria-label", fullDate + ". " + C.title);
      }
    }

    calendar.append(table);
    main.insertBefore(calendar, intro);
  }

  // Tarjeta con mensaje
  intro.classList.add("letter-section");
  intro.dataset.seal = C.copy.seal;

  // Galeria polaroid
  const gallery = document.querySelector("#gallery-section");

  main.insertBefore(gallery, document.querySelector("#detalles"));

  const figures = [...gallery.querySelectorAll("figure")];

  if (figures.length) {
    const dialog = node("dialog", "photo-dialog");
    const title = node("h2", "sr-only", labels.photoTitle);
    const close = node("button", "photo-close", labels.close);
    const preview = node("img");

    title.id = "photo-dialog-title";
    close.type = "button";

    dialog.setAttribute("aria-labelledby", title.id);
    dialog.append(title, close, preview);
    document.body.append(dialog);

    let origin;

    close.addEventListener("click", () => {
      dialog.close();
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("photo-modal-open");

      if (origin?.isConnected) {
        origin.focus({ preventScroll: true });
      }
    });

    figures.forEach((figure, index) => {
      const image = figure.querySelector("img");
      const button = node("button", "photo-button");

      button.type = "button";

      button.setAttribute(
        "aria-label",
        labels.enlarge + " " + (image.alt || String(index + 1)),
      );

      figure.style.setProperty("--tilt", index % 2 ? "4deg" : "-4deg");

      figure.style.transitionDelay = Math.min(index, 4) * 120 + "ms";

      figure.classList.add("reveal");

      button.append(image);
      figure.append(button);

      button.addEventListener("click", () => {
        if (!image.complete || !image.naturalWidth) return;

        if (typeof dialog.showModal !== "function") {
          window.open(image.currentSrc || image.src, "_blank", "noopener");

          return;
        }

        origin = button;
        preview.src = image.currentSrc || image.src;
        preview.alt = image.alt;

        dialog.showModal();
        document.body.classList.add("photo-modal-open");
        close.focus();
      });
    });
  }

  // Regalos
  if (R.giftsMessage.trim()) {
    const gifts = section(labels.gifts);

    gifts.append(node("p", "gift-message", R.giftsMessage));

    main.insertBefore(gifts, footer);
  }

  // Foto de cierre
  const closingUrl = safeUrl(R.closingPhoto);

  if (closingUrl) {
    const photo = node("img", "closing-photo");

    photo.alt = R.closingPhotoAlt;
    photo.loading = "lazy";
    photo.decoding = "async";

    photo.addEventListener("load", () => {
      footer.classList.add("has-photo");
    });

    photo.addEventListener("error", () => {
      footer.classList.remove("has-photo");
      photo.remove();
    });

    photo.src = closingUrl;
    footer.prepend(photo);
  }
})();
