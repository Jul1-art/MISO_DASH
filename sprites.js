import { glint, glow, layer, rect } from './art.js';

const ink = '#1b163c';
const colors = {
  '#': ink, 'o': '#ff9f35', 'r': '#e46630', 's': '#ffcf67', 'p': '#ff7976',
  'w': '#fffcdf', 'e': '#ffdaaa', 't': '#16ceb7', 'h': '#64ffdb', 'd': '#078590',
  'y': '#ffdc39', 'l': '#fff492', 'a': '#f59815', 'b': '#e55d27',
  'c': '#b34d2b', 'q': '#732d36',
  'v': '#39405a', 'g': '#697997', 'i': '#bccce1', 'k': '#ff3948', 'm': '#961e4f', 'f': '#a24c35'
};

function sprite(context, rows, left, top, palette = colors) {
  rows.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (line[col] === '.') continue;
      context.fillStyle = palette[line[col]];
      context.fillRect(left + col, top + row, 1, 1);
    }
  });
}

const letters = {
  M: ['111100001111','111110011111','111111111111','111111111111','111011110111','111001100111','111000000111','111000000111','111000000111','111000000111'],
  I: ['1111111','1111111','0011100','0011100','0011100','0011100','0011100','0011100','1111111','1111111'],
  S: ['011111110','111111111','111000011','111000000','111111110','011111111','000000111','110000111','111111111','011111110'],
  O: ['011111110','111111111','111000111','111000111','111000111','111000111','111000111','111000111','111111111','011111110'],
  D: ['111111100','111111110','111000111','111000111','111000111','111000111','111000111','111000111','111111110','111111100'],
  A: ['001111100','011111110','111000111','111000111','111000111','111111111','111111111','111000111','111000111','111000111'],
  H: ['111000111','111000111','111000111','111000111','111111111','111111111','111000111','111000111','111000111','111000111']
};

export function title(canvas) {
  const context = canvas.getContext('2d');
  canvas.width = 202;
  const blocks = [];
  let left = 14;
  for (const glyph of 'MISO DASH') {
    if (glyph === ' ') {
      left += 6;
      continue;
    }
    letters[glyph].forEach((line, row) => {
      for (let col = 0; col < line.length; col++) {
        if (line[col] === '1') blocks.push([left + col * 2 + Math.floor((9 - row) / 3), row]);
      }
    });
    left += letters[glyph][0].length * 2 + 3;
  }
  for (const [offset, thick, fill] of [[5, 3,ink],[2,3,ink],[0,3,ink],[3,0,'#b9432d'],[2,0,'#ec7134'],[0,0,null]]) {
    for (const [column, row] of blocks) {
      const warm = column > 100;
      const tint = warm ? ['#fff8a7','#ffe350','#ffc234','#ff9425'] : ['#ffffff','#fffbe0','#ffe9bc','#ffc276'];
      context.fillStyle = fill || tint[row === 0 ? 0 : row < 5 ? 1 : row < 9 ? 2 : 3];
      context.fillRect(column - thick, 5 + row * 2 - thick + offset, 2 + thick * 2, 2 + thick * 2);
    }
  }
  glint(context, 5, 16, 3, '#fff298');
  glint(context, 195, 8, 4, '#fffad8');
  glint(context, 188, 28, 2, '#fff298');
  glint(context, 96, 3, 2, 'white');
}

const face = [
  '.......########......',
  '.....##ssssswws###...',
  '...##ssooooswwwoos#..',
  '..#ssooooooowwwoooo#.',
  '.#sooooooooowwwoooo#.',
  '.#sooooeoooowwwooeoo#',
  '#sooooooooowwwwooooo#',
  '#oooooooooowwwwwoooo#',
  '#rooooooooowwwwwoooo#',
  '#roooooooowwwwwwwoww#',
  '#rooooooowwwwwwwwwww#',
  '.#rooooowwwwwwwwwwww#',
  '.#rewwwwwwwwwwwwwwww#',
  '..#ewwwwwwwwwwwwwww#.',
  '...#ewwwwwwwwwwwwwe#.',
  '....##eewwwwwwwwee#..',
  '......##eeeeeeee##...',
  '........########.....'
];
const ear = [
  '....####.',
  '..##rccq#',
  '.#rrcccc#',
  '.#rccccc#',
  '#rcccccq#',
  '#rcccccq#',
  '#cccccqq#',
  '#qccccq#.',
  '#qcccqq#.',
  '.#qqqq#..',
  '..####...'
];
const farEar = [
  '####...',
  '#crc#..',
  '#cccr#.',
  '#cccc#.',
  '#ccccq#',
  '#qcccq#',
  '#qccqq#',
  '#qqqq#.',
  '.####..'
];
const body = [
  '....###########....',
  '..##sssssoooooo##..',
  '.#ssoooooooooooso#.',
  '#ssooooooooooosww#.',
  '#sooooooooooowwww#.',
  '#rooooooooowwwwww#.',
  '.#rroooowwwwwwww#..',
  '..#reeeeeeeeeeee#..',
  '...#############...'
];
const scarf = [
  '..###############.',
  '.#hhhhhhhhttttttt#',
  '#httthtttttttddd#.',
  '.##dddddddddd###..',
  '...##########.....'
];
const bell = ['.###.','#lys#','#y#a#','.###.'];
const paw = ['.###.','#sso#','#oow#','#www#','.###.'];
const rearPaw = ['.###.','#oor#','#roe#','#eee#','.###.'];
const machineGun = [
  '...............######......##.......',
  '.............###g##v#......#g#......',
  '.......#######gggggg########v#..####',
  '..#####iiiiggiiiiiggiiiiiiigg####ig#',
  '.#ggggvgggggggggggvggggggggvvgggggv#',
  '#gvvvv#vvigv##vvvgv#v#v#v#v#########',
  '#vv###vvvvvvvvvvvvvvvvvvvvv##.......',
  '###...#######g#y#y#y#######.........',
  '.......#vv###v#a#a#a#..#v#..........',
  '......#gv#..#v#######..###..........',
  '......#vv#..#ggv#y#y#...............',
  '......###....#v##a#a##..............',
  '..............##.#####..............'
];
function stream(context, length, curve, paint) {
  const rows = Array.from({length}, (_, index) => Math.round(curve(index)));
  rows.forEach((row, index) => rect(context, ink, -index - 1, row - 1, 3, 5));
  rows.forEach((row, index) => paint(-index, row, index));
}

