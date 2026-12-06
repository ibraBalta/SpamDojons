export const SLOT_TYPES = {
    HELMET: 'helmet',
    ARMOR: 'armor',
    LEGGINGS: 'leggings',
    BOOTS: 'boots',
    WEAPON: 'weapon',
    NECKLACE: 'necklace',
    PET: 'pet'
};

export const POOLABLE_NON_HP_STATS = [
    'physicalDamage',
    'magicPower',
    'armor',
    'magicResist',
    'attackSpeed',
    'critChance'
];

export const STAT_DISPLAY_ORDER = [...POOLABLE_NON_HP_STATS];

export const RARITIES = {
    common: {
        id: 'common',
        color: '#8e9aaf',
        glow: 'rgba(142, 154, 175, 0.22)',
        multiplier: 1.0,
        sellBaseValue: 10,
        label: { en: 'Common', fr: 'Commun' }
    },
    rare: {
        id: 'rare',
        color: '#3898ec',
        glow: 'rgba(56, 152, 236, 0.35)',
        multiplier: 1.35,
        sellBaseValue: 25,
        label: { en: 'Rare', fr: 'Rare' }
    },
    epic: {
        id: 'epic',
        color: '#a855f7',
        glow: 'rgba(168, 85, 247, 0.42)',
        multiplier: 1.75,
        sellBaseValue: 60,
        label: { en: 'Epic', fr: 'Épique' }
    },
    legendary: {
        id: 'legendary',
        color: '#f59e0b',
        glow: 'rgba(245, 158, 11, 0.5)',
        multiplier: 2.25,
        sellBaseValue: 140,
        label: { en: 'Legendary', fr: 'Légendaire' }
    }
};

const ROLL_MIN = 0.75;
const ROLL_MAX = 1.25;
const TRINKET_STAT_COUNT = 3;
const SELL_LEVEL_STEP = 0.2;

function rollStatMultiplier() {
    return ROLL_MIN + Math.random() * (ROLL_MAX - ROLL_MIN);
}

function pickRandomStats(pool, count) {
    const copy = [...pool];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(count, copy.length));
}

function generateItemRolls(def, level = 1, rarityId = 'common') {
    const rolls = {};

    if (def.pickRandomCount) {
        const rawSelected = pickRandomStats(
            def.statPool || POOLABLE_NON_HP_STATS,
            def.pickRandomCount
        );
        const orderedSelected = STAT_DISPLAY_ORDER.filter((k) => rawSelected.includes(k));
        const lvl = Math.max(1, Math.floor(level));
        const rarMult = RARITIES[rarityId]?.multiplier || 1.0;
        const scale = (1 + (lvl - 1) * 0.25) * rarMult;

        rolls._selectedStats = orderedSelected;
        for (const key of orderedSelected) {
            if (key === 'hp') continue;
            rolls[key] = Number((rollStatMultiplier() * scale).toFixed(2));
        }
        return rolls;
    }

    const statKeys = STAT_DISPLAY_ORDER.filter(
        (key) => (def.baseStats?.[key] ?? 0) > 0 || (def.growthPerLevel?.[key] ?? 0) > 0
    );

    for (const key of statKeys) {
        if (key === 'hp') continue;
        rolls[key] = Number(rollStatMultiplier().toFixed(2));
    }

    return rolls;
}

