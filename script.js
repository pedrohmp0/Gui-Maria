"use strict";

// ─── FLORES FLUTUANTES ─────────────────────────────────────────
(function initFlowers() {
  const container = document.getElementById("flowers-bg");
  const symbols = ["🌼", "🌸", "✿", "❀", "🌺", "💛", "🌼", "🌼"];
  const count = 32;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "flower-particle";
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = Math.random() * 100 + "%";
    el.style.animationDuration = (14 + Math.random() * 18) + "s";
    el.style.animationDelay = (Math.random() * 22) + "s";
    el.style.fontSize = (14 + Math.random() * 18) + "px";
    el.style.opacity = "0";
    container.appendChild(el);
  }
})();

// ─── REVEAL ON SCROLL ──────────────────────────────────────────
(function initReveal() {
  const els = document.querySelectorAll(".reveal");

  const obs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        obs.unobserve(e.target);
      }
    }),
    { threshold: 0.1, rootMargin: "0px 0px -48px 0px" }
  );

  els.forEach((el) => obs.observe(el));
})();

// ─── MUSIC PLAYER ─────────────────────────────────────────────
(function initPlayer() {
  const audio        = document.getElementById("audio");
  const playBtn      = document.getElementById("playBtn");
  const playSvg      = document.getElementById("playSvg");
  const pauseSvg     = document.getElementById("pauseSvg");
  const vinylDisc    = document.getElementById("vinylDisc");
  const progressFill = document.getElementById("progressFill");
  const progressBar  = document.getElementById("progressBar");
  const currentTimeEl= document.getElementById("currentTime");
  const totalTimeEl  = document.getElementById("totalTime");
  const playerWave   = document.getElementById("playerWave");

  let isPlaying = false;

  function fmt(s) {
    const m = Math.floor(s / 60);
    return `${m}:${Math.floor(s % 60).toString().padStart(2,"0")}`;
  }

  function spawnPetals() {
    const rect = playBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const glyphs = ["🌼","🌸","✿","🌺","💛","🌼","✿","🌸","🌼","💛"];

    for (let i = 0; i < 16; i++) {
      const el = document.createElement("span");
      el.className = "petal-burst";
      el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      const angle = (360 / 16) * i + (Math.random() - .5) * 25;
      const dist  = 70 + Math.random() * 120;
      const rad   = (angle * Math.PI) / 180;
      el.style.setProperty("--tx",
        `translate(${Math.cos(rad)*dist}px, ${Math.sin(rad)*dist}px)`);
      el.style.setProperty("--rot", `${Math.random() * 400}deg`);
      el.style.cssText += `
        left:${cx - 12}px; top:${cy - 12}px;
        font-size:${18 + Math.random()*14}px;
        animation-delay:${Math.random()*.15}s;
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1700);
    }
  }

  function setPlaying(state) {
    isPlaying = state;
    playSvg.classList.toggle("hidden", state);
    pauseSvg.classList.toggle("hidden", !state);
    vinylDisc.classList.toggle("spinning", state);
    playerWave.classList.toggle("playing", state);
  }

  playBtn.addEventListener("click", () => {
    spawnPetals();
    if (isPlaying) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().catch(() => {});
      setPlaying(true);
    }
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = pct + "%";
    currentTimeEl.textContent = fmt(audio.currentTime);
  });

  audio.addEventListener("loadedmetadata", () => {
    totalTimeEl.textContent = fmt(audio.duration);
  });

  audio.addEventListener("ended", () => {
    setPlaying(false);
    progressFill.style.width = "0%";
    currentTimeEl.textContent = "0:00";
  });

  progressBar.addEventListener("click", (e) => {
    if (!audio.duration) return;
    const rect = progressBar.getBoundingClientRect();
    audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
  });
})();

// ─── CARROSSEL (sem auto-play) ────────────────────────────────
(function initCarousel() {
  const track   = document.getElementById("carouselTrack");
  const prev    = document.getElementById("carouselPrev");
  const next    = document.getElementById("carouselNext");
  const dotsWrap= document.getElementById("carouselDots");
  const slides  = track.querySelectorAll(".carousel-slide");

  let current  = 0;
  let startX   = 0;
  let dragging = false;
  let dragDx   = 0;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "carousel-dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `Foto ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(idx) {
    current = (idx + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    track.style.transition = "transform .55s cubic-bezier(.22,1,.36,1)";
    dotsWrap.querySelectorAll(".carousel-dot").forEach((d, i) =>
      d.classList.toggle("active", i === current));
  }

  prev.addEventListener("click", () => goTo(current - 1));
  next.addEventListener("click", () => goTo(current + 1));

  // Keyboard support
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") goTo(current - 1);
    if (e.key === "ArrowRight") goTo(current + 1);
  });

  // Touch swipe
  track.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
    dragging = true;
    track.style.transition = "none";
  }, { passive: true });

  track.addEventListener("touchmove", (e) => {
    if (!dragging) return;
    dragDx = e.touches[0].clientX - startX;
    track.style.transform = `translateX(calc(-${current * 100}% + ${dragDx}px))`;
  }, { passive: true });

  track.addEventListener("touchend", () => {
    if (!dragging) return;
    dragging = false;
    if (Math.abs(dragDx) > 50) goTo(current + (dragDx < 0 ? 1 : -1));
    else goTo(current);
    dragDx = 0;
  });

  // Mouse drag
  let mouseDown = false;
  let mouseStartX = 0;

  track.addEventListener("mousedown", (e) => {
    mouseDown = true;
    mouseStartX = e.clientX;
    track.style.transition = "none";
    track.style.cursor = "grabbing";
  });

  document.addEventListener("mousemove", (e) => {
    if (!mouseDown) return;
    const dx = e.clientX - mouseStartX;
    track.style.transform = `translateX(calc(-${current * 100}% + ${dx}px))`;
  });

  document.addEventListener("mouseup", (e) => {
    if (!mouseDown) return;
    mouseDown = false;
    track.style.cursor = "";
    const dx = e.clientX - mouseStartX;
    if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
    else goTo(current);
  });
})();

