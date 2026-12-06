import {
    EQUIPMENT_CATALOG,
    SLOT_TYPES,
    createItemInstance,
    computeItemStats,
    computeItemSellPrice
} from '../data/items.js';

export const INVENTORY_SIZE = 24; // 4 colonnes x 6 lignes
export const TOTAL_DUNGEONS = 10;

export const EQUIPMENT_SLOTS = [
    'helmet',
    'armor',
    'leggings',
    'boots',
    'weapon',
    'necklace1',
    'necklace2',
    'necklace3',
    'pet'
];

export class PlayerState {
    constructor(sdkManager) {
        this.sdk = sdkManager;
        this.listeners = new Set();

        this.level = 1;
        this.xp = 0;
        this.gold = 250;
        this.unlockedDungeon = 1;
        this.completedDungeons = [];

        this.inventory = new Array(INVENTORY_SIZE).fill(null);

        this.equipment = {
            helmet: null,
            armor: null,
            leggings: null,
            boots: null,
            weapon: null,
            necklace1: null,
            necklace2: null,
            necklace3: null,
            pet: null
        };

        this._loadOrInitDefault();
    }

    _isValidItem(item) {
        return (
            item &&
            typeof item === 'object' &&
            typeof item.baseId === 'string' &&
            Boolean(EQUIPMENT_CATALOG[item.baseId])
        );
    }

    _loadOrInitDefault() {
        const saved = this.sdk.loadData('fox_rpg_save_v2', null);
        if (saved && Array.isArray(saved.inventory) && saved.equipment) {
            this.level = saved.level || 1;
            this.xp = saved.xp || 0;
            this.gold = typeof saved.gold === 'number' ? saved.gold : 250;
            this.unlockedDungeon = Math.max(
                1,
                Math.min(TOTAL_DUNGEONS, Number(saved.unlockedDungeon) || 1)
            );
            this.completedDungeons = Array.isArray(saved.completedDungeons)
                ? saved.completedDungeons.filter((id) => Number.isInteger(id) && id >= 1 && id <= TOTAL_DUNGEONS)
                : [];

            this.inventory = saved.inventory
                .slice(0, INVENTORY_SIZE)
                .map((it) => (this._isValidItem(it) ? it : null));
            while (this.inventory.length < INVENTORY_SIZE) this.inventory.push(null);

            for (const slot of EQUIPMENT_SLOTS) {
                const it = saved.equipment[slot];
                this.equipment[slot] = this._isValidItem(it) ? it : null;
            }
            return;
        }

        this.equipment.weapon = createItemInstance('sword', 1, 'common');
        this.equipment.armor = createItemInstance('armor', 1, 'common');

        const starterDrops = [
            createItemInstance('helmet', 1, 'common'),
            createItemInstance('boots', 1, 'common'),
            createItemInstance('necklace', 1, 'rare'),
            createItemInstance('pet', 1, 'common')
        ];

        starterDrops.forEach((item, idx) => {
            if (idx < INVENTORY_SIZE) this.inventory[idx] = item;
        });

        this._save();
    }

    _save() {
        this.sdk.saveData('fox_rpg_save_v2', {
            level: this.level,
            xp: this.xp,
            gold: this.gold,
            unlockedDungeon: this.unlockedDungeon,
            completedDungeons: this.completedDungeons,
            inventory: this.inventory,
            equipment: this.equipment
        });
    }

    subscribe(fn) {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }

    _notify() {
        this._save();
        this.listeners.forEach((fn) => fn(this));
    }

    isDungeonUnlocked(dungeonId) {
        return dungeonId >= 1 && dungeonId <= this.unlockedDungeon;
    }

    isDungeonCompleted(dungeonId) {
        return this.completedDungeons.includes(dungeonId);
    }

    completeDungeon(dungeonId, goldReward) {
        const isFirstClear = !this.completedDungeons.includes(dungeonId);
        if (isFirstClear) {
            this.completedDungeons.push(dungeonId);
        }
        if (dungeonId >= this.unlockedDungeon && dungeonId < TOTAL_DUNGEONS) {
            this.unlockedDungeon = dungeonId + 1;
        }
        this.gold = Math.max(0, this.gold + Math.floor(goldReward));
        this._notify();
        return { isFirstClear, unlockedNext: this.unlockedDungeon };
    }

