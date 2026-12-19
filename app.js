// @ts-check
(() => {
  /** @typedef {'reader' | 'library' | 'hud' | 'typography' | 'xray'} PreviewMode */
  /** @typedef {'turn' | 'slide' | 'instant' | 'scroll'} TurnMode */

  /** @type {Record<PreviewMode, string>} */
  const CAPTIONS = {
    reader: 'Tap either side of the page to flip, or tap ( ••• ) to customize everything',
    library: 'Library: filter your shelves, track what you’re reading, and tap any cover to jump right in',
    hud: 'Quick Controls: jump to chapters, search words, or peek at the original PDF page',
    typography: 'Appearance Menu: drag Font Size & Line Height live, or pick how pages turn',
    xray: 'Original Page Peek: check the exact PDF page a paragraph came from, even in night mode',
  };

  /** @type {Array<{ page: string; pct: string; left: string; width: string; paragraphs: string[] }>} */
  const READER_PAGES = [
    {
      page: '29/52 · 55%',
      pct: '55% read · 14 min left',
      left: '14 min left in chapter',
      width: '55%',
      paragraphs: [
        'Waste no more time arguing about what a good person should be. Be one. Confine yourself cleanly to the present moment, strip away unnecessary haste, and treat every hour with quiet attention.',
        '<span class="v-hl-amber">The mind adapts and converts to its own purposes any obstacle to our acting.</span> What stands in the way becomes the way itself.',
        'Look within: inside lies a fountain of clarity that never runs dry so long as you keep returning to it without distraction or noise.',
      ],
    },
    {
      page: '30/52 · 57%',
      pct: '57% read · 13 min left',
      left: '13 min left in chapter',
      width: '57%',
      paragraphs: [
        'In Marathi, Kadambari means "novel": a home for stories that ask you to slow down rather than skim through.',
        'Your reading space should feel like a quiet sanctuary: warm paper margins, crisp ink, and zero pop-ups asking you to sign in.',
        'Highlight any line that stays with you, check unfamiliar words offline, and turn the page when you are ready.',
      ],
    },
    {
      page: '31/52 · 59%',
      pct: '59% read · 12 min left',
      left: '12 min left in chapter',
      width: '59%',
      paragraphs: [
        'Good books reward an unhurried afternoon. Even a dense research PDF or long essay breathes easier once cramped columns give way to real margins.',
        'And if a diagram or equation still needs its original shape, two fingers bring back the exact source page in an instant.',
      ],
    },
  ];

  const STAMP_REPLIES = [
    'Still 0 bytes sent. Verified offline.',
    'Not a single tracker anywhere in sight.',
    'Pure paper, ink, and local files.',
  ];

  const EX_LIBRIS_NOTES = [
    '"A room without books is like a body without a soul." Keep your library close and entirely yours.',
    'Fun fact: "Kadambari" means novel in Marathi, inspired by Banabhatta’s classic 7th-century tale.',
    'Tip for the app: drag down along the left margin while reading to dim your screen smoothly at night.',
    'Books outlive apps. Export your highlights as clean Markdown files whenever you want.',
  ];

  const root = document.documentElement;
  const themeBtn = document.getElementById('site-theme-toggle');
  const ribbon = document.getElementById('silk-ribbon');
  const ribbonPct = document.getElementById('ribbon-pct');
  const viewport = document.getElementById('kadambari-viewport');
  const readerBody = document.getElementById('v-reader-body');
  const pageUnder = document.getElementById('v-page-under');
  const pageStage = document.getElementById('v-page-stage');
  const curlCrease = document.getElementById('v-curl-crease');
  const footerLeft = document.getElementById('v-footer-left');
  const footerRight = document.getElementById('v-footer-right');
  const hudFill = document.getElementById('v-hud-fill');
  const hudSub = document.getElementById('v-hud-sub');
  const controlsPill = document.getElementById('v-controls-pill');
  const caption = document.getElementById('preview-caption');
  const xrayScreen = document.getElementById('v-screen-xray');
  const sizeRange = /** @type {HTMLInputElement | null} */ (document.getElementById('v-size-range'));
  const sizeVal = document.getElementById('v-size-val');
  const lhRange = /** @type {HTMLInputElement | null} */ (document.getElementById('v-lh-range'));
  const lhVal = document.getElementById('v-lh-val');
  const stampBtn = document.getElementById('privacy-stamp');
  const stampReply = document.getElementById('stamp-reply');
  const exLibrisCard = document.getElementById('ex-libris-card');
  const exLibrisQuote = document.getElementById('ex-libris-quote');

  let pageIndex = 0;
  let stampIndex = 0;
  let quoteIndex = -1;
  /** @type {number | undefined} */
  let turnTimer;

  /** @param {'light' | 'dark'} theme */
  function applySiteTheme(theme) {
    root.dataset.siteTheme = theme === 'dark' ? 'dark' : '';
    localStorage.setItem('kadambari-site-theme', theme);
    if (themeBtn) themeBtn.textContent = theme === 'dark' ? 'Paper Mode' : 'Night Mode';
  }

  /** @param {PreviewMode} mode */
  function setMode(mode) {
    if (!viewport) return;
    viewport.dataset.mode = mode;
    if (caption) caption.textContent = CAPTIONS[mode];
    const hudOpen = mode === 'hud' || mode === 'typography';
    if (controlsPill) controlsPill.textContent = hudOpen ? '✕' : '•••';
    document.querySelectorAll('[data-kadambari-mode]').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-kadambari-mode') === mode);
    });
  }

  /** @param {number} nextIndex @param {'next' | 'prev' | null} dir */
  function renderReaderPage(nextIndex, dir) {
    if (!pageStage || !viewport) return;
    const prevHtml = pageStage.innerHTML;
    pageIndex = (nextIndex + READER_PAGES.length) % READER_PAGES.length;
    const turnMode = /** @type {TurnMode} */ (viewport.dataset.turnmode || 'turn');

    clearTimeout(turnTimer);
    pageUnder?.classList.remove('is-visible');
    pageStage.classList.remove('anim-turn-next', 'anim-turn-prev', 'anim-slide-next', 'anim-slide-prev');
    curlCrease?.classList.remove('anim-crease-next', 'anim-crease-prev');

    if (turnMode === 'scroll') {
      pageStage.innerHTML = READER_PAGES.map((p) => p.paragraphs.map((para) => `<p>${para}</p>`).join('')).join('');
      if (footerLeft) footerLeft.textContent = 'Continuous Scroll';
      if (footerRight) footerRight.textContent = '29–31/52';
      return;
    }

    const entry = READER_PAGES[pageIndex];
    pageStage.innerHTML = entry.paragraphs.map((para) => `<p>${para}</p>`).join('');
    if (footerLeft) footerLeft.textContent = entry.left;
    if (footerRight) footerRight.textContent = entry.page;
    if (hudFill) hudFill.style.width = entry.width;
    if (hudSub) hudSub.textContent = entry.pct;

    if (!dir || turnMode === 'instant') return;

    if (turnMode === 'turn' && pageUnder && curlCrease) {
      pageUnder.innerHTML = prevHtml;
      pageUnder.classList.add('is-visible');
      void pageStage.offsetWidth;
      pageStage.classList.add(`anim-turn-${dir}`);
      curlCrease.classList.add(`anim-crease-${dir}`);
      turnTimer = setTimeout(() => {
        pageUnder.classList.remove('is-visible');
        pageStage.classList.remove('anim-turn-next', 'anim-turn-prev');
        curlCrease.classList.remove('anim-crease-next', 'anim-crease-prev');
      }, 560);
      return;
    }

    void pageStage.offsetWidth;
    pageStage.classList.add(`anim-${turnMode}-${dir}`);
  }

  function updateRibbon() {
    if (!ribbon || !ribbonPct) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const pct = Math.round(ratio * 100);
    ribbon.style.setProperty('--scroll-p', ratio.toFixed(3));
    ribbonPct.textContent = pct >= 98 ? 'Fin' : `${pct}%`;
  }

  function initScrollReveals() {
    const items = Array.from(document.querySelectorAll('.reveal'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) return;

    items.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
        el.classList.add('reveal-pending');
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
  }

  if (localStorage.getItem('kadambari-site-theme') === 'dark') applySiteTheme('dark');
  updateRibbon();
  initScrollReveals();

  window.addEventListener('scroll', updateRibbon, { passive: true });
  window.addEventListener('resize', updateRibbon, { passive: true });

  sizeRange?.addEventListener('input', () => {
    const pt = Number(sizeRange.value);
    if (sizeVal) sizeVal.textContent = `${pt} pt`;
    if (viewport) viewport.style.setProperty('--v-font-size', `${(0.54 + (pt - 14) * 0.068).toFixed(3)}rem`);
  });

  lhRange?.addEventListener('input', () => {
    const lh = Number(lhRange.value).toFixed(2);
    if (lhVal) lhVal.textContent = `${lh}x`;
    if (viewport) viewport.style.setProperty('--v-line-height', lh);
  });

  document.addEventListener('click', async (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('#site-theme-toggle')) {
      applySiteTheme(root.dataset.siteTheme === 'dark' ? 'light' : 'dark');
      return;
    }

    if (target.closest('#silk-ribbon')) {
      if (window.scrollY > 140) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const modeBtn = target.closest('[data-kadambari-mode]');
    if (modeBtn) {
      const next = /** @type {PreviewMode | null} */ (modeBtn.getAttribute('data-kadambari-mode'));
      if (next && next in CAPTIONS) setMode(next);
      return;
    }

    if (target.closest('#v-controls-pill')) {
      const cur = viewport?.dataset.mode;
      setMode(cur === 'hud' || cur === 'typography' ? 'reader' : 'hud');
      return;
    }

    if (target.closest('#v-reader-body') && viewport?.dataset.mode === 'reader') {
      if (viewport.dataset.turnmode === 'scroll') return;
      const rect = readerBody?.getBoundingClientRect();
      const clickEvent = /** @type {MouseEvent} */ (event);
      const goPrev = rect ? clickEvent.clientX - rect.left < rect.width * 0.36 : false;
      renderReaderPage(pageIndex + (goPrev ? -1 : 1), goPrev ? 'prev' : 'next');
      return;
    }

    const shelfPick = target.closest('[data-vshelf]');
    if (shelfPick) {
      const shelf = shelfPick.getAttribute('data-vshelf') || 'all';
      document.querySelectorAll('[data-vshelf]').forEach((b) => b.classList.toggle('selected', b === shelfPick));
      let visibleCount = 0;
      document.querySelectorAll('.v-book-card').forEach((card) => {
        const show = shelf === 'all' || card.getAttribute('data-book-cat') === shelf;
        /** @type {HTMLElement} */ (card).hidden = !show;
        if (show) visibleCount += 1;
      });
      const badge = document.getElementById('v-sec-badge');
      if (badge) badge.textContent = String(visibleCount);
      return;
    }

    if (target.closest('.v-book-card')) return setMode('reader');
    if (target.closest('#v-xray-invert-btn')) return void xrayScreen?.classList.toggle('daylight');

    const themePick = target.closest('[data-vtheme-pick]');
    if (themePick && viewport) {
      const theme = themePick.getAttribute('data-vtheme-pick') ?? 'dark';
      viewport.dataset.vtheme = theme;
      document.querySelectorAll('[data-vtheme-pick]').forEach((s) => s.classList.toggle('active', s === themePick));
      return;
    }

    const fontPick = target.closest('[data-vfont-pick]');
    if (fontPick && readerBody) {
      const font = fontPick.getAttribute('data-vfont-pick') ?? 'serif';
      readerBody.dataset.vfont = font;
      document.querySelectorAll('[data-vfont-pick]').forEach((c) => c.classList.toggle('active', c === fontPick));
      return;
    }

    const turnPick = target.closest('[data-turn-pick]');
    if (turnPick && viewport) {
      const turnMode = /** @type {TurnMode} */ (turnPick.getAttribute('data-turn-pick') ?? 'turn');
      viewport.dataset.turnmode = turnMode;
      document.querySelectorAll('[data-turn-pick]').forEach((t) => t.classList.toggle('active', t === turnPick));
      renderReaderPage(pageIndex, null);
      return;
    }

    if (target.closest('#privacy-stamp') && stampBtn && stampReply) {
      stampBtn.classList.remove('stamping');
      void stampBtn.offsetWidth;
      stampBtn.classList.add('stamping');
      stampReply.textContent = STAMP_REPLIES[stampIndex % STAMP_REPLIES.length];
      stampIndex += 1;
      return;
    }

    if (target.closest('#ex-libris-btn') && exLibrisCard && exLibrisQuote) {
      quoteIndex = (quoteIndex + 1) % EX_LIBRIS_NOTES.length;
      exLibrisQuote.textContent = EX_LIBRIS_NOTES[quoteIndex];
      exLibrisCard.hidden = false;
      return;
    }

    const tab = target.closest('.guide-tab');
    if (tab) {
      const panelId = tab.getAttribute('data-panel');
      document.querySelectorAll('.guide-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.guide-panel').forEach((p) => p.classList.toggle('active', p.id === panelId));
      return;
    }

    const copyBtn = target.closest('.copy-btn');
    if (copyBtn) {
      const text = copyBtn.parentElement?.querySelector('pre')?.textContent?.trim() ?? '';
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Copied';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1400);
      } catch {
        copyBtn.textContent = 'Select & Copy';
      }
    }
  });
})();
