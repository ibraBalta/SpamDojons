export const DUNGEON_6 = {
    id: 6,
    name: { en: 'Frostspire Peaks', fr: 'Pics de Givre' },
    mapPos: { x: 60, y: 26 },
    goldReward: 490,
    theme: {
        skyTop: '#12263a',
        skyBot: '#1d3f5e',
        groundTop: '#476c8a',
        groundBot: '#1e3447',
        accent: '#7dd3fc'
    },
    waves: [
        { name: { en: 'Frost Wolf', fr: 'Loup polaire' }, sprite: 'wolf', isBoss: false, hp: 470, dmg: 68, armor: 25, xp: 220 },
        { name: { en: 'Ice Skeleton', fr: 'Squelette glacé' }, sprite: 'skeleton', isBoss: false, hp: 510, dmg: 74, armor: 28, xp: 240 },
        { name: { en: 'Glacier Yeti', fr: 'Yéti des glaciers' }, sprite: 'yeti', isBoss: false, hp: 570, dmg: 80, armor: 31, xp: 260 },
        { name: { en: 'Wendigo King', fr: 'Roi Wendigo' }, sprite: 'yeti', isBoss: true, hp: 1050, dmg: 102, armor: 38, xp: 520 }
    ]
};