const snout = [
  '....###...',
  '...#g###..',
  '....###...',
  '.#...#..#.',
  '..######..',
  '...#pp#...',
  '...#pk#...',
  '....##....'
];

const sweptEar = [
  '......######.',
  '...###rroorr#',
  '.##crrrrrccc#',
  '#rcccccccccc#',
  '#cccccccccqq#',
  '.#qqqqqqqqq#.',
  '..#########..'
];

// The cross is drawn into the same face layer as the regular eyes, so
// the expression stays attached even while the ears and body recoil.
const dazedEye = ['#..#','.##.','.##.','#..#'];

function expression(context, left, top, time, pose, wind = 0) {
  const idle = pose === 'idle';
  // The ear tips trail the crown. In flight the wind pulls the near ear back.
  const flap = Math.round((idle ? .65 : 1.35) * Math.sin(time * (idle ? 4 : 13)));
  sprite(context, farEar, left + 17, top + 2 - flap);
  sprite(context, face, left, top);
  if (wind > .5 || pose === 'fly' || pose === 'jump') sprite(context, sweptEar, left - 9, top + 2 + flap);
  else sprite(context, ear, left - (idle ? 3 : 4), top + (idle ? 2 : 1) + flap);
  const blink = time % 4.1 > 4 || idle && time % 4.1 > 3.53 && time % 4.1 < 3.65;
  const look = idle && time % 6 > 4.5 ? -1 : 0;
  for (const column of [7, 16]) {
    const eye = left + column + look;
    if (pose === 'ko') sprite(context, dazedEye, eye - 1, top + 6);
    else if (blink) rect(context, ink, eye, top + 9, 3, 1);
    else {
      rect(context, ink, eye, top + 7, 3, 3);
      rect(context, '#fff', eye + 1, top + 7, 1, 1);
    }
  }
  rect(context, colors.p, left + 6, top + 10, 2, 1);
  rect(context, colors.p, left + 17, top + 10, 2, 1);
  sprite(context, snout, left + 8 + look, top + 8);
  if (pose === 'run' && Math.sin(time * 9) > .12) {
    rect(context, colors.p, left + 13, top + 13, 1, 2);
    rect(context, ink, left + 12, top + 15, 2, 1);
  }
}

// The muzzle stays at shot height. On a slide it passes behind the face,
// so the character can tuck down without stretching the weapon or eyes.
function weapon(ctx, firing, feline) {
  const grip = firing ? -1 : 0;
  sprite(ctx, machineGun, grip, -14);
  if (feline) ctx.drawImage(catPaw, grip + 6, -10);
  else sprite(ctx, paw, grip + 4, -8);
  // A hot barrel and a short recoil rather than a strobe at the gun rate.
  if (firing) {
    rect(ctx, colors.a, 34, -11, 4, 3);
    rect(ctx, colors.l, 35, -10, 5, 1);
  }
}

