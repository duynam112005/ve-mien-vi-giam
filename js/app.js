(() => {
  const DATA = window.VI_GIAM_DATA;
  const MEDIA = window.MEDIA_CONFIG || {};

  const CHAPTERS = [
    { id: "home", label: "Trang chủ", title: "Về Miền Ví Giặm Giận Thương" },
    { id: "chuong1", label: "Chương I", title: "Cội nguồn dân ca Ví, Giặm" },
    { id: "chuong2", label: "Chương II", title: "Thế giới của làn điệu" },
    { id: "chuong3", label: "Chương III", title: "Một đời thương câu Ví, Giặm" },
    { id: "chuong4", label: "Chương IV", title: "Lời tự tình cho ngày hôm nay" },
  ];

  /* =========================================================================
     1. ROUTING & NAVIGATION
  ========================================================================= */
  const views = document.querySelectorAll(".page-view");
  const navButtons = document.querySelectorAll("[data-nav]");
  const bottomControls = document.getElementById("bottomNavControls");
  const progressBar = document.getElementById("readProgressBar");

  function showView(id, updateHash = true) {
    const valid = CHAPTERS.some((c) => c.id === id) ? id : "home";
    views.forEach((v) => v.classList.toggle("is-active", v.id === valid));
    navButtons.forEach((btn) => {
      if (btn.classList.contains("nav-btn") || btn.classList.contains("bottom-pill")) {
        btn.classList.toggle("is-active", btn.dataset.nav === valid);
      }
    });

    if (updateHash && window.location.hash !== `#${valid}`) {
      history.pushState(null, "", `#${valid}`);
    }

    renderBottomNav(valid);
    window.scrollTo({ top: 0, behavior: "smooth" });
    updateReadProgress();
  }

  function renderBottomNav(currentId) {
    const idx = CHAPTERS.findIndex((c) => c.id === currentId);
    const prev = idx > 0 ? CHAPTERS[idx - 1] : null;
    const next = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

    let html = "";
    if (prev) {
      html += `
        <button type="button" class="bottom-nav__bigbtn" data-nav="${prev.id}">
          <small>← Phần trước</small>
          <strong>${prev.label}: ${prev.title}</strong>
        </button>`;
    } else {
      html += `<div></div>`;
    }
    if (next) {
      html += `
        <button type="button" class="bottom-nav__bigbtn bottom-nav__bigbtn--right" data-nav="${next.id}">
          <small>Phần tiếp theo →</small>
          <strong>${next.label}: ${next.title}</strong>
        </button>`;
    } else {
      html += `
        <button type="button" class="bottom-nav__bigbtn bottom-nav__bigbtn--right" data-nav="home">
          <small>Hoàn thành hành trình ✿</small>
          <strong>Quay về Trang chủ</strong>
        </button>`;
    }
    bottomControls.innerHTML = html;
    bottomControls.querySelectorAll("[data-nav]").forEach((b) => {
      b.addEventListener("click", () => showView(b.dataset.nav));
    });
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-nav]");
    if (!trigger) return;
    if (trigger.tagName === "A") e.preventDefault();
    showView(trigger.dataset.nav);
  });

  document.querySelectorAll(".chapter-card[data-nav]").forEach((card) => {
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        showView(card.dataset.nav);
      }
    });
  });

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace("#", "");
    showView(hash || "home", false);
  });

  function updateReadProgress() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateReadProgress, { passive: true });

  /* =========================================================================
     2. HERO FALLING LOTUS PETALS
  ========================================================================= */
  function initPetals() {
    const container = document.getElementById("petalRain");
    if (!container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("span");
      p.className = "falling-petal";
      p.style.left = `${(i * 7.3 + (i % 3) * 4) % 96}%`;
      p.style.animationDuration = `${8 + (i % 5) * 2.2}s`;
      p.style.animationDelay = `${(i * 0.9) % 7}s`;
      p.style.transform = `scale(${0.75 + (i % 4) * 0.18})`;
      container.appendChild(p);
    }
  }

  /* =========================================================================
     3. CHƯƠNG I — TIMELINE
  ========================================================================= */
  let timelineIdx = 0;
  function initTimeline() {
    const stepsEl = document.getElementById("timelineSteps");
    const detailEl = document.getElementById("timelineDetail");
    if (!stepsEl || !detailEl) return;

    function render() {
      stepsEl.innerHTML = DATA.timeline
        .map(
          (item, i) => `
          <button type="button" class="timeline-step ${i === timelineIdx ? "is-active" : ""}" role="tab" aria-selected="${i === timelineIdx}" data-idx="${i}">
            <small>${item.era}</small>
            <strong>${item.tag}</strong>
          </button>`
        )
        .join("");

      const cur = DATA.timeline[timelineIdx];
      detailEl.innerHTML = `
        <span class="pill pill--gold">${cur.era}</span>
        <h4>${cur.title}</h4>
        <p>${cur.desc}</p>
        <div class="timeline-motif">✿ Dấu ấn: ${cur.motif}</div>`;

      stepsEl.querySelectorAll(".timeline-step").forEach((btn) => {
        btn.addEventListener("click", () => {
          timelineIdx = Number(btn.dataset.idx);
          render();
        });
      });
    }

    document.getElementById("timelinePrev")?.addEventListener("click", () => {
      timelineIdx = (timelineIdx - 1 + DATA.timeline.length) % DATA.timeline.length;
      render();
    });
    document.getElementById("timelineNext")?.addEventListener("click", () => {
      timelineIdx = (timelineIdx + 1) % DATA.timeline.length;
      render();
    });
    render();
  }

  /* =========================================================================
     4. CHƯƠNG I — INTERACTIVE MAP (27 ĐỊA ĐIỂM)
  ========================================================================= */
  function initMap() {
    const pinsEl = document.getElementById("mapPins");
    const cardEl = document.getElementById("mapDetailCard");
    const listEl = document.getElementById("mapLocationList");
    const filtersEl = document.getElementById("mapFilters");
    if (!pinsEl || !cardEl || !listEl) return;

    let currentFilter = "all";
    let selectedId = DATA.mapLocations[0].id;

    function getFiltered() {
      if (currentFilter === "all") return DATA.mapLocations;
      if (currentFilter === "Nghệ An" || currentFilter === "Hà Tĩnh") {
        return DATA.mapLocations.filter((loc) => loc.province === currentFilter);
      }
      return DATA.mapLocations.filter((loc) => loc.category === currentFilter);
    }

    function render() {
      const items = getFiltered();
      if (!items.some((i) => i.id === selectedId) && items.length) {
        selectedId = items[0].id;
      }
      const active = items.find((i) => i.id === selectedId) || DATA.mapLocations[0];

      pinsEl.innerHTML = items
        .map(
          (loc) => `
          <button type="button"
            class="map-pin ${loc.id === active.id ? "is-selected" : ""}"
            data-id="${loc.id}"
            data-cat="${loc.category}"
            style="left:${loc.x}%; top:${loc.y}%;"
            title="${loc.name} (${loc.province}) — ${loc.label}"
            aria-label="${loc.name}, ${loc.province}">
          </button>`
        )
        .join("");

      cardEl.innerHTML = `
        <span class="pill">${active.province} • ${active.label}</span>
        <h4>${active.name}</h4>
        <p>${active.desc}</p>`;

      listEl.innerHTML = items
        .map(
          (loc) => `
          <button type="button" class="map-list-btn ${loc.id === active.id ? "is-selected" : ""}" data-id="${loc.id}">
            ${loc.name}
          </button>`
        )
        .join("");

      pinsEl.querySelectorAll(".map-pin").forEach((b) => {
        b.addEventListener("click", () => {
          selectedId = b.dataset.id;
          render();
        });
      });
      listEl.querySelectorAll(".map-list-btn").forEach((b) => {
        b.addEventListener("click", () => {
          selectedId = b.dataset.id;
          render();
        });
      });
    }

    filtersEl?.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        filtersEl.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        currentFilter = chip.dataset.filter;
        render();
      });
    });

    render();
  }

  /* =========================================================================
     5. CHƯƠNG I — 3D / 360° COSTUME VIEWER
  ========================================================================= */
  function initCostumes() {
    const tabsEl = document.getElementById("costumeTabs");
    const turntableEl = document.getElementById("costumeTurntable");
    const infoEl = document.getElementById("costumeInfo");
    const sliderEl = document.getElementById("costumeSlider");
    const angleLabel = document.getElementById("costumeAngleLabel");
    const autoBtn = document.getElementById("costumeAutoSpin");
    const customSlot = document.getElementById("costume3DCustomSlot");
    if (!tabsEl || !turntableEl) return;

    if (MEDIA.ch1Costume3DEmbed && customSlot) {
      customSlot.innerHTML = `
        <div class="video-embed" style="margin-top:20px;">
          <iframe src="${MEDIA.ch1Costume3DEmbed}" title="Mô hình 3D trang phục" allowfullscreen></iframe>
        </div>`;
    }

    let currentIdx = 0;
    let angle = 0;
    let spinTimer = null;

    function buildCostumeSVG(costume) {
      const [c1, c2, c3] = costume.palette;
      const isFemale = costume.id !== "nam";
      return `
        <svg viewBox="0 0 220 260" width="210" height="248" class="costume-figure-3d" id="costumeFigure3D" aria-label="${costume.name}">
          <!-- Bệ xoay 3D -->
          <ellipse cx="110" cy="240" rx="76" ry="14" fill="rgba(73,48,35,0.18)" />
          <!-- Đầu & Khăn vấn / Khăn mỏ rìu -->
          <circle cx="110" cy="46" r="21" fill="#F2D3B8" stroke="#493023" stroke-width="2" />
          <path d="M88 39 Q110 22 132 39 Q110 34 88 39 Z" fill="${c1}" />
          ${isFemale
            ? `<!-- Áo tứ thân + Yếm + Váy dài -->
               <path d="M80 72 L140 72 L156 156 L132 156 L124 106 L124 226 L96 226 L96 106 L88 156 L64 156 Z" fill="${c1}" stroke="#493023" stroke-width="2" />
               <path d="M96 74 L124 74 L118 124 L102 124 Z" fill="${c2}" />
               <rect x="88" y="122" width="44" height="12" rx="4" fill="${c3}" />
               <path d="M84 134 L136 134 L148 232 L72 232 Z" fill="${c1}" opacity="0.88" stroke="#493023" stroke-width="1.8" />
               <path d="M104 134 L116 134 L122 216 L98 216 Z" fill="${c3}" opacity="0.7" />`
            : `<!-- Áo ngắn ngũ thân + Quần ống rộng + Dải lưng -->
               <path d="M76 72 L144 72 L158 148 L136 148 L132 108 L132 156 L88 156 L88 108 L84 148 L62 148 Z" fill="${c1}" stroke="#493023" stroke-width="2" />
               <line x1="118" y1="74" x2="128" y2="152" stroke="${c3}" stroke-width="2" stroke-dasharray="4 4" />
               <rect x="86" y="144" width="48" height="10" rx="3" fill="${c2}" />
               <path d="M86 154 L134 154 L138 232 L114 232 L110 184 L106 232 L82 232 Z" fill="${c3}" stroke="#493023" stroke-width="2" />`
          }
        </svg>`;
    }

    function getAngleText(costume, deg) {
      const norm = ((deg % 360) + 360) % 360;
      if (norm > 60 && norm < 130 || norm > 230 && norm < 300) return costume.sideLabel;
      if (norm >= 130 && norm <= 230) return costume.backLabel;
      return costume.frontLabel;
    }

    function updateRotation() {
      const fig = document.getElementById("costumeFigure3D");
      if (fig) fig.style.transform = `rotateY(${angle}deg)`;
      if (angleLabel) angleLabel.textContent = `${angle}°`;
      if (sliderEl) sliderEl.value = angle;
      const note = document.getElementById("costumeAngleNote");
      if (note) note.textContent = getAngleText(DATA.costumes[currentIdx], angle);
    }

    function render() {
      const c = DATA.costumes[currentIdx];
      tabsEl.innerHTML = DATA.costumes
        .map(
          (item, i) => `
          <button type="button" class="chip ${i === currentIdx ? "is-active" : ""}" data-idx="${i}">
            ${item.name}
          </button>`
        )
        .join("");

      turntableEl.innerHTML = buildCostumeSVG(c);
      infoEl.innerHTML = `
        <span class="pill">${c.subtitle}</span>
        <h4>${c.name}</h4>
        <p style="margin:6px 0;font-size:14.5px;color:var(--text-muted)"><strong>Chất liệu:</strong> ${c.fabric}</p>
        <div class="costume-swatches">
          ${c.palette.map((hex) => `<span class="swatch" style="background:${hex}" title="${hex}"></span>`).join("")}
        </div>
        <ul>${c.details.map((d) => `<li>${d}</li>`).join("")}</ul>
        <div class="costume-angle-note" id="costumeAngleNote">${getAngleText(c, angle)}</div>`;

      tabsEl.querySelectorAll(".chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          currentIdx = Number(btn.dataset.idx);
          render();
          updateRotation();
        });
      });
      updateRotation();
    }

    sliderEl?.addEventListener("input", () => {
      angle = Number(sliderEl.value);
      updateRotation();
    });

    document.querySelectorAll("#costumeWidget [data-angle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        angle = Number(btn.dataset.angle);
        updateRotation();
      });
    });

    autoBtn?.addEventListener("click", () => {
      if (spinTimer) {
        clearInterval(spinTimer);
        spinTimer = null;
        autoBtn.textContent = "⟳ Tự xoay";
      } else {
        autoBtn.textContent = "⏸ Dừng xoay";
        spinTimer = setInterval(() => {
          angle = (angle + 4) % 360;
          updateRotation();
        }, 50);
      }
    });

    render();
  }

  /* =========================================================================
     6. CHƯƠNG I — FLIPBOOK HỘ CHIẾU DI SẢN
  ========================================================================= */
  function initPassport() {
    const spreadEl = document.getElementById("passportSpread");
    const indicatorEl = document.getElementById("passportIndicator");
    if (!spreadEl) return;

    let pageIdx = 0;

    function render() {
      const page = DATA.passportPages[pageIdx];
      spreadEl.classList.toggle("is-cover", !!page.isCover);
      spreadEl.style.transform = "rotateY(-6deg)";
      requestAnimationFrame(() => {
        spreadEl.style.transform = "rotateY(0deg)";
      });

      spreadEl.innerHTML = `
        <span class="passport-stamp">${page.stamp}</span>
        <h4>${page.title}</h4>
        <p class="passport-sub">${page.subtitle}</p>
        <p class="passport-body">${page.body}</p>`;

      if (indicatorEl) {
        indicatorEl.textContent = `${page.num} (${pageIdx + 1}/${DATA.passportPages.length})`;
      }
    }

    const next = () => {
      pageIdx = (pageIdx + 1) % DATA.passportPages.length;
      render();
    };
    const prev = () => {
      pageIdx = (pageIdx - 1 + DATA.passportPages.length) % DATA.passportPages.length;
      render();
    };

    spreadEl.addEventListener("click", next);
    document.getElementById("passportNext")?.addEventListener("click", next);
    document.getElementById("passportPrev")?.addEventListener("click", prev);
    render();
  }

  /* =========================================================================
     7. CHƯƠNG II — QUIZ GHÉP LỜI BÀI HÁT
  ========================================================================= */
  function initQuiz() {
    const bodyEl = document.getElementById("quizBody");
    if (!bodyEl) return;

    let qIdx = 0;
    let score = 0;
    let answered = false;

    function render() {
      if (qIdx >= DATA.quizQuestions.length) {
        bodyEl.innerHTML = `
          <div class="quiz-question" style="text-align:center">
            <span class="pill pill--gold">Hoàn thành thử thách!</span>
            <h4 style="margin:10px 0;font-family:var(--font-display);font-size:1.5rem">Anh/chị trả lời đúng ${score}/${DATA.quizQuestions.length} câu ✿</h4>
            <p>Mỗi câu Ví, điệu Giặm đều chứa đựng sự tinh tế của tiếng nói và tâm hồn người Nghệ Tĩnh.</p>
            <button type="button" class="btn btn--primary" id="quizRestart">↺ Chơi lại từ đầu</button>
          </div>`;
        document.getElementById("quizRestart")?.addEventListener("click", () => {
          qIdx = 0;
          score = 0;
          answered = false;
          render();
        });
        return;
      }

      const q = DATA.quizQuestions[qIdx];
      bodyEl.innerHTML = `
        <div class="quiz-question">
          <span class="pill">Câu ${qIdx + 1}/${DATA.quizQuestions.length} • ${q.context}</span>
          <p class="quiz-prompt">${q.prompt}</p>
          <div class="quiz-options">
            ${q.options.map((opt, i) => `<button type="button" class="quiz-opt" data-opt="${i}">${opt}</button>`).join("")}
          </div>
          <div id="quizFeedback"></div>
          <div class="quiz-footer">
            <span>Điểm hiện tại: <strong id="quizScoreVal">${score}</strong></span>
            <button type="button" class="btn btn--small btn--primary" id="quizNextBtn" style="display:none">
              ${qIdx === DATA.quizQuestions.length - 1 ? "Xem kết quả →" : "Câu tiếp theo →"}
            </button>
          </div>
        </div>`;

      bodyEl.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const pick = Number(btn.dataset.opt);
          const isRight = pick === q.answer;
          if (isRight) {
            score++;
            const scoreEl = document.getElementById("quizScoreVal");
            if (scoreEl) scoreEl.textContent = String(score);
          }

          bodyEl.querySelectorAll(".quiz-opt").forEach((b, idx) => {
            b.disabled = true;
            if (idx === q.answer) b.classList.add("is-correct");
            else if (idx === pick) b.classList.add("is-wrong");
          });

          const fb = document.getElementById("quizFeedback");
          fb.innerHTML = `<div class="quiz-feedback">${isRight ? "✔ " : "✕ "}${q.explain}</div>`;
          document.getElementById("quizNextBtn").style.display = "inline-flex";
        });
      });

      document.getElementById("quizNextBtn")?.addEventListener("click", () => {
        qIdx++;
        answered = false;
        render();
      });
    }

    render();
  }

  /* =========================================================================
     8. CHƯƠNG II — 2 TRANH MOTION PHÓNG TO & PHÁT NHẠC
  ========================================================================= */
  function toYouTubeEmbed(url, autoplay = false) {
    if (!url) return "";
    const match = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (!match) return url;
    return `https://www.youtube.com/embed/${match[1]}?rel=0${autoplay ? "&autoplay=1" : ""}`;
  }

  function initMotionPaintings() {
    const dialog = document.getElementById("mediaDialog");
    const dialogBody = document.getElementById("dialogBody");
    if (!dialog || !dialogBody) return;

    const PAINTINGS = {
      viDoDua: {
        title: "Ví đò đưa trên sông Lam — Tiếng Hát Sông Lam (NSND Thu Hiền)",
        note: "“Ai biết nước sông Lam răng là trong là đục / Ai biết trước cuộc đời răng là nhục là vinh / Thuyền em lên thác xuống ghềnh / Nước non là nghĩa là tình ai ơi”",
        url: MEDIA.ch2SongViDoDua
      },
      giamDucSon: {
        title: "Ví phường vải & Giặm Đức Sơn — Gửi anh câu ví ngày xuân",
        note: "Lưu ý thưởng thức: Từ 0:00 đến 1:12 là làn điệu Ví phường vải mềm mại; từ sau 1:12 chuyển sang Giặm Đức Sơn rõ nhịp 3/4 – 6/8.",
        url: MEDIA.ch2SongGiamDucSon
      }
    };

    document.querySelectorAll(".painting-card").forEach((card) => {
      card.addEventListener("click", () => {
        const key = card.dataset.painting;
        const item = PAINTINGS[key];
        if (!item) return;
        const embedUrl = toYouTubeEmbed(item.url, true);
        dialogBody.innerHTML = `
          <h3 style="margin:0 0 8px;font-family:var(--font-display);color:var(--brown-dark)">${item.title}</h3>
          <p style="margin:0 0 16px;font-style:italic;color:var(--text-muted)">${item.note}</p>
          <div class="video-embed">
            <iframe src="${embedUrl}" title="${item.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>`;
        dialog.showModal();
      });
    });
  }

  /* =========================================================================
     9. CHƯƠNG II — 6 CHẶNG HÁT VÍ PHƯỜNG VẢI
  ========================================================================= */
  function initPhuongVai() {
    const stepperEl = document.getElementById("stageStepper");
    const screenEl = document.getElementById("stageScreen");
    const autoBtn = document.getElementById("stageAutoPlay");
    if (!stepperEl || !screenEl) return;

    let idx = 0;
    let timer = null;

    function render() {
      stepperEl.innerHTML = DATA.phuongVaiStages
        .map(
          (s, i) => `
          <button type="button" class="stage-btn ${i === idx ? "is-active" : ""}" data-idx="${i}">
            ${s.step}
          </button>`
        )
        .join("");

      const cur = DATA.phuongVaiStages[idx];
      screenEl.innerHTML = `
        <div class="stage-screen__scene">${cur.step} • ${cur.scene}</div>
        <h4>${cur.title}</h4>
        <p>${cur.desc}</p>
        <div class="stage-screen__lyric">${cur.lyric}</div>`;

      stepperEl.querySelectorAll(".stage-btn").forEach((b) => {
        b.addEventListener("click", () => {
          idx = Number(b.dataset.idx);
          render();
        });
      });
    }

    document.getElementById("stagePrev")?.addEventListener("click", () => {
      idx = (idx - 1 + DATA.phuongVaiStages.length) % DATA.phuongVaiStages.length;
      render();
    });
    document.getElementById("stageNext")?.addEventListener("click", () => {
      idx = (idx + 1) % DATA.phuongVaiStages.length;
      render();
    });
    autoBtn?.addEventListener("click", () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
        autoBtn.textContent = "▶ Phát tự động 6 chặng";
      } else {
        autoBtn.textContent = "⏸ Dừng trình chiếu";
        timer = setInterval(() => {
          idx = (idx + 1) % DATA.phuongVaiStages.length;
          render();
        }, 4200);
      }
    });

    render();
  }

  /* =========================================================================
     10. CHƯƠNG IV — INTERACTIVE BA CÁNH SEN (Ripple + Audio)
  ========================================================================= */
  let activeAudio = null;
  function playLotusTone(tone) {
    // Web Audio API giai điệu ngũ cung / hiện đại nhẹ nhàng khi chưa gắn file mp3
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const scales = {
        traditional: [293.66, 349.23, 392.0, 440.0, 523.25], // Ngũ cung mộc mạc
        digital: [329.63, 392.0, 493.88, 587.33],
        edm: [261.63, 329.63, 392.0, 523.25, 659.25],
        pop: [349.23, 440.0, 523.25, 698.46]
      };
      const notes = scales[tone] || scales.traditional;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = tone === "traditional" ? "sine" : "triangle";
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.22;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.11, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.6);
      });
    } catch (_) { /* ignore */ }
  }

  function initLotus() {
    const zones = document.querySelectorAll(".lotus-zone");
    const infoEl = document.getElementById("lotusInfo");
    const rippleEl = document.getElementById("pondRipple");
    if (!zones.length || !infoEl) return;

    function selectZone(key, withSound = false) {
      const item = DATA.lotusItems[key];
      if (!item) return;

      zones.forEach((z) => z.classList.toggle("is-selected", z.dataset.lotus === key));

      if (rippleEl && withSound) {
        rippleEl.classList.remove("is-rippling");
        void rippleEl.offsetWidth;
        rippleEl.classList.add("is-rippling");
      }

      if (activeAudio) {
        activeAudio.pause();
        activeAudio = null;
      }

      const audioSrc = MEDIA[item.audioKey];
      let audioHtml = "";
      if (audioSrc && audioSrc.includes("youtube.com")) {
        audioHtml = `<div class="video-embed" style="margin-top:14px"><iframe src="${toYouTubeEmbed(audioSrc, withSound)}" title="${item.title}" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>`;
      } else if (audioSrc) {
        audioHtml = `<audio controls ${withSound ? "autoplay" : ""} src="${audioSrc}" style="width:100%;margin-top:14px"></audio>`;
      } else {
        audioHtml = `
          <div class="lotus-audio-bar">
            <button type="button" class="btn btn--small btn--primary" id="lotusReplayBtn">♪ Nghe âm hưởng minh họa</button>
            <small style="color:var(--text-muted)">Gắn file âm thanh thật tại <code>js/media-config.js</code> (${item.audioKey})</small>
          </div>`;
        if (withSound) playLotusTone(item.tone);
      }

      infoEl.innerHTML = `
        <span class="pill pill--gold">${item.badge}</span>
        <h4>${item.title}</h4>
        <p>${item.desc}</p>
        ${audioHtml}`;

      document.getElementById("lotusReplayBtn")?.addEventListener("click", () => {
        if (rippleEl) {
          rippleEl.classList.remove("is-rippling");
          void rippleEl.offsetWidth;
          rippleEl.classList.add("is-rippling");
        }
        playLotusTone(item.tone);
      });
    }

    zones.forEach((z) => {
      const trigger = () => selectZone(z.dataset.lotus, true);
      z.addEventListener("click", trigger);
      z.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });
    });

    selectZone("center", false);
  }

  /* =========================================================================
     11. SMART VIDEO SLOTS (YouTube / Google Drive / MP4 / Placeholder)
  ========================================================================= */
  function initVideoSlots() {
    document.querySelectorAll(".video-slot").forEach((slot) => {
      const key = slot.dataset.mediaKey;
      const title = slot.dataset.title || "Video tư liệu";
      const desc = slot.dataset.desc || "";
      const poster = slot.dataset.poster || "";
      const src = (MEDIA[key] || "").trim();

      if (src && (src.includes("youtube.com") || src.includes("youtu.be"))) {
        slot.innerHTML = `
          <div class="video-embed">
            <iframe src="${toYouTubeEmbed(src)}" title="${title}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
          <p class="grid-caption" style="margin-top:8px">${title}</p>`;
      } else if (src && src.includes("drive.google.com")) {
        slot.innerHTML = `
          <div class="video-embed">
            <iframe src="${src}" title="${title}" loading="lazy" allowfullscreen></iframe>
          </div>
          <p class="grid-caption" style="margin-top:8px">${title}</p>`;
      } else if (src) {
        slot.innerHTML = `
          <div class="video-embed">
            <video controls poster="${poster}" src="${src}"></video>
          </div>
          <p class="grid-caption" style="margin-top:8px">${title}</p>`;
      } else {
        slot.innerHTML = `
          <div class="video-placeholder">
            ${poster ? `<img src="${poster}" alt="${title}" class="video-placeholder__bg" loading="lazy" />` : ""}
            <div class="video-placeholder__content">
              <span class="video-placeholder__badge">▶ KHUNG VIDEO CHỜ CẬP NHẬT</span>
              <h4>${title}</h4>
              ${desc ? `<p>${desc}</p>` : ""}
              <span class="video-placeholder__hint">Khi có link/file, chỉ cần dán vào mục <strong>${key}</strong> trong <code>js/media-config.js</code></span>
            </div>
          </div>`;
      }
    });
  }

  /* =========================================================================
     12. IMAGE LIGHTBOX (<dialog>)
  ========================================================================= */
  function initLightbox() {
    const dialog = document.getElementById("mediaDialog");
    const dialogBody = document.getElementById("dialogBody");
    const closeBtn = document.getElementById("dialogClose");
    if (!dialog || !dialogBody) return;

    function closeDialog() {
      dialog.close();
      dialogBody.innerHTML = ""; // dừng iframe/video khi đóng
    }

    closeBtn?.addEventListener("click", closeDialog);
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) closeDialog();
    });

    document.querySelectorAll("img.zoomable").forEach((img) => {
      img.addEventListener("click", () => {
        dialogBody.innerHTML = `
          <img src="${img.src}" alt="${img.alt}" />
          ${img.alt ? `<p style="text-align:center;margin:12px 0 0;color:var(--text-muted);font-style:italic">${img.alt}</p>` : ""}`;
        dialog.showModal();
      });
    });
  }

  /* =========================================================================
     BOOT
  ========================================================================= */
  initPetals();
  initTimeline();
  initMap();
  initCostumes();
  initPassport();
  initQuiz();
  initMotionPaintings();
  initPhuongVai();
  initLotus();
  initVideoSlots();
  initLightbox();

  const initialHash = window.location.hash.replace("#", "") || "home";
  showView(initialHash, false);
})();
