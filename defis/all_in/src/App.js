import {
  ECONOMY,
  RARITIES,
  RARITY_ORDER,
  TcgStore,
  buildCardDeck,
  escapeHtml,
  formatTime,
  playSfx
} from './tcg/store.js';
import { createCardElement } from './tcg/card.js';
import { openBoosterModal } from './tcg/boosterModal.js';

export class TcgApp {
  constructor({ root, exhibits }) {
    this.root = root;
    this.cards = buildCardDeck(exhibits);
    this.store = new TcgStore();
    this.filters = { salle: 'all', rarete: 'all', status: 'all' };
    this.timerId = null;
  }

  mount() {
    const rooms = [...new Set(this.cards.map((c) => c.salle))];

    this.root.innerHTML = `
      <header class="hud">
        <div class="hud__inner">
          <div class="hud__brand">
            <span class="hud__logo" aria-hidden="true">🏛️</span>
            <div>
              <strong>Musée Temporel · TCG</strong>
              <small>Boosters · Shop · Collection</small>
            </div>
          </div>

          <div class="hud__stats">
            <div class="pill pill--gold" aria-live="polite">
              <span>🪙</span>
              <strong data-tokens>${this.store.state.tokens}</strong>
              <small>jetons</small>
            </div>
            <div class="pill pill--green" data-free-pill>
              <span>⏱️</span>
              <strong data-free-timer>Prêt !</strong>
            </div>
            <div class="pill">
              <span>🃏</span>
              <strong data-progress>0/${this.cards.length}</strong>
            </div>
            <button type="button" class="btn btn--ghost btn--sm" data-mute aria-label="Activer ou couper le son">
              🔊
            </button>
          </div>
        </div>
      </header>

      <main class="container">
        <!-- SECTION SHOP & BOOSTERS -->
        <section class="section" aria-labelledby="shop-title">
          <div class="section__head">
            <div>
              <p class="eyebrow">Boutique Temporelle</p>
              <h1 id="shop-title">Shop & Boosters (5 cartes)</h1>
            </div>
            <p class="section__sub">
              Un booster gratuit toutes les <strong>10 minutes</strong>. Les doublons sont automatiquement recyclés en jetons.
            </p>
          </div>

          <div class="shop-grid" data-shop></div>
        </section>

        <!-- SECTION LISTE DES CARTES -->
        <section class="section" aria-labelledby="cards-title">
          <div class="section__head">
            <div>
              <p class="eyebrow">Album complet</p>
              <h2 id="cards-title">Liste des cartes</h2>
            </div>
            <p class="section__sub" data-collection-summary></p>
          </div>

          <div class="filters" role="region" aria-label="Filtrer les cartes">
            <label class="field">
              <span>Salle</span>
              <select data-filter="salle">
                <option value="all">Toutes les salles</option>
                ${rooms.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('')}
              </select>
            </label>

            <label class="field">
              <span>Rareté</span>
              <select data-filter="rarete">
                <option value="all">Toutes les raretés</option>
                ${RARITY_ORDER.map((id) => `<option value="${id}">${RARITIES[id].badge} ${RARITIES[id].label}</option>`).join('')}
              </select>
            </label>

            <label class="field">
              <span>Statut</span>
              <select data-filter="status">
                <option value="all">Toutes (${this.cards.length})</option>
                <option value="owned">Possédées</option>
                <option value="missing">Manquantes</option>
              </select>
            </label>
          </div>

          <div class="cards-grid" data-cards-grid></div>
        </section>
      </main>`;

    this.bindEvents();
    this.renderShop();
    this.renderCards();
    this.syncHud();

    this.store.subscribe(() => {
      this.syncHud();
      this.renderShop();
      this.renderCards();
    });

    this.timerId = setInterval(() => this.syncTimer(), 1000);
  }