function drawDog(context, time, pose, {stride = 0, turn = 0, firing = false, holstered, slide = 0, dash = 0}) {
  const idle = pose === 'idle';
  const flying = pose === 'fly';
  const jumping = pose === 'jump';
  const wave = Math.sin(stride);
  const wind = Math.max(slide, dash);
  const bounce = idle ? Math.sin(time * 3) * .8 : pose === 'run' ? -wave * 1.15 : 0;
  const bob = Math.round(bounce * (1 - wind));
  const drop = Math.round(3 * slide);
  const reach = Math.round(6 * wind);
  context.save();
  context.translate(26, 7);
  tail(context, 1, 18 + bob + drop, false, time, pose, stride, turn, wind);
  sprite(context, body, 0, 14 + bob + drop);
  for (let index = 0; index < 4; index++) {
    const front = index >= 2;
    const far = index % 2 === 0;
    let column = (front ? 12 : 2) + (far ? 4 : 0);
    let row = 21;
    if (holstered && pose === 'run') {
      const step = stride + (far ? Math.PI : 0) + (front ? 0 : Math.PI);
      column += Math.round(3 * Math.cos(step));
      row -= Math.round(Math.max(0, 2 * Math.sin(step)));
    } else if (pose === 'run') {
      const phase = stride + (front ? 0 : Math.PI) + (far ? 1.1 : 0);
      column += Math.round(5 * Math.cos(phase));
      row -= Math.round(Math.max(0, 2 * Math.sin(phase)));
    } else if (pose === 'ko') {
      const kick = Math.round(2 * Math.sin(time * 18 + index * 2));
      column += (front ? 1 : -1) * (4 + kick);
      row -= 2 + kick;
    } else if (jumping || flying) {
      column += turn ? (front ? -2 : 3) : (front ? 5 : -4);
      row -= far ? 1 : flying ? 4 : 2;
    }
    if (wind) {
      const extension = front ? (far ? 20 : 24) : (far ? -4 : -9);
      column = Math.round(column * (1 - wind) + extension * wind);
      row = Math.round(row * (1 - wind) + 21 * wind - (far ? 5 : 3) * dash);
    }
    const hip = front ? 15 : 5;
    rect(context, ink, Math.min(column, hip), row - 1, Math.abs(hip - column) + 4, 3);
    rect(context, far ? colors.r : colors.o, Math.min(column, hip) + 1, row - 1, Math.abs(hip - column) + 2, 2);
    sprite(context, far ? rearPaw : paw, column, row);
  }
  if (slide && !holstered) {
    context.save();
    context.translate(11, 26);
    weapon(context, firing, false);
    context.restore();
  }
  const ribbon = turn ? 10 : flying ? 26 : 22 + Math.round(wind * 8);
  context.translate(9, bob);
  stream(context, ribbon, part => 14 + drop + Math.sin(time * (idle ? 5 : 13) - part * .38) * (1.5 - wind*.6) - part * (flying ? .1 : .43 - .22 * slide + .07*Math.sin(time*4)),
    (column, row, part) => {
      rect(context, part === ribbon - 3 ? colors.w : colors.t, column, row, 1, 3);
      rect(context, colors.h, column, row, 1, 1);
      rect(context, colors.d, column, row + 2, 1, 1);
    });
  const head = (idle ? -3 : -2) + reach;
  const neck = head - Math.round(10 * slide + 4 * dash);
  sprite(context, scarf, neck, 13 + drop);
  sprite(context, bell, neck + 10 + Math.round(Math.cos(stride)), 16 + drop + (idle ? 0 : Math.round(wave * (1 - wind))));
  expression(context, head, -4 + Math.round(9 * slide + 3 * dash), time, pose, wind);
  if (!holstered && !slide) {
    context.translate(2, 26);
    weapon(context, firing, false);
  }
  context.restore();
}

// Ginger tabby. Cache the coloured pixel layers once, then animate on the
// integer grid. All positions are relative to the ground between the paws.
const fur = {
  ...colors, A: colors.c, B: colors.r, C: colors.o, D: colors.s, H: '#ffe994',
  P: '#ff8499', R: '#ce506b', L: '#ffc3ba',
  T: '#219895', F: '#51edc3', W: '#ffffff', U: '#175678'
};

function catTile(rows) {
  const tile = layer(Math.max(...rows.map(row => row.length)), rows.length);
  sprite(tile, rows, 0, 0, fur);
  return tile.canvas;
}

