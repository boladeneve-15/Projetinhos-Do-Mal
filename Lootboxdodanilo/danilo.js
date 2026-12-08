// =========================================================================
// LOOTBOX DO DANILO — ENGINE COMPLETA (CHAOS DROP + DANILODEX + AUDIO + LOJA)
// =========================================================================

const STORAGE_KEY = "lootbox_danilo_save_v2";
const CUSTOM_DATA_KEY = "lootbox_danilo_custom_cards_v2";

// Mapa opcional de imagens embutidas (usado na versão Standalone arquivo único)
const EMBEDDED_ASSETS = window.DANILO_EMBEDDED_ASSETS || null;

function getAssetUrl(filename) {
  if (EMBEDDED_ASSETS && EMBEDDED_ASSETS[filename]) {
    return EMBEDDED_ASSETS[filename];
  }
  return filename;
}

// Estado persistente do jogador
let save = {
  moedas: 100,
  caixasAbertas: 0,
  pity: 0,
  colecao: {},      // { "danilo-01": count }
  historico: [],    // últimos 20 drops
  somAtivo: true
};

// Catálogo editável de Danilos
let danilos = [];

// Estado da caixa atual
let caixaAtual = TIPOS_CAIXA.normal;
let contador = 1;           // 1 até 4 toques
let nivelAtual = 0;         // índice em RARIDADES
let visualEspecial = null;  // usado para caixa Demoníaca/Ômega inicial
let bloqueado = false;
let filtroDex = "todos";
let modoEditor = false;
let cartaModalAtual = null;

// ---- Web Audio API (Efeitos Sonoros Sintetizados — zero arquivos externos!) ----
let audioCtx = null;

function ensureAudio() {
  if (!save.somAtivo) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, duration, type = "triangle", gainVal = 0.16, delay = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.exponentialRampToValueAtTime(gainVal, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

function sfxTap(step) {
  const base = 220 + step * 55;
  playTone(base, 0.11, "triangle", 0.18, 0);
  playTone(base * 1.5, 0.08, "sine", 0.10, 0.03);
}

function sfxUpgrade(level, mega = false) {
  const notes = mega
    ? [392, 523.25, 659.25, 783.99, 1046.5]
    : [330 + level * 45, 440 + level * 55, 587 + level * 65];
  notes.forEach((n, idx) => {
    playTone(n, 0.18, "sawtooth", 0.10, idx * 0.055);
    playTone(n * 2, 0.14, "sine", 0.08, idx * 0.055);
  });
}

function sfxReveal(rarityId) {
  if (rarityId >= 4) {
    // Fanfarra épica Lendária / Ultra / Demoníaca / Ômega
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      playTone(n, 0.55, "triangle", 0.13, idx * 0.045);
      playTone(n * 0.5, 0.6, "sine", 0.10, idx * 0.045);
    });
  } else if (rarityId >= 2) {
    [349.23, 440, 523.25, 698.46].forEach((n, idx) => {
      playTone(n, 0.34, "triangle", 0.13, idx * 0.05);
    });
  } else {
    [293.66, 369.99, 440].forEach((n, idx) => {
      playTone(n, 0.25, "sine", 0.14, idx * 0.05);
    });
  }
}

// ---- Sistema de Partículas Canvas ----
const canvas = document.getElementById("particles-canvas");
const ctx2d = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function spawnParticles(x, y, color, count = 24, speed = 7) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const mag = (0.35 + Math.random() * 0.95) * speed;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag - 1.5,
      size: 4 + Math.random() * 6,
      color: color === "rainbow"
        ? `hsl(${Math.floor(Math.random() * 360)}, 95%, 62%)`
        : color,
      alpha: 1,
      decay: 0.016 + Math.random() * 0.02,
      gravity: 0.16,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.22
    });
  }
}