  bindEvents() {
    this.root.querySelector('[data-mute]').addEventListener('click', () => {
      const muted = this.store.toggleMute();
      if (!muted) playSfx('flip', false);
    });

    this.root.querySelector('[data-shop]').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-buy-pack]');
      if (!btn || btn.disabled) return;
      this.buyPack(btn.dataset.buyPack);
    });

    this.root.querySelectorAll('[data-filter]').forEach((select) => {
      select.addEventListener('change', (e) => {
        this.filters[e.target.dataset.filter] = e.target.value;
        this.renderCards();
      });
    });
  }

  buyPack(packId) {
    const result = this.store.openPack(packId, this.cards);
    if (!result) return;
    openBoosterModal({
      result,
      store: this.store,
      onBuyAgain: (id) => this.buyPack(id)
    });
  }

  syncTimer() {
    const remaining = this.store.getFreeCooldownRemaining();
    const timerEl = this.root.querySelector('[data-free-timer]');
    const pillEl = this.root.querySelector('[data-free-pill]');
    const freeBtn = this.root.querySelector('[data-buy-pack="free"]');

    if (remaining === 0) {
      timerEl.textContent = 'Gratuit prêt !';
      pillEl.classList.add('is-ready');
      if (freeBtn) {
        freeBtn.disabled = false;
        freeBtn.textContent = 'Réclamer gratuitement';
      }
    } else {
      const formatted = formatTime(remaining);
      timerEl.textContent = formatted;
      pillEl.classList.remove('is-ready');
      if (freeBtn) {
        freeBtn.disabled = true;
        freeBtn.textContent = `Disponible dans ${formatted}`;
      }
    }
  }

  syncHud() {
    const { tokens, collection, muted } = this.store.state;
    const ownedUnique = this.cards.filter((c) => (collection[c.id] || 0) > 0).length;

    this.root.querySelector('[data-tokens]').textContent = tokens;
    this.root.querySelector('[data-progress]').textContent = `${ownedUnique}/${this.cards.length}`;
    this.root.querySelector('[data-mute]').textContent = muted ? '🔇' : '🔊';
    this.syncTimer();
  }

  renderShop() {
    const shopEl = this.root.querySelector('[data-shop]');
    const { tokens } = this.store.state;
    const freeReady = this.store.isFreeAvailable();
    const remaining = formatTime(this.store.getFreeCooldownRemaining());

    shopEl.innerHTML = ECONOMY.packs
      .map((pack) => {
        const isFree = pack.cost === 0;
        const canAfford = isFree ? freeReady : tokens >= pack.cost;
        const btnLabel = isFree
          ? freeReady
            ? 'Réclamer gratuitement'
            : `Disponible dans ${remaining}`
          : `Acheter (${pack.cost} jetons)`;

        const ratesHtml = RARITY_ORDER.map(
          (r) => `<span>${RARITIES[r].badge} ${RARITIES[r].label} ${pack.rates[r]}%</span>`
        ).join('');

        return `
          <article class="pack-card ${isFree ? 'pack-card--free' : ''}">
            <div class="pack-card__top">
              <span class="pack-badge">${escapeHtml(pack.badge)}</span>
              <span class="pack-cost">${isFree ? 'GRATUIT · 10 MIN' : `${pack.cost} 🪙`}</span>
            </div>
            <h3>${escapeHtml(pack.title)}</h3>
            <p class="pack-sub">${escapeHtml(pack.subtitle)}</p>
            <p class="pack-desc">${escapeHtml(pack.description)}</p>
            <div class="pack-rates">${ratesHtml}</div>
            <button
              type="button"
              class="btn ${canAfford ? 'btn--primary' : 'btn--ghost'} pack-btn"
              data-buy-pack="${pack.id}"
              ${canAfford ? '' : 'disabled'}
            >
              ${btnLabel}
            </button>
          </article>`;
      })
      .join('');
  }

  renderCards() {
    const grid = this.root.querySelector('[data-cards-grid]');
    const summaryEl = this.root.querySelector('[data-collection-summary]');
    const { collection } = this.store.state;

    const ownedUnique = this.cards.filter((c) => (collection[c.id] || 0) > 0).length;
    const totalCopies = Object.values(collection).reduce((sum, n) => sum + n, 0);
    const pct = Math.round((ownedUnique / this.cards.length) * 100);
    summaryEl.innerHTML = `<strong>${ownedUnique}/${this.cards.length}</strong> cartes uniques (${pct}%) · <strong>${totalCopies}</strong> exemplaires`;

    const filtered = this.cards.filter((card) => {
      const count = collection[card.id] || 0;
      if (this.filters.salle !== 'all' && card.salle !== this.filters.salle) return false;
      if (this.filters.rarete !== 'all' && card.rarete !== this.filters.rarete) return false;
      if (this.filters.status === 'owned' && count === 0) return false;
      if (this.filters.status === 'missing' && count > 0) return false;
      return true;
    });

    grid.replaceChildren();
    if (!filtered.length) {
      grid.innerHTML = `<p class="empty-msg">Aucune carte ne correspond à ces filtres.</p>`;
      return;
    }

    for (const card of filtered) {
      const count = collection[card.id] || 0;
      const item = createCardElement(card, {
        locked: count === 0,
        ownedCount: count
      });
      grid.append(item.el);
    }
  }
}