export const ECONOMY = {
  startingTokens: 150,
  cooldownMs: 10 * 60 * 1000, // 10 minutes
  packs: [
    {
      id: 'free',
      title: 'Booster Temporel',
      subtitle: 'Gratuit toutes les 10 min',
      cost: 0,
      badge: '10 MIN',
      rates: { commune: 55, rare: 30, super_rare: 12, legendaire: 3 },
      guaranteedMin: 'rare',
      description: '5 cartes dont 1 Rare minimum garantie.'
    },
    {
      id: 'standard',
      title: 'Booster Classique',
      subtitle: 'Tirage standard · 5 cartes',
      cost: 100,
      badge: 'SHOP',
      rates: { commune: 55, rare: 30, super_rare: 12, legendaire: 3 },
      guaranteedMin: 'rare',
      description: '5 cartes dont 1 Rare minimum garantie.'
    },
    {
      id: 'prestige',
      title: 'Booster Prestige 2046',
      subtitle: 'Chances accrues · 5 cartes',
      cost: 250,
      badge: 'VIP',
      rates: { commune: 20, rare: 42, super_rare: 26, legendaire: 12 },
      guaranteedMin: 'super_rare',
      description: '5 cartes dont 1 Super Rare minimum garantie.'
    }
  ]
};

export const RARITIES = {
  commune: { id: 'commune', label: 'Commune', badge: '●', color: '#9db7b0', refund: 10 },
  rare: { id: 'rare', label: 'Rare', badge: '◆', color: '#5fb7ff', refund: 25 },
  super_rare: { id: 'super_rare', label: 'Super Rare', badge: '★', color: '#c084fc', refund: 50 },
  legendaire: { id: 'legendaire', label: 'Légendaire', badge: '👑', color: '#ffd166', refund: 100 }
};

export const RARITY_ORDER = ['commune', 'rare', 'super_rare', 'legendaire'];

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function formatTime(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const sec = String(totalSec % 60).padStart(2, '0');
  return `${min}:${sec}`;
}

export function buildCardDeck(exhibits) {
  return exhibits.map((item, idx) => {
    const impact = Number(item.impactHumain ?? 6);
    const durabilite = Number(item.durabilite ?? 6);
    const tech = Number(item.avanceeTech ?? 6);
    const avg = ((impact + durabilite + tech) / 3).toFixed(1);

    let rarete = item.rarete;
    if (!RARITIES[rarete]) {
      const n = Number(avg);
      rarete = n >= 9.0 ? 'legendaire' : n >= 8.0 ? 'super_rare' : n >= 6.5 ? 'rare' : 'commune';
    }

    return {
      id: item.id || `card-${idx}`,
      cardNumber: String(idx + 1).padStart(2, '0'),
      annee: item.annee || 2026,
      salle: item.salle || 'Archives',
      titre: item.titre || 'Invention',
      resume: item.resume || '',
      emoji: item.emoji || '🏛️',
      image: item.image || null,
      c1: item.c1 || '#1d4ed8',
      c2: item.c2 || '#0f172a',
      rarete,
      rarity: RARITIES[rarete],
      average: avg,
      stats: [
        { label: 'Impact humain', value: impact, color: '#4fd1a5' },
        { label: 'Durabilité', value: durabilite, color: '#5fb7ff' },
        { label: 'Avancée tech', value: tech, color: '#ffd166' }
      ]
    };
  });
}

function rollRarity(rates, minRarity = null) {
  const roll = Math.random() * 100;
  let acc = 0;
  let picked = 'commune';
  for (const key of RARITY_ORDER) {
    acc += rates[key] || 0;
    if (roll < acc) {
      picked = key;
      break;
    }
  }
  if (minRarity && RARITY_ORDER.indexOf(picked) < RARITY_ORDER.indexOf(minRarity)) {
    return minRarity;
  }
  return picked;
}

export function playSfx(type, muted) {
  if (muted || typeof AudioContext === 'undefined') return;
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'coin') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(990, now + 0.07);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'legendary') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.08);
      osc.frequency.setValueAtTime(784, now + 0.16);
      osc.frequency.setValueAtTime(1046, now + 0.24);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  } catch {
    // Ignore si l'audio est bloqué par le navigateur
  }
}

const STORAGE_KEY = 'musee_tcg_v2';

export class TcgStore {
  constructor() {
    this.listeners = new Set();
    this.state = this.load();
  }

  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (raw && typeof raw === 'object') {
        return {
          tokens: Number.isFinite(raw.tokens) ? raw.tokens : ECONOMY.startingTokens,
          collection: raw.collection || {},
          nextFreeAt: Number(raw.nextFreeAt) || 0,
          boostersOpened: Number(raw.boostersOpened) || 0,
          muted: Boolean(raw.muted)
        };
      }
    } catch {
      // Fallback par défaut
    }
    return {
      tokens: ECONOMY.startingTokens,
      collection: {},
      nextFreeAt: 0, // Disponible immédiatement au premier lancement
      boostersOpened: 0,
      muted: false
    };
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota errors
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(event = 'update') {
    this.save();
    for (const fn of this.listeners) fn(this.state, event);
  }

  getFreeCooldownRemaining(now = Date.now()) {
    return Math.max(0, this.state.nextFreeAt - now);
  }

  isFreeAvailable(now = Date.now()) {
    return this.getFreeCooldownRemaining(now) === 0;
  }

  toggleMute() {
    this.state.muted = !this.state.muted;
    this.notify('mute');
    return this.state.muted;
  }

  openPack(packId, cards) {
    const pack = ECONOMY.packs.find((p) => p.id === packId);
    if (!pack || !cards.length) return null;

    if (pack.cost === 0) {
      if (!this.isFreeAvailable()) return null;
      this.state.nextFreeAt = Date.now() + ECONOMY.cooldownMs;
    } else {
      if (this.state.tokens < pack.cost) return null;
      this.state.tokens -= pack.cost;
    }

    const byRarity = Object.fromEntries(
      RARITY_ORDER.map((r) => [r, cards.filter((c) => c.rarete === r)])
    );

    let refundTotal = 0;
    let newCount = 0;

    const drawn = Array.from({ length: 5 }, (_, slot) => {
      const targetRarity = rollRarity(pack.rates, slot === 4 ? pack.guaranteedMin : null);
      const pool = byRarity[targetRarity]?.length ? byRarity[targetRarity] : cards;
      const card = pool[Math.floor(Math.random() * pool.length)];

      const prevCount = this.state.collection[card.id] || 0;
      this.state.collection[card.id] = prevCount + 1;

      const isDuplicate = prevCount > 0;
      const refund = isDuplicate ? card.rarity.refund : 0;
      if (isDuplicate) refundTotal += refund;
      else newCount += 1;

      return { card, isDuplicate, refund };
    });

    this.state.tokens += refundTotal;
    this.state.boostersOpened += 1;
    this.notify('pack');

    return { pack, drawn, refundTotal, newCount };
  }
}