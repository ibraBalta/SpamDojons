export const DUNGEON_8 = {
    id: 8,
    name: { en: 'Blighted Wastes', fr: 'Terres Corrompues' },
    mapPos: { x: 79, y: 32 },
    goldReward: 850,
    theme: {
        skyTop: '#1a2414',
        skyBot: '#2c3d22',
        groundTop: '#3f572f',
        groundBot: '#1e2b16',
        accent: '#a3e635'
    },
    waves: [
        { name: { en: 'Plague Slime', fr: 'Slime pestilentiel' }, sprite: 'slime_spiky_dark', isBoss: false, hp: 910, dmg: 120, armor: 45, xp: 400 },
        { name: { en: 'Venom Wolf', fr: 'Loup venimeux' }, sprite: 'wolf', isBoss: false, hp: 980, dmg: 128, armor: 48, xp: 430 },
        { name: { en: 'Blight Golem', fr: 'Golem corrompu' }, sprite: 'golem', isBoss: false, hp: 1080, dmg: 136, armor: 55, xp: 460 },
        { name: { en: 'Abyssal Fiend', fr: 'Démon abyssal' }, sprite: 'demon', isBoss: true, hp: 1950, dmg: 170, armor: 62, xp: 920 }
    ]
};