const catEar = catTile([
  '.##.......',
  '#HD##.....',
  '#DCCD#....',
  '#DLRCC#...',
  '#DLPRBC#..',
  '#DLPPRAA#.',
  '#CLPPRAAA#',
  '#CCRRABBB#',
  '.#BBBBBBB#'
]);
const catFace = catTile([
  '.........#########.........',
  '.......##DDDAAAHHD##.......',
  '..#AB#HDDABDCBBCCBBDH#BA#..',
  '..#BBHDDCABCDBBCDBBCDDBB#..',
  '..#BDDDCCCBCCBBCCBCCCCCB#..',
  '..#DCCCCCCCCCDDDCCCCCCCB#..',
  '.#DCCCCDDCCCDwwwDCCCDDCCB#.',
  '.#BBCCDDDDCDwwwwwDCDDDDBB#.',
  '.#AABCDDDDDwwwwwwwDDDDCBA#.',
  '##CCCDwwwwwwwwwwwwwwwwwCC##',
  '#BBBDwwwwwwwwwwwwwwwwwwwBB#',
  '.#ADwwwwwwwwwwwwwwwwwwwww#.',
  '..#ewwwwwwwwwwwwwwwwwwwwe#.',
  '.#eewwwwwwwwwwwwwwwwwwwee#.',
  '.###eewwwwwwwwwwwwwwwee###.',
  '....###eeeeeeeeeeeeee##....',
  '.......##############......'
]);
const catEye = catTile([
  '.###.',
  '#WW##',
  '#W###',
  '#T##T',
  '#FhF#',
  '.###.'
]);
const happyEye = catTile(['.###.', '#...#']);
const catSmile = catTile([
  '...PPP...',
  '....R....',
  '.#..#..#.',
  '..##.##..'
]);
const catMouth = catTile([
  '...PPP...',
  '....R....',
  '..#####..',
  '...#P#...',
  '....#....'
]);
const catCoat = catTile([
  '.......##################.......',
  '.....##HHDBBDDBBDCCCCCCCC##.....',
  '...##DDDDDAACCBBCCCCCCCCCCC#....',
  '..#HDDCCCBAACCBAACCCCwwwwwww#...',
  '.#DDCCCCCBAACCCBBCCwwwwwwwww#...',
  '.#DCCCCCCCBCCCCCCCwwwwwwwwwww#..',
  '#DCAAAACCCCCCCCwwwCwwwwwwwwww#..',
  '#DCCBBCCCCCCCwwwwwwwwwwwwwwwe#..',
  '#CCAAACCCCCwwwwwwwwwwwwwwwww#...',
  '.#CBBCCCBBDwwwwwwwwwwwwwwee#....',
  '..#BBBBAAAeeeeeeeeeeeeeee##.....',
  '...######################.......'
]);
const catFoot = catTile([
  '.####...',
  '#DCCB#..',
  '#CCCB##.',
  '#Cwwwwe#',
  '#wwweww#',
  '.######.'
]);
const farFoot = catTile(['.####..', '#BBAA#.', '#CBBA#.', '#BDeee#', '#eeDee#', '.#####.']);
const catPaw = catTile(['.####.', '#DCBB#', '#Cwww#', '#wwew#', '.####.']);
const catScarf = catTile([
  '..################.',
  '.#hhhttttttttthhhh#',
  '#htttthhhhhhtttttd#',
  '#ttddddttttttddd##.',
  '.##UUUUdddddd###...',
  '...##########......'
]);
const catBell = catTile(['..##..', '.#yy#.', '#lwyr#', '#yyya#', '#a##a#', '.####.']);
// Draw the tail as a chain of overlapping tufts. The root is fixed to the
// moving hip; phase delay from base to tip gives the fur follow-through.
// The two passes produce one unbroken outline, even at the tightest curl.
const tailRim = catTile(['.###.','#####','#####','#####','.###.']);
const tailFur = [
  catTile(['sss','ooo','rrr']),
  catTile(['rrr','ccc','ccc']),
  catTile(['www','www','eee'])
];
const tailX = new Int8Array(28), tailY = new Int8Array(28);
function tail(ctx, x, y, feline, time, pose, stride, turn, wind, rise=0) {
  const idle = pose === 'idle', turbo = pose === 'turbo';
  const count = turn ? 9 : turbo ? 24 : idle && feline ? 22 : 18 + Math.round(wind * 3);
  const phase = pose === 'run' ? stride - .4 : time * (idle ? 7 : 11);
  const swish = .8 * Math.sin(time * 2.8) + .2 * Math.sin(time * 6.3);
  // Each segment rotates around the previous one: lifting the tip shortens
  // the projected length instead of stretching the bands on the tabby.
  for (let i = 0; i <= count; i++) {
    tailX[i] = Math.round(x);
    tailY[i] = Math.round(y);
    const u = i / count;
    let angle;
    if (pose === 'ko') {
      angle = .15 + .68 * Math.sin(time * 10 - 3 * u) + (feline ? u * .8 : 0);
    } else if (idle && feline) {
      // A relaxed question mark. A slower wave travels through the curl;
      // the final white tuft flicks back independently of the base.
      angle = -.34 + u * (2.94 + .69 * swish) + .29 * Math.sin(time*4 - 3*u);
    } else if (idle) {
      // Eager wag interrupted by a softer half-beat every few seconds.
      angle = -.12 + .69*u + (.44 + .08*swish) * Math.sin(phase - 1.7*u);
    } else if (turbo) {
      angle = .12 + rise*.011 + .37*Math.sin(time*11 - 4.7*u + (feline ? .5 : 0));
    } else {
      const lift = pose === 'jump' ? .24 : feline ? .19 : .18;
      const wave = Math.sin(phase - u*(feline ? 3.8 : 2.9));
      const run = lift + wave*(feline ? .53 : .43) + .12*swish*u;
      angle = run*(1-wind) + (.08 + .29*Math.sin(time*12 - 4*u))*wind;
    }
    x -= Math.cos(angle);
    y -= Math.sin(angle);
  }
  for (let i = 0; i <= count; i++) ctx.drawImage(tailRim,tailX[i]-2,tailY[i]-2);
  // Work inwards so the pale tip follows the final arc.
  for (let i = count; i >= 0; i--) {
    const tip = count - i < 5;
    const band = feline && (count-i-5)%7 < 3;
    ctx.drawImage(tailFur[tip ? 2 : band ? 1 : 0],tailX[i]-1,tailY[i]-1);
  }
}