function animateParticles() {
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.rot += p.vrot;
    p.alpha -= p.decay;
    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }
    ctx2d.save();
    ctx2d.globalAlpha = p.alpha;
    ctx2d.translate(p.x, p.y);
    ctx2d.rotate(p.rot);
    ctx2d.fillStyle = p.color;
    ctx2d.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.72);
    ctx2d.restore();
  }
  requestAnimationFrame(animateParticles);
}
animateParticles();

// ---- Persistência ----
function carregarDados() {
  try {
    const savedRaw = localStorage.getItem(STORAGE_KEY);
    if (savedRaw) {
      const parsed = JSON.parse(savedRaw);
      save = { ...save, ...parsed };
    }
  } catch (e) {
    console.warn("Não foi possível carregar save:", e);
  }

  try {
    const customRaw = localStorage.getItem(CUSTOM_DATA_KEY);
    if (customRaw) {
      danilos = JSON.parse(customRaw);
    } else {
      danilos = JSON.parse(JSON.stringify(DANILOS_PADRAO));
    }
  } catch (e) {
    danilos = JSON.parse(JSON.stringify(DANILOS_PADRAO));
  }
}

function salvarProgresso() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch (e) {}
}

function salvarDanilosCustom() {
  try {
    localStorage.setItem(CUSTOM_DATA_KEY, JSON.stringify(danilos));
  } catch (e) {}
}

// ---- Toast ----
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

// ---- UI Updates ----
function atualizarHUD() {
  const unicos = Object.keys(save.colecao).filter(id => save.colecao[id] > 0).length;
  document.getElementById("hud-coins").textContent = save.moedas;
  document.getElementById("hud-dex").textContent = `${unicos}/${danilos.length}`;
  document.getElementById("hud-opens").textContent = save.caixasAbertas;
  document.getElementById("btn-sound").textContent = save.somAtivo ? "🔊" : "🔇";

  const pityPct = Math.min(100, (save.pity / 10) * 100);
  document.getElementById("pity-fill").style.width = `${pityPct}%`;
  document.getElementById("pity-label").textContent =
    save.pity >= 9 ? "PRÓXIMA ÉPICO+!" : `Garantia ${save.pity}/10`;
  document.getElementById("active-box-label").textContent = caixaAtual.nome;
}

function aplicarTemaRaridade(rarityId, animarBanner = false) {
  const r = RARIDADES[rarityId] || RARIDADES[0];
  const root = document.documentElement;
  root.style.setProperty("--rarity-color", r.cor);
  root.style.setProperty("--rarity-light", r.corClara);
  root.style.setProperty("--rarity-dark", r.corEscura);
  root.style.setProperty("--bg-1", r.bg1);
  root.style.setProperty("--bg-2", r.bg2);

  const arenaBg = document.getElementById("arena-bg");
  arenaBg.classList.toggle("rainbow", !!r.arcoIris);

  const img = document.getElementById("imagem-dinamica");
  img.src = getAssetUrl(r.imagem);
  img.classList.toggle("pixelado", !!r.pixelado);

  const banner = document.getElementById("rarity-banner");
  banner.textContent = r.nome;
  if (animarBanner) {
    banner.classList.remove("pop");
    void banner.offsetWidth;
    banner.classList.add("pop");
  }

  renderTierLadder(rarityId);
}

function renderTierLadder(rarityId) {
  const ladder = document.getElementById("tier-ladder");
  const baseTiers = RARIDADES.slice(0, 6);
  const extras = rarityId >= 6 ? [RARIDADES[rarityId]] : [];
  const lista = [...baseTiers, ...extras];

  ladder.innerHTML = lista.map(t => {
    const isCurrent = t.id === rarityId;
    const isReached = t.id <= rarityId && (rarityId < 6 || t.id === rarityId || t.id <= 5);
    return `<span class="tier-dot ${isReached ? "reached" : ""} ${isCurrent ? "current" : ""}" style="--dot-color:${t.cor}">${t.nome}</span>`;
  }).join("");
}

