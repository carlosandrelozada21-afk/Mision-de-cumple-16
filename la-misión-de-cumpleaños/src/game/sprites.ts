// Procedural pixel-art sprite matrices rendered to offscreen canvases for razor-sharp 8-bit/16-bit graphics

type Palette = Record<string, string>;

const PENGUIN_PALETTE: Palette = {
  '.': '',
  K: '#090d1f', // dark outline
  N: '#1e2c52', // navy body
  B: '#324a80', // navy highlight
  W: '#f7fbff', // white belly
  C: '#cfe3ff', // belly shade
  O: '#ff9f1c', // orange beak/feet
  Y: '#ffd93d', // gold hat pom/stripe
  P: '#ff5d8f', // pink party hat/cheeks
  R: '#e63946', // red scarf
  G: '#ffb703', // scarf gold stripe
  E: '#050814', // eyes
};

// 16x18 adorable penguin with striped birthday cone hat & fluttering scarf
const PENGUIN_DOWN_1 = [
  '.......YY.......',
  '......YYYY......',
  '......PPPP......',
  '.....PYYYYP.....',
  '.....PPPPPP.....',
  '....KBBBBBBK....',
  '...KBNNNNNNBK...',
  '...KNWWWWWWBK...',
  '...KWEWWNWEWK...',
  '...KWPWOOWPWK...',
  '..KBRRRRRRRGGK..',
  '..KBRRRGRRRRRK..',
  '.KNBKWWWWWWKBRK.',
  '.KNNKWWWWWWKNNK.',
  '..KNKCWWWWCKNK..',
  '...KKCCCCCCKK...',
  '...KOO.KK.OOK...',
  '....KK....KK....',
];

const PENGUIN_DOWN_2 = [
  '.......YY.......',
  '......YYYY......',
  '......PPPP......',
  '.....PYYYYP.....',
  '.....PPPPPP.....',
  '....KBBBBBBK....',
  '...KBNNNNNNBK...',
  '...KNWWWWWWBK...',
  '...KWEWWNWEWK...',
  '...KWPWOOWPWK...',
  '..KBRRRRRRRGGK..',
  '..KBRRRGRRRRRK..',
  '.KNNKWWWWWWKBRK.',
  '..KNKWWWWWWKNNK.',
  '..KNKCWWWWCKNK..',
  '...KKCCCCCCKK...',
  '..KOO..KK..OOK..',
  '...KK......KK...',
];

const PENGUIN_UP_1 = [
  '.......YY.......',
  '......YYYY......',
  '......PPPP......',
  '.....PYYYYP.....',
  '.....PPPPPP.....',
  '....KBBBBBBK....',
  '...KBNNNNNNBK...',
  '...KNNNNNNNNK...',
  '...KBBBBBBBBK...',
  '...KNNNNNNNNK...',
  '..KBRRRRRRRGGK..',
  '..KBRRRGRRRRRK..',
  '.KNBKNNNNNNKBRK.',
  '.KNNKNNNNNNKNNK.',
  '..KNKNNNNNNKNK..',
  '...KKNNNNNNKK...',
  '...KOO.KK.OOK...',
  '....KK....KK....',
];

const PENGUIN_UP_2 = [
  '.......YY.......',
  '......YYYY......',
  '......PPPP......',
  '.....PYYYYP.....',
  '.....PPPPPP.....',
  '....KBBBBBBK....',
  '...KBNNNNNNBK...',
  '...KNNNNNNNNK...',
  '...KBBBBBBBBK...',
  '...KNNNNNNNNK...',
  '..KBRRRRRRRGGK..',
  '..KBRRRGRRRRRK..',
  '.KNNKNNNNNNKBRK.',
  '..KNKNNNNNNKNNK.',
  '..KNKNNNNNNKNK..',
  '...KKNNNNNNKK...',
  '..KOO..KK..OOK..',
  '...KK......KK...',
];

