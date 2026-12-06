import { DUNGEONS } from '../data/dungeons.js';
import { INVENTORY_SIZE, TOTAL_DUNGEONS } from '../systems/PlayerState.js';

export class DevTools {
    constructor({ playerState, sdk }) {
        this.playerState = playerState;
        this.sdk = sdk;
        this.isCollapsed = false;
        this.confirmReset = false;
        this.resetTimeout = null;

        this._injectStyles();
        this._buildDOM();
    }

    _injectStyles() {
        if (document.getElementById('cg-devtools-style')) return;

        const style = document.createElement('style');
        style.id = 'cg-devtools-style';
        style.textContent = `
            .cg-devtools {
                position: fixed;
                bottom: max(12px, env(safe-area-inset-bottom));
                left: max(12px, env(safe-area-inset-left));
                z-index: 9999;
                width: 215px;
                background: rgba(10, 15, 25, 0.94);
                border: 1.5px solid #475569;
                border-radius: 10px;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
                font-family: "Trebuchet MS", "Segoe UI", sans-serif;
                color: #f8fafc;
                overflow: hidden;
                user-select: none;
                -webkit-user-select: none;
                -moz-user-select: none;
                -ms-user-select: none;
            }
            .cg-devtools.is-collapsed {
                width: auto;
            }
            .cg-devtools-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                padding: 7px 10px;
                background: #1e293b;
                border-bottom: 1px solid #334155;
                cursor: pointer;
            }
            .cg-devtools.is-collapsed .cg-devtools-header {
                border-bottom: none;
            }
            .cg-devtools-title {
                font-size: 11px;
                font-weight: 800;
                letter-spacing: 0.06em;
                color: #38bdf8;
            }
            .cg-devtools-toggle {
                background: #0f172a;
                color: #e2e8f0;
                border: 1px solid #475569;
                border-radius: 5px;
                width: 22px;
                height: 20px;
                font-size: 13px;
                font-weight: 800;
                line-height: 1;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 0;
            }
            .cg-devtools-toggle:hover {
                border-color: #38bdf8;
                color: #38bdf8;
            }
            .cg-devtools-body {
                display: flex;
                flex-direction: column;
                gap: 6px;
                padding: 9px;
            }
            .cg-devtools.is-collapsed .cg-devtools-body {
                display: none;
            }
            .cg-dev-btn {
                width: 100%;
                padding: 6px 9px;
                border-radius: 6px;
                border: 1px solid #334155;
                background: #1e293b;
                color: #f1f5f9;
                font-size: 12px;
                font-weight: 700;
                text-align: left;
                cursor: pointer;
                transition: background 0.12s, border-color 0.12s;
            }
            .cg-dev-btn:hover {
                background: #273549;
                border-color: #64748b;
            }
            .cg-dev-btn.is-gold {
                border-color: rgba(250, 204, 21, 0.45);
                color: #fde047;
            }
            .cg-dev-btn.is-dungeon {
                border-color: rgba(74, 222, 128, 0.45);
                color: #86efac;
            }
            .cg-dev-btn.is-warn {
                border-color: rgba(251, 146, 60, 0.45);
                color: #fdba74;
            }
            .cg-dev-btn.is-danger {
                border-color: rgba(248, 113, 113, 0.55);
                color: #fca5a5;
            }
            .cg-dev-btn.is-danger.is-confirm {
                background: #7f1d1d;
                border-color: #ef4444;
                color: #ffffff;
            }
            .cg-devtools-status {
                font-size: 11px;
                color: #94a3b8;
                min-height: 14px;
                padding-top: 2px;
                text-align: center;
            }
        `;
        document.head.appendChild(style);
    }

