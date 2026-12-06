export const DUNGEON_7 = {
    id: 7,
    name: { en: 'Cursed Sanctum', fr: 'Sanctuaire Maudit' },
    mapPos: { x: 70, y: 68 },
    goldReward: 650,
    theme: {
        skyTop: '#21132e',
        skyBot: '#361e4a',
        groundTop: '#4c2a66',
        groundBot: '#221230',
        accent: '#c084fc'
    },
    waves: [
        { name: { en: 'Shadow Cultist', fr: 'Cultiste de l’ombre' }, sprite: 'cultist', isBoss: false, hp: 660, dmg: 92, armor: 34, xp: 300 },
        { name: { en: 'Dread Spider', fr: 'Araignée spectrale' }, sprite: 'spider', isBoss: false, hp: 720, dmg: 98, armor: 36, xp: 325 },
        { name: { en: 'Cursed Knight', fr: 'Chevalier maudit' }, sprite: 'skeleton', isBoss: false, hp: 790, dmg: 105, armor: 42, xp: 350 },
        { name: { en: 'Archlich Malakor', fr: 'Archiliche Malakor' }, sprite: 'cultist', isBoss: true, hp: 1450, dmg: 132, armor: 48, xp: 700 }
    ]
};