const PENGUIN_RIGHT_1 = [
  '.......YY.......',
  '......YYYY......',
  '......PPPP......',
  '.....PYYYYP.....',
  '.....PPPPPP.....',
  '....KBBBBBBK....',
  '...KBNNNNNNBK...',
  '...KNNNWWWWBK...',
  '...KNNNWEWWBK...',
  '...KNNNWPWWOOO..',
  '..KRRRRRRRRGGK..',
  '.KRRGGRRRRRRK...',
  '..KNNNNWWWWBK...',
  '..KNNBBWWWWBK...',
  '..KNNNNCWWCKK...',
  '...KKKCCCCKK....',
  '....KOO..OOK....',
  '.....KK..KK.....',
];

const PENGUIN_RIGHT_2 = [
  '.......YY.......',
  '......YYYY......',
  '......PPPP......',
  '.....PYYYYP.....',
  '.....PPPPPP.....',
  '....KBBBBBBK....',
  '...KBNNNNNNBK...',
  '...KNNNWWWWBK...',
  '...KNNNWEWWBK...',
  '...KNNNWPWWOOO..',
  '.KRRRRRRRRRGGK..',
  '.KGRGRRRRRRRK...',
  '..KNNNNWWWWBK...',
  '..KNNBBWWWWBK...',
  '..KNNNNCWWCKK...',
  '...KKKCCCCKK....',
  '...KOO...OOK....',
  '....KK....KK....',
];

const SNOWBALL_PALETTE: Palette = {
  '.': '',
  K: '#16284c',
  W: '#f0f8ff',
  I: '#b8e0ff',
  S: '#79b8f3',
  R: '#ff3b5c',
  D: '#7a0c2e',
};

const SNOWBALL_1 = [
  '....KKKKKK....',
  '..KKWWWWWWKK..',
  '.KWWWWWWWWWWK.',
  '.KWWKWWWWKWWK.',
  'KWWWWKWWKWWWWK',
  'KWWWRRWWWRRWWK',
  'KWWWRDWWWRDWWK',
  'KIWWWWWWWWWWIK',
  'KIWWWIIIIWWWIK',
  '.KIIIWWWWIIIK.',
  '.KSSIIIIIIISK.',
  '..KKSSSSSSKK..',
  '....KKKKKK....',
  '..............',
];

const SNOWBALL_2 = [
  '..............',
  '....KKKKKK....',
  '..KKWWWWWWKK..',
  '.KWWWWWWWWWWK.',
  '.KWWKWWWWKWWK.',
  'KWWWWKWWKWWWWK',
  'KWWWRRWWWRRWWK',
  'KWWWRDWWWRDWWK',
  'KIWWWWWWWWWWIK',
  'KIWWWIIIIWWWIK',
  '.KIIIWWWWIIIK.',
  '.KSSIIIIIIISK.',
  '..KKSSSSSSKK..',
  '....KKKKKK....',
];

const GHOST_PALETTE: Palette = {
  '.': '',
  K: '#12183b',
  C: '#6fffe9',
  B: '#3ad4cc',
  L: '#c2fff6',
  E: '#0b1026',
  P: '#ff5d8f',
};

const GHOST_1 = [
  '....KKKKKK....',
  '..KKLLLLLLKK..',
  '.KLLCCCCCCLLK.',
  '.KLCCCCCCCCLK.',
  'KLCCEECCEECCLK',
  'KLCCEECCEECCLK',
  'KLCCPPCCPPCCLK',
  'KCCCCCCCCCCCCK',
  'KBBBBCCCCBBBBK',
  'KBBBBBBBBBBBBK',
  'KBBKBBKKBBKBBK',
  '.KK.KK..KK.KK.',
  '..............',
  '..............',
];

