function drawSlimeSpike(ctx, baseX, baseY, angle, length, width, fillMain, fillEdge, strokeColor) {
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, 0, 0, -length);
    grad.addColorStop(0, fillMain);
    grad.addColorStop(1, fillEdge);

    ctx.beginPath();
    ctx.moveTo(-width * 0.5, 4);
    ctx.quadraticCurveTo(-width * 0.22, -length * 0.55, 0, -length);
    ctx.quadraticCurveTo(width * 0.22, -length * 0.55, width * 0.5, 4);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-width * 0.14, -2);
    ctx.lineTo(0, -length * 0.88);
    ctx.lineTo(width * 0.08, -4);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fill();

    ctx.restore();
}

function drawSlimeHD(ctx, cx, groundY, baseScale, animTime, isHurt, variant) {
    const configs = {
        slime_cute_green: {
            scale: 0.72,
            top: '#a7f3d0',
            mid: '#34d399',
            bot: '#059669',
            rim: '#064e3b',
            bubble: '#d1fae5',
            mood: 'cute',
            spikes: false
        },
        slime_spiky_dark: {
            scale: 0.98,
            top: '#22723c',
            mid: '#14532d',
            bot: '#052e16',
            rim: '#02170b',
            bubble: '#86efac',
            spikeMain: '#14532d',
            spikeEdge: '#86efac',
            mood: 'mean',
            spikes: true
        },
        slime_spiky_abyss: {
            scale: 1.06,
            top: '#1f6e68',
            mid: '#11423e',
            bot: '#041f1d',
            rim: '#021210',
            bubble: '#99f6e4',
            spikeMain: '#0f3d39',
            spikeEdge: '#5eead4',
            mood: 'mean',
            spikes: true
        },
        slime_boss_purple: {
            scale: 1.65,
            top: '#a855f7',
            mid: '#581c87',
            bot: '#24073d',
            rim: '#120221',
            bubble: '#f0abfc',
            spikeMain: '#3b0764',
            spikeEdge: '#e879f9',
            mood: 'boss',
            spikes: true
        }
    };

    const cfg = configs[variant] || configs.slime_cute_green;
    const scale = cfg.scale * baseScale;

    const bounceSpeed = cfg.mood === 'cute' ? 5.2 : 3.8;
    const bounce = Math.sin(animTime * bounceSpeed);
    const stretchX = 1 - bounce * 0.055;
    const stretchY = 1 + bounce * 0.065;

    const w = 138 * scale * stretchX;
    const h = 108 * scale * stretchY;

    ctx.save();
    ctx.translate(cx, groundY);

    if (isHurt) {
        ctx.filter = 'brightness(2.3)';
    }

    if (cfg.spikes) {
        const spikeCount = cfg.mood === 'boss' ? 7 : 5;
        const spread = cfg.mood === 'boss' ? 1.18 : 1.05;
        for (let i = 0; i < spikeCount; i++) {
            const t = spikeCount === 1 ? 0 : (i / (spikeCount - 1)) * 2 - 1;
            const angle = t * spread;
            const anchorX = Math.sin(angle) * (w * 0.44);
            const anchorY = -h * 0.46 - Math.cos(angle) * (h * 0.48);
            const centerFactor = 1 - Math.abs(t) * 0.28;
            const spLen = (cfg.mood === 'boss' ? 40 : 28) * scale * centerFactor;
            const spWid = (cfg.mood === 'boss' ? 18 : 13) * scale * centerFactor;

            drawSlimeSpike(
                ctx,
                anchorX,
                anchorY,
                angle * 0.92,
                spLen,
                spWid,
                cfg.spikeMain,
                cfg.spikeEdge,
                cfg.rim
            );
        }
    }

    const bodyGrad = ctx.createLinearGradient(0, -h, 0, 4);
    bodyGrad.addColorStop(0, cfg.top);
    bodyGrad.addColorStop(0.55, cfg.mid);
    bodyGrad.addColorStop(1, cfg.bot);

    ctx.beginPath();
    ctx.moveTo(-w * 0.5, -2);
    ctx.bezierCurveTo(-w * 0.56, -h * 0.56, -w * 0.35, -h, 0, -h);
    ctx.bezierCurveTo(w * 0.35, -h, w * 0.56, -h * 0.56, w * 0.5, -2);
    ctx.quadraticCurveTo(0, 4, -w * 0.5, -2);
    ctx.closePath();

    ctx.fillStyle = bodyGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    const baseShade = ctx.createLinearGradient(0, -h * 0.3, 0, 4);
    baseShade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    baseShade.addColorStop(1, 'rgba(0, 0, 0, 0.38)');
    ctx.fillStyle = baseShade;
    ctx.fillRect(-w * 0.6, -h, w * 1.2, h + 16);
    ctx.restore();

    ctx.lineWidth = Math.max(3, 3.8 * scale);
    ctx.strokeStyle = cfg.rim;
    ctx.stroke();

    const bob1 = Math.sin(animTime * 3.1) * 4 * scale;
    const bob2 = Math.cos(animTime * 2.7) * 4 * scale;
    const bubbles = [
        { x: -w * 0.26, y: -h * 0.3 + bob1, r: 4.5 * scale },
        { x: w * 0.28, y: -h * 0.38 + bob2, r: 3.8 * scale },
        { x: w * 0.18, y: -h * 0.18 + bob1 * 0.6, r: 3.0 * scale }
    ];
    ctx.fillStyle = cfg.bubble;
    ctx.globalAlpha = 0.5;
    for (const b of bubbles) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(-w * 0.22, -h * 0.68);
    ctx.rotate(-0.46);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(17 * scale, 2.5 * scale, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const eyeY = -h * 0.42;
    const eyeOffsetX = w * 0.18;

    if (cfg.mood === 'cute') {
        const eyeR = 10.5 * scale;
        ctx.fillStyle = '#062c22';
        ctx.beginPath();
        ctx.arc(-eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
        ctx.fill();

        const eyeHighlights = [
            { x: -eyeOffsetX - 3.2 * scale, y: eyeY - 3.5 * scale, r: 4 * scale },
            { x: eyeOffsetX - 3.2 * scale, y: eyeY - 3.5 * scale, r: 4 * scale },
            { x: -eyeOffsetX + 3.2 * scale, y: eyeY + 3 * scale, r: 1.8 * scale },
            { x: eyeOffsetX + 3.2 * scale, y: eyeY + 3 * scale, r: 1.8 * scale }
        ];
        ctx.fillStyle = '#ffffff';
        for (const hl of eyeHighlights) {
            ctx.beginPath();
            ctx.arc(hl.x, hl.y, hl.r, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
        ctx.beginPath();
        ctx.ellipse(-eyeOffsetX - 9 * scale, eyeY + 11 * scale, 7.5 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(eyeOffsetX + 9 * scale, eyeY + 11 * scale, 7.5 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#062c22';
        ctx.lineWidth = 3 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-4.5 * scale, eyeY + 11 * scale, 4.5 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(4.5 * scale, eyeY + 11 * scale, 4.5 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
    } else if (cfg.mood === 'mean') {
        const eyeR = 8.5 * scale;
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.ellipse(-eyeOffsetX, eyeY, eyeR * 1.1, eyeR * 0.9, 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(eyeOffsetX, eyeY, eyeR * 1.1, eyeR * 0.9, -0.18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(-eyeOffsetX, eyeY, eyeR * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eyeOffsetX, eyeY, eyeR * 0.62, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.ellipse(-eyeOffsetX, eyeY, 1.8 * scale, eyeR * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(eyeOffsetX, eyeY, 1.8 * scale, eyeR * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = cfg.rim;
        ctx.lineWidth = 4.2 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-eyeOffsetX - 11 * scale, eyeY - 12 * scale);
        ctx.lineTo(-eyeOffsetX + 9 * scale, eyeY - 5 * scale);
        ctx.moveTo(eyeOffsetX + 11 * scale, eyeY - 12 * scale);
        ctx.lineTo(eyeOffsetX - 9 * scale, eyeY - 5 * scale);
        ctx.stroke();

        ctx.strokeStyle = cfg.rim;
        ctx.lineWidth = 3 * scale;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-14 * scale, eyeY + 16 * scale);
        ctx.lineTo(-7 * scale, eyeY + 12 * scale);
        ctx.lineTo(0, eyeY + 16 * scale);
        ctx.lineTo(7 * scale, eyeY + 12 * scale);
        ctx.lineTo(14 * scale, eyeY + 16 * scale);
        ctx.stroke();
    } else {
        const eyeR = 9.5 * scale;
        ctx.fillStyle = '#090212';
        ctx.beginPath();
        ctx.ellipse(-eyeOffsetX, eyeY, eyeR * 1.2, eyeR * 0.85, 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(eyeOffsetX, eyeY, eyeR * 1.2, eyeR * 0.85, -0.24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(-eyeOffsetX, eyeY, eyeR * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eyeOffsetX, eyeY, eyeR * 0.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-eyeOffsetX, eyeY, eyeR * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eyeOffsetX, eyeY, eyeR * 0.28, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = cfg.rim;
        ctx.lineWidth = 5 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-eyeOffsetX - 13 * scale, eyeY - 14 * scale);
        ctx.lineTo(-eyeOffsetX + 11 * scale, eyeY - 4 * scale);
        ctx.moveTo(eyeOffsetX + 13 * scale, eyeY - 14 * scale);
        ctx.lineTo(eyeOffsetX - 11 * scale, eyeY - 4 * scale);
        ctx.stroke();

        ctx.fillStyle = '#140324';
        ctx.beginPath();
        ctx.moveTo(-22 * scale, eyeY + 19 * scale);
        ctx.quadraticCurveTo(0, eyeY + 9 * scale, 22 * scale, eyeY + 19 * scale);
        ctx.quadraticCurveTo(0, eyeY + 28 * scale, -22 * scale, eyeY + 19 * scale);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#f3e8ff';
        ctx.beginPath();
        ctx.moveTo(-13 * scale, eyeY + 15 * scale);
        ctx.lineTo(-9 * scale, eyeY + 22 * scale);
        ctx.lineTo(-5 * scale, eyeY + 14 * scale);
        ctx.moveTo(5 * scale, eyeY + 14 * scale);
        ctx.lineTo(9 * scale, eyeY + 22 * scale);
        ctx.lineTo(13 * scale, eyeY + 15 * scale);
        ctx.fill();
    }

    ctx.restore();
}

export function drawEnemySprite(ctx, spriteType, isBoss, animTime, isHurt, cx, groundY) {
    if (
        spriteType === 'slime_cute_green' ||
        spriteType === 'slime_spiky_dark' ||
        spriteType === 'slime_spiky_abyss' ||
        spriteType === 'slime_boss_purple'
    ) {
        drawSlimeHD(ctx, cx, groundY, 1.0, animTime, isHurt, spriteType);
        return;
    }

    const scale = isBoss ? 1.55 : 1.0;
    const themes = {
        goblin: { body: '#65a30d', head: '#84cc16', trim: '#78350f', eye: '#ef4444' },
        wolf: { body: '#475569', head: '#64748b', trim: '#94a3b8', eye: '#facc15' },
        spider: { body: '#312e81', head: '#4338ca', trim: '#1e1b4b', eye: '#ef4444' },
        skeleton: { body: '#cbd5e1', head: '#f1f5f9', trim: '#64748b', eye: '#38bdf8' },
        cultist: { body: '#581c87', head: '#6b21a8', trim: '#a855f7', eye: '#e879f9' },
        yeti: { body: '#bae6fd', head: '#e0f2fe', trim: '#0284c7', eye: '#fef08a' },
        demon: { body: '#b91c1c', head: '#dc2626', trim: '#f59e0b', eye: '#fef08a' },
        dragon: { body: '#991b1b', head: '#dc2626', trim: '#f59e0b', eye: '#fde047' },
        golem: { body: '#57534e', head: '#78716c', trim: '#44403c', eye: '#38bdf8' }
    };

    const pal = themes[spriteType] || themes.golem;
    const bob = Math.sin(animTime * 4.2) * 5 * scale;
    const w = 112 * scale;
    const h = 136 * scale;

    ctx.save();
    ctx.translate(cx, groundY);

    if (isHurt) {
        ctx.filter = 'brightness(2.3)';
    }

    ctx.lineWidth = Math.max(3.5, 4 * scale);
    ctx.strokeStyle = '#090d16';
    ctx.lineJoin = 'round';

    if (spriteType === 'dragon') {
        ctx.fillStyle = pal.trim;
        ctx.beginPath();
        ctx.moveTo(10 * scale, -h * 0.65 + bob);
        ctx.lineTo(w * 0.68, -h * 0.92 + bob);
        ctx.lineTo(w * 0.52, -h * 0.42 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    } else if (spriteType === 'demon') {
        ctx.fillStyle = pal.trim;
        ctx.beginPath();
        ctx.moveTo(-24 * scale, -h * 0.85 + bob);
        ctx.lineTo(-38 * scale, -h * 1.08 + bob);
        ctx.lineTo(-10 * scale, -h * 0.92 + bob);
        ctx.moveTo(24 * scale, -h * 0.85 + bob);
        ctx.lineTo(38 * scale, -h * 1.08 + bob);
        ctx.lineTo(10 * scale, -h * 0.92 + bob);
        ctx.fill();
        ctx.stroke();
    }

    const bodyGrad = ctx.createLinearGradient(0, -h * 0.64 + bob, 0, bob);
    bodyGrad.addColorStop(0, pal.body);
    bodyGrad.addColorStop(1, pal.trim);

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(-w * 0.38, -h * 0.64 + bob, w * 0.76, h * 0.6, 22 * scale);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.head;
    ctx.beginPath();
    ctx.roundRect(-w * 0.32, -h * 0.96 + bob, w * 0.64, h * 0.42, 20 * scale);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.eye;
    ctx.beginPath();
    ctx.arc(-16 * scale, -h * 0.75 + bob, 6.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(16 * scale, -h * 0.75 + bob, 6.5 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}