import {
    EQUIPMENT_CATALOG,
    RARITIES,
    getVisualForItem,
    computeItemStats,
    computeItemSellPrice,
    getItemIconDataUrl
} from '../data/items.js';
import { FoxPortrait } from './FoxPortrait.js';
import { getSlotSchematicUrl } from './SlotIcons.js';

const TEXTS = {
    en: {
        play: 'PLAY',
        shop: 'SHOP',
        close: 'CLOSE',
        buy: 'BUY',
        equip: 'Equip',
        sell: 'Sell',
        sellAll: 'Sell All',
        sellAllTitle: 'Sell all inventory?',
        sellAllConfirmMsg: (count, total) =>
            `Sell ${count} item${count > 1 ? 's' : ''} from your inventory for ${total} gold?`,
        confirm: 'Confirm',
        cancel: 'Cancel',
        sellValue: 'Sell value',
        level: 'LVL',
        dungeonLvl: 'Dungeon Lvl',
        hp: 'HP',
        armor: 'Armor',
        magicResist: 'Magic Resist',
        physicalDamage: 'Physical Damage',
        magicPower: 'Magic Power',
        attackSpeed: 'Attack Speed',
        critChance: 'Critical %',
        chests: [
            { id: 'wood', name: 'Ironbound Chest (Lv.1)', cost: 50, minLvl: 1, rarities: ['common', 'rare'], colors: ['#78350f', '#b45309', '#94a3b8'] },
            { id: 'iron', name: 'Knight Coffer (Lv.2)', cost: 120, minLvl: 2, rarities: ['rare', 'epic'], colors: ['#334155', '#64748b', '#38bdf8'] },
            { id: 'royal', name: 'Royal Reliquary (Lv.3)', cost: 250, minLvl: 3, rarities: ['epic', 'legendary'], colors: ['#7f1d1d', '#f59e0b', '#fef08a'] }
        ]
    },
    fr: {
        play: 'JOUER',
        shop: 'BOUTIQUE',
        close: 'FERMER',
        buy: 'ACHETER',
        equip: 'Équiper',
        sell: 'Vendre',
        sellAll: 'Tout vendre',
        sellAllTitle: 'Tout vendre ?',
        sellAllConfirmMsg: (count, total) =>
            `Vendre ${count} objet${count > 1 ? 's' : ''} de l’inventaire pour ${total} or ?`,
        confirm: 'Confirmer',
        cancel: 'Annuler',
        sellValue: 'Revente',
        level: 'NIV',
        dungeonLvl: 'Donjon Niv.',
        hp: 'HP',
        armor: 'Armure',
        magicResist: 'Résistance magique',
        physicalDamage: 'Dégâts physiques',
        magicPower: 'Puissance magique',
        attackSpeed: 'Vitesse d’attaque',
        critChance: 'Critique %',
        chests: [
            { id: 'wood', name: 'Coffre cerclé (Niv.1)', cost: 50, minLvl: 1, rarities: ['common', 'rare'], colors: ['#78350f', '#b45309', '#94a3b8'] },
            { id: 'iron', name: 'Coffre de chevalier (Niv.2)', cost: 120, minLvl: 2, rarities: ['rare', 'epic'], colors: ['#334155', '#64748b', '#38bdf8'] },
            { id: 'royal', name: 'Reliquaire royal (Niv.3)', cost: 250, minLvl: 3, rarities: ['epic', 'legendary'], colors: ['#7f1d1d', '#f59e0b', '#fef08a'] }
        ]
    }
};

let cachedGoldCoinDataUrl = null;