const GHOST_2 = [
  '....KKKKKK....',
  '..KKLLLLLLKK..',
  '.KLLCCCCCCLLK.',
  '.KLCCCCCCCCLK.',
  'KLCCEECCEECCLK',
  'KLCCEECCEECCLK',
  'KLCCPPCCPPCCLK',
  'KCCCCCCCCCCCCK',
  'KBBBBCCCCBBBBK',
  'KBBBBBBBBBBBBK',
  '.KBBKBBKKBBKK.',
  '..KK..KK..KK..',
  '..............',
  '..............',
];

const GUARDIAN_PALETTE: Palette = {
  '.': '',
  K: '#0b0e21',
  Y: '#ffd93d',
  G: '#d99100',
  W: '#f4f9ff',
  C: '#90e0ef',
  B: '#48cae4',
  P: '#7b2cbf',
  M: '#c77dff',
  E: '#ff4d8d',
};

const GUARDIAN_1 = [
  '....K.K.K.K.K.....',
  '....KYYYYYYYK.....',
  '....KYGYYYYYK.....',
  '....KKKKKKKKK.....',
  '...KWWWWWWWWWK....',
  '..KWWCCCCCCCCWK...',
  '..KWCWECCCCEWCK...',
  '..KWCWWCCCCWWCK...',
  '...KCCCCCCCCCK..YK',
  '..KKMPPPPPPPPMK.YK',
  '.KMMMPPPPPPPPMMKGK',
  '.KMPMPPPYYPPPMMPGK',
  '.KMPPPPPPPPPPPPMGK',
  '.KMMMPPPYYPPPMMMGK',
  '..KMPPPPPPPPPPMK.K',
  '..KBBPPPPPPPPBBK..',
  '...KBBCCCCCCBBK...',
  '....KKKKKKKKKK....',
];

const GIFT_PALETTE: Palette = {
  '.': '',
  K: '#1f0d1b',
  R: '#e63946',
  D: '#b5173c',
  L: '#ff758f',
  Y: '#ffd93d',
  G: '#e09f00',
  W: '#fff8d6',
};

const GIFT_CLOSED = [
  '.....KKK....KKK.....',
  '....KYWYK..KYWYK....',
  '....KYYYYKKYYYYK....',
  '.....KGGYYYYGGK.....',
  '..KKKKKKKKKKKKKKKK..',
  '.KLLRRRRYYYYRRRRDDK.',
  '.KRRRRRRYYYYRRRRDDK.',
  '.KDDDDDDGGGGDDDDDDK.',
  '..KKKKKKKKKKKKKKKK..',
  '..KRRRRRYYYYRRRRDK..',
  '..KRRRRRYYYYRRRRDK..',
  '..KYYYYYYYYYYYYYYK..',
  '..KGGGGGGGGGGGGGGK..',
  '..KRRRRRYYYYRRRRDK..',
  '..KRRRRRYYYYRRRRDK..',
  '..KDDDDDGGGGDDDDDK..',
  '..KDDDDDGGGGDDDDDK..',
  '..KKKKKKKKKKKKKKKK..',
];

const GIFT_OPEN = [
  '....K..W..Y..W..K...',
  '.....KK.WYWW.KK.....',
  '..KLLRRRRYYYYRRRRK..',
  '..KDDDDDDGGGGDDDDK..',
  '...KKKKKKKKKKKKKK...',
  '....WWYYYYYYYYWW....',
  '...WWYYYYYYYYYYWW...',
  '..KWWWWWWWWWWWWWWK..',
  '..KKKKKKKKKKKKKKKK..',
  '..KRRRRRYYYYRRRRDK..',
  '..KRRRRRYYYYRRRRDK..',
  '..KYYYYYYYYYYYYYYK..',
  '..KGGGGGGGGGGGGGGK..',
  '..KRRRRRYYYYRRRRDK..',
  '..KRRRRRYYYYRRRRDK..',
  '..KDDDDDGGGGDDDDDK..',
  '..KDDDDDGGGGDDDDDK..',
  '..KKKKKKKKKKKKKKKK..',
];

