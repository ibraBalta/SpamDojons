export const DUNGEON_9 = {
    id: 9,
    name: { en: 'Obsidian Citadel', fr: 'Citadelle d’Obsidienne' },
    mapPos: { x: 88, y: 66 },
    goldReward: 1120,
    theme: {
        skyTop: '#1c1917',
        skyBot: '#292524',
        groundTop: '#44403c',
        groundBot: '#1c1917',
        accent: '#f87171'
    },
    waves: [
        { name: { en: 'Hellhound', fr: 'Molosse infernal' }, sprite: 'wolf', isBoss: false, hp: 1250, dmg: 155, armor: 60, xp: 520 },
        { name: { en: 'Obsidian Guard', fr: 'Garde d’obsidienne' }, sprite: 'skeleton', isBoss: false, hp: 1360, dmg: 165, armor: 68, xp: 560 },
        { name: { en: 'Chaos Demon', fr: 'Démon du chaos' }, sprite: 'demon', isBoss: false, hp: 1480, dmg: 178, armor: 72, xp: 600 },
        { name: { en: 'Overlord Vael', fr: 'Seigneur Vael' }, sprite: 'demon', isBoss: true, hp: 2650, dmg: 215, armor: 82, xp: 1200 }
    ]
};