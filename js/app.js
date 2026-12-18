/* Salesken × Masters' Union — scroll choreography
 * One continuous journey: the orange/cyan ribbon is the thread that runs
 * monitor → billboard → phone → final screen, where two strands converge.
 */
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const N = (id) => document.querySelector(`[data-node-id="${id}"]`);
  const scene = (name) => $(`[data-scene="${name}"]`);

  /* ---------- scale Figma stages to the column ---------- */
  const col = $('.col');
  let k = 1;
  const fit = () => { k = col.clientWidth / 941; doc.style.setProperty('--k', k); };
  fit();

  /* collage image comes from a CSS variable so it can be inlined */
  const collageSrc = new URL(document.body.dataset.collage || 'assets/s15_collage.png', location.href).href;
  $('.collage').style.setProperty('--collage', `url("${collageSrc}")`);

  /* ---------- helpers ---------- */
  // turn a `display:contents` group into a full-size layer so it can be transformed
  function layer(el, panel) {
    if (!el) return el;
    const pr = panel.getBoundingClientRect();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const kids = el.classList.contains('contents') ? Array.from(el.children) : [el];
    kids.forEach((c) => { const r = c.getBoundingClientRect(); if (!r.width && !r.height) return; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
    const ox = ((x0 + x1) / 2 - pr.left) / k, oy = ((y0 + y1) / 2 - pr.top) / k;
    if (el.classList.contains('contents')) { el.classList.remove('contents'); el.classList.add('layer'); }
    el.style.transformOrigin = `${ox}px ${oy}px`;
    return el;
  }
  // ribbon draw: progress 0..1 along the path (dir -1 draws from the end)
  function ribbon(svg, dir = 1) {
    const paths = $$('path', svg);
    const set = (p) => paths.forEach((path) => { path.style.strokeDashoffset = dir * (1 - p); });
    set(0);
    return set;
  }
  // a proxy whose value drives a setter, so time + scroll can share one property
  function driver(setter, init = 0) {
    const o = { p: init };
    return { o, render: () => setter(o.p) };
  }

  /* ---------- geometry repairs for Figma code-gen quirks ----------
     Masks of rotated / display:contents groups were emitted in the wrong
     coordinate space. Rebuild them from the Figma node bounds instead. */
  {
    // Phone (plaque row): screen window = Subtract mask bbox (145.61, 100.97, 197.38 × 357.95)
    const frame = $('[data-name="MU_student journey"]');
    const rotWrap = N('136:21263');
    if (frame && rotWrap) {
      const maskUrl = (frame.style.maskImage || frame.style.webkitMaskImage);
      ['maskImage', 'webkitMaskImage'].forEach((p) => { frame.style[p] = 'none'; });
      frame.classList.forEach((c) => { if (c.startsWith('mask-')) frame.classList.remove(c); });
      const win = document.createElement('div');
      win.className = 'phone-window';
      Object.assign(win.style, { position: 'absolute', left: '145.61px', top: '100.97px', width: '197.381px', height: '357.947px', overflow: 'hidden' });
      win.style.webkitMaskImage = win.style.maskImage = maskUrl;
      win.style.webkitMaskSize = win.style.maskSize = '100% 100%';
      win.style.webkitMaskRepeat = win.style.maskRepeat = 'no-repeat';
      rotWrap.before(win);
      win.appendChild(rotWrap);
      rotWrap.style.left = '-38.77px'; rotWrap.style.top = '-3.09px';
    }
    // Phone (last row): mask group + its content group become real boxes
    const mg = N('136:24235');
    const feedGroup = N('136:24242');
    if (mg && feedGroup) {
      mg.classList.remove('contents');
      Object.assign(mg.style, { width: '215.333px', height: '442px' });
      feedGroup.classList.remove('contents');
      Object.assign(feedGroup.style, { position: 'absolute', left: '0', top: '-11px', width: '215.333px', height: '442px' });
    }
  }

  /* ---------- reduced motion: final state, no pinning ---------- */
  if (reduce || !window.gsap) {
    $$('.ribbon path').forEach((p) => { p.style.strokeDashoffset = 0; });
    $$('.converge path').forEach((p) => { p.style.strokeDashoffset = 0; });
    new ResizeObserver(fit).observe(col);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });
  const EXPO = 'expo.out';
  const SMOOTH = 'power2.inOut';
  const mm = gsap.matchMedia();
  const desktop = '(min-width: 901px)';

  /* ======================================================================
     0. NAV + HEADER — quiet entrance, headline words rise from a mask
     ====================================================================== */
  const h1 = N('136:15844');
  if (h1) {
    h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
  }
  const intro = gsap.timeline({ defaults: { ease: EXPO } });
  intro
    .from(N('61646:1835'), { y: -16, opacity: 0, duration: 1 }, 0)
    .from(N('136:15836'), { y: 12, opacity: 0, duration: 1 }, 0.1)
    .from($$('.w > span', h1), { yPercent: 110, duration: 1.25, stagger: 0.045 }, 0.15)
    .from(N('136:15845'), { y: 16, opacity: 0, duration: 1.1 }, 0.55)
    .from(N('136:15846'), { y: 12, opacity: 0, duration: 1 }, 0.65)
    .from($$('.side-card'), { y: 28, opacity: 0, duration: 1.2, stagger: 0.09 }, 0.5);

  /* ======================================================================
     1. MONITOR — rises into place with perspective correction,
        screen powers on, a soft reflection glides across the glass
     ====================================================================== */
  {
    const st = scene('monitor');
    const inner = $('.stage-in', st);
    const card = N('136:24421');
    const bg = N('136:24422'), over = N('136:24424'), screenWrap = N('136:24426');
    const screen = $('img', screenWrap);
    inner.style.perspective = '1600px';

    // reflection masked to the exact screen silhouette (uses the screen PNG's alpha)
    const sheen = document.createElement('div');
    sheen.className = 'sheen';
    Object.assign(sheen.style, { left: '221.5px', top: '99px', width: '496.5px', height: '408.5px' });
    sheen.style.webkitMaskImage = sheen.style.maskImage = `url("${screen.currentSrc || screen.src}")`;
    card.appendChild(sheen);

    const rib = ribbon($('svg', N('136:24423')), st.dataset.dir1 ? -1 : 1);
    const d = driver(rib);
    let timeP = 0, scrollP = 0;
    const draw = () => { d.o.p = Math.max(timeP, scrollP); d.render(); };

    gsap.set(card, { transformOrigin: '50% 100%' });
    intro
      .from(card, { y: 110, rotationX: 14, scale: 0.94, opacity: 0, duration: 1.8, ease: EXPO }, 0.35)
      .from([bg, over], { scale: 1.14, duration: 2.4, ease: EXPO }, 0.35)
      .fromTo(screen, { clipPath: 'circle(0% at 50% 52%)', filter: 'brightness(0.25) saturate(0.6)' },
        { clipPath: 'circle(75% at 50% 52%)', filter: 'brightness(1) saturate(1)', duration: 1.5, ease: 'power2.out' }, 1.0)
      .fromTo(sheen, { backgroundPosition: '130% 0' }, { backgroundPosition: '-30% 0', duration: 2.2, ease: 'power2.inOut' }, 1.35)
      .to({ v: 0 }, { v: 0.42, duration: 2.2, ease: 'power2.inOut', onUpdate() { timeP = this.targets()[0].v; draw(); } }, 0.9);

    // ribbon continues with scroll and hands over to the billboard below
    ScrollTrigger.create({
      trigger: st, start: 'top 60%', end: 'bottom 10%', scrub: 0.8,
      onUpdate: (s) => { scrollP = 0.42 + 0.58 * s.progress; draw(); },
    });
    // glass keeps catching light as the page moves; screen drifts a touch (depth)
    gsap.to(sheen, { backgroundPosition: '-80% 0', ease: 'none', scrollTrigger: { trigger: st, start: 'top top', end: 'bottom top', scrub: 1 } });
    gsap.to(card, { rotationX: -4, y: -20, ease: 'none', scrollTrigger: { trigger: st, start: 'top top', end: 'bottom top', scrub: 1 } });
  }

  /* ======================================================================
     2. WEBSITE (billboard) — ribbon arrives from above, the site is revealed
        by a diagonal mask sweep, then its imagery settles in staggered depth
     ====================================================================== */
  {
    const st = scene('website');
    const rib = ribbon($('svg', N('136:24755')), st.dataset.dir2 ? -1 : 1);
    const screen = N('136:24760');
    const items = ['136:24954', '136:24956', '136:25006', '136:25024', '136:25005', '136:25065'].map(N).filter(Boolean);
    const badge = layer(N('136:25066'), screen);
    const card = layer(N('136:24854'), screen);
    const title = N('136:24807');
    const pattern = N('136:24761');

    const tl = gsap.timeline({ scrollTrigger: { trigger: st, start: 'top 85%', end: 'bottom 35%', scrub: 0.9 } });
    const r = driver(rib);
    tl.to(r.o, { p: 1, duration: 1, ease: 'none', onUpdate: r.render }, 0)
      .fromTo(screen,
        { clipPath: 'polygon(0% 0%, 0% 0%, -30% 100%, -30% 100%)' },
        { clipPath: 'polygon(0% 0%, 130% 0%, 100% 100%, -30% 100%)', duration: 0.42, ease: SMOOTH }, 0.12)
      .from(card, { scale: 1.06, y: 14, duration: 0.5, ease: 'power2.out' }, 0.18)
      .from(title, { y: 10, opacity: 0, duration: 0.25 }, 0.3)
      .from(items, { y: 26, opacity: 0, scale: 0.94, rotation: (i) => (i % 2 ? 2 : -2), duration: 0.3, stagger: 0.05 }, 0.36)
      .from(badge, { scale: 0.2, rotation: -60, opacity: 0, duration: 0.25, ease: 'back.out(1.6)' }, 0.62)
      // parallax inside the screen once revealed (each layer at its own depth)
      .to(pattern, { y: -14, duration: 0.4, ease: 'none' }, 0.6)
      .to(items[0], { y: -6, duration: 0.4, ease: 'none' }, 0.6)
      .to(items[2], { y: -10, duration: 0.4, ease: 'none' }, 0.6)
      .to(items[3], { y: -4, duration: 0.4, ease: 'none' }, 0.6);
  }

  /* ======================================================================
     3a. PLAQUE — gentle 3D swing into place, light rakes across the acrylic
     3b. PHONE  — rises and untilts, then its screen scrolls once settled
     ====================================================================== */
  {
    const st = scene('plaque-phone');
    const plaquePanel = N('136:21251');
    const plaqueImg = N('136:21252');
    plaquePanel.style.perspective = '1100px';

    // reflection clipped to the plaque's acrylic face (image space of the 900×600 photo)
    const glint = document.createElement('div');
    glint.className = 'sheen';
    Object.assign(glint.style, {
      left: '0', top: '0', width: '100%', height: '100%',
      clipPath: 'polygon(32.3% 21.6%, 68.2% 21.4%, 68.4% 74.8%, 32.2% 75.1%)',
      backgroundSize: '220% 100%', mixBlendMode: 'soft-light', opacity: '1',
    });
    const glint2 = glint.cloneNode();
    glint2.style.mixBlendMode = 'screen';
    glint2.style.opacity = '.55';
    plaqueImg.append(glint, glint2);

    gsap.timeline({ scrollTrigger: { trigger: st, start: 'top 95%', end: 'center 45%', scrub: 1 } })
      .fromTo(plaqueImg, { rotationY: -16, rotationX: 7, scale: 1.16, transformOrigin: '50% 50%' },
        { rotationY: 0, rotationX: 0, scale: 1, duration: 1, ease: 'power2.out' }, 0)
      .fromTo([glint, glint2], { backgroundPosition: '140% 0' }, { backgroundPosition: '-40% 0', duration: 1, ease: 'none' }, 0.15);
    // after settling the plaque leans away very slightly as it exits
    gsap.to(plaqueImg, { rotationY: 6, ease: 'none', scrollTrigger: { trigger: st, start: 'center 40%', end: 'bottom top', scrub: 1 } });

    // phone: wrap its layers so the whole hand+phone moves as one object
    const phonePanel = N('136:21253');
    const tilt = document.createElement('div');
    tilt.className = 'tilt';
    while (phonePanel.firstChild) tilt.appendChild(phonePanel.firstChild);
    phonePanel.appendChild(tilt);
    phonePanel.style.perspective = '1200px';
    const screenFrame = $('[data-name="MU_student journey"]', phonePanel);
    const screenKids = Array.from(screenFrame.children);
    const rib = ribbon($('svg', N('136:21256')), st.dataset.dir3 ? -1 : 1);
    const r = driver(rib);

    const tl = gsap.timeline({ scrollTrigger: { trigger: st, start: 'top 95%', end: 'bottom 15%', scrub: 1 } });
    tl.fromTo(tilt, { y: 90, rotation: -6, rotationX: 12, scale: 1.1, transformOrigin: '50% 85%' },
      { y: 0, rotation: 0, rotationX: 0, scale: 1, duration: 0.45, ease: 'power3.out' }, 0)
      .to(r.o, { p: 1, duration: 0.6, ease: 'none', onUpdate: r.render }, 0.1)
      // screen content only starts moving once the phone has settled
      .to(screenKids, { y: -235, duration: 0.5, ease: 'power1.inOut' }, 0.48);
  }

  /* ======================================================================
     4. BRAND IDENTITY — pinned: stickers slap on with staggered scale and
        rotation, the colour squares fly in and lock into their ring
     ====================================================================== */
  mm.add({ desk: desktop, mob: '(max-width: 900px)' }, (ctx) => {
    const { desk } = ctx.conditions;
    const st = scene('brand');
    const left = N('136:21661');
    const right = N('136:21729');
    const stickers = [
      layer(N('136:25077'), left), // logo
      N('136:21662'), // photo
      N('136:21663'), // stamp
      layer(N('136:25095'), left), // seal
      N('136:21713'), N('136:21714'),
    ];
    const rot = [-14, 22, -28, 30, -10, 12];
    const stripes = N('136:21715');
    const squares = ['136:21730', '136:21731', '136:21732', '136:21733', '136:21734', '136:21735', '136:21736', '136:21737'].map(N);
    const cx = 230, cy = 300;

    // pin holds the scene while the last pieces lock in; the assembly itself
    // starts as the panels enter, so they never arrive empty
    const pinST = desk && ScrollTrigger.create({ trigger: st, start: 'center center', end: '+=70%', pin: st, pinSpacing: true, anticipatePin: 1 });
    const tl = gsap.timeline({
      scrollTrigger: desk
        ? { trigger: st, start: 'top 85%', end: () => pinST.end, scrub: 0.8 }
        : { trigger: st, start: 'top 80%', end: 'bottom 40%', scrub: 0.8 },
    });
    tl.from(stripes, { yPercent: 100, duration: 0.3, ease: 'power3.out' }, 0);
    stickers.forEach((el, i) => {
      tl.from(el, { scale: 0.35, rotation: rot[i], opacity: 0, y: 30, duration: 0.32, ease: 'back.out(1.25)' }, 0.06 + i * 0.07);
    });
    squares.forEach((sq, i) => {
      const x = parseFloat(sq.style.left || getComputedStyle(sq).left) + 57.5 - cx;
      const y = parseFloat(getComputedStyle(sq).top) + 57.5 - cy;
      const a = Math.atan2(y, x);
      tl.from(sq, {
        x: Math.cos(a) * 240 + (i % 2 ? 40 : -40),
        y: Math.sin(a) * 220,
        rotation: (i % 2 ? 1 : -1) * (35 + i * 6),
        scale: 0.55, opacity: 0,
        duration: 0.45, ease: 'power3.out',
      }, 0.1 + i * 0.055);
    });
    tl.to({}, { duration: 0.15 }); // brief hold before release
  });

  /* ======================================================================
     5. FINAL SCREEN — pinned: a horizontal wipe with a light edge reveals
        the screen while two ribbons converge behind the billboard
     ====================================================================== */
  mm.add({ desk: desktop, mob: '(max-width: 900px)' }, (ctx) => {
    const { desk } = ctx.conditions;
    const st = scene('final');
    const card = N('136:25241');
    const screen = N('136:25250');
    const bg = N('136:25243');
    let conv = $('.converge', card);
    if (!conv) {
      // two strands in the case-study palette; sandwiched between photo and billboard cut-out
      conv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      conv.setAttribute('class', 'converge');
      conv.setAttribute('viewBox', '0 0 941 624');
      conv.innerHTML = `
        <defs>
          <linearGradient id="cvA" gradientUnits="userSpaceOnUse" x1="-40" y1="0" x2="640" y2="0">
            <stop stop-color="#E38330"/><stop offset=".5" stop-color="#F7D344"/><stop offset="1" stop-color="#39B6D8"/></linearGradient>
          <linearGradient id="cvB" gradientUnits="userSpaceOnUse" x1="990" y1="0" x2="380" y2="0">
            <stop stop-color="#39B6D8"/><stop offset=".5" stop-color="#F7D344"/><stop offset="1" stop-color="#E38330"/></linearGradient>
        </defs>
        <path pathLength="1" d="M -40 372 C 40 408 58 560 228 576 C 392 591 566 548 628 452" stroke="url(#cvA)" stroke-width="22.28" fill="none"/>
        <path pathLength="1" d="M 990 262 C 930 214 902 86 760 66 C 624 47 470 74 398 150" stroke="url(#cvB)" stroke-width="22.28" fill="none"/>`;
      N('136:25246').before(conv);
      $$('path', conv).forEach((p) => { p.style.strokeDasharray = '1 1'; });
    }
    // dark "powered-off" panel under the screen so the wipe reveals from black,
    // not from the stock photo's original billboard poster
    if (!$('.screen-off', card)) {
      const off = document.createElement('div');
      off.className = 'screen-off';
      Object.assign(off.style, {
        position: 'absolute', left: '123.92px', top: '135.53px', width: '684.452px', height: '337.869px',
        background: 'radial-gradient(120% 90% at 50% 40%, #1d2a26 0%, #0b100f 70%)',
      });
      off.style.webkitMaskImage = off.style.maskImage = screen.style.maskImage;
      off.style.webkitMaskSize = off.style.maskSize = '100% 100%';
      off.style.webkitMaskRepeat = off.style.maskRepeat = 'no-repeat';
      screen.before(off);
    }
    const strands = $$('path', conv);
    const edge = document.createElement('div');
    edge.className = 'wipe-edge';
    Object.assign(edge.style, { left: '123.92px', top: '135.54px', height: '337.87px' });
    card.appendChild(edge);
    strands.forEach((p) => { p.style.strokeDashoffset = 1; });
    $('.stage-in', st).style.perspective = '1600px';

    const pinST = desk && ScrollTrigger.create({ trigger: st, start: 'center center', end: '+=90%', pin: st, pinSpacing: true, anticipatePin: 1 });
    const tl = gsap.timeline({
      scrollTrigger: desk
        ? { trigger: st, start: 'top 45%', end: () => pinST.end, scrub: 0.9 }
        : { trigger: st, start: 'top 80%', end: 'bottom 30%', scrub: 0.9 },
    });
    tl.fromTo(screen, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: SMOOTH }, 0.08)
      .fromTo(edge, { x: 0, opacity: 0 }, { x: 684.45, duration: 0.55, ease: SMOOTH }, 0.08)
      .to(edge, { opacity: 1, duration: 0.06, ease: 'none' }, 0.08)
      .to(edge, { opacity: 0, duration: 0.1, ease: 'none' }, 0.56)
      .fromTo(screen, { filter: 'brightness(1.5) saturate(0.8)' }, { filter: 'brightness(1) saturate(1)', duration: 0.4, ease: 'power2.out' }, 0.3)
      .to(strands[0], { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, 0.15)
      .to(strands[1], { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, 0.22)
      .fromTo(bg, { scale: 1.06 }, { scale: 1, duration: 0.9, ease: 'power2.out' }, 0);
    // approach: card straightens from a slight tilt before the pin engages
    gsap.fromTo(card, { rotationX: 8, y: 40, transformOrigin: '50% 100%' }, {
      rotationX: 0, y: 0, ease: 'power2.out',
      scrollTrigger: { trigger: st, start: 'top bottom', end: 'center center', scrub: 1 },
    });
  });

  /* ======================================================================
     TEXT SECTIONS — calm editorial reveals (time-based, so reading is never
     held hostage by scroll position)
     ====================================================================== */
  $$('[data-scene="text"]').forEach((sec) => {
    const block = $('[data-name="Block"]', sec);
    const label = block && block.children[0];
    const head = block && block.children[1];
    const rest = $$(':scope > div > *', sec).filter((el) => el !== block && !block?.contains(el) && !el.contains(block));
    const bullets = $$('img[src*="imgArrow"]', sec).map((i) => i.closest('[data-node-id]'));
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 78%', toggleActions: 'play none none reverse' } });
    if (label) tl.from(label, { y: 10, opacity: 0, duration: 0.8 }, 0);
    if (head) tl.from(head, { y: 26, opacity: 0, duration: 1.1, ease: EXPO }, 0.08);
    const body = $$('[data-node-id]', sec).filter((el) => el.parentElement === (block?.parentElement) && el !== block);
    tl.from(body, { y: 18, opacity: 0, duration: 1, stagger: 0.08, ease: EXPO }, 0.2);
    if (bullets.length) tl.from(bullets, { x: -12, opacity: 0, duration: 0.7, stagger: 0.06 }, 0.45);
  });

  /* ======================================================================
     TYPOGRAPHY — the specimen rises out of the blue panel
     ====================================================================== */
  {
    const st = scene('type');
    const glyph = N('61646:4108');
    const left = N('61646:4098');
    gsap.fromTo(glyph, { yPercent: 38 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: st, start: 'top bottom', end: 'center 40%', scrub: 1.2 } });
    gsap.from(Array.from(left.children), {
      y: 30, opacity: 0, duration: 1.1, stagger: 0.12, ease: EXPO,
      scrollTrigger: { trigger: st, start: 'top 72%', toggleActions: 'play none none reverse' },
    });
  }

  /* ======================================================================
     COLLAGE — rows drift in opposite directions while tiles unshutter
     ====================================================================== */
  {
    const st = scene('collage');
    const rows = $$('.row', st);
    const tl = gsap.timeline({ scrollTrigger: { trigger: st, start: 'top 90%', end: 'bottom 40%', scrub: 1 } });
    rows.forEach((row, i) => {
      const tiles = $$('.tile', row);
      tl.fromTo(tiles, { clipPath: 'inset(0% 0% 100% 0%)', y: 24 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 0.35, stagger: 0.07, ease: 'power3.out' }, i * 0.12)
        .fromTo(row, { x: i % 2 ? 40 : -40 }, { x: 0, duration: 0.8, ease: 'power2.out' }, 0);
    });
  }

  /* ======================================================================
     PROFILE + PHONE — card assembles, phone glides up and its feed scrolls
     ====================================================================== */
  {
    const st = scene('profile');
    const left = N('136:24216');
    const cardBits = [N('136:24218'), N('136:24221'), N('136:24224'), N('136:24225'), N('136:24226'), N('136:24231'), N('136:24229'), N('136:24227'), N('136:24219')];
    const right = N('136:24232');
    const wrap = document.createElement('div');
    wrap.className = 'tilt';
    while (right.firstChild) wrap.appendChild(right.firstChild);
    right.appendChild(wrap);
    const feed = $('[data-name="MU_Final journey"]', right);
    const tl = gsap.timeline({ scrollTrigger: { trigger: st, start: 'top 90%', end: 'bottom 20%', scrub: 1 } });
    tl.from(cardBits[0], { y: 50, opacity: 0, duration: 0.3 }, 0)
      .from(cardBits[1], { scaleY: 0, transformOrigin: '50% 0%', duration: 0.3, ease: 'power3.inOut' }, 0.06)
      .from([cardBits[2], cardBits[3]], { scale: 0.5, opacity: 0, transformOrigin: '50% 50%', duration: 0.22, ease: 'back.out(1.4)' }, 0.2)
      .from(cardBits.slice(4), { y: 12, opacity: 0, duration: 0.2, stagger: 0.03 }, 0.26)
      .fromTo(wrap, { y: 120, scale: 1.08 }, { y: 0, scale: 1, duration: 0.45, ease: 'power3.out' }, 0.05)
      .to(Array.from(feed.children), { y: -250, duration: 0.5, ease: 'power1.inOut' }, 0.48);
  }

  /* ======================================================================
     RELATED + FOOTER
     ====================================================================== */
  gsap.from(scene('ymal'), { y: 60, opacity: 0, duration: 1.2, ease: EXPO, scrollTrigger: { trigger: scene('ymal'), start: 'top 85%', toggleActions: 'play none none reverse' } });

  /* ---------- keep everything honest on resize / late image loads ---------- */
  let raf;
  new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { fit(); ScrollTrigger.refresh(); }); }).observe(col);
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
