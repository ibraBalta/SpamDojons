import { DUNGEONS } from '../data/dungeons.js';

const TEXTS = {
    en: {
        heroBtn: 'HERO & GEAR',
        locked: 'Complete previous dungeon',
        enter: 'ENTER',
        waves: 'waves + Boss'
    },
    fr: {
        heroBtn: 'HÉROS & ÉQUIP.',
        locked: 'Terminez le donjon précédent',
        enter: 'ENTRER',
        waves: 'vagues + Boss'
    }
};

const ICONS = {
    soundOn: `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        </svg>
    `,
    soundOff: `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <line x1="23" y1="9" x2="17" y2="15"></line>
            <line x1="17" y1="9" x2="23" y2="15"></line>
        </svg>
    `,
    lock: `
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2.5" ry="2.5"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
    `
};

// Carte ancienne jaunâtre, simple et épurée (1600x900)
const WORLD_MAP_SVG = `
    <svg class="world-map-bg-svg" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <defs>
            <radialGradient id="cgParchmentSea" cx="50%" cy="50%" r="72%">
                <stop offset="0%" stop-color="#efe3c6" />
                <stop offset="65%" stop-color="#dfd0ae" />
                <stop offset="100%" stop-color="#c4b087" />
            </radialGradient>
            <radialGradient id="cgParchmentLand" cx="50%" cy="48%" r="65%">
                <stop offset="0%" stop-color="#f5ecd6" />
                <stop offset="75%" stop-color="#e8d8b5" />
                <stop offset="100%" stop-color="#d6c299" />
            </radialGradient>
            <filter id="cgInkShadow" x="-3%" y="-3%" width="106%" height="108%">
                <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#5c492e" flood-opacity="0.28" />
            </filter>
        </defs>

        <!-- Fond parchemin (mer) -->
        <rect width="1600" height="900" fill="url(#cgParchmentSea)" />

        <!-- Grille cartographique discrète -->
        <g stroke="#8c7554" stroke-width="1" opacity="0.24">
            <line x1="0" y1="225" x2="1600" y2="225" />
            <line x1="0" y1="450" x2="1600" y2="450" />
            <line x1="0" y1="675" x2="1600" y2="675" />
            <line x1="400" y1="0" x2="400" y2="900" />
            <line x1="800" y1="0" x2="800" y2="900" />
            <line x1="1200" y1="0" x2="1200" y2="900" />
        </g>

        <!-- Cadre double de carte ancienne -->
        <rect x="18" y="18" width="1564" height="864" fill="none" stroke="#7a6344" stroke-width="2" opacity="0.45" />
        <rect x="26" y="26" width="1548" height="848" fill="none" stroke="#7a6344" stroke-width="1" stroke-dasharray="8 6" opacity="0.35" />

        <!-- Ligne de côte extérieure (remous à l'encre) -->
        <path d="M 62,335 Q 165,205 390,215 Q 530,115 745,115 Q 980,95 1190,145 Q 1405,98 1538,168 Q 1575,360 1522,678 Q 1365,805 1105,778 Q 840,815 568,778 Q 312,835 92,785 Q 44,572 62,335 Z"
              fill="none" stroke="#8c7554" stroke-width="1.6" stroke-dasharray="10 8" opacity="0.45" />

        <!-- Continent principal -->
        <g filter="url(#cgInkShadow)">
            <path d="M 82,345 Q 178,225 395,235 Q 535,132 745,132 Q 975,112 1185,162 Q 1395,112 1520,178 Q 1555,360 1502,662 Q 1352,782 1102,755 Q 840,792 568,755 Q 315,812 110,765 Q 64,562 82,345 Z"
                  fill="url(#cgParchmentLand)" stroke="#6e573a" stroke-width="3" stroke-linejoin="round" />
        </g>

        <!-- Baie sud (Ruines Englouties) -->
        <path d="M 425,764 Q 465,602 535,612 Q 602,622 615,758"
              fill="#dfd0ae" stroke="#6e573a" stroke-width="2.2" stroke-linejoin="round" />

        <!-- Rivières tracées à l'encre -->
        <g fill="none" stroke="#856e4e" stroke-linecap="round" opacity="0.55">
            <path d="M 730,315 Q 655,440 555,540 T 518,615" stroke-width="3.5" />
            <path d="M 970,320 Q 1035,435 975,565 T 1035,745" stroke-width="3" />
        </g>

        <!-- Reliefs minimalistes à l'encre sépia : Montagnes Nord -->
        <g fill="none" stroke="#6e573a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.6">
            <polyline points="560,215 588,172 616,215" />
            <polyline points="602,220 634,165 666,220" />
            <polyline points="835,215 868,162 901,215" />
            <polyline points="888,222 925,155 962,222" />
            <polyline points="1015,215 1048,168 1081,215" />
            <!-- Monts Est -->
            <polyline points="1365,485 1398,432 1431,485" />
            <polyline points="1415,492 1445,445 1475,492" />
        </g>

        <!-- Petits bosquets dessinés à l'encre (Sud-Ouest) -->
        <g fill="none" stroke="#6e573a" stroke-width="1.8" stroke-linecap="round" opacity="0.5">
            <path d="M 122,565 Q 132,542 142,565 M 138,568 Q 148,548 158,568" />
            <path d="M 215,645 Q 225,622 235,645 M 232,648 Q 242,628 252,648" />
            <path d="M 255,345 Q 265,325 275,345" />
        </g>

        <!-- Rose des vents sobre à l'encre sépia -->
        <g transform="translate(74, 828)" stroke="#6e573a" fill="none" opacity="0.65">
            <circle cx="0" cy="0" r="32" stroke-width="1.5" />
            <circle cx="0" cy="0" r="25" stroke-width="1" stroke-dasharray="3 3" />
            <polygon points="0,-36 6,-6 0,0 -6,-6" fill="#6e573a" />
            <polygon points="0,36 6,6 0,0 -6,6" />
            <polygon points="-36,0 -6,6 0,0 -6,-6" />
            <polygon points="36,0 6,6 0,0 6,-6" />
            <circle cx="0" cy="0" r="3.5" fill="#efe3c6" />
        </g>
    </svg>
`;