function mostrarFeedback(texto, cor) {
  const fb = document.getElementById("floating-feedback");
  fb.textContent = texto;
  fb.style.color = cor || "#ffffff";
  fb.classList.remove("show");
  void fb.offsetWidth;
  fb.classList.add("show");
}

function dispararFlash() {
  const fl = document.getElementById("screen-flash");
  fl.classList.remove("active");
  void fl.offsetWidth;
  fl.classList.add("active");
}

function dispararShockwave() {
  const sw = document.getElementById("drop-shockwave");
  sw.classList.remove("boom");
  void sw.offsetWidth;
  sw.classList.add("boom");
}

// ---- Mapeamento das 4 bolinhas (fiel ao original: apaga da direita pra esquerda!) ----
function getBolinhas() {
  return {
    1: document.getElementById("bolinhapreta4"),
    2: document.getElementById("bolinhapreta3"),
    3: document.getElementById("bolinhapreta2"),
    4: document.getElementById("bolinhapreta1")
  };
}

// ---- Função Principal star() — preservada e turbinada! ----
function star() {
  if (bloqueado) return;

  const img = document.getElementById("imagem-dinamica");
  const rect = img.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  const bolinhas = getBolinhas();
  if (bolinhas[contador]) {
    bolinhas[contador].className = "bolinhaspretas";
  }

  // Calcula upgrade sem nunca regredir
  let subiu = 0;
  let mutou = false;

  if (nivelAtual < 5) {
    // Pequeno bônus progressivo se ainda não upou nos toques anteriores
    const bonusSorte = (contador - 1) * 0.04;
    const roll = Math.random();
    if (roll < caixaAtual.chanceMegaUpgrade && nivelAtual <= 3) {
      nivelAtual = Math.min(5, nivelAtual + 2);
      subiu = 2;
    } else if (roll < caixaAtual.chanceUpgrade + bonusSorte) {
      nivelAtual = Math.min(5, nivelAtual + 1);
      subiu = 1;
    }
  }

  // No 4º toque, checa chance de Mutação Secreta (Demoníaco / Nova Ômega!)
  if (contador === 4) {
    const rollMut = Math.random();
    if (nivelAtual >= 4 && rollMut < caixaAtual.chanceOmega) {
      nivelAtual = 7; // Nova Ômega!
      mutou = true;
    } else if (nivelAtual >= 3 && rollMut < caixaAtual.chanceOmega + caixaAtual.chanceDemoniaco) {
      nivelAtual = 6; // Demoníaco!
      mutou = true;
    }
  }

  // Atualiza visual e animações
  const rAtual = RARIDADES[nivelAtual];
  aplicarTemaRaridade(nivelAtual, subiu > 0 || mutou);

  if (mutou) {
    dispararFlash();
    dispararShockwave();
    sfxUpgrade(nivelAtual, true);
    mostrarFeedback(nivelAtual === 7 ? "✨ ASCENSÃO ÔMEGA!! ✨" : "🔥 CORRUPÇÃO DEMONÍACA!! 🔥", rAtual.corClara);
    spawnParticles(cx, cy, rAtual.arcoIris ? "rainbow" : rAtual.cor, 48, 10);
  } else if (subiu === 2) {
    dispararFlash();
    dispararShockwave();
    sfxUpgrade(nivelAtual, true);
    mostrarFeedback("⚡ MEGA UPGRADE! ↑↑", "#fde047");
    spawnParticles(cx, cy, rAtual.arcoIris ? "rainbow" : rAtual.cor, 36, 9);
  } else if (subiu === 1) {
    dispararShockwave();
    sfxUpgrade(nivelAtual, false);
    mostrarFeedback("UPGRADE! ↑", rAtual.corClara);
    spawnParticles(cx, cy, rAtual.arcoIris ? "rainbow" : rAtual.cor, 26, 7.5);
  } else {
    sfxTap(contador);
    mostrarFeedback(`TOQUE ${contador}/4`, "rgba(255,255,255,0.85)");
    spawnParticles(cx, cy, rAtual.cor, 12, 5);
  }

  // Animação da imagem
  img.classList.remove("hit", "rodando", "explodindo");
  void img.offsetWidth;
  if (subiu > 0 || mutou) {
    img.classList.add("rodando");
  } else {
    img.classList.add("hit");
  }

  const restantes = 4 - contador;
  document.getElementById("tap-hint").textContent =
    restantes > 0
      ? `Toque mais ${restantes}x para abrir!`
      : "ABRINDO CHAOS DROP...";

  // 4º e último clique: explode e revela o Danilo sorteado!
  if (contador === 4) {
    bloqueado = true;
    setTimeout(() => {
      img.classList.remove("hit", "rodando");
      img.classList.add("explodindo");
      dispararFlash();
      spawnParticles(cx, cy, rAtual.arcoIris ? "rainbow" : rAtual.cor, 75, 12);
      setTimeout(() => {
        const premio = sortearDaniloPorRaridade(nivelAtual);
        registrarPremio(premio);
        abrirModalRevelacao(premio);
      }, 360);
    }, 340);
    return;
  }

  contador++;
}

