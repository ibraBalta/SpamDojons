import { EQUIPMENT_CATALOG } from './items.js';

const ALL_BASE_IDS = Object.keys(EQUIPMENT_CATALOG);

export const DUNGEONS = [
    {
        id: 1,
        name: { en: 'Slime Forest', fr: 'Forêt des Slimes' },
        mapPos: { x: 10, y: 74 },
        goldReward: 60,
        theme: { skyTop: '#0d231b', skyBot: '#214a38', groundTop: '#2f5e36', groundBot: '#142918', accent: '#4ade80' },
        waves: [
            { name: { en: 'Sprout Slime', fr: 'Petit Slime Vert' }, sprite: 'slime_cute_green', isBoss: false, hp: 42, dmg: 7, armor: 1, xp: 25 },
            { name: { en: 'Thorn Slime', fr: 'Slime Épineux' }, sprite: 'slime_spiky_dark', isBoss: false, hp: 52, dmg: 9, armor: 2, xp: 30 },
            { name: { en: 'Dusk Spike Slime', fr: 'Slime Sombre Épineux' }, sprite: 'slime_spiky_abyss', isBoss: false, hp: 60, dmg: 11, armor: 2, xp: 35 },
            { name: { en: 'Giant Violet Slime', fr: 'Slime Géant Violet' }, sprite: 'slime_boss_purple', isBoss: true, hp: 115, dmg: 15, armor: 5, xp: 75 }
        ]
    },
    {
        id: 2,
        name: { en: 'Murky Fen', fr: 'Marais Brumeux' },
        mapPos: { x: 20, y: 42 },
        goldReward: 110,
        theme: { skyTop: '#14262b', skyBot: '#1e3a3f', groundTop: '#2a4d45', groundBot: '#162d28', accent: '#2dd4bf' },
        waves: [
            { name: { en: 'Bog Spider', fr: 'Araignée des marais' }, sprite: 'spider', isBoss: false, hp: 85, dmg: 15, armor: 4, xp: 45 },
            { name: { en: 'Swamp Slime', fr: 'Slime des marais' }, sprite: 'slime_spiky_dark', isBoss: false, hp: 95, dmg: 17, armor: 5, xp: 50 },
            { name: { en: 'Mire Goblin', fr: 'Gobelin fangeux' }, sprite: 'goblin', isBoss: false, hp: 105, dmg: 19, armor: 6, xp: 55 },
            { name: { en: 'Hydra Broodmother', fr: 'Matriarche des marais' }, sprite: 'spider', isBoss: true, hp: 210, dmg: 26, armor: 9, xp: 120 }
        ]
    },
    {
        id: 3,
        name: { en: 'Sunken Ruins', fr: 'Ruines Englouties' },
        mapPos: { x: 31, y: 72 },
        goldReward: 175,
        theme: { skyTop: '#1b2234', skyBot: '#29354d', groundTop: '#475569', groundBot: '#1e293b', accent: '#38bdf8' },
        waves: [
            { name: { en: 'Bone Scout', fr: 'Squelette éclaireur' }, sprite: 'skeleton', isBoss: false, hp: 140, dmg: 24, armor: 8, xp: 70 },
            { name: { en: 'Ruin Cultist', fr: 'Cultiste des ruines' }, sprite: 'cultist', isBoss: false, hp: 155, dmg: 27, armor: 7, xp: 80 },
            { name: { en: 'Stone Sentinel', fr: 'Sentinelle de pierre' }, sprite: 'golem', isBoss: false, hp: 185, dmg: 29, armor: 12, xp: 90 },
            { name: { en: 'Crypt Warden', fr: 'Gardien de la crypte' }, sprite: 'skeleton', isBoss: true, hp: 340, dmg: 38, armor: 15, xp: 190 }
        ]
    },
    {
        id: 4,
        name: { en: 'Crystal Caverns', fr: 'Cavernes de Cristal' },
        mapPos: { x: 40, y: 28 },
        goldReward: 260,
        theme: { skyTop: '#191836', skyBot: '#2b2859', groundTop: '#3b3778', groundBot: '#1e1b4b', accent: '#818cf8' },
        waves: [
            { name: { en: 'Crystal Spider', fr: 'Araignée de cristal' }, sprite: 'spider', isBoss: false, hp: 220, dmg: 35, armor: 13, xp: 110 },
            { name: { en: 'Prism Slime', fr: 'Slime prismatique' }, sprite: 'slime_spiky_abyss', isBoss: false, hp: 245, dmg: 39, armor: 14, xp: 120 },
            { name: { en: 'Geode Golem', fr: 'Golem de géode' }, sprite: 'golem', isBoss: false, hp: 280, dmg: 42, armor: 18, xp: 135 },
            { name: { en: 'Amethyst Colossus', fr: 'Colosse d’améthyste' }, sprite: 'golem', isBoss: true, hp: 520, dmg: 54, armor: 22, xp: 280 }
        ]
    },
    {
        id: 5,
        name: { en: 'Scorched Canyon', fr: 'Canyon Ardent' },
        mapPos: { x: 51, y: 65 },
        goldReward: 360,
        theme: { skyTop: '#2e1612', skyBot: '#4a2218', groundTop: '#7c341d', groundBot: '#3b160b', accent: '#fb923c' },
        waves: [
            { name: { en: 'Cinder Wolf', fr: 'Loup des cendres' }, sprite: 'wolf', isBoss: false, hp: 330, dmg: 50, armor: 18, xp: 160 },
            { name: { en: 'Ash Goblin', fr: 'Gobelin des braises' }, sprite: 'goblin', isBoss: false, hp: 360, dmg: 55, armor: 20, xp: 175 },
            { name: { en: 'Flame Cultist', fr: 'Pyromancien' }, sprite: 'cultist', isBoss: false, hp: 390, dmg: 60, armor: 19, xp: 190 },
            { name: { en: 'Magma Wyrm', fr: 'Wyrm de magma' }, sprite: 'dragon', isBoss: true, hp: 740, dmg: 76, armor: 28, xp: 390 }
        ]
    },
    {
        id: 6,
        name: { en: 'Frostspire Peaks', fr: 'Pics de Givre' },
        mapPos: { x: 60, y: 26 },
        goldReward: 490,
        theme: { skyTop: '#12263a', skyBot: '#1d3f5e', groundTop: '#476c8a', groundBot: '#1e3447', accent: '#7dd3fc' },
        waves: [
            { name: { en: 'Frost Wolf', fr: 'Loup polaire' }, sprite: 'wolf', isBoss: false, hp: 470, dmg: 68, armor: 25, xp: 220 },
            { name: { en: 'Ice Skeleton', fr: 'Squelette glacé' }, sprite: 'skeleton', isBoss: false, hp: 510, dmg: 74, armor: 28, xp: 240 },
            { name: { en: 'Glacier Yeti', fr: 'Yéti des glaciers' }, sprite: 'yeti', isBoss: false, hp: 570, dmg: 80, armor: 31, xp: 260 },
            { name: { en: 'Wendigo King', fr: 'Roi Wendigo' }, sprite: 'yeti', isBoss: true, hp: 1050, dmg: 102, armor: 38, xp: 520 }
        ]
    },
    {
        id: 7,
        name: { en: 'Cursed Sanctum', fr: 'Sanctuaire Maudit' },
        mapPos: { x: 70, y: 68 },
        goldReward: 650,
        theme: { skyTop: '#21132e', skyBot: '#361e4a', groundTop: '#4c2a66', groundBot: '#221230', accent: '#c084fc' },
        waves: [
            { name: { en: 'Shadow Cultist', fr: 'Cultiste de l’ombre' }, sprite: 'cultist', isBoss: false, hp: 660, dmg: 92, armor: 34, xp: 300 },
            { name: { en: 'Dread Spider', fr: 'Araignée spectrale' }, sprite: 'spider', isBoss: false, hp: 720, dmg: 98, armor: 36, xp: 325 },
            { name: { en: 'Cursed Knight', fr: 'Chevalier maudit' }, sprite: 'skeleton', isBoss: false, hp: 790, dmg: 105, armor: 42, xp: 350 },
            { name: { en: 'Archlich Malakor', fr: 'Archiliche Malakor' }, sprite: 'cultist', isBoss: true, hp: 1450, dmg: 132, armor: 48, xp: 700 }
        ]
    },
    {
        id: 8,
        name: { en: 'Blighted Wastes', fr: 'Terres Corrompues' },
        mapPos: { x: 79, y: 32 },
        goldReward: 850,
        theme: { skyTop: '#1a2414', skyBot: '#2c3d22', groundTop: '#3f572f', groundBot: '#1e2b16', accent: '#a3e635' },
        waves: [
            { name: { en: 'Plague Slime', fr: 'Slime pestilentiel' }, sprite: 'slime_spiky_dark', isBoss: false, hp: 910, dmg: 120, armor: 45, xp: 400 },
            { name: { en: 'Venom Wolf', fr: 'Loup venimeux' }, sprite: 'wolf', isBoss: false, hp: 980, dmg: 128, armor: 48, xp: 430 },
            { name: { en: 'Blight Golem', fr: 'Golem corrompu' }, sprite: 'golem', isBoss: false, hp: 1080, dmg: 136, armor: 55, xp: 460 },
            { name: { en: 'Abyssal Fiend', fr: 'Démon abyssal' }, sprite: 'demon', isBoss: true, hp: 1950, dmg: 170, armor: 62, xp: 920 }
        ]
    },
    {
        id: 9,
        name: { en: 'Obsidian Citadel', fr: 'Citadelle d’Obsidienne' },
        mapPos: { x: 88, y: 66 },
        goldReward: 1120,
        theme: { skyTop: '#1c1917', skyBot: '#292524', groundTop: '#44403c', groundBot: '#1c1917', accent: '#f87171' },
        waves: [
            { name: { en: 'Hellhound', fr: 'Molosse infernal' }, sprite: 'wolf', isBoss: false, hp: 1250, dmg: 155, armor: 60, xp: 520 },
            { name: { en: 'Obsidian Guard', fr: 'Garde d’obsidienne' }, sprite: 'skeleton', isBoss: false, hp: 1360, dmg: 165, armor: 68, xp: 560 },
            { name: { en: 'Chaos Demon', fr: 'Démon du chaos' }, sprite: 'demon', isBoss: false, hp: 1480, dmg: 178, armor: 72, xp: 600 },
            { name: { en: 'Overlord Vael', fr: 'Seigneur Vael' }, sprite: 'demon', isBoss: true, hp: 2650, dmg: 215, armor: 82, xp: 1200 }
        ]
    },
    {
        id: 10,
        name: { en: 'Dragon’s Throne', fr: 'Trône du Dragon' },
        mapPos: { x: 93, y: 24 },
        goldReward: 1500,
        theme: { skyTop: '#2b0d0d', skyBot: '#4c1414', groundTop: '#6b1d1d', groundBot: '#240909', accent: '#facc15' },
        waves: [
            { name: { en: 'Drake Spawn', fr: 'Rejeton draconique' }, sprite: 'dragon', isBoss: false, hp: 1700, dmg: 198, armor: 78, xp: 680 },
            { name: { en: 'Infernal Yeti', fr: 'Colosse infernal' }, sprite: 'yeti', isBoss: false, hp: 1850, dmg: 210, armor: 85, xp: 730 },
            { name: { en: 'Dragon Priest', fr: 'Prêtre-Dragon' }, sprite: 'cultist', isBoss: false, hp: 2000, dmg: 225, armor: 88, xp: 780 },
            { name: { en: 'Ignis, Elder Dragon', fr: 'Ignis, Dragon Ancien' }, sprite: 'dragon', isBoss: true, hp: 3600, dmg: 275, armor: 105, xp: 1600 }
        ]
    }
];

