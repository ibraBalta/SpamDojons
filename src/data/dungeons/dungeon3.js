export const DUNGEON_3 = {
    id: 3,
    name: { en: 'Sunken Ruins', fr: 'Ruines Englouties' },
    mapPos: { x: 31, y: 72 },
    goldReward: 175,
    theme: {
        skyTop: '#1b2234',
        skyBot: '#29354d',
        groundTop: '#475569',
        groundBot: '#1e293b',
        accent: '#38bdf8'
    },
    waves: [
        { name: { en: 'Bone Scout', fr: 'Squelette éclaireur' }, sprite: 'skeleton', isBoss: false, hp: 140, dmg: 24, armor: 8, xp: 70 },
        { name: { en: 'Ruin Cultist', fr: 'Cultiste des ruines' }, sprite: 'cultist', isBoss: false, hp: 155, dmg: 27, armor: 7, xp: 80 },
        { name: { en: 'Stone Sentinel', fr: 'Sentinelle de pierre' }, sprite: 'golem', isBoss: false, hp: 185, dmg: 29, armor: 12, xp: 90 },
        { name: { en: 'Crypt Warden', fr: 'Gardien de la crypte' }, sprite: 'skeleton', isBoss: true, hp: 340, dmg: 38, armor: 15, xp: 190 }
    ]
};