    _buildDOM() {
        this.root = document.createElement('aside');
        this.root.className = 'cg-devtools';
        this.root.innerHTML = `
            <div class="cg-devtools-header" data-dev-header>
                <span class="cg-devtools-title">DEV TOOLS</span>
                <button type="button" class="cg-devtools-toggle" data-dev-toggle aria-label="Réduire">−</button>
            </div>
            <div class="cg-devtools-body">
                <button type="button" class="cg-dev-btn is-gold" data-action="gold">+1000 Gold</button>
                <button type="button" class="cg-dev-btn is-dungeon" data-action="dungeon">Valider Donjon</button>
                <button type="button" class="cg-dev-btn is-warn" data-action="clear-inv">Vider Inventaire</button>
                <button type="button" class="cg-dev-btn is-danger" data-action="reset">Reset Save</button>
                <div class="cg-devtools-status" data-dev-status>Prêt</div>
            </div>
        `;

        this.toggleBtn = this.root.querySelector('[data-dev-toggle]');
        this.statusEl = this.root.querySelector('[data-dev-status]');
        this.resetBtn = this.root.querySelector('[data-action="reset"]');

        this.root.querySelector('[data-dev-header]').addEventListener('click', () => {
            this._toggleCollapse();
        });

        this.root.querySelector('[data-action="gold"]').addEventListener('click', () => {
            this._addGold(1000);
        });

        this.root.querySelector('[data-action="dungeon"]').addEventListener('click', () => {
            this._completeCurrentDungeon();
        });

        this.root.querySelector('[data-action="clear-inv"]').addEventListener('click', () => {
            this._clearInventory();
        });

        this.resetBtn.addEventListener('click', () => {
            this._handleResetSave();
        });

        document.body.appendChild(this.root);
    }

    _toggleCollapse() {
        this.isCollapsed = !this.isCollapsed;
        this.root.classList.toggle('is-collapsed', this.isCollapsed);
        this.toggleBtn.textContent = this.isCollapsed ? '+' : '−';
    }

    _setStatus(msg) {
        this.statusEl.textContent = msg;
    }

    _addGold(amount) {
        this.playerState.addGold(amount);
        this._setStatus(`+${amount} Gold (${this.playerState.gold})`);
    }

    _completeCurrentDungeon() {
        let targetId = this.playerState.unlockedDungeon;

        if (this.playerState.isDungeonCompleted(targetId)) {
            const nextUncompleted = DUNGEONS.find((d) => !this.playerState.isDungeonCompleted(d.id));
            if (!nextUncompleted) {
                this._setStatus('Tous les donjons validés !');
                return;
            }
            targetId = nextUncompleted.id;
        }

        const dungeonData = DUNGEONS.find((d) => d.id === targetId);
        const reward = dungeonData ? dungeonData.goldReward : 0;

        this.playerState.completeDungeon(targetId, reward);

        const pct = (this.playerState.completedDungeons.length / TOTAL_DUNGEONS) * 100;
        if (this.sdk && typeof this.sdk.reportGameCompletedPercentage === 'function') {
            this.sdk.reportGameCompletedPercentage(pct);
        }

        this._setStatus(`Donjon ${targetId} validé (+${reward}g)`);
    }

    _clearInventory() {
        this.playerState.inventory = new Array(INVENTORY_SIZE).fill(null);
        this.playerState._notify();
        this._setStatus('Inventaire vidé');
    }

    _handleResetSave() {
        if (!this.confirmReset) {
            this.confirmReset = true;
            this.resetBtn.classList.add('is-confirm');
            this.resetBtn.textContent = 'Confirmer Reset ?';
            this._setStatus('Clique encore pour effacer');

            clearTimeout(this.resetTimeout);
            this.resetTimeout = setTimeout(() => {
                this.confirmReset = false;
                this.resetBtn.classList.remove('is-confirm');
                this.resetBtn.textContent = 'Reset Save';
                this._setStatus('Annulé');
            }, 3000);
            return;
        }

        clearTimeout(this.resetTimeout);
        try {
            if (this.sdk && typeof this.sdk.saveData === 'function') {
                this.sdk.saveData('fox_rpg_save_v2', null);
            }
            localStorage.removeItem('fox_rpg_save_v2');

            if (
                window.CrazyGames &&
                window.CrazyGames.SDK &&
                window.CrazyGames.SDK.environment !== 'disabled' &&
                window.CrazyGames.SDK.data
            ) {
                window.CrazyGames.SDK.data.removeItem('fox_rpg_save_v2');
            }
        } catch (err) {
            console.warn('[DevTools] Reset error:', err);
        }

        window.location.reload();
    }

    destroy() {
        clearTimeout(this.resetTimeout);
        this.root?.remove();
        document.getElementById('cg-devtools-style')?.remove();
    }
}