function catHead(ctx, time, pose) {
  const idle = pose === 'idle';
  const blink = time % 4.1 > 3.5 && time % 4.1 < (idle ? 3.69 : 3.61);
  const look = idle && time % 6 > 4.6 ? -1 : 0;
  const flick = time % 2.7 > 2.47 || pose === 'fly' ? 2 : !idle && Math.sin(time*9) > .1 ? 1 : 0;
  ctx.drawImage(catEar, 2, -6 + flick);
  ctx.save();
  ctx.scale(-1, 1);
  ctx.drawImage(catEar, -25, pose === 'fly' || !idle && Math.sin(time*9) < -.5 ? -5 : -6);
  ctx.restore();
  ctx.drawImage(catFace, 0, 0);
  for (const x of [6, 18]) {
    if (pose === 'ko') sprite(ctx, dazedEye, x, 7);
    else ctx.drawImage(blink ? happyEye : catEye, x + look, blink ? 9 : 6);
  }
  ctx.drawImage(pose === 'ko' || pose === 'jump' || pose === 'run' && Math.sin(time*4) > .82 ? catMouth : catSmile, 10 + look, 10);
  for (const x of [4, 22]) rect(ctx, fur.P, x, 11, 3, 1);
  for (const x of [-3, 25]) {
    rect(ctx, ink, x, 12, 5, 1);
    rect(ctx, ink, x + (x < 0 ? 1 : 0), 14 + Number(!idle && Math.sin(time*7) > .5), 4, 1);
  }
}

function drawCat(ctx, time, pose, {stride = 0, turn = 0, firing = false, holstered, slide = 0, dash = 0}) {
  const idle = pose === 'idle';
  const run = pose === 'run';
  const fly = pose === 'fly';
  const bob = idle ? (Math.cos(time * 3) < 0 ? -1 : 0) : run ? -Math.round(Math.abs(Math.sin(stride))) : 0;
  const lean = idle ? 0 : fly ? 3 : 1;
  const stretch = Math.max(slide, dash);
  const drop = Math.round(5 * slide);
  ctx.save();
  ctx.translate(42, 40 + bob);
  tail(ctx, -15, -10 + Math.round(drop*.65), true, time, pose, stride, turn, stretch);

  // The scarf streams above the tail, shortening in a somersault.
  ctx.save();
  ctx.translate(-6, idle ? -17 : -16 + drop);
  const length = turn ? 12 : idle ? 21 : 24 + Math.round(stretch * 4);
  const wind = idle ? time * 4 : time * 13;
  stream(ctx, length, i => idle
    ? -Math.min(13, i * .78) + Math.sin(wind - i * .4)
    : Math.sin(wind - i * .35) * 1.65 - i * (fly ? .15 : .35 + .07*Math.sin(time*4)),
    (x, y, i) => {
      rect(ctx, fur.h, x, y, 1, 1);
      rect(ctx, i === length - 3 ? fur.w : fur.t, x, y + 1, 1, 1);
      rect(ctx, fur.d, x, y + 2, 1, 1);
    });
  ctx.restore();

  // Plant each supporting paw on the baseline, tuck the pair on a flip.
  for (const far of [true, false]) {
    if (!far) ctx.drawImage(catCoat, -20, -16 + drop);
    for (const front of [false, true]) {
      const side = front ? 1 : -1;
      let x = (front ? -1 : -17) + (far ? 5 : 0);
      let y = -6 - bob;
      if (run) {
        const phase = stride + (far ? Math.PI : 0) + (front ? 0 : 1.25);
        x += Math.round(Math.cos(phase) * (holstered ? 3 : 5));
        y -= Math.round(Math.max(0, 3 * Math.sin(phase)));
      } else if (pose === 'ko') {
        const kick = Math.round(2 * Math.sin(time * 18 + side + (far ? Math.PI : 0)));
        x += side * (5 + kick);
        y -= 2 + kick;
      } else if (!idle) {
        x += side * (turn ? -2 : far ? 3 : 5);
        y -= (fly ? 4 : turn ? 3 : 1) + (far ? 1 : 0);
      }
      if (stretch) {
        const reach = front ? (far ? 9 : 14) : (far ? -22 : -27);
        x = Math.round(x + (reach - x) * stretch);
        y = Math.round(y * (1 - stretch) - 6 * stretch - dash * (far ? 5 : 3));
      }
      // Angle the haunch towards its paw and blend it into the coat.
      const hip = front ? 2 : -14;
      const ankle = x + 3;
      const middle = Math.round((ankle + hip) / 2);
      const color = far ? fur.B : fur.C;
      for (let i = 0; i < 4; i++) {
        const dx = i < 2 ? hip : ankle;
        const radius = i === 0 ? 2 : 3;
        const left = Math.min(middle, dx) - radius;
        const width = Math.abs(middle - dx) + 2 * radius + 1;
        rect(ctx, ink, left, y - 2 + i, width, 2);
        rect(ctx, color, left + 1, y - 2 + i, width - 2, 1);
      }
      ctx.drawImage(far ? farFoot : catFoot, x, y);
      rect(ctx, color, x + 1, y, 4, 1);
    }
  }
  if (!holstered && slide) weapon(ctx, firing, true);
  ctx.drawImage(catScarf, -10 + lean, -15 + drop);
  ctx.save();
  ctx.translate(-11 + lean + Math.round(stretch * 6), -31 + Math.round(9 * slide + 3 * dash));
  catHead(ctx, time, pose);
  ctx.restore();
  if (!holstered && !slide) weapon(ctx, firing, true);
  ctx.drawImage(catBell, -4 + lean + Math.round(Math.sin(run ? stride : time*4)), -12 + drop);
  ctx.restore();
}

