export class CrazyGamesManager {
    constructor() {
        this.isEnabled = false;
        this.environment = 'disabled';
        this.deviceType = 'desktop';
        this.locale = 'en';
        this.isGameplayActive = false;
        this.settingsListeners = new Set();
    }

    async init() {
        if (!window.CrazyGames || !window.CrazyGames.SDK) {
            return false;
        }

        try {
            await window.CrazyGames.SDK.init();
            this.environment = window.CrazyGames.SDK.environment;
            this.isEnabled = this.environment !== 'disabled';

            if (this.isEnabled) {
                const sys = window.CrazyGames.SDK.user.systemInfo;
                this.deviceType = sys?.device?.type || 'desktop';
                this.locale = sys?.locale ? sys.locale.split('-')[0] : 'en';

                if (typeof window.CrazyGames.SDK.game.addSettingsChangeListener === 'function') {
                    window.CrazyGames.SDK.game.addSettingsChangeListener((newSettings) => {
                        this.settingsListeners.forEach((cb) => cb(newSettings));
                    });
                }
            }
        } catch (err) {
            console.warn('CrazyGames SDK init fallback:', err);
            this.isEnabled = false;
        }

        return this.isEnabled;
    }

    onSettingsChange(callback) {
        this.settingsListeners.add(callback);
        return () => this.settingsListeners.delete(callback);
    }

    gameplayStart() {
        if (!this.isEnabled || this.isGameplayActive) return;
        window.CrazyGames.SDK.game.gameplayStart();
        this.isGameplayActive = true;
    }

    gameplayStop() {
        if (!this.isEnabled || !this.isGameplayActive) return;
        window.CrazyGames.SDK.game.gameplayStop();
        this.isGameplayActive = false;
    }

    happytime() {
        if (!this.isEnabled) return;
        if (typeof window.CrazyGames.SDK.game.happytime === 'function') {
            window.CrazyGames.SDK.game.happytime();
        }
    }

    reportGameCompletedPercentage(percentage) {
        if (!this.isEnabled) return;
        if (typeof window.CrazyGames.SDK.game.reportGameCompletedPercentage === 'function') {
            const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
            window.CrazyGames.SDK.game.reportGameCompletedPercentage(clamped);
        }
    }

    setGameContext(context) {
        if (!this.isEnabled) return;
        if (typeof window.CrazyGames.SDK.game.setGameContext === 'function') {
            window.CrazyGames.SDK.game.setGameContext(context);
        }
    }

    clearGameContext() {
        if (!this.isEnabled) return;
        if (typeof window.CrazyGames.SDK.game.clearGameContext === 'function') {
            window.CrazyGames.SDK.game.clearGameContext();
        }
    }

    isPlatformAudioMuted() {
        if (!this.isEnabled) return false;
        return Boolean(window.CrazyGames.SDK.game.settings?.muteAudio);
    }

    saveData(key, value) {
        const serialized = JSON.stringify(value);
        if (this.isEnabled) {
            window.CrazyGames.SDK.data.setItem(key, serialized);
        } else {
            localStorage.setItem(key, serialized);
        }
    }

    loadData(key, fallback = null) {
        const raw = this.isEnabled
            ? window.CrazyGames.SDK.data.getItem(key)
            : localStorage.getItem(key);

        if (!raw) return fallback;
        try {
            return JSON.parse(raw);
        } catch {
            return fallback;
        }
    }
}