const canvas = document.querySelector('#cardCanvas');
const ctx = canvas.getContext('2d');

const initialState = {
  template: 'arcano',
  rarity: 'comum',
  layout: 'standard',
  borderColor: 'auto',
  artImage: null,
  artName: '',
  artScale: 100,
  artX: 0,
  artY: 0,
  cardName: 'Nyx, Guardiã do Eclipse',
  cardType: 'Arcana · Sombria',
  cardLevel: '180',
  abilityName: 'Véu da Noite',
  abilityText: 'Uma vez por turno, reduza em 20 o ataque de uma carta adversária até o fim da rodada.',
  attackName: 'Eclipse Carmesim',
  attackPower: '90',
  weakness: 'Luz ×2',
  resistance: 'Trevas −20',
  flavorText: '“Onde a luz termina, sua lenda começa.”'
};

const state = { ...initialState };
const palettes = {
  arcano: { deep: '#14101f', mid: '#38213f', panel: '#21162b', ink: '#f8eef7', accent: '#e65f9e', glow: '#ff79b5' },
  prisma: { deep: '#101b2b', mid: '#17435a', panel: '#142d40', ink: '#effcff', accent: '#57d9d3', glow: '#9cfff7' },
  abismo: { deep: '#1b0c10', mid: '#54201f', panel: '#2d1317', ink: '#fff1eb', accent: '#ef7156', glow: '#ff9b71' },
  celestial: { deep: '#12142b', mid: '#34316a', panel: '#222448', ink: '#fff9e8', accent: '#dabb69', glow: '#fff0a0' },
  natureza: { deep: '#0d211d', mid: '#1d523d', panel: '#17382f', ink: '#effff5', accent: '#4dc687', glow: '#93efb8' },
  neon: { deep: '#090d19', mid: '#25204b', panel: '#121d32', ink: '#f9f5ff', accent: '#f34aad', glow: '#44e4e7' }
};
const rarities = {
  comum: { label: 'COMUM', color: '#b8c0ca', stars: '✦', tier: 1 },
  rara: { label: 'RARA', color: '#55b3ff', stars: '✦ ✦', tier: 2 },
  epica: { label: 'ÉPICA', color: '#c66cff', stars: '✦ ✦ ✦', tier: 3 },
  lendaria: { label: 'LENDÁRIA', color: '#ffd469', stars: '✦ ✦ ✦ ✦', tier: 4 },
  secreta: { label: 'SECRETA', color: '#fff3c4', stars: '✦ ✦ ✦ ✦ ✦', tier: 5 }
};

const fields = ['cardName', 'cardType', 'cardLevel', 'abilityName', 'abilityText', 'attackName', 'attackPower', 'weakness', 'resistance', 'flavorText'];
for (const id of fields) {
  const el = document.getElementById(id);
  el.addEventListener('input', () => { state[id] = el.value; render(); });
}

function roundedPath(c, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + radius, y);
  c.arcTo(x + w, y, x + w, y + h, radius);
  c.arcTo(x + w, y + h, x, y + h, radius);
  c.arcTo(x, y + h, x, y, radius);
  c.arcTo(x, y, x + w, y, radius);
  c.closePath();
}

function fillRound(c, x, y, w, h, r, fill) {
  roundedPath(c, x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}

function strokeRound(c, x, y, w, h, r, stroke, width = 1) {
  roundedPath(c, x, y, w, h, r);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.stroke();
}

function fitFont(c, text, maxWidth, startSize, minSize, weight = 700, family = 'Georgia') {
  let size = startSize;
  do {
    c.font = `${weight} ${size}px ${family}`;
    if (c.measureText(text).width <= maxWidth) break;
    size -= 2;
  } while (size > minSize);
  return size;
}

function wrapLines(c, text, maxWidth, maxLines = 3) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (c.measureText(next).width <= maxWidth || !line) line = next;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const visible = lines.slice(0, maxLines);
    let last = visible[maxLines - 1];
    while (last.length > 1 && c.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    visible[maxLines - 1] = `${last}…`;
    return visible;
  }
  return lines;
}