function sortearDaniloPorRaridade(rarityId) {
  let candidatos = danilos.filter(d => d.raridade === rarityId);
  // Fallback se o usuário editou raridades e alguma ficou vazia
  if (candidatos.length === 0) {
    for (let dist = 1; dist < RARIDADES.length; dist++) {
      const abaixo = danilos.filter(d => d.raridade === rarityId - dist);
      const acima = danilos.filter(d => d.raridade === rarityId + dist);
      candidatos = abaixo.length ? abaixo : acima;
      if (candidatos.length) break;
    }
  }
  if (candidatos.length === 0) candidatos = danilos;
  return candidatos[Math.floor(Math.random() * candidatos.length)];
}

function registrarPremio(danilo) {
  const jaTinha = save.colecao[danilo.id] || 0;
  save.colecao[danilo.id] = jaTinha + 1;
  save.caixasAbertas += 1;

  const r = RARIDADES[danilo.raridade] || RARIDADES[0];
  let moedasGanhas = 10; // bônus base por abrir caixa
  if (jaTinha > 0) {
    moedasGanhas += r.moedasDuplicada;
  } else {
    moedasGanhas += Math.round(r.moedasDuplicada * 0.5);
  }
  save.moedas += moedasGanhas;

  // Atualiza Pity (reseta se tirou Épico ou maior)
  if (danilo.raridade >= 2) {
    save.pity = 0;
  } else {
    save.pity = Math.min(10, save.pity + 1);
  }

  save.historico.unshift({
    id: danilo.id,
    nome: danilo.nome,
    raridade: danilo.raridade,
    ts: Date.now()
  });
  if (save.historico.length > 25) save.historico.pop();

  salvarProgresso();
  atualizarHUD();

  return { isNovo: jaTinha === 0, copias: jaTinha + 1, moedasGanhas };
}

// Guarda último meta de ganho para mostrar na revelação
let ultimoResultadoMeta = null;