export const EQUIPMENT_CATALOG = {
    helmet: {
        baseId: 'helmet',
        slotType: SLOT_TYPES.HELMET,
        baseStats: { armor: 4, magicResist: 4 },
        growthPerLevel: { armor: 3, magicResist: 3 },
        visualsByLevel: {
            1: {
                name: { en: 'Scout Hood', fr: 'Capuche d’éclaireur' },
                palette: {
                    O: '#0c0e14',
                    D: '#3b2314',
                    M: '#6e4226',
                    L: '#9c623b',
                    S: '#c4865a',
                    G: '#d4a359',
                    E: '#4ade80'
                },
                pattern: [
                    '.......OOOOOO.......',
                    '.....OOMLLLLLOO.....',
                    '....OMLLSSSSLLMO....',
                    '...OMLLMMMMMMLLMO...',
                    '..OMMMDDDDDDDDMMMO..',
                    '..OMDDDDDDDDDDDDMO..',
                    '.OOMDD........DDMOO.',
                    '.OMMD..........DMMO.',
                    '.OMMD...OEEO...DMMO.',
                    '.OMMD..........DMMO.',
                    '..OMMD........DMMO..',
                    '..OOGGDDDDDDDDGGOO..',
                    '...OOGGGGGGGGGGOO...',
                    '.....OOOOOOOOOO.....'
                ]
            },
            2: {
                name: { en: 'Iron Fox Helm', fr: 'Heaume du Renard' },
                palette: {
                    O: '#0c0e14',
                    D: '#334155',
                    M: '#64748b',
                    L: '#94a3b8',
                    S: '#f1f5f9',
                    G: '#eab308',
                    E: '#38bdf8'
                },
                pattern: [
                    '...OO..........OO...',
                    '..OSSO........OSSO..',
                    '..OMLO..OOOO..OMLO..',
                    '..OMMLOOMSSMOOLMMO..',
                    '.OOMMMLLLLLLLLMMIOO.',
                    '.OMMLLSSSSSSSSLLMMO.',
                    '.OMMLDDDDDDDDDDLMMO.',
                    '.OMMD..OOEEOO..DMMO.',
                    '.OMMD..O....O..DMMO.',
                    '.OMMD..O....O..DMMO.',
                    '.OOGG..O....O..GGOO.',
                    '..OMGO.O....O.OGMO..',
                    '...OOMOO....OOMOO...',
                    '.....OO......OO.....'
                ]
            },
            3: {
                name: { en: 'Sunfire Crown', fr: 'Couronne solaire' },
                palette: {
                    O: '#0c0e14',
                    D: '#78350f',
                    M: '#b45309',
                    L: '#f59e0b',
                    S: '#fef08a',
                    G: '#dc2626',
                    E: '#ffffff'
                },
                pattern: [
                    '.........OO.........',
                    '..OO....OSSO....OO..',
                    '.OSSO..OMSSMO..OSSO.',
                    '.OMLO..OMLLMO..OMLO.',
                    '.OMMLOOOMLLIOOOLMMO.',
                    '.OMMLLLLSSSSLLLLMMO.',
                    '.OMMLGGDDDDDDGGLMMO.',
                    '.OMMLGGOEEEEOGGLMMO.',
                    '.OMMLGGDDDDDDGGLMMO.',
                    '.OMMMMMMMMMMMMMMMMO.',
                    '.OODDDDDDDDDDDDDDOO.',
                    '...OOOOOOOOOOOOOO...'
                ]
            }
        }
    },

    armor: {
        baseId: 'armor',
        slotType: SLOT_TYPES.ARMOR,
        baseStats: { armor: 6, magicResist: 6 },
        growthPerLevel: { armor: 4, magicResist: 4 },
        visualsByLevel: {
            1: {
                name: { en: 'Ranger Jerkin', fr: 'Pourpoint de rôdeur' },
                palette: {
                    O: '#0c0e14',
                    D: '#14532d',
                    M: '#166534',
                    L: '#22c55e',
                    S: '#86efac',
                    G: '#92400e',
                    E: '#fbbf24'
                },
                pattern: [
                    '..OOOO........OOOO..',
                    '.OMLLMO......OMLLMO.',
                    'OMLSSLMOOOOOOMLSSLMO',
                    'OMLLMMMMMMMMMMMMLLMO',
                    'OMMDMLLLLLLLLLLMDMMO',
                    '.OOMMMLLLLLLLLMMMOO.',
                    '..OMMMGGGGGGGGMMMO..',
                    '..OMMDGGOEEOOGDMMO..',
                    '..OMMDGGGGGGGGDMMO..',
                    '..OMMMMMMMMMMMMMMO..',
                    '..OMMDDDDDDDDDDMMO..',
                    '..OOGGGGGGGGGGGGOO..',
                    '...OOOOOOOOOOOOOO...'
                ]
            },
            2: {
                name: { en: 'Steel Brigandine', fr: 'Brigandine d’acier' },
                palette: {
                    O: '#0c0e14',
                    D: '#334155',
                    M: '#64748b',
                    L: '#cbd5e1',
                    S: '#ffffff',
                    G: '#d97706',
                    E: '#38bdf8'
                },
                pattern: [
                    '.OOOOO........OOOOO.',
                    'OMSSSLMO....OMLSSSMO',
                    'OMLLMMMO.OO.OMMMLLMO',
                    'OMMDMLLLOSSOLLMDMMMO',
                    '.OOMMLLSSSSSSLLMIOO.',
                    '..OMMLGGOEEOOGGLMMO.',
                    '..OMMLGGDDDDGGLMMO..',
                    '..OMMMMMMMMMMMMMMO..',
                    '..OMMLLDDDDDDLLMMO..',
                    '..OMMDDDDDDDDDDMMO..',
                    '..OOGGGGGGGGGGGGOO..',
                    '.OOMMDDDDDDDDDDMMOO.',
                    '.OOOOOOOOOOOOOOOOOO.'
                ]
            },
            3: {
                name: { en: 'Astral Plate', fr: 'Cuirasse astrale' },
                palette: {
                    O: '#0c0e14',
                    D: '#1e1b4b',
                    M: '#3730a3',
                    L: '#6366f1',
                    S: '#c7d2fe',
                    G: '#f59e0b',
                    E: '#fef08a'
                },
                pattern: [
                    'OOOOOO........OOOOOO',
                    'OGGSSLMO....OMLSSGGO',
                    'OGGLLMMOOOOOOMMLLGGO',
                    'OMMDMLLLGEEGLLLMDMMO',
                    '.OOMMLLGEEEEGLLMIOO.',
                    '..OMMLLGEEEEGLLMMO..',
                    '..OMMLLGGGGGGLLMMO..',
                    '..OMMMMMMMMMMMMMMO..',
                    '..OMMGGLDDDDLGGMMO..',
                    '..OMMDDDDDDDDDDMMO..',
                    '..OOGGGGGGGGGGGGOO..',
                    '.OOMMGDDDDDDDDGMMOO.',
                    '.OOOOOOOOOOOOOOOOOO.'
                ]
            }
        }
    },

    leggings: {
        baseId: 'leggings',
        slotType: SLOT_TYPES.LEGGINGS,
        baseStats: { armor: 5, magicResist: 5 },
        growthPerLevel: { armor: 3, magicResist: 3 },
        visualsByLevel: {
            1: {
                name: { en: 'Leather Leggings', fr: 'Jambières en cuir' },
                palette: {
                    O: '#0c0e14',
                    D: '#451a03',
                    M: '#78350f',
                    L: '#b45309',
                    S: '#d97706',
                    G: '#fbbf24',
                    E: '#fef08a'
                },
                pattern: [
                    '...OOOOOOOOOOOOOO...',
                    '..OOGGGGGGGGGGGGOO..',
                    '..OMMLLGEEEEGLLMMO..',
                    '..OMMLLLLLLLLLLMMO..',
                    '..OMMLMMMMMMMMMLMO..',
                    '..OMMLMO....OMMLMO..',
                    '..OMMLMO....OMMLMO..',
                    '..OMMDMO....OMMDMO..',
                    '..OMMDMO....OMMDMO..',
                    '..OMMDMO....OMMDMO..',
                    '..OOGGOO....OOGGOO..',
                    '...OOOO......OOOO...'
                ]
            },
            2: {
                name: { en: 'Chain Greaves', fr: 'Grèves maillées' },
                palette: {
                    O: '#0c0e14',
                    D: '#334155',
                    M: '#64748b',
                    L: '#94a3b8',
                    S: '#f8fafc',
                    G: '#d97706',
                    E: '#38bdf8'
                },
                pattern: [
                    '...OOOOOOOOOOOOOO...',
                    '..OOGGGGGGGGGGGGOO..',
                    '..OMMLLGGGGGGLLMMO..',
                    '..OMMLLSSSSSSLLMMO..',
                    '..OMMLMMMMMMMMMLMO..',
                    '..OMSLMO....OMSLMO..',
                    '..OMMLMO....OMMLMO..',
                    '..OOGGOO....OOGGOO..',
                    '..OMSLMO....OMSLMO..',
                    '..OMMDMO....OMMDMO..',
                    '..OODDOO....OODDOO..',
                    '...OOOO......OOOO...'
                ]
            },
            3: {
                name: { en: 'Runic Chausses', fr: 'Chausses runiques' },
                palette: {
                    O: '#0c0e14',
                    D: '#1e3a8a',
                    M: '#1d4ed8',
                    L: '#3b82f6',
                    S: '#93c5fd',
                    G: '#f59e0b',
                    E: '#fef08a'
                },
                pattern: [
                    '...OOOOOOOOOOOOOO...',
                    '..OOGGGGGGGGGGGGOO..',
                    '..OMMLLGEEEEGLLMMO..',
                    '..OMMLLSSSSSSLLMMO..',
                    '..OMMLMMMMMMMMMLMO..',
                    '..OMELMO....OMELMO..',
                    '..OMELMO....OMELMO..',
                    '..OOGGOO....OOGGOO..',
                    '..OMSLMO....OMSLMO..',
                    '..OMMDMO....OMMDMO..',
                    '..OOGGOO....OOGGOO..',
                    '...OOOO......OOOO...'
                ]
            }
        }
    },

    boots: {
        baseId: 'boots',
        slotType: SLOT_TYPES.BOOTS,
        baseStats: { armor: 3, magicResist: 3, attackSpeed: 2, critChance: 4 },
        growthPerLevel: { armor: 2, magicResist: 2, attackSpeed: 1, critChance: 2 },
        visualsByLevel: {
            1: {
                name: { en: 'Paw Boots', fr: 'Bottes pattes-agiles' },
                palette: {
                    O: '#0c0e14',
                    D: '#5c240c',
                    M: '#9c4221',
                    L: '#dd6b20',
                    S: '#fbd38d',
                    G: '#d69e2e',
                    E: '#fef08a'
                },
                pattern: [
                    '...OOOO......OOOO...',
                    '..OOGGOO....OOGGOO..',
                    '..OMLLMO....OMLLMO..',
                    '..OMSLMO....OMSLMO..',
                    '..OMMLMO....OMMLMO..',
                    '.OOMMLMO...OOMMLMO..',
                    'OMLLMMMO..OMLLMMMO..',
                    'OMSSSSMO..OMSSSSMO..',
                    'OMMMMMMO..OMMMMMMO..',
                    'OODDDDDO..OODDDDDO..',
                    '.OOOOOO....OOOOOO...'
                ]
            },
            2: {
                name: { en: 'Iron Sabatons', fr: 'Solerets de fer' },
                palette: {
                    O: '#0c0e14',
                    D: '#334155',
                    M: '#64748b',
                    L: '#cbd5e1',
                    S: '#ffffff',
                    G: '#eab308',
                    E: '#38bdf8'
                },
                pattern: [
                    '...OOOO......OOOO...',
                    '..OOGGOO....OOGGOO..',
                    '..OMSLMO....OMSLMO..',
                    '..OMMLMO....OMMLMO..',
                    '..OOGGOO....OOGGOO..',
                    '.OOMSLMO...OOMSLMO..',
                    'OMSSLLMO..OMSSLLMO..',
                    'OMLLMMMO..OMLLMMMO..',
                    'OMMMMMMO..OMMMMMMO..',
                    'OODDDDDO..OODDDDDO..',
                    '.OOOOOO....OOOOOO...'
                ]
            },
            3: {
                name: { en: 'Gale Striders', fr: 'Bottes des vents' },
                palette: {
                    O: '#0c0e14',
                    D: '#115e59',
                    M: '#0d9488',
                    L: '#2dd4bf',
                    S: '#ccfbf1',
                    G: '#f59e0b',
                    E: '#fef08a'
                },
                pattern: [
                    '.OO.OOOO...OO.OOOO..',
                    'OEEOOGGOO.OEEOOGGOO.',
                    '.OOOMSLMO..OOOMSLMO.',
                    '...OMMLMO....OMMLMO.',
                    '...OOGGOO....OOGGOO.',
                    '..OOMSLMO...OOMSLMO.',
                    '.OMSSLLMO..OMSSLLMO.',
                    '.OMLLMMMO..OMLLMMMO.',
                    '.OMMMMMMO..OMMMMMMO.',
                    '.OOGGGGGO..OOGGGGGO.',
                    '..OOOOOO....OOOOOO..'
                ]
            }
        }
    },

    sword: {
        baseId: 'sword',
        slotType: SLOT_TYPES.WEAPON,
        gripOffset: { x: 8, y: 22 },
        baseStats: { physicalDamage: 12, critChance: 5 },
        growthPerLevel: { physicalDamage: 9, critChance: 2 },
        visualsByLevel: {
            1: {
                name: { en: 'Hunter Gladius', fr: 'Glaive de chasseur' },
                palette: {
                    O: '#0c0e14',
                    D: '#5c240c',
                    M: '#64748b',
                    L: '#cbd5e1',
                    S: '#ffffff',
                    G: '#d97706',
                    E: '#ef4444'
                },
                pattern: [
                    '...........................OOOO.',
                    '..........................OSSSSO',
                    '.........................OSSLSSO',
                    '........................OSSLLSMO',
                    '.......................OSSLLMMO.',
                    '......................OSSLLMMO..',
                    '.....................OSSLLMMO...',
                    '....................OSSLLMMO....',
                    '...................OSSLLMMO.....',
                    '..................OSSLLMMO......',
                    '.................OSSLLMMO.......',
                    '................OSSLLMMO........',
                    '...............OSSLLMMO.........',
                    '..............OSSLLMMO..........',
                    '.............OSSLLMMO...........',
                    '.......OOO..OSSLLMMO............',
                    '......OGGGOOSSLLMMO.............',
                    '.......OOGGGGGGGGO..............',
                    '........OOGGEEGGGO..............',
                    '.........OOGGGGGO...............',
                    '........OMMOOOOOO...............',
                    '.......OMDMO....................',
                    '......OMDMO.....................',
                    '.....OMDMO......................',
                    '...OOGGGO.......................',
                    '..OGGEEGGO......................',
                    '...OOGGGO.......................',
                    '.....OOO........................'
                ]
            },
            2: {
                name: { en: 'Sapphire Claymore', fr: 'Claymore saphir' },
                palette: {
                    O: '#0c0e14',
                    D: '#1e3a8a',
                    M: '#475569',
                    L: '#93c5fd',
                    S: '#ffffff',
                    G: '#eab308',
                    E: '#38bdf8'
                },
                pattern: [
                    '...........................OOOOO',
                    '..........................OSSSSO',
                    '.........................OSSLLSO',
                    '........................OSSLESSO',
                    '.......................OSSLESSMO',
                    '......................OSSLESSMMO',
                    '.....................OSSLESSMMO.',
                    '....................OSSLESSMMO..',
                    '...................OSSLESSMMO...',
                    '..................OSSLESSMMO....',
                    '.................OSSLESSMMO.....',
                    '................OSSLESSMMO......',
                    '...............OSSLESSMMO.......',
                    '......OOOO....OSSLESSMMO........',
                    '.....OGGGGO..OSSLESSMMO.........',
                    '......OOGGGOOSSLESSMMO..........',
                    '.......OOGGGGGGGGGGO............',
                    '........OOGGEEEEGGGO............',
                    '.........OOGGGGGGGGO............',
                    '........OMMO.OOGGGGO............',
                    '.......OMDMO...OOOO.............',
                    '......OMDMO.....................',
                    '.....OMDMO......................',
                    '...OOGGGGO......................',
                    '..OGGEEEEGO.....................',
                    '...OOGGGGO......................',
                    '.....OOOO.......................'
                ]
            },
            3: {
                name: { en: 'Sunfire Greatsword', fr: 'Espadon solaire' },
                palette: {
                    O: '#0c0e14',
                    D: '#7f1d1d',
                    M: '#dc2626',
                    L: '#f97316',
                    S: '#fef08a',
                    G: '#f59e0b',
                    E: '#ffffff'
                },
                pattern: [
                    '..........................OOOOOO',
                    '.........................OSSSSSO',
                    '........................OSSLLSSO',
                    '.......................OSSLGGSSO',
                    '......................OSSLGGSLMO',
                    '.....................OSSLGGSLMMO',
                    '....................OSSLGGSLMMO.',
                    '...................OSSLGGSLMMO..',
                    '..................OSSLGGSLMMO...',
                    '.................OSSLGGSLMMO....',
                    '................OSSLGGSLMMO.....',
                    '...............OSSLGGSLMMO......',
                    '.....OOOOO....OSSLGGSLMMO.......',
                    '....OGGGGGO..OSSLGGSLMMO........',
                    '.....OOGGGGOOSSLGGSLMMO.........',
                    '......OOGGGGGGGGGGGGO...........',
                    '.......OOGGEEEEEEGGGO...........',
                    '........OOGGGGGGGGGGO...........',
                    '.......OMMO.OOGGGGGGO...........',
                    '......OMDMO...OOGGGO............',
                    '.....OMDMO......OO..............',
                    '....OMDMO.......................',
                    '..OOGGGGO.......................',
                    '.OGGEEEEGO......................',
                    '..OOGGGGO.......................',
                    '....OOOO........................'
                ]
            }
        }
    },

    staff: {
        baseId: 'staff',
        slotType: SLOT_TYPES.WEAPON,
        gripOffset: { x: 10, y: 18 },
        baseStats: { magicPower: 13, critChance: 5 },
        growthPerLevel: { magicPower: 10, critChance: 2 },
        visualsByLevel: {
            1: {
                name: { en: 'Verdant Druid Staff', fr: 'Bâton de druide' },
                palette: {
                    O: '#0c0e14',
                    D: '#451a03',
                    M: '#78350f',
                    L: '#b45309',
                    S: '#f59e0b',
                    G: '#eab308',
                    E: '#4ade80'
                },
                pattern: [
                    '......................OOOO......',
                    '....................OOMLLMO.....',
                    '...................OMLSSSSMO....',
                    '..................OMLSEEEESMO...',
                    '..................OMSEEEEEEMO...',
                    '..................OMSEEEEMMMO...',
                    '...................OMEEEEEMMO...',
                    '..................OOGGGGGGGGO...',
                    '.................OOGGEEEEEGGO...',
                    '.................OMMGGGGGGMO....',
                    '................OMSLMO.OOOO.....',
                    '...............OMSLMO...........',
                    '..............OMSLMO............',
                    '.............OMSLMO.............',
                    '............OMSLMO..............',
                    '...........OMSLMO...............',
                    '..........OMSLMO................',
                    '.........OMSLMO.................',
                    '........OMSLMO..................',
                    '.......OMSLMO...................',
                    '......OMSLMO....................',
                    '.....OMSLMO.....................',
                    '....OMSLMO......................',
                    '...OOGGGO.......................',
                    '..OGGGGGO.......................',
                    '...OOGGO........................',
                    '.....OO.........................'
                ]
            },
            2: {
                name: { en: 'Sapphire Scepter', fr: 'Sceptre saphir' },
                palette: {
                    O: '#0c0e14',
                    D: '#1e293b',
                    M: '#475569',
                    L: '#94a3b8',
                    S: '#ffffff',
                    G: '#eab308',
                    E: '#38bdf8'
                },
                pattern: [
                    '...................OO....OO.....',
                    '..................OGGO..OGGO....',
                    '..................OGGGOOGGGO....',
                    '..................OGGSSSSGGO....',
                    '.................OGGSEEEESGGO...',
                    '.................OGGEEEEEGGGO...',
                    '..................OGGEEEEGGO....',
                    '.................OOGGGGGGGGO....',
                    '................OOGGSSEESSGGO...',
                    '................OMMGGGGGGGMO....',
                    '...............OMSLMO.OOOOO.....',
                    '..............OMSLMO............',
                    '.............OMSLMO.............',
                    '............OMSLMO..............',
                    '...........OMSLMO...............',
                    '..........OMSLMO................',
                    '.........OMSLMO.................',
                    '........OMSLMO..................',
                    '.......OMSLMO...................',
                    '......OMSLMO....................',
                    '.....OMSLMO.....................',
                    '....OMSLMO......................',
                    '...OOGGGO.......................',
                    '..OGGEEGGO......................',
                    '...OOGGGO.......................',
                    '.....OO.........................'
                ]
            },
            3: {
                name: { en: 'Abyssal Void Staff', fr: 'Bâton du néant' },
                palette: {
                    O: '#0c0e14',
                    D: '#3b0764',
                    M: '#4c1d95',
                    L: '#c084fc',
                    S: '#fef08a',
                    G: '#f59e0b',
                    E: '#a855f7'
                },
                pattern: [
                    '.................OOO......OOO...',
                    '................OGGGO....OGGGO..',
                    '................OGGLGO..OGLGGO..',
                    '................OGG.OSSSSO.GGO..',
                    '................OGGOSEEEESOGGO..',
                    '................OGGOEELLLEOGGO..',
                    '.................OGGOEEEESOGGO..',
                    '.................OOGGGGGGGGGO...',
                    '................OOGGEEEEEEGGGO..',
                    '................OMMGGGGGGGGMO...',
                    '...............OMSLMO.OOOOOO....',
                    '..............OMSLMO............',
                    '.............OMSLMO.............',
                    '............OMSLMO..............',
                    '...........OMSLMO...............',
                    '..........OMSLMO................',
                    '.........OMSLMO.................',
                    '........OMSLMO..................',
                    '.......OMSLMO...................',
                    '......OMSLMO....................',
                    '.....OMSLMO.....................',
                    '....OMSLMO......................',
                    '...OOGGGO.......................',
                    '..OGGEEGGO......................',
                    '...OOGGGO.......................',
                    '.....OO.........................'
                ]
            }
        }
    },

    necklace: {
        baseId: 'necklace',
        slotType: SLOT_TYPES.NECKLACE,
        pickRandomCount: TRINKET_STAT_COUNT,
        statPool: POOLABLE_NON_HP_STATS,
        visualsByLevel: {
            1: {
                name: { en: 'Amber Fang', fr: 'Croc d’ambre' },
                palette: {
                    O: '#0c0e14',
                    D: '#78350f',
                    M: '#b45309',
                    L: '#f59e0b',
                    S: '#fef08a',
                    G: '#d97706',
                    E: '#ffffff'
                },
                pattern: [
                    '....OO........OO....',
                    '...OGGO......OGGO...',
                    '....OGGO....OGGO....',
                    '.....OGGO..OGGO.....',
                    '......OOGGGGOO......',
                    '.......OOMMOO.......',
                    '......OMLSSMMO......',
                    '......OMLSSMMO......',
                    '.......OMLLMO.......',
                    '........OMMO........',
                    '.........OO.........'
                ]
            },
            2: {
                name: { en: 'Frost Medallion', fr: 'Médaillon de givre' },
                palette: {
                    O: '#0c0e14',
                    D: '#1e3a8a',
                    M: '#2563eb',
                    L: '#60a5fa',
                    S: '#dbeafe',
                    G: '#cbd5e1',
                    E: '#ffffff'
                },
                pattern: [
                    '....OO........OO....',
                    '...OGGO......OGGO...',
                    '....OGGO....OGGO....',
                    '.....OGGO..OGGO.....',
                    '......OOGGGGOO......',
                    '.....OOMMMMMMOO.....',
                    '....OMLLSSSSLLMO....',
                    '....OMLSSEESSLMO....',
                    '....OMLLSSSSLLMO....',
                    '.....OOMMMMMMOO.....',
                    '.......OOOOOO.......'
                ]
            },
            3: {
                name: { en: 'Phoenix Heart', fr: 'Cœur de phénix' },
                palette: {
                    O: '#0c0e14',
                    D: '#7f1d1d',
                    M: '#dc2626',
                    L: '#f97316',
                    S: '#fde047',
                    G: '#f59e0b',
                    E: '#ffffff'
                },
                pattern: [
                    '....OO........OO....',
                    '...OGGO......OGGO...',
                    '....OGGO....OGGO....',
                    '.....OGGO..OGGO.....',
                    '....OOGGOOOOGGOO....',
                    '...OMLLMO..OMLLMO...',
                    '..OMLSSMMOOMMSSMMO..',
                    '..OMLSSEEEEEESSMMO..',
                    '...OMLLSSSSSSLLMO...',
                    '....OOMMLLLLMMOO....',
                    '......OOMMMMOO......',
                    '........OOOO........'
                ]
            }
        }
    },

    pet: {
        baseId: 'pet',
        slotType: SLOT_TYPES.PET,
        pickRandomCount: TRINKET_STAT_COUNT,
        statPool: POOLABLE_NON_HP_STATS,
        visualsByLevel: {
            1: {
                name: { en: 'Azure Wisp', fr: 'Feu follet azur' },
                palette: {
                    O: '#0c0e14',
                    D: '#0f766e',
                    M: '#14b8a6',
                    L: '#5eead4',
                    S: '#ccfbf1',
                    G: '#38bdf8',
                    E: '#ffffff'
                },
                pattern: [
                    '........OOOO........',
                    '.......OMLLMO.......',
                    '......OMLSSLMO......',
                    '.....OMLSSSSLM0.....',
                    '....OMLSOOOOSLMO....',
                    '....OMLSOEEOSLMO....',
                    '....OMLLSSSSLLMO....',
                    '.....OMMMMMMMMO.....',
                    '......OODDDDOO......',
                    '.......OOMMOO.......',
                    '........OOOO........'
                ]
            },
            2: {
                name: { en: 'Sylvan Owl', fr: 'Chouette sylvestre' },
                palette: {
                    O: '#0c0e14',
                    D: '#3f2e21',
                    M: '#71533b',
                    L: '#a47e5c',
                    S: '#e6ccb2',
                    G: '#f59e0b',
                    E: '#4ade80'
                },
                pattern: [
                    '....OO........OO....',
                    '...OMLO......OMLO...',
                    '..OMMLLOOOOOOLLMIO..',
                    '..OMLLSSSSSSSSLLMO..',
                    '.OOMLSOEOOOEOOSLMOO.',
                    '.OMMLSOEOOOEOOSLMMO.',
                    '.OMMLLSSGGGGSSLLMMO.',
                    '.OMMLLSSSSSSSSLLMMO.',
                    '..OMMLLLLLLLLLLMMO..',
                    '..OOMMDDDDDDDDMMOO..',
                    '...OOGGO....OOGGO...',
                    '....OO........OO....'
                ]
            },
            3: {
                name: { en: 'Ember Drake', fr: 'Dragonnet de braise' },
                palette: {
                    O: '#0c0e14',
                    D: '#7f1d1d',
                    M: '#dc2626',
                    L: '#f97316',
                    S: '#fde047',
                    G: '#f59e0b',
                    E: '#ffffff'
                },
                pattern: [
                    '...OO..........OO...',
                    '..OSSO........OSSO..',
                    '..OMLO..OOOO..OMLO..',
                    '.OOMMLOOMSSMOOLMMOO.',
                    'OMLLMMLLSSSSLLMMLLMO',
                    'OMMLMMLSOEEOSLMMLMMO',
                    '.OOMMMLLSSSSLLMMMOO.',
                    '...OMMLLGGGGLLMMO...',
                    '...OMMLLGGGGLLMMO...',
                    '....OOMMDDDDMMOO....',
                    '.....OOGGOOGGOO.....',
                    '......OO....OO......'
                ]
            }
        }
    }
};

