import { CrazyGamesManager } from './core/CrazyGamesManager.js';
import { AudioManager } from './core/AudioManager.js';
import { PlayerState } from './systems/PlayerState.js';
import { CharacterMenu } from './ui/CharacterMenu.js';
import { DungeonMap } from './ui/DungeonMap.js';
import { DungeonBattle } from './ui/DungeonBattle.js';
import { DevTools } from './ui/DevTools.js';

async function bootstrap() {
    const sdk = new CrazyGamesManager();
    await sdk.init();

    const container = document.getElementById('game-container');
    const audio = new AudioManager(sdk);
    const playerState = new PlayerState(sdk);

    let menu = null;
    let dungeonMap = null;
    let dungeonBattle = null;

    dungeonBattle = new DungeonBattle(container, playerState, audio, sdk, {
        onExitToMap: () => {
            dungeonMap.show();
            sdk.gameplayStart();
        }
    });

    dungeonMap = new DungeonMap(container, playerState, audio, sdk.locale, {
        onSelectDungeon: (dungeon) => {
            dungeonMap.hide();
            dungeonBattle.start(dungeon);
        },
        onOpenHero: () => {
            dungeonMap.hide();
            menu.show();
            sdk.gameplayStop();
        }
    });

    menu = new CharacterMenu(container, playerState, audio, sdk.locale, () => {
        menu.hide();
        dungeonMap.show();
        sdk.gameplayStart();
    });

    // Outils développeur (à supprimer avant publication)
    new DevTools({ playerState, sdk });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' || e.ctrlKey || e.metaKey) return;
        if (dungeonBattle.isActive) return;

        if (e.code === 'KeyI' || e.code === 'KeyC') {
            if (menu.isVisible) {
                menu.hide();
                dungeonMap.show();
                sdk.gameplayStart();
            } else {
                dungeonMap.hide();
                menu.show();
                sdk.gameplayStop();
            }
        }
    });
}

bootstrap();