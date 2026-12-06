import { FoxPortrait } from './FoxPortrait.js';
import { rollDropForEnemy, drawEnemySprite } from '../data/dungeons.js';
import { getVisualForItem, getItemIconDataUrl, RARITIES } from '../data/items.js';

const TEXTS = {
    en: {
        wave: 'WAVE',
        boss: 'BOSS',
        retreat: 'RETREAT',
        victory: 'DUNGEON CLEARED!',
        defeat: 'DEFEATED',
        goldEarned: 'Gold Reward',
        noGold: '0 Gold (Finish dungeon to earn gold)',
        xpEarned: 'XP Gained',
        lootTitle: 'Items Looted',
        noLoot: 'No items dropped',
        bagFull: 'Bag Full!',
        continueBtn: 'BACK TO MAP',
        autoTag: 'AUTO-BATTLE'
    },
    fr: {
        wave: 'VAGUE',
        boss: 'BOSS',
        retreat: 'FUIR',
        victory: 'DONJON TERMINÉ !',
        defeat: 'DÉFAITE',
        goldEarned: 'Or gagné',
        noGold: '0 Or (Terminez le donjon pour gagner l’or)',
        xpEarned: 'XP gagnée',
        lootTitle: 'Objets récupérés',
        noLoot: 'Aucun objet récupéré',
        bagFull: 'Sac plein !',
        continueBtn: 'RETOUR À LA CARTE',
        autoTag: 'COMBAT AUTO'
    }
};

export class DungeonBattle {
    constructor(container, playerState, audio, sdk, { onExitToMap }) {
        this.container = container;
        this.playerState = playerState;
        this.audio = audio;
        this.sdk = sdk;
        this.lang = TEXTS[sdk.locale] ? sdk.locale : 'en';
        this.t = TEXTS[this.lang];
        this.onExitToMap = onExitToMap;

        this.isActive = false;
        this.rafId = null;
        this.lastFrameTime = 0;

        this.foxRenderer = new FoxPortrait();
        this._buildDOM();
    }

    _buildDOM() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'dungeon-battle-overlay';
        this.overlay.hidden = true;

        this.overlay.innerHTML = `
            <div class="battle-shell">
                <header class="menu-top-bar">
                    <div class="top-bar-left">
                        <span class="battle-dungeon-title" data-battle-title></span>
                        <span class="battle-wave-pill" data-battle-wave></span>
                        <span class="battle-auto-badge">${this.t.autoTag}</span>
                    </div>
                    <div class="top-bar-right">
                        <button type="button" class="battle-retreat-btn" data-retreat>${this.t.retreat}</button>
                    </div>
                </header>

                <div class="battle-arena-wrap">
                    <canvas class="battle-canvas" width="320" height="180"></canvas>
                </div>

                <div class="battle-loot-strip" data-loot-strip></div>

                <div class="battle-result-backdrop" data-result-modal hidden>
                    <div class="battle-result-box">
                        <h2 class="result-title" data-result-title></h2>
                        <div class="result-rewards">
                            <div class="result-row" data-result-gold></div>
                            <div class="result-row" data-result-xp></div>
                        </div>
                        <div class="result-loot-label">${this.t.lootTitle}</div>
                        <div class="result-loot-grid" data-result-loot></div>
                        <button type="button" class="play-cta-btn" data-result-continue>${this.t.continueBtn}</button>
                    </div>
                </div>
            </div>
        `;

        this.titleEl = this.overlay.querySelector('[data-battle-title]');
        this.waveEl = this.overlay.querySelector('[data-battle-wave]');
        this.canvas = this.overlay.querySelector('.battle-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;

        this.lootStripEl = this.overlay.querySelector('[data-loot-strip]');
        this.resultModal = this.overlay.querySelector('[data-result-modal]');
        this.resultTitleEl = this.overlay.querySelector('[data-result-title]');
        this.resultGoldEl = this.overlay.querySelector('[data-result-gold]');
        this.resultXpEl = this.overlay.querySelector('[data-result-xp]');
        this.resultLootEl = this.overlay.querySelector('[data-result-loot]');

        this.overlay.querySelector('[data-retreat]').addEventListener('click', () => {
            this.audio.playClick();
            this.stopAndExit();
        });

        this.overlay.querySelector('[data-result-continue]').addEventListener('click', () => {
            this.audio.playClick();
            this.stopAndExit();
        });

        this.container.appendChild(this.overlay);
    }