export function createItemInstance(baseId, level = 1, rarity = 'common', customRolls = null) {
    const safeLevel = Math.max(1, Math.floor(level));
    const safeRarity = RARITIES[rarity] ? rarity : 'common';
    const def = EQUIPMENT_CATALOG[baseId];

    return {
        baseId,
        level: safeLevel,
        rarity: safeRarity,
        rolls: customRolls || (def ? generateItemRolls(def, safeLevel, safeRarity) : {})
    };
}

export function getVisualForItem(baseId, level) {
    const def = EQUIPMENT_CATALOG[baseId];
    if (!def) return null;

    const availableLevels = Object.keys(def.visualsByLevel)
        .map(Number)
        .sort((a, b) => a - b);

    let selectedLevel = availableLevels[0];
    for (const lvl of availableLevels) {
        if (lvl <= level) {
            selectedLevel = lvl;
        } else {
            break;
        }
    }
    return def.visualsByLevel[selectedLevel];
}

export function getWeaponGripOffset(baseId) {
    return EQUIPMENT_CATALOG[baseId]?.gripOffset || { x: 8, y: 22 };
}

export function computeItemSellPrice(itemInstance) {
    if (!itemInstance) return 0;
    const rarity = RARITIES[itemInstance.rarity] || RARITIES.common;
    const baseValue = rarity.sellBaseValue ?? 10;
    const lvlIndex = Math.max(0, Math.floor(itemInstance.level || 1) - 1);
    const levelMultiplier = 1 + lvlIndex * SELL_LEVEL_STEP;
    return Math.max(1, Math.round(baseValue * levelMultiplier));
}