function injectMenuEnhancementStyles() {
    if (document.getElementById('char-menu-enhancement-styles')) return;

    const style = document.createElement('style');
    style.id = 'char-menu-enhancement-styles';
    style.textContent = `
        .char-menu-overlay,
        .char-menu-overlay * {
            user-select: none;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
        }
        .gold-pill img {
            width: 18px;
            height: 18px;
            image-rendering: pixelated;
            image-rendering: crisp-edges;
            filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.7))
                    drop-shadow(0 0 4px rgba(245, 158, 11, 0.38));
            flex-shrink: 0;
        }
        .shop-offer-price img {
            width: 16px;
            height: 16px;
            image-rendering: pixelated;
            image-rendering: crisp-edges;
            filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.65))
                    drop-shadow(0 0 3px rgba(245, 158, 11, 0.3));
            flex-shrink: 0;
        }
        .inventory-toolbar {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            margin-bottom: 6px;
            gap: 6px;
        }
        .sell-all-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            padding: 5px 10px;
            border-radius: 6px;
            border: 1px solid rgba(245, 158, 11, 0.55);
            background: linear-gradient(180deg, rgba(180, 83, 9, 0.35), rgba(120, 53, 15, 0.45));
            color: #fde68a;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.3px;
            cursor: pointer;
            transition: transform 0.08s ease, filter 0.12s ease, opacity 0.12s ease;
        }
        .sell-all-btn:hover:not(:disabled) {
            filter: brightness(1.15);
            transform: translateY(-1px);
        }
        .sell-all-btn:active:not(:disabled) {
            transform: translateY(0);
        }
        .sell-all-btn:disabled {
            opacity: 0.4;
            cursor: not-allowed;
            border-color: rgba(148, 163, 184, 0.25);
            background: rgba(30, 41, 59, 0.45);
            color: #94a3b8;
        }
        .sell-all-btn img {
            width: 14px;
            height: 14px;
            image-rendering: pixelated;
            image-rendering: crisp-edges;
        }
        .inv-slot.is-selected {
            box-shadow: 0 0 0 2px #fbbf24, 0 0 12px rgba(251, 191, 36, 0.55);
            transform: scale(1.04);
        }
        .item-action-popover {
            position: absolute;
            z-index: 9998;
            min-width: 148px;
            max-width: 190px;
            padding: 8px;
            border-radius: 8px;
            background: rgba(15, 23, 42, 0.97);
            border: 1px solid rgba(148, 163, 184, 0.38);
            box-shadow: 0 10px 26px rgba(0, 0, 0, 0.72);
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .item-action-popover[hidden] {
            display: none !important;
        }
        .action-popover-title {
            font-size: 11px;
            font-weight: 800;
            line-height: 1.2;
            padding-bottom: 4px;
            border-bottom: 1px solid rgba(148, 163, 184, 0.2);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .action-popover-btn {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 6px;
            width: 100%;
            padding: 6px 8px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 800;
            cursor: pointer;
            border: 1px solid transparent;
            transition: filter 0.1s ease, transform 0.08s ease;
        }
        .action-popover-btn:hover {
            filter: brightness(1.14);
            transform: translateY(-1px);
        }
        .action-popover-btn.is-equip {
            background: linear-gradient(180deg, rgba(22, 163, 74, 0.42), rgba(20, 83, 45, 0.58));
            border-color: rgba(74, 222, 128, 0.5);
            color: #dcfce7;
        }
        .action-popover-btn.is-sell {
            background: linear-gradient(180deg, rgba(217, 119, 6, 0.42), rgba(120, 53, 15, 0.58));
            border-color: rgba(251, 191, 36, 0.5);
            color: #fef3c7;
        }
        .action-sell-amount {
            display: inline-flex;
            align-items: center;
            gap: 3px;
            color: #fde047;
        }
        .action-sell-amount img {
            width: 13px;
            height: 13px;
            image-rendering: pixelated;
            image-rendering: crisp-edges;
        }
        .confirm-modal-box {
            width: min(320px, 88vw);
            padding: 16px;
            border-radius: 10px;
            background: #0f172a;
            border: 1px solid rgba(251, 191, 36, 0.45);
            box-shadow: 0 16px 40px rgba(0, 0, 0, 0.82);
            display: flex;
            flex-direction: column;
            gap: 12px;
            text-align: center;
        }
        .confirm-modal-title {
            font-size: 15px;
            font-weight: 800;
            color: #f8fafc;
        }
        .confirm-modal-desc {
            font-size: 12px;
            line-height: 1.45;
            color: #cbd5e1;
        }
        .confirm-modal-payout {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            margin: 0 auto;
            padding: 6px 14px;
            border-radius: 999px;
            background: rgba(245, 158, 11, 0.14);
            border: 1px solid rgba(251, 191, 36, 0.4);
            color: #fde047;
            font-size: 14px;
            font-weight: 800;
        }
        .confirm-modal-payout img {
            width: 18px;
            height: 18px;
            image-rendering: pixelated;
            image-rendering: crisp-edges;
        }
        .confirm-modal-actions {
            display: flex;
            gap: 8px;
            margin-top: 2px;
        }
        .confirm-modal-btn {
            flex: 1;
            padding: 8px 10px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 800;
            cursor: pointer;
            border: 1px solid transparent;
            transition: filter 0.1s ease;
        }
        .confirm-modal-btn:hover {
            filter: brightness(1.14);
        }
        .confirm-modal-btn.is-cancel {
            background: rgba(51, 65, 85, 0.7);
            border-color: rgba(148, 163, 184, 0.35);
            color: #e2e8f0;
        }
        .confirm-modal-btn.is-confirm {
            background: linear-gradient(180deg, #d97706, #b45309);
            border-color: #fbbf24;
            color: #ffffff;
        }
        .item-tooltip {
            pointer-events: none;
            user-select: none;
            -webkit-user-select: none;
            min-width: 175px;
            max-width: 240px;
            z-index: 9999;
        }
        .tooltip-sell-row {
            margin-top: 5px;
            padding-top: 4px;
            border-top: 1px solid rgba(148, 163, 184, 0.18);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            font-size: 11px;
            color: #cbd5e1;
        }
        .tooltip-sell-val {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            color: #fde047;
            font-weight: 700;
        }
        .tooltip-sell-val img {
            width: 13px;
            height: 13px;
            image-rendering: pixelated;
            image-rendering: crisp-edges;
        }
    `;
    document.head.appendChild(style);
}

