export class AudioManager {
    constructor(sdkManager) {
        this.sdk = sdkManager;
        this.ctx = null;
        this.userMuted = Boolean(this.sdk.loadData('fox_rpg_muted', false));
        this.listeners = new Set();

        this.sdk.onSettingsChange(() => {
            this._notify();
        });
    }

    isPlatformForcedMute() {
        return this.sdk.isPlatformAudioMuted();
    }

    isMuted() {
        return this.isPlatformForcedMute() || this.userMuted;
    }

    toggleMute() {
        if (this.isPlatformForcedMute()) {
            this._notify();
            return this.isMuted();
        }
        this.userMuted = !this.userMuted;
        this.sdk.saveData('fox_rpg_muted', this.userMuted);
        if (!this.userMuted) {
            this.playClick();
        }
        this._notify();
        return this.isMuted();
    }

    subscribe(fn) {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }

    _notify() {
        const muted = this.isMuted();
        this.listeners.forEach((fn) => fn(muted, this.isPlatformForcedMute()));
    }

    _ensureContext() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    }

    _beep(freq, duration, type = 'square', volume = 0.08, delay = 0) {
        if (this.isMuted()) return;
        this._ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + duration);
    }

    playClick() {
        this._beep(520, 0.055, 'square', 0.06);
    }

    playEquip() {
        this._beep(420, 0.06, 'triangle', 0.09, 0);
        this._beep(640, 0.08, 'triangle', 0.09, 0.05);
    }

    playCoin() {
        this._beep(987, 0.07, 'square', 0.07, 0);
        this._beep(1318, 0.14, 'square', 0.07, 0.06);
    }

    playError() {
        this._beep(180, 0.12, 'sawtooth', 0.07);
    }

    playHit(isCrit = false) {
        if (isCrit) {
            this._beep(320, 0.05, 'sawtooth', 0.08, 0);
            this._beep(680, 0.09, 'square', 0.08, 0.03);
        } else {
            this._beep(220, 0.06, 'triangle', 0.07, 0);
        }
    }

    playEnemyDeath() {
        this._beep(340, 0.06, 'square', 0.06, 0);
        this._beep(540, 0.08, 'triangle', 0.07, 0.05);
    }

    playVictory() {
        this._beep(523, 0.09, 'square', 0.08, 0);
        this._beep(659, 0.09, 'square', 0.08, 0.09);
        this._beep(784, 0.09, 'square', 0.08, 0.18);
        this._beep(1046, 0.22, 'square', 0.09, 0.27);
    }

    playDefeat() {
        this._beep(260, 0.14, 'sawtooth', 0.08, 0);
        this._beep(196, 0.16, 'sawtooth', 0.08, 0.14);
        this._beep(146, 0.28, 'sawtooth', 0.08, 0.28);
    }
}