function drawTextBlock(c, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const lines = wrapLines(c, text, maxWidth, maxLines);
  lines.forEach((line, index) => c.fillText(line, x, y + index * lineHeight));
  return lines.length;
}

function drawDiamond(c, x, y, size, color, inner = true) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.PI / 4);
  c.fillStyle = color;
  c.fillRect(-size / 2, -size / 2, size, size);
  if (inner) {
    c.fillStyle = 'rgba(12,12,17,.72)';
    c.fillRect(-size / 5, -size / 5, size * .4, size * .4);
  }
  c.restore();
}

function drawPlaceholder(c, rect, palette) {
  const grad = c.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
  grad.addColorStop(0, palette.mid);
  grad.addColorStop(1, palette.deep);
  c.fillStyle = grad;
  c.fillRect(rect.x, rect.y, rect.w, rect.h);
  c.save();
  c.globalAlpha = .12;
  for (let i = -rect.h; i < rect.w + rect.h; i += 90) {
    c.strokeStyle = palette.glow;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(rect.x + i, rect.y);
    c.lineTo(rect.x + i + rect.h, rect.y + rect.h);
    c.stroke();
  }
  c.restore();
  c.textAlign = 'center';
  c.fillStyle = 'rgba(255,255,255,.62)';
  c.font = '700 25px system-ui, sans-serif';
  c.fillText('IMPORTE SUA ARTE', rect.x + rect.w / 2, rect.y + rect.h / 2 - 2);
  c.fillStyle = 'rgba(255,255,255,.34)';
  c.font = '500 17px system-ui, sans-serif';
  c.fillText('e arraste para posicionar', rect.x + rect.w / 2, rect.y + rect.h / 2 + 30);
  c.textAlign = 'left';
}

function drawArtwork(c, rect, multiplier) {
  c.save();
  roundedPath(c, rect.x, rect.y, rect.w, rect.h, 15 * multiplier);
  c.clip();
  if (!state.artImage) {
    drawPlaceholder(c, rect, palettes[state.template]);
    c.restore();
    return;
  }
  const img = state.artImage;
  const cover = Math.max(rect.w / img.naturalWidth, rect.h / img.naturalHeight);
  const zoom = cover * (state.artScale / 100);
  const dw = img.naturalWidth * zoom;
  const dh = img.naturalHeight * zoom;
  const dx = rect.x + (rect.w - dw) / 2 + (state.artX / 100) * rect.w;
  const dy = rect.y + (rect.h - dh) / 2 + (state.artY / 100) * rect.h;
  c.drawImage(img, dx, dy, dw, dh);
  const shade = c.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  shade.addColorStop(.58, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,.27)');
  c.fillStyle = shade;
  c.fillRect(rect.x, rect.y, rect.w, rect.h);
  c.restore();
}