function abrirModalRevelacao(danilo, somenteVisualizar = false) {
  cartaModalAtual = danilo;
  const r = RARIDADES[danilo.raridade] || RARIDADES[0];
  const card = document.getElementById("reveal-card");
  card.style.setProperty("--card-color", r.cor);
  card.style.setProperty("--card-light", r.corClara);
  card.classList.toggle("rainbow-card", !!r.arcoIris);

  const copias = save.colecao[danilo.id] || 1;
  const statusPill = document.getElementById("reveal-status-pill");
  if (somenteVisualizar) {
    statusPill.textContent = `NA COLEÇÃO · x${copias}`;
    statusPill.className = "reveal-status-pill dup";
  } else {
    sfxReveal(danilo.raridade);
    if (copias === 1) {
      statusPill.textContent = `✨ NOVO DANILO! (+${10 + Math.round(r.moedasDuplicada * 0.5)} 🪙)`;
      statusPill.className = "reveal-status-pill";
    } else {
      statusPill.textContent = `CÓPIA #${copias} · +${10 + r.moedasDuplicada} 🪙`;
      statusPill.className = "reveal-status-pill dup";
    }
  }

  document.getElementById("card-rarity-tag").textContent = r.nome;
  document.getElementById("card-power").textContent = `⚡ ${danilo.poder}`;
  const photo = document.getElementById("card-photo");
  photo.src = getAssetUrl(danilo.imagem);
  photo.classList.remove("fit-full");
  document.getElementById("fit-toggle-btn").textContent = "Ver inteira";
  document.getElementById("card-name").textContent = danilo.nome;
  document.getElementById("card-class").textContent = danilo.classe || "Professor";
  document.getElementById("card-quote").textContent = danilo.frase;

  document.getElementById("btn-reveal-continue").textContent =
    somenteVisualizar ? "Fechar" : "Abrir Outra Caixa!";

  document.getElementById("modal-reveal").classList.add("open");
}

function fecharModalRevelacao() {
  document.getElementById("modal-reveal").classList.remove("open");
  if (bloqueado) {
    // Volta para caixa normal após abrir uma caixa especial
    caixaAtual = TIPOS_CAIXA.normal;
    resetarJogo();
  }
}

function resetarJogo() {
  bloqueado = false;
  contador = 1;

  // Se atingiu Pity 10 na caixa normal, começa no Épico automaticamente!
  if (caixaAtual.id === "normal" && save.pity >= 10) {
    nivelAtual = 2;
    showToast("🌟 GARANTIA ATIVADA! Caixa começou no ÉPICO!");
  } else {
    nivelAtual = caixaAtual.nivelInicial;
  }

  const visualId = caixaAtual.forcarVisualInicial !== undefined
    ? caixaAtual.forcarVisualInicial
    : nivelAtual;

  const img = document.getElementById("imagem-dinamica");
  img.classList.remove("hit", "rodando", "explodindo");
  aplicarTemaRaridade(visualId, false);

  const bolinhas = getBolinhas();
  Object.values(bolinhas).forEach(b => {
    if (b) b.className = "bolinhas";
  });

  document.getElementById("tap-hint").textContent = "Toque no Chaos Drop (4 tentativas)";
  atualizarHUD();
}

