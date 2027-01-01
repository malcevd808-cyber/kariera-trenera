'use strict';
// ---------- the shirt of real cloth on the page «Форма» (5.9): a sheet with the drawing of the kit is laid on the cloth of art/mayka.py, TRX.Mayka shows it.
// The crest is the one the owner has loaded himself on the device (CR), else the drawn one of the game ----------
const MK = { mv: 0, S: null, i: 0, gk: 0, t: 0, img: {} };
// the sheet in centimetres 128 x 104: front, back, sleeves, collar, leaf of the polo collar. The same places stand in art/mayka.py
const MKA = { f: [31, 1, 62, 76], b: [95, 1, 62, 76], l: [22, 78], r: [68, 78] };
const MKU = 0.262; // centimetres in a unit of the drawing (fmDraw)
// the crest as a picture: loaded by the owner or the drawn one
async function mkCrest(c) {
  const k = crKey(c),
    L = CRI[k] && CRI[k].naturalWidth ? CRI[k] : null;
  if (L) return L;
  if (MK.img[k]) return MK.img[k];
  const h = badge(c);
  let u = '';
  if (/^<svg/.test(h)) {
    const e = document.createElement('div');
    e.innerHTML = h;
    const s = e.firstChild;
    s.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    s.setAttribute('width', 256);
    s.setAttribute('height', 256);
    u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
  } else u = (h.match(/src="([^"]+)"/) || [])[1];
  if (!u) return null;
  try {
    const i = new Image();
    await new Promise((r, j) => {
      i.onload = r;
      i.onerror = j;
      i.src = u;
    });
    return (MK.img[k] = i);
  } catch (e) {
    return null;
  }
}
function mkSheet(k, c, no, nm, cr, q = 16) {
  const e = document.createElement('canvas');
  e.width = 128 * q;
  e.height = 104 * q;
  const x = e.getContext('2d'),
    at = (X, Y, w, h, f) => {
      x.save();
      x.beginPath();
      x.rect(X * q, Y * q, w * q, h * q);
      x.clip();
      f();
      x.restore();
    },
    body = (p, f) =>
      at(MKA[p][0] - 31, 0, 62, 77, () => {
        x.translate(MKA[p][0] * q, MKA[p][1] * q);
        x.scale(MKU * q, MKU * q);
        fmDraw(x, k);
        if (k.sd) for (const m of [-1, 1]) fmB(x, m < 0 ? -140 : 84, 84, 56, 240, (x.fillStyle = k.sd));
        f();
      }),
    U = k.uc,
    // trim at the shoulder seam, in centimetres of the panel
    trim = p => {
      if (!k.u) return;
      at(MKA[p][0] - 31, 0, 62, 77, () => {
        x.translate(MKA[p][0] * q, MKA[p][1] * q);
        x.scale(q, q);
        x.fillStyle = x.strokeStyle = U;
        for (const m of [-1, 1]) {
          const L = (P, w) => {
            x.beginPath();
            P.forEach(([X, Y], i) => x[i ? 'lineTo' : 'moveTo'](m * X, Y));
            x.lineWidth = w;
            x.stroke();
          };
          if (k.u === 'st')
            for (const d of [1, 3.6])
              L(
                [
                  [9.6, 0.2 + d],
                  [25, 5.6 + d],
                ],
                1.35
              );
          else if (k.u === 'pi')
            L(
              [
                [9, 2],
                [17, 10],
                [22, 19],
                [28, 28],
              ],
              0.9
            );
          else if (k.u === 'sh') {
            x.beginPath();
            [
              [9, -1],
              [26, -1],
              [26, 16],
              [18, 11],
              [9.5, 3],
            ].forEach(([X, Y], i) => x[i ? 'lineTo' : 'moveTo'](m * X, Y));
            x.fill();
          } else if (k.u === 'yk') {
            x.beginPath();
            [
              [0, -1],
              [28, -1],
              [28, 15],
              [0, 11],
            ].forEach(([X, Y], i) => x[i ? 'lineTo' : 'moveTo'](m * X, Y));
            x.fill();
          }
        }
      });
    };
  x.fillStyle = k.c;
  x.fillRect(0, 0, e.width, e.height);
  body('f', () => {
    fmAds(x, k, 0, 0, 1, 1, 0);
  });
  trim('f');
  body('b', () => {});
  trim('b');
  at(64, 0, 64, 77, () => {
    x.translate(MKA.b[0] * q, MKA.b[1] * q);
    x.scale(MKU * q, MKU * q);
    fmNum(x, k, no, nm, 1);
  });
  // the crest on the left side of the chest
  if (cr) {
    const s = 7.6,
      w = cr.naturalWidth || 1,
      h = cr.naturalHeight || 1,
      z = s / Math.max(w, h);
    x.imageSmoothingQuality = 'high';
    x.drawImage(
      cr,
      (MKA.f[0] + 9.8 - (w * z) / 2) * q,
      (MKA.f[1] + 18.5 - (h * z) / 2) * q,
      w * z * q,
      h * z * q
    );
  }
  // sleeves: the top in the middle, the front half to the right on the left sleeve of the player
  for (const [p, L] of [
    ['l', 1],
    ['r', 0],
  ])
    at(MKA[p][0] - 22.5, 77.6, 45, 26, () => {
      x.translate(MKA[p][0] * q, MKA[p][1] * q);
      x.save();
      x.scale(MKU * q, MKU * q);
      fmDraw(x, fmSlv(k, L), 1);
      x.restore();
      x.scale(q, q);
      if (k.u === 'st') {
        x.fillStyle = U;
        for (const d of [-3.4, 2.05]) x.fillRect(d, -1, 1.35, 30);
      }
      if (k.u === 'sh') {
        x.fillStyle = U;
        x.beginPath();
        x.ellipse(0, 0, 9, 13, 0, 0, 7);
        x.fill();
      }
      // the cuff, two colours when there are two
      x.fillStyle = k.cu;
      x.fillRect(-23, 21.1, 46, 4);
      if (k.u === 'cf' || cdist(k.cu, k.sl) > 60) {
        x.fillStyle = k.u === 'cf' ? U : cdist(k.b, k.cu) > 60 ? k.b : k.sl;
        x.fillRect(-23, 21.9, 46, 0.55);
      }
      if (k.sv && typeof spLogo === 'function') spLogo(x, k.sv, 0, 14.5, 9, 4, k.n, 1);
    });
  // the collar and the leaf of the polo
  x.fillStyle = k.cc;
  x.fillRect(91 * q, 78 * q, 37 * q, 26 * q);
  const l2 = [k.uc, k.cu, k.b, k.c].find(z => z && cdist(z, k.cc) > 60);
  if (l2 && k.co !== 'm') {
    x.fillStyle = l2;
    if (k.co === 'd') x.fillRect(91 * q, 82.6 * q, 37 * q, 0.9 * q);
    if (k.co === 'p') for (const y of [98.2, 99.8]) x.fillRect(91 * q, y * q, 37 * q, 0.55 * q);
  }
  // V-neck: the front part of the round collar goes away (the strip begins at the left shoulder and runs over the chest)
  if (k.co === 'v' || k.co === 'c') x.clearRect(93.4 * q, 78 * q, 17.6 * q, 9 * q);
  // the front of the round collar and the wedge of the panel are cut out, the ribbon runs along the cut
  if (k.co === 'v' || k.co === 'c') {
    x.save();
    x.translate(MKA.f[0] * q, MKA.f[1] * q);
    x.scale(q, q);
    x.lineJoin = 'miter';
    x.beginPath();
    x.moveTo(-9.6, 2.2);
    x.lineTo(0, 17.5);
    x.lineTo(9.6, 2.2);
    x.lineWidth = 3.4;
    x.strokeStyle = k.cc;
    x.stroke();
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    x.moveTo(-9.6, 0);
    x.lineTo(0, 15.4);
    x.lineTo(9.6, 0);
    x.lineTo(9.6, -2);
    x.lineTo(-9.6, -2);
    x.fill();
    x.restore();
  }
  if (k.co === 'h' || k.co === 'p') {
    // the placket with buttons
    x.save();
    x.translate(MKA.f[0] * q, MKA.f[1] * q);
    x.scale(q, q);
    x.fillStyle = mixc(k.c, lum(k.c) > 0.3 ? '#000000' : '#FFFFFF', 0.06);
    x.fillRect(-1.5, 9, 3, 11);
    x.strokeStyle = lum(k.c) > 0.3 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.2)';
    x.lineWidth = 0.12;
    x.strokeRect(-1.5, 9, 3, 11);
    for (const y of [11.5, 15]) {
      x.beginPath();
      x.arc(0, y, 0.5, 0, 7);
      x.fillStyle = cdist(k.cc, k.c) > 60 ? k.cc : fmIn(k.c);
      x.fill();
    }
    x.restore();
  }
  return e;
}