// Mini-illustrations des 10 donjons
function buildDungeonMiniIllustration(dungeon) {
    const accent = dungeon.theme?.accent || '#fbbf24';
    const skyTop = dungeon.theme?.skyTop || '#1e293b';
    const skyBot = dungeon.theme?.skyBot || '#334155';
    const groundTop = dungeon.theme?.groundTop || '#475569';
    const groundBot = dungeon.theme?.groundBot || '#0f172a';
    const skyGradId = `dngSky-${dungeon.id}`;

    const scenesById = {
        1: `
            <polygon points="22,64 42,26 62,64" fill="#1b4332" opacity="0.55" />
            <polygon points="82,64 102,22 122,64" fill="#1b4332" opacity="0.55" />
            <g stroke="#0d1b12" stroke-width="2" stroke-linejoin="round">
                <path d="M 38,68 Q 34,34 52,22 Q 70,12 88,22 Q 106,34 102,68 L 84,68 Q 84,42 70,42 Q 56,42 56,68 Z" fill="#5c3a21" />
                <path d="M 56,68 Q 56,42 70,42 Q 84,42 84,68 Z" fill="#0b140d" />
                <ellipse cx="42" cy="24" rx="22" ry="13" fill="#2d6a4f" />
                <ellipse cx="98" cy="24" rx="22" ry="13" fill="#2d6a4f" />
                <ellipse cx="70" cy="16" rx="28" ry="14" fill="#40916c" />
                <circle cx="70" cy="54" r="4" fill="${accent}" />
                <rect x="26" y="61" width="4" height="7" fill="#fef3c7" />
                <path d="M 21,62 Q 28,53 35,62 Z" fill="${accent}" />
                <rect x="110" y="62" width="4" height="6" fill="#fef3c7" />
                <path d="M 106,63 Q 112,55 118,63 Z" fill="${accent}" />
            </g>
        `,
        2: `
            <ellipse cx="70" cy="70" rx="58" ry="10" fill="#134e4a" />
            <ellipse cx="70" cy="70" rx="44" ry="6" fill="${accent}" opacity="0.35" />
            <g stroke="#0b1c1a" stroke-width="2" stroke-linejoin="round">
                <path d="M 24,68 Q 20,34 10,20 M 22,42 Q 36,32 46,24" stroke="#2d3a34" stroke-width="5" fill="none" stroke-linecap="round" />
                <path d="M 116,68 Q 120,32 130,18 M 118,40 Q 104,30 94,22" stroke="#2d3a34" stroke-width="5" fill="none" stroke-linecap="round" />
                <path d="M 44,68 L 54,48 L 86,48 L 96,68 Z" fill="#784b2a" />
                <line x1="48" y1="60" x2="92" y2="60" />
                <line x1="51" y1="54" x2="89" y2="54" />
                <rect x="46" y="42" width="4" height="26" fill="#5c361c" />
                <rect x="90" y="42" width="4" height="26" fill="#5c361c" />
                <circle cx="48" cy="40" r="3.5" fill="${accent}" />
                <circle cx="92" cy="40" r="3.5" fill="${accent}" />
            </g>
            <circle cx="70" cy="30" r="2.5" fill="${accent}" />
            <circle cx="34" cy="24" r="2" fill="${accent}" />
        `,
        3: `
            <g stroke="#0f172a" stroke-width="2" stroke-linejoin="round">
                <polygon points="34,34 70,14 106,34" fill="#64748b" />
                <rect x="38" y="34" width="64" height="6" fill="#94a3b8" />
                <rect x="42" y="40" width="9" height="26" fill="#cbd5e1" />
                <rect x="89" y="40" width="9" height="26" fill="#cbd5e1" />
                <rect x="20" y="46" width="9" height="20" fill="#94a3b8" />
                <polygon points="20,46 29,46 26,39 20,42" fill="#cbd5e1" />
                <path d="M 55,66 L 55,46 Q 70,36 85,46 L 85,66 Z" fill="#09131f" />
                <circle cx="70" cy="54" r="6" fill="${accent}" opacity="0.85" />
            </g>
            <path d="M 8,68 Q 38,63 70,68 T 132,68" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" />
        `,
        4: `
            <g stroke="#090817" stroke-width="2" stroke-linejoin="round">
                <polygon points="10,68 38,14 102,14 130,68" fill="#312e81" />
                <path d="M 44,68 L 44,40 Q 70,22 96,40 L 96,68 Z" fill="#0b0a1c" />
                <polygon points="54,28 59,40 64,29" fill="#6366f1" />
                <polygon points="76,29 81,41 86,28" fill="#6366f1" />
                <polygon points="22,68 30,38 39,68" fill="${accent}" />
                <polygon points="33,68 41,48 47,68" fill="#c7d2fe" />
                <polygon points="101,68 109,36 118,68" fill="${accent}" />
                <polygon points="94,68 100,48 106,68" fill="#c7d2fe" />
            </g>
        `,
        5: `
            <g stroke="#1c0a05" stroke-width="2" stroke-linejoin="round">
                <polygon points="4,68 18,16 48,22 44,68" fill="#b45309" />
                <polygon points="136,68 122,14 92,22 96,68" fill="#b45309" />
                <path d="M 44,30 Q 70,40 96,30" fill="none" stroke="#fde68a" stroke-width="2.5" />
                <path d="M 48,68 Q 52,42 70,40 Q 88,42 92,68 Z" fill="#f5f5f4" />
                <path d="M 56,68 L 56,52 Q 70,44 84,52 L 84,68 Z" fill="#1c0a05" />
                <circle cx="61" cy="46" r="2.5" fill="#1c0a05" />
                <circle cx="79" cy="46" r="2.5" fill="#1c0a05" />
            </g>
            <path d="M 24,72 Q 70,66 116,72" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round" />
        `,
        6: `
            <g stroke="#0c1926" stroke-width="2" stroke-linejoin="round">
                <polygon points="8,66 44,14 80,66" fill="#476c8a" />
                <polygon points="32,32 44,14 56,32 48,27 44,34 40,27" fill="#f8fafc" />
                <polygon points="56,66 96,10 134,66" fill="#5c85a6" />
                <polygon points="82,30 96,10 110,30 101,25 96,33 91,25" fill="#f8fafc" />
                <path d="M 52,66 L 58,42 L 82,42 L 88,66 Z" fill="#1e3a5f" />
                <path d="M 61,66 L 61,48 L 79,48 L 79,66 Z" fill="#091524" />
                <circle cx="70" cy="36" r="3.5" fill="${accent}" />
            </g>
        `,
        7: `
            <circle cx="106" cy="22" r="11" fill="${accent}" opacity="0.45" />
            <g stroke="#0d0617" stroke-width="2" stroke-linejoin="round">
                <polygon points="36,36 70,12 104,36" fill="#4c1d95" />
                <rect x="68" y="5" width="4" height="9" fill="#c084fc" />
                <rect x="65" y="8" width="10" height="3" fill="#c084fc" />
                <rect x="42" y="36" width="56" height="30" fill="#581c87" />
                <circle cx="70" cy="26" r="5" fill="${accent}" />
                <path d="M 57,66 L 57,46 Q 70,36 83,46 L 83,66 Z" fill="#090410" />
                <line x1="65" y1="42" x2="65" y2="66" stroke="#94a3b8" stroke-width="1.5" />
                <line x1="75" y1="42" x2="75" y2="66" stroke="#94a3b8" stroke-width="1.5" />
            </g>
        `,
        8: `
            <g stroke="#111a0b" stroke-width="2" stroke-linejoin="round">
                <path d="M 22,68 Q 16,38 38,20 Q 30,42 36,68 Z" fill="#3f6212" />
                <path d="M 118,68 Q 124,38 102,20 Q 110,42 104,68 Z" fill="#3f6212" />
                <polygon points="48,68 58,34 82,34 92,68" fill="#293818" />
                <path d="M 58,68 L 62,46 L 78,46 L 82,68 Z" fill="#0c1207" />
                <ellipse cx="70" cy="68" rx="28" ry="6" fill="${accent}" />
            </g>
            <circle cx="62" cy="54" r="3" fill="${accent}" />
            <circle cx="78" cy="48" r="2.5" fill="${accent}" />
            <circle cx="70" cy="39" r="3.5" fill="${accent}" />
        `,
        9: `
            <g stroke="#090808" stroke-width="2" stroke-linejoin="round">
                <rect x="22" y="24" width="20" height="44" fill="#292524" />
                <polygon points="19,24 32,10 45,24" fill="#44403c" />
                <rect x="98" y="24" width="20" height="44" fill="#292524" />
                <polygon points="95,24 108,10 121,24" fill="#44403c" />
                <rect x="42" y="30" width="56" height="38" fill="#1c1917" />
                <path d="M 42,30 L 42,24 L 50,24 L 50,30 L 58,30 L 58,24 L 66,24 L 66,30 L 74,30 L 74,24 L 82,24 L 82,30 L 90,30 L 90,24 L 98,24 L 98,30" fill="#44403c" />
                <path d="M 56,68 L 56,46 Q 70,34 84,46 L 84,68 Z" fill="#090808" />
                <polygon points="32,32 38,32 38,48 35,44 32,48" fill="${accent}" />
                <polygon points="102,32 108,32 108,48 105,44 102,48" fill="${accent}" />
            </g>
        `,
        10: `
            <g stroke="#140404" stroke-width="2" stroke-linejoin="round">
                <polygon points="6,68 44,14 96,14 134,68" fill="#450a0a" />
                <path d="M 42,22 Q 26,8 38,4 Q 44,14 52,18 Z" fill="#7f1d1d" />
                <path d="M 98,22 Q 114,8 102,4 Q 96,14 88,18 Z" fill="#7f1d1d" />
                <polygon points="50,68 56,38 70,26 84,38 90,68" fill="#120303" />
                <polygon points="58,28 62,36 66,28" fill="#fef08a" />
                <polygon points="74,28 78,36 82,28" fill="#fef08a" />
                <path d="M 48,70 Q 70,62 92,70" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" />
                <circle cx="70" cy="48" r="5" fill="${accent}" />
            </g>
        `
    };

    const scene = scenesById[dungeon.id] || scenesById[1];

    return `
        <svg class="node-thumb-svg" viewBox="0 0 140 86" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <linearGradient id="${skyGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="${skyTop}" />
                    <stop offset="100%" stop-color="${skyBot}" />
                </linearGradient>
            </defs>
            <rect width="140" height="86" fill="url(#${skyGradId})" />
            <rect x="0" y="64" width="140" height="22" fill="${groundTop}" />
            <rect x="0" y="72" width="140" height="14" fill="${groundBot}" />
            ${scene}
        </svg>
    `;
}

