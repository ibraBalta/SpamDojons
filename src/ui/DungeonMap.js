import { DUNGEONS } from '../data/dungeons.js';

const TEXTS = {
    en: {
        heroBtn: 'HERO & GEAR',
        progress: 'DUNGEONS',
        locked: 'Complete previous dungeon',
        cleared: 'CLEARED',
        enter: 'ENTER',
        waves: 'waves + Boss'
    },
    fr: {
        heroBtn: 'HÉROS & ÉQUIP.',
        progress: 'DONJONS',
        locked: 'Terminez le donjon précédent',
        cleared: 'TERMINÉ',
        enter: 'ENTRER',
        waves: 'vagues + Boss'
    }
};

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

    _buildDOM() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'dungeon-map-overlay';
        this.overlay.hidden = true;

        this.overlay.innerHTML = `
            <div class="dungeon-map-shell">
                <header class="menu-top-bar">
                    <div class="top-bar-left">
                        <div class="gold-pill">
                            <span class="gold-coin-dot">●</span>
                            <span data-map-gold>0</span>
                        </div>
                        <div class="map-progress-pill">
                            <span>${this.t.progress}:</span>
                            <strong data-map-progress>0/10</strong>
                        </div>
                    </div>
                    <div class="top-bar-right">
                        <button type="button" class="map-hero-btn" data-open-hero>${this.t.heroBtn}</button>
                        <button type="button" class="top-mute-btn" data-map-mute aria-label="Mute">🔊</button>
                    </div>
                </header>

                <div class="world-map-stage">
                    <svg class="world-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
                    <div class="world-map-nodes"></div>
                </div>
            </div>
        `;

        this.goldEl = this.overlay.querySelector('[data-map-gold]');
        this.progressEl = this.overlay.querySelector('[data-map-progress]');
        this.pathsSvg = this.overlay.querySelector('.world-map-paths');
        this.nodesContainer = this.overlay.querySelector('.world-map-nodes');
        this.muteBtn = this.overlay.querySelector('[data-map-mute]');

        this.overlay.querySelector('[data-open-hero]').addEventListener('click', () => {
            this.audio.playClick();
            this.onOpenHero();
        });

        this.muteBtn.addEventListener('click', () => {
            this.audio.toggleMute();
        });

        this._updateMuteIcon(this.audio.isMuted());
        this.container.appendChild(this.overlay);
    }

    _updateMuteIcon(muted) {
        if (!this.muteBtn) return;
        this.muteBtn.textContent = muted ? '🔇' : '🔊';
        this.muteBtn.classList.toggle('is-muted', muted);
    }

    show() {
        this.isVisible = true;
        this.overlay.hidden = false;
        this.render();
    }

    hide() {
        this.isVisible = false;
        this.overlay.hidden = true;
    }

    render() {
        this.goldEl.textContent = this.playerState.gold;
        this.progressEl.textContent = `${this.playerState.completedDungeons.length}/${DUNGEONS.length}`;

        // Dessin des chemins entre les 10 donjons
        let svgMarkup = '';
        for (let i = 0; i < DUNGEONS.length - 1; i++) {
            const from = DUNGEONS[i];
            const to = DUNGEONS[i + 1];
            const pathUnlocked = this.playerState.isDungeonUnlocked(to.id);
            const midX = (from.mapPos.x + to.mapPos.x) / 2;
            const midY = (from.mapPos.y + to.mapPos.y) / 2 + (i % 2 === 0 ? -6 : 6);

            svgMarkup += `
                <path
                    d="M ${from.mapPos.x} ${from.mapPos.y} Q ${midX} ${midY} ${to.mapPos.x} ${to.mapPos.y}"
                    class="map-path-line ${pathUnlocked ? 'is-unlocked' : 'is-locked'}"
                />
            `;
        }
        this.pathsSvg.innerHTML = svgMarkup;

        // Dessin des 10 nœuds de donjons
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
            btn.title = unlocked
                ? `${dungeon.id}. ${dName} (+${dungeon.goldReward} Gold)`
                : this.t.locked;

            btn.innerHTML = `
                <div class="node-badge">${unlocked ? dungeon.id : '🔒'}</div>
                <div class="node-card">
                    <div class="node-title">${dName}</div>
                    <div class="node-meta">
                        ${unlocked
                ? `<span class="node-gold">+${dungeon.goldReward} 🪙</span>`
                : `<span class="node-lock-txt">${this.t.locked}</span>`
            }
                    </div>
                    ${completed ? `<span class="node-status-tag">${this.t.cleared}</span>` : ''}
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