// ─── STARS NA SEÇÃO PEDIDO ────────────────────────────────────
(function initStars() {
  const c = document.getElementById("proposalStars");
  if (!c) return;
  const glyphs = ["✦","✧","✩","⋆","✶","✸","✴"];

  for (let i = 0; i < 48; i++) {
    const el = document.createElement("span");
    el.className = "star-particle";
    el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    el.style.left = Math.random() * 100 + "%";
    el.style.top  = Math.random() * 100 + "%";
    el.style.animationDelay = (Math.random() * 5) + "s";
    el.style.animationDuration = (2 + Math.random() * 3.5) + "s";
    el.style.fontSize = (10 + Math.random() * 14) + "px";
    el.style.color = Math.random() > .5 ? "#F5A623" : "#FFD878";
    c.appendChild(el);
  }
})();

// ─── BOTÃO NÃO QUE FOGE ───────────────────────────────────────
(function initNoButton() {
  const btnNo = document.getElementById("btnNo");
  if (!btnNo) return;
  let count = 0;

  const msgs = [
    "Não","Quase…","Acho que não 😏","Tenta de novo!",
    "Impossível!","Que teimosa! 💛","Ok ok você ganhou 🙈"
  ];

  function flee() {
    count++;
    const wrap = btnNo.parentElement;
    const maxX = (wrap.offsetWidth - btnNo.offsetWidth) * .8;
    const maxY = 100;
    const rx = (Math.random() - .5) * maxX;
    const ry = (Math.random() * maxY) - 50;
    btnNo.textContent = msgs[Math.min(count, msgs.length - 1)];
    btnNo.style.transform = `translate(${rx}px, ${ry}px)`;
    btnNo.style.transition = "transform .38s cubic-bezier(.34,1.56,.64,1)";
  }

  btnNo.addEventListener("mouseover", flee);
  btnNo.addEventListener("touchstart", (e) => { e.preventDefault(); flee(); }, { passive: false });
  btnNo.addEventListener("click", flee);
})();