export class DungeonMap {
    constructor(container, playerState, audio, locale, { onSelectDungeon, onOpenHero }) {
        this.container = container;
        this.playerState = playerState;
        this.audio = audio;
        this.lang = TEXTS[locale] ? locale : 'en';
        this.t = TEXTS[this.lang];
        this.onSelectDungeon = onSelectDungeon;
        this.onOpenHero = onOpenHero;

        this.isVisible = false;
        this._buildDOM();

        this.playerState.subscribe(() => {
            if (this.isVisible) this.render();
        });

        this.audio.subscribe((muted) => {
            this._updateMuteIcon(muted);
        });
    }

    _isPlatformMuted() {
        if (
            window.CrazyGames &&
            window.CrazyGames.SDK &&
            window.CrazyGames.SDK.environment !== 'disabled' &&
            window.CrazyGames.SDK.game?.settings
        ) {
            return Boolean(window.CrazyGames.SDK.game.settings.muteAudio);
        }
        return false;
    }

    _buildDOM() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'dungeon-map-overlay';
        this.overlay.hidden = true;

        this.overlay.innerHTML = `
            <div class="dungeon-map-shell">
                <header class="menu-top-bar">
                    <div class="top-bar-left"></div>
                    <div class="top-bar-right">
                        <button type="button" class="map-hero-btn" data-open-hero>${this.t.heroBtn}</button>
                        <button type="button" class="top-mute-btn" data-map-mute aria-label="Mute"></button>
                    </div>
                </header>

                <div class="world-map-stage">
                    <div class="world-map-bg">${WORLD_MAP_SVG}</div>
                    <svg class="world-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
                    <div class="world-map-nodes"></div>
                </div>
            </div>
        `;