function drawCard(target, width, height) {
  const c = target;
  const m = width / 1050;
  const S = value => value * m;
  const palette = palettes[state.template];
  const rarity = rarities[state.rarity];
  const borderColor = state.borderColor === 'auto' ? rarity.color : state.borderColor;
  const isFullArt = state.layout === 'fullart';
  c.clearRect(0, 0, width, height);

  c.save();
  roundedPath(c, S(10), S(10), S(1030), S(1480), S(50));
  c.clip();
  const bg = c.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, palette.mid);
  bg.addColorStop(.48, palette.deep);
  bg.addColorStop(1, '#08080c');
  c.fillStyle = bg;
  c.fillRect(0, 0, width, height);

  c.save();
  c.globalAlpha = .045 + rarity.tier * .025;
  c.strokeStyle = rarity.color;
  c.lineWidth = S(2);
  for (let r = 100; r < 900; r += 82) {
    c.beginPath(); c.arc(width / 2, S(470), S(r), 0, Math.PI * 2); c.stroke();
  }
  c.restore();

  if (rarity.tier >= 3) {
    const holo = c.createLinearGradient(0, 0, width, height);
    holo.addColorStop(0, 'rgba(255,90,180,.10)');
    holo.addColorStop(.35, 'rgba(90,230,255,.06)');
    holo.addColorStop(.7, 'rgba(255,218,92,.09)');
    holo.addColorStop(1, 'rgba(170,90,255,.08)');
    if (state.rarity === 'secreta') {
      holo.addColorStop(.16, 'rgba(255,232,92,.10)');
      holo.addColorStop(.55, 'rgba(100,255,190,.08)');
      holo.addColorStop(.84, 'rgba(130,105,255,.10)');
    }
    c.fillStyle = holo; c.fillRect(0, 0, width, height);
  }

  fillRound(c, S(34), S(34), S(982), S(1432), S(38), 'rgba(8,8,12,.42)');
  c.save();
  c.shadowColor = rarity.tier >= 2 ? rarity.color : 'transparent';
  c.shadowBlur = S(Math.max(0, rarity.tier - 1) * 7);
  strokeRound(c, S(28), S(28), S(994), S(1444), S(42), borderColor, S(7 + rarity.tier));
  c.restore();
  strokeRound(c, S(46), S(46), S(958), S(1408), S(30), 'rgba(255,255,255,.18)', S(2));
  strokeRound(c, S(56), S(56), S(938), S(1388), S(25), borderColor, S(3));

  c.fillStyle = palette.ink;
  const name = state.cardName || 'Sem nome';
  fitFont(c, name, S(710), S(50), S(28), 700, 'Georgia');
  c.fillText(name, S(76), S(140));
  c.textAlign = 'right';
  c.fillStyle = rarity.color;
  c.font = `800 ${S(24)}px system-ui, sans-serif`;
  c.fillText(state.cardLevel || '—', S(958), S(122));
  c.fillStyle = 'rgba(255,255,255,.58)';
  c.font = `700 ${S(12)}px system-ui, sans-serif`;
  c.fillText('PODER', S(958), S(143));
  c.textAlign = 'left';

  const artRect = isFullArt
    ? { x: S(72), y: S(165), w: S(906), h: S(1190) }
    : { x: S(72), y: S(185), w: S(906), h: S(610) };
  drawArtwork(c, artRect, m);
  strokeRound(c, artRect.x, artRect.y, artRect.w, artRect.h, S(15), borderColor, S(isFullArt ? 3 : 5));
  strokeRound(c, artRect.x + S(9), artRect.y + S(9), artRect.w - S(18), artRect.h - S(18), S(10), 'rgba(255,255,255,.25)', S(2));

  if (isFullArt) {
    const artShade = c.createLinearGradient(0, S(700), 0, S(1370));
    artShade.addColorStop(0, 'rgba(3,3,8,.05)');
    artShade.addColorStop(1, 'rgba(3,3,8,.68)');
    c.fillStyle = artShade;
    c.fillRect(S(73), S(690), S(904), S(664));
    fillRound(c, S(91), S(184), S(118), S(34), S(15), 'rgba(5,5,9,.74)');
    c.fillStyle = borderColor;
    c.font = `800 ${S(12)}px system-ui, sans-serif`;
    c.fillText('FULL ART', S(111), S(206));
  }

  fillRound(c, S(72), S(813), S(906), S(42), S(18), 'rgba(5,5,9,.76)');
  c.fillStyle = palette.glow;
  c.font = `800 ${S(15)}px system-ui, sans-serif`;
  c.letterSpacing = `${S(1.2)}px`;
  c.fillText((state.cardType || 'SEM TIPO').toUpperCase(), S(94), S(840));
  c.letterSpacing = '0px';
  c.textAlign = 'right';
  c.fillStyle = rarity.color;
  c.font = `700 ${S(14)}px system-ui, sans-serif`;
  c.fillText(`${rarity.stars}  ${rarity.label}`, S(956), S(840));
  c.textAlign = 'left';

  fillRound(c, S(72), S(874), S(906), S(214), S(18), isFullArt ? 'rgba(8,8,13,.66)' : 'rgba(255,255,255,.055)');
  strokeRound(c, S(72), S(874), S(906), S(214), S(18), 'rgba(255,255,255,.11)', S(2));
  drawDiamond(c, S(112), S(924), S(24), palette.glow);
  c.fillStyle = palette.ink;
  c.font = `700 ${S(26)}px Georgia, serif`;
  c.fillText(state.abilityName || 'Habilidade', S(146), S(933));
  c.fillStyle = 'rgba(255,255,255,.73)';
  c.font = `500 ${S(21)}px system-ui, sans-serif`;
  drawTextBlock(c, state.abilityText, S(104), S(985), S(822), S(31), 3);

  const attackGrad = c.createLinearGradient(S(72), 0, S(978), 0);
  attackGrad.addColorStop(0, isFullArt ? 'rgba(8,8,13,.72)' : 'rgba(255,255,255,.08)');
  attackGrad.addColorStop(.5, `${borderColor}66`);
  attackGrad.addColorStop(1, isFullArt ? 'rgba(8,8,13,.72)' : 'rgba(255,255,255,.08)');
  fillRound(c, S(72), S(1110), S(906), S(126), S(18), attackGrad);
  strokeRound(c, S(72), S(1110), S(906), S(126), S(18), borderColor, S(2));
  drawDiamond(c, S(116), S(1173), S(31), rarity.color);
  c.fillStyle = palette.ink;
  fitFont(c, state.attackName || 'Ataque', S(620), S(30), S(20), 700, 'Georgia');
  c.fillText(state.attackName || 'Ataque', S(158), S(1184));
  c.textAlign = 'right';
  c.fillStyle = rarity.color;
  c.font = `800 ${S(44)}px system-ui, sans-serif`;
  c.fillText(state.attackPower || '0', S(932), S(1188));
  c.textAlign = 'left';

  const miniY = S(1260);
  fillRound(c, S(72), miniY, S(438), S(72), S(14), 'rgba(0,0,0,.26)');
  fillRound(c, S(530), miniY, S(448), S(72), S(14), 'rgba(0,0,0,.26)');
  c.fillStyle = 'rgba(255,255,255,.42)';
  c.font = `800 ${S(11)}px system-ui, sans-serif`;
  c.fillText('FRAQUEZA', S(94), S(1285));
  c.fillText('RESISTÊNCIA', S(552), S(1285));
  c.fillStyle = palette.ink;
  c.font = `700 ${S(19)}px system-ui, sans-serif`;
  c.fillText(state.weakness || '—', S(94), S(1315));
  c.fillText(state.resistance || '—', S(552), S(1315));

  c.fillStyle = 'rgba(255,255,255,.60)';
  c.font = `italic ${S(17)}px Georgia, serif`;
  drawTextBlock(c, state.flavorText, S(78), S(1381), S(790), S(24), 2);
  c.textAlign = 'right';
  c.fillStyle = rarity.color;
  c.font = `800 ${S(13)}px system-ui, sans-serif`;
  c.fillText('KAMISUKE CARD GAMES', S(972), S(1418));
  c.textAlign = 'left';

  const cornerSize = 10 + rarity.tier * 2;
  for (const [x, y] of [[65,65],[985,65],[65,1435],[985,1435]]) drawDiamond(c, S(x), S(y), S(cornerSize), rarity.color, false);
  c.textAlign = 'center';
  c.fillStyle = rarity.color;
  c.font = `800 ${S(10 + rarity.tier)}px system-ui, sans-serif`;
  c.fillText(`${rarity.stars}  ${rarity.label}`, S(525), S(1451));
  c.textAlign = 'left';
  c.restore();
}

