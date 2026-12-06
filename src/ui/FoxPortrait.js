import { getItemCanvas, getWeaponGripOffset } from '../data/items.js';

export class FoxPortrait {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.width = 88;
        this.canvas.height = 88;
        this.canvas.className = 'fox-portrait-canvas';
        this.ctx = this.canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;

        this.tick = 0;
        this.equipment = {};

        this.render();
        this._interval = setInterval(() => {
            this.tick = (this.tick + 1) % 16;
            this.render();
        }, 240);
    }

    setEquipment(equipment) {
        this.equipment = equipment || {};
        this.render();
    }

    _px(x, y, w, h, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    render() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, 88, 88);

        const bob = this.tick % 4 >= 2 ? 1 : 0;
        const tailSway = this.tick % 8 >= 4 ? -1 : 0;
        const wingFlap = this.tick % 2 === 0 ? 0 : 1;
        const isBlinking = this.tick === 14;

        const C = {
            out: '#0b0d13',
            furDark: '#7c2d12',
            furMid: '#c2410c',
            furLight: '#ea580c',
            furBright: '#fb923c',
            creamShadow: '#cbd5e1',
            cream: '#f8fafc',
            eyeIris: '#10b981',
            tunicDark: '#14532d',
            tunicMid: '#166534',
            tunicLight: '#22c55e',
            leatherDark: '#3b1806',
            leather: '#78350f',
            leatherLight: '#b45309',
            gold: '#f59e0b',
            goldBright: '#fef08a',
            steelLight: '#cbd5e1',
            steelBright: '#ffffff'
        };

        // Ombre portée au sol
        this._px(32, 77, 30, 3, 'rgba(0, 0, 0, 0.45)');
        this._px(35, 76, 24, 5, 'rgba(0, 0, 0, 0.28)');

        // 1. Queue touffue vers la gauche
        this._drawTailLeft(16 + tailSway, 47 + bob, C);

        // 2. Jambes & bottes d'aventurier
        this._drawLegsAndBoots(C);

        // 3. Torse & tunique d'aventurier (sans affichage visuel des armures/colliers)
        this._drawTorso(bob, C);

        // 4. Bras arrière (côté gauche)
        this._px(32, 44 + bob, 6, 14, C.out);
        this._px(33, 45 + bob, 4, 12, C.furLight);
        this._px(33, 53 + bob, 4, 4, C.furDark);

        // 5. Tête du renard orientée vers la droite
        this._drawHead(14 + bob, isBlinking, C);

        // 6. Bras droit & arme équipée (sprite 32x32 identique à l'inventaire)
        this._drawWeaponAndFrontPawRight(bob, C);

        // 7. Familier bien décalé à gauche (aucun chevauchement avec le personnage)
        if (this.equipment.pet) {
            this._drawPetLeft(this.equipment.pet, wingFlap, bob, C);
        }
    }

    _drawTailLeft(tx, ty, C) {
        this._px(tx + 6, ty + 6, 16, 14, C.out);
        this._px(tx + 3, ty + 1, 15, 14, C.out);
        this._px(tx, ty - 3, 12, 10, C.out);

        this._px(tx + 7, ty + 7, 14, 12, C.furDark);
        this._px(tx + 5, ty + 4, 14, 12, C.furMid);
        this._px(tx + 4, ty + 2, 13, 10, C.furLight);
        this._px(tx + 5, ty + 1, 10, 7, C.furBright);

        this._px(tx + 1, ty - 2, 9, 8, C.cream);
        this._px(tx + 1, ty, 7, 6, C.creamShadow);
        this._px(tx + 3, ty - 2, 7, 4, C.cream);
    }

    _drawLegsAndBoots(C) {
        // Jambe arrière
        this._px(37, 61, 8, 17, C.out);
        this._px(38, 61, 6, 7, C.furMid);
        this._px(38, 61, 2, 7, C.furDark);
        this._px(37, 67, 9, 11, C.out);
        this._px(38, 68, 7, 9, C.leather);
        this._px(38, 68, 7, 2, C.leatherLight);
        this._px(38, 75, 7, 2, C.leatherDark);

        // Jambe avant
        this._px(49, 61, 8, 17, C.out);
        this._px(50, 61, 6, 7, C.furMid);
        this._px(54, 61, 2, 7, C.furDark);
        this._px(49, 67, 9, 11, C.out);
        this._px(50, 68, 7, 9, C.leather);
        this._px(50, 68, 7, 2, C.leatherLight);
        this._px(50, 75, 7, 2, C.leatherDark);
    }

    _drawTorso(bob, C) {
        this._px(35, 41 + bob, 24, 21, C.out);
        this._px(36, 42 + bob, 22, 18, C.tunicDark);
        this._px(37, 43 + bob, 20, 16, C.tunicMid);
        this._px(39, 44 + bob, 16, 14, C.tunicLight);

        // Plastron de fourrure blanche naturel
        this._px(41, 41 + bob, 14, 4, C.cream);
        this._px(43, 45 + bob, 10, 3, C.cream);
        this._px(45, 48 + bob, 6, 2, C.creamShadow);

        // Ceinture & boucle dorée
        this._px(36, 56 + bob, 22, 4, C.leatherDark);
        this._px(37, 57 + bob, 20, 2, C.leatherLight);
        this._px(46, 56 + bob, 4, 4, C.gold);
        this._px(47, 57 + bob, 2, 2, C.goldBright);
    }

    _drawHead(hy, isBlinking, C) {
        // Oreilles
        this._px(34, hy, 7, 11, C.out);
        this._px(53, hy, 7, 11, C.out);
        this._px(35, hy + 1, 5, 9, C.furDark);
        this._px(54, hy + 1, 5, 9, C.furDark);
        this._px(36, hy + 3, 3, 7, C.furLight);
        this._px(55, hy + 3, 3, 7, C.furLight);
        this._px(35, hy + 1, 5, 3, '#1e293b');
        this._px(54, hy + 1, 5, 3, '#1e293b');

        // Crâne & joues
        this._px(34, hy + 9, 26, 17, C.out);
        this._px(32, hy + 14, 30, 10, C.out);
        this._px(35, hy + 10, 24, 15, C.furMid);
        this._px(36, hy + 10, 22, 11, C.furLight);
        this._px(38, hy + 11, 18, 6, C.furBright);

        this._px(33, hy + 16, 9, 7, C.cream);
        this._px(52, hy + 16, 9, 7, C.cream);
        this._px(34, hy + 20, 8, 3, C.creamShadow);
        this._px(52, hy + 20, 8, 3, C.creamShadow);

        // Museau & truffe
        this._px(42, hy + 17, 12, 8, C.cream);
        this._px(44, hy + 16, 8, 2, C.cream);
        this._px(47, hy + 18, 4, 2, C.out);
        this._px(48, hy + 18, 1, 1, C.steelLight);

        // Yeux expressifs
        if (isBlinking) {
            this._px(39, hy + 15, 4, 1, C.out);
            this._px(53, hy + 15, 4, 1, C.out);
        } else {
            this._px(39, hy + 13, 4, 4, C.out);
            this._px(53, hy + 13, 4, 4, C.out);
            this._px(40, hy + 14, 2, 3, C.eyeIris);
            this._px(54, hy + 14, 2, 3, C.eyeIris);
            this._px(41, hy + 14, 1, 1, C.steelBright);
            this._px(55, hy + 14, 1, 1, C.steelBright);
        }
    }

    _drawWeaponAndFrontPawRight(bob, C) {
        // Bras droit (arrière-plan de l'arme)
        this._px(57, 44 + bob, 6, 9, C.out);
        this._px(58, 45 + bob, 4, 7, C.furLight);

        // Rendu 1:1 du sprite 32x32 exact de l'arme équipée
        const weapon = this.equipment.weapon;
        if (weapon) {
            const weaponCanvas = getItemCanvas(weapon.baseId, weapon.level);
            if (weaponCanvas) {
                const grip = getWeaponGripOffset(weapon.baseId);
                const pawX = 61;
                const pawY = 52 + bob;
                this.ctx.drawImage(weaponCanvas, pawX - grip.x, pawY - grip.y);
            }
        }

        // Patte refermée par-dessus la poignée
        this._px(59, 50 + bob, 6, 5, C.out);
        this._px(60, 51 + bob, 4, 3, C.furBright);
        this._px(60, 53 + bob, 4, 1, C.furDark);
    }

    _drawPetLeft(pet, wingFlap, bob, C) {
        // Décalé tout à gauche (x = 2..22) pour laisser un large espace avec le renard (x = 32+)
        const px = 2;
        const py = 10 - bob;

        if (pet.level === 1) {
            this._px(px + 6, py - 2 + wingFlap, 4, 4, C.out);
            this._px(px + 7, py - 1 + wingFlap, 2, 3, '#2dd4bf');

            this._px(px + 4, py + 2, 8, 4, C.out);
            this._px(px + 2, py + 5, 12, 9, C.out);
            this._px(px + 4, py + 14, 8, 3, C.out);

            this._px(px + 5, py + 3, 6, 3, '#0d9488');
            this._px(px + 3, py + 6, 10, 7, '#14b8a6');
            this._px(px + 4, py + 6, 8, 6, '#5eead4');
            this._px(px + 6, py + 8, 4, 4, '#ffffff');

            this._px(px + 6, py + 8, 2, 3, C.out);
            this._px(px + 10, py + 8, 2, 3, C.out);
            this._px(px + 7, py + 8, 1, 1, '#ffffff');
            this._px(px + 11, py + 8, 1, 1, '#ffffff');

            this._px(px, py + 4 + wingFlap * 3, 2, 2, '#99f6e4');
            this._px(px + 14, py + 11 - wingFlap * 3, 2, 2, '#38bdf8');
        } else if (pet.level === 2) {
            const wy = wingFlap;
            this._px(px, py + 7 + wy, 4, 7, C.out);
            this._px(px + 15, py + 7 + wy, 4, 7, C.out);
            this._px(px + 1, py + 8 + wy, 2, 5, '#78350f');
            this._px(px + 16, py + 8 + wy, 2, 5, '#78350f');

            this._px(px + 4, py, 3, 3, C.out);
            this._px(px + 12, py, 3, 3, C.out);
            this._px(px + 4, py + 2, 11, 15, C.out);

            this._px(px + 5, py + 3, 9, 13, '#92400e');
            this._px(px + 6, py + 4, 7, 5, '#b45309');
            this._px(px + 6, py + 9, 7, 6, '#fef3c7');
            this._px(px + 7, py + 11, 1, 1, '#92400e');
            this._px(px + 11, py + 11, 1, 1, '#92400e');
            this._px(px + 9, py + 13, 1, 1, '#92400e');

            this._px(px + 6, py + 5, 3, 3, '#fde047');
            this._px(px + 10, py + 5, 3, 3, '#fde047');
            this._px(px + 7, py + 6, 1, 2, C.out);
            this._px(px + 11, py + 6, 1, 2, C.out);
            this._px(px + 9, py + 7, 1, 2, '#f97316');

            this._px(px + 6, py + 17, 2, 2, '#f59e0b');
            this._px(px + 11, py + 17, 2, 2, '#f59e0b');
        } else {
            const wy = wingFlap * 2;
            this._px(px, py + 3 + wy, 5, 7, C.out);
            this._px(px + 15, py + 3 + wy, 5, 7, C.out);
            this._px(px + 1, py + 4 + wy, 3, 5, '#dc2626');
            this._px(px + 16, py + 4 + wy, 3, 5, '#dc2626');

            this._px(px + 5, py - 1, 2, 4, C.goldBright);
            this._px(px + 13, py - 1, 2, 4, C.goldBright);

            this._px(px + 4, py + 2, 12, 15, C.out);
            this._px(px + 5, py + 3, 10, 13, '#dc2626');
            this._px(px + 6, py + 4, 8, 5, '#f97316');
            this._px(px + 7, py + 10, 6, 5, '#fde047');
            this._px(px + 7, py + 12, 6, 1, '#f59e0b');

            this._px(px + 7, py + 5, 2, 3, '#fef08a');
            this._px(px + 12, py + 5, 2, 3, '#fef08a');
            this._px(px + 8, py + 6, 1, 2, C.out);
            this._px(px + 13, py + 6, 1, 2, C.out);

            this._px(px + 1, py + 13, 4, 3, C.out);
            this._px(px + 2, py + 14, 3, 1, '#dc2626');
            this._px(px, py + 12 - wingFlap, 2, 3, '#fbbf24');
        }
    }

    destroy() {
        clearInterval(this._interval);
    }
}