const dogFrame = layer(84, 36);
const catFrame = layer(90, 44);

// Pose timing comes from the runner, not from the display's refresh rate.
// Spin only while the automatic gun is off for a double jump. Land with a
// short compression and rebound, and follow the tangent of an easing ramp.
function actionPose(motion, pose) {
  const game = motion.game;
  if (!game) return motion;
  const t = game.time;
  const landing = (t - game.lastLand) / .23;
  const impact = game.grounded && landing >= 0 && landing < 1
    ? Math.sin(landing * Math.PI * 2) * (1-landing) * .68 : 0;
  const jump = (t - game.takeoff?.at) / .36;
  const flip = pose === 'jump' && game.takeoff?.double && game.takeoff.at > game.lastDash &&
    jump > 0 && jump < 1 && !game.diving;
  const turn = flip ? jump * jump * (3 - 2 * jump) : 0;
  let bank = 0;
  if (game.stairs) {
    const {start,end,from,to} = game.stairs;
    const k = Math.max(0,Math.min(1,(game.position - start)/(end - start)));
    bank = Math.sign(from-to) * .19 * 4*k*(1-k);
  }
  return {...motion, impact, turn, bank, holstered: motion.holstered || !!turn,
    firing: t - game.lastShot < .041};
}

// The collar is part of the articulated silhouette, including during a flip.
function collar(ctx, time, motion) {
  const x = -6 + Math.round(2 * Math.sin(time * 9));
  const y = -13 + Math.round((motion.slide || 0)*4);
  glow(ctx, x+4, y+2, 12, '#63fff56e');
  rect(ctx, '#067486', x-2, y, 10, 3);
  rect(ctx, '#70ffed', x-2, y, 10, 1);
  rect(ctx, ink, x+2, y+1, 5, 5);
  rect(ctx, '#ffbf3d', x+3, y+2, 3, 3);
  rect(ctx, '#ffffca', x+3, y+2, 2, 1);
  if (Math.cos(time * 4) > .8) glint(ctx, x+5, y+1, 1, '#fffdef');
}