function render() { drawCard(ctx, canvas.width, canvas.height); }

const uploadZone = document.querySelector('#uploadZone');
const artInput = document.querySelector('#artInput');
const adjustments = document.querySelector('#artAdjustments');
function openPicker() { artInput.click(); }
uploadZone.addEventListener('click', openPicker);
uploadZone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPicker(); } });
for (const eventName of ['dragenter', 'dragover']) uploadZone.addEventListener(eventName, e => { e.preventDefault(); uploadZone.classList.add('dragover'); });
for (const eventName of ['dragleave', 'drop']) uploadZone.addEventListener(eventName, e => { e.preventDefault(); uploadZone.classList.remove('dragover'); });
uploadZone.addEventListener('drop', e => { const file = e.dataTransfer.files?.[0]; if (file) loadArt(file); });
artInput.addEventListener('change', () => { if (artInput.files?.[0]) loadArt(artInput.files[0]); });

function loadArt(file) {
  if (!file.type.startsWith('image/')) return showToast('Formato não aceito', 'Use uma imagem PNG, JPG ou WEBP.');
  if (file.size > 20 * 1024 * 1024) return showToast('Imagem muito grande', 'Escolha um arquivo com até 20 MB.');
  const reader = new FileReader();
  reader.onload = () => {
    const image = new Image();
    image.onload = () => {
      state.artImage = image;
      state.artName = file.name;
      state.artScale = 100; state.artX = 0; state.artY = 0;
      document.querySelector('#uploadTitle').textContent = file.name;
      document.querySelector('#uploadSubtitle').textContent = `${image.naturalWidth} × ${image.naturalHeight} px`;
      adjustments.classList.add('visible');
      syncRanges();
      render();
    };
    image.onerror = () => showToast('Não foi possível abrir', 'Tente outra imagem.');
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function bindRange(id, key, outputId, format = value => value) {
  const input = document.getElementById(id);
  input.addEventListener('input', () => {
    state[key] = Number(input.value);
    document.getElementById(outputId).textContent = format(input.value);
    render();
  });
}
bindRange('scaleRange', 'artScale', 'scaleOutput', value => `${value}%`);
bindRange('xRange', 'artX', 'xOutput');
bindRange('yRange', 'artY', 'yOutput');
function syncRanges() {
  const values = [['scaleRange', state.artScale, 'scaleOutput', `${state.artScale}%`], ['xRange', state.artX, 'xOutput', state.artX], ['yRange', state.artY, 'yOutput', state.artY]];
  values.forEach(([id, value, out, label]) => { document.getElementById(id).value = value; document.getElementById(out).textContent = label; });
}
document.querySelector('#centerArt').addEventListener('click', () => { state.artScale = 100; state.artX = 0; state.artY = 0; syncRanges(); render(); });

document.querySelector('#layoutSwitch').addEventListener('click', e => {
  const button = e.target.closest('[data-layout]');
  if (!button) return;
  state.layout = button.dataset.layout;
  document.querySelectorAll('[data-layout]').forEach(el => el.classList.toggle('selected', el === button));
  render();
});

document.querySelector('#templateGrid').addEventListener('click', e => {
  const button = e.target.closest('[data-template]');
  if (!button) return;
  state.template = button.dataset.template;
  document.querySelectorAll('[data-template]').forEach(el => el.classList.toggle('selected', el === button));
  render();
});
document.querySelector('#rarityGrid').addEventListener('click', e => {
  const button = e.target.closest('[data-rarity]');
  if (!button) return;
  state.rarity = button.dataset.rarity;
  document.querySelectorAll('[data-rarity]').forEach(el => el.classList.toggle('selected', el === button));
  render();
});
document.querySelector('#borderColors').addEventListener('click', e => {
  const button = e.target.closest('[data-border]');
  if (!button) return;
  state.borderColor = button.dataset.border;
  document.querySelectorAll('[data-border]').forEach(el => el.classList.toggle('selected', el === button));
  document.querySelector('#customColorLabel').classList.remove('selected');
  render();
});
document.querySelector('#borderColorPicker').addEventListener('input', e => {
  state.borderColor = e.target.value;
  document.querySelectorAll('[data-border]').forEach(el => el.classList.remove('selected'));
  document.querySelector('#customColorLabel').classList.add('selected');
  render();
});

let dragging = false;
let lastPoint = null;
const canvasWrap = document.querySelector('#canvasWrap');
canvasWrap.addEventListener('pointerdown', e => {
  if (!state.artImage) return;
  dragging = true;
  lastPoint = { x: e.clientX, y: e.clientY };
  canvasWrap.setPointerCapture(e.pointerId);
});
canvasWrap.addEventListener('pointermove', e => {
  if (!dragging || !lastPoint) return;
  const rect = canvasWrap.getBoundingClientRect();
  state.artX = Math.max(-50, Math.min(50, state.artX + ((e.clientX - lastPoint.x) / rect.width) * 100));
  state.artY = Math.max(-50, Math.min(50, state.artY + ((e.clientY - lastPoint.y) / rect.height) * 100));
  lastPoint = { x: e.clientX, y: e.clientY };
  syncRanges();
  render();
});
function stopDrag(e) { dragging = false; lastPoint = null; if (e?.pointerId != null && canvasWrap.hasPointerCapture(e.pointerId)) canvasWrap.releasePointerCapture(e.pointerId); }
canvasWrap.addEventListener('pointerup', stopDrag);
canvasWrap.addEventListener('pointercancel', stopDrag);

document.querySelector('#resetAll').addEventListener('click', () => {
  Object.assign(state, initialState, { artImage: null });
  fields.forEach(id => { document.getElementById(id).value = state[id]; });
  document.querySelector('#uploadTitle').textContent = 'Importe sua arte';
  document.querySelector('#uploadSubtitle').textContent = 'PNG, JPG ou WEBP · até 20 MB';
  artInput.value = '';
  adjustments.classList.remove('visible');
  document.querySelectorAll('[data-template]').forEach(el => el.classList.toggle('selected', el.dataset.template === state.template));
  document.querySelectorAll('[data-rarity]').forEach(el => el.classList.toggle('selected', el.dataset.rarity === state.rarity));
  document.querySelectorAll('[data-layout]').forEach(el => el.classList.toggle('selected', el.dataset.layout === state.layout));
  document.querySelectorAll('[data-border]').forEach(el => el.classList.toggle('selected', el.dataset.border === state.borderColor));
  document.querySelector('#customColorLabel').classList.remove('selected');
  syncRanges();
  render();
  showToast('Carta limpa', 'O modelo inicial foi restaurado.');
});

function safeFilename(value) {
  return String(value || 'carta-kamisuke').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
}

document.querySelector('#exportButton').addEventListener('click', async () => {
  const button = document.querySelector('#exportButton');
  const original = button.innerHTML;
  button.disabled = true;
  button.textContent = 'Gerando PNG…';
  await new Promise(resolve => requestAnimationFrame(resolve));
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = 2100; exportCanvas.height = 3000;
  const exportContext = exportCanvas.getContext('2d');
  drawCard(exportContext, exportCanvas.width, exportCanvas.height);
  exportCanvas.toBlob(blob => {
    if (!blob) {
      button.disabled = false; button.innerHTML = original;
      return showToast('Falha na exportação', 'Tente novamente em alguns instantes.');
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kamisuke-${safeFilename(state.cardName)}.png`;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    button.disabled = false; button.innerHTML = original;
    showToast('Arquivo gerado!', 'O PNG em alta resolução foi baixado.');
  }, 'image/png');
});

let toastTimer;
function showToast(title, message) {
  const toast = document.querySelector('#toast');
  toast.querySelector('strong').textContent = title;
  toast.querySelector('small').textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
}

render();