function createSpriteCanvas(
  matrix: string[],
  palette: Palette,
  flipX = false
): HTMLCanvasElement {
  const h = matrix.length;
  const w = matrix[0].length;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < h; y++) {
    const row = matrix[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawX = flipX ? w - 1 - x : x;
      ctx.fillRect(drawX, y, 1, 1);
    }
  }
  return c;
}

const YETI_PALETTE: Palette = {
  '.': '',
  K: '#0b1026',
  W: '#f0f7ff',
  S: '#c3e0ff',
  I: '#7bb5f0',
  D: '#4070b5',
  C: '#48cae4',
  F: '#263869',
  R: '#ff3b5c',
  Y: '#ffd93d',
};

const YETI_IDLE = [
  '....KK............KK....',
  '...KCCK..KKKKKK..KCCK...',
  '...KCCKKKWWWWWWKKKCCK...',
  '....KKKWWWWWWWWWWKKK....',
  '....KWWSSSSSSSSSSWWK....',
  '...KWWKFFFFFFFFFFKWWK...',
  '...KWSKFRRFFFFRRFKSWK...',
  '..KWWWKFFWFFFFWFFKWWWK..',
  '..KWWWKFFFFFFFFFFKWWWK..',
  '.KWWWWKFWYWWWWYWFKWWWWK.',
  '.KWWWWKKFFFFFFFFKKWWWWK.',
  'KWWWWWWSSWWWWWWSSWWWWWWK',
  'KWWSSWWWSSWWWWSSWWWSSWWK',
  'KWISSWWWWWWSSWWWWWWSSIWK',
  'KIISWWSSWWWWWWWWSSWWSIIK',
  'KSSKWWSSWWWWWWWWSSWWKSSK',
  'KSSKWWISSSWWWWSSSIIWKSSK',
  '.KK.KWWIISSSSSSIIWWK.KK.',
  '....KWWIIWWWWWWIIWWK....',
  '....KWWSSK....KSSWWK....',
  '...KWWSSK......KSSWWK...',
  '...KSSIIK......KIIISK...',
  '...KDDKK........KKDDK...',
  '....KK............KK....',
];

const YETI_THROW = [
  'KCCK...KKKKKKKKKK...KCCK',
  'KWWK..KWWWWWWWWWWK..KWWK',
  'KWWKKKWWSSSSSSSSWWKKKWWK',
  '.KWWWKFFRRFFFFRRFFKWWWK.',
  '.KSSSKFFWFFFFFFWFFKSSSK.',
  '..KSSKFFFFWWWWFFFFKSSK..',
  '..KWWKFFWYWWWWYWFFKWWK..',
  '...KKKWWWWWWWWWWWWKKK...',
  '....KWWSSWWWWWWSSWWK....',
  '...KWWSSWWWWWWWWSSWWK...',
  '...KWWISSSWWWWSSSIWWK...',
  '...KWWIIWWWWWWWWIIWWK...',
  '....KWWSSWWWWWWSSWWK....',
  '....KSSIIWWSSWWIIISK....',
  '....KDDSSK....KSSDDK....',
  '.....KKSSK....KSSKK.....',
  '......KIIK....KIIK......',
  '......KDDK....KDDK......',
  '.......KK......KK.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const ICICLE_PALETTE: Palette = {
  '.': '',
  K: '#0b1026',
  L: '#e8faff',
  C: '#72efdd',
  B: '#48bfe3',
  D: '#2563a8',
};

const ICICLE_SPRITE = [
  '.KKKKKK.',
  'KLLCCBBK',
  'KLLCCBBK',
  'KLCCBBBK',
  '.KLCBBK.',
  '.KLCBDK.',
  '.KCBBK..',
  '..KBDK..',
  '..KBDK..',
  '..KDK...',
  '...KK...',
  '........',
];

const MAGIC_BALL_PALETTE: Palette = {
  '.': '',
  K: '#1a6bb5',
  W: '#ffffff',
  C: '#72efdd',
  B: '#4cc9f0',
};

