import { escapeHtml } from './store.js';

export function createCardElement(card, options = {}) {
  const {
    locked = false,
    ownedCount = 0,
    flippable = false,
    slot = 0,
    onReveal = null
  } = options;

  const el = document.createElement('article');
  el.className = [
    'tcg-card',
    `rarity-${card.rarete}`,
    locked ? 'is-locked' : '',
    flippable ? 'is-flippable' : ''
  ]
    .filter(Boolean)
    .join(' ');
  el.style.setProperty('--rarity-color', card.rarity.color);

  if (locked) {
    el.innerHTML = `
      <div class="card-face card-locked">
        <span class="card-locked__icon" aria-hidden="true">🔒</span>
        <strong>N° ${escapeHtml(card.cardNumber)} · ${escapeHtml(card.annee)}</strong>
        <span>Ouvre des boosters pour débloquer cette carte</span>
      </div>`;
    return { el, reveal: () => false, isRevealed: () => false };
  }

  const statsHtml = card.stats
    .map(
      (s) => `
      <li class="card-stat">
        <span class="card-stat__label">${escapeHtml(s.label)}</span>
        <span class="card-stat__bar" role="progressbar" aria-label="${escapeHtml(s.label)}" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${s.value}">
          <span style="width:${s.value * 10}%;background:${s.color}"></span>
        </span>
        <strong class="card-stat__val">${s.value}/10</strong>
      </li>`
    )
    .join('');

  const frontHtml = `
    <div class="card-face card-front">
      <div class="card-top">
        <span class="card-rarity">${escapeHtml(card.rarity.badge)} ${escapeHtml(card.rarity.label)}</span>
        <span class="card-num">N° ${escapeHtml(card.cardNumber)}</span>
      </div>
      <div class="card-art" style="background:linear-gradient(150deg,${escapeHtml(card.c1)},${escapeHtml(card.c2)})">
        ${card.image ? `<img src="${escapeHtml(card.image)}" alt="" loading="lazy" />` : ''}
        <span class="card-art__emoji" aria-hidden="true">${escapeHtml(card.emoji)}</span>
        <span class="card-holo" aria-hidden="true"></span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${escapeHtml(card.titre)}</h3>
        <p class="card-meta">${escapeHtml(card.annee)} · ${escapeHtml(card.salle)}</p>
        <p class="card-resume">${escapeHtml(card.resume)}</p>
        <ul class="card-stats">${statsHtml}</ul>
        <div class="card-foot">
          <span class="card-avg">Moyenne <strong>${escapeHtml(card.average)}</strong>/10</span>
          <button type="button" class="card-tts" aria-label="Écouter ${escapeHtml(card.titre)}">🔊 Écouter</button>
        </div>
      </div>
      ${ownedCount > 1 ? `<span class="card-copies">×${ownedCount}</span>` : ''}
    </div>`;

  if (!flippable) {
    el.innerHTML = `<div class="card-3d">${frontHtml}</div>`;
  } else {
    el.innerHTML = `
      <div class="card-3d">
        <div class="card-face card-back">
          <span class="card-back__icon" aria-hidden="true">🏛️</span>
          <strong>MUSÉE TEMPOREL</strong>
          <small>Carte #${slot}</small>
          <button type="button" class="btn btn--primary btn--sm" data-flip>Retourner</button>
        </div>
        ${frontHtml}
      </div>`;
  }

  // Effet inclinaison 3D au survol
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-py * 8).toFixed(1)}deg`);
    el.style.setProperty('--ry', `${(px * 10).toFixed(1)}deg`);
  });
  el.addEventListener('pointerleave', () => {
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  });

  // Synthèse vocale FR
  el.querySelector('.card-tts')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      `${card.titre}, ${card.annee}, rareté ${card.rarity.label}. ${card.resume}. Moyenne ${card.average} sur 10.`
    );
    u.lang = 'fr-FR';
    window.speechSynthesis.speak(u);
  });

  let revealed = !flippable;
  const reveal = () => {
    if (revealed) return false;
    revealed = true;
    el.classList.add('is-revealed');
    onReveal?.(card);
    return true;
  };

  if (flippable) {
    el.addEventListener('click', reveal);
  }

  return { el, reveal, isRevealed: () => revealed };
}