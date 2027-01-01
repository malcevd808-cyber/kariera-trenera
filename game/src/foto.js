'use strict';
// ---------- photos of the matches: the game takes a picture of a goal while the 3D match goes on and shows it in the news,
// after the match and in the album of the museum. Kept on the device under 'mp:', at most PHN of them, never in the save ----------
const PHN = 24;
const MPH = {
  L: new Map(), // key: { u: address of the picture, ...what is on it }
  ok: 0,
  key: f => `mp:${f.d}-${f.h}-${f.a}-${G.u.club}`,
  async load() {
    if (this.ok) return;
    this.ok = 1;
    try {
      const K = (await DBX.keys('mp:')) || [];
      for (const k of K) {
        const o = await DBX.get(k);
        if (o && o.b) this.L.set(k, { ...o, b: null, u: URL.createObjectURL(o.b) });
      }
    } catch (e) {
      console.warn('foto', e.message);
    }
  },
  of(f) {
    return f && G ? this.L.get(this.key(f)) : null;
  },
  // the place of a photographer near a player: low, in front of him, where nobody stands in the way
  spot(S, f) {
    const L = S.figs.filter(o => o !== f && o.on);
    let best = null;
    for (const da of [0.35, -0.35, 0.8, -0.8, 1.3, -1.3])
      for (const r of [5.2, 6.6]) {
        const s = Math.sin(f.yaw + da),
          k = Math.cos(f.yaw + da),
          x = f.x + s * r,
          z = f.z + k * r;
        if (Math.abs(x) > 58 || Math.abs(z) > 38) continue;
        // how far the nearest man is from the line between the lens and the player
        let m = 9;
        for (const o of L) {
          const u = (o.x - f.x) * s + (o.z - f.z) * k;
          if (u > 0.2)
            m = Math.min(
              m,
              Math.hypot(o.x - f.x - s * Math.min(u, r + 1), o.z - f.z - k * Math.min(u, r + 1))
            );
        }
        const v = Math.min(m, 1.6) - Math.abs(da) * 0.35 - r * 0.02;
        if (!best || v > best.v) best = { v, x, z, r, s, k };
      }
    return best;
  },
  // the picture itself: the player is sharp, what is behind him is out of focus. One extra frame for the far part, two for
  // the near one: the difference of black and white behind it gives its edge
  shoot(S, f) {
    const cv = S.r.domElement,
      c = S.c,
      p = this.spot(S, f),
      W = 960,
      H = 600,
      mk = () => {
        const e = document.createElement('canvas');
        e.width = W;
        e.height = H;
        return e.getContext('2d', { willReadFrequently: true });
      },
      z = Math.min(cv.width / W, cv.height / H),
      put = (x, b) => {
        x.filter = b || 'none';
        x.drawImage(cv, (cv.width - W * z) / 2, (cv.height - H * z) / 2, W * z, H * z, 0, 0, W, H);
        x.filter = 'none';
      },
      O = mk();
    if (!p) return (put(O), O);
    const K = [c.position.clone(), c.quaternion.clone(), c.fov, c.near, c.far, S.s.background],
      set = (n, fr) => {
        c.near = n;
        c.far = fr;
        c.updateProjectionMatrix();
        c.updateMatrixWorld(true);
        S.render(0, 1);
      },
      B = mk(),
      A = mk();
    c.position.set(p.x, 0.7, p.z);
    c.fov = 25;
    c.lookAt(f.x - p.k * 0.35, 1.18, f.z + p.s * 0.35);
    set(p.r + 1.7, 600);
    // the edge is taken wider than the picture: a blur is thin at the border
    O.filter = 'blur(9px)';
    O.drawImage(cv, (cv.width - W * z) / 2, (cv.height - H * z) / 2, W * z, H * z, -24, -15, W + 48, H + 30);
    O.filter = 'none';
    S.s.background = null;
    S.r.setClearColor(0, 1);
    set(0.1, p.r + 1.7);
    put(B);
    S.r.setClearColor(0xffffff, 1);
    set(0.1, p.r + 1.7);
    put(A);
    S.r.setClearColor(0, 1);
    S.s.background = K[5];
    c.position.copy(K[0]);
    c.quaternion.copy(K[1]);
    c.fov = K[2];
    set(K[3], K[4]);
    const b = B.getImageData(0, 0, W, H),
      a = A.getImageData(0, 0, W, H).data,
      q = b.data;
    for (let i = 0; i < q.length; i += 4) {
      const v = 255 - (a[i] + a[i + 1] + a[i + 2] - q[i] - q[i + 1] - q[i + 2]) / 3,
        al = v < 14 ? 0 : v > 250 ? 255 : v,
        n = al ? 255 / al : 0;
      q[i] *= n;
      q[i + 1] *= n;
      q[i + 2] *= n;
      q[i + 3] = al;
    }
    B.putImageData(b, 0, 0);
    O.drawImage(B.canvas, 0, 0);
    return O;
  },
  // S: the 3D match right after a frame was drawn, i: whose goal, us: our side
  take(S, f, m, g) {
    try {
      const us = m.usr,
        k = this.key(f),
        o = this.L.get(k);
      // our goal is dearer than theirs, of ours the last one stays
      if (o && o.my && g.i !== us) return;
      const W = 960,
        H = 600,
        A = S.fig(g.id),
        s = A && A.on ? this.shoot(S, A).canvas : S.r.domElement,
        c = document.createElement('canvas'),
        x = c.getContext('2d'),
        z = Math.min(s.width / W, s.height / H),
        w = W * z,
        h = H * z;
      c.width = W;
      c.height = H;
      x.filter = 'contrast(1.16) saturate(0.94) brightness(1.03)';
      x.drawImage(s, (s.width - w) / 2, (s.height - h) / 2, w, h, 0, 0, W, H);
      x.filter = 'none';
      const v = x.createRadialGradient(W / 2, H * 0.46, H * 0.36, W / 2, H / 2, W * 0.62);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(0,0,0,.42)');
      x.fillStyle = v;
      x.fillRect(0, 0, W, H);
      const q = {
        d: f.d,
        h: f.h,
        a: f.a,
        k: f.k,
        n: g.a ? g.a.nm : '',
        s: m.s.join(':'),
        m: m.mi(),
        my: g.i === us ? 1 : 0,
      };
      c.toBlob(
        b => {
          if (!b) return;
          if (o) URL.revokeObjectURL(o.u);
          this.L.delete(k);
          this.L.set(k, { ...q, u: URL.createObjectURL(b) });
          DBX.set(k, { ...q, b }).catch(() => 0);
          // the oldest go away
          const L = [...this.L].sort((x, y) => x[1].d - y[1].d);
          while (L.length > PHN) {
            const [z, e] = L.shift();
            URL.revokeObjectURL(e.u);
            this.L.delete(z);
            DBX.del(z).catch(() => 0);
          }
        },
        'image/webp',
        0.84
      );
    } catch (e) {
      console.warn('foto', e.message);
    }
  },
};
{
  const t = setInterval(() => {
    if (!DBX.d) return;
    clearInterval(t);
    MPH.load();
  }, 400);
}
// ---------- the news ----------
{
  const o = fdPic;
  fdPic = p => {
    const h = o(p),
      f = p.f != null && G.fx[p.f],
      q = f && f.s && MPH.of(f);
    if (!q || (p.c || []).length < 2) return h;
    return h.replace(
      /<span class="nw-i">.*?<\/span>/,
      `<span class="nw-i ph"><img src="${q.u}" alt="" decoding="async"><i></i></span>`
    );
  };
}
// ---------- after the match: the picture of the goal to the left of the score ----------
{
  const o = uPage;
  uPage = x => {
    if (cur().s === 'post' && x.cls === 'u-pst i') {
      const f = G.fx[cur().a.f],
        q = f && MPH.of(f);
      if (q) {
        x.cls += ' fo';
        x.back = `<div class="ph-b"><img src="${q.u}" alt=""></div>${x.back || ''}`;
        x.b = x.b.replace(
          '<div class="u-psb">',
          `<div class="u-psb"><p class="ph-n">Фото: ${esc(q.n)}, ${q.m}′</p>`
        );
      }
    }
    return o(x);
  };
}
// ---------- the album in the museum ----------
MZ.ph = () => {
  const L = [...MPH.L.values()].filter(q => C(q.h) && C(q.a)).sort((a, b) => b.d - a.d);
  return `<b class="wd">Фото с матчей</b>${
    L.length
      ? `<div class="sc ph-g" data-k="phg">${L.map(q => `<figure><img src="${q.u}" alt="" loading="lazy"><figcaption><b>${esc(q.n)}, ${q.m}′</b><small>${esc(cn(q.h))} ${q.s} ${esc(cn(q.a))}, ${fd(q.d)}</small></figcaption></figure>`).join('')}</div>`
      : '<p>Здесь появятся снимки голов из матчей, которые вы смотрели в 3D.</p>'
  }`;
};
{
  const o = uPage;
  uPage = x => {
    if (cur().s === 'muz' && x.tabs) {
      x.tabs.push(['Фото', 'mzT:ph', U.mz === 'ph']);
      if (U.mz === 'ph') x.b = x.b.replace('kb-card mz-k', 'kb-card mz-k ph');
    }
    return o(x);
  };
}