const MAGIC_BALL = [
  '...KKKK...',
  '.KKBBBBKK.',
  '.KBWWWWBK.',
  'KBWWCCWWBK',
  'KBWCCCCWBK',
  'KBWWCCWWBK',
  '.KBWWWWBK.',
  '.KKBBBBKK.',
  '...KKKK...',
];

const SLIDE_PLAYER_PALETTE: Palette = {
  '.': '',
  K: '#090d1f',
  N: '#1e2c52',
  B: '#3b5998',
  W: '#f7fbff',
  O: '#ff9f1c',
  R: '#e63946',
  G: '#ffd93d',
  P: '#ff5d8f',
};

const SLIDE_RIVAL_PURPLE_PALETTE: Palette = {
  ...SLIDE_PLAYER_PALETTE,
  N: '#3c1e52',
  B: '#6a3891',
  R: '#c77dff',
  P: '#9d4edd',
  G: '#e0aaff',
};

const SLIDE_RIVAL_MINT_PALETTE: Palette = {
  ...SLIDE_PLAYER_PALETTE,
  N: '#154d47',
  B: '#268076',
  R: '#2ec4b6',
  P: '#6fffe9',
  G: '#ffd93d',
};

const PENGUIN_SLIDE = [
  '.....YYYY.....',
  '....PPYYPP....',
  '...KKBBBBKK...',
  '..KBNNNNNNBK..',
  '..KNNNNNNNNK..',
  '..KBRRRRRGGK..',
  '.KNBKRRRRKBNK.',
  'KNNBKNNNNKBNKK',
  'KNNBKNNNNKBNKK',
  '.K.KBBBBBBK.K.',
  '...KNNNNWWK...',
  '...KWWNNNNK...',
  '....KWWWWK....',
  '...KOOKKOOK...',
  '....KK..KK....',
];

const PENGUIN_SLIDE_NO_HAT = PENGUIN_SLIDE.map((row, idx) =>
  idx < 2 ? '..............' : row.replace(/Y/g, 'B').replace(/P/g, 'N')
);

const ROCK_PALETTE: Palette = {
  '.': '',
  K: '#0b1026',
  D: '#384664',
  M: '#5c6f94',
  L: '#8ea4c9',
  W: '#e8f5ff',
};

const ROCK_SPRITE = [
  '....KKKKKK......',
  '..KKWWWWWKK.....',
  '.KWWLLLMMWWKK...',
  'KWLLMMMMMMMLWK..',
  'KMLMMMMDMMMMMMK.',
  'KMMMDDDDMDMMMMMK',
  'KDMMMMDMMMDDMDMK',
  '.KDDDDDDDDDDDK..',
  '..KKKKKKKKKKK...',
];

const FISH_PALETTE: Palette = {
  '.': '',
  K: '#4a2c00',
  Y: '#ffe066',
  G: '#ffb703',
  O: '#fb8500',
  W: '#fffdf0',
};

const FISH_1 = [
  '.....KKKKK....',
  '...KKYYYYYKK..',
  '.KKYWWWWYYYYKK',
  'KOOGYYYYYYKYYK',
  'KOOGGGGGGGYYYY',
  '.KKOGGGGGGGOKK',
  '...KKOOOOOKK..',
  '.....KKKKK....',
];

const FISH_2 = [
  '.....KKKKK....',
  '...KKYYYYYKK..',
  '.KKYYYYYYYYYK.',
  'KYOGWWWWYYKYYK',
  '.KOGGGGGGGYYYY',
  'KYKOGGGGGGGOKK',
  '...KKOOOOOKK..',
  '.....KKKKK....',
];

const KEY_PALETTE: Palette = {
  '.': '',
  K: '#3d2400',
  Y: '#ffd93d',
  G: '#e09f00',
  W: '#fff9d6',
};

