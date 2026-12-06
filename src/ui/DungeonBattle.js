import { FoxPortrait } from './FoxPortrait.js';
import { rollDropForEnemy } from '../data/dungeons.js';
import { drawEnemySprite } from '../graphics/enemySprites.js';
import { getVisualForItem, getItemIconDataUrl, RARITIES } from '../data/items.js';

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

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
                    <canvas class="battle-canvas" width="1280" height="720"></canvas>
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

    _syncCanvasResolution() {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.max(LOGICAL_WIDTH, Math.round(rect.width * dpr));
        const targetH = Math.max(LOGICAL_HEIGHT, Math.round(rect.height * dpr));

        if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
            this.canvas.width = targetW;
            this.canvas.height = targetH;
        }
    }

    start(dungeon) {
        this.dungeon = dungeon;
        this.isActive = true;
        this.isFinished = false;
        this.resultModal.hidden = true;
        this.overlay.hidden = false;

        this._syncCanvasResolution();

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
            lungeDuration: 0.26,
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
        this.slashEffects = [];
        this.animClock = 0;
        this.waveTransitionTimer = 0;

        this.ambientMotes = Array.from({ length: 30 }, (_, idx) => ({
            x: (idx * 47) % LOGICAL_WIDTH,
            y: 110 + ((idx * 39) % 430),
            r: 1.8 + (idx % 3) * 1.4,
            speedY: 8 + (idx % 4) * 4.5,
            phase: idx * 0.65
        }));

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
            lungeDuration: 0.26,
            hurtTimer: 0,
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

        for (const m of this.ambientMotes) {
            m.y -= m.speedY * dt;
            if (m.y < 80) {
                m.y = 540;
            }
        }

        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y -= 68 * dt;
            ft.life -= dt;
            if (ft.life <= 0) this.floatingTexts.splice(i, 1);
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 380 * dt;
            p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        for (let i = this.slashEffects.length - 1; i >= 0; i--) {
            const s = this.slashEffects[i];
            s.life -= dt;
            if (s.life <= 0) this.slashEffects.splice(i, 1);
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

        this.player.lungeTimer = Math.max(0, this.player.lungeTimer - dt);
        this.player.hurtTimer = Math.max(0, this.player.hurtTimer - dt);
        this.enemy.lungeTimer = Math.max(0, this.enemy.lungeTimer - dt);
        this.enemy.hurtTimer = Math.max(0, this.enemy.hurtTimer - dt);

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

        this.player.attackTimer += dt;
        if (this.player.attackTimer >= this.player.attackInterval) {
            this.player.attackTimer -= this.player.attackInterval;
            this._performPlayerAttack();
        }

        if (!this.enemy.isDead) {
            this.enemy.attackTimer += dt;
            if (this.enemy.attackTimer >= this.enemy.attackInterval) {
                this.enemy.attackTimer -= this.enemy.attackInterval;
                this._performEnemyAttack();
            }
        }
    }

    _performPlayerAttack() {
        this.player.lungeTimer = this.player.lungeDuration;
        this.player.attackCount += 1;

        const basePower = this.player.isMage
            ? this.player.magicPower + this.player.physicalDamage * 0.35
            : this.player.physicalDamage + this.player.magicPower * 0.35;

        const isCrit = Math.random() * 100 < this.player.critChance;
        const mitigation = 100 / (100 + this.enemy.armor * 2);
        const variance = 0.92 + Math.random() * 0.16;
        const dmg = Math.max(1, Math.round(basePower * mitigation * variance * (isCrit ? 1.75 : 1)));

        const hitX = 930;
        const hitY = 460;

        const applyHit = () => {
            if (!this.enemy || this.enemy.isDead) return;
            this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
            this.enemy.hurtTimer = 0.18;
            this.audio.playHit(isCrit);

            this.slashEffects.push({
                x: hitX,
                y: hitY,
                color: isCrit ? '#fde047' : '#38bdf8',
                isCrit,
                life: 0.24,
                maxLife: 0.24
            });

            this._spawnHitParticles(hitX, hitY, isCrit ? '#fde047' : '#4ade80', isCrit ? 16 : 10);
            this._addFloatingText(
                hitX,
                345,
                isCrit ? `CRIT -${dmg}!` : `-${dmg}`,
                isCrit ? '#fde047' : '#ffffff',
                isCrit ? 34 : 26
            );

            if (this.enemy.hp <= 0) {
                this._onEnemyKilled();
            }
        };

        if (this.player.isMage) {
            this.projectiles.push({
                x: 420,
                y: 455,
                vx: 1450,
                targetX: hitX - 20,
                color: '#a855f7',
                onHit: applyHit
            });
        } else {
            applyHit();
        }

        if (this.player.hasPet && this.player.attackCount % 2 === 0 && !this.enemy.isDead) {
            const petDmg = Math.max(1, Math.round((this.player.magicPower * 0.45) * mitigation));
            this.projectiles.push({
                x: 265,
                y: 350,
                vx: 1320,
                targetX: hitX - 20,
                color: '#2dd4bf',
                onHit: () => {
                    if (!this.enemy || this.enemy.isDead) return;
                    this.enemy.hp = Math.max(0, this.enemy.hp - petDmg);
                    this._addFloatingText(hitX + 45, 385, `-${petDmg}`, '#5eead4', 22);
                    if (this.enemy.hp <= 0) this._onEnemyKilled();
                }
            });
        }
    }

    _performEnemyAttack() {
        this.enemy.lungeTimer = this.enemy.lungeDuration;
        const avgDefense = (this.player.armor + this.player.magicResist) * 0.5;
        const mitigation = 100 / (100 + avgDefense * 2.2);
        const variance = 0.9 + Math.random() * 0.2;
        const dmg = Math.max(1, Math.round(this.enemy.dmg * mitigation * variance));

        const foxHitX = 335;
        const foxHitY = 455;

        this.player.hp = Math.max(0, this.player.hp - dmg);
        this.player.hurtTimer = 0.18;
        this.audio.playHit(false);
        this._spawnHitParticles(foxHitX, foxHitY, '#ef4444', 12);
        this._addFloatingText(foxHitX, 330, `-${dmg}`, '#f87171', 28);

        if (this.player.hp <= 0) {
            this._finishDungeon(false);
        }
    }

    _onEnemyKilled() {
        if (this.enemy.isDead) return;
        this.enemy.isDead = true;
        this.waveTransitionTimer = 0.8;
        this.audio.playEnemyDeath();

        const xpGain = this.enemy.xp;
        this.totalXpGained += xpGain;
        this.playerState.addXp(xpGain);
        this._addFloatingText(930, 305, `+${xpGain} XP`, '#a3e635', 24);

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
            this._addFloatingText(930, 265, `+ ${itemName}`, rarityInfo.color, 22);
            this._appendLootChip(addedItem, itemName, rarityInfo);
        } else {
            this._addFloatingText(930, 265, this.t.bagFull, '#fb923c', 22);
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
            ? `<span>${this.t.goldEarned}:</span> <strong style="color:#fde047">+${goldWon} Gold</strong>`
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

    _addFloatingText(x, y, text, color, size = 26) {
        this.floatingTexts.push({
            x,
            y,
            text,
            color,
            size,
            life: 1.05,
            maxLife: 1.05
        });
    }

    _spawnHitParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 110 + Math.random() * 230;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 110,
                radius: 4 + Math.random() * 4,
                color,
                life: 0.35 + Math.random() * 0.22,
                maxLife: 0.57
            });
        }
    }

    _drawDefaultBackground(ctx, groundY) {
        const theme = this.dungeon.theme;
        const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
        skyGrad.addColorStop(0, theme.skyTop);
        skyGrad.addColorStop(1, theme.skyBot);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, groundY);

        const ambientGlow = ctx.createRadialGradient(640, 220, 40, 640, 250, 560);
        ambientGlow.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
        ambientGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = ambientGlow;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, groundY);

        for (let px = 110; px < LOGICAL_WIDTH; px += 260) {
            const colGrad = ctx.createLinearGradient(px, 0, px + 64, 0);
            colGrad.addColorStop(0, 'rgba(0, 0, 0, 0.35)');
            colGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
            colGrad.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
            ctx.fillStyle = colGrad;
            ctx.beginPath();
            ctx.roundRect(px, 95, 64, groundY - 95, [28, 28, 0, 0]);
            ctx.fill();
        }
    }

    _drawDefaultFloor(ctx, groundY) {
        const theme = this.dungeon.theme;
        const floorGrad = ctx.createLinearGradient(0, groundY - 6, 0, LOGICAL_HEIGHT);
        floorGrad.addColorStop(0, theme.groundTop);
        floorGrad.addColorStop(0.32, theme.groundBot);
        floorGrad.addColorStop(1, '#090d14');
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, groundY - 6, LOGICAL_WIDTH, LOGICAL_HEIGHT - (groundY - 6));

        ctx.fillStyle = theme.accent;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(0, groundY - 4, LOGICAL_WIDTH, 4);
        ctx.globalAlpha = 1;
    }

    _renderBackground(ctx) {
        const groundY = 550;

        if (typeof this.dungeon.drawBackground === 'function') {
            this.dungeon.drawBackground(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT, groundY, this.animClock);
        } else {
            this._drawDefaultBackground(ctx, groundY);
        }

        // Particules lumineuses flottantes
        const moteColor = this.dungeon.moteColor || this.dungeon.theme.accent;
        for (const m of this.ambientMotes) {
            const driftX = Math.sin(this.animClock * 1.6 + m.phase) * 20;
            const alpha = 0.25 + 0.28 * Math.sin(this.animClock * 2.4 + m.phase);
            ctx.fillStyle = moteColor;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(m.x + driftX, m.y, m.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (typeof this.dungeon.drawFloor === 'function') {
            this.dungeon.drawFloor(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT, groundY);
        } else {
            this._drawDefaultFloor(ctx, groundY);
        }

        // Vignette douce
        const vignette = ctx.createRadialGradient(640, 360, 420, 640, 360, 820);
        vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vignette.addColorStop(1, 'rgba(0, 0, 0, 0.36)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }

    _render() {
        const ctx = this.ctx;
        const scaleX = this.canvas.width / LOGICAL_WIDTH;
        const scaleY = this.canvas.height / LOGICAL_HEIGHT;

        ctx.save();
        ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
        ctx.imageSmoothingEnabled = true;

        this._renderBackground(ctx);

        const groundY = 562;

        // Renard du joueur
        const playerLungeProgress = this.player.lungeTimer > 0
            ? Math.sin((this.player.lungeTimer / this.player.lungeDuration) * Math.PI)
            : 0;
        const playerBob = Math.sin(this.animClock * 3.8) * 4;
        const foxCenterX = 330 + playerLungeProgress * 85;
        const foxSize = 212;

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (this.player.hurtTimer > 0) {
            ctx.filter = 'brightness(2.2)';
        }
        ctx.drawImage(
            this.foxRenderer.canvas,
            Math.round(foxCenterX - foxSize * 0.5),
            Math.round(groundY - foxSize + 10 + playerBob),
            foxSize,
            foxSize
        );
        ctx.restore();

        if (this.player.hasPet) {
            const petBob = Math.sin(this.animClock * 4.5 + 1) * 8;
            const petX = foxCenterX - 78;
            const petY = groundY - 195 + petBob;
            ctx.fillStyle = 'rgba(45, 212, 191, 0.25)';
            ctx.beginPath();
            ctx.arc(petX, petY, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#2dd4bf';
            ctx.strokeStyle = '#042f2e';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(petX, petY, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Monstre / Boss
        if (this.enemy && !this.enemy.isDead) {
            const enemyLungeProgress = this.enemy.lungeTimer > 0
                ? Math.sin((this.enemy.lungeTimer / this.enemy.lungeDuration) * Math.PI)
                : 0;
            const enemyX = 945 - enemyLungeProgress * 85;

            drawEnemySprite(
                ctx,
                this.enemy.sprite,
                this.enemy.isBoss,
                this.animClock,
                this.enemy.hurtTimer > 0,
                enemyX,
                groundY
            );
        }

        // Effets d'attaque
        for (const s of this.slashEffects) {
            const t = 1 - s.life / s.maxLife;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - t);
            ctx.strokeStyle = s.color;
            ctx.lineWidth = s.isCrit ? 10 : 7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(s.x - 10, s.y, 48 + t * 35, -0.75, 0.85);
            ctx.stroke();
            ctx.restore();
        }

        // Projectiles
        for (const proj of this.projectiles) {
            ctx.save();
            ctx.fillStyle = proj.color;
            ctx.globalAlpha = 0.35;
            ctx.beginPath();
            ctx.arc(proj.x - 16, proj.y, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(proj.x + 2, proj.y - 2, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Particules d'impact
        for (const p of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // HUD Combat
        this._drawCombatantHUD(ctx, {
            x: 70,
            y: 34,
            width: 390,
            label: `Lv.${this.playerState.level}`,
            badge: null,
            hp: this.player.hp,
            maxHp: this.player.maxHp,
            atkRatio: this.player.attackTimer / this.player.attackInterval,
            barColorTop: '#4ade80',
            barColorBot: '#16a34a'
        });

        if (this.enemy && !this.enemy.isDead) {
            const enemyName = this.enemy.name[this.lang] || this.enemy.name.en;
            this._drawCombatantHUD(ctx, {
                x: LOGICAL_WIDTH - 460,
                y: 34,
                width: 390,
                label: enemyName,
                badge: this.enemy.isBoss ? this.t.boss : null,
                hp: this.enemy.hp,
                maxHp: this.enemy.maxHp,
                atkRatio: this.enemy.attackTimer / this.enemy.attackInterval,
                barColorTop: this.enemy.isBoss ? '#c084fc' : '#f87171',
                barColorBot: this.enemy.isBoss ? '#7e22ce' : '#dc2626'
            });
        }

        // Textes flottants
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        for (const ft of this.floatingTexts) {
            const progress = 1 - ft.life / ft.maxLife;
            const popScale = progress < 0.15 ? 1.25 - (progress / 0.15) * 0.25 : 1;
            const alpha = ft.life < 0.25 ? Math.max(0, ft.life / 0.25) : 1;

            ctx.save();
            ctx.translate(ft.x, ft.y);
            ctx.scale(popScale, popScale);
            ctx.globalAlpha = alpha;
            ctx.font = `800 ${ft.size}px "Trebuchet MS", "Segoe UI", sans-serif`;
            ctx.lineWidth = 5;
            ctx.strokeStyle = '#090d16';
            ctx.strokeText(ft.text, 0, 0);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, 0, 0);
            ctx.restore();
        }

        ctx.restore();
    }

    _drawCombatantHUD(ctx, { x, y, width, label, badge, hp, maxHp, atkRatio, barColorTop, barColorBot }) {
        const pad = 16;
        const cardH = 92;

        ctx.save();
        ctx.fillStyle = 'rgba(11, 16, 26, 0.84)';
        ctx.strokeStyle = badge ? '#a855f7' : '#475569';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(x, y, width, cardH, 12);
        ctx.fill();
        ctx.stroke();

        ctx.font = '800 20px "Trebuchet MS", "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(label, x + pad, y + 23);

        if (badge) {
            ctx.font = '800 13px "Trebuchet MS", "Segoe UI", sans-serif';
            const badgeW = ctx.measureText(badge).width + 16;
            const bx = x + width - pad - badgeW;
            const by = y + 11;
            ctx.fillStyle = '#581c87';
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(bx, by, badgeW, 22, 6);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#f3e8ff';
            ctx.textAlign = 'center';
            ctx.fillText(badge, bx + badgeW / 2, by + 11.5);
        }

        const barX = x + pad;
        const barY = y + 41;
        const barW = width - pad * 2;
        const barH = 24;

        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 7);
        ctx.fill();

        const hpRatio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
        if (hpRatio > 0) {
            const fillW = Math.max(10, (barW - 4) * hpRatio);
            const hpGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
            hpGrad.addColorStop(0, barColorTop);
            hpGrad.addColorStop(1, barColorBot);
            ctx.fillStyle = hpGrad;
            ctx.beginPath();
            ctx.roundRect(barX + 2, barY + 2, fillW, barH - 4, 5);
            ctx.fill();
        }

        ctx.font = '800 15px "Trebuchet MS", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#090d16';
        const hpLabel = `${Math.ceil(hp)} / ${maxHp}`;
        ctx.strokeText(hpLabel, barX + barW / 2, barY + barH / 2 + 0.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(hpLabel, barX + barW / 2, barY + barH / 2 + 0.5);

        const atkY = y + 71;
        const atkH = 8;
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.roundRect(barX, atkY, barW, atkH, 4);
        ctx.fill();

        const clampedAtk = Math.max(0, Math.min(1, atkRatio));
        if (clampedAtk > 0) {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.roundRect(barX + 1.5, atkY + 1.5, (barW - 3) * clampedAtk, atkH - 3, 3);
            ctx.fill();
        }

        ctx.restore();
    }
}