// ---- Inclinação Holográfica 3D na Carta ----
const revealCard = document.getElementById("reveal-card");
revealCard.addEventListener("mousemove", (e) => {
  const rect = revealCard.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  revealCard.style.transform = `perspective(700px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
});
revealCard.addEventListener("mouseleave", () => {
  revealCard.style.transform = "perspective(700px) rotateY(0deg) rotateX(0deg)";
});

// ---- Abrir 5x Rápido ----
function abrirCincoX() {
  if (bloqueado) return;
  const resultados = [];
  let totalMoedas = 0;

  for (let i = 0; i < 5; i++) {
    let nivel = (save.pity >= 10) ? 2 : 0;
    for (let t = 1; t <= 4; t++) {
      if (nivel < 5) {
        const roll = Math.random();
        if (roll < TIPOS_CAIXA.normal.chanceMegaUpgrade && nivel <= 3) {
          nivel = Math.min(5, nivel + 2);
        } else if (roll < TIPOS_CAIXA.normal.chanceUpgrade + (t - 1) * 0.04) {
          nivel = Math.min(5, nivel + 1);
        }
      }
      if (t === 4) {
        const rm = Math.random();
        if (nivel >= 4 && rm < TIPOS_CAIXA.normal.chanceOmega) nivel = 7;
        else if (nivel >= 3 && rm < TIPOS_CAIXA.normal.chanceOmega + TIPOS_CAIXA.normal.chanceDemoniaco) nivel = 6;
      }
    }
    const danilo = sortearDaniloPorRaridade(nivel);
    const meta = registrarPremio(danilo);
    totalMoedas += meta.moedasGanhas;
    resultados.push({ danilo, meta });
  }

  const maxRaridade = Math.max(...resultados.map(r => r.danilo.raridade));
  sfxReveal(maxRaridade);
  dispararFlash();
  spawnParticles(window.innerWidth / 2, window.innerHeight / 2, "rainbow", 65, 11);

  const grid = document.getElementById("multi-grid");
  grid.innerHTML = resultados.map(({ danilo, meta }) => {
    const r = RARIDADES[danilo.raridade] || RARIDADES[0];
    return `
      <div class="dex-item" style="--item-color:${r.cor}" onclick="verDaniloPorId('${danilo.id}')">
        <div class="dex-thumb-wrap">
          <img class="dex-thumb" src="${getAssetUrl(danilo.imagem)}" alt="${danilo.nome}" />
          <span class="dex-count-badge">${meta.isNovo ? "NOVO!" : `+${meta.moedasGanhas}🪙`}</span>
        </div>
        <div class="dex-name">${danilo.nome}</div>
        <div class="dex-tier">${r.nome}</div>
      </div>
    `;
  }).join("");

  document.getElementById("multi-summary").textContent =
    `Você abriu 5 Chaos Drops e ganhou +${totalMoedas} Danilocoins!`;
  document.getElementById("modal-multi").classList.add("open");
  resetarJogo();
}

// ---- Danilodex (Álbum + Editor) ----
function abrirDanilodex() {
  modoEditor = false;
  renderDanilodex();
  document.getElementById("modal-dex").classList.add("open");
}

function renderDanilodex() {
  const unicos = Object.keys(save.colecao).filter(id => save.colecao[id] > 0).length;
  document.getElementById("dex-title").textContent = `📖 Danilodex (${unicos}/${danilos.length})`;
  document.getElementById("btn-toggle-editor").textContent =
    modoEditor ? "👀 Ver Álbum" : "✏️ Editar Nomes";

  const toolbar = document.getElementById("dex-filters");
  const content = document.getElementById("dex-body");

  if (modoEditor) {
    toolbar.innerHTML = `
      <button class="small-btn accent" onclick="exportarDanilosJS()">💾 Baixar danilos-data.js</button>
      <button class="small-btn danger" onclick="restaurarPadraoDanilos()">↺ Restaurar Padrão</button>
    `;
    content.innerHTML = `
      <p style="margin:0 0 10px;font-size:0.8rem;color:#94a3b8;">
        Personalize o nome, raridade e frase de cada foto! As alterações salvam automaticamente no navegador e você pode baixar o arquivo <b>danilos-data.js</b> pronto pro GitHub.
      </p>
      <div class="editor-list">
        ${danilos.map((d, idx) => `
          <div class="editor-row">
            <img src="${getAssetUrl(d.imagem)}" alt="${d.nome}" />
            <div class="editor-fields">
              <input type="text" value="${escapeHtml(d.nome)}" onchange="editarCampo(${idx}, 'nome', this.value)" placeholder="Nome do Danilo" />
              <select onchange="editarCampo(${idx}, 'raridade', Number(this.value))">
                ${RARIDADES.map(r => `<option value="${r.id}" ${d.raridade === r.id ? "selected" : ""}>${r.nome}</option>`).join("")}
              </select>
              <input class="full" type="text" value="${escapeHtml(d.frase)}" onchange="editarCampo(${idx}, 'frase', this.value)" placeholder="Frase de efeito" />
            </div>
          </div>
        `).join("")}
      </div>
    `;
    return;
  }

  // Modo Álbum normal
  toolbar.innerHTML = `
    <div class="filter-pills">
      <button class="filter-pill ${filtroDex === "todos" ? "active" : ""}" onclick="setFiltroDex('todos')">Todos (${danilos.length})</button>
      ${RARIDADES.map(r => {
        const qtd = danilos.filter(d => d.raridade === r.id).length;
        if (!qtd) return "";
        return `<button class="filter-pill ${filtroDex === r.id ? "active" : ""}" onclick="setFiltroDex(${r.id})">${r.nome} (${qtd})</button>`;
      }).join("")}
    </div>
  `;

  const filtrados = filtroDex === "todos"
    ? danilos
    : danilos.filter(d => d.raridade === filtroDex);

  content.innerHTML = `
    <div class="dex-grid">
      ${filtrados.map(d => {
        const count = save.colecao[d.id] || 0;
        const unlocked = count > 0;
        const r = RARIDADES[d.raridade] || RARIDADES[0];
        return `
          <div class="dex-item ${unlocked ? "" : "locked"}" style="--item-color:${r.cor}" onclick="${unlocked ? `verDaniloPorId('${d.id}')` : `showToast('Abra mais caixas para desbloquear!')`}">
            <div class="dex-thumb-wrap">
              <img class="dex-thumb" src="${getAssetUrl(d.imagem)}" alt="${unlocked ? d.nome : 'Bloqueado'}" />
              ${unlocked
                ? `<span class="dex-count-badge">x${count}</span>`
                : `<div class="dex-lock-icon">?</div>`}
            </div>
            <div class="dex-name">${unlocked ? d.nome : "??? (Bloqueado)"}</div>
            <div class="dex-tier">${r.nome}</div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function setFiltroDex(f) {
  filtroDex = f;
  renderDanilodex();
}

function toggleEditorDex() {
  modoEditor = !modoEditor;
  renderDanilodex();
}

function editarCampo(idx, campo, valor) {
  if (!danilos[idx]) return;
  danilos[idx][campo] = valor;
  salvarDanilosCustom();
  showToast("Carta atualizada!");
}

function restaurarPadraoDanilos() {
  danilos = JSON.parse(JSON.stringify(DANILOS_PADRAO));
  localStorage.removeItem(CUSTOM_DATA_KEY);
  renderDanilodex();
  showToast("Nomes e raridades padrão restaurados!");
}

function exportarDanilosJS() {
  const jsOut = `// Exportado pelo Editor da Lootbox do Danilo\nconst RARIDADES = ${JSON.stringify(RARIDADES, null, 2)};\n\nconst DANILOS_PADRAO = ${JSON.stringify(danilos, null, 2)};\n\nconst TIPOS_CAIXA = ${JSON.stringify(TIPOS_CAIXA, null, 2)};\n`;
  const blob = new Blob([jsOut], { type: "text/javascript;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "danilos-data.js";
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("danilos-data.js baixado!");
}

function verDaniloPorId(id) {
  const d = danilos.find(x => x.id === id);
  if (d) abrirModalRevelacao(d, true);
}

// ---- Loja de Caixas Especiais ----
function abrirLoja() {
  const grid = document.getElementById("shop-grid");
  const cards = [
    { tipo: TIPOS_CAIXA.epica, img: "Epic_Chaos_Drop.webp", cor: "#a855f7", desc: "Já começa no nível Épico com chance aumentada de Lendário e Ultra!" },
    { tipo: TIPOS_CAIXA.demoniaca, img: "Demonic_Drop.webp", cor: "#f97316", desc: "Invoca o Chaos Demoníaco! Começa no Mítico com 45% de virar Demoníaco!" },
    { tipo: TIPOS_CAIXA.omega, img: "Nova_Drop.webp", cor: "#e879f9", desc: "A caixa definitiva! Começa no Lendário com 45% de ascender ao Danilo Ômega!" }
  ];

  grid.innerHTML = cards.map(c => `
    <div class="shop-card" style="--shop-color:${c.cor}">
      <img src="${getAssetUrl(c.img)}" alt="${c.tipo.nome}" />
      <h4>${c.tipo.nome}</h4>
      <p>${c.desc}</p>
      <button class="shop-buy-btn" ${save.moedas < c.tipo.custo ? "disabled" : ""} onclick="comprarCaixa('${c.tipo.id}')">
        Equipar por ${c.tipo.custo} 🪙
      </button>
    </div>
  `).join("");

  document.getElementById("shop-coins-label").textContent = `Saldo: ${save.moedas} 🪙`;
  document.getElementById("modal-shop").classList.add("open");
}

function comprarCaixa(tipoId) {
  const tipo = TIPOS_CAIXA[tipoId];
  if (!tipo) return;
  if (save.moedas < tipo.custo) {
    showToast("Danilocoins insuficientes!");
    return;
  }
  save.moedas -= tipo.custo;
  salvarProgresso();
  caixaAtual = tipo;
  fecharModais();
  resetarJogo();
  showToast(`${tipo.nome} pronta! Toque para abrir!`);
}

// ---- Probabilidades & Histórico ----
function abrirInfo() {
  const oddsList = document.getElementById("odds-list");
  oddsList.innerHTML = RARIDADES.map(r => {
    const qtd = danilos.filter(d => d.raridade === r.id).length;
    const nota = r.id === 6
      ? "Mutação rara no 4º toque (Mítico+) ou Loja"
      : r.id === 7
        ? "Ascensão rara no 4º toque (Lendário+) ou Loja"
        : `Nível ${r.id} · +${r.moedasDuplicada} 🪙 por cópia`;
    return `
      <div class="odds-row" style="--row-color:${r.cor}">
        <div>
          <strong style="color:${r.corClara}">${r.nome}</strong>
          <div style="font-size:0.74rem;color:#94a3b8">${nota}</div>
        </div>
        <span style="font-weight:800">${qtd} Danilo(s)</span>
      </div>
    `;
  }).join("");
  document.getElementById("modal-info").classList.add("open");
}

function resetarSaveTotal() {
  if (!confirm("Zerar toda a sua coleção, moedas e histórico?")) return;
  localStorage.removeItem(STORAGE_KEY);
  save = { moedas: 100, caixasAbertas: 0, pity: 0, colecao: {}, historico: [], somAtivo: true };
  caixaAtual = TIPOS_CAIXA.normal;
  fecharModais();
  resetarJogo();
  showToast("Progresso zerado!");
}

function fecharModais() {
  document.querySelectorAll(".modal-overlay").forEach(m => m.classList.remove("open"));
}

function toggleSom() {
  save.somAtivo = !save.somAtivo;
  salvarProgresso();
  atualizarHUD();
  showToast(save.somAtivo ? "🔊 Som ativado" : "🔇 Som mutado");
}

function toggleFitPhoto() {
  const photo = document.getElementById("card-photo");
  const isFull = photo.classList.toggle("fit-full");
  document.getElementById("fit-toggle-btn").textContent = isFull ? "Preencher" : "Ver inteira";
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Atalho de teclado (Espaço / Enter) para jogar no PC com conforto!
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
  if (e.code === "Space" || e.code === "Enter") {
    const revealOpen = document.getElementById("modal-reveal").classList.contains("open");
    const anyOtherModal = Array.from(document.querySelectorAll(".modal-overlay"))
      .some(m => m.id !== "modal-reveal" && m.classList.contains("open"));
    if (anyOtherModal) return;
    e.preventDefault();
    if (revealOpen) fecharModalRevelacao();
    else star();
  } else if (e.code === "Escape") {
    fecharModais();
    if (bloqueado) {
      caixaAtual = TIPOS_CAIXA.normal;
      resetarJogo();
    }
  }
});

// Inicialização
carregarDados();
resetarJogo();