export function rollDropForEnemy(dungeonId, isBoss = false) {
    const baseId = ALL_BASE_IDS[Math.floor(Math.random() * ALL_BASE_IDS.length)];
    const roll = Math.random() * 100;
    const bossBonus = isBoss ? 22 : 0;
    const tierBonus = dungeonId * 2.5;
    const score = roll + bossBonus + tierBonus;

    let rarity = 'common';
    if (score >= 112) {
        rarity = 'legendary';
    } else if (score >= 88) {
        rarity = 'epic';
    } else if (score >= 56) {
        rarity = 'rare';
    }

    return {
        baseId,
        level: dungeonId,
        rarity
    };
}

function drawSlimeSpike(ctx, baseX, baseY, angle, length, width, fillMain, fillEdge, strokeColor) {
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, 0, 0, -length);
    grad.addColorStop(0, fillMain);
    grad.addColorStop(1, fillEdge);

    ctx.beginPath();
    ctx.moveTo(-width * 0.5, 4);
    ctx.quadraticCurveTo(-width * 0.22, -length * 0.55, 0, -length);
    ctx.quadraticCurveTo(width * 0.22, -length * 0.55, width * 0.5, 4);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-width * 0.14, -2);
    ctx.lineTo(0, -length * 0.88);
    ctx.lineTo(width * 0.08, -4);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fill();

    ctx.restore();
}

