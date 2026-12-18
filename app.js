// @ts-check
(() => {
  /** @typedef {'reader' | 'library' | 'hud' | 'typography' | 'xray'} PreviewMode */

  /** @type {Record<PreviewMode, string>} */
  const CAPTIONS = {
    reader: 'Tap ( ••• ) at the bottom anytime to open Vellum’s controls and theme menu',
    library: 'Library — organize books into shelves, track what you’re reading, and sort your collection',
    hud: 'Quick Controls — jump to chapters, search words, adjust reading view, or peek at the original page',
    typography: 'Appearance Menu — switch themes, pick from 10 fonts, and choose how pages turn',
    xray: 'Original Page Peek — check the exact PDF page a paragraph came from, even in night mode',
  };

  const root = document.documentElement;
  const desktopThemeBtn = document.getElementById('site-theme-toggle');
  const mobileThemeBtn = document.getElementById('mobile-theme-toggle');
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const viewport = document.getElementById('vellum-viewport');
  const readerBody = document.getElementById('v-reader-body');
  const controlsPill = document.getElementById('v-controls-pill');
  const caption = document.getElementById('preview-caption');
  const xrayScreen = document.getElementById('v-screen-xray');

  /** @param {'light' | 'dark'} theme */
  function applySiteTheme(theme) {
    root.dataset.siteTheme = theme === 'dark' ? 'dark' : '';
    localStorage.setItem('vellum-site-theme', theme);
    const nextLabel = theme === 'dark' ? 'Paper Mode' : 'Night Mode';
    if (desktopThemeBtn) desktopThemeBtn.textContent = nextLabel;
    if (mobileThemeBtn) mobileThemeBtn.textContent = nextLabel;
  }

  /** @param {boolean} open */
  function setDrawerOpen(open) {
    if (!drawer || !menuBtn) return;
    drawer.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  /** @param {PreviewMode} mode */
  function setMode(mode) {
    if (!viewport) return;
    viewport.dataset.mode = mode;
    if (caption) caption.textContent = CAPTIONS[mode];
    const hudOpen = mode === 'hud' || mode === 'typography';
    if (controlsPill) controlsPill.textContent = hudOpen ? '✕' : '•••';
    document.querySelectorAll('[data-vellum-mode]').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-vellum-mode') === mode);
    });
  }

  if (localStorage.getItem('vellum-site-theme') === 'dark') applySiteTheme('dark');

  document.addEventListener('click', async (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('#mobile-menu-toggle')) {
      setDrawerOpen(Boolean(drawer?.hidden));
      return;
    }

    if (drawer && !drawer.hidden && target.closest('#mobile-drawer a')) {
      setDrawerOpen(false);
    }

    if (target.closest('#site-theme-toggle, #mobile-theme-toggle')) {
      applySiteTheme(root.dataset.siteTheme === 'dark' ? 'light' : 'dark');
      return;
    }

    const modeBtn = target.closest('[data-vellum-mode]');
    if (modeBtn) {
      const next = /** @type {PreviewMode | null} */ (modeBtn.getAttribute('data-vellum-mode'));
      if (next && next in CAPTIONS) setMode(next);
      return;
    }

    if (target.closest('#v-controls-pill')) {
      const cur = viewport?.dataset.mode;
      setMode(cur === 'hud' || cur === 'typography' ? 'reader' : 'hud');
      return;
    }

    if (target.closest('.v-book-card')) return setMode('reader');
    if (target.closest('#v-xray-invert-btn')) return void xrayScreen?.classList.toggle('daylight');

    const themePick = target.closest('[data-vtheme-pick]');
    if (themePick && viewport) {
      const theme = themePick.getAttribute('data-vtheme-pick') ?? 'dark';
      viewport.dataset.vtheme = theme;
      document.querySelectorAll('[data-vtheme-pick]').forEach((s) =>
        s.classList.toggle('active', s === themePick)
      );
      return;
    }

    const fontPick = target.closest('[data-vfont-pick]');
    if (fontPick && readerBody) {
      const font = fontPick.getAttribute('data-vfont-pick') ?? 'serif';
      readerBody.dataset.vfont = font;
      document.querySelectorAll('[data-vfont-pick]').forEach((c) =>
        c.classList.toggle('active', c === fontPick)
      );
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
      return;
    }

    const supportBtn = target.closest('#dodo-support-btn');
    if (supportBtn && (supportBtn.getAttribute('href') ?? '').includes('REPLACE_WITH_YOUR_PRODUCT_ID')) {
      event.preventDefault();
      const note = document.getElementById('dodo-config-note');
      if (note) note.hidden = false;
    }
  });
})();