    start(dungeon) {
        this.dungeon = dungeon;
        this.isActive = true;
        this.isFinished = false;
        this.resultModal.hidden = true;
        this.overlay.hidden = false;

        this.foxRenderer.setEquipment(this.playerState.equipment);
        const stats = this.playerState.getComputedStats();

        this.player = {
            maxHp: stats.hp,
            hp: stats.hp,
            armor: stats.armor,
            magicResist: stats.magicResist,
            physicalDamage: stats.physicalDamage,
            magicPower: stats.magicPower,
            critChance: stats.critChance,
            isMage: this.playerState.equipment.weapon?.baseId === 'staff',
            hasPet: Boolean(this.playerState.equipment.pet),
            attackTimer: 0,
            attackInterval: 1.0,
            lungeTimer: 0,
            hurtTimer: 0,
            attackCount: 0
        };

        this.waveIndex = 0;
        this.totalXpGained = 0;
        this.lootedItems = [];
        this.lootStripEl.innerHTML = '';

        this.floatingTexts = [];
        this.projectiles = [];
        this.particles = [];
        this.animClock = 0;
        this.waveTransitionTimer = 0;

        this.titleEl.textContent = `${dungeon.id}. ${dungeon.name[this.lang] || dungeon.name.en}`;
        this._spawnWave(0);

        this.sdk.setGameContext({ dungeon: dungeon.id });
        this.sdk.gameplayStart();

        this.lastFrameTime = performance.now();
        this._loop(this.lastFrameTime);
    }

    stopAndExit() {
        this.isActive = false;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        this.overlay.hidden = true;
        this.sdk.clearGameContext();
        this.onExitToMap();
    }

    _spawnWave(index) {
        const waveDef = this.dungeon.waves[index];
        this.enemy = {
            ...waveDef,
            maxHp: waveDef.hp,
            hp: waveDef.hp,
            attackTimer: 0.35,
            attackInterval: waveDef.isBoss ? 1.45 : 1.35,
            lungeTimer: 0,
            hurtTimer: 0,
            deathTimer: 0,
            isDead: false
        };

        const totalWaves = this.dungeon.waves.length;
        this.waveEl.textContent = waveDef.isBoss
            ? `${this.t.boss} (${index + 1}/${totalWaves})`
            : `${this.t.wave} ${index + 1}/${totalWaves}`;
    }

    _loop(now) {
        if (!this.isActive) return;
        const dt = Math.min((now - this.lastFrameTime) / 1000, 0.1);
        this.lastFrameTime = now;

        this._update(dt);
        this._render();

        this.rafId = requestAnimationFrame((ts) => this._loop(ts));
    }

    _update(dt) {
        this.animClock += dt;

        // Mise à jour des textes flottants & particules
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y -= 22 * dt;
            ft.life -= dt;
            if (ft.life <= 0) this.floatingTexts.splice(i, 1);
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 90 * dt;
            p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            proj.x += proj.vx * dt;
            if ((proj.vx > 0 && proj.x >= proj.targetX) || (proj.vx < 0 && proj.x <= proj.targetX)) {
                if (proj.onHit) proj.onHit();
                this.projectiles.splice(i, 1);
            }
        }

        if (this.isFinished) return;

        // Timers d'animation
        this.player.lungeTimer = Math.max(0, this.player.lungeTimer - dt);
        this.player.hurtTimer = Math.max(0, this.player.hurtTimer - dt);
        this.enemy.lungeTimer = Math.max(0, this.enemy.lungeTimer - dt);
        this.enemy.hurtTimer = Math.max(0, this.enemy.hurtTimer - dt);

