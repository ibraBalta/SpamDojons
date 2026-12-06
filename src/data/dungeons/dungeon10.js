export const DUNGEON_10 = {
    id: 10,
    name: { en: 'Dragon’s Throne', fr: 'Trône du Dragon' },
    mapPos: { x: 93, y: 24 },
    goldReward: 1500,
    theme: {
        skyTop: '#2b0d0d',
        skyBot: '#4c1414',
        groundTop: '#6b1d1d',
        groundBot: '#240909',
        accent: '#facc15'
    },
    waves: [
        { name: { en: 'Drake Spawn', fr: 'Rejeton draconique' }, sprite: 'dragon', isBoss: false, hp: 1700, dmg: 198, armor: 78, xp: 680 },
        { name: { en: 'Infernal Yeti', fr: 'Colosse infernal' }, sprite: 'yeti', isBoss: false, hp: 1850, dmg: 210, armor: 85, xp: 730 },
        { name: { en: 'Dragon Priest', fr: 'Prêtre-Dragon' }, sprite: 'cultist', isBoss: false, hp: 2000, dmg: 225, armor: 88, xp: 780 },
        { name: { en: 'Ignis, Elder Dragon', fr: 'Ignis, Dragon Ancien' }, sprite: 'dragon', isBoss: true, hp: 3600, dmg: 275, armor: 105, xp: 1600 }
    ]
};