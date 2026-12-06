export const DUNGEON_2 = {
    id: 2,
    name: { en: 'Murky Fen', fr: 'Marais Brumeux' },
    mapPos: { x: 20, y: 42 },
    goldReward: 110,
    theme: {
        skyTop: '#14262b',
        skyBot: '#1e3a3f',
        groundTop: '#2a4d45',
        groundBot: '#162d28',
        accent: '#2dd4bf'
    },
    waves: [
        { name: { en: 'Bog Spider', fr: 'Araignée des marais' }, sprite: 'spider', isBoss: false, hp: 85, dmg: 15, armor: 4, xp: 45 },
        { name: { en: 'Swamp Slime', fr: 'Slime des marais' }, sprite: 'slime_spiky_dark', isBoss: false, hp: 95, dmg: 17, armor: 5, xp: 50 },
        { name: { en: 'Mire Goblin', fr: 'Gobelin fangeux' }, sprite: 'goblin', isBoss: false, hp: 105, dmg: 19, armor: 6, xp: 55 },
        { name: { en: 'Hydra Broodmother', fr: 'Matriarche des marais' }, sprite: 'spider', isBoss: true, hp: 210, dmg: 26, armor: 9, xp: 120 }
    ]
};