        this.pathsSvg = this.overlay.querySelector('.world-map-paths');
        this.nodesContainer = this.overlay.querySelector('.world-map-nodes');
        this.muteBtn = this.overlay.querySelector('[data-map-mute]');

        this.overlay.querySelector('[data-open-hero]').addEventListener('click', () => {
            this.audio.playClick();
            this.onOpenHero();
        });

        this.muteBtn.addEventListener('click', () => {
            if (this._isPlatformMuted()) return;
            this.audio.toggleMute();
        });

        this._updateMuteIcon(this.audio.isMuted() || this._isPlatformMuted());
        this.container.appendChild(this.overlay);
    }

    _updateMuteIcon(muted) {
        if (!this.muteBtn) return;
        const effectiveMuted = muted || this._isPlatformMuted();
        this.muteBtn.innerHTML = effectiveMuted ? ICONS.soundOff : ICONS.soundOn;
        this.muteBtn.classList.toggle('is-muted', effectiveMuted);
    }

    show() {
        this.isVisible = true;
        this.overlay.hidden = false;
        this._updateMuteIcon(this.audio.isMuted());
        this.render();
    }

    hide() {
        this.isVisible = false;
        this.overlay.hidden = true;
    }

    render() {
        let svgMarkup = '';
        for (let i = 0; i < DUNGEONS.length - 1; i++) {
            const from = DUNGEONS[i];
            const to = DUNGEONS[i + 1];
            const pathUnlocked = this.playerState.isDungeonUnlocked(to.id);
            const midX = (from.mapPos.x + to.mapPos.x) / 2;
            const midY = (from.mapPos.y + to.mapPos.y) / 2 + (i % 2 === 0 ? -6 : 6);
            const dAttr = `M ${from.mapPos.x} ${from.mapPos.y} Q ${midX} ${midY} ${to.mapPos.x} ${to.mapPos.y}`;

            svgMarkup += `
                <path d="${dAttr}" class="map-path-outline" />
                <path d="${dAttr}" class="map-path-line ${pathUnlocked ? 'is-unlocked' : 'is-locked'}" />
            `;
        }
        this.pathsSvg.innerHTML = svgMarkup;

        this.nodesContainer.innerHTML = '';
        for (const dungeon of DUNGEONS) {
            const unlocked = this.playerState.isDungeonUnlocked(dungeon.id);
            const completed = this.playerState.isDungeonCompleted(dungeon.id);
            const isCurrent = unlocked && !completed;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `dungeon-node ${unlocked ? 'is-unlocked' : 'is-locked'} ${completed ? 'is-completed' : ''} ${isCurrent ? 'is-current' : ''}`;
            btn.style.left = `${dungeon.mapPos.x}%`;
            btn.style.top = `${dungeon.mapPos.y}%`;
            btn.style.setProperty('--node-accent', dungeon.theme.accent);
            btn.disabled = !unlocked;

            const dName = dungeon.name[this.lang] || dungeon.name.en;
            btn.title = unlocked ? `${dungeon.id}. ${dName}` : this.t.locked;

            const customImage = dungeon.image || dungeon.thumbnail;
            const visualMarkup = customImage
                ? `<img class="node-thumb-img" src="${customImage}" alt="${dName}" loading="lazy" />`
                : buildDungeonMiniIllustration(dungeon);

            btn.innerHTML = `
                <div class="node-thumbnail">
                    ${visualMarkup}
                    <span class="node-index">${dungeon.id}</span>
                    ${!unlocked ? `<div class="node-lock-overlay">${ICONS.lock}</div>` : ''}
                </div>
                <div class="node-card">
                    <div class="node-title">${dName}</div>
                    ${!unlocked ? `<div class="node-meta"><span class="node-lock-txt">${this.t.locked}</span></div>` : ''}
                </div>
            `;

            if (unlocked) {
                btn.addEventListener('click', () => {
                    this.audio.playClick();
                    this.onSelectDungeon(dungeon);
                });
            }

            this.nodesContainer.appendChild(btn);
        }
    }
}