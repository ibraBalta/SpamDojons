import { FoxPortrait } from './FoxPortrait.js';
import { rollDropForEnemy } from '../data/dungeons.js';
import { drawEnemySprite } from '../graphics/enemySprites.js';
import { getVisualForItem, getItemIconDataUrl, RARITIES } from '../data/items.js';

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;
const FASTEST_ATTACK_INTERVAL_SECONDS = 1.4;

const PLAYER_BASE_X = 330;
const ENEMY_BASE_X = 945;
const MELEE_MEET_GAP = 145;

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

    _normalizeSpeed(value) {
        const num = Number(value);
        return Number.isFinite(num) && num > 0 ? num : 0;
    }

    _getReferenceAttackSpeed() {
        const playerSpd = this.player ? this._normalizeSpeed(this.player.attackSpeed) : 0;
        const enemySpd = this.enemy ? this._normalizeSpeed(this.enemy.attackSpeed) : 0;
        return Math.max(playerSpd, enemySpd);
    }

    _getAttackIntervalSeconds(attackSpeed, referenceSpeed) {
        const spd = this._normalizeSpeed(attackSpeed);
        if (spd <= 0 || referenceSpeed <= 0) return null;
        return FASTEST_ATTACK_INTERVAL_SECONDS * (referenceSpeed / spd);
    }

    _getDashDuration(intervalSeconds, isRanged = false) {
        if (isRanged) return 0.18;
        const safeInterval = Number.isFinite(intervalSeconds) && intervalSeconds > 0
            ? intervalSeconds
            : FASTEST_ATTACK_INTERVAL_SECONDS;
        return Math.min(0.45, Math.max(0.18, safeInterval * 0.42));
    }

    _getDashTravelOffset(attackerSide) {
        const targetX = attackerSide === 'player' ? ENEMY_BASE_X : PLAYER_BASE_X;
        const baseX = attackerSide === 'player' ? PLAYER_BASE_X : ENEMY_BASE_X;
        const delta = targetX - baseX;
        const sign = delta >= 0 ? 1 : -1;
        const distance = Math.max(0, Math.abs(delta) - MELEE_MEET_GAP);
        return sign * distance;
    }

    _getPlayerCurrentX() {
        if (!this.player || this.player.lungeTimer <= 0 || this.player.lungeDuration <= 0) {
            return PLAYER_BASE_X;
        }
        const progress = 1 - (this.player.lungeTimer / this.player.lungeDuration);
        const curve = Math.sin(Math.min(1, Math.max(0, progress)) * Math.PI);
        return PLAYER_BASE_X + (this.player.lungeOffset || 0) * curve;
    }

    _getEnemyCurrentX() {
        if (!this.enemy || this.enemy.lungeTimer <= 0 || this.enemy.lungeDuration <= 0) {
            return ENEMY_BASE_X;
        }
        const progress = 1 - (this.enemy.lungeTimer / this.enemy.lungeDuration);
        const curve = Math.sin(Math.min(1, Math.max(0, progress)) * Math.PI);
        return ENEMY_BASE_X + (this.enemy.lungeOffset || 0) * curve;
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
        const playerAtkSpeed = this._normalizeSpeed(stats.attackSpeed);

        this.player = {
            maxHp: stats.hp,
            hp: stats.hp,
            armor: stats.armor,
            magicResist: stats.magicResist,
            physicalDamage: stats.physicalDamage,
            magicPower: stats.magicPower,
            attackSpeed: playerAtkSpeed,
            critChance: stats.critChance,
            isMage: this.playerState.equipment.weapon?.baseId === 'staff',
            hasPet: Boolean(this.playerState.equipment.pet),
            charge: 0,
            lungeTimer: 0,
            lungeDuration: 0.28,
            lungeOffset: 0,
            hurtTimer: 0,
            attackCount: 0
        };

        this.turnQueue = [];
        this.activeTurn = null;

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
        const enemyAtkSpeed = this._normalizeSpeed(waveDef.attackSpeed);

        this.player.charge = 0;
        this.player.lungeTimer = 0;
        this.player.lungeOffset = 0;

        this.turnQueue = [];
        this.activeTurn = null;

        this.enemy = {
            ...waveDef,
            magicResist: waveDef.magicResist || 0,
            critChance: waveDef.critChance || 0,
            attackSpeed: enemyAtkSpeed,
            maxHp: waveDef.hp,
            hp: waveDef.hp,
            charge: 0,
            lungeTimer: 0,
            lungeDuration: 0.28,
            lungeOffset: 0,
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

    _enqueueTurn(actorSide, intervalSeconds) {
        if (this.isFinished) return;
        if (actorSide === 'enemy' && (!this.enemy || this.enemy.isDead)) return;

        // Évite d'empiler plusieurs tours du même acteur si l'autre attend déjà son tour
        const alreadyQueued = this.turnQueue.some((t) => t.side === actorSide);
        if (this.activeTurn?.side === actorSide && alreadyQueued) return;

        this.turnQueue.push({
            side: actorSide,
            intervalSeconds
        });
    }

    _startTurn(turn) {
        if (this.isFinished || !this.enemy || this.enemy.isDead) {
            this.activeTurn = null;
            return;
        }

        if (turn.side === 'player') {
            this.activeTurn = {
                side: 'player',
                impactTriggered: false,
                impactRatio: this.player.isMage ? 0.35 : 0.5,
                recoveryTimer: 0.1
            };
            this._triggerPlayerDash(turn.intervalSeconds);
        } else {
            this.activeTurn = {
                side: 'enemy',
                impactTriggered: false,
                impactRatio: 0.5,
                recoveryTimer: 0.1
            };
            this._triggerEnemyDash(turn.intervalSeconds);
        }
    }

    _updateTurnSequence(dt) {
        if (!this.activeTurn && this.turnQueue.length > 0 && !this.enemy.isDead && !this.isFinished) {
            const nextTurn = this.turnQueue.shift();
            this._startTurn(nextTurn);
        }

        if (!this.activeTurn) return;

        const combatant = this.activeTurn.side === 'player' ? this.player : this.enemy;
        if (!combatant) {
            this.activeTurn = null;
            return;
        }

        if (combatant.lungeTimer > 0 && combatant.lungeDuration > 0) {
            const elapsed = combatant.lungeDuration - combatant.lungeTimer;
            const progress = Math.min(1, Math.max(0, elapsed / combatant.lungeDuration));

            if (!this.activeTurn.impactTriggered && progress >= this.activeTurn.impactRatio) {
                this.activeTurn.impactTriggered = true;
                if (this.activeTurn.side === 'player') {
                    this._applyPlayerAttackDamage();
                } else {
                    this._applyEnemyAttackDamage();
                }
            }
            return;
        }

        if (!this.activeTurn.impactTriggered) {
            this.activeTurn.impactTriggered = true;
            if (this.activeTurn.side === 'player') {
                this._applyPlayerAttackDamage();
            } else {
                this._applyEnemyAttackDamage();
            }
        }

        this.activeTurn.recoveryTimer -= dt;
        if (this.activeTurn.recoveryTimer <= 0) {
            this.activeTurn = null;
        }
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
            this.activeTurn = null;
            this.turnQueue = [];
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

        const referenceSpeed = this._getReferenceAttackSpeed();
        const playerInterval = this._getAttackIntervalSeconds(this.player.attackSpeed, referenceSpeed);
        const enemyInterval = this._getAttackIntervalSeconds(this.enemy.attackSpeed, referenceSpeed);

        if (playerInterval !== null) {
            this.player.charge += dt / playerInterval;
            while (this.player.charge >= 1 && !this.enemy.isDead) {
                this.player.charge -= 1;
                this._enqueueTurn('player', playerInterval);
            }
        }

        if (enemyInterval !== null && !this.enemy.isDead && !this.isFinished) {
            this.enemy.charge += dt / enemyInterval;
            while (this.enemy.charge >= 1 && !this.isFinished) {
                this.enemy.charge -= 1;
                this._enqueueTurn('enemy', enemyInterval);
            }
        }

        this._updateTurnSequence(dt);
    }

    _triggerPlayerDash(intervalSeconds) {
        if (!this.player.isMage) {
            this.player.lungeDuration = this._getDashDuration(intervalSeconds, false);
            this.player.lungeTimer = this.player.lungeDuration;
            this.player.lungeOffset = this._getDashTravelOffset('player');
        } else {
            this.player.lungeDuration = this._getDashDuration(intervalSeconds, true);
            this.player.lungeTimer = this.player.lungeDuration;
            this.player.lungeOffset = 22;
        }
    }

    _applyPlayerAttackDamage() {
        if (!this.enemy || this.enemy.isDead || this.isFinished) return;
        this.player.attackCount += 1;

        const basePower = this.player.isMage
            ? this.player.magicPower + this.player.physicalDamage * 0.35
            : this.player.physicalDamage + this.player.magicPower * 0.35;

        const isCrit = Math.random() * 100 < this.player.critChance;
        const targetDefense = this.player.isMage ? this.enemy.magicResist : this.enemy.armor;
        const mitigation = 100 / (100 + targetDefense * 2);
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
            const petMitigation = 100 / (100 + this.enemy.magicResist * 2);
            const petDmg = Math.max(1, Math.round((this.player.magicPower * 0.45) * petMitigation));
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

    _triggerEnemyDash(intervalSeconds) {
        this.enemy.lungeDuration = this._getDashDuration(intervalSeconds, false);
        this.enemy.lungeTimer = this.enemy.lungeDuration;
        this.enemy.lungeOffset = this._getDashTravelOffset('enemy');
    }

    _applyEnemyAttackDamage() {
        if (!this.enemy || this.enemy.isDead || this.isFinished) return;

        const avgDefense = (this.player.armor + this.player.magicResist) * 0.5;
        const mitigation = 100 / (100 + avgDefense * 2.2);
        const variance = 0.9 + Math.random() * 0.2;
        const isCrit = Math.random() * 100 < (this.enemy.critChance || 0);
        const dmg = Math.max(1, Math.round(this.enemy.dmg * mitigation * variance * (isCrit ? 1.5 : 1)));

        const foxHitX = 335;
        const foxHitY = 455;

        this.player.hp = Math.max(0, this.player.hp - dmg);
        this.player.hurtTimer = 0.18;
        this.audio.playHit(isCrit);
        this._spawnHitParticles(foxHitX, foxHitY, '#ef4444', 12);
        this._addFloatingText(
            foxHitX,
            330,
            isCrit ? `CRIT -${dmg}!` : `-${dmg}`,
            isCrit ? '#fde047' : '#f87171',
            28
        );

        if (this.player.hp <= 0) {
            this._finishDungeon(false);
        }
    }

    _onEnemyKilled() {
        if (this.enemy.isDead) return;
        this.enemy.isDead = true;
        this.activeTurn = null;
        this.turnQueue = [];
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
        this.activeTurn = null;
        this.turnQueue = [];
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

        const playerBob = Math.sin(this.animClock * 3.8) * 4;
        const foxCenterX = this._getPlayerCurrentX();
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

        if (this.enemy && !this.enemy.isDead) {
            const enemyX = this._getEnemyCurrentX();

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

        for (const p of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        const playerStatsRow = [
            { type: 'phys', value: `${this.player.physicalDamage}`, color: '#fb923c' },
            { type: 'mag', value: `${this.player.magicPower}`, color: '#c084fc' },
            { type: 'armor', value: `${this.player.armor}`, color: '#e2e8f0' },
            { type: 'mr', value: `${this.player.magicResist}`, color: '#38bdf8' },
            { type: 'spd', value: `${this.player.attackSpeed}`, color: '#facc15' },
            { type: 'crit', value: `${this.player.critChance}%`, color: '#f87171' }
        ];

        this._drawCombatantHUD(ctx, {
            x: 55,
            y: 20,
            width: 450,
            label: `Lv.${this.playerState.level}`,
            badge: null,
            stats: playerStatsRow,
            hp: this.player.hp,
            maxHp: this.player.maxHp,
            atkRatio: this.player.charge,
            barColorTop: '#4ade80',
            barColorBot: '#16a34a'
        });

        if (this.enemy && !this.enemy.isDead) {
            const enemyName = this.enemy.name[this.lang] || this.enemy.name.en;
            const enemyStatsRow = [
                { type: 'phys', value: `${this.enemy.dmg}`, color: '#fb923c' },
                { type: 'armor', value: `${this.enemy.armor}`, color: '#e2e8f0' },
                { type: 'mr', value: `${this.enemy.magicResist}`, color: '#38bdf8' },
                { type: 'spd', value: `${this.enemy.attackSpeed}`, color: '#facc15' }
            ];
            if (this.enemy.critChance > 0) {
                enemyStatsRow.push({ type: 'crit', value: `${this.enemy.critChance}%`, color: '#f87171' });
            }

            this._drawCombatantHUD(ctx, {
                x: LOGICAL_WIDTH - 505,
                y: 20,
                width: 450,
                label: enemyName,
                badge: this.enemy.isBoss ? this.t.boss : null,
                stats: enemyStatsRow,
                hp: this.enemy.hp,
                maxHp: this.enemy.maxHp,
                atkRatio: this.enemy.charge,
                barColorTop: this.enemy.isBoss ? '#c084fc' : '#f87171',
                barColorBot: this.enemy.isBoss ? '#7e22ce' : '#dc2626'
            });
        }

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

    _drawMiniStatIcon(ctx, type, cx, cy, color) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (type === 'phys') {
            ctx.beginPath();
            ctx.moveTo(-4, 4);
            ctx.lineTo(4, -4);
            ctx.moveTo(-2.5, 0.5);
            ctx.lineTo(0.5, 3.5);
            ctx.stroke();
        } else if (type === 'mag') {
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(-1.2, -1.2, 1.3, 0, Math.PI * 2);
            ctx.fill();
        } else if (type === 'armor') {
            ctx.beginPath();
            ctx.moveTo(-3.5, -4);
            ctx.lineTo(3.5, -4);
            ctx.lineTo(3.5, 0.5);
            ctx.lineTo(0, 4.5);
            ctx.lineTo(-3.5, 0.5);
            ctx.closePath();
            ctx.fill();
        } else if (type === 'mr') {
            ctx.beginPath();
            ctx.moveTo(0, -4.5);
            ctx.lineTo(3.8, 0);
            ctx.lineTo(0, 4.5);
            ctx.lineTo(-3.8, 0);
            ctx.closePath();
            ctx.fill();
        } else if (type === 'spd') {
            ctx.beginPath();
            ctx.moveTo(1, -4.5);
            ctx.lineTo(-3, 0.5);
            ctx.lineTo(0, 0.5);
            ctx.lineTo(-1, 4.5);
            ctx.lineTo(3, -0.5);
            ctx.lineTo(0, -0.5);
            ctx.closePath();
            ctx.fill();
        } else if (type === 'crit') {
            ctx.beginPath();
            ctx.moveTo(0, -4.5);
            ctx.lineTo(0, 4.5);
            ctx.moveTo(-4.5, 0);
            ctx.lineTo(4.5, 0);
            ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(-1.5, -1.5, 3, 3);
        }

        ctx.restore();
    }

    _drawCombatantHUD(ctx, { x, y, width, label, badge, stats = [], hp, maxHp, atkRatio, barColorTop, barColorBot }) {
        const pad = 14;
        const cardH = 122;

        ctx.save();
        ctx.fillStyle = 'rgba(11, 16, 26, 0.86)';
        ctx.strokeStyle = badge ? '#a855f7' : '#475569';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(x, y, width, cardH, 12);
        ctx.fill();
        ctx.stroke();

        ctx.font = '800 19px "Trebuchet MS", "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(label, x + pad, y + 21);

        if (badge) {
            ctx.font = '800 13px "Trebuchet MS", "Segoe UI", sans-serif';
            const badgeW = ctx.measureText(badge).width + 16;
            const bx = x + width - pad - badgeW;
            const by = y + 10;
            ctx.fillStyle = '#581c87';
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(bx, by, badgeW, 21, 6);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#f3e8ff';
            ctx.textAlign = 'center';
            ctx.fillText(badge, bx + badgeW / 2, by + 11);
        }

        const statsY = y + 38;
        const statsH = 24;
        const innerW = width - pad * 2;
        if (stats.length > 0) {
            const gap = 5;
            const chipW = (innerW - gap * (stats.length - 1)) / stats.length;
            ctx.font = '800 13px "Trebuchet MS", "Segoe UI", sans-serif';
            ctx.textBaseline = 'middle';

            stats.forEach((st, idx) => {
                const cx = x + pad + idx * (chipW + gap);
                ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
                ctx.strokeStyle = 'rgba(71, 85, 105, 0.75)';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.roundRect(cx, statsY, chipW, statsH, 5);
                ctx.fill();
                ctx.stroke();

                const iconX = cx + 11;
                const midY = statsY + statsH / 2;
                this._drawMiniStatIcon(ctx, st.type, iconX, midY, st.color);

                ctx.fillStyle = st.color;
                ctx.textAlign = 'left';
                ctx.fillText(st.value, cx + 20, midY + 0.5);
            });
        }

        const barX = x + pad;
        const barY = y + 69;
        const barW = innerW;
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

        const atkY = y + 100;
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