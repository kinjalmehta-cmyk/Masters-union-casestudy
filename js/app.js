/* Salesken × Masters' Union — time-based section animations
 *
 * Every animation is triggered once, when its section enters the viewport,
 * and then plays on its own clock (no scroll scrubbing, no hover, no clicks).
 * Entrances play once and never replay. The two continuous loops (the tile
 * ring and the website rows) run seamlessly and pause while offscreen.
 */
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const N = (id) => document.querySelector(`[data-node-id="${id}"]`);
  const scene = (name) => $(`[data-scene="${name}"]`);
  const asset = (k) => { const i = $(`#xassets [data-k="${k}"]`); return i ? i.getAttribute('src') : ''; };

  /* ---------- scale Figma stages to the column ---------- */
  const col = $('.col');
  const fit = () => doc.style.setProperty('--k', col.clientWidth / 941);
  fit();
  new ResizeObserver(fit).observe(col);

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
    // Phone (profile row): mask group + its content group become real boxes
    const mg = N('136:24235');
    const feedGroup = N('136:24242');
    if (mg && feedGroup) {
      mg.classList.remove('contents');
      Object.assign(mg.style, { width: '215.333px', height: '442px' });
      feedGroup.classList.remove('contents');
      Object.assign(feedGroup.style, { position: 'absolute', left: '0', top: '-11px', width: '215.333px', height: '442px' });
    }
  }

  const ready = () => doc.classList.remove('anim-wait');

  /* ---------- reduced motion: the design exactly as drawn, nothing moves ---------- */

  /* ---------- page chrome from the reference layout ----------
     nav gains its hairline once the page scrolls; the left contents rail
     appears after the hero, marks the story in view and jumps to it */
  {
    const nav = $('.nav');
    const heroGrid = $('.rf .hero-grid');
    let lastY = scrollY;
    const toc = $('.rf .toc');
    const rail = $('.toc-rail', toc);
    const stories = $$('.col .story');
    stories.forEach((sec, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', $('.story-title', sec).textContent);
      b.appendChild(document.createElement('i'));
      b.addEventListener('click', () => {
        const y = sec.getBoundingClientRect().top + scrollY - 88;
        window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      });
      li.appendChild(b); rail.appendChild(li);
    });
    const marks = $$('i', rail);
    const update = () => {
      const y = scrollY;
      nav.classList.toggle('scrolled', y > 4);
      // like the reference: the nav slides away while reading down, returns on any scroll up
      if (y > 64 && y > lastY + 2) nav.classList.add('nav-hidden');
      else if (y < lastY - 2 || y <= 64) nav.classList.remove('nav-hidden');
      lastY = y;
      toc.classList.toggle('on', heroGrid.getBoundingClientRect().top < 0);
      let cur = 0;
      stories.forEach((sec, i) => { if (sec.getBoundingClientRect().top < innerHeight * 0.5) cur = i; });
      marks.forEach((m, i) => {
        m.style.width = i === cur ? '28px' : '16px';
        m.style.opacity = i === cur ? '0.9' : '0.25';
        m.parentNode.toggleAttribute('aria-current', i === cur);
      });
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  if (reduce || !window.gsap) { ready(); return; }

  gsap.defaults({ ease: 'power3.out' });

  /* ---------- helpers ---------- */
  // run fn once, the first time el is sufficiently in view
  function onceInView(el, fn, threshold = 0.35) {
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
    }, { threshold });
    io.observe(el);
  }
  // keep a looping animation running only while its section is on screen
  function loopInView(el, anim, threshold = 0.2) {
    let started = false;
    new IntersectionObserver((entries) => {
      const vis = entries[entries.length - 1].isIntersecting;
      if (vis) { started = true; anim.play(); } else if (started) anim.pause();
    }, { threshold }).observe(el);
  }
  /* ======================================================================
     S01  MONITOR — on page load: fades in, rises slightly, scales up a hair;
          once settled, a single soft reflection crosses the screen
     ====================================================================== */
  {
    const card = N('136:24421');
    const screenWrap = N('136:24426');
    const screen = $('img', screenWrap);
    const sheen = document.createElement('div');
    sheen.className = 'sheen';
    Object.assign(sheen.style, { left: '221.5px', top: '99px', width: '496.5px', height: '408.5px', opacity: '0' });
    sheen.style.webkitMaskImage = sheen.style.maskImage = `url("${screen.getAttribute('src')}")`;
    card.appendChild(sheen);

    gsap.set(card, { opacity: 0, y: 26, scale: 0.975, transformOrigin: '50% 55%' });
    const play = () => gsap.timeline({ delay: 0.15 })
      .to(card, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0)
      .to(card, { y: 0, scale: 1, duration: 1.4, ease: 'expo.out', clearProps: 'transform' }, 0)
      .set(sheen, { opacity: 1 }, 1.25)
      .fromTo(sheen, { backgroundPosition: '130% 0' }, { backgroundPosition: '-30% 0', duration: 1.7, ease: 'power2.inOut' }, 1.25)
      .set(sheen, { opacity: 0 });
    // wait for the screen image (bounded) so the entrance is never played over a blank frame
    Promise.race([screen.decode().catch(() => {}), new Promise((r) => setTimeout(r, 700))]).then(play);
  }

  /* ======================================================================
     S02  IMMERSIONS WEBSITE — the page inside the screen scrolls like a real
          visit: Domestic → Company → Global Immersion, then holds.
          Mockup, background and ribbons never move.
     ====================================================================== */
  {
    const screen = N('136:24760');
    const strip = document.createElement('div');
    strip.className = 'strip';
    while (screen.firstChild) strip.appendChild(screen.firstChild);
    screen.appendChild(strip);

    // live-site panels, sized to the design's panel width (413px) in the screen
    const PX = 105.6, PW = 413, PH = 413 * 506 / 834, GAP = 72;
    const P1 = 102.7, P2 = P1 + 238.08 + GAP, P3 = P2 + PH + GAP;
    const LABEL_DY = 84.95; // design: label centre sits 84.95px below its panel's top
    const panels = [
      { top: P2, img: asset('immCompany'), name: 'Company Immersion', fig: asset('railCompany'), fw: 80.33, fh: 222.78 },
      { top: P3, img: asset('immGlobal'), name: 'Global Immersion', fig: asset('railGlobal'), fw: 144.47, fh: 121.52 },
    ];
    // the rail's dashed line continues down the page
    const rail = N('136:24811');
    [417.9, 828.98].forEach((t) => { const c = rail.cloneNode(true); c.removeAttribute('data-node-id'); c.style.top = `${t}px`; strip.appendChild(c); });
    const label = N('136:24851');
    const FIG_K = 0.433; // live → screen scale (624px screen ↔ 1440px viewport)
    panels.forEach((p) => {
      const im = new Image();
      im.className = 'imm-panel'; im.alt = ''; im.decoding = 'async'; im.src = p.img;
      Object.assign(im.style, { left: `${PX}px`, top: `${p.top}px`, width: `${PW}px`, height: `${PH}px` });
      strip.appendChild(im);
      const fig = new Image();
      fig.className = 'imm-figure'; fig.alt = ''; fig.src = p.fig;
      const fw = p.fw * FIG_K, fh = p.fh * FIG_K;
      Object.assign(fig.style, { left: `${52.69 - fw / 2}px`, top: `${p.top - 18.5 - fh / 2}px`, width: `${fw}px`, height: `${fh}px` });
      strip.appendChild(fig);
      const l = label.cloneNode(true);
      l.removeAttribute('data-node-id'); $$('[data-node-id]', l).forEach((e) => e.removeAttribute('data-node-id'));
      l.style.top = `${p.top + LABEL_DY}px`;
      $('p', l).textContent = p.name;
      strip.appendChild(l);
    });

    const stop1 = -(P2 - P1), stop2 = -(P3 - P1);
    onceInView(scene('website'), () => {
      gsap.timeline({ delay: 0.5 })
        .to(strip, { y: stop1, duration: 1.5, ease: 'power2.inOut' })
        .to(strip, { y: stop2, duration: 1.5, ease: 'power2.inOut' }, '+=0.75');
    }, 0.5);
  }

  /* ======================================================================
     S03  PLAQUE rises and fades in, then a shine crosses its face twice.
          PHONE stays put; only its screen content scrolls, then holds.
     ====================================================================== */
  {
    const st = scene('plaque-phone');
    const plaqueImg = N('136:21252');
    // reflection clipped to the plaque's acrylic face (image space of the 900×600 photo)
    const glint = document.createElement('div');
    glint.className = 'sheen';
    Object.assign(glint.style, {
      left: '0', top: '0', width: '100%', height: '100%',
      clipPath: 'polygon(32.3% 21.6%, 68.2% 21.4%, 68.4% 74.8%, 32.2% 75.1%)',
      backgroundSize: '220% 100%', mixBlendMode: 'soft-light', backgroundPosition: '140% 0',
    });
    const glint2 = glint.cloneNode();
    glint2.style.mixBlendMode = 'screen';
    glint2.style.opacity = '.55';
    plaqueImg.append(glint, glint2);
    const plaqueCard = N('136:21251');
    gsap.set(plaqueCard, { opacity: 0, y: 36 });

    const feed = Array.from($('[data-name="MU_student journey"]').children);

    onceInView(st, () => {
      gsap.timeline()
        .to(plaqueCard, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0)
        .to(plaqueCard, { y: 0, duration: 1.2, ease: 'expo.out', clearProps: 'transform' }, 0)
        .fromTo([glint, glint2], { backgroundPosition: '140% 0' }, { backgroundPosition: '-40% 0', duration: 1.3, ease: 'power2.inOut' }, 1.0)
        .fromTo([glint, glint2], { backgroundPosition: '140% 0' }, { backgroundPosition: '-40% 0', duration: 1.3, ease: 'power2.inOut' }, 2.7)
        .set([glint, glint2], { display: 'none' });
      gsap.timeline({ delay: 0.9 })
        .to(feed, { y: -118, duration: 1.4, ease: 'power2.inOut' })
        .to(feed, { y: -235, duration: 1.4, ease: 'power2.inOut' }, '+=0.6');
    }, 0.4);
  }

  /* ======================================================================
     S04  STICKERS pop on one by one (scale + fade + slight turn) and settle
          exactly where they were drawn.
          RING of tiles orbits continuously and seamlessly; tiles stay upright.
     ====================================================================== */
  {
    const st = scene('brand');
    // the four stickers, bottom-to-top as layered in the design; the two texts stay put
    const stickers = ['61653:10802', '61653:10803', '61653:10806', '61653:10836'].map(N);
    const turn = [-8, 9, -7, 6];
    stickers.forEach((el, i) => gsap.set(el, { opacity: 0, scale: 0.62, rotation: turn[i] }));
    onceInView(st, () => {
      gsap.to(stickers, {
        opacity: 1, scale: 1, rotation: 0,
        duration: 0.6, ease: 'power3.out', stagger: 0.13, delay: 0.2,
        clearProps: 'transform,opacity',
      });
    }, 0.35);

    // ring: tile centres from the design, orbiting the ring's centre as a rigid ring
    const C = [237.25, 287.5];
    const tiles = [
      ['61653:10870', 72, 155], ['61653:10904', 159, 101], ['61653:10908', 253, 123], ['61653:10912', 310, 207],
      ['61653:10913', 286, 305], ['61653:10918', 203, 357], ['61653:10922', 106, 338], ['61653:10960', 49, 254],
    ].map(([id, x, y]) => ({ el: N(id), dx: x + 57.5 - C[0], dy: y + 57.5 - C[1] }));
    const orbit = { a: 0 };
    const draw = () => {
      const r = orbit.a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      tiles.forEach((t) => {
        const x = t.dx * c - t.dy * s - t.dx, y = t.dx * s + t.dy * c - t.dy;
        t.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
    };
    const spin = gsap.to(orbit, { a: 360, duration: 42, ease: 'none', repeat: -1, paused: true, onUpdate: draw });
    loopInView(N('61653:10869'), spin);
  }

  /* ======================================================================
     S05  STUDENTS BILLBOARD — slow fade in with a subtle rise; once settled,
          the page on the billboard screen scrolls down like a real visit to
          reveal the partner-logo strip, then holds. Billboard and room stay put.
     ====================================================================== */
  {
    const card = N('61653:10964');
    const screen = N('61653:10973');
    const strip = document.createElement('div');
    strip.className = 'strip';
    while (screen.firstChild) strip.appendChild(screen.firstChild);
    screen.appendChild(strip);
    // screen window is 337.87px tall; the page inside it is 447.03px
    const SCROLL = -(447.033 - 337.869);
    gsap.set(card, { opacity: 0, y: 34 });
    onceInView(scene('students'), () => {
      gsap.timeline()
        .to(card, { opacity: 1, duration: 1.6, ease: 'power1.out' }, 0)
        .to(card, { y: 0, duration: 1.8, ease: 'power3.out', clearProps: 'transform' }, 0)
        .to(strip, { y: SCROLL * 0.55, duration: 0.75, ease: 'power2.inOut' }, 1.2)
        .to(strip, { y: SCROLL, duration: 0.65, ease: 'power2.inOut' }, '+=0.25');
    }, 0.3);
  }

  /* ======================================================================
     S06  WEBSITE ROWS — three seamless marquees (← → ←) at one steady speed
     ====================================================================== */
  {
    const st = scene('rows');
    const SPEED = 34; // px per second in design units
    const tl = gsap.timeline({ paused: true });
    $$('.mrow', st).forEach((row) => {
      const W = +row.dataset.w, dir = +row.dataset.dir;
      const track = $('.mtrack', row);
      const base = $$('.mtile', track);
      [-1, 1, 2].forEach((m) => base.forEach((t) => {
        const c = t.cloneNode(true);
        c.style.left = `${parseFloat(t.style.left) + m * W}px`;
        c.setAttribute('aria-hidden', 'true');
        track.appendChild(c);
      }));
      // dir -1: right → left; dir +1: left → right. Both start from the design frame.
      tl.fromTo(track, { x: 0 }, { x: dir * W, duration: W / SPEED, ease: 'none', repeat: -1, force3D: true }, 0);
    });
    loopInView(st, tl, 0.05);
  }

  /* ======================================================================
     S07  TYPEFACE & COLOURS — the card fades up, then each spec is called
          out in turn: Headline, then Subtext, then CTA. Each label rises in,
          its connecting line draws left → right, and the square endpoint
          lands. The specimen on the right and the gradient Aa12 stay still.
     ====================================================================== */
  {
    const card = N('61653:13430');
    const steps = [0, 1, 2].map((k) => ({
      grp: $(`.type-grp[data-type-step="${k}"]`, card),
      line: $(`.type-line[data-type-step="${k}"]`, card),
      sq: $(`.type-sq[data-type-step="${k}"]`, card),
    }));
    gsap.set(card, { opacity: 0, y: 22 });
    steps.forEach((s) => {
      gsap.set(s.grp, { opacity: 0, y: 10 });
      gsap.set(s.line, { clipPath: 'inset(0% 100% 0% 0%)' });
      gsap.set(s.sq, { opacity: 0 });
    });
    onceInView(scene('type'), () => {
      const tl = gsap.timeline();
      tl.to(card, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0)
        .to(card, { y: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform' }, 0);
      let t = 0.6;
      steps.forEach((s) => {
        tl.to(s.grp, { opacity: 1, duration: 0.6, ease: 'power2.out' }, t)
          .to(s.grp, { y: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform' }, t)
          .to(s.line, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: 'power2.inOut' }, t + 0.45)
          .to(s.sq, { opacity: 1, duration: 0.25, ease: 'power1.out' }, t + 0.95);
        t += 1.3;
      });
    }, 0.35);
  }

  /* ======================================================================
     S08  PROFILE + PHONE — the profile card glides up into place and its
          orange cover unrolls top → bottom; the phone's feed scrolls, holds
     ====================================================================== */
  {
    const panel = N('136:24216');
    const pcard = document.createElement('div');
    pcard.className = 'pcard';
    while (panel.firstChild) pcard.appendChild(panel.firstChild);
    panel.appendChild(pcard);
    const cover = N('136:24221');
    gsap.set(pcard, { opacity: 0, y: 36 });
    gsap.set(cover, { clipPath: 'inset(0% 0% 100% 0%)' });
    onceInView(scene('profile'), () => {
      gsap.timeline()
        .to(pcard, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0)
        .to(pcard, { y: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform' }, 0)
        .to(cover, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power2.inOut', clearProps: 'clipPath' }, 0.25);
    }, 0.4);
    const feed = Array.from($('[data-name="MU_Final journey"]').children);
    onceInView(scene('profile'), () => {
      gsap.timeline({ delay: 0.6 })
        .to(feed, { y: -125, duration: 1.4, ease: 'power2.inOut' })
        .to(feed, { y: -250, duration: 1.4, ease: 'power2.inOut' }, '+=0.6');
    }, 0.4);
  }

  /* ======================================================================
     S09  BUS-STOP HOARDING — the card glides up into place while the photo
          inside settles from a gentle zoom, then stays static
     ====================================================================== */
  {
    const card = N('61653:13667');
    const photo = N('61653:13668');
    gsap.set(card, { opacity: 0, y: 48 });
    gsap.set(photo, { scale: 1.08, transformOrigin: '50% 60%' });
    onceInView(scene('busstop'), () => {
      gsap.timeline()
        .to(card, { opacity: 1, duration: 1.0, ease: 'power2.out' }, 0)
        .to(card, { y: 0, duration: 1.3, ease: 'power3.out', clearProps: 'transform' }, 0)
        .to(photo, { scale: 1, duration: 1.8, ease: 'power3.out', clearProps: 'transform' }, 0);
    }, 0.3);
  }

  /* ======================================================================
     S10  RETRO TV stays static; T-SHIRT slowly fades in with a subtle rise
     ====================================================================== */
  {
    const tee = N('61653:13706');
    gsap.set(tee, { opacity: 0, y: 30 });

    /* The TV screen plays the dev site's fund statement (Statement.astro) to
       its end state, on a clock instead of scroll scrub, and a bit faster:
       words brighten .5 → 1 in a stagger, strong words settle up 3px, each
       icon chip opens its gap and pops in, and the two ribbons draw in from
       the screen edges to the text, then complete through the middle. */
    const tv = N('61653:13681');
    const text = $('.tvf-text', tv);
    const svg = $('.tvf-rib', tv);
    const ribL = $('[data-tvf-ribbon="left"]', tv);
    const ribR = $('[data-tvf-ribbon="right"]', tv);

    // fix each line's width at its final size so opening chips push words
    // along the line instead of re-centring it (as the dev site does)
    $$('.tvf-l', text).forEach((l) => {
      l.style.display = 'inline-block';
      const w = Math.ceil(l.offsetWidth) + 1;
      Object.assign(l.style, { display: 'block', width: `${w}px`, marginInline: 'auto', textAlign: 'left' });
    });

    // where along each path the ribbon reaches the statement's edges
    const vb = svg.viewBox.baseVal;
    const cs = getComputedStyle(svg);
    const toVB = (x) => ((x - parseFloat(cs.left)) / parseFloat(cs.width)) * vb.width;
    const edgeL = toVB(text.offsetLeft), edgeR = toVB(text.offsetLeft + text.offsetWidth);
    const reach = (p, X) => {
      const L = p.getTotalLength();
      for (let i = 0; i <= 160; i++) if (p.getPointAtLength((L * i) / 160).x < X) return i / 160;
      return 0.5;
    };
    const y = reach(ribR, edgeR);
    const b = 1 - reach(ribL, edgeL);

    // drawSVG-style segments [a, e] (fractions of the path) via dashes
    const seg = (p) => {
      const L = p.getTotalLength();
      const o = { a: 0, e: 1 };
      o.draw = () => {
        const len = Math.max(0, o.e - o.a) * L;
        p.style.strokeDasharray = `${len} ${L * 2}`;
        p.style.strokeDashoffset = `${-o.a * L}`;
      };
      return o;
    };
    const sL = seg(ribL), sR = seg(ribR);

    const words = $$('.tvf-w', text);
    const items = $$('.tvf-w, .tvf-chip', text);
    const p = 0.12, m = 0.5, h = 1.2, g = (i) => h + i * p;
    const end = g(words.length - 1) + m;
    const w0 = 0.3, w1 = 0.6;

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl.fromTo(sL, { a: 1, e: 1 }, { a: 1 - b, duration: end - w0, onUpdate: sL.draw }, w0)
      .to(sL, { a: 0, duration: w1, onUpdate: sL.draw }, end)
      .fromTo(sR, { a: 0, e: 0 }, { e: y, duration: end - w0, onUpdate: sR.draw }, w0)
      .to(sR, { e: 1, duration: w1, onUpdate: sR.draw }, end);
    sL.draw(); sR.draw();

    tl.fromTo(words, { opacity: 0.5 }, { opacity: 1, duration: m, ease: 'power1.out', stagger: { each: p, ease: 'none' } }, h);
    words.forEach((w, i) => {
      if (w.classList.contains('tvf-s')) tl.fromTo(w, { y: 3 }, { y: 0, duration: m, ease: 'power2.out', clearProps: 'transform' }, g(i));
    });
    let last = -1;
    items.forEach((el) => {
      if (el.classList.contains('tvf-w')) { last = words.indexOf(el); return; }
      const t = g(Math.max(0, last)) + m * 0.4;
      tl.fromTo(el, { width: '0em', marginLeft: '0em', marginRight: '0em' },
                    { width: '1.0833em', marginLeft: '0.28em', marginRight: '0.03em', duration: 0.25, ease: 'power2.out' }, t - 0.1)
        .fromTo(el, { opacity: 0, scale: 0.4, y: 12, rotate: -8 },
                    { opacity: 1, scale: 1, y: 0, rotate: 2, duration: 0.45, ease: 'back.out(1.6)' }, t + 0.05)
        .to(el, { rotate: 0, duration: 0.25, ease: 'power2.out', clearProps: 'transform' }, t + 0.5);
    });
    tl.progress(0).pause();

    onceInView(scene('tv-tee'), () => {
      gsap.timeline()
        .to(tee, { opacity: 1, duration: 1.6, ease: 'power1.out' }, 0)
        .to(tee, { y: 0, duration: 1.8, ease: 'power3.out', clearProps: 'transform' }, 0);
      gsap.delayedCall(0.35, () => tl.timeScale(1.7).play());
    }, 0.35);
  }

  /* ======================================================================
     S11  LAPTOP SCREEN switches on: black → backlight → content painted in
          top to bottom with a soft glow, then stays lit.
     S12  …then the live site's "Where student ideas become companies" card
          stack plays inside it: each venture card slides up and sticks 8px
          (scaled) below the last; the card beneath eases to 0.96 and takes a
          6% shade, exactly as the live ScrollTrigger timeline does.
     ====================================================================== */
  {
    const st = scene('laptop');
    const screen = N('61653:13753');
    const shot = $('img', screen);
    const NATIVE_W = 573, S = 286.125 / NATIVE_W; // screen PNG px → stage px

    // cards come from the live site (card 1 is cut from the design's own screen)
    const ui = document.createElement('div');
    ui.className = 'lap-ui';
    ui.style.transform = `scale(${S})`;
    const H = [189, 186.65, 195.05, 195.85, 186.65, 195.45, 204.64, 186.25];
    const GAP = 11, STEP = 8 * 0.398, TOP = 51;
    const cards = H.map((h, i) => {
      const c = document.createElement('div');
      c.className = 'vcard';
      c.style.height = `${h}px`;
      const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = asset(`v${i}`);
      const sh = document.createElement('i');
      c.append(im, sh);
      ui.appendChild(c);
      return { el: c, shade: sh, h };
    });
    // natural top, sticky top, and the virtual scroll at which each card sticks
    let n = TOP;
    cards.forEach((c, i) => { c.N = n; c.T = TOP + i * STEP; c.S = c.N - c.T; n += c.h + GAP; });
    const view = { s: 0 };
    const render = () => {
      cards.forEach((c, i) => {
        const y = Math.max(c.N - view.s, c.T);
        const nx = cards[i + 1];
        const p = nx ? Math.min(1, Math.max(0, (view.s - c.S) / (nx.S - c.S))) : 0;
        c.el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${(1 - 0.04 * p).toFixed(4)})`;
        c.shade.style.opacity = (0.06 * p).toFixed(4);
      });
    };
    render();

    const off = document.createElement('div'); off.className = 'lap-off';
    const scan = document.createElement('div'); scan.className = 'lap-scan';
    const glow = document.createElement('div'); glow.className = 'lap-glow';
    screen.append(ui, off, scan, glow);
    // the design screenshot without its card column; the cards above take its place
    shot.src = asset('lapClean');

    onceInView(st, () => {
      const tl = gsap.timeline({ delay: 0.3 });
      // S11 — power on
      tl.to(off, { backgroundColor: '#15181c', duration: 0.22, ease: 'power1.in' })
        .to(glow, { opacity: 1, duration: 0.5, ease: 'power2.out' }, '<0.05')
        .fromTo(off, { clipPath: 'inset(0% 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)', duration: 0.95, ease: 'power2.inOut' }, '+=0.08')
        .fromTo(scan, { top: '-18%', opacity: 0.9 }, { top: '100%', duration: 0.95, ease: 'power2.inOut' }, '<')
        .set(scan, { opacity: 0 })
        .fromTo(shot, { filter: 'brightness(1.35)' }, { filter: 'brightness(1)', duration: 1.1, ease: 'power2.out', clearProps: 'filter' }, '<-0.45')
        .to(glow, { opacity: 0.22, duration: 1.1, ease: 'power2.out' }, '<');
      // S12 — the venture stack, one card at a time, then hold on the final stack
      tl.addLabel('stack', '+=0.35');
      cards.slice(1).forEach((c, i) => {
        tl.to(view, { s: c.S, duration: 0.7, ease: 'power2.inOut', onUpdate: render }, i ? '+=0.2' : 'stack');
      });
    }, 0.5);
  }

  /* ======================================================================
     TEXT SECTIONS between the mockups — eyebrow, heading, body and each
     list row / tag row rise softly into place one after another
     ====================================================================== */
  $$('.col .story').forEach((sec) => {
    // text first: label, title, copy, services
    const head = $$('.story-tag, .story-title, .story-text, .story-services', sec);
    // then the pointers, one by one: divider, number + heading, then each line
    const groups = $$('.story-pointers > li', sec).map((li) => ({
      rules: $$('.rule', li),
      lead: [$('.story-badge', li), $('b', li)].filter(Boolean),
      lines: $$('.rf-point', li).length ? $$('.rf-point', li) : $$(':scope > div > span', li),
    }));
    gsap.set(head, { opacity: 0, y: 18 });
    groups.forEach((g) => {
      gsap.set(g.rules, { scaleX: 0, transformOrigin: '0 50%' });
      gsap.set(g.lead, { opacity: 0, y: 12 });
      gsap.set(g.lines, { opacity: 0, y: 10 });
    });
    gsap.set($('.story-split', sec), { opacity: 1 });
    onceInView(sec, () => {
      const tl = gsap.timeline();
      tl.to(head, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, clearProps: 'transform' }, 0);
      let t = (head.length - 1) * 0.09 + 0.55;
      groups.forEach((g) => {
        if (g.rules.length) tl.to(g.rules, { scaleX: 1, duration: 0.7, ease: 'power2.inOut', clearProps: 'transform' }, t);
        tl.to(g.lead, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, clearProps: 'transform' }, t + 0.05);
        tl.to(g.lines, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.16, clearProps: 'transform' }, t + 0.3);
        t += 0.3 + Math.max(0, g.lines.length - 1) * 0.16 + 0.35;
      });
    }, 0.3);
  });

  ready();
})();
