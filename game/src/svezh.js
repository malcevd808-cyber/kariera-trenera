'use strict';
// ---------- the look of the interface: SET.th the theme, SET.fo 1 the wide letters of the headings. Loaded last.
// A theme gives four colours: the light in the corner, the base, the bottom (big players fade into it) and the accent ----------
const UTH = {
  gr: [
    'Графит',
    'Тёмная, спокойная, цвет клуба только в деталях',
    a => [mixc(a, '#14181C', 0.62), '#14181C', '#0C0F12', uAcc(a)],
  ],
  kl: [
    'Цвета клуба',
    'Яркий фон в цвете вашей команды',
    a => [a, mixc(a, '#05060C', 0.6), mixc(a, '#030408', 0.9), '#F4F2EA'],
  ],
  si: ['Синяя ночь', 'Глубокий синий, как вечерний эфир', a => ['#1D3B78', '#0F1A30', '#070C17', '#7FB2FF']],
  ze: [
    'Газон',
    'Тёмно-зелёная, как поле под прожекторами',
    a => ['#1F5A3B', '#0F2219', '#07110C', '#8FE0A8'],
  ],
  vi: ['Вишня', 'Тёмно-красная с тёплым светом', a => ['#6B1D2A', '#241014', '#10070A', '#FF9A8A']],
  ch: [
    'Чёрная',
    'Почти чёрный фон, меньше света от экрана',
    a => ['#1A1A1A', '#0B0B0B', '#050505', '#F4F2EA'],
  ],
};
const uThK = () => (UTH[SET.th] ? SET.th : 'gr');
{
  // section colours: every theme but «Цвета клуба» keeps one base everywhere
  uMix = a => UTH[uThK()][2](a);
}
function uThSet() {
  const e = document.documentElement;
  e.dataset.th = uThK();
  e.dataset.fo = SET.fo ? 'w' : 'n';
  UFT.clear();
}
uThSet();
// a small picture of a theme: the same layout in its colours
const uThP = k => {
  const s = UTH[k][2](uSolid(uClub()));
  return `<svg viewBox="0 0 160 100" aria-hidden="true"><defs><radialGradient id="th${k}" cx="1" cy="0" r="1"><stop stop-color="${s[0]}"/><stop offset="1" stop-color="${s[0]}" stop-opacity="0"/></radialGradient><linearGradient id="ti${k}" x2="0" y2="1"><stop stop-color="${s[1]}"/><stop offset="1" stop-color="${s[2]}"/></linearGradient></defs><rect width="160" height="100" fill="url(#ti${k})"/><rect width="160" height="100" fill="url(#th${k})"/><rect x="10" y="12" width="46" height="7" fill="#fff"/><rect x="10" y="26" width="62" height="48" fill="#fff" fill-opacity=".09"/><rect x="10" y="26" width="2" height="48" fill="${s[3]}"/><rect x="16" y="60" width="26" height="8" rx="1" fill="#F4F2EA"/><path d="M84 38h64M84 54h64M84 70h64" stroke="#fff" stroke-opacity=".2"/><path d="M84 31h30M84 47h38M84 63h24" stroke="#fff" stroke-opacity=".8" stroke-width="3"/><path d="M10 88h22" stroke="${s[3]}" stroke-width="3"/><path d="M44 88h16M72 88h16M100 88h16M128 88h16" stroke="#fff" stroke-opacity=".4" stroke-width="3"/></svg>`;
};
const uThB = () =>
  `<div class="th-g">${Object.keys(UTH)
    .map(
      k =>
        `<button class="th-c ${uThK() === k ? 'on' : ''}" data-a="uTh:${k}">${uThP(k)}<b>${UTH[k][0]}</b><small>${UTH[k][1]}</small></button>`
    )
    .join(
      ''
    )}</div><div class="th-f"><span><b>Буквы в заголовках</b><small>Узкие, как в спортивном эфире, или широкие</small></span>${uSeg(
    [
      [0, 'Узкие'],
      [1, 'Широкие'],
    ],
    'uFo',
    SET.fo ? 1 : 0
  )}</div>`;
USTT.unshift(['v', 'Вид']);
uSt.v = () =>
  [
    uThB(),
    TBL() &&
      uSel(
        'rl',
        'Меню разделов',
        SET.rl || 'b',
        [
          ['b', 'Внизу'],
          ['l', 'Сбоку слева'],
          ['r', 'Сбоку справа'],
        ],
        v => ACT.stS('rl', v)
      ),
    TBL() && uTg('stS:mn', 'Игрок на главном экране', SET.mn !== 0, 'Живой портрет рядом с матчем'),
    uTg('stS:me', 'Ваше фото в главном меню', SET.me),
  ].filter(Boolean);
ACT.uTh = k => {
  if (!UTH[k]) return;
  SET.th = k;
  uThSet();
  UH.clear();
  U.tb = '';
  saveSet();
  render();
};
ACT.uFo = v => {
  SET.fo = +v;
  uThSet();
  saveSet();
  render();
};
// the look is offered in the main menu too
ACT.uView = () => {
  uStT = 'v';
  go('set');
};
{
  const m = SCR.menu,
    a = m.after;
  SCR.menu = x =>
    m(x).replace(
      '<button data-a="go:set">Настройки</button>',
      '<button data-a="uView">Тема</button><button data-a="uSetG">Настройки</button>'
    );
  SCR.menu.after = a;
}
ACT.uSetG = () => {
  if (uStT === 'v') uStT = 'g';
  go('set');
};
// the settings are read later than this file: put the theme on when they come
{
  const f = applyTheme;
  applyTheme = () => {
    uThSet();
    f();
  };
}