const GOLDEN_KEY = [
  '..KKKKKK....',
  '.KYYYYYYK...',
  'KYWWKKWWYK..',
  'KYKK..KKYK..',
  'KYWWKKWWYK..',
  '.KYYYYYYK...',
  '..KKYYKK....',
  '...KYYK.....',
  '...KYYKKK...',
  '...KYYGGK...',
  '...KYYK.....',
  '...KYYKKK...',
  '...KGGGGK...',
  '....KKKK....',
];

const HEART_PICKUP_PALETTE: Palette = {
  '.': '',
  K: '#090d1f',
  R: '#ff3b5c',
  P: '#ff9eb0',
  W: '#fff0f3',
  D: '#b81432',
};

const HEART_PICKUP = [
  '..KK..KK..',
  '.KRRKKRRK.',
  'KPRWRRRRRK',
  'KPRRRRRRDK',
  'KRRRRRRRDK',
  '.KRRRRRDK.',
  '..KRRRDK..',
  '...KRDK...',
  '....KK....',
];

const SLIME_PALETTE: Palette = {
  '.': '',
  K: '#0b1026',
  C: '#4ef5a8',
  L: '#b9ffdd',
  D: '#1e9c6b',
  E: '#050814',
};

const SLIME_1 = [
  '....KKKKKK....',
  '..KKLLLLLLKK..',
  '.KLLCCCCCCLLK.',
  'KLCCCCCCCCCCLK',
  'KCCEECCCCEECCK',
  'KCCEECCCCEECCK',
  'KCCCCCCCCCCCCK',
  'KDDCCCCCCCCDDK',
  'KDDDDDDDDDDDDK',
  '.KKKKKKKKKKKK.',
  '..............',
];

const SLIME_2 = [
  '..............',
  '..............',
  '..KKKKKKKKKK..',
  '.KLLLLLLLLLLK.',
  'KLCCCCCCCCCCLK',
  'KCCEECCCCEECCK',
  'KCCCCCCCCCCCCK',
  'KDDCCCCCCCCDDK',
  'KDDDDDDDDDDDDK',
  '.KKKKKKKKKKKK.',
  '..............',
];

const CANNON_PALETTE: Palette = {
  '.': '',
  K: '#0b1026',
  D: '#2a3656',
  M: '#536899',
  L: '#9bb3e6',
  C: '#4cc9f0',
  Y: '#ffd93d',
};

const CANNON_SPRITE = [
  '..KKKKKKKKKK..',
  '.KLLLLLLLLLLK.',
  'KLMMMMMMMMMMLK',
  'KMDDCCCCCCDMMK',
  'KMDCYYYYYYCDMK',
  'KMDDCCCCCCDMMK',
  'KDDDDDDDDDDDDK',
  'KDDMMMMMMMMDDK',
  '.KDDDDDDDDDDK.',
  '..KKKKKKKKKK..',
];

const MINI_SNOWMAN_PALETTE: Palette = {
  '.': '',
  K: '#0b1026',
  W: '#f7fbff',
  S: '#c3e0ff',
  O: '#ff7b00',
  R: '#e63946',
};

const MINI_SNOWMAN = [
  '...KKKKKK...',
  '..KWWWWWWK..',
  '.KWKWWWWKWK.',
  '.KWWWOOOWWK.',
  '..KSSSSSSK..',
  '.KRRRRRRRRK.',
  '..KWWWWWWK..',
  '.KWWWWWWWWK.',
  '.KWWSWWWSWK.',
  '.KSSSSSSSSK.',
  '..KKKKKKKK..',
];

const BOMB_PALETTE: Palette = {
  '.': '',
  K: '#050814',
  D: '#1e2742',
  M: '#3b4a75',
  L: '#8da4db',
  R: '#ff3b5c',
  Y: '#ffd93d',
  O: '#ff7b00',
};