function drawSlimeHD(ctx, cx, groundY, baseScale, animTime, isHurt, variant) {
    const configs = {
        slime_cute_green: {
            scale: 0.72,
            top: '#a7f3d0',
            mid: '#34d399',
            bot: '#059669',
            rim: '#064e3b',
            bubble: '#d1fae5',
            mood: 'cute',
            spikes: false
        },
        slime_spiky_dark: {
            scale: 0.98,
            top: '#22723c',
            mid: '#14532d',
            bot: '#052e16',
            rim: '#02170b',
            bubble: '#86efac',
            spikeMain: '#14532d',
            spikeEdge: '#86efac',
            mood: 'mean',
            spikes: true
        },
        slime_spiky_abyss: {
            scale: 1.06,
            top: '#1f6e68',
            mid: '#11423e',
            bot: '#041f1d',
            rim: '#021210',
            bubble: '#99f6e4',
            spikeMain: '#0f3d39',
            spikeEdge: '#5eead4',
            mood: 'mean',
            spikes: true
        },
        slime_boss_purple: {
            scale: 1.65,
            top: '#a855f7',
            mid: '#581c87',
            bot: '#24073d',
            rim: '#120221',
            bubble: '#f0abfc',
            spikeMain: '#3b0764',
            spikeEdge: '#e879f9',
            mood: 'boss',
            spikes: true
        }
    };

    const cfg = configs[variant] || configs.slime_cute_green;
    const scale = cfg.scale * baseScale;

    const bounceSpeed = cfg.mood === 'cute' ? 5.2 : 3.8;
    const bounce = Math.sin(animTime * bounceSpeed);
    const stretchX = 1 - bounce * 0.055;
    const stretchY = 1 + bounce * 0.065;

    const w = 138 * scale * stretchX;
    const h = 108 * scale * stretchY;

    ctx.save();
    ctx.translate(cx, groundY);

    if (isHurt) {
        ctx.filter = 'brightness(2.3)';
    }

    // Épines dorsales et latérales (pour les slimes méchants et le boss)
    if (cfg.spikes) {
        const spikeCount = cfg.mood === 'boss' ? 7 : 5;
        const spread = cfg.mood === 'boss' ? 1.18 : 1.05;
        for (let i = 0; i < spikeCount; i++) {
            const t = spikeCount === 1 ? 0 : (i / (spikeCount - 1)) * 2 - 1;
            const angle = t * spread;
            const anchorX = Math.sin(angle) * (w * 0.44);
            const anchorY = -h * 0.46 - Math.cos(angle) * (h * 0.48);
            const centerFactor = 1 - Math.abs(t) * 0.28;
            const spLen = (cfg.mood === 'boss' ? 40 : 28) * scale * centerFactor;
            const spWid = (cfg.mood === 'boss' ? 18 : 13) * scale * centerFactor;

            drawSlimeSpike(
                ctx,
                anchorX,
                anchorY,
                angle * 0.92,
                spLen,
                spWid,
                cfg.spikeMain,
                cfg.spikeEdge,
                cfg.rim
            );
        }
    }

    // Corps gélatineux en dôme
    const bodyGrad = ctx.createLinearGradient(0, -h, 0, 4);
    bodyGrad.addColorStop(0, cfg.top);
    bodyGrad.addColorStop(0.55, cfg.mid);
    bodyGrad.addColorStop(1, cfg.bot);

    ctx.beginPath();
    ctx.moveTo(-w * 0.5, -2);
    ctx.bezierCurveTo(-w * 0.56, -h * 0.56, -w * 0.35, -h, 0, -h);
    ctx.bezierCurveTo(w * 0.35, -h, w * 0.56, -h * 0.56, w * 0.5, -2);
    ctx.quadraticCurveTo(0, 4, -w * 0.5, -2);
    ctx.closePath();

    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Ombrage naturel vers la base
    ctx.save();
    ctx.clip();
    const baseShade = ctx.createLinearGradient(0, -h * 0.3, 0, 4);
    baseShade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    baseShade.addColorStop(1, 'rgba(0, 0, 0, 0.38)');
    ctx.fillStyle = baseShade;
    ctx.fillRect(-w * 0.6, -h, w * 1.2, h + 16);
    ctx.restore();

    // Contour net
    ctx.lineWidth = Math.max(3, 3.8 * scale);
    ctx.strokeStyle = cfg.rim;
    ctx.stroke();

    // Petites bulles d'air internes
    const bob1 = Math.sin(animTime * 3.1) * 4 * scale;
    const bob2 = Math.cos(animTime * 2.7) * 4 * scale;
    ctx.fillStyle = cfg.bubble;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(-w * 0.26, -h * 0.3 + bob1, 4.5 * scale, 0, Math.PI * 2);
    ctx.arc(w * 0.28, -h * 0.38 + bob2, 3.8 * scale, 0, Math.PI * 2);
    ctx.arc(w * 0.18, -h * 0.18 + bob1 * 0.6, 3 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Reflet spéculaire humide (haut gauche)
    ctx.save();
    ctx.translate(-w * 0.22, -h * 0.68);
    ctx.rotate(-0.46);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(17 * scale, 2.5 * scale, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Expression faciale
    const eyeY = -h * 0.42;
    const eyeOffsetX = w * 0.18;

    if (cfg.mood === 'cute') {
        const eyeR = 10.5 * scale;
        ctx.fillStyle = '#062c22';
        ctx.beginPath();
        ctx.arc(-eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
        ctx.arc(eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-eyeOffsetX - 3.2 * scale, eyeY - 3.5 * scale, 4 * scale, 0, Math.PI * 2);
        ctx.arc(eyeOffsetX - 3.2 * scale, eyeY - 3.5 * scale, 4 * scale, 0, Math.PI * 2);
        ctx.arc(-eyeOffsetX + 3.2 * scale, eyeY + 3 * scale, 1.8 * scale, 0, Math.PI * 2);
        ctx.arc(eyeOffsetX + 3.2 * scale, eyeY + 3 * scale, 1.8 * scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
        ctx.beginPath();
        ctx.ellipse(-eyeOffsetX - 9 * scale, eyeY + 11 * scale, 7.5 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
        ctx.ellipse(eyeOffsetX + 9 * scale, eyeY + 11 * scale, 7.5 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#062c22';
        ctx.lineWidth = 3 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-4.5 * scale, eyeY + 11 * scale, 4.5 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(4.5 * scale, eyeY + 11 * scale, 4.5 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
    } else if (cfg.mood === 'mean') {
        const eyeR = 8.5 * scale;
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.ellipse(-eyeOffsetX, eyeY, eyeR * 1.1, eyeR * 0.9, 0.18, 0, Math.PI * 2);
        ctx.ellipse(eyeOffsetX, eyeY, eyeR * 1.1, eyeR * 0.9, -0.18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(-eyeOffsetX, eyeY, eyeR * 0.62, 0, Math.PI * 2);
        ctx.arc(eyeOffsetX, eyeY, eyeR * 0.62, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.ellipse(-eyeOffsetX, eyeY, 1.8 * scale, eyeR * 0.55, 0, 0, Math.PI * 2);
        ctx.ellipse(eyeOffsetX, eyeY, 1.8 * scale, eyeR * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = cfg.rim;
        ctx.lineWidth = 4.2 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-eyeOffsetX - 11 * scale, eyeY - 12 * scale);
        ctx.lineTo(-eyeOffsetX + 9 * scale, eyeY - 5 * scale);
        ctx.moveTo(eyeOffsetX + 11 * scale, eyeY - 12 * scale);
        ctx.lineTo(eyeOffsetX - 9 * scale, eyeY - 5 * scale);
        ctx.stroke();

        ctx.strokeStyle = cfg.rim;
        ctx.lineWidth = 3 * scale;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-14 * scale, eyeY + 16 * scale);
        ctx.lineTo(-7 * scale, eyeY + 12 * scale);
        ctx.lineTo(0, eyeY + 16 * scale);
        ctx.lineTo(7 * scale, eyeY + 12 * scale);
        ctx.lineTo(14 * scale, eyeY + 16 * scale);
        ctx.stroke();
    } else {
        const eyeR = 9.5 * scale;
        ctx.fillStyle = '#090212';
        ctx.beginPath();
        ctx.ellipse(-eyeOffsetX, eyeY, eyeR * 1.2, eyeR * 0.85, 0.24, 0, Math.PI * 2);
        ctx.ellipse(eyeOffsetX, eyeY, eyeR * 1.2, eyeR * 0.85, -0.24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(-eyeOffsetX, eyeY, eyeR * 0.65, 0, Math.PI * 2);
        ctx.arc(eyeOffsetX, eyeY, eyeR * 0.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-eyeOffsetX, eyeY, eyeR * 0.28, 0, Math.PI * 2);
        ctx.arc(eyeOffsetX, eyeY, eyeR * 0.28, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = cfg.rim;
        ctx.lineWidth = 5 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-eyeOffsetX - 13 * scale, eyeY - 14 * scale);
        ctx.lineTo(-eyeOffsetX + 11 * scale, eyeY - 4 * scale);
        ctx.moveTo(eyeOffsetX + 13 * scale, eyeY - 14 * scale);
        ctx.lineTo(eyeOffsetX - 11 * scale, eyeY - 4 * scale);
        ctx.stroke();

        ctx.fillStyle = '#140324';
        ctx.beginPath();
        ctx.moveTo(-22 * scale, eyeY + 19 * scale);
        ctx.quadraticCurveTo(0, eyeY + 9 * scale, 22 * scale, eyeY + 19 * scale);
        ctx.quadraticCurveTo(0, eyeY + 28 * scale, -22 * scale, eyeY + 19 * scale);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#f3e8ff';
        ctx.beginPath();
        ctx.moveTo(-13 * scale, eyeY + 15 * scale);
        ctx.lineTo(-9 * scale, eyeY + 22 * scale);
        ctx.lineTo(-5 * scale, eyeY + 14 * scale);
        ctx.moveTo(5 * scale, eyeY + 14 * scale);
        ctx.lineTo(9 * scale, eyeY + 22 * scale);
        ctx.lineTo(13 * scale, eyeY + 15 * scale);
        ctx.fill();
    }

    ctx.restore();
}

export function drawEnemySprite(ctx, spriteType, isBoss, animTime, isHurt, cx, groundY) {
    if (
        spriteType === 'slime_cute_green' ||
        spriteType === 'slime_spiky_dark' ||
        spriteType === 'slime_spiky_abyss' ||
        spriteType === 'slime_boss_purple'
    ) {
        drawSlimeHD(ctx, cx, groundY, 1.0, animTime, isHurt, spriteType);
        return;
    }

    const scale = isBoss ? 1.55 : 1.0;
    const themes = {
        goblin: { body: '#65a30d', head: '#84cc16', trim: '#78350f', eye: '#ef4444' },
        wolf: { body: '#475569', head: '#64748b', trim: '#94a3b8', eye: '#facc15' },
        spider: { body: '#312e81', head: '#4338ca', trim: '#1e1b4b', eye: '#ef4444' },
        skeleton: { body: '#cbd5e1', head: '#f1f5f9', trim: '#64748b', eye: '#38bdf8' },
        cultist: { body: '#581c87', head: '#6b21a8', trim: '#a855f7', eye: '#e879f9' },
        yeti: { body: '#bae6fd', head: '#e0f2fe', trim: '#0284c7', eye: '#fef08a' },
        demon: { body: '#b91c1c', head: '#dc2626', trim: '#f59e0b', eye: '#fef08a' },
        dragon: { body: '#991b1b', head: '#dc2626', trim: '#f59e0b', eye: '#fde047' },
        golem: { body: '#57534e', head: '#78716c', trim: '#44403c', eye: '#38bdf8' }
    };

    const pal = themes[spriteType] || themes.golem;
    const bob = Math.sin(animTime * 4.2) * 5 * scale;
    const w = 112 * scale;
    const h = 136 * scale;

    ctx.save();
    ctx.translate(cx, groundY);

    if (isHurt) {
        ctx.filter = 'brightness(2.3)';
    }

    ctx.lineWidth = Math.max(3.5, 4 * scale);
    ctx.strokeStyle = '#090d16';
    ctx.lineJoin = 'round';

    if (spriteType === 'dragon') {
        ctx.fillStyle = pal.trim;
        ctx.beginPath();
        ctx.moveTo(10 * scale, -h * 0.65 + bob);
        ctx.lineTo(w * 0.68, -h * 0.92 + bob);
        ctx.lineTo(w * 0.52, -h * 0.42 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    } else if (spriteType === 'demon') {
        ctx.fillStyle = pal.trim;
        ctx.beginPath();
        ctx.moveTo(-24 * scale, -h * 0.85 + bob);
        ctx.lineTo(-38 * scale, -h * 1.08 + bob);
        ctx.lineTo(-10 * scale, -h * 0.92 + bob);
        ctx.moveTo(24 * scale, -h * 0.85 + bob);
        ctx.lineTo(38 * scale, -h * 1.08 + bob);
        ctx.lineTo(10 * scale, -h * 0.92 + bob);
        ctx.fill();
        ctx.stroke();
    }

    const bodyGrad = ctx.createLinearGradient(0, -h * 0.64 + bob, 0, bob);
    bodyGrad.addColorStop(0, pal.body);
    bodyGrad.addColorStop(1, pal.trim);

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-w * 0.38, -h * 0.64 + bob, w * 0.76, h * 0.6, 22 * scale);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.head;
    ctx.beginPath();
    ctx.roundRect(-w * 0.32, -h * 0.96 + bob, w * 0.64, h * 0.42, 20 * scale);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.eye;
    ctx.beginPath();
    ctx.arc(-16 * scale, -h * 0.75 + bob, 6.5 * scale, 0, Math.PI * 2);
    ctx.arc(16 * scale, -h * 0.75 + bob, 6.5 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}