function createGoldCoinDataUrl() {
    if (cachedGoldCoinDataUrl) return cachedGoldCoinDataUrl;

    const palette = {
        O: '#0c0e14',
        K: '#78350f',
        D: '#b45309',
        M: '#d97706',
        L: '#f59e0b',
        B: '#fbbf24',
        S: '#fef08a',
        W: '#ffffff'
    };

    const pattern = [
        '.......OOOOOO.......',
        '.....OOBBBBBBOO.....',
        '....OBBSSSSSSBBO....',
        '...OBWSSLLLLSSBBO...',
        '..OBWSLDDDDDDLLBMO..',
        '.OBSLDDLLLLLLDDLMKO.',
        '.OBSDLLLSBDLLLDLMKO.',
        'OBSDLLLLSBDLLLLDMMKO',
        'OBSDLLLLSBDLLLLDMMKO',
        'OBLDLLLLSBDLLLLDMMKO',
        'OBLDLLLLSBDLLLLDMMKO',
        'OMLDLLLLSBDLLLLDMMKO',
        'OMLDLLLLSBDLLLLDMKKO',
        '.OMLDLLLSBDLLLDMKKO.',
        '.OMMLDDLLLLBBDDMKKO.',
        '..OMMLLDDDDDDBMKKO..',
        '...OMMMLLLLBBMKKO...',
        '....OKKMMMMMMKKO....',
        '.....OOKKKKKKOO.....',
        '.......OOOOOO.......'
    ];

    const size = 20;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < pattern.length; y++) {
        const row = pattern[y];
        for (let x = 0; x < row.length; x++) {
            const color = palette[row[x]];
            if (color) {
                ctx.fillStyle = color;
                ctx.fillRect(x, y, 1, 1);
            }
        }
    }

    cachedGoldCoinDataUrl = canvas.toDataURL();
    return cachedGoldCoinDataUrl;
}

function createChestIconDataUrl([dark, mid, trim]) {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 18;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = '#0c0e14';
    ctx.fillRect(2, 2, 16, 14);
    ctx.fillStyle = mid;
    ctx.fillRect(3, 3, 14, 12);
    ctx.fillStyle = dark;
    ctx.fillRect(3, 9, 14, 6);
    ctx.fillStyle = trim;
    ctx.fillRect(3, 3, 2, 12);
    ctx.fillRect(15, 3, 2, 12);
    ctx.fillRect(3, 8, 14, 2);
    ctx.fillRect(8, 7, 4, 4);
    ctx.fillStyle = '#0c0e14';
    ctx.fillRect(9, 8, 2, 2);

    return canvas.toDataURL();
}

