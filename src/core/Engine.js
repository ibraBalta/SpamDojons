import * as THREE from 'three';
import { getItemCanvas, getWeaponGripOffset } from '../data/items.js';

const INTERNAL_WIDTH = 480;
const INTERNAL_HEIGHT = 270;

export class Engine {
    constructor(container, inputManager, sdkManager) {
        this.container = container;
        this.input = inputManager;
        this.sdk = sdkManager;

        this.lastTime = 0;
        this.elapsed = 0;
        this.isRunning = false;
        this.equipment = {};

        this._initRenderer();
        this._initScene();
        this._initDungeonWorld();
    }

    _initRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            antialias: false,
            powerPreference: 'high-performance'
        });
        this.renderer.setPixelRatio(1);
        this.renderer.setSize(INTERNAL_WIDTH, INTERNAL_HEIGHT, false);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.BasicShadowMap;
        this.container.appendChild(this.renderer.domElement);
    }

    _initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color('#0d1018');
        this.scene.fog = new THREE.Fog('#0d1018', 11, 26);

        this.camera = new THREE.PerspectiveCamera(36, INTERNAL_WIDTH / INTERNAL_HEIGHT, 0.1, 80);
        this.camera.position.set(0, 6.5, 9.5);
        this.camera.lookAt(0, 0.5, 0);

        const hemiLight = new THREE.HemisphereLight('#64748b', '#1e1b18', 1.15);
        this.scene.add(hemiLight);

        const moonLight = new THREE.DirectionalLight('#93c5fd', 1.1);
        moonLight.position.set(-6, 12, 6);
        moonLight.castShadow = true;
        moonLight.shadow.mapSize.set(512, 512);
        this.scene.add(moonLight);

        this.lanternLight = new THREE.PointLight('#f59e0b', 2.4, 9);
        this.lanternLight.position.set(0, 2.2, 0.5);
        this.scene.add(this.lanternLight);
    }

    _createPixelTexture(drawFn, size = 32) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        drawFn(ctx, size);

        const texture = new THREE.CanvasTexture(canvas);
        texture.magFilter = THREE.NearestFilter;
        texture.minFilter = THREE.NearestFilter;
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
    }

    _initDungeonWorld() {
        const floorTex = this._createPixelTexture((ctx) => {
            ctx.fillStyle = '#141821';
            ctx.fillRect(0, 0, 32, 32);

            const stones = [
                { x: 1, y: 1, w: 14, h: 14, c: '#232a38', hi: '#2f384a' },
                { x: 17, y: 1, w: 14, h: 14, c: '#1e2430', hi: '#2a3242' },
                { x: 1, y: 17, w: 14, h: 14, c: '#1f2533', hi: '#2c3547' },
                { x: 17, y: 17, w: 14, h: 14, c: '#252d3d', hi: '#323c52' }
            ];

            stones.forEach((s) => {
                ctx.fillStyle = s.c;
                ctx.fillRect(s.x, s.y, s.w, s.h);
                ctx.fillStyle = s.hi;
                ctx.fillRect(s.x, s.y, s.w, 1);
                ctx.fillRect(s.x, s.y, 1, s.h);
            });

            ctx.fillStyle = '#1e3a2f';
            ctx.fillRect(14, 14, 3, 2);
            ctx.fillRect(0, 16, 2, 2);
            ctx.fillStyle = '#11141c';
            ctx.fillRect(6, 7, 2, 1);
            ctx.fillRect(22, 24, 2, 1);
        }, 32);

        floorTex.wrapS = THREE.RepeatWrapping;
        floorTex.wrapT = THREE.RepeatWrapping;
        floorTex.repeat.set(16, 16);

        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(32, 32),
            new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.92 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        const pillarTex = this._createPixelTexture((ctx) => {
            ctx.fillStyle = '#262e3d';
            ctx.fillRect(0, 0, 16, 16);
            ctx.fillStyle = '#333d52';
            ctx.fillRect(1, 0, 3, 16);
            ctx.fillRect(7, 0, 2, 16);
            ctx.fillRect(12, 0, 3, 16);
            ctx.fillStyle = '#161b24';
            ctx.fillRect(0, 7, 16, 1);
            ctx.fillRect(0, 15, 16, 1);
        }, 16);

        const pillarMat = new THREE.MeshStandardMaterial({ map: pillarTex, roughness: 0.85 });
        const trimMat = new THREE.MeshStandardMaterial({ color: '#3b465c', roughness: 0.8 });

        const pillarCoords = [
            [-3.5, -3.5],
            [3.5, -3.5],
            [-3.5, 3.0],
            [3.5, 3.0]
        ];

        pillarCoords.forEach(([x, z]) => {
            const group = new THREE.Group();
            const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 0.9), pillarMat);
            shaft.position.y = 1.1;
            shaft.castShadow = true;
            shaft.receiveShadow = true;

            const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 1.15), trimMat);
            base.position.y = 0.14;
            base.receiveShadow = true;

            const cap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.25, 1.15), trimMat);
            cap.position.y = 2.2;
            cap.castShadow = true;

            group.add(shaft, base, cap);
            group.position.set(x, 0, z);
            this.scene.add(group);
        });

        // Canvas 56x56 pour le renard + son arme équipée exacte (32x32)
        this.foxCanvas = document.createElement('canvas');
        this.foxCanvas.width = 56;
        this.foxCanvas.height = 56;
        this.foxCtx = this.foxCanvas.getContext('2d');
        this.foxCtx.imageSmoothingEnabled = false;

        this.foxTexture = new THREE.CanvasTexture(this.foxCanvas);
        this.foxTexture.magFilter = THREE.NearestFilter;
        this.foxTexture.minFilter = THREE.NearestFilter;
        this.foxTexture.colorSpace = THREE.SRGBColorSpace;

        this._redrawFoxSprite();

        const playerMat = new THREE.MeshStandardMaterial({
            map: this.foxTexture,
            transparent: true,
            alphaTest: 0.5
        });

        this.player = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), playerMat);
        this.player.position.set(0, 1.05, 0);
        this.player.castShadow = true;
        this.scene.add(this.player);
    }

    setEquipment(equipment) {
        this.equipment = equipment || {};
        this._redrawFoxSprite();
    }

    _redrawFoxSprite() {
        const ctx = this.foxCtx;
        if (!ctx) return;

        ctx.clearRect(0, 0, 56, 56);
        const px = (x, y, w, h, c) => {
            ctx.fillStyle = c;
            ctx.fillRect(x, y, w, h);
        };

        // Queue à gauche
        px(10, 35, 8, 7, '#0c0e14');
        px(11, 36, 6, 5, '#ea580c');
        px(10, 35, 4, 4, '#f8fafc');

        // Oreilles & tête
        px(17, 19, 4, 5, '#0c0e14');
        px(26, 19, 4, 5, '#0c0e14');
        px(18, 20, 2, 3, '#ea580c');
        px(27, 20, 2, 3, '#ea580c');
        px(16, 23, 15, 10, '#0c0e14');
        px(17, 24, 13, 8, '#ea580c');
        px(16, 28, 4, 4, '#f8fafc');
        px(27, 28, 4, 4, '#f8fafc');
        px(22, 29, 5, 3, '#f8fafc');
        px(21, 26, 2, 2, '#0c0e14');
        px(27, 26, 2, 2, '#0c0e14');

        // Tunique d'aventurier & plastron blanc
        px(17, 33, 13, 11, '#0c0e14');
        px(18, 34, 11, 9, '#14532d');
        px(20, 34, 7, 7, '#22c55e');
        px(21, 34, 5, 3, '#f8fafc');
        px(18, 40, 11, 2, '#78350f');
        px(23, 40, 2, 2, '#f59e0b');

        // Bottes
        px(18, 44, 4, 5, '#451a03');
        px(25, 44, 4, 5, '#451a03');

        // Arme équipée exacte (32x32) dans la patte droite
        const weapon = this.equipment.weapon;
        if (weapon) {
            const weaponCanvas = getItemCanvas(weapon.baseId, weapon.level);
            if (weaponCanvas) {
                const grip = getWeaponGripOffset(weapon.baseId);
                const pawX = 31;
                const pawY = 38;
                ctx.drawImage(weaponCanvas, pawX - grip.x, pawY - grip.y);
            }
        }

        // Patte avant droite par-dessus la poignée
        px(30, 37, 3, 3, '#fb923c');

        if (this.foxTexture) {
            this.foxTexture.needsUpdate = true;
        }
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this._loop(t));
    }

    _loop(now) {
        if (!this.isRunning) return;

        const dt = Math.min((now - this.lastTime) / 1000, 0.05);
        this.lastTime = now;
        this.elapsed += dt;

        this._update(dt);
        this.renderer.render(this.scene, this.camera);

        requestAnimationFrame((t) => this._loop(t));
    }

    _update(dt) {
        const move = this.input.getMovementVector();
        const speed = 5.5;

        this.player.position.x += move.x * speed * dt;
        this.player.position.z += move.z * speed * dt;

        if (move.x < -0.05) this.player.scale.x = -1;
        if (move.x > 0.05) this.player.scale.x = 1;

        this.lanternLight.position.set(this.player.position.x, 2.2, this.player.position.z + 0.4);
        this.lanternLight.intensity = 2.3 + Math.sin(this.elapsed * 9) * 0.2;

        this.camera.position.x += (this.player.position.x - this.camera.position.x) * 6 * dt;
        this.camera.position.z += (this.player.position.z + 9.5 - this.camera.position.z) * 6 * dt;
        this.camera.lookAt(this.player.position.x, 0.55, this.player.position.z);
    }
}