export function computeItemStats(itemInstance) {
    if (!itemInstance) return {};
    const def = EQUIPMENT_CATALOG[itemInstance.baseId];
    if (!def) return {};

    const rarity = RARITIES[itemInstance.rarity] || RARITIES.common;
    const lvlIndex = Math.max(0, (itemInstance.level || 1) - 1);
    const rolls = itemInstance.rolls || {};
    const result = {};

    if (def.pickRandomCount) {
        const selectedSet = new Set(
            Array.isArray(rolls._selectedStats)
                ? rolls._selectedStats
                : Object.keys(rolls).filter((k) => !k.startsWith('_'))
        );

        for (const key of STAT_DISPLAY_ORDER) {
            if (!selectedSet.has(key) || key === 'hp') continue;
            const rollVal = Number.isFinite(rolls[key]) ? rolls[key] : 0;
            const rounded = Math.round(rollVal);
            if (rounded > 0) {
                result[key] = rounded;
            }
        }
        return result;
    }

    for (const key of STAT_DISPLAY_ORDER) {
        if (key === 'hp') continue;
        const base = def.baseStats?.[key] || 0;
        const growth = def.growthPerLevel?.[key] || 0;
        if (base <= 0 && growth <= 0) continue;

        const rollMult = Number.isFinite(rolls[key]) ? rolls[key] : 1.0;
        const raw = (base + growth * lvlIndex) * rarity.multiplier * rollMult;
        const rounded = Math.round(raw);
        if (rounded > 0) {
            result[key] = rounded;
        }
    }

    return result;
}

const canvasCache = new Map();
const iconCache = new Map();

export function getItemCanvas(baseId, level) {
    const cacheKey = `${baseId}_lvl_${level}_32px`;
    if (canvasCache.has(cacheKey)) return canvasCache.get(cacheKey);

    const visual = getVisualForItem(baseId, level);
    if (!visual) return null;

    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const patH = visual.pattern.length;
    const patW = visual.pattern[0]?.length || 0;
    const offsetX = Math.floor((size - patW) / 2);
    const offsetY = Math.floor((size - patH) / 2);

    visual.pattern.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
            const ch = row[x];
            const color = visual.palette[ch];
            if (color) {
                ctx.fillStyle = color;
                ctx.fillRect(x + offsetX, y + offsetY, 1, 1);
            }
        }
    });

    canvasCache.set(cacheKey, canvas);
    return canvas;
}

export function getItemIconDataUrl(baseId, level) {
    const cacheKey = `${baseId}_lvl_${level}_32px`;
    if (iconCache.has(cacheKey)) return iconCache.get(cacheKey);

    const canvas = getItemCanvas(baseId, level);
    if (!canvas) return '';

    const url = canvas.toDataURL();
    iconCache.set(cacheKey, url);
    return url;
}