// Turbo has its own silhouette: a diving sprinter with a forepaw cannon.
// Keep the muzzle and the scarf knot fixed while the hindquarters bank;
// the shot spawner is always 37px ahead at head height (floor − 10).
const turbine = catTile([
  '......########..########..####..',
  '..####lliillli##iiiiiiii##iigg##',
  '.#iaaaooyyyyggvviiggggggiiggggv#',
  '#vvgggvv####vvvggvvvvvvvvvvtttv#',
  '#gghhhhhhhhtttt##hhhhhhhhhthhhv#',
  '#vttdddddddvvvgggvvvvvvvvvvttdv#',
  '.#vvvggviigg#vvv##########vvvv##',
  '..####vvvvgv####..........####..',
  '......######....................'
]);
const turboFrame = layer(104,52);
function ease(value) {
  const t = Math.min(1, Math.max(0, value));
  return t*t*(3-2*t);
}
function raceFlight(ctx, time, motion, feline) {
  const game = motion.game;
  const left = game.target.end - game.position;
  const gone = game.target.length - left;
  const entering = 1-ease(gone/88), landing = 1-ease(left/93);
  const extend = ease(gone/58)*ease(left/62);
  const air = Math.sin(game.time*5), stride = game.position*.083;
  const bank = Math.sin(entering*Math.PI)-Math.sin(landing*Math.PI);
  const c = turboFrame;
  c.clearRect(0,0,104,52);
  c.save(); c.translate(60,46);
  const rise = Math.round(5*bank+air);
  const hip = Math.round(-14 - 6*extend);
  const back = -15+rise;
  // Distinct tail markings, pulled down by the air when pitching up.
  tail(c, hip, back + 3, feline, time, 'turbo', stride, 0, 1, rise);
  // Swing the hind feet apart and extend them to catch the next roof.
  for(const far of [1,0]) {
    const phase = stride + far*Math.PI;
    const heelX = hip + Math.round(4+4*Math.cos(phase)-extend*(10+3*Math.cos(phase*.5))) + far*4;
    const heelY = Math.round(-5+extend*(-6+rise-2*Math.sin(phase*.5))-far*2);
    const knee = hip + 8;
    for (let u=heelX;u<knee;u++) {
      const k=(u-heelX)/(knee-heelX);
      const y=Math.round((1-k)*heelY+k*(back+4));
      rect(c,ink,u,y,3,6);rect(c,far?colors.r:colors.o,u,y+1,3,4);
    }
    if(feline)c.drawImage(far?farFoot:catFoot,heelX-2,heelY-1);
    else sprite(c,far?rearPaw:paw,heelX-1,heelY);
  }
  // Stretch the back by a few pixels without resampling the head.
  c.save();c.translate(1,-11);c.rotate(Math.atan2(-rise,23));
  if(feline)c.drawImage(catCoat,hip,-6,8-hip,12);
  else {c.scale((6-hip)/19,1.1);sprite(c,body,-17,-5);}
  c.restore();
  // Wind catches the two scarf ends at slightly different frequencies.
  for (let n=1;n>=0;n--) {
    c.save(); c.translate(0,-18+n*3);
    const span = Math.min(Math.round(24+(n?14:27)*extend), ctx.canvas.width<280 ? 39 : 52);
    stream(c,span,i=>Math.sin(time*(n?12:15)-i*.24)*(1+i/span) +
      i/span*(rise*.85 - (n?6:10) - 2*Math.cos(time*6)),(x,y,i)=>{
        rect(c,n?colors.d:colors.t,x,y,1,3);
        rect(c,n?colors.t:colors.h,x,y,1,1);
        if(i===span-4||i===span-6)rect(c,colors.w,x,y,1,2);
        rect(c,n?fur.U:colors.d,x,y+2,1,1);
      });
    c.restore();
  }
  const look = Math.round(extend*7);
  const nod = Math.round(air*.8 - 2*bank+1);
  c.save();c.translate(look,feline?-30+nod:-29+nod);
  if(feline){
    c.translate(-9,0);catHead(c,time,'fly');
  } else {
    c.translate(-5,0);expression(c,0,0,time,'fly',1);
  }
  for(const x of feline?[5,18]:[6,16]) {
    const y=feline?4:5;
    const far=x>10;
    rect(c,ink,x,y+Number(far),3,1);rect(c,ink,x+2,y+Number(!far),2,1);
  }
  c.restore();
  c.drawImage(catScarf,look-11,-15+nod);
  c.drawImage(catBell,look-8,-11+nod);
  const shift=Number(motion.firing);
  c.drawImage(turbine,5-shift,-14);
  if(motion.firing) {
    rect(c,colors.a,35,-12,5,5);rect(c,colors.l,36,-11,6,3);rect(c,colors.w,36,-10,8,1);
  }
  // Front leg uncoils into a running stride before contact.
  const grip=Math.round(3+6*extend);
  const y = Math.round(-5-extend*5);
  rect(c,ink,-3,y,grip+5,6);rect(c,colors.o,-3,y+1,grip+5,4);
  rect(c,colors.s,-3,y+1,grip,1);rect(c,colors.r,-3,y+4,grip,1);
  rect(c,colors.e,grip-1,y+2,3,3);
  c.drawImage(feline?catPaw:catFoot,grip,y-1);
  if(motion.collar)collar(c,time,motion);
  c.restore();ctx.drawImage(c.canvas,-60,-46);
}

function companion(scene, center, floor, time, pose, scale, motion, feline) {
  motion = actionPose(motion, pose);
  const {speed = 0, impact = 0, turn = 0, bank = 0} = motion;
  const jumping = pose === 'jump';
  scene.save();
  scene.imageSmoothingEnabled = false;
  scene.translate(Math.round(center), Math.round(floor));
  if (motion.game?.boost && motion.game.target) {
    scene.scale(scale,scale);
    raceFlight(scene,time,motion,feline);
    scene.restore();
    return;
  }
  if (bank) scene.rotate(bank);
  const tuck = Math.sin(turn * Math.PI);
  scene.scale(scale * (1 + impact*.16 - tuck*.08), scale * (1 - impact*.24 - tuck*.1));
  if (jumping) {
    scene.translate(0, -16);
    scene.rotate(turn ? turn * Math.PI * 2 : Math.max(-.12, Math.min(.14, -speed * .0011)));
    scene.translate(0, 16);
  }
  const context = feline ? catFrame : dogFrame;
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  if (feline) {
    drawCat(context, time, pose, motion);
    scene.drawImage(context.canvas, -42, -40);
  } else {
    drawDog(context, time, pose, motion);
    scene.drawImage(context.canvas, -37, -33);
  }
  if (motion.collar) collar(scene, time, motion);
  scene.restore();
}

export function dog(scene, center, floor, time, pose, scale = 1, motion = {}) {
  companion(scene, center, floor, time, pose, scale, motion, false);
}

export function cat(scene, center, floor, time, pose, scale = 1, motion = {}) {
  companion(scene, center, floor, time, pose, scale, motion, true);
}

// Three toasted nuggets: bright upper planes, caramel sides, dark contact
// shadows. The entire pile fits a single HUD icon at native resolution.
const kibbleFrame = layer(18, 14);
sprite(kibbleFrame, [
  '.......####.......',
  '......#WWWY#......',
  '.....#WYYYCY#.....',
  '....#WYYTRYYC#....',
  '...##YYCCYYCC#....',
  '..#WW##CCCCTT###..',
  '.#WYCCC##T##YYCT#.',
  '#WCCRTTTC#YYCCCTT#',
  '#YCTTCCCT#YCTRCCT#',
  '#CTTTTTRR#CCTCCCT#',
  '.#TRRRRSS#TTTTTRR#',
  '.#RRRSSS##RRRRRS#.',
  '..######.#SSSSS#..',
  '.........######...'
], 0, 0, {
  '#': ink, W: '#fff4b4', Y: '#ffd260', C: '#ff9c31',
  T: '#df622a', R: '#ad3e21', S: '#772836'
});