function createStatIconDataUrl(statKey) {
    const canvas = document.createElement('canvas');
    canvas.width = 12;
    canvas.height = 12;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    if (statKey === 'hp') {
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(2, 3, 3, 3);
        ctx.fillRect(7, 3, 3, 3);
        ctx.fillRect(1, 4, 10, 3);
        ctx.fillRect(2, 7, 8, 2);
        ctx.fillRect(4, 9, 4, 1);
        ctx.fillRect(5, 10, 2, 1);
    } else if (statKey === 'armor') {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(2, 2, 8, 5);
        ctx.fillRect(3, 7, 6, 2);
        ctx.fillRect(4, 9, 4, 1);
        ctx.fillRect(5, 10, 2, 1);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(6, 2, 4, 5);
    } else if (statKey === 'magicResist') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(5, 1, 2, 10);
        ctx.fillRect(3, 3, 6, 6);
        ctx.fillRect(2, 5, 8, 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(5, 4, 2, 4);
    } else if (statKey === 'physicalDamage') {
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(8, 2, 2, 2);
        ctx.fillRect(6, 4, 2, 2);
        ctx.fillRect(4, 6, 2, 2);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(2, 7, 4, 1);
        ctx.fillRect(4, 8, 1, 2);
        ctx.fillRect(2, 9, 2, 2);
    } else if (statKey === 'magicPower') {
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(4, 2, 4, 8);
        ctx.fillRect(2, 4, 8, 4);
        ctx.fillStyle = '#f3e8ff';
        ctx.fillRect(4, 4, 2, 2);
    } else if (statKey === 'attackSpeed') {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(6, 1, 3, 2);
        ctx.fillRect(4, 3, 4, 2);
        ctx.fillRect(3, 5, 6, 2);
        ctx.fillRect(5, 7, 3, 2);
        ctx.fillRect(4, 9, 2, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(5, 3, 2, 3);
    } else {
        ctx.fillStyle = '#f87171';
        ctx.fillRect(5, 1, 2, 10);
        ctx.fillRect(1, 5, 10, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(5, 5, 2, 2);
    }

    return canvas.toDataURL();
}

function createSpeakerIconDataUrl(isMuted) {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = isMuted ? '#f87171' : '#f8fafc';
    ctx.fillRect(2, 6, 3, 4);
    ctx.fillRect(5, 5, 2, 6);
    ctx.fillRect(7, 3, 2, 10);

    if (isMuted) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(11, 5, 1, 1);
        ctx.fillRect(14, 5, 1, 1);
        ctx.fillRect(12, 6, 2, 1);
        ctx.fillRect(12, 7, 2, 2);
        ctx.fillRect(12, 9, 2, 1);
        ctx.fillRect(11, 10, 1, 1);
        ctx.fillRect(14, 10, 1, 1);
    } else {
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(11, 6, 1, 4);
        ctx.fillRect(13, 4, 1, 8);
    }

    return canvas.toDataURL();
}

export class CharacterMenu {
    constructor(container, playerState, audioManager, locale = 'en', onPlayCallback) {
        this.container = container;
        this.player = playerState;
        this.audio = audioManager;
        this.lang = locale === 'fr' ? 'fr' : 'en';
        this.t = TEXTS[this.lang];
        this.onPlay = onPlayCallback;
        this.isVisible = true;
        this.selectedInventoryIndex = null;

        injectMenuEnhancementStyles();

        this.coinIconUrl = createGoldCoinDataUrl();
        this.soundOnUrl = createSpeakerIconDataUrl(false);
        this.soundOffUrl = createSpeakerIconDataUrl(true);

        this.statIcons = {
            hp: createStatIconDataUrl('hp'),
            armor: createStatIconDataUrl('armor'),
            magicResist: createStatIconDataUrl('magicResist'),
            physicalDamage: createStatIconDataUrl('physicalDamage'),
            magicPower: createStatIconDataUrl('magicPower'),
            attackSpeed: createStatIconDataUrl('attackSpeed'),
            critChance: createStatIconDataUrl('critChance')
        };

        this.foxPortrait = new FoxPortrait();
        this._buildDOM();
        this.render();

        this.unsubscribePlayer = this.player.subscribe(() => this.render());
        this.unsubscribeAudio = this.audio.subscribe(() => this._renderAudioButton());
    }

    _buildDOM() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'char-menu-overlay';

        this.overlay.innerHTML = `
      <div class="char-menu-shell">
        <header class="menu-top-bar">
          <div class="top-bar-left">
            <div class="gold-pill">
              <img src="${this.coinIconUrl}" alt="Gold" draggable="false" />
              <span data-el="gold-value">0</span>
            </div>
            <button type="button" class="top-shop-btn" data-el="shop-btn">${this.t.shop}</button>
          </div>
          <div class="top-bar-right">
            <button type="button" class="top-mute-btn" data-el="mute-btn" aria-label="Mute">
              <img data-el="mute-icon" src="${this.soundOnUrl}" alt="Audio" draggable="false" />
            </button>
          </div>
        </header>

        <div class="char-menu-panel">
          <section class="menu-col menu-col-inventory">
            <div class="inventory-toolbar">
              <button type="button" class="sell-all-btn" data-el="sell-all-btn" disabled>
                <span>${this.t.sellAll}</span>
                <img src="${this.coinIconUrl}" alt="Gold" draggable="false" />
                <span data-el="sell-all-total">0</span>
              </button>
            </div>
            <div class="inventory-grid" data-el="inventory-grid"></div>
          </section>

          <section class="menu-col menu-col-character">
            <div class="paperdoll-layout">
              <div class="equip-col" data-el="equip-left"></div>
              <div class="fox-center-stage">
                <div class="fox-frame" data-el="fox-frame"></div>
                <div class="equip-bottom" data-el="equip-bottom"></div>
              </div>
              <div class="equip-col" data-el="equip-right"></div>
            </div>
          </section>

          <section class="menu-col menu-col-stats">
            <div class="level-box" data-el="level-box"></div>
            <ul class="stats-list" data-el="stats-list"></ul>
            <button type="button" class="play-cta-btn" data-el="play-btn">${this.t.play}</button>
          </section>
        </div>
      </div>

      <div class="shop-modal-backdrop" data-el="shop-modal" hidden>
        <div class="shop-modal-box">
          <div class="shop-modal-header">
            <span class="shop-modal-title">${this.t.shop}</span>
            <button type="button" class="shop-close-btn" data-el="shop-close-btn">${this.t.close}</button>
          </div>
          <div class="shop-offers-grid" data-el="shop-offers"></div>
        </div>
      </div>

      <div class="shop-modal-backdrop" data-el="sell-all-modal" hidden>
        <div class="confirm-modal-box">
          <div class="confirm-modal-title">${this.t.sellAllTitle}</div>
          <div class="confirm-modal-desc" data-el="sell-all-desc"></div>
          <div class="confirm-modal-payout">
            <span>+</span>
            <span data-el="sell-all-modal-gold">0</span>
            <img src="${this.coinIconUrl}" alt="Gold" draggable="false" />
          </div>
          <div class="confirm-modal-actions">
            <button type="button" class="confirm-modal-btn is-cancel" data-el="sell-all-cancel">${this.t.cancel}</button>
            <button type="button" class="confirm-modal-btn is-confirm" data-el="sell-all-confirm">${this.t.confirm}</button>
          </div>
        </div>
      </div>

      <div class="item-action-popover" data-el="item-action-popover" hidden></div>
      <div class="item-tooltip" data-el="tooltip" hidden></div>
    `;

        this.container.appendChild(this.overlay);

        this.elGoldValue = this.overlay.querySelector('[data-el="gold-value"]');
        this.elShopBtn = this.overlay.querySelector('[data-el="shop-btn"]');
        this.elMuteBtn = this.overlay.querySelector('[data-el="mute-btn"]');
        this.elMuteIcon = this.overlay.querySelector('[data-el="mute-icon"]');

        this.elSellAllBtn = this.overlay.querySelector('[data-el="sell-all-btn"]');
        this.elSellAllTotal = this.overlay.querySelector('[data-el="sell-all-total"]');
        this.elInventory = this.overlay.querySelector('[data-el="inventory-grid"]');

        this.elEquipLeft = this.overlay.querySelector('[data-el="equip-left"]');
        this.elEquipRight = this.overlay.querySelector('[data-el="equip-right"]');
        this.elEquipBottom = this.overlay.querySelector('[data-el="equip-bottom"]');
        this.elFoxFrame = this.overlay.querySelector('[data-el="fox-frame"]');
        this.elLevelBox = this.overlay.querySelector('[data-el="level-box"]');
        this.elStatsList = this.overlay.querySelector('[data-el="stats-list"]');
        this.elTooltip = this.overlay.querySelector('[data-el="tooltip"]');
        this.elActionPopover = this.overlay.querySelector('[data-el="item-action-popover"]');
        this.elPlayBtn = this.overlay.querySelector('[data-el="play-btn"]');

        this.elShopModal = this.overlay.querySelector('[data-el="shop-modal"]');
        this.elShopCloseBtn = this.overlay.querySelector('[data-el="shop-close-btn"]');
        this.elShopOffers = this.overlay.querySelector('[data-el="shop-offers"]');

        this.elSellAllModal = this.overlay.querySelector('[data-el="sell-all-modal"]');
        this.elSellAllDesc = this.overlay.querySelector('[data-el="sell-all-desc"]');
        this.elSellAllModalGold = this.overlay.querySelector('[data-el="sell-all-modal-gold"]');
        this.elSellAllCancel = this.overlay.querySelector('[data-el="sell-all-cancel"]');
        this.elSellAllConfirm = this.overlay.querySelector('[data-el="sell-all-confirm"]');

        this.elFoxFrame.appendChild(this.foxPortrait.canvas);

        this.overlay.addEventListener('click', (e) => {
            if (
                !this.elActionPopover.hidden &&
                !this.elActionPopover.contains(e.target) &&
                !e.target.closest('.inv-slot')
            ) {
                this._closeItemActionMenu();
            }
        });

        this.elMuteBtn.addEventListener('click', () => {
            this.audio.toggleMute();
        });

        this.elShopBtn.addEventListener('click', () => {
            this._closeItemActionMenu();
            this.audio.playClick();
            this._openShop();
        });

        this.elShopCloseBtn.addEventListener('click', () => {
            this.audio.playClick();
            this._closeShop();
        });

        this.elSellAllBtn.addEventListener('click', () => {
            const { count, totalGold } = this._getInventorySellSummary();
            if (count === 0) {
                this.audio.playError();
                return;
            }
            this._closeItemActionMenu();
            this._hideTooltip();
            this.audio.playClick();
            this._openSellAllConfirm(count, totalGold);
        });

        this.elSellAllCancel.addEventListener('click', () => {
            this.audio.playClick();
            this._closeSellAllConfirm();
        });

        this.elSellAllModal.addEventListener('click', (e) => {
            if (e.target === this.elSellAllModal) {
                this.audio.playClick();
                this._closeSellAllConfirm();
            }
        });

        this.elSellAllConfirm.addEventListener('click', () => {
            this._closeSellAllConfirm();
            this._sellAllInventoryItems();
        });

        this.elPlayBtn.addEventListener('click', () => {
            this._closeItemActionMenu();
            this.audio.playClick();
            if (this.onPlay) this.onPlay();
        });
    }

    render() {
        this._renderTopBar();
        this._renderInventory();
        this._renderEquipment();
        this._renderStats();
        this.foxPortrait.setEquipment(this.player.equipment);
    }

    _renderTopBar() {
        this.elGoldValue.textContent = String(this.player.gold);
        this._renderAudioButton();
    }

    _renderAudioButton() {
        const muted = this.audio.isMuted();
        this.elMuteIcon.src = muted ? this.soundOffUrl : this.soundOnUrl;
        this.elMuteBtn.classList.toggle('is-muted', muted);
    }

    _getInventorySellSummary() {
        let count = 0;
        let totalGold = 0;
        for (const item of this.player.inventory) {
            if (!item || !EQUIPMENT_CATALOG[item.baseId]) continue;
            count += 1;
            totalGold += computeItemSellPrice(item);
        }
        return { count, totalGold };
    }

    _sellInventoryItem(index) {
        const earned = this.player.sellFromInventory(index);
        if (earned > 0) {
            this.audio.playCoin();
            return true;
        }
        this.audio.playError();
        return false;
    }

    _sellAllInventoryItems() {
        const { count } = this.player.sellAllInventory();
        if (count > 0) {
            this.audio.playCoin();
        } else {
            this.audio.playError();
        }
    }

    _openSellAllConfirm(count, totalGold) {
        this.elSellAllDesc.textContent = this.t.sellAllConfirmMsg(count, totalGold);
        this.elSellAllModalGold.textContent = String(totalGold);
        this.elSellAllModal.hidden = false;
    }

    _closeSellAllConfirm() {
        this.elSellAllModal.hidden = true;
    }

    _openItemActionMenu(slotEl, index, item) {
        if (this.selectedInventoryIndex === index && !this.elActionPopover.hidden) {
            this._closeItemActionMenu();
            return;
        }

        this.selectedInventoryIndex = index;
        this._highlightSelectedSlot();

        const rarity = RARITIES[item.rarity] || RARITIES.common;
        const visual = getVisualForItem(item.baseId, item.level);
        const itemName = visual ? visual.name[this.lang] : item.baseId;
        const sellPrice = computeItemSellPrice(item);

        this.elActionPopover.innerHTML = `
      <div class="action-popover-title" style="color: ${rarity.color}">
        ${itemName} (Lv.${item.level})
      </div>
      <button type="button" class="action-popover-btn is-equip" data-action="equip">
        <span>${this.t.equip}</span>
        <span>⚔</span>
      </button>
      <button type="button" class="action-popover-btn is-sell" data-action="sell">
        <span>${this.t.sell}</span>
        <span class="action-sell-amount">
          +${sellPrice}
          <img src="${this.coinIconUrl}" alt="Gold" draggable="false" />
        </span>
      </button>
    `;

        const equipBtn = this.elActionPopover.querySelector('[data-action="equip"]');
        const sellBtn = this.elActionPopover.querySelector('[data-action="sell"]');

        equipBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this._closeItemActionMenu();
            this._hideTooltip();
            this.audio.playEquip();
            this.player.equipFromInventory(index);
        });

        sellBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this._closeItemActionMenu();
            this._hideTooltip();
            this._sellInventoryItem(index);
        });

        this.elActionPopover.hidden = false;
        this._positionActionPopover(slotEl);
    }

    _positionActionPopover(slotEl) {
        const containerRect = this.container.getBoundingClientRect();
        const slotRect = slotEl.getBoundingClientRect();
        const popW = this.elActionPopover.offsetWidth || 160;
        const popH = this.elActionPopover.offsetHeight || 96;
        const pad = 8;

        let left = slotRect.right - containerRect.left + 6;
        let top = slotRect.top - containerRect.top;

        if (left + popW > containerRect.width - pad) {
            left = Math.max(pad, slotRect.left - containerRect.left - popW - 6);
        }
        if (top + popH > containerRect.height - pad) {
            top = Math.max(pad, containerRect.height - popH - pad);
        }

        this.elActionPopover.style.left = `${left}px`;
        this.elActionPopover.style.top = `${top}px`;
    }

    _closeItemActionMenu() {
        this.selectedInventoryIndex = null;
        if (this.elActionPopover) {
            this.elActionPopover.hidden = true;
        }
        this._highlightSelectedSlot();
    }

    _highlightSelectedSlot() {
        if (!this.elInventory) return;
        const slots = this.elInventory.querySelectorAll('.inv-slot');
        slots.forEach((el, idx) => {
            el.classList.toggle('is-selected', idx === this.selectedInventoryIndex);
        });
    }

    _openShop() {
        this.elShopOffers.innerHTML = '';
        const baseIds = Object.keys(EQUIPMENT_CATALOG);

        this.t.chests.forEach((chest) => {
            const chestIcon = createChestIconDataUrl(chest.colors);
            const card = document.createElement('div');
            card.className = 'shop-offer-card';
            card.innerHTML = `
        <img class="shop-chest-icon" src="${chestIcon}" alt="${chest.name}" draggable="false" />
        <div class="shop-offer-name">${chest.name}</div>
        <div class="shop-offer-price">
          <img src="${this.coinIconUrl}" alt="Gold" draggable="false" />
          <span>${chest.cost}</span>
        </div>
        <button type="button" class="shop-buy-btn">${this.t.buy}</button>
      `;

            const buyBtn = card.querySelector('.shop-buy-btn');
            buyBtn.disabled = this.player.gold < chest.cost || !this.player.hasInventorySpace();

            buyBtn.addEventListener('click', () => {
                if (!this.player.hasInventorySpace() || !this.player.spendGold(chest.cost)) {
                    this.audio.playError();
                    return;
                }
                const randomBase = baseIds[Math.floor(Math.random() * baseIds.length)];
                const randomRarity = chest.rarities[Math.floor(Math.random() * chest.rarities.length)];
                this.player.addDropToInventory(randomBase, chest.minLvl, randomRarity);
                this.audio.playCoin();
                this._openShop();
            });

            this.elShopOffers.appendChild(card);
        });

        this.elShopModal.hidden = false;
    }

    _closeShop() {
        this.elShopModal.hidden = true;
    }

    _renderInventory() {
        const { count, totalGold } = this._getInventorySellSummary();
        this.elSellAllBtn.disabled = count === 0;
        this.elSellAllTotal.textContent = String(totalGold);

        if (
            this.selectedInventoryIndex !== null &&
            !this.player.inventory[this.selectedInventoryIndex]
        ) {
            this._closeItemActionMenu();
        }

        this.elInventory.innerHTML = '';
        this.player.inventory.forEach((item, index) => {
            const slotEl = this._createSlotElement({
                item,
                slotKey: null,
                isEquipment: false,
                onClick: (e, btnEl) => {
                    e.stopPropagation();
                    if (item) {
                        this.audio.playClick();
                        this._openItemActionMenu(btnEl, index, item);
                    } else {
                        this._closeItemActionMenu();
                    }
                }
            });
            if (index === this.selectedInventoryIndex && item) {
                slotEl.classList.add('is-selected');
            }
            this.elInventory.appendChild(slotEl);
        });
    }

    _renderEquipment() {
        this._renderSlotGroup(this.elEquipLeft, ['helmet', 'armor', 'leggings', 'boots']);
        this._renderSlotGroup(this.elEquipRight, ['weapon', 'necklace1', 'necklace2', 'necklace3']);
        this._renderSlotGroup(this.elEquipBottom, ['pet']);
    }

    _renderSlotGroup(targetEl, slotKeys) {
        targetEl.innerHTML = '';
        slotKeys.forEach((slotKey) => {
            const item = this.player.equipment[slotKey];
            const slotEl = this._createSlotElement({
                item,
                slotKey,
                isEquipment: true,
                onClick: () => {
                    this._closeItemActionMenu();
                    if (item) {
                        this._hideTooltip();
                        if (this.player.unequipToInventory(slotKey)) {
                            this.audio.playEquip();
                        } else {
                            this.audio.playError();
                        }
                    }
                }
            });
            targetEl.appendChild(slotEl);
        });
    }

    _createSlotElement({ item, slotKey, isEquipment = false, onClick }) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `item-slot ${isEquipment ? 'equip-slot' : 'inv-slot'} ${item ? 'has-item' : ''}`;

        if (item && EQUIPMENT_CATALOG[item.baseId]) {
            const rarity = RARITIES[item.rarity] || RARITIES.common;
            const visual = getVisualForItem(item.baseId, item.level);

            btn.style.borderColor = rarity.color;
            btn.style.setProperty('--slot-glow', rarity.glow);
            btn.dataset.rarity = rarity.id;

            const img = document.createElement('img');
            img.src = getItemIconDataUrl(item.baseId, item.level);
            img.alt = visual ? visual.name[this.lang] : item.baseId;
            img.draggable = false;
            btn.appendChild(img);

            const lvlBadge = document.createElement('span');
            lvlBadge.className = 'slot-level-badge';
            lvlBadge.textContent = `Lv.${item.level}`;
            btn.appendChild(lvlBadge);

            btn.addEventListener('mouseenter', (e) => this._showTooltip(e, item));
            btn.addEventListener('mousemove', (e) => this._moveTooltip(e));
            btn.addEventListener('mouseleave', () => this._hideTooltip());
        } else if (slotKey) {
            const schematic = document.createElement('img');
            schematic.src = getSlotSchematicUrl(slotKey);
            schematic.alt = slotKey;
            schematic.className = 'slot-schematic';
            schematic.draggable = false;
            btn.appendChild(schematic);
        }

        btn.addEventListener('click', (e) => onClick(e, btn));
        return btn;
    }

    _renderStats() {
        const req = this.player.getXpRequired();
        const pct = Math.min(100, Math.round((this.player.xp / req) * 100));

        this.elLevelBox.innerHTML = `
      <div class="level-header">
        <span class="level-badge">${this.t.level} ${this.player.level}</span>
        <span class="xp-text">${this.player.xp} / ${req} XP</span>
      </div>
      <div class="xp-bar-track">
        <div class="xp-bar-fill" style="width: ${pct}%"></div>
      </div>
    `;

        const s = this.player.getComputedStats();
        const rows = [
            { key: 'hp', label: this.t.hp, value: s.hp, accent: '#4ade80' },
            { key: 'armor', label: this.t.armor, value: s.armor, accent: '#e2e8f0' },
            { key: 'magicResist', label: this.t.magicResist, value: s.magicResist, accent: '#38bdf8' },
            { key: 'physicalDamage', label: this.t.physicalDamage, value: s.physicalDamage, accent: '#fb923c' },
            { key: 'magicPower', label: this.t.magicPower, value: s.magicPower, accent: '#c084fc' },
            { key: 'attackSpeed', label: this.t.attackSpeed, value: s.attackSpeed, accent: '#facc15' },
            { key: 'critChance', label: this.t.critChance, value: `${s.critChance}%`, accent: '#f87171' }
        ];

        this.elStatsList.innerHTML = rows
            .map(
                (r) => `
        <li class="stat-row">
          <span class="stat-left">
            <img class="stat-icon" src="${this.statIcons[r.key]}" alt="" draggable="false" />
            <span class="stat-label">${r.label}</span>
          </span>
          <span class="stat-value" style="color: ${r.accent}">${r.value}</span>
        </li>
      `
            )
            .join('');
    }

    _showTooltip(event, item) {
        const rarity = RARITIES[item.rarity] || RARITIES.common;
        const visual = getVisualForItem(item.baseId, item.level);
        const stats = computeItemStats(item);
        const sellPrice = computeItemSellPrice(item);

        const statLabels = {
            hp: this.t.hp,
            armor: this.t.armor,
            magicResist: this.t.magicResist,
            physicalDamage: this.t.physicalDamage,
            magicPower: this.t.magicPower,
            attackSpeed: this.t.attackSpeed,
            critChance: this.t.critChance
        };

        const lines = Object.entries(stats)
            .map(([key, val]) => `+${val}${key === 'critChance' ? '%' : ''} ${statLabels[key] || key}`)
            .join('<br>');

        this.elTooltip.innerHTML = `
      <div class="tooltip-name" style="color: ${rarity.color}">${visual.name[this.lang]}</div>
      <div class="tooltip-rarity">${this.t.dungeonLvl} ${item.level} • ${rarity.label[this.lang]}</div>
      <div class="tooltip-stats">${lines}</div>
      <div class="tooltip-sell-row">
        <span>${this.t.sellValue}</span>
        <span class="tooltip-sell-val">
          +${sellPrice}
          <img src="${this.coinIconUrl}" alt="Gold" draggable="false" />
        </span>
      </div>
    `;
        this.elTooltip.hidden = false;
        this._moveTooltip(event);
    }

    _moveTooltip(event) {
        const rect = this.container.getBoundingClientRect();
        const tipW = this.elTooltip.offsetWidth || 200;
        const tipH = this.elTooltip.offsetHeight || 130;
        const pad = 8;

        let x = event.clientX - rect.left + 12;
        let y = event.clientY - rect.top + 12;

        if (x + tipW > rect.width - pad) {
            x = Math.max(pad, event.clientX - rect.left - tipW - 12);
        }
        if (y + tipH > rect.height - pad) {
            y = Math.max(pad, rect.height - tipH - pad);
        }

        this.elTooltip.style.left = `${x}px`;
        this.elTooltip.style.top = `${y}px`;
    }

    _hideTooltip() {
        this.elTooltip.hidden = true;
    }

    show() {
        this.isVisible = true;
        this.overlay.hidden = false;
        this.render();
    }

    hide() {
        this.isVisible = false;
        this.overlay.hidden = true;
        this._closeItemActionMenu();
        this._closeSellAllConfirm();
        this._closeShop();
        this._hideTooltip();
    }
}