const BOMB_SPRITE = [
  '.......YOY..',
  '......KYR...',
  '....KKKKK...',
  '..KKLMMMMKK.',
  '.KLMMMMMMMDK',
  'KMMMMDRRMMDK',
  'KMMMRRRRRMDK',
  'KMMMMDRRMMDK',
  '.KDDDDDDDDK.',
  '..KKKKKKKK..',
];

const SILVER_FISH_PALETTE: Palette = {
  '.': '',
  K: '#14234a',
  Y: '#a8f9ff',
  G: '#4cc9f0',
  O: '#ff5d8f',
  W: '#ffffff',
};

const SLIDE_RIVAL_ORANGE_PALETTE: Palette = {
  ...SLIDE_PLAYER_PALETTE,
  N: '#592900',
  B: '#a85100',
  R: '#ff7b00',
  P: '#ffb703',
  G: '#fff3b0',
};

const SHIELD_PALETTE: Palette = {
  '.': '',
  K: '#0a2540',
  C: '#72efdd',
  B: '#48bfe3',
  W: '#ffffff',
};

const SHIELD_SPRITE = [
  '..KKKKKKKK..',
  '.KWWWWWWWWK.',
  'KWWCCCCCCWWK',
  'KWCBBBBBBCWK',
  'KWCBBWWBBCWK',
  'KWCBBBBBBCWK',
  '.KWCBBBBCWK.',
  '..KWCBBCCK..',
  '...KWWWWK...',
  '....KKKK....',
];

const RAMP_PALETTE: Palette = {
  '.': '',
  K: '#0b1026',
  B: '#2872b8',
  C: '#72efdd',
  Y: '#ffd93d',
  W: '#ffffff',
};

const RAMP_SPRITE = [
  'KKKKKKKKKKKKKKKK',
  'KCCCCCYYYYCCCCCK',
  'KCCCYYYWWYYYCCCK',
  'KCCYYWWWWWWYYCCK',
  'KBBBCCCYYCCCBBBK',
  'KBBBBBYYYYBBBBBK',
  'KBBBBBBBBBBBBBBK',
  'KKKKKKKKKKKKKKKK',
];

export interface SpriteBank {
  penguinDown: [HTMLCanvasElement, HTMLCanvasElement];
  penguinUp: [HTMLCanvasElement, HTMLCanvasElement];
  penguinRight: [HTMLCanvasElement, HTMLCanvasElement];
  penguinLeft: [HTMLCanvasElement, HTMLCanvasElement];
  snowball: [HTMLCanvasElement, HTMLCanvasElement];
  ghost: [HTMLCanvasElement, HTMLCanvasElement];
  guardian: HTMLCanvasElement;
  giftClosed: HTMLCanvasElement;
  giftOpen: HTMLCanvasElement;
  yetiIdle: HTMLCanvasElement;
  yetiThrow: HTMLCanvasElement;
  icicle: HTMLCanvasElement;
  magicBall: HTMLCanvasElement;
  penguinSlide: HTMLCanvasElement;
  rivalPurple: HTMLCanvasElement;
  rivalMint: HTMLCanvasElement;
  rivalOrange: HTMLCanvasElement;
  rock: HTMLCanvasElement;
  goldFish: [HTMLCanvasElement, HTMLCanvasElement];
  silverFish: [HTMLCanvasElement, HTMLCanvasElement];
  goldenKey: HTMLCanvasElement;
  heartPickup: HTMLCanvasElement;
  slime: [HTMLCanvasElement, HTMLCanvasElement];
  cannon: HTMLCanvasElement;
  miniSnowman: HTMLCanvasElement;
  bomb: HTMLCanvasElement;
  shield: HTMLCanvasElement;
  ramp: HTMLCanvasElement;
}

let cachedBank: SpriteBank | null = null;

