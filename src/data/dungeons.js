import { EQUIPMENT_CATALOG } from './items.js';
import { DUNGEON_1 } from './dungeons/dungeon1.js';
import { DUNGEON_2 } from './dungeons/dungeon2.js';
import { DUNGEON_3 } from './dungeons/dungeon3.js';
import { DUNGEON_4 } from './dungeons/dungeon4.js';
import { DUNGEON_5 } from './dungeons/dungeon5.js';
import { DUNGEON_6 } from './dungeons/dungeon6.js';
import { DUNGEON_7 } from './dungeons/dungeon7.js';
import { DUNGEON_8 } from './dungeons/dungeon8.js';
import { DUNGEON_9 } from './dungeons/dungeon9.js';
import { DUNGEON_10 } from './dungeons/dungeon10.js';

export { drawEnemySprite } from '../graphics/enemySprites.js';

const ALL_BASE_IDS = Object.keys(EQUIPMENT_CATALOG);

export const DUNGEONS = [
    DUNGEON_1,
    DUNGEON_2,
    DUNGEON_3,
    DUNGEON_4,
    DUNGEON_5,
    DUNGEON_6,
    DUNGEON_7,
    DUNGEON_8,
    DUNGEON_9,
    DUNGEON_10
];

export function getDungeonById(id) {
    return DUNGEONS.find((d) => d.id === id) || DUNGEON_1;
}

export function rollDropForEnemy(dungeonId, isBoss = false) {
    const baseId = ALL_BASE_IDS[Math.floor(Math.random() * ALL_BASE_IDS.length)];
    const roll = Math.random() * 100;
    const bossBonus = isBoss ? 22 : 0;
    const tierBonus = dungeonId * 2.5;
    const score = roll + bossBonus + tierBonus;

    let rarity = 'common';
    if (score >= 112) {
        rarity = 'legendary';
    } else if (score >= 88) {
        rarity = 'epic';
    } else if (score >= 56) {
        rarity = 'rare';
    }

    return {
        baseId,
        level: dungeonId,
        rarity
    };
}