export class InputManager {
    constructor() {
        this.keys = new Set();

        this._onKeyDown = (e) => {
            // Interdiction de bloquer Escape ou Ctrl/Cmd+W
            if (e.key === 'Escape' || e.ctrlKey || e.metaKey) return;
            this.keys.add(e.code);
            this.keys.add(e.key.toLowerCase());
        };

        this._onKeyUp = (e) => {
            this.keys.delete(e.code);
            this.keys.delete(e.key.toLowerCase());
        };

        this._onBlur = () => {
            this.keys.clear();
        };

        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);
        window.addEventListener('blur', this._onBlur);
    }

    getMovementVector() {
        let x = 0;
        let z = 0;

        // Support simultané WASD (QWERTY), ZQSD (AZERTY) et Flèches
        const up = this.keys.has('KeyW') || this.keys.has('z') || this.keys.has('w') || this.keys.has('ArrowUp');
        const down = this.keys.has('KeyS') || this.keys.has('s') || this.keys.has('ArrowDown');
        const left = this.keys.has('KeyA') || this.keys.has('q') || this.keys.has('a') || this.keys.has('ArrowLeft');
        const right = this.keys.has('KeyD') || this.keys.has('d') || this.keys.has('ArrowRight');

        if (up) z -= 1;
        if (down) z += 1;
        if (left) x -= 1;
        if (right) x += 1;

        if (x !== 0 && z !== 0) {
            const inv = 1 / Math.SQRT2;
            x *= inv;
            z *= inv;
        }

        return { x, z };
    }

    destroy() {
        window.removeEventListener('keydown', this._onKeyDown);
        window.removeEventListener('keyup', this._onKeyUp);
        window.removeEventListener('blur', this._onBlur);
    }
}