// ─── OVERLAY SIM ──────────────────────────────────────────────
(function initYes() {
  const btnYes     = document.getElementById("btnYes");
  const overlay    = document.getElementById("yesOverlay");
  const confettiWrap= document.getElementById("yesConfetti");
  const flowersWrap = document.getElementById("yesFlowersBg");
  const closeBtn   = document.getElementById("yesCloseBtn");

  function spawnConfetti() {
    const colors = ["#F5A623","#FFD878","#FFD6C0","#F4A58A","#FFF0DC","#ffffff","#FFEBD4"];
    for (let i = 0; i < 100; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      el.style.cssText = `
        left:${Math.random()*100}vw;
        top:-30px;
        width:${6+Math.random()*12}px;
        height:${6+Math.random()*12}px;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        border-radius:${Math.random()>.5?"50%":"3px"};
        animation-duration:${2+Math.random()*3.5}s;
        animation-delay:${Math.random()*1.8}s;
      `;
      confettiWrap.appendChild(el);
    }
  }

  function spawnFlowers() {
    const glyphs = ["🌼","🌸","💛","✨","🌺","🦋","🌼","🌸"];
    const spots = [
      {top:"4%",left:"4%"},{top:"6%",right:"6%"},
      {top:"20%",left:"1%"},{top:"22%",right:"2%"},
      {top:"42%",left:"2%"},{top:"42%",right:"3%"},
      {bottom:"20%",left:"5%"},{bottom:"18%",right:"5%"},
      {bottom:"8%",left:"8%"},{bottom:"8%",right:"8%"},
    ];
    spots.forEach((pos, i) => {
      const el = document.createElement("span");
      el.className = "yes-flower-item";
      el.textContent = glyphs[i % glyphs.length];
      Object.assign(el.style, pos);
      el.style.animationDelay = (i * .28) + "s";
      el.style.fontSize = (20 + Math.random() * 16) + "px";
      flowersWrap.appendChild(el);
    });
  }

  btnYes.addEventListener("click", () => {
    overlay.classList.remove("hidden");
    overlay.removeAttribute("aria-hidden");
    document.body.style.overflow = "hidden";
    spawnConfetti();
    spawnFlowers();
    if (navigator.vibrate) navigator.vibrate([120, 60, 120, 60, 250]);

    // Reveal contract section (hidden until SIM)
    const contrato = document.getElementById("contrato");
    if (contrato) {
      contrato.style.display = "";
      contrato.removeAttribute("aria-hidden");
    }
  });

  closeBtn.addEventListener("click", () => {
    overlay.classList.add("hidden");
    overlay.setAttribute("aria-hidden","true");
    document.body.style.overflow = "";
    // scroll to contract
    setTimeout(() => {
      const contrato = document.getElementById("contrato");
      if (contrato) contrato.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 300);
  });
})();

// ─── JOGO DA MEMÓRIA (fotos dela) ─────────────────────────────
(function initMemory() {
  const grid      = document.getElementById("memoryGrid");
  const movesEl   = document.getElementById("movesCount");
  const pairsEl   = document.getElementById("pairsCount");
  const timerEl   = document.getElementById("timerCount");
  const restartBtn= document.getElementById("restartGame");

  // 8 fotos dela
  const images = Array.from({length: 8}, (_, i) =>
    `arquivos/ela (${i + 1}).jpeg`
  );

  let flipped      = [];
  let matched      = 0;
  let moves        = 0;
  let canFlip      = true;
  let timerInt     = null;
  let seconds      = 0;
  let gameStarted  = false;

  function fmt(s) {
    return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,"0")}`;
  }

  function startTimer() {
    if (gameStarted) return;
    gameStarted = true;
    timerInt = setInterval(() => {
      seconds++;
      timerEl.textContent = fmt(seconds);
    }, 1000);
  }

  function stopTimer() { clearInterval(timerInt); }

  function shuffle(arr) {
    return [...arr, ...arr].sort(() => Math.random() - .5);
  }

  function createCard(src, idx) {
    const card = document.createElement("div");
    card.className = "memory-card";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", "Carta");
    card.dataset.src = src;

    const front = document.createElement("div");
    front.className = "card-front";
    front.textContent = "💛";

    const back = document.createElement("div");
    back.className = "card-back";

    const img = document.createElement("img");
    img.src = src;
    img.alt = "Foto dela";
    img.loading = "lazy";
    back.appendChild(img);

    card.appendChild(front);
    card.appendChild(back);

    const flip = () => {
      if (!canFlip) return;
      if (card.classList.contains("flipped") || card.classList.contains("matched")) return;
      startTimer();

      card.classList.add("flipped");
      flipped.push(card);

      if (flipped.length === 2) {
        moves++;
        movesEl.textContent = moves;
        canFlip = false;

        if (flipped[0].dataset.src === flipped[1].dataset.src) {
          flipped[0].classList.add("matched");
          flipped[1].classList.add("matched");
          matched++;
          pairsEl.textContent = `${matched}/8`;
          flipped = [];
          canFlip = true;

          if (matched === 8) {
            stopTimer();
            setTimeout(showWin, 700);
          }
        } else {
          setTimeout(() => {
            flipped.forEach((c) => c.classList.remove("flipped"));
            flipped = [];
            canFlip = true;
          }, 950);
        }
      }
    };

    card.addEventListener("click", flip);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
    });

    return card;
  }

  function showWin() {
    const banner = document.createElement("div");
    banner.id = "winBanner";
    banner.style.cssText = `
      position:fixed; inset:0;
      background:rgba(255,248,240,.97);
      display:flex; flex-direction:column;
      align-items:center; justify-content:center;
      z-index:950; padding:32px; text-align:center;
      animation:bannerIn .5s cubic-bezier(.22,1,.36,1) both;
    `;

    // Add banner animation
    if (!document.getElementById("winBannerStyle")) {
      const style = document.createElement("style");
      style.id = "winBannerStyle";
      style.textContent = `
        @keyframes bannerIn {
          from { opacity:0; transform:scale(.94); }
          to   { opacity:1; transform:scale(1); }
        }
        @keyframes bannerOut {
          from { opacity:1; transform:scale(1); }
          to   { opacity:0; transform:scale(.94); }
        }
        .win-close-x {
          position:absolute; top:20px; right:20px;
          width:44px; height:44px;
          border-radius:50%;
          background:rgba(44,26,14,.07);
          border:none; cursor:pointer;
          font-size:1.3rem; color:#6B4226;
          display:flex; align-items:center; justify-content:center;
          transition:background .2s, transform .2s;
          font-family:sans-serif;
        }
        .win-close-x:hover { background:rgba(44,26,14,.14); transform:scale(1.1); }
      `;
      document.head.appendChild(style);
    }

    banner.innerHTML = `
      <button class="win-close-x" aria-label="Fechar">✕</button>
      <div style="font-size:4rem;margin-bottom:16px;">🎉</div>
      <h3 style="font-family:'Playfair Display',serif;font-size:2.2rem;color:#1E0F06;margin-bottom:8px;">
        Você é incrível!
      </h3>
      <p style="color:#6B4226;margin-bottom:6px;">
        <strong>${moves} jogadas</strong> e <strong>${fmt(seconds)}</strong>
      </p>
      <p style="color:#A07850;margin-bottom:4px;font-size:1.1rem;font-style:italic;font-family:'Playfair Display',serif;">
        "Você encontrou todos os pares…
      </p>
      <p style="color:#A07850;margin-bottom:0;font-size:1.1rem;font-style:italic;font-family:'Playfair Display',serif;">
        assim como eu te encontrei 💛"
      </p>
    `;
    document.body.appendChild(banner);

    function closeBanner() {
      banner.style.animation = "bannerOut .4s ease forwards";
      setTimeout(() => banner.remove(), 400);
    }

    // Close button
    banner.querySelector(".win-close-x").addEventListener("click", closeBanner);

    // Auto-close after 4 seconds
    setTimeout(closeBanner, 4000);
  }

  function initGame() {
    grid.innerHTML = "";
    flipped = [];
    matched = 0;
    moves = 0;
    seconds = 0;
    gameStarted = false;
    canFlip = true;
    movesEl.textContent = "0";
    pairsEl.textContent = "0/8";
    timerEl.textContent = "0:00";
    stopTimer();

    shuffle(images).forEach((src, i) => {
      grid.appendChild(createCard(src, i));
    });
  }

  restartBtn.addEventListener("click", initGame);
  initGame();
})();

// ─── CONTRATO — ASSINATURA ANIMADA ────────────────────────────
(function initContract() {
  const sigName1  = document.getElementById("sigName1");
  const sigName2  = document.getElementById("sigName2");
  const sigBlock1 = document.getElementById("sigBlock1");
  const sigBlock2 = document.getElementById("sigBlock2");

  let animated = false;

  function animateSignatures() {
    if (animated) return;
    animated = true;

    // Animate underlines
    const lines = document.querySelectorAll(".sig-underline");
    lines.forEach((l, i) => {
      setTimeout(() => l.classList.add("animate"), i * 1000);
    });

    // Animate signature text (reveal)
    setTimeout(() => {
      sigName1.classList.add("animate");
    }, 400);

    setTimeout(() => {
      sigName2.classList.add("animate");
    }, 1600);
  }

  const obs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { animateSignatures(); obs.disconnect(); }
    }),
    { threshold: 0.3 }
  );

  const block = document.getElementById("contractCard");
  if (block) obs.observe(block);
})();

(function initDownload() {
  const btn = document.getElementById("btnDownload");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const contractCard = document.getElementById("contractCard");
    if (!contractCard) return;

    const printWin = window.open("", "_blank", "width=820,height=1060");
    if (!printWin) { alert("Permita pop-ups para baixar o contrato!"); return; }

    printWin.document.write(`
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Contrato de Namoro — Maria Eduarda &amp; Guilherme</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Dancing+Script:wght@700&family=Lato:wght@300;400;700&display=swap" rel="stylesheet">
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:Lato,sans-serif;background:#FFF5E6;color:#1E0F06;padding:32px 40px;max-width:750px;margin:0 auto}
    .contract-card{background:#FFF5E6;border:2px solid #C97B0A;border-radius:16px;padding:32px;}
    .contract-header{text-align:center;border-bottom:2px solid #FFE4C0;padding-bottom:20px;margin-bottom:20px}
    .contract-seal{font-size:2.5rem;margin-bottom:8px}
    .contract-title{font-family:'Playfair Display',serif;font-size:1.3rem;font-weight:700;letter-spacing:.04em;margin-bottom:4px}
    .contract-subtitle{font-size:.85rem;color:#6B4226;font-style:italic;margin-bottom:4px}
    .contract-date{font-size:.78rem;color:#A07850;letter-spacing:.08em}
    .contract-parties{background:rgba(245,166,35,.08);border-left:3px solid #F5A623;border-radius:8px;padding:12px 16px;margin-bottom:20px}
    .contract-parties p{font-size:.88rem;color:#6B4226;line-height:1.8}
    .contract-intro{font-size:.88rem;color:#6B4226;font-style:italic;margin-bottom:16px;line-height:1.6}
    .clause{display:flex;gap:12px;margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #FFE4C0;align-items:flex-start}
    .clause:last-child{border-bottom:none}
    .clause-num{font-family:'Playfair Display',serif;font-size:.88rem;font-weight:700;color:#C97B0A;white-space:nowrap;flex-shrink:0;padding-top:.1rem}
    .clause p{font-size:.88rem;color:#6B4226;line-height:1.7}
    .clause-final{background:rgba(245,166,35,.06);border-radius:8px;padding:12px 14px;margin-bottom:0}
    .contract-signatures{display:flex;justify-content:space-around;align-items:flex-end;gap:16px;margin-top:28px;padding-top:20px;border-top:2px dashed #FFE4C0;flex-wrap:wrap}
    .sig-block{text-align:center;flex:1;min-width:120px}
    .sig-name{font-family:'Dancing Script',cursive;font-size:2rem;color:#1E0F06;display:block;margin-bottom:4px}
    .sig-underline{height:1.5px;background:linear-gradient(90deg,#F5A623,#1E0F06);margin-bottom:6px}
    .sig-role{font-size:.7rem;color:#A07850;letter-spacing:.06em}
    .sig-heart{font-size:1.5rem;align-self:center;flex-shrink:0}
    .cat-celebration{margin-top:24px;text-align:center;padding-top:20px;border-top:1px dashed #FFE4C0}
    .cat-caption{font-family:'Playfair Display',serif;font-size:1rem;font-weight:700;color:#C97B0A;letter-spacing:.08em}
    @media print {
      *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
      body{padding:16px}
    }
  </style>
</head>
<body>
  <div class="contract-card">
    <div class="contract-header">
      <div class="contract-seal">💛</div>
      <h1 class="contract-title">CONTRATO DE NAMORO OFICIAL</h1>
      <p class="contract-subtitle">Instrumento Particular de Declaração de Amor</p>
      <p class="contract-date">Celebrado em 12 de Junho de 2026</p>
    </div>
    <div class="contract-parties">
      <p><strong>CONTRATANTE:</strong> Guilherme (aquele que se apaixonou sem nem perceber)</p>
      <p><strong>PARTE CONTRATADA:</strong> Maria Eduarda (a culpada de tudo isso)</p>
    </div>
    <div class="contract-body">
      <p class="contract-intro">As partes acima identificadas firmam o presente contrato, mediante as seguintes cláusulas e condições:</p>
      <div class="clause"><span class="clause-num">§ 1º</span><p>É expressamente <strong>proibido</strong> à PARTE CONTRATADA abandonar o CONTRATANTE durante episódios de palhaçadas, piadas sem graça, trocadilhos deploráveis e tentativas de humor de baixo nível. A tolerância é obrigatória.</p></div>
      <div class="clause"><span class="clause-num">§ 2º</span><p>Fica vedada qualquer forma de <strong>agressão física ou emocional</strong> ao CONTRATANTE pelas referidas palhaçadas mencionadas no § 1º. Risadas são permitidas — e incentivadas.</p></div>
      <div class="clause"><span class="clause-num">§ 3º</span><p>A PARTE CONTRATADA não poderá, em hipótese alguma, <strong>desistir</strong> deste relacionamento por motivos fúteis, incluindo, mas não limitado a: humor ruim, desastres culinários, e crises existenciais às 3 da manhã.</p></div>
      <div class="clause"><span class="clause-num">§ 4º</span><p>O CONTRATANTE se compromete a ser o <strong>maior torcedor</strong> da PARTE CONTRATADA em sua jornada para se tornar a melhor médica do mundo — por ser perfeita nisso e ter nascido para ajudar pessoas.</p></div>
      <div class="clause"><span class="clause-num">§ 5º</span><p>O CONTRATANTE se compromete a aparecer nos momentos importantes: provas, plantões difíceis, dias ruins e especialmente às 3 da manhã quando a cabeça não para. <strong>Sempre presente.</strong></p></div>
      <div class="clause"><span class="clause-num">§ 6º</span><p>O CONTRATANTE se obriga a fornecer, diariamente: <strong>amor, carinho, abraços, beijos,</strong> e pelo menos uma piada ruim por dia (cláusula irrevogável).</p></div>
      <div class="clause clause-final"><span class="clause-num">§ 7º</span><p>O presente contrato tem prazo de validade de: <strong>TEMPO INDETERMINADO.</strong><br>Ou, em linguagem simples: <em>para sempre.</em></p></div>
    </div>
    <div class="contract-signatures">
      <div class="sig-block">
        <span class="sig-name">Maria Eduarda</span>
        <div class="sig-underline"></div>
        <p class="sig-role">A mais linda (PARTE CONTRATADA)</p>
      </div>
      <div class="sig-heart">💛</div>
      <div class="sig-block">
        <span class="sig-name">Guilherme</span>
        <div class="sig-underline"></div>
        <p class="sig-role">O apaixonado (CONTRATANTE)</p>
      </div>
    </div>
    <div class="cat-celebration">
      <p class="cat-caption">🎉 CONTRATO APROVADO! 🎉</p>
    </div>
  </div>
</body>
</html>
    `);
    printWin.document.close();
    setTimeout(() => printWin.print(), 1200);
  });
})();

// ─── TULIPAS PARALLAX ─────────────────────────────────────────
(function initTulips() {
  const container = document.createElement("div");
  container.id = "tulips-parallax";
  container.setAttribute("aria-hidden", "true");
  document.body.prepend(container);
  
  const tulipSVG = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <!-- Caule e folhas -->
    <path d="M50 70 L50 100" stroke="#7CB342" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 90 Q30 85 25 60 Q35 80 50 90 Z" fill="#7CB342"/>
    <path d="M50 80 Q75 75 80 50 Q65 70 50 80 Z" fill="#7CB342"/>
    <!-- Pétala traseira central -->
    <path d="M30 45 C30 20 45 10 50 10 C55 10 70 20 70 45 L50 75 Z" fill="#FFCA28" stroke="#F5A623" stroke-width="1.5" stroke-linejoin="round"/>
    <!-- Pétala frontal esquerda -->
    <path d="M50 75 C15 75 15 35 20 15 C35 30 45 40 50 75 Z" fill="#FFD54F" stroke="#F5A623" stroke-width="1.5" stroke-linejoin="round"/>
    <!-- Pétala frontal direita -->
    <path d="M50 75 C85 75 85 35 80 15 C65 30 55 40 50 75 Z" fill="#FFE082" stroke="#F5A623" stroke-width="1.5" stroke-linejoin="round"/>
  </svg>`;

  for(let i = 0; i < 20; i++) {
    const el = document.createElement("div");
    el.className = "tulip-particle";
    el.innerHTML = tulipSVG;
    
    const startX = Math.random() * 100;
    const startY = Math.random() * 100;
    const scale = 0.5 + Math.random() * 0.7;
    const speed = 0.15 + Math.random() * 0.35;
    const rotation = (Math.random() - 0.5) * 45;
    
    el.style.left = startX + "vw";
    el.style.top = startY + "vh";
    el.style.setProperty('--speed', speed);
    el.style.setProperty('--scale', scale);
    el.style.setProperty('--rot', rotation + "deg");
    
    el.style.transform = `translateY(0px) scale(${scale}) rotate(${rotation}deg)`;
    container.appendChild(el);
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        document.querySelectorAll('.tulip-particle').forEach(el => {
          const speed = parseFloat(el.style.getPropertyValue('--speed'));
          const scale = el.style.getPropertyValue('--scale');
          const rot = el.style.getPropertyValue('--rot');
          el.style.transform = `translateY(${scrolled * speed * -1}px) scale(${scale}) rotate(${rot})`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();
