/*
 * Patch: a puppy that walks along the bottom of your site. Click him to talk with your AI assistant.
 * No dependencies.
 *
 *   <script src="patch.js"></script>
 *   <script>PatchPet.create({ api: '/api/assistant', answers: [...] });</script>
 *
 * name      shown in the chat                         colors   [accent, second colour]
 * size      width in px                               lines    what it says while walking around
 * coat      fur colour, such as '#e8a552'                glasses  true or false
 * resume    { label, onOpen }: he carries a rolled resume. Clicking it calls onOpen; call patch.returnResume() when it closes.
 * greeting  first message in the chat
 * answers   [{ q: 'button text', keys: 'extra words to match', a: 'reply' }]
 * api       your assistant server (see server.js). Without it, or if it is down, the written answers are used.
 *           Never put an API key in this file or in your page: visitors can read it.
 *
 * const patch = PatchPet.create({...}); patch.open(); patch.talk(); patch.say('Hello'); patch.treat(); patch.nap(true); patch.destroy();
 */
(() => {
  const DEFAULTS = {
    look: 'orb', name: 'Nova', photo: '', colors: ['#2fc8ff', '#ff5c8a'],
    human: { skin: '#d99a6c', hair: 'short', hairColor: '#2a1c17', outfit: 'blazer', glasses: false, beard: false },
    greeting: 'Hello. Ask me anything about this portfolio.',
    answers: [], fallback: "I don't have an answer for that yet. Try one of the questions below.", api: '',
  };
  const TAU = Math.PI * 2;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const shade = (h, k) => css(mix(rgb(h), k < 0 ? [20, 10, 25] : [255, 255, 255], Math.abs(k)));
  const WHITE = [255, 255, 255];

  /* ---------- Illustrated person ---------- */
  function person(h, colors) {
    const s = h.skin, sd = shade(s, -.2), hc = h.hairColor, hl = shade(hc, .16);
    const cap = `<path fill="${hc}" d="M66 86C58 46 80 32 104 33c28 0 40 22 31 53-2-12-6-20-13-25-14 5-32 3-43-3-6 6-10 15-13 28z"/><path fill="${hl}" d="M82 45c12-8 30-8 40 2-12-4-27-4-40-2z"/>`;
    const parted = `<path fill="${hc}" d="M65 92C59 52 80 36 100 38c20-2 41 14 35 54-2-20-14-32-33-40-20 8-34 20-37 40z"/><path fill="${hl}" d="M76 58c5-8 12-12 21-13-8 4-15 8-21 13z"/>`;
    const curls = [[70, 66, 12], [73, 52, 13], [86, 42, 14], [101, 38, 14], [116, 42, 14], [128, 52, 13], [131, 66, 12]];
    const back = { long: `<path fill="${shade(hc, -.25)}" d="M62 76C56 26 144 26 138 76c2 30 8 50 6 74H56c-2-24 4-44 6-74z"/>`, bun: `<circle cx="100" cy="29" r="15" fill="${hc}"/><path fill="${hl}" d="M91 24c4-6 12-7 17-3-6-1-12 0-17 3z"/>`,
      curly: `<path fill="${shade(hc, -.25)}" d="M62 84C54 38 146 38 138 84z"/>` }[h.hair] || '';
    const front = { short: cap, long: parted, bun: parted, curly: curls.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hc}"/><path d="M${x - r * .5} ${y - r * .3}q${r * .4}-${r * .5} ${r} -1" stroke="${hl}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('') }[h.hair] || '';
    const main = colors[0];
    const outfit = {
      blazer: `<path fill="#f5f7fa" d="M78 142l22 26 22-26 10 60H68z"/><path fill="#27303d" d="M28 204c0-34 18-46 50-58l20 58zM172 204c0-34-18-46-50-58l-20 58z"/><path fill="#364153" d="M78 144l-16 14 8 10-6 6 34 30zM122 144l16 14-8 10 6 6-34 30z"/>`,
      tee: `<path fill="${main}" d="M28 204c0-36 18-48 50-58 8 14 36 14 44 0 32 10 50 22 50 58z"/><path fill="none" stroke="${shade(main, -.25)}" stroke-width="4" d="M77 146c9 16 37 16 46 0"/>`,
      hoodie: `<path fill="${shade(main, -.35)}" d="M62 148c8-18 68-18 76 0l-14 24H76z"/><path fill="${main}" d="M26 204c0-36 16-46 42-58 6 24 58 24 64 0 26 12 42 22 42 58z"/><path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M88 166v20M112 166v24"/>`,
    }[h.outfit] || '';
    const eye = (x) => `<ellipse cx="${x}" cy="88" rx="6.6" ry="4.6" fill="#fff"/><g class="iris"><circle cx="${x}" cy="88" r="3.7" fill="#3a2a22"/><circle cx="${x + 1.2}" cy="86.8" r="1.1" fill="#fff"/></g><path d="M${x - 7} 87q7-7 14 0" fill="none" stroke="#2a1c17" stroke-width="1.9" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${shade(colors[0], .35)}"/><stop offset="1" stop-color="${shade(colors[0], -.25)}"/></linearGradient></defs>
      <path fill="url(#bg)" d="M0 0h200v200H0z"/><g class="lean">${back}<path fill="${s}" d="M84 116h32v26h7l-23 29-23-29h7z"/><path fill="${sd}" d="M84 124c10 11 22 11 32 0v8c-9 10-23 9-32 0z"/>${outfit}
      <g class="face"><circle cx="67" cy="91" r="7.5" fill="${sd}"/><circle cx="133" cy="91" r="7.5" fill="${sd}"/>
      <path fill="${s}" d="M68 76c0-32 64-32 64 0v17c0 21-16 40-32 40S68 114 68 93z"/><path fill="${sd}" opacity=".45" d="M118 55c9 5 14 12 14 21v17c0 21-16 40-32 40 16-8 24-26 23-46-.5-14-1-22-5-32z"/>
      ${h.beard ? `<path fill="${hc}" d="M68 88c3 13 9 17 17 15 9-4 21-4 30 0 8 2 14-2 17-15v7c0 24-16 42-32 42S68 119 68 95z"/>` : ''}
      <g class="lids">${eye(85)}${eye(115)}</g>
      <path d="M77 77q8-5 15-1M108 76q7-4 15 1" fill="none" stroke="${h.hair === 'none' ? '#3a2a22' : hc}" stroke-width="3" stroke-linecap="round"/>
      <path d="M100 90q-5 10 1 11" fill="none" stroke="${sd}" stroke-width="2.4" stroke-linecap="round"/>
      <path class="mouth" fill="#8e2f3c" stroke="${h.beard ? '#e7a69a' : '#9c4a45'}" stroke-width="2" stroke-linejoin="round"/>
      ${h.glasses ? '<g fill="rgba(255,255,255,.16)" stroke="#1d222b" stroke-width="2.6"><rect x="74" y="79" width="22" height="18" rx="7"/><rect x="104" y="79" width="22" height="18" rx="7"/><path fill="none" d="M96 86q4-3 8 0M74 85l-7 1M126 85l7 1"/></g>' : ''}
      ${front}</g></g></svg>`;
  }

  /* ---------- Patch, the puppy ---------- */
  const twin = (a) => a + `<g transform="translate(200 0) scale(-1 1)">${a}</g>`;
  const stroke = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fur = (o) => { const b = o.coat || '#e8a552'; return { base: b, light: shade(b, .3), dark: shade(b, -.42), deep: shade(b, -.24), line: shade(b, -.5) }; };
  const INK = '#24160f', CREAM = '#fff8ee';
  const dogDefs = (o) => { const f = fur(o); return `<defs><radialGradient id="fur" cx="38%" cy="24%" r="85%"><stop stop-color="${f.light}"/><stop offset=".55" stop-color="${f.base}"/><stop offset="1" stop-color="${f.deep}"/></radialGradient><radialGradient id="cream" cx="45%" cy="25%" r="85%"><stop stop-color="#fff"/><stop offset=".6" stop-color="${CREAM}"/><stop offset="1" stop-color="#ecd9c4"/></radialGradient></defs>`; };
  const dogHead = (o) => { const f = fur(o); return `<g class="rhead">
    <path fill="url(#fur)" stroke="${f.line}" stroke-width="1.6" d="M100 32c34 0 56 23 56 55 0 31-23 52-56 52s-56-21-56-52c0-32 22-55 56-55z"/>
    <path fill="${f.dark}" d="M112 50c16-8 36 6 39 28 2 18-6 30-18 32-15 2-26-12-28-30-1-12 0-25 7-30z"/>
    <path fill="url(#cream)" d="M100 34c7 14 6 30 9 42 3 8 25 12 26 32 0 19-15 30-35 30s-35-11-35-30c1-20 23-24 26-32 3-12 2-28 9-42z"/>
    <path fill="#fff" opacity=".28" d="M58 68c5-14 16-23 28-26-8 8-14 17-17 28-3 8-13 6-11-2z"/>
    <g class="ropen"><g class="rlids"><g class="rlook">${[74, 126].map((x) => `<circle cx="${x}" cy="86" r="11.5" fill="${INK}" stroke="${CREAM}" stroke-width="${x > 100 ? 1.6 : 0}"/><circle cx="${x + 3.6}" cy="81.5" r="4.2" fill="#fff"/><circle cx="${x - 4}" cy="90.5" r="2" fill="#fff"/>`).join('')}</g></g></g>
    <g class="rhappy">${stroke('M63 89Q74 73 85 89', INK, 4.6)}${stroke('M115 89Q126 73 137 89', CREAM, 4.6)}</g><g class="rshut">${stroke('M64 86Q74 95 84 86', INK, 4.2)}${stroke('M116 86Q126 95 136 86', CREAM, 4.2)}</g>
    <circle cx="56" cy="106" r="7.5" fill="#ff7d7d" opacity=".4"/><circle cx="146" cy="106" r="7" fill="#ff7d7d" opacity=".4"/>
    ${o.glasses === false ? '' : `<g fill="none"><g stroke="#5d6c7a" stroke-width="5"><circle cx="74" cy="86" r="20"/><circle cx="126" cy="86" r="20"/><path d="M93 82q7-5 14 0"/></g><g stroke="#f3fbff" stroke-width="3"><circle cx="74" cy="86" r="20" fill="#fff" fill-opacity=".12"/><circle cx="126" cy="86" r="20" fill="#fff" fill-opacity=".12"/><path d="M93 82q7-5 14 0"/></g><path stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7" d="M60 82q2-7 8-9M112 82q2-7 8-9"/></g>`}
    <path fill="${INK}" d="M88 101c0-5 6-7 12-7s12 2 12 7-7 10-12 10-12-5-12-10z"/><ellipse cx="96" cy="98.5" rx="4" ry="2" fill="#fff" opacity=".6"/>
    <g class="rms"><path fill="#ff7f91" stroke="#d9566a" stroke-width="1.2" d="M94 121h12v7c0 8-12 8-12 0z"/>${stroke('M100 110v7M84 115q7 9 16 2 9 7 16-2', INK, 3.2)}</g><g class="rmt"><path fill="#5a1f27" d="M85 114q15 6 30 0c1 12-6 19-15 19s-16-7-15-19z"/><path fill="#ff7f91" d="M91 126c4-5 14-5 18 0-2 5-5 7-9 7s-7-2-9-7z"/></g>
    <path class="ear" fill="${f.dark}" stroke="${f.line}" stroke-width="1.6" d="M72 40C52 30 30 42 24 66c-4 18 0 38 12 42 11 3 16-12 18-26 2-16 10-28 18-42z"/><path class="ear ear2" fill="${f.dark}" stroke="${f.line}" stroke-width="1.6" d="M128 40c20-10 42 2 48 26 4 18 0 38-12 42-11 3-16-12-18-26-2-16-10-28-18-42z"/></g>`; };
  const tag = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#ffd23f" stroke="#c98f00" stroke-width="1.5"/>${stroke(`M${x - 3} ${y - 4}l-4 4 4 4M${x + 3} ${y - 4}l4 4-4 4`, '#5b3f00', 2)}`;
  const dogSit = (o) => { const f = fur(o); return `<path class="tailsit" d="M144 172c20 0 30-12 26-32" fill="none" stroke="${f.base}" stroke-width="14" stroke-linecap="round"/>
    <path fill="url(#fur)" stroke="${f.line}" stroke-width="1.6" d="M54 186c-10-32 12-58 46-58s56 26 46 58z"/><path fill="url(#cream)" d="M100 134c20 0 28 16 26 34-1 12-6 18-26 18s-25-6-26-18c-2-18 6-34 26-34z"/>
    ${twin(`<ellipse cx="60" cy="182" rx="16" ry="8" fill="${f.base}" stroke="${f.line}" stroke-width="1.4"/><path fill="${f.base}" d="M74 152c7-4 18-2 18 8v22H72z"/><ellipse cx="82" cy="181" rx="13.5" ry="8.5" fill="${CREAM}" stroke="#d9c3aa" stroke-width="1.2"/>${stroke('M78 180v5M85 180v5', '#d9c3aa', 1.6)}`)}
    ${dogHead(o)}${stroke('M66 138q34 18 68 0', o.colors[0], 8)}${tag(100, 156)}`; };
  const RCSS = '.rhappy,.rshut,.rmt{display:none}[data-s=happy] .ropen,[data-s=sleep] .ropen{display:none}[data-s=happy] .rhappy,[data-s=sleep] .rshut{display:block}[data-s=talk] .rms{display:none}[data-s=talk] .rmt{display:block}';
  const dogFace = (o) => `<svg viewBox="12 10 176 176" data-s="idle" aria-hidden="true"><style>${RCSS}.tailsit{display:none}</style>${dogDefs(o)}<linearGradient id="rbg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${shade(o.colors[0], .72)}"/><stop offset="1" stop-color="${shade(o.colors[0], .28)}"/></linearGradient><path fill="url(#rbg)" d="M0 0h200v200H0z"/><g class="lean">${dogSit(o)}</g></svg>`;

  /* ---------- Avatar: one animated picture, any size ---------- */
  function avatar(host, options) {
    let o, c1, c2, state = 'idle', t = 0, last = 0, raf = 0, level = .1, size = 0, spin = 0, visible = true, blinkAt = 2;
    const look = { x: 0, y: 0 };
    const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>:host{display:block;position:relative;aspect-ratio:1}canvas,.pic{position:absolute;inset:0;width:100%;height:100%}
      .pic{inset:13%;width:74%;height:74%;border-radius:50%;overflow:hidden;background:#1a2027}.pic[hidden]{display:none}
      .pic svg,.pic img{display:block;width:100%;height:100%;object-fit:cover}</style><canvas></canvas><div class="pic" hidden></div>`;
    const canvas = root.querySelector('canvas'), pic = root.querySelector('.pic'), g = canvas.getContext('2d');
    const pts = Array.from({ length: 420 }, (_, i) => {
      const y = 1 - (i + .5) / 210, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });

    const disc = (r, inner, outer) => {
      const f = g.createRadialGradient(-r * .3, -r * .4, 0, 0, 0, r);
      f.addColorStop(0, inner); f.addColorStop(1, outer);
      g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    };
    const glow = (r, c, a) => {
      const f = g.createRadialGradient(0, 0, r * .8, 0, 0, r * 1.24);
      f.addColorStop(0, css(c, a)); f.addColorStop(1, css(c, 0));
      g.fillStyle = f; g.beginPath(); g.arc(0, 0, r * 1.24, 0, TAU); g.fill();
    };
    const arc = (r, a, len, w, color) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, a, a + len); g.stroke(); };

    const looks = {
      orb(R) {
        const r = R * (.76 + level * .05);
        glow(r, mix(c1, c2, .3), .35 + level * .3);
        disc(r, css(mix(c1, [12, 16, 30], .72)), css([9, 12, 24]));
        g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
        g.globalCompositeOperation = 'lighter';
        const blob = (a, d, s, c, al) => {
          const x = Math.cos(a) * r * d, y = Math.sin(a * 1.3) * r * d, f = g.createRadialGradient(x, y, 0, x, y, r * s);
          f.addColorStop(0, css(c, al)); f.addColorStop(1, css(c, 0)); g.fillStyle = f; g.fillRect(-r, -r, r * 2, r * 2);
        };
        blob(spin * .7, .45, .95, c1, .55); blob(spin * .5 + 2.4, .5, .9, c2, .55); blob(-spin * .6 + 4, .4, .6, mix(c1, c2, .5), .35);
        for (let k = 0; k < 6; k++) {
          const amp = r * (.13 + level * .42) * (1 - k * .1), c = mix(c1, c2, k / 5), ph = spin * (1.1 + k * .13) + k * .9;
          const wave = (u, s) => Math.sin(u * 3.1 + ph) * Math.cos(u * 1.7 - ph * .6 + k) * amp * (1 - u * u) * s;
          g.beginPath();
          for (let i = 0; i <= 48; i++) { const u = i / 24 - 1; g.lineTo(u * r, wave(u, 1)); }
          for (let i = 48; i >= 0; i--) { const u = i / 24 - 1; g.lineTo(u * r, wave(u, -.55) + Math.sin(u * 2 + ph) * amp * .3 * (1 - u * u)); }
          g.fillStyle = css(c, .24); g.fill();
          g.strokeStyle = css(mix(c, WHITE, .45), .6); g.lineWidth = Math.max(.6, R * .006); g.stroke();
        }
        blob(0, 0, .3 + level * .25, WHITE, .5);
        g.restore();
        const f = g.createLinearGradient(0, -r, 0, r);
        f.addColorStop(0, 'rgba(255,255,255,.75)'); f.addColorStop(.5, css(c1, .15)); f.addColorStop(1, css(c2, .7));
        arc(r - R * .008, 0, TAU, R * .016, f);
        const s = g.createRadialGradient(-r * .3, -r * .62, 0, -r * .3, -r * .62, r * .42);
        s.addColorStop(0, 'rgba(255,255,255,.38)'); s.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = s; g.beginPath(); g.ellipse(-r * .28, -r * .62, r * .42, r * .2, -.4, 0, TAU); g.fill();
      },
      core(R) {
        const small = size < 120, w = R * (small ? .035 : .014), a = css(c1, .95), b = css(c1, .38), warm = css(c2, .95);
        glow(R * .8, c1, .2 + level * .25);
        disc(R * .94, css(mix(c1, [8, 14, 22], .8)), css([7, 12, 20]));
        const n = small ? 36 : 90;
        for (let i = 0; i < n; i++) {
          const q = (i / n) * TAU, v = Math.abs(Math.sin(i * .7 + t * 5) * Math.sin(i * .23 - t * 3)) * level;
          g.strokeStyle = i % 9 ? b : a; g.lineWidth = w * .8; g.beginPath();
          g.moveTo(Math.cos(q) * R * .9, Math.sin(q) * R * .9);
          const e = R * (.85 - v * .2 - (i % 9 ? 0 : .03)); g.lineTo(Math.cos(q) * e, Math.sin(q) * e); g.stroke();
        }
        for (let i = 0; i < 3; i++) arc(R * .7, spin * .5 + i * TAU / 3, 1.5, w * 2.6, a);
        arc(R * .7, 0, TAU, w * .5, b);
        arc(R * .6, -spin * .9, 2.2, w * 1.4, warm); arc(R * .6, -spin * .9 + Math.PI, .8, w * 1.4, warm);
        for (let i = 0; i < 12; i++) arc(R * .5, -spin * .3 + i * TAU / 12, .36, w * 3.6, css(c1, i % 3 ? .3 : .85));
        arc(R * .4, spin * 1.4, 4.2, w, a);
        const r = R * (.22 + level * .09), f = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.5);
        f.addColorStop(0, '#fff'); f.addColorStop(.35, css(mix(c1, WHITE, .5))); f.addColorStop(.62, css(c1, .7)); f.addColorStop(1, css(c1, 0));
        g.fillStyle = f; g.beginPath(); g.arc(0, 0, r * 1.5, 0, TAU); g.fill();
      },
      sphere(R) {
        glow(R * .8, mix(c1, c2, .4), .22 + level * .2);
        disc(R * .94, css(mix(c1, [12, 15, 24], .84)), css([9, 11, 18]));
        const step = size < 120 ? 3 : 1, ca = Math.cos(spin * .5), sa = Math.sin(spin * .5), dot = R * (step > 1 ? .034 : .017);
        for (let i = 0; i < pts.length; i += step) {
          const [px, py, pz] = pts[i];
          const x = px * ca + pz * sa, z = pz * ca - px * sa;
          const k = R * (.66 + Math.sin(px * 4 + t * 3) * Math.cos(py * 5 - t * 2.4) * (.03 + level * .2));
          const near = (z + 1) / 2;
          g.fillStyle = css(mix(mix(c1, c2, (py + 1) / 2), WHITE, near * .35), .16 + near * .84);
          g.beginPath(); g.arc(x * k, (py * .95 + z * .25) * k, dot * (.5 + near * .8), 0, TAU); g.fill();
        }
      },
      ring(R) {
        const n = 64, base = R * .8;
        glow(R * .76, mix(c1, c2, .3), .3 + level * .35);
        for (let i = 0; i < n; i++) {
          const q = (i / n) * TAU - TAU / 4, v = Math.abs(Math.sin(i * .9 + t * 6) * Math.sin(i * .31 - t * 4));
          const chase = state === 'thinking' ? Math.max(0, Math.cos(q - spin * 1.6)) ** 3 * .6 : 0;
          const e = base + R * (.025 + v * level * .2 + chase * .12);
          g.strokeStyle = css(mix(c1, c2, (Math.sin(q + spin * .4) + 1) / 2)); g.lineWidth = R * .032; g.lineCap = 'round';
          g.beginPath(); g.moveTo(Math.cos(q) * base, Math.sin(q) * base); g.lineTo(Math.cos(q) * e, Math.sin(q) * e); g.stroke();
        }
        g.lineCap = 'butt';
      },
    };

    function draw() {
      if (!size) return;
      const dpr = Math.min(devicePixelRatio || 1, 2), px = Math.round(size * dpr);
      if (canvas.width !== px) canvas.width = canvas.height = px;
      g.setTransform(dpr, 0, 0, dpr, px / 2, px / 2);
      g.clearRect(-size, -size, size * 2, size * 2);
      (looks[o.look] || looks.ring)(size / 2);
      if (o.look === 'dog') {
        const pup = pic.firstElementChild, still = calm.matches;
        pup.dataset.s = state === 'speaking' && level > .3 ? 'talk' : 'idle';
        pup.querySelector('.rmt').setAttribute('transform', `translate(0 ${123 * (.75 - level)}) scale(1 ${.25 + level})`);
        pup.querySelector('.rlids').setAttribute('transform', !still && t > blinkAt ? 'translate(0 79) scale(1 .08)' : '');
        pup.querySelector('.rlook').setAttribute('transform', `translate(${state === 'thinking' ? 3 : look.x * 4.5} ${state === 'thinking' ? -2 : look.y * 2})`);
        pup.querySelector('.rhead').setAttribute('transform', `rotate(${state === 'listening' ? 9 : still ? 0 : Math.sin(t * .9) * 1.2} 100 140)`);
        const flap = still ? 0 : Math.sin(t * (state === 'speaking' ? 7 : 1.6)) * (state === 'speaking' ? 4 : 2) - (state === 'listening' ? 9 : 0);
        pup.querySelector('.ear').setAttribute('transform', `rotate(${-flap} 66 44)`); pup.querySelector('.ear2').setAttribute('transform', `rotate(${flap} 134 44)`);
        return;
      }
      const face = pic.querySelector('.face');
      if (!face) return;
      const shut = !calm.matches && t > blinkAt, open = state === 'speaking' ? level * 13 : 0;
      face.setAttribute('transform', `translate(${look.x * 1.6} ${look.y * 1.2}) rotate(${state === 'listening' ? 3 : 0} 100 130)`);
      pic.querySelectorAll('.iris').forEach((e) => e.setAttribute('transform', `translate(${look.x * 2.1 + (state === 'thinking' ? 1.8 : 0)} ${look.y * 1.3 - (state === 'thinking' ? 1.8 : 0)})`));
      pic.querySelector('.lids').setAttribute('transform', shut ? 'translate(0 79) scale(1 .12)' : '');
      pic.querySelector('.mouth').setAttribute('d', `M89 112Q100 ${open > 1 ? 111 : 118} 111 112Q100 ${118 + open * 1.5} 89 112z`);
      pic.querySelector('.lean').setAttribute('transform', `translate(0 ${calm.matches ? 0 : Math.sin(t * 1.6) * .8})`);
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, .05);
      last = now;
      if (!visible || calm.matches) return;
      t += dt;
      spin += dt * ({ thinking: 3.2, speaking: 1.5, listening: 1.1 }[state] || .6);
      const goal = { speaking: .35 + .6 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1)), listening: .38 + .14 * Math.sin(t * 4), thinking: .18 }[state] ?? .1 + .04 * Math.sin(t * 1.5);
      level += (goal - level) * Math.min(1, dt * 12);
      if (t > blinkAt + .13) blinkAt = t + 1.8 + Math.random() * 3.5;
      draw();
    }
    function set(next) {
      o = { ...DEFAULTS, ...o, ...next, human: { ...DEFAULTS.human, ...o?.human, ...next?.human } };
      [c1, c2] = o.colors.map(rgb);
      const isPic = o.look === 'dog' || o.look === 'human' || o.look === 'photo';
      pic.hidden = !isPic;
      pic.replaceChildren();
      if (o.look === 'photo' && o.photo) {
        const img = new Image(); img.src = o.photo; img.alt = ''; pic.append(img);
      } else if (isPic) pic.innerHTML = o.look === 'dog' ? dogFace(o) : person(o.human, o.colors);
      draw();
    }
    const onMove = (e) => {
      const r = host.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 160); look.x = dx / d * k; look.y = dy / d * k;
    };
    const sizes = new ResizeObserver(() => { size = host.clientWidth; draw(); });
    const seen = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; });
    set(options);
    sizes.observe(host); seen.observe(host);
    if (!calm.matches) addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame((n) => { last = n; frame(n); });
    return {
      set,
      state(s) { state = s; if (calm.matches) { level = { speaking: .5, listening: .4, thinking: .2 }[s] || .1; draw(); } },
      destroy() { cancelAnimationFrame(raf); sizes.disconnect(); seen.disconnect(); removeEventListener('pointermove', onMove); },
    };
  }

  /* ---------- Voice in and out, using what the visitor's browser has ---------- */
  const lang = () => document.documentElement.lang || navigator.language || 'en';
  function browserVoice() {
    const synth = window.speechSynthesis;
    if (!synth) return null;
    // Browsers list several voices; the ones with these words in their name sound the most natural.
    const best = () => {
      const base = lang().slice(0, 2).toLowerCase(), all = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(base));
      const score = (v) => (/natural|neural|premium|enhanced/i.test(v.name) ? 3 : /google|siri/i.test(v.name) ? 2 : v.default ? 1 : 0);
      return all.sort((a, b) => score(b) - score(a))[0];
    };
    synth.getVoices();
    return {
      say: (text, onStart) => new Promise((done) => {
        const u = new SpeechSynthesisUtterance(text), v = best();
        if (v) { u.voice = v; u.lang = v.lang; }
        u.onstart = onStart; u.onend = u.onerror = done;
        setTimeout(done, 5000 + synth.pending * 20000 + text.length * 120); // some browsers never report the end
        synth.speak(u);
      }),
      stop: () => synth.cancel(),
    };
  }
  function browserEars() {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) return null;
    let rec = null;
    return {
      start: (onText, onEnd) => new Promise((ok, fail) => {
        const r = rec = new Rec();
        r.lang = lang(); r.interimResults = true;
        r.onstart = ok;
        r.onresult = (e) => onText([...e.results].map((x) => x[0].transcript).join(' '));
        r.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') fail({ code: e.error }); };
        r.onend = () => { if (rec === r) rec = null; ok(); onEnd(); };
        r.start();
      }),
      stop: () => new Promise((done) => {
        if (!rec) return done();
        rec.addEventListener('end', done); setTimeout(done, 900); rec.stop();
      }),
    };
  }
  // Ask the site's own server (see server.js). It streams the reply back as plain text.
  const serverBrain = (url) => async (messages, { onText, signal }) => {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages }), signal });
    if (!res.ok) throw Object.assign(new Error(`Assistant server: ${res.status}`), { code: res.status === 429 ? 'rate_limited' : 'server' });
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let text = '';
    for (;;) { const { value, done } = await reader.read(); if (done) return text; text += value; onText(text); }
  };

  /* ---------- Conversation widget ---------- */
  const CSS = `:host{all:initial}*{box-sizing:border-box}
    .w{font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--p-ink,#f2f5f7)}
    button,input{font:inherit;color:inherit}button{cursor:pointer}:focus-visible{outline:3px solid var(--c);outline-offset:3px}
    .launch{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:9999;width:84px;padding:0;border:0;border-radius:50%;background:none}
    .panel{position:fixed;right:18px;bottom:18px;z-index:9999;display:flex;flex-direction:column;width:min(390px,calc(100vw - 24px));height:min(690px,calc(100dvh - 36px));padding:16px;border-radius:20px;background:var(--p-bg,#12171d);box-shadow:0 0 0 1px var(--p-line,#56647a),0 18px 50px #0007}
    [hidden]{display:none!important}@media(max-width:420px){.panel{right:12px;bottom:12px}}
    .top{display:flex;align-items:center;gap:8px}.top b{font-weight:600;font-size:17px;overflow-wrap:anywhere}.top small{flex:1;color:var(--p-soft,#c3ccd4);font-size:14px}
    .top button{min-width:44px;min-height:44px;border:0;border-radius:12px;background:var(--p-tint,#262d36);display:grid;place-items:center}
    .face{width:min(230px,30vh);margin:2px auto 0;flex:none}
    .status{min-height:24px;margin:0 0 6px;text-align:center;color:var(--p-soft,#c3ccd4);font-size:15px;overflow-wrap:anywhere;max-height:72px;overflow:hidden}
    .log{flex:1;min-height:60px;overflow-y:auto;display:grid;gap:10px;align-content:start;padding:4px 2px}
    .log p{margin:0;overflow-wrap:anywhere;white-space:pre-line}.log .me{justify-self:end;max-width:85%;padding:7px 12px;border-radius:14px;background:var(--p-tint,#262d36)}
    .asks{display:flex;gap:8px;overflow-x:auto;padding:10px 2px;flex:none}.asks button{flex:none;min-height:40px;padding:0 14px;border:1px solid var(--p-line,#56647a);border-radius:20px;background:none;font-size:15px}.asks button:hover{background:var(--p-tint,#262d36)}
    .talkrow{display:flex;gap:8px;margin-bottom:8px}.talk{flex:1;min-height:52px;border:0;border-radius:14px;background:var(--c);color:#0b0f13;font-weight:600;display:flex;align-items:center;justify-content:center;gap:9px}
    .talk[data-p=listening],.talk[data-p=thinking],.talk[data-p=speaking]{background:var(--p-tint,#262d36);color:var(--p-ink,#f2f5f7)}.end{min-height:52px;padding:0 18px;border:0;border-radius:14px;background:#d63a4a;color:#fff;font-weight:600}
    form{display:flex;gap:8px;margin:0}input{flex:1;min-width:0;min-height:44px;padding:0 14px;border:1px solid var(--p-line,#56647a);border-radius:12px;background:var(--p-field,#0b0f13)}input::placeholder{color:var(--p-soft,#c3ccd4);opacity:1}
    .send{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:var(--p-ink,#f2f5f7);color:var(--p-bg,#12171d);font-weight:600}`;
  const icon = (d) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const SOUND = 'M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11', MUTED = 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5';
  const LABEL = { idle: 'Start talking', listening: 'Listening. Tap when done', thinking: 'Thinking', speaking: 'Interrupt', paused: 'Tap to speak' };
  const STOP = new Set('a an the is are do does did you your i me my of to in on and or what whats who how can could tell about for with have has please'.split(' '));
  const words = (s) => s.toLowerCase().replace(/'/g, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w && !STOP.has(w)).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function create(options = {}) {
    let o = { ...DEFAULTS, ...options };
    let turn = 0, phase = 'idle', live = false, sound = true, greeted = false, ctrl = null, hearing = null, micWorked = false;
    const history = [];
    const ownVoice = browserVoice(), ownEars = browserEars();
    const voice = () => (o.voice === undefined ? ownVoice : o.voice);
    const ears = () => (o.ears === undefined ? ownEars : o.ears);
    const brain = () => o.brain || (o.api ? serverBrain(o.api) : null);

    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><div class="w"><button class="launch" type="button"><div class="mini"></div></button>
      <section class="panel" role="dialog" hidden><div class="top"><b></b><small>AI assistant</small><button class="sound" type="button"></button><button class="close" type="button" aria-label="Close">${icon('M6 6l12 12M18 6L6 18')}</button></div>
      <div class="face"></div><p class="status"></p><div class="log" role="log" tabindex="0" aria-label="Conversation"></div><div class="asks"></div>
      <div class="talkrow"><button class="talk" type="button">${icon('M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4')}<span></span></button><button class="end" type="button" hidden>End</button></div>
      <form><input type="text" placeholder="Or type a question" aria-label="Your question" autocomplete="off" maxlength="500"><button class="send">Send</button></form></section></div>`;
    document.body.append(host);
    const [wrap, launch, panel, title, soundBtn, closeBtn, status, log, asks, talkBtn, talkText, endBtn, form, input] = ['.w', '.launch', '.panel', '.top b', '.sound', '.close', '.status', '.log', '.asks', '.talk', '.talk span', '.end', 'form', 'input'].map((s) => root.querySelector(s));
    const mini = avatar(root.querySelector('.mini'), o), big = avatar(root.querySelector('.face'), o);

    function setPhase(p, note = '') {
      phase = p;
      const look = p === 'paused' ? 'idle' : p;
      mini.state(look); big.state(look); o.onState?.(look);
      talkBtn.dataset.p = p; talkText.textContent = LABEL[p === 'idle' && live ? 'paused' : p];
      talkBtn.hidden = !ears(); endBtn.hidden = !live;
      status.textContent = note;
    }
    function line(text, me) {
      const p = document.createElement('p');
      if (me) p.className = 'me';
      p.textContent = text; log.append(p); log.scrollTop = log.scrollHeight;
      return p;
    }
    // Stop whatever is happening: reply, speech or listening. Later steps check `turn` and give up.
    function halt() { turn++; ctrl?.abort(); ctrl = null; voice()?.stop(); if (hearing) { hearing.over = true; clearTimeout(hearing.timer); hearing = null; ears()?.stop(); } return turn; }
    async function say(text, id) {
      if (!sound || !voice()) return;
      try { await voice().say(text, () => { if (id === turn) setPhase('speaking'); }); } catch (e) { if (e?.code === 'not_granted') { sound = false; label(); } }
    }
    function next(id) { if (id !== turn) return; if (live) listen(true); else setPhase('idle'); }

    function match(q) {
      const asked = words(q);
      let best = null, top = 0;
      for (const a of o.answers) {
        const known = new Set(words(`${a.q} ${a.keys || ''}`)), score = asked.filter((w) => known.has(w)).length + (a.q.toLowerCase() === q.toLowerCase() ? 9 : 0);
        if (score > top) { top = score; best = a; }
      }
      return best?.a;
    }
    async function respond(q) {
      q = q.trim();
      if (!q) return;
      const id = halt(), mine = ctrl = new AbortController();
      line(q, true); history.push({ role: 'user', content: q }); setPhase('thinking', 'Thinking');
      let p = null, full = '', said = 0;
      const speech = [];
      // Speak each sentence as soon as it is complete, so the voice starts before the reply has finished.
      const show = (text, last) => {
        if (id !== turn) return;
        full = text;
        if (!text.trim()) return;
        if (!p) { p = line(''); setPhase(sound && voice() ? 'thinking' : 'speaking'); }
        p.textContent = text; log.scrollTop = log.scrollHeight;
        for (;;) {
          const rest = text.slice(said), m = last ? rest : rest.match(/^[\s\S]*?[.!?\u3002\u0964](?=\s+\S)/)?.[0];
          if (!m) break;
          said += m.length;
          if (m.trim()) speech.push(say(m.trim(), id));
        }
      };
      try {
        const think = brain();
        if (think) show(await think(history.slice(-20), { onText: (t) => show(t), signal: mine.signal }), true);
        else { await wait(500); show(match(q) || o.fallback, true); }
        if (id === turn && !full.trim()) throw new Error('Empty reply');
      } catch (e) {
        if (id === turn) {
          console.warn('AIGuide:', e);
          if (full.trim()) show(full, true);
          else show(match(q) || (e?.code === 'rate_limited' ? 'I need a short break. Please try again in a minute.' : "I can't connect right now. Please try again, or pick one of the questions below."), true);
        }
      }
      if (full.trim()) history.push({ role: 'assistant', content: full });
      await Promise.all(speech);
      if (id === turn && !(sound && voice())) await wait(600);
      next(id);
    }

    function listen(auto) {
      const e = ears();
      if (!e) return setPhase('idle');
      // Some hosts only open the microphone from a tap, so wait for one until it has worked once.
      if (auto && e.tapFirst && !micWorked) return setPhase('paused');
      const id = halt(), h = hearing = { text: '', timer: 0, over: false };
      setPhase('listening', 'Listening');
      const finish = async () => {
        if (h.over) return;
        h.over = true; clearTimeout(h.timer);
        await e.stop();
        if (hearing === h) hearing = null;
        if (id !== turn) return;
        if (h.text.trim()) respond(h.text); else setPhase(live ? 'paused' : 'idle', "I didn't hear anything.");
      };
      h.finish = finish;
      h.timer = setTimeout(finish, 9000);
      e.start((text) => {
        if (id !== turn) return;
        h.text = text;
        if (h.over) return;
        status.textContent = text; clearTimeout(h.timer); h.timer = setTimeout(finish, 1600);
      }, finish).then(() => { micWorked = true; }, (err) => {
        if (id !== turn) return;
        h.over = true; clearTimeout(h.timer); hearing = null;
        if (auto) setPhase('paused');
        else { live = false; setPhase('idle', /not.?(granted|allowed)|service/.test(err?.code) ? 'The microphone is blocked. Allow it in your browser, or type below.' : "The microphone isn't available here. You can type below."); }
      });
    }
    async function talk() {
      if (phase === 'listening') return hearing?.finish();
      if (live || greeted === 'spoken') { live = true; return listen(); }
      // First tap: greet out loud, then start listening.
      live = true; greeted = 'spoken';
      const id = halt();
      if (!ears()) { live = false; await say(o.greeting, id); return next(id); }
      if (!sound || !voice()) return listen();
      setPhase('thinking'); await say(o.greeting, id); next(id);
    }
    function end() { halt(); live = false; setPhase('idle'); }
    function open() {
      panel.hidden = false; launch.hidden = true; o.onOpen?.();
      if (!greeted) { greeted = 'shown'; line(o.greeting); }
      (ears() ? talkBtn : input).focus({ preventScroll: true });
    }
    function close() { end(); if (panel.hidden) return; panel.hidden = true; if (o.launcher === false) o.onClose?.(); else { launch.hidden = false; launch.focus(); } }
    function label() { soundBtn.hidden = !voice(); soundBtn.innerHTML = icon(sound ? SOUND : MUTED); soundBtn.setAttribute('aria-label', sound ? 'Mute the voice' : 'Turn the voice on'); }
    function set(change) {
      o = { ...o, ...change };
      wrap.style.setProperty('--c', o.colors[0]);
      title.textContent = o.name; panel.setAttribute('aria-label', `Talk with ${o.name}`); launch.setAttribute('aria-label', `Talk with ${o.name}, an AI assistant`);
      mini.set(o); big.set(o); label();
      asks.replaceChildren(...o.answers.map((a) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.q; b.onclick = () => respond(a.q); return b; }));
      if (change && 'greeting' in change && !history.length && greeted === 'shown') log.firstElementChild.textContent = o.greeting;
      talkBtn.hidden = !ears();
    }
    launch.onclick = open; closeBtn.onclick = close; talkBtn.onclick = talk; endBtn.onclick = end;
    soundBtn.onclick = () => { sound = !sound; label(); if (!sound) voice()?.stop(); };
    form.onsubmit = (e) => { e.preventDefault(); respond(input.value); input.value = ''; };
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    launch.hidden = o.launcher === false; set(); setPhase('idle');
    return { open, close, talk, ask: respond, set, destroy() { end(); mini.destroy(); big.destroy(); host.remove(); } };
  }

  window.AIGuide = { create, avatar, parts: { dogHead, dogSit, dogDefs, fur, RCSS } };
})();

/* ---------- Patch on the page: walks, sits, naps, fetches bones, can be carried, and opens the assistant ---------- */
(() => {
  const { parts } = window.AIGuide;
  const clamp = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const HIPS = [[64, 114], [122, 114], [54, 114], [132, 114]];
  const leg = (i, f) => { const [x, y] = HIPS[i], c = i < 2 ? f.deep : f.base; return `<g class="leg"><path d="M${x} ${y}v18" stroke="${c}" stroke-width="21" stroke-linecap="round"/><g class="shin"><path d="M${x} ${y + 18}v16" stroke="${c}" stroke-width="16" stroke-linecap="round"/><ellipse cx="${x + 3}" cy="${y + 38}" rx="12" ry="7.5" fill="#fff8ee" stroke="#d9c3aa" stroke-width="1.2"/></g></g>`; };
  const side = (o) => { const f = parts.fur(o); return `<g class="flip"><g class="all"><path class="tail" fill="none" stroke="${f.base}" stroke-width="13" stroke-linecap="round"/>${leg(0, f)}${leg(1, f)}
    <path fill="url(#fur)" stroke="${f.line}" stroke-width="1.6" d="M36 104c0-20 16-28 36-27 18 1 32 1 48-1 20-2 32 10 30 30-2 20-16 28-36 28-14 0-26 0-40 1-24 1-38-9-38-31z"/><path fill="${f.dark}" d="M58 79c14-4 34-2 38 6 3 9-8 17-20 17-14 0-28-16-18-23z"/><path fill="#fff8ee" d="M62 133c12-10 50-12 76-4-6 5-14 6-24 6-18 0-36 1-52-2z"/>
    ${leg(2, f)}${leg(3, f)}<g class="headpos"><g transform="translate(68 2) scale(.74)">${parts.dogHead(o)}<path d="M70 138q30 14 60 0" fill="none" stroke="${o.colors[0]}" stroke-width="9" stroke-linecap="round"/></g></g></g></g>`; };
  const BONE = '<svg style="display:block" viewBox="0 0 40 22"><path fill="#fffaf0" stroke="#6b5232" stroke-width="1.7" d="M12 7h16c-1-5 4-8 7-5 2 2 1 4 0 5 3 0 5 3 3 6-1 2-3 2-4 1 1 4-3 6-5 4-2-1-2-3-1-4H12c1 2 1 4-1 5-3 2-6-1-5-5-2 1-4 0-4-2-1-3 1-5 3-5-1-2-1-4 1-5 3-2 7 0 6 5z"/></svg>';
  // The rolled resume Patch carries.
  const ROLL = '<svg viewBox="0 0 92 34"><path fill="#fffdf6" stroke="#a89f8a" stroke-width="1.6" d="M8 5h76v24H8z"/><path fill="#e4dcc8" d="M8 21h76v8H8z"/><path stroke="#b9b09a" stroke-width="1.6" d="M16 11h16M60 11h16M16 16h12M64 16h12"/><ellipse cx="8" cy="17" rx="6" ry="12" fill="#fffdf6" stroke="#a89f8a" stroke-width="1.6"/><ellipse cx="84" cy="17" rx="6" ry="12" fill="#efe7d3" stroke="#a89f8a" stroke-width="1.6"/><path d="M84 10c4 2 4 11 0 13-3-1-3-8 0-9" fill="none" stroke="#a89f8a" stroke-width="1.6"/><rect x="36" y="3" width="20" height="28" rx="4" fill="#e2483d"/><text x="46" y="22" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="13" fill="#fff">CV</text></svg>';
  const CSS = `:host{all:initial}.layer{position:absolute;left:0;bottom:0;width:0;height:0;font:500 15px/1.35 system-ui,sans-serif}
    .pet,.bubble,.bit{position:absolute;left:0;bottom:0}.pet{width:var(--size);height:calc(var(--size)*.82)}.pet[hidden],.cv[hidden]{display:none}
    .cv{all:unset;position:absolute;left:0;bottom:0;width:calc(var(--size)*.44);height:calc(var(--size)*.163);cursor:pointer;-webkit-tap-highlight-color:transparent}.cv::before{content:"";position:absolute;inset:-4px -3px}@media(hover:none){.cv::before{inset:-12px -6px}}.cv svg{position:relative;transition:transform .15s}.cv:hover svg{transform:scale(1.14)}.cv:focus-visible{outline:3px solid var(--c);outline-offset:4px;border-radius:8px}
    .body{all:unset;display:block;width:100%;height:100%;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}.body.held{cursor:grabbing}
    .body:focus-visible{outline:3px solid var(--c);outline-offset:4px;border-radius:14px}svg{display:block;width:100%;height:100%;overflow:visible}
    .side,.sit{display:none}[data-pose=side] .side,[data-pose=sit] .sit{display:block}
    .acts{position:absolute;left:0;top:-27px;display:flex;gap:6px;opacity:0;pointer-events:none;transition:opacity .15s}.nap{position:relative;flex:none;white-space:nowrap;min-width:48px;height:32px;padding:0 11px;border:0;border-radius:16px;background:var(--p-bg,#12161c);color:var(--p-ink,#fff);box-shadow:0 0 0 1.5px var(--p-line,#56647a);font:600 13px/1 system-ui,sans-serif;cursor:pointer}.nap::before{content:"";position:absolute;inset:-6px -3px}
    .pet:hover .acts,.pet:focus-within .acts{opacity:1;pointer-events:auto}.layer:has(.cv:hover) .acts{opacity:1;pointer-events:auto}@media(hover:none){.acts{opacity:1;pointer-events:auto}}.nap:focus-visible{outline:3px solid var(--c);outline-offset:2px}
    .bubble{width:max-content;max-width:220px;padding:9px 13px;border-radius:12px;background:var(--p-bg,#12161c);color:var(--p-ink,#fff);box-shadow:0 0 0 1.5px var(--c);opacity:0;transition:opacity .15s;pointer-events:none;overflow-wrap:anywhere}.bubble.on{opacity:1}
    .bone{width:calc(var(--size)*.32);filter:drop-shadow(0 2px 3px #0007)}.bone svg{height:auto}
    .bit{pointer-events:none;font:700 18px system-ui;color:var(--c);-webkit-text-stroke:4px #12161c;paint-order:stroke}${parts.RCSS}`;

  function create(options = {}) {
    const o = { name: 'Patch', colors: ['#2f8cff', '#ff7a59'], coat: '#e8a552', glasses: true, size: 150, lines: ['Woof! Click me to talk.', 'I know a lot about this portfolio.', 'Got a bone for me?'], greeting: "Woof! I'm Patch. Ask me anything about this portfolio.", ...options };
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:0;z-index:9998';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><div class="layer"><div class="bubble" aria-hidden="true"></div><div class="pet"><button class="body" type="button"></button><div class="acts"><button class="nap treat" type="button">Bone</button><button class="nap" type="button"></button></div></div><button class="cv" type="button" hidden>${ROLL}</button></div>`;
    document.body.append(host);
    const $ = (s) => root.querySelector(s);
    const [layer, pet, body, acts, napBtn, treatBtn, bubble, roll] = ['.layer', '.pet', '.body', '.acts', '.nap:not(.treat)', '.treat', '.bubble', '.cv'].map($);
    let svg, E, legs, shins;
    // Smaller on phones, so Patch does not cover the page.
    const noHover = matchMedia('(hover: none)');
    const size = () => Math.min(o.size, Math.max(68, document.documentElement.clientWidth * .19));
    const width = () => document.documentElement.clientWidth, maxX = () => width() - size();
    let x = 0, y = 0, vy = 0, dir = -1, phase = 0, gait = 0, t = 0, last = 0, raf = 0;
    let state = 'idle', until = 3, target = 0, speed = 0, held = false, napping = false, stopped = 0;
    let happyUntil = 0, blinkAt = 2, bubbleUntil = 0, line = 0, sayAt = 18, lastActive = 0, nextZ = 0, pointer = null, drag = null, skip = false, bone = null;
    // Where the resume is: 'mouth', 'ground' (put down for a bone) or 'open' (being read).
    const cv = { at: o.resume ? 'mouth' : 'none', x: 0, boneAt: 0, backAt: 0 };
    const bits = new Set();

    const chat = window.AIGuide.create({ ...o, look: 'dog', launcher: false, onClose: () => { pet.hidden = false; if (cv.at === 'ground') cv.at = 'mouth'; cv.boneAt = cv.backAt = 0; x = maxX() - 12; y = 0; vy = 0; happyUntil = t + 2; rest(3); draw(); body.focus({ preventScroll: true }); o.onClose?.(); } });
    function open() { if (napping) nap(false); hush(); pet.hidden = true; bits.forEach((b) => b.el.remove()); bits.clear(); bone?.el.remove(); bone = null; roll.hidden = true; chat.open(); }

    const rest = (s) => { if (state !== 'idle') stopped = t; state = 'idle'; until = t + s; };
    const go = (tx, v) => { target = clamp(tx, 0, maxX()); speed = v; state = 'walk'; };
    const wake = () => { lastActive = t; if (state === 'sleep' && !napping) rest(1.5); };
    const hush = () => { bubble.classList.remove('on'); bubbleUntil = 0; };
    function say(text, s = 4) { bubble.textContent = text; bubble.classList.add('on'); bubbleUntil = t + s; if (calm.matches) draw(); }
    function nap(on = !napping) { napping = on; lastActive = t; if (on) { state = 'sleep'; hush(); } else rest(2); label(); draw(); }
    function jump() { if (!calm.matches && !y && !held) vy = 340; }
    function treat() {
      if (napping) nap(false);
      wake(); hush();
      if (pet.hidden || bone || cv.boneAt) return;
      const drop = cv.at === 'mouth';
      if (drop) { cv.at = 'ground'; cv.x = clamp(x + size() * (.5 - dir * .62), size() * .25, width() - size() * .25); cv.backAt = 0; }
      if (calm.matches) {
        happyUntil = t + 2; say('Woof! Thank you!');
        const el = document.createElement('div'); // no motion: the bone simply lies in front of him for a moment
        el.className = 'bit bone'; el.innerHTML = BONE; el.style.transform = `translate(${x + size() * .34}px,-2px)`; layer.append(el); setTimeout(() => el.remove(), 2400);
        if (drop) setTimeout(() => { if (cv.at === 'ground') { cv.at = 'mouth'; say('Got the resume back.'); } }, 2500);
        return;
      }
      if (drop) say('Let me put the resume down first.', 2.5);
      rest(2); cv.boneAt = t + (drop ? 1 : .01);
    }
    function throwBone() {
      const el = document.createElement('div'), w = width(), mid = x + size() / 2;
      el.className = 'bit bone'; el.innerHTML = BONE; layer.append(el);
      bone = { el, x: mid < w / 2 ? rand(w * .65, w * .88) : rand(w * .12, w * .35), y: 300, vy: 0, eatUntil: 0 };
    }
    function readResume() { if (cv.at === 'none' || cv.at === 'open') return; if (napping) nap(false); wake(); cv.at = 'open'; cv.backAt = 0; hush(); draw(); o.resume.onOpen(); }
    function returnResume() { if (cv.at !== 'open') return; cv.at = 'mouth'; happyUntil = t + 2; rest(3); say('All rolled up again.'); draw(); }
    function label() { body.setAttribute('aria-label', `Talk with ${o.name}, the AI puppy. Arrow keys make it walk.`); napBtn.textContent = napping ? 'Wake' : 'Nap'; treatBtn.setAttribute('aria-label', `Throw ${o.name} a bone`); treatBtn.title = `Throw ${o.name} a bone`; napBtn.setAttribute('aria-label', napping ? `Wake ${o.name}` : `Let ${o.name} nap and stay still`); }
    function set(change = {}) {
      Object.assign(o, change);
      layer.style.setProperty('--size', `${size()}px`); layer.style.setProperty('--c', o.colors[0]);
      body.innerHTML = `<svg viewBox="0 0 200 164" aria-hidden="true" data-pose="sit" data-s="idle">${parts.dogDefs(o)}<ellipse class="shadow" cx="100" cy="160" rx="58" ry="5" fill="#000" opacity=".22"/><g class="side">${side(o)}</g><g class="sit"><g transform="translate(26 22) scale(.74)">${parts.dogSit(o)}</g></g></svg>`;
      svg = body.firstElementChild;
      E = Object.fromEntries(['flip', 'all', 'tail', 'headpos', 'shadow', 'tailsit'].map((k) => [k, svg.querySelector(`.${k}`)]));
      legs = [...svg.querySelectorAll('.leg')]; shins = [...svg.querySelectorAll('.shin')];
      x = clamp(x, 0, maxX()); label(); draw();
      chat.set(change);
    }
    function step(dt) {
      t += dt;
      if (!held && (y > 0 || vy > 0)) { vy -= 1100 * dt; y += vy * dt; if (y <= 0) { y = 0; vy = vy < -450 ? -vy * .25 : 0; } }
      if (cv.boneAt && t > cv.boneAt && !held) { cv.boneAt = 0; throwBone(); }
      if (bone) {
        bone.vy -= 800 * dt; bone.y += bone.vy * dt; if (bone.y < 0) { bone.y = 0; bone.vy = bone.vy < -120 ? -bone.vy * .4 : 0; }
        if (bone.eatUntil) { // he holds it in his mouth, then it is gone
          if (t > bone.eatUntil) { bone.el.remove(); bone = null; happyUntil = t + 2; if (!held) vy = 260; say(cv.at === 'ground' ? 'Yum! Now, where is that resume?' : 'Yum! Thank you!', 2.4); cv.backAt = t + 2.2; }
        } else if (!held && !y) {
          const side = Math.sign(bone.x - x - size() / 2) || 1;
          go(bone.x - size() / 2 - side * size() * .2, Math.max(size() * 1.5, width() * .2));
          if (!bone.y && Math.abs(x - target) < 5) { bone.eatUntil = t + 1.8; happyUntil = t + 2; rest(4); say('Got the bone!', 1.7); }
        }
      }
      if (cv.at === 'ground' && !bone && !cv.boneAt && cv.backAt && t > cv.backAt && !held && !y && !napping) { // go back for the resume
        const side = Math.sign(cv.x - x - size() / 2) || 1;
        go(cv.x - size() / 2 - side * size() * .2, Math.max(size() * 1.2, width() * .15));
        if (Math.abs(x - target) < 5) { cv.at = 'mouth'; cv.backAt = 0; dir = side; happyUntil = t + 2; rest(4); say('Got the resume back. Click it to read.'); }
      }
      if (state === 'walk' && !held) {
        const d = target - x;
        if (Math.abs(d) < 3) { if (!bone) rest(rand(4, 9)); } else { dir = Math.sign(d); x += dir * Math.min(Math.abs(d), speed * dt); phase += speed * dt * (12 / size()); }
      } else if (state === 'idle' && !held && !y && t > until) {
        if (t - lastActive > 45) state = 'sleep';
        else if (pointer && t - pointer.t < 3 && Math.abs(pointer.x - x - size() / 2) > size()) go(pointer.x - size() / 2, size() * .6);
        else go(rand(0, maxX()), size() * .42);
      }
      gait += ((state === 'walk' && !held ? 1 : 0) - gait) * Math.min(1, dt * 10);
      if (state === 'idle' && t > sayAt && !y && o.lines.length) { say(o.lines[line++ % o.lines.length]); sayAt = t + rand(30, 50); }
      if (state === 'sleep' && t > nextZ) { nextZ = t + 2; const el = document.createElement('div'); el.className = 'bit'; el.textContent = 'z'; layer.append(el); bits.add({ el, x: x + size() * (.5 + dir * .22), y: size() * .5, age: 0 }); }
      if (t > blinkAt + .13) blinkAt = t + rand(2, 5.5);
      if (t > bubbleUntil) bubble.classList.remove('on');
      for (const b of bits) { b.age += dt; if (b.age > 1.6) { b.el.remove(); bits.delete(b); } }
    }
    function draw() {
      const asleep = state === 'sleep' && !held, sit = state === 'idle' && !held && !y && (calm.matches || t - stopped > .5);
      pet.style.transform = `translate(${x}px,${-y}px)`;
      svg.dataset.pose = sit ? 'sit' : 'side';
      svg.dataset.s = asleep ? 'sleep' : t < happyUntil || body.matches(':hover') && sit ? 'happy' : 'idle';
      const s = calm.matches ? 0 : 1, breath = Math.sin(t * (asleep ? 1.5 : 2.4)) * s;
      E.flip.setAttribute('transform', dir < 0 ? 'translate(200 0) scale(-1 1)' : '');
      E.all.setAttribute('transform', held ? `rotate(${Math.sin(t * 8) * 4} 130 40)` : `translate(0 ${asleep ? 21 : -Math.abs(Math.sin(phase)) * 5 * gait})`);
      legs.forEach((l, i) => {
        const p = phase + [Math.PI, 0, 0, Math.PI][i], a = asleep ? (i % 2 ? -84 : 84) : held ? 14 * Math.sin(t * 7 + i) : y > 2 ? (i % 2 ? -34 : 34) : Math.sin(p) * 25 * gait;
        const b = asleep ? 0 : held ? 18 : y > 2 ? 20 : Math.max(0, Math.cos(p)) * 38 * gait;
        l.setAttribute('transform', `rotate(${a} ${HIPS[i]})`); shins[i].setAttribute('transform', `rotate(${b} ${HIPS[i][0]} ${HIPS[i][1] + 20})`);
      });
      const glad = t < happyUntil || svg.dataset.s === 'happy', w = Math.sin(t * (glad ? 22 : gait > .3 ? 13 : 7)) * s * 9;
      E.tail.setAttribute('d', asleep ? 'M44 112C24 112 14 120 14 132' : `M46 94C30 ${92 + w * .3} ${20 + w * .5} 80 ${22 + w * 1.3} ${58 + w * .3}`);
      E.headpos.setAttribute('transform', asleep ? `translate(4 ${20 + breath}) rotate(5 140 70)` : `translate(${Math.sin(phase) * gait * 1.2} ${breath * .8 + Math.sin(phase * 2) * gait * 1.6})`);
      E.tailsit.setAttribute('transform', `rotate(${w * (glad ? 1.8 : 1)} 144 172)`);
      const flap = asleep ? 0 : y > 2 || held ? 22 : Math.abs(Math.sin(phase)) * 12 * gait + breath * 1.5;
      svg.querySelectorAll('.ear').forEach((e, i) => e.setAttribute('transform', `rotate(${i % 2 ? -flap : flap} ${i % 2 ? 134 : 66} 44)`));
      E.shadow.setAttribute('transform', `translate(0 ${y * 200 / size()})`); E.shadow.setAttribute('opacity', clamp(.22 - y / 1000, .05, .22));
      roll.hidden = pet.hidden || cv.at === 'none' || cv.at === 'open';
      if (!roll.hidden) {
        const u = size() / 200, bob = asleep ? -41 : Math.abs(Math.sin(phase)) * 5 * gait - Math.sin(phase * 2) * gait * 1.6 - breath * .8, mx = sit ? 100 : asleep ? 146 : 142;
        const cx = cv.at === 'mouth' ? x + (dir < 0 ? 200 - mx : mx) * u : cv.x, cy = cv.at === 'mouth' ? y + (164 - (sit ? 116 : 95) + (sit ? 0 : bob)) * u : size() * .085;
        roll.style.transform = `translate(${cx - size() * .22}px,${-(cy - size() * .0815)}px) rotate(${cv.at === 'mouth' ? (sit ? -4 : dir * 5) : 0}deg)`;
      }
      let ex = 0, ey = 0;
      if (pointer && s) { const dx = pointer.x - x - size() / 2, dy = pointer.y - y - size() * .5, d = Math.hypot(dx, dy) || 1; ex = dx / d * 4.5 * (sit ? 1 : dir); ey = -dy / d * 2; }
      const lids = t > blinkAt && s ? 'translate(0 79) scale(1 .08)' : '';
      svg.querySelectorAll('.rlook').forEach((l) => l.setAttribute('transform', `translate(${ex} ${ey})`)); svg.querySelectorAll('.rlids').forEach((l) => l.setAttribute('transform', lids));
      acts.style.left = `${clamp(x + size() / 2 - acts.offsetWidth / 2, 6, width() - acts.offsetWidth - 6) - x}px`; // both buttons stay on screen at the edges
      const lift = calm.matches || noHover.matches || pet.matches(':hover, :focus-within') || roll.matches(':hover') ? 34 : 6;
      if (bubble.classList.contains('on')) bubble.style.transform = `translate(${clamp(x + size() / 2 - bubble.offsetWidth / 2, 8, width() - bubble.offsetWidth - 8)}px,${-(y + size() * .82 + lift)}px)`;
      if (bone) {
        const u = size() / 200, half = size() * .16, chew = bone.eatUntil ? Math.sin(t * 16) * 1.5 : 0;
        const bx = bone.eatUntil ? x + (sit ? 100 : dir < 0 ? 58 : 142) * u : bone.x, by = bone.eatUntil ? y + (sit ? 38 : 58) * u + chew : bone.y + 2;
        bone.el.style.transform = `translate(${bx - half}px,${-by}px) rotate(${bone.eatUntil ? 0 : bone.y * 1.6}deg)`;
      }
      for (const b of bits) { b.el.style.transform = `translate(${b.x + Math.sin(b.age * 4) * 5}px,${-(b.y + b.age * 32)}px)`; b.el.style.opacity = 1 - b.age / 1.6; }
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, .05); last = now;
      if (pet.hidden) return;
      if (calm.matches) { t += dt; if (t > bubbleUntil) bubble.classList.remove('on'); return; }
      step(dt); draw();
    }
    const local = (e) => ({ x: e.clientX, y: innerHeight - e.clientY, t });
    const onMove = (e) => { pointer = local(e); wake(); };
    const onResize = () => { layer.style.setProperty('--size', `${size()}px`); x = clamp(x, 0, maxX()); target = clamp(target, 0, maxX()); draw(); };
    body.addEventListener('pointerdown', (e) => { if (e.button) return; body.setPointerCapture(e.pointerId); const p = local(e); drag = { dx: p.x - x, dy: p.y - y, sx: e.clientX, sy: e.clientY, moved: false }; if (state === 'walk') rest(2); });
    body.addEventListener('pointermove', (e) => {
      if (!drag || (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7)) return;
      if (!drag.moved) { drag.moved = held = true; body.classList.add('held'); if (napping) nap(false); hush(); vy = 0; }
      const p = local(e); x = clamp(p.x - drag.dx, 0, maxX()); y = clamp(p.y - drag.dy, 0, innerHeight - size() * .82); if (calm.matches) draw();
    });
    const drop = () => { if (drag?.moved) { held = false; body.classList.remove('held'); skip = true; setTimeout(() => { skip = false; }); rest(3); if (calm.matches) { y = 0; draw(); } } drag = null; };
    body.addEventListener('pointerup', drop); body.addEventListener('pointercancel', drop);
    body.addEventListener('click', () => { if (!skip) open(); });
    body.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); if (napping) nap(false); wake(); if (calm.matches) { x = clamp(x + d * 50, 0, maxX()); draw(); } else go(x + d * size(), size()); });
    napBtn.addEventListener('click', () => nap()); treatBtn.addEventListener('click', treat); roll.addEventListener('click', readResume); roll.setAttribute('aria-label', o.resume?.label || 'Open the resume');
    addEventListener('pointermove', onMove, { passive: true }); addEventListener('resize', onResize);
    x = maxX() - 24; stopped = -1; set(); say(o.lines[line++] || '', 6); if (!o.lines.length) hush();
    raf = requestAnimationFrame((n) => { last = n; frame(n); });
    return { open, talk() { if (!pet.hidden) open(); chat.talk(); }, close: chat.close, say, jump, nap, treat, readResume, returnResume, walkTo: (px) => go(px, size() * .6), set, destroy() { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); removeEventListener('resize', onResize); chat.destroy(); host.remove(); } };
  }
  window.PatchPet = { create };
})();