// ---------- the stage: one canvas for the page of the kits and for the editor ----------
const mkOn = () => typeof TRX_NO === 'undefined' && SET.p3 !== 0 && !MK.bad;
function mkFree() {
  const S = MK.S;
  cancelAnimationFrame(MK.r);
  MK.r = 0;
  MK.S = null;
  MK.sg = '';
  MK.job = null;
  if (!S) return;
  S.cv.remove();
  S.free();
}
function mkSize() {
  const S = MK.S,
    b = S.cv.parentNode;
  if (!b || !b.clientWidth) return;
  // the canvas is larger than its place, so that a shirt looked at closely is not cut off
  const B = [
    b.clientWidth,
    b.clientHeight,
    S.cv.offsetLeft,
    S.cv.offsetTop,
    S.cv.offsetWidth,
    S.cv.offsetHeight,
  ].join();
  if (B !== S.bx) {
    S.bx = B;
    S.size(...B.split(',').map(Number));
  }
}
function mkLoop(t) {
  const S = MK.S;
  MK.r = 0;
  if (!S) return;
  if (!$('#mkC')) return mkFree();
  MK.r = requestAnimationFrame(mkLoop);
  if (document.hidden || t - MK.l < 15) return;
  const d = Math.min(0.05, (t - MK.l) / 1000);
  MK.l = t;
  // by itself the shirt sways a little so that the folds play, the finger turns it all the way round
  if (MK.to != null) {
    S.a += (MK.to - S.a) * Math.min(1, d * 6);
    if (Math.abs(MK.to - S.a) < 0.01) {
      MK.a0 = MK.to;
      MK.to = null;
      MK.t0 = t;
    }
  } else if (!MK.dn) {
    if (Math.abs(S.v) > 0.05) {
      S.step(d);
      S.v *= Math.exp(-d * 2.4);
      MK.a0 = S.a;
      MK.t0 = t;
    } else S.a = MK.a0 + Math.sin((t - MK.t0) / 2600) * 0.42 * Math.min(1, (t - MK.t0) / 2000);
  }
  S.z += ((MK.zm ? 2.5 : 1) - S.z) * Math.min(1, d * 5);
  S.y = ((S.z - 1) / 1.5) * 0.17;
  mkSize();
  S.draw();
}
// the kit k of the club c on the shirt inside #mkC
async function mkShow(c, k) {
  const b = $('#mkC');
  if (!b) return;
  try {
    if (!MK.S) {
      if (!MK.job)
        MK.job = (async () => {
          await kitBase();
          await trxLib();
          const cv = document.createElement('canvas'),
            S = new TRX.Mayka(cv);
          S.cv = cv;
          await S.load('img/mayka/r.bin');
          MK.S = S;
          MK.a0 = -0.5;
          MK.t0 = MK.l = performance.now();
          MK.zm = 0;
          cv.onpointerdown = e => {
            MK.dn = [e.clientX, performance.now()];
            MK.to = null;
            MK.mv = 0;
            S.v = 0;
            try {
              cv.setPointerCapture(e.pointerId);
            } catch (z) {}
          };
          cv.onpointermove = e => {
            if (!MK.dn) return;
            const n = performance.now(),
              x = ((e.clientX - MK.dn[0]) / Math.max(200, S.w)) * 4.2;
            MK.mv += Math.abs(e.clientX - MK.dn[0]);
            S.a += x;
            S.v = S.v * 0.6 + (x / Math.max(0.008, (n - MK.dn[1]) / 1000)) * 0.4;
            S.v = clamp(S.v, -9, 9);
            MK.dn = [e.clientX, n];
          };
          cv.onpointerup = cv.onpointercancel = () => {
            if (MK.dn && performance.now() - MK.dn[1] > 90) S.v = 0;
            const tap = MK.dn && MK.mv < 8;
            MK.dn = null;
            MK.a0 = S.a;
            MK.t0 = performance.now();
            // a touch without a movement shows the other side
            if (tap) ACT.mkB();
          };
        })();
      await MK.job;
    }
    const e = $('#mkC'),
      S = MK.S;
    if (!e || !S) return S && mkFree();
    if (S.cv.parentNode !== e) e.appendChild(S.cv);
    const [no, nm] = fmStar(c),
      cr = await mkCrest(c),
      sg = [k.sg, crKey(c), cr && cr.src.length, no, nm].join('|');
    if (MK.S !== S) return;
    if (MK.sg !== sg) {
      MK.sg = sg;
      S.set(mkSheet(k, c, no, nm, cr, TBL() ? 16 : 10), k.co === 'p');
    }
    mkSize();
    S.draw();
    requestAnimationFrame(() => S.cv.classList.add('on'));
    if (!MK.r) MK.r = requestAnimationFrame(mkLoop);
  } catch (x) {
    // no WebGL or no file: the drawn people in the kit stay
    console.warn('футболка: ' + (x && x.message));
    mkFree();
    MK.bad = 1;
    if (cur().s === 'forma' || cur().s === 'formae') render();
  }
}
const mkKit = (c, i) => (i > 2 ? fmOk(GKK(c)) : fmKits(c)[i]);
ACT.mkK = i => {
  MK.i = +i;
  render();
};
ACT.mkB = () => {
  const S = MK.S;
  if (!S) return;
  // to the back or to the chest by the short way
  const b = Math.cos(S.a) > 0,
    n = Math.round((S.a - (b ? Math.PI : 0)) / (2 * Math.PI));
  MK.to = n * 2 * Math.PI + (b ? Math.PI : 0) + (b ? 0.25 : -0.45);
  S.v = 0;
};
ACT.mkZ = () => {
  MK.zm = MK.zm ? 0 : 1;
  const e = $('#mkZ');
  if (e) e.textContent = MK.zm ? 'Целиком' : 'Ближе';
};
{
  const f = SCR.forma,
    af = f.after,
    e = SCR.formae,
    ae = e.after;
  SCR.forma = a => {
    if (!mkOn()) return f(a);
    const c = fmFrom(a),
      i = clamp(MK.i, 0, 3);
    return uPage({
      ...fmPg(c),
      k: 'forma',
      cls: 'mk-pg',
      b: `<div class="mk-l">${[...FMNM, 'Вратарь']
        .map((n, j) => {
          const k = mkKit(c, j);
          return `<button class="mk-k ${i === j ? 'on' : ''}" data-a="mkK:${j}"><img alt="" src="${fmIcon(k, 120)}"><b>${n}</b></button>`;
        })
        .join(
          ''
        )}</div><div class="mk-c" id="mkC"></div><div class="mk-a"><button data-a="mkZ" id="mkZ">${MK.zm ? 'Целиком' : 'Ближе'}</button>${i < 3 ? `<button class="w" data-a="fmEd:${c.i}:${i}">Изменить</button>` : ''}</div>`,
      foot: [['B', 'Назад', 'back']],
    });
  };
  SCR.forma.after = a => {
    if (!mkOn()) return af(a);
    const c = fmFrom(a);
    mkShow(c, mkKit(c, clamp(MK.i, 0, 3)));
  };
  SCR.formae = a => {
    const h = e(a),
      c = fmFrom(a);
    // with a picture of the owner the flat view stays: there it is moved by a finger
    if (!mkOn() || FMI[fmIk(c, FE.i)]) return h;
    return h.replace(/<div class="fm-big">.*?<\/div>/, '<div class="fm-big mk-c" id="mkC"></div>');
  };
  SCR.formae.after = a => {
    if (!$('#mkC')) return ae(a);
    const c = fmFrom(a);
    MK.i = FE.i;
    MK.zm = 0;
    mkShow(c, fmKits(c)[FE.i]);
  };
}
