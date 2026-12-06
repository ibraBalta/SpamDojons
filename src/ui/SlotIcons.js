const SCHEMATICS = {
    helmet: [
        '......OOOOOOOO......',
        '....OOMMMMMMMMOO....',
        '...OMM........MMO...',
        '..OMM..........MMO..',
        '..OMM...OOOO...MMO..',
        '..OMM..........MMO..',
        '...OMM........MMO...',
        '....OOMMMMMMMMOO....',
        '......OOOOOOOO......'
    ],
    armor: [
        '.OOOOO........OOOOO.',
        'OMMMMMO......OMMMMMO',
        'OMMMMMMMMMMMMMMMMMMO',
        '.OOMMMMMMMMMMMMMMOO.',
        '..OMMM........MMMO..',
        '..OMMM........MMMO..',
        '..OMMMMMMMMMMMMMMO..',
        '..OOMMMMMMMMMMMMOO..',
        '...OOOOOOOOOOOOOO...'
    ],
    leggings: [
        '...OOOOOOOOOOOOOO...',
        '..OOMMMMMMMMMMMMOO..',
        '..OMMMMMMMMMMMMMMO..',
        '..OMMMMO....OMMMMO..',
        '..OMMMMO....OMMMMO..',
        '..OMMMMO....OMMMMO..',
        '..OMMMMO....OMMMMO..',
        '..OOMMOO....OOMMOO..',
        '...OOOO......OOOO...'
    ],
    boots: [
        '...OOOO......OOOO...',
        '..OOMMOO....OOMMOO..',
        '..OOMMOO....OOMMOO..',
        '..OOMMOO....OOMMOO..',
        '.OOMMMOO...OOMMMOO..',
        'OMMMMMOO..OMMMMMOO..',
        'OMMMMMOO..OMMMMMOO..',
        'OOOOOOOO..OOOOOOOO..'
    ],
    weapon: [
        '..............OOOO..',
        '.............OMMMO..',
        '............OMMMO...',
        '...........OMMMO....',
        '..........OMMMO.....',
        '.........OMMMO......',
        '....OO..OMMMO.......',
        '...OMMOOMMMO........',
        '....OOMMMOO.........',
        '...OMM.OO...........',
        '..OOOO..............'
    ],
    necklace: [
        '....OO........OO....',
        '...OMMO......OMMO...',
        '....OMMO....OMMO....',
        '.....OMMO..OMMO.....',
        '......OOMMMMOO......',
        '.....OMM....MMO.....',
        '.....OMM....MMO.....',
        '......OOMMMMOO......',
        '........OOOO........'
    ],
    pet: [
        '....OO........OO....',
        '...OMMO......OMMO...',
        '..OMMMOOOOOOOOIMMO..',
        '.OMMM..........MMMO.',
        '.OMMM..OO..OO..MMMO.',
        '.OMMM..........MMMO.',
        '..OMMM........MMMO..',
        '...OOMMMMMMMMOO.....',
        '.....OOOOOOOO.......'
    ]
};

const schematicCache = new Map();

export function getSlotSchematicUrl(slotKey) {
    const type = slotKey.startsWith('necklace') ? 'necklace' : slotKey;
    if (schematicCache.has(type)) return schematicCache.get(type);

    const pattern = SCHEMATICS[type];
    if (!pattern) return '';

    const size = 24;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const patH = pattern.length;
    const patW = pattern[0]?.length || 0;
    const offsetX = Math.floor((size - patW) / 2);
    const offsetY = Math.floor((size - patH) / 2);

    pattern.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
            const ch = row[x];
            if (ch === 'O') {
                ctx.fillStyle = '#28324a';
                ctx.fillRect(x + offsetX, y + offsetY, 1, 1);
            } else if (ch === 'M' || ch === 'I') {
                ctx.fillStyle = '#4c5d85';
                ctx.fillRect(x + offsetX, y + offsetY, 1, 1);
            }
        }
    });

    const url = canvas.toDataURL();
    schematicCache.set(type, url);
    return url;
}