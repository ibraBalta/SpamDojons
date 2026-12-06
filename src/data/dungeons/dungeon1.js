export const DUNGEON_1 = {
    id: 1,
    name: { en: 'Slime Forest', fr: 'Forêt des Slimes' },
    mapPos: { x: 10, y: 74 },
    goldReward: 60,
    moteColor: '#fef08a',
    theme: {
        skyTop: '#0d231b',
        skyBot: '#214a38',
        groundTop: '#2f5e36',
        groundBot: '#142918',
        accent: '#4ade80'
    },
    waves: [
        {
            name: { en: 'Sprout Slime', fr: 'Petit Slime Vert' },
            sprite: 'slime_cute_green',
            isBoss: false,
            hp: 204,
            dmg: 12,
            armor: 3,
            magicResist: 2,
            attackSpeed: 1,
            critChance: 0,
            xp: 25
        },
        {
            name: { en: 'Thorn Slime', fr: 'Slime Épineux' },
            sprite: 'slime_spiky_dark',
            isBoss: false,
            hp: 264,
            dmg: 16,
            armor: 5,
            magicResist: 4,
            attackSpeed: 1.2,
            critChance: 5,
            xp: 30
        },
        {
            name: { en: 'Dusk Spike Slime', fr: 'Slime Sombre Épineux' },
            sprite: 'slime_spiky_abyss',
            isBoss: false,
            hp: 324,
            dmg: 20,
            armor: 6,
            magicResist: 6,
            attackSpeed: 1.35,
            critChance: 8,
            xp: 35
        },
        {
            name: { en: 'Giant Violet Slime', fr: 'Slime Géant Violet' },
            sprite: 'slime_boss_purple',
            isBoss: true,
            hp: 645,
            dmg: 28,
            armor: 10,
            magicResist: 10,
            attackSpeed: 1.5,
            critChance: 12,
            xp: 75
        }
    ],

    drawBackground(ctx, width, height, groundY, animClock) {
        // 1. Ciel profond sous la canopée
        const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
        skyGrad.addColorStop(0, '#071711');
        skyGrad.addColorStop(0.45, '#133326');
        skyGrad.addColorStop(1, '#26543d');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, groundY);

        // Halo solaire
        const sunHalo = ctx.createRadialGradient(640, 110, 20, 640, 180, 580);
        sunHalo.addColorStop(0, 'rgba(254, 243, 199, 0.24)');
        sunHalo.addColorStop(0.45, 'rgba(134, 239, 172, 0.09)');
        sunHalo.addColorStop(1, 'rgba(19, 51, 38, 0)');
        ctx.fillStyle = sunHalo;
        ctx.fillRect(0, 0, width, groundY);

        // 2. Plan lointain : troncs dans la brume
        ctx.fillStyle = 'rgba(14, 38, 28, 0.62)';
        const farTrunks = [95, 225, 340, 490, 620, 765, 910, 1045, 1185];
        for (let i = 0; i < farTrunks.length; i++) {
            const tx = farTrunks[i];
            const tw = 22 + (i % 3) * 8;
            ctx.fillRect(tx - tw * 0.5, 40, tw, groundY - 40);
        }

        const mistGrad = ctx.createLinearGradient(0, 230, 0, groundY);
        mistGrad.addColorStop(0, 'rgba(45, 95, 72, 0)');
        mistGrad.addColorStop(0.65, 'rgba(52, 110, 82, 0.28)');
        mistGrad.addColorStop(1, 'rgba(34, 74, 54, 0.55)');
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, 230, width, groundY - 230);

        // 3. Collines moussues & arbres intermédiaires
        ctx.fillStyle = '#122e22';
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(0, 415);
        ctx.bezierCurveTo(220, 355, 430, 425, 650, 390);
        ctx.bezierCurveTo(880, 355, 1080, 415, 1280, 380);
        ctx.lineTo(1280, groundY);
        ctx.closePath();
        ctx.fill();

        const midTrees = [
            { x: 185, w: 46, lean: -12 },
            { x: 445, w: 38, lean: 14 },
            { x: 845, w: 42, lean: -10 },
            { x: 1095, w: 50, lean: 12 }
        ];
        for (const tr of midTrees) {
            const trunkGrad = ctx.createLinearGradient(tr.x - tr.w, 0, tr.x + tr.w, 0);
            trunkGrad.addColorStop(0, '#142119');
            trunkGrad.addColorStop(0.5, '#243629');
            trunkGrad.addColorStop(1, '#101b14');

            ctx.fillStyle = trunkGrad;
            ctx.beginPath();
            ctx.moveTo(tr.x - tr.w * 0.65, groundY);
            ctx.quadraticCurveTo(tr.x - tr.w * 0.4, 280, tr.x - tr.w * 0.35 + tr.lean, 40);
            ctx.lineTo(tr.x + tr.w * 0.35 + tr.lean, 40);
            ctx.quadraticCurveTo(tr.x + tr.w * 0.4, 280, tr.x + tr.w * 0.65, groundY);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#19291f';
            ctx.lineWidth = tr.w * 0.24;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(tr.x + tr.lean * 0.5, 220);
            ctx.quadraticCurveTo(tr.x + 55, 185, tr.x + 105, 155);
            ctx.moveTo(tr.x + tr.lean * 0.6, 175);
            ctx.quadraticCurveTo(tr.x - 55, 145, tr.x - 95, 120);
            ctx.stroke();
        }

        // 4. Rayons de soleil obliques
        ctx.save();
        const beamGrad = ctx.createLinearGradient(0, 0, 0, groundY);
        beamGrad.addColorStop(0, 'rgba(254, 249, 195, 0.14)');
        beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0.01)');
        ctx.fillStyle = beamGrad;

        const beams = [
            [270, 410, 620, 410],
            [560, 710, 930, 700],
            [860, 990, 1180, 980]
        ];
        for (const [x1, x2, x3, x4] of beams) {
            ctx.beginPath();
            ctx.moveTo(x1, 0);
            ctx.lineTo(x2, 0);
            ctx.lineTo(x3, groundY);
            ctx.lineTo(x4, groundY);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();

        // 5. Lianes animées
        ctx.strokeStyle = '#1b4332';
        ctx.lineWidth = 3;
        const vines = [
            { x: 245, len: 165 },
            { x: 262, len: 125 },
            { x: 520, len: 140 },
            { x: 760, len: 150 },
            { x: 1015, len: 175 },
            { x: 1032, len: 130 }
        ];
        for (const v of vines) {
            const sway = Math.sin(animClock * 1.4 + v.x * 0.02) * 6;
            ctx.beginPath();
            ctx.moveTo(v.x, 0);
            ctx.quadraticCurveTo(v.x + sway * 0.5, v.len * 0.5, v.x + sway, v.len);
            ctx.stroke();
        }

        // 6. Grands arbres anciens au premier plan
        const drawAncientTree = (side) => {
            const isLeft = side === 'left';
            const baseX = isLeft ? -18 : width + 18;
            const dir = isLeft ? 1 : -1;

            const barkGrad = ctx.createLinearGradient(baseX, 0, baseX + dir * 135, 0);
            barkGrad.addColorStop(0, '#140d09');
            barkGrad.addColorStop(0.55, '#2b1d14');
            barkGrad.addColorStop(0.85, '#3b281c');
            barkGrad.addColorStop(1, '#1a110c');

            ctx.fillStyle = barkGrad;
            ctx.beginPath();
            ctx.moveTo(baseX, 0);
            ctx.lineTo(baseX + dir * 105, 0);
            ctx.quadraticCurveTo(baseX + dir * 92, 310, baseX + dir * 145, groundY + 12);
            ctx.lineTo(baseX, groundY + 12);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = 'rgba(10, 6, 4, 0.55)';
            ctx.lineWidth = 3;
            for (let r = 1; r <= 4; r++) {
                const rx = baseX + dir * (r * 21);
                ctx.beginPath();
                ctx.moveTo(rx, 20);
                ctx.quadraticCurveTo(rx + dir * 6, 280, rx + dir * (r * 6), groundY);
                ctx.stroke();
            }

            ctx.fillStyle = '#2d6a4f';
            ctx.beginPath();
            ctx.ellipse(baseX + dir * 96, 360, 14, 68, dir * 0.08, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(baseX + dir * 112, 470, 18, 52, dir * 0.2, 0, Math.PI * 2);
            ctx.fill();
        };

        drawAncientTree('left');
        drawAncientTree('right');

        // 7. Canopée supérieure
        const canopyBlobs = [
            { x: 60, y: 20, r: 145, c: '#0d2b1d' },
            { x: 220, y: 10, r: 120, c: '#143d29' },
            { x: 410, y: -5, r: 105, c: '#1b4d34' },
            { x: 870, y: -5, r: 105, c: '#1b4d34' },
            { x: 1060, y: 10, r: 120, c: '#143d29' },
            { x: 1220, y: 20, r: 145, c: '#0d2b1d' },
            { x: 130, y: 38, r: 78, c: '#236342' },
            { x: 310, y: 24, r: 66, c: '#2d7a52' },
            { x: 970, y: 24, r: 66, c: '#2d7a52' },
            { x: 1150, y: 38, r: 78, c: '#236342' }
        ];
        for (const cb of canopyBlobs) {
            ctx.fillStyle = cb.c;
            ctx.beginPath();
            ctx.arc(cb.x, cb.y, cb.r, 0, Math.PI * 2);
            ctx.fill();
        }

        // 8. Rochers moussus, fougères et champignons
        const rocks = [
            { x: 155, y: groundY - 4, rx: 34, ry: 18 },
            { x: 1125, y: groundY - 4, rx: 38, ry: 20 }
        ];
        for (const rk of rocks) {
            const rockGrad = ctx.createLinearGradient(rk.x, rk.y - rk.ry, rk.x, rk.y + 6);
            rockGrad.addColorStop(0, '#64748b');
            rockGrad.addColorStop(1, '#1e293b');
            ctx.fillStyle = rockGrad;
            ctx.beginPath();
            ctx.ellipse(rk.x, rk.y, rk.rx, rk.ry, 0, Math.PI, 0);
            ctx.fill();

            ctx.fillStyle = '#3f7d44';
            ctx.beginPath();
            ctx.ellipse(rk.x - 4, rk.y - rk.ry * 0.65, rk.rx * 0.65, rk.ry * 0.35, -0.1, Math.PI, 0);
            ctx.fill();
        }

        const ferns = [115, 225, 610, 680, 1055, 1165];
        for (const fx of ferns) {
            ctx.strokeStyle = '#2d6a4f';
            ctx.lineWidth = 3.5;
            ctx.lineCap = 'round';
            for (let b = -2; b <= 2; b++) {
                ctx.beginPath();
                ctx.moveTo(fx, groundY + 2);
                ctx.quadraticCurveTo(fx + b * 12, groundY - 22, fx + b * 22, groundY - 12 - Math.abs(b) * 3);
                ctx.stroke();
            }
        }

        const mushrooms = [
            { x: 192, s: 1.0 },
            { x: 208, s: 0.72 },
            { x: 1085, s: 0.95 },
            { x: 1102, s: 0.68 }
        ];
        for (const m of mushrooms) {
            const glow = ctx.createRadialGradient(m.x, groundY - 20 * m.s, 2, m.x, groundY - 20 * m.s, 28 * m.s);
            glow.addColorStop(0, 'rgba(74, 222, 128, 0.35)');
            glow.addColorStop(1, 'rgba(74, 222, 128, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(m.x, groundY - 20 * m.s, 28 * m.s, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#e7e5e4';
            ctx.beginPath();
            ctx.roundRect(m.x - 3.5 * m.s, groundY - 18 * m.s, 7 * m.s, 18 * m.s, 3);
            ctx.fill();

            const capGrad = ctx.createLinearGradient(m.x, groundY - 28 * m.s, m.x, groundY - 14 * m.s);
            capGrad.addColorStop(0, '#86efac');
            capGrad.addColorStop(1, '#15803d');
            ctx.fillStyle = capGrad;
            ctx.beginPath();
            ctx.ellipse(m.x, groundY - 18 * m.s, 14 * m.s, 8 * m.s, 0, Math.PI, 0);
            ctx.fill();
        }
    },

    drawFloor(ctx, width, height, groundY) {
        const floorGrad = ctx.createLinearGradient(0, groundY - 6, 0, height);
        floorGrad.addColorStop(0, '#3a7040');
        floorGrad.addColorStop(0.24, '#295230');
        floorGrad.addColorStop(0.45, '#3b2a1e');
        floorGrad.addColorStop(1, '#1a120c');
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, groundY - 6, width, height - (groundY - 6));

        ctx.fillStyle = '#438249';
        ctx.beginPath();
        ctx.moveTo(0, groundY + 8);
        for (let gx = 0; gx <= width; gx += 40) {
            const wave = Math.sin(gx * 0.03) * 4;
            ctx.lineTo(gx, groundY - 5 + wave);
        }
        ctx.lineTo(width, groundY + 12);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#65a30d';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        for (let bx = 65; bx < width - 65; bx += 55) {
            ctx.beginPath();
            ctx.moveTo(bx, groundY - 2);
            ctx.lineTo(bx - 4, groundY - 12);
            ctx.moveTo(bx + 6, groundY - 2);
            ctx.lineTo(bx + 10, groundY - 11);
            ctx.stroke();
        }

        ctx.fillStyle = 'rgba(20, 14, 9, 0.35)';
        const pebbles = [
            [260, 625, 16, 6],
            [480, 645, 22, 7],
            [770, 630, 18, 6],
            [990, 650, 24, 8],
            [635, 670, 28, 8]
        ];
        for (const [px, py, rx, ry] of pebbles) {
            ctx.beginPath();
            ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
};