export function getSprites(): SpriteBank {
  if (cachedBank) return cachedBank;
  cachedBank = {
    penguinDown: [
      createSpriteCanvas(PENGUIN_DOWN_1, PENGUIN_PALETTE),
      createSpriteCanvas(PENGUIN_DOWN_2, PENGUIN_PALETTE),
    ],
    penguinUp: [
      createSpriteCanvas(PENGUIN_UP_1, PENGUIN_PALETTE),
      createSpriteCanvas(PENGUIN_UP_2, PENGUIN_PALETTE),
    ],
    penguinRight: [
      createSpriteCanvas(PENGUIN_RIGHT_1, PENGUIN_PALETTE),
      createSpriteCanvas(PENGUIN_RIGHT_2, PENGUIN_PALETTE),
    ],
    penguinLeft: [
      createSpriteCanvas(PENGUIN_RIGHT_1, PENGUIN_PALETTE, true),
      createSpriteCanvas(PENGUIN_RIGHT_2, PENGUIN_PALETTE, true),
    ],
    snowball: [
      createSpriteCanvas(SNOWBALL_1, SNOWBALL_PALETTE),
      createSpriteCanvas(SNOWBALL_2, SNOWBALL_PALETTE),
    ],
    ghost: [
      createSpriteCanvas(GHOST_1, GHOST_PALETTE),
      createSpriteCanvas(GHOST_2, GHOST_PALETTE),
    ],
    guardian: createSpriteCanvas(GUARDIAN_1, GUARDIAN_PALETTE),
    giftClosed: createSpriteCanvas(GIFT_CLOSED, GIFT_PALETTE),
    giftOpen: createSpriteCanvas(GIFT_OPEN, GIFT_PALETTE),
    yetiIdle: createSpriteCanvas(YETI_IDLE, YETI_PALETTE),
    yetiThrow: createSpriteCanvas(YETI_THROW, YETI_PALETTE),
    icicle: createSpriteCanvas(ICICLE_SPRITE, ICICLE_PALETTE),
    magicBall: createSpriteCanvas(MAGIC_BALL, MAGIC_BALL_PALETTE),
    penguinSlide: createSpriteCanvas(PENGUIN_SLIDE, SLIDE_PLAYER_PALETTE),
    rivalPurple: createSpriteCanvas(PENGUIN_SLIDE_NO_HAT, SLIDE_RIVAL_PURPLE_PALETTE),
    rivalMint: createSpriteCanvas(PENGUIN_SLIDE_NO_HAT, SLIDE_RIVAL_MINT_PALETTE),
    rivalOrange: createSpriteCanvas(PENGUIN_SLIDE_NO_HAT, SLIDE_RIVAL_ORANGE_PALETTE),
    rock: createSpriteCanvas(ROCK_SPRITE, ROCK_PALETTE),
    goldFish: [
      createSpriteCanvas(FISH_1, FISH_PALETTE),
      createSpriteCanvas(FISH_2, FISH_PALETTE),
    ],
    silverFish: [
      createSpriteCanvas(FISH_1, SILVER_FISH_PALETTE),
      createSpriteCanvas(FISH_2, SILVER_FISH_PALETTE),
    ],
    goldenKey: createSpriteCanvas(GOLDEN_KEY, KEY_PALETTE),
    heartPickup: createSpriteCanvas(HEART_PICKUP, HEART_PICKUP_PALETTE),
    slime: [
      createSpriteCanvas(SLIME_1, SLIME_PALETTE),
      createSpriteCanvas(SLIME_2, SLIME_PALETTE),
    ],
    cannon: createSpriteCanvas(CANNON_SPRITE, CANNON_PALETTE),
    miniSnowman: createSpriteCanvas(MINI_SNOWMAN, MINI_SNOWMAN_PALETTE),
    bomb: createSpriteCanvas(BOMB_SPRITE, BOMB_PALETTE),
    shield: createSpriteCanvas(SHIELD_SPRITE, SHIELD_PALETTE),
    ramp: createSpriteCanvas(RAMP_SPRITE, RAMP_PALETTE),
  };
  return cachedBank;
}
