'use strict';
// ---------- living portraits: the big player of a page breathes, blinks, looks around, follows the finger and nods when touched.
// One at a time, over the ready still picture and in the same studio, so there is no second 3D context.
// The still picture stays below: while the living one is being built, when a 3D scene takes the video card and on a weak device ----------
const LV = {
  h: null, // the living man { step, act, end }
  box: null,
  cv: null,
  n: 0,
  look: { on: 0, x: 0, y: 0 },
  slow: 0,
  bad: 0,
  ok: () => SET.lvp !== 0 && SET.p3 !== 0 && OBH.use() && LV.slow < 3,
  off() {
    this.n++;
    cancelAnimationFrame(this.raf);
    const h = this.h,
      c = this.cv;
    this.h = this.box = this.cv = null;
    if (c) c.remove();
    if (h) {
      try {
        h.end();
      } catch (e) {}
      // the studio may rest again
      clearTimeout(OBH.tm);
      OBH.tm = setTimeout(() => !LV.h && !OBH.run && OBH.stop(), 45000);
    }
  },
  // is there anything on top of the page or a 3D scene
  busy: () => OB.busy() || ADV.on || !!document.querySelector('.modal,.zd-v') || document.hidden,
  async go(box, p, col, bk) {
    const n = ++this.n;
    await obWait(450);
    // the still portrait first, and nothing else to draw
    for (let i = 0; i < 80; i++) {
      if (n !== this.n || !box.isConnected) return;
      if (!OBH.run && !this.busy() && box.querySelector('canvas')) break;
      await obWait(150);
    }
    const r = box.getBoundingClientRect();
    if (n !== this.n || !box.isConnected || !this.ok() || OBH.run || this.busy() || r.width < 90) return;
    try {
      const c = uKc(p),
        o = uHo(p, 0),
        z = 'h',
        b = obModel(p, obOf(p)),
        [K, S] = await Promise.all([OB.kit(), OBH.studio()]);
      if (S && n !== this.n && cur().s === 'match') OBH.stop();
      if (!S || n !== this.n) return;
      await kitBase();
      const k = obKitOf(c, o),
        kit = {
          key: 'lv',
          cv: () => {
            const q = obSheet(b.sk, k, {
              no: '',
              nm: '',
              z: 1,
              fo: 0.3,
              nt: 1,
              ge: obGear(b, { cap: 0 }) || undefined,
            });
            if (c.ab) drawBadge(q.getContext('2d'), c, 568, 615, 44);
            return q;
          },
        },
        W = Math.round(clamp(r.width * Math.min(devicePixelRatio || 1, 2), 300, 820)),
        // portraits of the lists wait while the man is being built
        job = (OBH.dr || Promise.resolve()).then(() =>
          n === this.n && !OB.busy() ? S.alive(K, b, kit, { ...BUV[z], z: 1024 }, W, W) : null
        );
      OBH.dr = job.catch(() => 0);
      const h = await job;
      if (!h) return;
      if (n !== this.n || !box.isConnected || OBH.S !== S) return h.end();
      if (this.h) this.h.end();
      clearTimeout(OBH.tm);
      const cv = document.createElement('canvas');
      cv.width = cv.height = W;
      cv.className = 'lv-c';
      cv.style.opacity = 0;
      Object.assign(this, { h, box, cv, S, W, col: col || '', last: 0, sum: 0, cnt: 0, step: 33 });
      box.appendChild(cv);
      this.x = cv.getContext('2d');
      this.raf = requestAnimationFrame(t => this.loop(t, n));
    } catch (e) {
      console.warn('zhivye', e.message);
      this.slow++;
    }
  },
  loop(t, n) {
    if (n !== this.n || !this.h) return;
    const box = this.box;
    if (!box.isConnected || OBH.S !== this.S || OB.busy()) return this.off();
    this.raf = requestAnimationFrame(q => this.loop(q, n));
    // the lists draw their portraits in the same studio: they go first
    if (OBH.run || this.busy()) return void (this.last = t);
    const d = t - this.last;
    if (d < this.step - 4) return;
    this.last = t;
    const t0 = performance.now(),
      f = this.h.step(clamp(d, 0, 100) / 1000, this.look, this.W, this.W);
    if (!f) return;
    this.paint(f);
    if (this.cv.style.opacity === '0') {
      this.cv.style.opacity = 1;
      // the still one goes away, or its edges would be seen behind the moving man
      const s = [...box.children].filter(e => e !== this.cv && !e.classList.contains('u-ho'));
      setTimeout(() => n === this.n && s.forEach(e => (e.style.opacity = 0)), 230);
      this.still = s;
    }
    // too slow for this device: fewer frames, a smaller picture, and at last the still one again
    // no real video card: the still portrait is better than a jerking one
    if (performance.now() - t0 > 260 && ++this.bad > 2) {
      this.slow = 3;
      return this.rest();
    }
    this.sum += Math.max(performance.now() - t0, d > 200 ? 0 : d - this.step);
    if (++this.cnt === 24) {
      const a = this.sum / 24;
      this.sum = this.cnt = 0;
      if (a > 42) {
        if (this.W > 420) {
          this.W = Math.round(this.W * 0.7);
          this.cv.width = this.cv.height = this.W;
        } else if (this.step < 60) this.step = 66;
        else if (a > 120) {
          this.slow = 3;
          this.rest();
        }
      }
    }
  },
  // the same fading into the colour of the page as on the still portrait
  paint(f) {
    const x = this.x,
      W = this.W,
      col = this.col;
    x.globalCompositeOperation = 'copy';
    x.imageSmoothingQuality = 'high';
    x.drawImage(f, 0, 0, W, W);
    if (!col) return;
    if (this.gw !== W || this.gc !== col) {
      this.gw = W;
      this.gc = col;
      const a = (this.g1 = x.createLinearGradient(0, W * 0.5, 0, W));
      a.addColorStop(0, col + '00');
      a.addColorStop(0.42, col + 'B0');
      a.addColorStop(1, col + 'F5');
      const b = (this.g2 = x.createLinearGradient(0, W * 0.72, 0, W * 0.985));
      b.addColorStop(0, 'rgba(0,0,0,0)');
      b.addColorStop(1, '#000');
    }
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = this.g1;
    x.fillRect(0, W * 0.5, W, W * 0.5);
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = this.g2;
    x.fillRect(0, W * 0.72, W, W * 0.28);
  },
  // back to the still portrait
  rest() {
    (this.still || []).forEach(e => (e.style.opacity = ''));
    this.off();
  },
};
{
  const hero = uHero,
    stop = OBH.stop;
  uHero = async function (box, p, col = uSec(cur())[2], bk) {
    const live = box && p && LV.ok() && !bk && !obPic(p);
    // another man on the page: the living one leaves together with the old picture
    if (
      LV.box &&
      (LV.box === box || !LV.box.isConnected) &&
      !(LV.box === box && box.dataset.p === String(p && p.id))
    ) {
      const c = LV.cv;
      LV.cv = null;
      LV.off();
      if (c) {
        c.classList.add('u-ho');
        setTimeout(() => c.remove(), 210);
      }
    }
    const r = await hero(box, p, col, bk);
    // the page was left for a match while the portrait was being made: the video card is for the match
    if (box && p && !box.isConnected && cur().s === 'match')
      (OBH.dr || Promise.resolve()).then(() => cur().s === 'match' && !LV.h && OBH.stop());
    // two men on the page of a match: ours is alive
    if (
      live &&
      box.isConnected &&
      !(
        LV.h &&
        LV.box &&
        LV.box.isConnected &&
        LV.box !== box &&
        P(+LV.box.dataset.p) &&
        P(+LV.box.dataset.p).c === G.u.club
      )
    )
      LV.go(box, p, col, bk);
    return r;
  };
  OBH.stop = function () {
    if (LV.h) LV.rest();
    return stop.call(this);
  };
  // the finger: the man looks where it is, a touch on him brings a nod or a raised brow
  let tm = 0;
  addEventListener(
    'pointermove',
    e => {
      if (!LV.h) return;
      const r = LV.box.getBoundingClientRect();
      LV.look = {
        on: 1,
        x: clamp((e.clientX - r.left - r.width / 2) / (innerWidth * 0.45), -1, 1),
        y: clamp((e.clientY - r.top - r.height * 0.4) / (innerHeight * 0.5), -1, 1),
      };
      clearTimeout(tm);
      tm = setTimeout(() => (LV.look = { on: 0, x: 0, y: 0 }), 1600);
    },
    { passive: true }
  );
  addEventListener(
    'pointerdown',
    e => {
      if (!LV.h) return;
      const r = LV.box.getBoundingClientRect(),
        b = e.target.closest && e.target.closest('button,[data-a],input,a');
      if (
        !b &&
        e.clientX > r.left + r.width * 0.2 &&
        e.clientX < r.right - r.width * 0.2 &&
        e.clientY > r.top &&
        e.clientY < r.top + r.height * 0.8
      )
        LV.h.act((LV.k = !LV.k) ? 'nod' : 'look');
    },
    { passive: true }
  );
}
ACT.stLv = () => {
  SET.lvp = SET.lvp === 0 ? 1 : 0;
  LV.slow = 0;
  if (!SET.lvp) LV.rest();
  saveSet();
  render();
};