    addGold(amount) {
        this.gold = Math.max(0, this.gold + Math.floor(amount));
        this._notify();
    }

    spendGold(amount) {
        if (this.gold < amount) return false;
        this.gold -= amount;
        this._notify();
        return true;
    }

    hasInventorySpace() {
        return this.inventory.indexOf(null) !== -1;
    }

    getXpRequired() {
        return this.level * 100;
    }

    addXp(amount) {
        this.xp += Math.floor(amount);
        while (this.xp >= this.getXpRequired()) {
            this.xp -= this.getXpRequired();
            this.level += 1;
        }
        this._notify();
    }

    addDropToInventory(baseId, dungeonLevel = 1, rarity = 'common') {
        if (!EQUIPMENT_CATALOG[baseId]) return null;
        const emptyIndex = this.inventory.indexOf(null);
        if (emptyIndex === -1) return null;

        const instance = createItemInstance(baseId, dungeonLevel, rarity);
        this.inventory[emptyIndex] = instance;
        this._notify();
        return instance;
    }

    sellFromInventory(invIndex) {
        const item = this.inventory[invIndex];
        if (!this._isValidItem(item)) return 0;

        const price = computeItemSellPrice(item);
        this.inventory[invIndex] = null;
        this.gold = Math.max(0, this.gold + price);
        this._notify();
        return price;
    }

    sellAllInventory() {
        let count = 0;
        let totalGold = 0;

        for (let i = 0; i < this.inventory.length; i++) {
            const item = this.inventory[i];
            if (!this._isValidItem(item)) continue;

            totalGold += computeItemSellPrice(item);
            this.inventory[i] = null;
            count += 1;
        }

        if (count === 0) return { count: 0, totalGold: 0 };

        this.gold = Math.max(0, this.gold + totalGold);
        this._notify();
        return { count, totalGold };
    }

    equipFromInventory(invIndex) {
        const item = this.inventory[invIndex];
        if (!this._isValidItem(item)) return false;

        const def = EQUIPMENT_CATALOG[item.baseId];
        const targetSlot = this._resolveTargetSlot(def.slotType);
        if (!targetSlot) return false;

        const previousItem = this.equipment[targetSlot];
        this.equipment[targetSlot] = item;
        this.inventory[invIndex] = previousItem;
        this._notify();
        return true;
    }

    unequipToInventory(equipSlot) {
        const item = this.equipment[equipSlot];
        if (!this._isValidItem(item)) return false;

        const emptyIndex = this.inventory.indexOf(null);
        if (emptyIndex === -1) return false;

        this.inventory[emptyIndex] = item;
        this.equipment[equipSlot] = null;
        this._notify();
        return true;
    }

    _resolveTargetSlot(slotType) {
        if (slotType === SLOT_TYPES.NECKLACE) {
            const necklaceSlots = ['necklace1', 'necklace2', 'necklace3'];
            const free = necklaceSlots.find((s) => this.equipment[s] === null);
            return free || 'necklace1';
        }
        return EQUIPMENT_SLOTS.includes(slotType) ? slotType : null;
    }

    getComputedStats() {
        const lvlBonus = this.level - 1;
        const stats = {
            hp: 110 + lvlBonus * 18,
            armor: 5 + lvlBonus * 2,
            magicResist: 5 + lvlBonus * 2,
            physicalDamage: 14 + lvlBonus * 4,
            magicPower: 10 + lvlBonus * 4,
            attackSpeed: 1,
            critChance: 6
        };

        for (const slot of EQUIPMENT_SLOTS) {
            const item = this.equipment[slot];
            if (!this._isValidItem(item)) continue;

            const itemStats = computeItemStats(item);
            stats.hp += itemStats.hp || 0;
            stats.armor += itemStats.armor || 0;
            stats.magicResist += itemStats.magicResist || 0;
            stats.physicalDamage += itemStats.physicalDamage || 0;
            stats.magicPower += itemStats.magicPower || 0;
            stats.attackSpeed += itemStats.attackSpeed || 0;
            stats.critChance += itemStats.critChance || 0;
        }

        return stats;
    }
}