import { escapeHtml, playSfx } from './store.js';
import { createCardElement } from './card.js';

export function openBoosterModal({ result, store, onBuyAgain, onClose }) {
  const layer = document.getElementById('modal-layer');
  if (!layer || !result) return;

  const { pack, drawn, refundTotal, newCount } = result;
  const muted = () => store.state.muted;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="booster-modal-title">
      <header class="modal-head">
        <div>
          <p class="eyebrow">${escapeHtml(pack.title)}</p>
          <h2 id="booster-modal-title">5 cartes tirées</h2>
        </div>
        <div class="modal-head__actions">
          <button type="button" class="btn btn--ghost" data-reveal-all>Tout révéler</button>
          <button type="button" class="btn btn--ghost" data-close aria-label="Fermer">✕</button>
        </div>
      </header>

      <div class="booster-grid" data-grid></div>

      <footer class="booster-summary" data-summary hidden>
        <p>
          <strong>${newCount} nouvelle${newCount > 1 ? 's' : ''} carte${newCount > 1 ? 's' : ''}</strong>
          ${refundTotal > 0 ? ` · Doublons recyclés : <strong>+${refundTotal} jetons</strong>` : ''}
        </p>
        <div class="booster-summary__actions">
          ${
            pack.cost > 0 && store.state.tokens >= pack.cost
              ? `<button type="button" class="btn btn--primary" data-again>Racheter (${pack.cost} jetons)</button>`
              : ''
          }
          <button type="button" class="btn btn--ghost" data-close>Continuer</button>
        </div>
      </footer>
    </div>`;

  const grid = backdrop.querySelector('[data-grid]');
  const summary = backdrop.querySelector('[data-summary]');
  const revealAllBtn = backdrop.querySelector('[data-reveal-all]');
  let revealedCount = 0;

  const checkComplete = () => {
    if (revealedCount < drawn.length) return;
    summary.hidden = false;
    revealAllBtn.disabled = true;
    if (refundTotal > 0) playSfx('coin', muted());
  };

  const instances = drawn.map((entry, idx) => {
    const slot = document.createElement('div');
    slot.className = 'booster-slot';

    const badge = document.createElement('p');
    badge.className = 'booster-slot__tag';
    badge.textContent = 'Clique pour retourner';

    const cardUi = createCardElement(entry.card, {
      flippable: true,
      slot: idx + 1,
      onReveal: (card) => {
        revealedCount += 1;
        playSfx(card.rarete === 'legendaire' ? 'legendary' : 'flip', muted());
        badge.innerHTML = entry.isDuplicate
          ? `<span class="tag-dup">Doublon · +${entry.refund} jetons</span>`
          : `<span class="tag-new">✨ Nouvelle carte !</span>`;
        checkComplete();
      }
    });

    slot.append(cardUi.el, badge);
    grid.append(slot);
    return cardUi;
  });

  const close = () => {
    document.removeEventListener('keydown', onKeyDown);
    backdrop.remove();
    onClose?.();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') close();
  };

  revealAllBtn.addEventListener('click', () => {
    instances.forEach((inst) => inst.reveal());
  });

  backdrop.querySelector('[data-again]')?.addEventListener('click', () => {
    close();
    onBuyAgain?.(pack.id);
  });

  backdrop.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', close));
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  document.addEventListener('keydown', onKeyDown);
  layer.replaceChildren(backdrop);
}