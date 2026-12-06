export const DUNGEON_4 = {
    id: 4,
    name: { en: 'Crystal Caverns', fr: 'Cavernes de Cristal' },
    mapPos: { x: 40, y: 28 },
    goldReward: 260,
    theme: {
        skyTop: '#191836',
        skyBot: '#2b2859',
        groundTop: '#3b3778',
        groundBot: '#1e1b4b',
        accent: '#818cf8'
    },
    waves: [
        { name: { en: 'Crystal Spider', fr: 'Araignée de cristal' }, sprite: 'spider', isBoss: false, hp: 220, dmg: 35, armor: 13, xp: 110 },
        { name: { en: 'Prism Slime', fr: 'Slime prismatique' }, sprite: 'slime_spiky_abyss', isBoss: false, hp: 245, dmg: 39, armor: 14, xp: 120 },
        { name: { en: 'Geode Golem', fr: 'Golem de géode' }, sprite: 'golem', isBoss: false, hp: 280, dmg: 42, armor: 18, xp: 135 },
        { name: { en: 'Amethyst Colossus', fr: 'Colosse d’améthyste' }, sprite: 'golem', isBoss: true, hp: 520, dmg: 54, armor: 22, xp: 280 }
    ]
};