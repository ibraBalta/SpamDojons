import { EQUIPMENT_CATALOG } from './items.js';

const ALL_BASE_IDS = Object.keys(EQUIPMENT_CATALOG);

export const DUNGEONS = [
    {
        id: 1,
        name: { en: 'Whispering Woods', fr: 'Bois Murmurants' },
        mapPos: { x: 10, y: 74 },
        goldReward: 60,
        theme: { skyTop: '#132a24', skyBot: '#1f4238', groundTop: '#2d5a3c', groundBot: '#1a3824', accent: '#4ade80' },
        waves: [
            { name: { en: 'Moss Slime', fr: 'Gluant de mousse' }, sprite: 'slime', isBoss: false, hp: 42, dmg: 7, armor: 1, xp: 25 },
            { name: { en: 'Forest Goblin', fr: 'Gobelin sylvestre' }, sprite: 'goblin', isBoss: false, hp: 52, dmg: 9, armor: 2, xp: 30 },
            { name: { en: 'Briar Wolf', fr: 'Loup des ronces' }, sprite: 'wolf', isBoss: false, hp: 60, dmg: 11, armor: 2, xp: 35 },
            { name: { en: 'Elder Treant', fr: 'Tréant ancien' }, sprite: 'golem', isBoss: true, hp: 115, dmg: 15, armor: 5, xp: 75 }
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
            { name: { en: 'Swamp Slime', fr: 'Gluant toxique' }, sprite: 'slime', isBoss: false, hp: 95, dmg: 17, armor: 5, xp: 50 },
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
            { name: { en: 'Prism Slime', fr: 'Gluant prismatique' }, sprite: 'slime', isBoss: false, hp: 245, dmg: 39, armor: 14, xp: 120 },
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
            { name: { en: 'Plague Slime', fr: 'Gluant pestilentiel' }, sprite: 'slime', isBoss: false, hp: 910, dmg: 120, armor: 45, xp: 400 },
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

export function drawEnemySprite(ctx, spriteType, isBoss, tick, isHurt, cx, groundY) {
    const scale = isBoss ? 2 : 1;
    const bob = tick % 4 >= 2 ? 1 : 0;

    const px = (dx, dy, w, h, color) => {
        ctx.fillStyle = isHurt ? '#ffffff' : color;
        ctx.fillRect(
            Math.round(cx + dx * scale),
            Math.round(groundY + (dy + bob) * scale),
            Math.round(w * scale),
            Math.round(h * scale)
        );
    };

    // Ombre au sol
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(Math.round(cx - 11 * scale), Math.round(groundY - 2), Math.round(22 * scale), 3);

    const out = '#0b0d13';

    if (spriteType === 'slime') {
        px(-10, -14, 20, 14, out);
        px(-8, -17, 16, 4, out);
        px(-9, -13, 18, 12, '#16a34a');
        px(-7, -15, 14, 11, '#4ade80');
        px(-5, -14, 5, 3, '#bbf7d0');
        px(-6, -9, 3, 4, out);
        px(1, -9, 3, 4, out);
        px(-5, -9, 1, 1, '#ffffff');
        px(2, -9, 1, 1, '#ffffff');
    } else if (spriteType === 'goblin') {
        px(-7, -24, 14, 12, out);
        px(-11, -21, 4, 4, out);
        px(7, -21, 4, 4, out);
        px(-6, -23, 12, 10, '#4d7c0f');
        px(-10, -20, 3, 2, '#84cc16');
        px(7, -20, 3, 2, '#84cc16');
        px(-4, -19, 2, 2, '#ef4444');
        px(2, -19, 2, 2, '#ef4444');
        px(-6, -12, 12, 12, out);
        px(-5, -11, 10, 7, '#78350f');
        px(-5, -4, 4, 4, '#4d7c0f');
        px(1, -4, 4, 4, '#4d7c0f');
    } else if (spriteType === 'wolf') {
        px(-12, -16, 22, 11, out);
        px(-14, -22, 11, 9, out);
        px(-13, -25, 3, 4, out);
        px(-7, -25, 3, 4, out);
        px(-11, -15, 20, 9, '#475569');
        px(-13, -21, 9, 7, '#64748b');
        px(-16, -18, 4, 4, '#94a3b8');
        px(-11, -19, 2, 2, '#facc15');
        px(-10, -5, 3, 5, out);
        px(-4, -5, 3, 5, out);
        px(4, -5, 3, 5, out);
        px(8, -5, 3, 5, out);
    } else if (spriteType === 'spider') {
        px(-9, -15, 18, 11, out);
        px(-8, -14, 16, 9, '#312e81');
        px(-5, -12, 10, 4, '#6366f1');
        px(-6, -9, 2, 2, '#ef4444');
        px(-2, -9, 2, 2, '#ef4444');
        px(2, -9, 2, 2, '#ef4444');
        // Pattes
        px(-13, -10, 4, 10, out);
        px(9, -10, 4, 10, out);
        px(-11, -7, 3, 7, out);
        px(8, -7, 3, 7, out);
    } else if (spriteType === 'skeleton') {
        px(-7, -26, 14, 11, out);
        px(-6, -25, 12, 9, '#e2e8f0');
        px(-4, -22, 3, 3, out);
        px(1, -22, 3, 3, out);
        px(-3, -21, 1, 1, '#38bdf8');
        px(2, -21, 1, 1, '#38bdf8');
        px(-6, -15, 12, 15, out);
        px(-4, -14, 8, 8, '#cbd5e1');
        px(-4, -6, 3, 6, '#94a3b8');
        px(1, -6, 3, 6, '#94a3b8');
    } else if (spriteType === 'cultist') {
        px(-8, -28, 16, 28, out);
        px(-6, -27, 12, 9, '#581c87');
        px(-4, -23, 8, 5, '#090b10');
        px(-3, -21, 2, 2, '#c084fc');
        px(1, -21, 2, 2, '#c084fc');
        px(-7, -18, 14, 17, '#6b21a8');
        px(-3, -16, 6, 14, '#a855f7');
    } else if (spriteType === 'yeti') {
        px(-11, -28, 22, 28, out);
        px(-9, -27, 18, 9, '#bae6fd');
        px(-6, -24, 12, 5, '#0284c7');
        px(-4, -23, 2, 2, '#fef08a');
        px(2, -23, 2, 2, '#fef08a');
        px(-10, -18, 20, 14, '#e0f2fe');
        px(-8, -4, 6, 4, '#7dd3fc');
        px(2, -4, 6, 4, '#7dd3fc');
    } else if (spriteType === 'demon') {
        px(-11, -30, 3, 6, '#f59e0b');
        px(8, -30, 3, 6, '#f59e0b');
        px(-9, -27, 18, 27, out);
        px(-7, -26, 14, 9, '#991b1b');
        px(-4, -23, 2, 2, '#fef08a');
        px(2, -23, 2, 2, '#fef08a');
        px(-8, -17, 16, 13, '#dc2626');
        px(-5, -14, 10, 7, '#f97316');
        px(-7, -4, 5, 4, '#7f1d1d');
        px(2, -4, 5, 4, '#7f1d1d');
    } else if (spriteType === 'dragon') {
        // Ailes
        px(4, -28, 10, 14, out);
        px(5, -27, 8, 11, '#991b1b');
        // Corps & tête
        px(-12, -26, 18, 26, out);
        px(-14, -22, 8, 7, out);
        px(-13, -21, 7, 5, '#dc2626');
        px(-10, -20, 2, 2, '#fde047');
        px(-9, -25, 13, 18, '#b91c1c');
        px(-8, -17, 7, 10, '#f59e0b');
        px(-8, -7, 5, 7, '#7f1d1d');
        px(-1, -7, 5, 7, '#7f1d1d');
    } else {
        // golem par défaut
        px(-11, -27, 22, 27, out);
        px(-9, -26, 18, 22, '#57534e');
        px(-7, -24, 14, 6, '#78716c');
        px(-4, -22, 3, 2, '#38bdf8');
        px(1, -22, 3, 2, '#38bdf8');
        px(-8, -4, 6, 4, '#44403c');
        px(2, -4, 6, 4, '#44403c');
    }
}