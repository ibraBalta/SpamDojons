export const DUNGEON_5 = {
    id: 5,
    name: { en: 'Scorched Canyon', fr: 'Canyon Ardent' },
    mapPos: { x: 51, y: 65 },
    goldReward: 360,
    theme: {
        skyTop: '#2e1612',
        skyBot: '#4a2218',
        groundTop: '#7c341d',
        groundBot: '#3b160b',
        accent: '#fb923c'
    },
    waves: [
        { name: { en: 'Cinder Wolf', fr: 'Loup des cendres' }, sprite: 'wolf', isBoss: false, hp: 330, dmg: 50, armor: 18, xp: 160 },
        { name: { en: 'Ash Goblin', fr: 'Gobelin des braises' }, sprite: 'goblin', isBoss: false, hp: 360, dmg: 55, armor: 20, xp: 175 },
        { name: { en: 'Flame Cultist', fr: 'Pyromancien' }, sprite: 'cultist', isBoss: false, hp: 390, dmg: 60, armor: 19, xp: 190 },
        { name: { en: 'Magma Wyrm', fr: 'Wyrm de magma' }, sprite: 'dragon', isBoss: true, hp: 740, dmg: 76, armor: 28, xp: 390 }
    ]
};