const droneFrame = layer(23, 15);
sprite(droneFrame, [
  '...##.............##...',
  '.######..#####..######.',
  '...#g#.##iiiii##.#g#...',
  '..####igggggggggi####..',
  '.#igg#gv#######vg#ggi#.',
  '#ggvv#v##mmmmm##v#vvgg#',
  '#vkkv#v#mkwwkkm#v#vkkv#',
  '#vmmv#v#mkwykkm#v#vmmv#',
  '.####gv#mkkkkkm#vg####.',
  '..#a##vv#mmmmm#vv##a#..',
  '...y..#gv#####vg#..y...',
  '.......#ggvvvgg#.......',
  '......#v#######v#......',
  '.....#v#.......#v#.....',
  '.....##.........##.....'
], 0, 0);

export function drone(context, center, middle, damaged = false, hit = false, time) {
  const left = Math.round(center) - 11;
  const top = Math.round(middle) - 7;
  glow(context, center, middle, 16, '#ff413aaa');
  context.drawImage(droneFrame.canvas, left, top);
  // Keep the small HUD version frozen and untrimmed. On the course the
  // two fans sweep out of phase and the red eye tracks the player.
  if (time !== undefined) {
    for (const mount of [3,19]) {
      const phase = time * 15 + mount*.26;
      const x = left + mount;
      const span = 2 + Math.round(Math.abs(Math.sin(phase))*4);
      const flame = 2 + Math.round(Math.sin(phase*.72)) + Number(!!damaged);
      rect(context, '#90deff64', x-6, top+1, 13, 1);
      rect(context, ink, x-span, top, span*2 + 1, 1);
      rect(context, colors.i, x-span, top, 2, 1);
      rect(context, colors.w, x+span-1, top, 2, 1);
      rect(context, colors.a, x-1, top+10, 3, flame);
      rect(context, colors.l, x, top+10, 1, flame+1);
      rect(context, '#ffa53db3', x, top+13+flame, 1, 1);
    }
    const eye = left + 10 + Math.round(Math.sin(time*4));
    rect(context, colors.k, left+9, top+6, 5, 3);
    rect(context, colors.w, eye, top+6, 2, 2);
  }
  if (damaged) {
    rect(context, colors.k, left + 7, top + 3, 8, 1);
    rect(context, colors.a, left + 9, top + 6, 5, 3);
  }
  if (hit) glint(context, left + 7, top + 6, 3, colors.w);
}

const cheeseFrame = layer(17, 14);
sprite(cheeseFrame, [
  '..........####...',
  '........##llly#..',
  '......##lllyyy#..',
  '....##llyybayyy#.',
  '..##llyyyyayyyy#.',
  '.#llyyyyyyyyyyyy#',
  '#lllllllllllllll#',
  '#yyyyyyyyyyyaayy#',
  '#yyybaayyaaybbyy#',
  '#ayybbayyyyyyyyy#',
  '#ayyyyyyyyybaayy#',
  '#aaaaabaaaabbaaa#',
  '#bbbbbbbbbbbbbbb#',
  '.###############.'
], 0, 0);

export function cheese(context, column, row, time) {
  glow(context, column, row, 21, '#ff3e24dd');
  rect(context, '#ff4d3099', column, row - 2, 23, 4);
  rect(context, '#ffdf85', column, row - 1, 17, 2);
  context.save();
  context.translate(Math.round(column), Math.round(row));
  context.rotate(-Math.sin(time * 14) * .18);
  context.drawImage(cheeseFrame.canvas, -8, -7);
  context.restore();
}

export function tracer(context, center, middle) {
  rect(context, '#fa762780', center - 16, middle, 15, 1);
  rect(context, '#e04e21', center - 8, middle - 1, 8, 3);
  rect(context, '#ffc33e', center - 10, middle, 11, 1);
  rect(context, '#fff7be', center - 6, middle, 7, 1);
}

export function kibble(context, center, middle, phase, scale = 1) {
  context.save();
  context.imageSmoothingEnabled = false;
  context.translate(Math.round(center), Math.round(middle));
  context.scale(scale, scale);
  if (phase !== undefined) {
    // Floating one pixel preserves the real pickup height. A tiny four-ray
    // glint travels around the pile instead of flashing the whole sprite.
    context.translate(0, Math.round(1.35 * Math.sin(phase)));
    const gleam = Math.sin(phase*1.25);
    glow(context, 0, 0, 14 + 2*gleam, '#ffc34283');
    if (gleam > .3) glint(context, -7, Math.round(-5+2*Math.cos(phase*1.25)), gleam > .88 ? 2 : 1, '#fffad1');
    if (gleam < -.35) glint(context, 7, -5, 1, '#fffad1');
  }
  context.drawImage(kibbleFrame.canvas, -9, -7);
  context.restore();
}
