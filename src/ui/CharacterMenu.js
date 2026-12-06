import {
    EQUIPMENT_CATALOG,
    RARITIES,
    getVisualForItem,
    computeItemStats,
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

function createGoldCoinDataUrl() {
    const canvas = document.createElement('canvas');
    canvas.width = 14;
    canvas.height = 14;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = '#0c0e14';
    ctx.fillRect(4, 1, 6, 12);
    ctx.fillRect(2, 3, 10, 8);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(4, 2, 6, 10);
    ctx.fillRect(3, 3, 8, 8);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(4, 3, 6, 8);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(5, 4, 4, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(5, 4, 2, 2);

    return canvas.toDataURL();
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

      <div class="item-tooltip" data-el="tooltip" hidden></div>
    `;

        this.container.appendChild(this.overlay);

        this.elGoldValue = this.overlay.querySelector('[data-el="gold-value"]');
        this.elShopBtn = this.overlay.querySelector('[data-el="shop-btn"]');
        this.elMuteBtn = this.overlay.querySelector('[data-el="mute-btn"]');
        this.elMuteIcon = this.overlay.querySelector('[data-el="mute-icon"]');

        this.elInventory = this.overlay.querySelector('[data-el="inventory-grid"]');
        this.elEquipLeft = this.overlay.querySelector('[data-el="equip-left"]');
        this.elEquipRight = this.overlay.querySelector('[data-el="equip-right"]');
        this.elEquipBottom = this.overlay.querySelector('[data-el="equip-bottom"]');
        this.elFoxFrame = this.overlay.querySelector('[data-el="fox-frame"]');
        this.elLevelBox = this.overlay.querySelector('[data-el="level-box"]');
        this.elStatsList = this.overlay.querySelector('[data-el="stats-list"]');
        this.elTooltip = this.overlay.querySelector('[data-el="tooltip"]');
        this.elPlayBtn = this.overlay.querySelector('[data-el="play-btn"]');

        this.elShopModal = this.overlay.querySelector('[data-el="shop-modal"]');
        this.elShopCloseBtn = this.overlay.querySelector('[data-el="shop-close-btn"]');
        this.elShopOffers = this.overlay.querySelector('[data-el="shop-offers"]');

        this.elFoxFrame.appendChild(this.foxPortrait.canvas);

        this.elMuteBtn.addEventListener('click', () => {
            this.audio.toggleMute();
        });

        this.elShopBtn.addEventListener('click', () => {
            this.audio.playClick();
            this._openShop();
        });

        this.elShopCloseBtn.addEventListener('click', () => {
            this.audio.playClick();
            this._closeShop();
        });

        this.elPlayBtn.addEventListener('click', () => {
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
        this.elInventory.innerHTML = '';
        this.player.inventory.forEach((item, index) => {
            const slotEl = this._createSlotElement({
                item,
                slotKey: null,
                onClick: () => {
                    if (item) {
                        this._hideTooltip();
                        this.audio.playEquip();
                        this.player.equipFromInventory(index);
                    }
                }
            });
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

        btn.addEventListener('click', onClick);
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
    `;
        this.elTooltip.hidden = false;
        this._moveTooltip(event);
    }

    _moveTooltip(event) {
        const rect = this.container.getBoundingClientRect();
        const x = event.clientX - rect.left + 12;
        const y = event.clientY - rect.top + 12;
        this.elTooltip.style.left = `${Math.min(x, rect.width - 200)}px`;
        this.elTooltip.style.top = `${Math.min(y, rect.height - 115)}px`;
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
        this._closeShop();
        this._hideTooltip();
    }
}