        // Transition après la mort d'un monstre
        if (this.enemy.isDead) {
            this.waveTransitionTimer -= dt;
            if (this.waveTransitionTimer <= 0) {
                this.waveIndex += 1;
                if (this.waveIndex < this.dungeon.waves.length) {
                    this._spawnWave(this.waveIndex);
                } else {
                    this._finishDungeon(true);
                }
            }
            return;
        }

        // Tour automatique du joueur
        this.player.attackTimer += dt;
        if (this.player.attackTimer >= this.player.attackInterval) {
            this.player.attackTimer -= this.player.attackInterval;
            this._performPlayerAttack();
        }

        // Tour automatique de l'ennemi
        if (!this.enemy.isDead) {
            this.enemy.attackTimer += dt;
            if (this.enemy.attackTimer >= this.enemy.attackInterval) {
                this.enemy.attackTimer -= this.enemy.attackInterval;
                this._performEnemyAttack();
            }
        }
    }

    _performPlayerAttack() {
        this.player.lungeTimer = 0.22;
        this.player.attackCount += 1;

        const basePower = this.player.isMage
            ? this.player.magicPower + this.player.physicalDamage * 0.35
            : this.player.physicalDamage + this.player.magicPower * 0.35;

        const isCrit = Math.random() * 100 < this.player.critChance;
        const mitigation = 100 / (100 + this.enemy.armor * 2);
        const variance = 0.92 + Math.random() * 0.16;
        const dmg = Math.max(1, Math.round(basePower * mitigation * variance * (isCrit ? 1.75 : 1)));

        const applyHit = () => {
            if (!this.enemy || this.enemy.isDead) return;
            this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
            this.enemy.hurtTimer = 0.16;
            this.audio.playHit(isCrit);
            this._spawnHitParticles(226, 112, isCrit ? '#fde047' : '#38bdf8', isCrit ? 10 : 6);
            this._addFloatingText(
                226,
                84,
                isCrit ? `CRIT -${dmg}!` : `-${dmg}`,
                isCrit ? '#fde047' : '#ffffff'
            );

            if (this.enemy.hp <= 0) {
                this._onEnemyKilled();
            }
        };

        if (this.player.isMage) {
            this.projectiles.push({
                x: 108,
                y: 112,
                vx: 380,
                targetX: 222,
                color: '#a855f7',
                onHit: applyHit
            });
        } else {
            applyHit();
        }

        // Attaque bonus du familier toutes les 2 attaques
        if (this.player.hasPet && this.player.attackCount % 2 === 0 && !this.enemy.isDead) {
            const petDmg = Math.max(1, Math.round((this.player.magicPower * 0.45) * mitigation));
            this.projectiles.push({
                x: 68,
                y: 86,
                vx: 340,
                targetX: 222,
                color: '#2dd4bf',
                onHit: () => {
                    if (!this.enemy || this.enemy.isDead) return;
                    this.enemy.hp = Math.max(0, this.enemy.hp - petDmg);
                    this._addFloatingText(238, 96, `-${petDmg}`, '#5eead4');
                    if (this.enemy.hp <= 0) this._onEnemyKilled();
                }
            });
        }
    }

    _performEnemyAttack() {
        this.enemy.lungeTimer = 0.22;
        const avgDefense = (this.player.armor + this.player.magicResist) * 0.5;
        const mitigation = 100 / (100 + avgDefense * 2.2);
        const variance = 0.9 + Math.random() * 0.2;
        const dmg = Math.max(1, Math.round(this.enemy.dmg * mitigation * variance));

        this.player.hp = Math.max(0, this.player.hp - dmg);
        this.player.hurtTimer = 0.16;
        this.audio.playHit(false);
        this._spawnHitParticles(92, 114, '#ef4444', 7);
        this._addFloatingText(92, 82, `-${dmg}`, '#f87171');

        if (this.player.hp <= 0) {
            this._finishDungeon(false);
        }
    }

    _onEnemyKilled() {
        if (this.enemy.isDead) return;
        this.enemy.isDead = true;
        this.waveTransitionTimer = 0.75;
        this.audio.playEnemyDeath();

        // 1. Gain d'XP immédiat par mob tué
        const xpGain = this.enemy.xp;
        this.totalXpGained += xpGain;
        this.playerState.addXp(xpGain);
        this._addFloatingText(224, 72, `+${xpGain} XP`, '#a3e635');

        // 2. Drop d'un item immédiat par mob tué
        const rolled = rollDropForEnemy(this.dungeon.id, this.enemy.isBoss);
        const addedItem = this.playerState.addDropToInventory(
            rolled.baseId,
            rolled.level,
            rolled.rarity
        );

        const visual = getVisualForItem(rolled.baseId, rolled.level);
        const itemName = visual?.name?.[this.lang] || visual?.name?.en || rolled.baseId;
        const rarityInfo = RARITIES[rolled.rarity] || RARITIES.common;

        if (addedItem) {
            this.lootedItems.push(addedItem);
            this._addFloatingText(224, 58, `+ ${itemName}`, rarityInfo.color);
            this._appendLootChip(addedItem, itemName, rarityInfo);
        } else {
            this._addFloatingText(224, 58, this.t.bagFull, '#fb923c');
        }
    }

    _appendLootChip(item, itemName, rarityInfo) {
        const chip = document.createElement('div');
        chip.className = 'loot-chip';
        chip.style.borderColor = rarityInfo.color;
        chip.innerHTML = `
            <img src="${getItemIconDataUrl(item.baseId, item.level)}" alt="" />
            <span style="color:${rarityInfo.color}">${itemName} (Lv.${item.level})</span>
        `;
        this.lootStripEl.appendChild(chip);
        this.lootStripEl.scrollLeft = this.lootStripEl.scrollWidth;
    }

    _finishDungeon(victory) {
        if (this.isFinished) return;
        this.isFinished = true;
        this.sdk.gameplayStop();

        let goldWon = 0;
        if (victory) {
            goldWon = this.dungeon.goldReward;
            const res = this.playerState.completeDungeon(this.dungeon.id, goldWon);
            const pct = (this.playerState.completedDungeons.length / 10) * 100;
            this.sdk.reportGameCompletedPercentage(pct);
            if (res.isFirstClear) {
                this.sdk.happytime();
            }
            this.audio.playVictory();
        } else {
            this.audio.playDefeat();
        }

        this.resultTitleEl.textContent = victory ? this.t.victory : this.t.defeat;
        this.resultTitleEl.className = `result-title ${victory ? 'is-win' : 'is-loss'}`;

        this.resultGoldEl.innerHTML = victory
            ? `<span>${this.t.goldEarned}:</span> <strong style="color:#fde047">+${goldWon} 🪙</strong>`
            : `<span style="color:#94a3b8">${this.t.noGold}</span>`;

        this.resultXpEl.innerHTML = `<span>${this.t.xpEarned}:</span> <strong style="color:#a3e635">+${this.totalXpGained} XP</strong>`;

        if (this.lootedItems.length === 0) {
            this.resultLootEl.innerHTML = `<span class="result-empty-loot">${this.t.noLoot}</span>`;
        } else {
            this.resultLootEl.innerHTML = this.lootedItems
                .map((it) => {
                    const vis = getVisualForItem(it.baseId, it.level);
                    const name = vis?.name?.[this.lang] || vis?.name?.en || it.baseId;
                    const rar = RARITIES[it.rarity] || RARITIES.common;
                    return `
                        <div class="result-item-badge" style="border-color:${rar.color}">
                            <img src="${getItemIconDataUrl(it.baseId, it.level)}" alt="" />
                            <span style="color:${rar.color}">${name}</span>
                        </div>
                    `;
                })
                .join('');
        }

        this.resultModal.hidden = false;
    }

    _addFloatingText(x, y, text, color) {
        this.floatingTexts.push({ x, y, text, color, life: 0.95 });
    }

    _spawnHitParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 25 + Math.random() * 55;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 25,
                color,
                life: 0.35 + Math.random() * 0.2
            });
        }
    }

    _render() {
        const ctx = this.ctx;
        const theme = this.dungeon.theme;

        // 1. Fond & Sol 2.5D du donjon
        ctx.fillStyle = theme.skyTop;
        ctx.fillRect(0, 0, 320, 72);
        ctx.fillStyle = theme.skyBot;
        ctx.fillRect(0, 72, 320, 56);

        // Piliers d'ambiance en arrière-plan
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
        for (let px = 24; px < 320; px += 68) {
            ctx.fillRect(px, 34, 14, 94);
        }

        ctx.fillStyle = theme.groundTop;
        ctx.fillRect(0, 128, 320, 16);
        ctx.fillStyle = theme.groundBot;
        ctx.fillRect(0, 144, 320, 36);

        // 2. Renard du joueur (à gauche)
        const lungeOffset = this.player.lungeTimer > 0 ? 18 : 0;
        const foxX = 52 + lungeOffset;
        const foxY = 58;
        ctx.save();
        if (this.player.hurtTimer > 0) {
            ctx.filter = 'brightness(2.2)';
        }
        ctx.drawImage(this.foxRenderer.canvas, foxX, foxY);
        ctx.restore();

        // 3. Monstre / Boss (à droite)
        if (this.enemy && !this.enemy.isDead) {
            const enemyLunge = this.enemy.lungeTimer > 0 ? -18 : 0;
            const enemyTick = Math.floor(this.animClock * 4);
            drawEnemySprite(
                ctx,
                this.enemy.sprite,
                this.enemy.isBoss,
                enemyTick,
                this.enemy.hurtTimer > 0,
                228 + enemyLunge,
                138
            );
        }

        // 4. Projectiles
        for (const proj of this.projectiles) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(proj.x - 3), Math.round(proj.y - 3), 6, 6);
            ctx.fillStyle = proj.color;
            ctx.fillRect(Math.round(proj.x - 5), Math.round(proj.y - 2), 10, 4);
        }

        // 5. Particules
        for (const p of this.particles) {
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
        }

        // 6. Barres de PV & Jauge d'attaque
        this._drawCombatantHUD(
            ctx,
            46,
            26,
            84,
            `Lv.${this.playerState.level}`,
            this.player.hp,
            this.player.maxHp,
            this.player.attackTimer / this.player.attackInterval,
            '#22c55e'
        );

        if (this.enemy && !this.enemy.isDead) {
            const enemyName = this.enemy.name[this.lang] || this.enemy.name.en;
            this._drawCombatantHUD(
                ctx,
                182,
                26,
                96,
                enemyName,
                this.enemy.hp,
                this.enemy.maxHp,
                this.enemy.attackTimer / this.enemy.attackInterval,
                this.enemy.isBoss ? '#f59e0b' : '#ef4444'
            );
        }

        // 7. Textes flottants (Dégâts / Crit / XP / Loot)
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        for (const ft of this.floatingTexts) {
            ctx.fillStyle = '#090b10';
            ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
        }
    }

    _drawCombatantHUD(ctx, x, y, width, label, hp, maxHp, atkRatio, barColor) {
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#090b10';
        ctx.fillText(label, x + 1, y - 3);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(label, x, y - 4);

        // Barre de vie
        ctx.fillStyle = '#090b10';
        ctx.fillRect(x, y, width, 7);
        const hpRatio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
        ctx.fillStyle = barColor;
        ctx.fillRect(x + 1, y + 1, Math.round((width - 2) * hpRatio), 5);

        // Barre de recharge d'attaque
        ctx.fillStyle = '#090b10';
        ctx.fillRect(x, y + 8, width, 3);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x + 1, y + 9, Math.round((width - 2) * Math.min(1, atkRatio)), 1);

        // Texte PV
        ctx.font = 'bold 6px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${Math.ceil(hp)}/${maxHp}`, x + width / 2, y + 6);
    }
}