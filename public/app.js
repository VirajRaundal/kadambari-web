// @ts-check
(() => {
  /** @typedef {'reader' | 'library' | 'hud' | 'typography' | 'xray'} PreviewMode */
  /** @typedef {'turn' | 'slide' | 'instant' | 'scroll'} TurnMode */

  /** @type {Record<PreviewMode, string>} */
  const CAPTIONS = {
    reader: 'Tap either side of the page to flip, or tap ( ••• ) to customize everything',
    library: 'Library: filter your shelves, track what you’re reading, and tap any cover to jump right in',
    hud: 'Quick Controls: jump to chapters, search words, or peek at the original PDF page',
    typography: 'Appearance Menu: resize fonts live and watch every page reflow with zero cut-off lines',
    xray: 'Original Page Peek: check the exact PDF page a paragraph came from, even in night mode',
  };

  /** @type {Array<{ text: string; pdfPage: number; folio: string; hl?: boolean }>} */
  const FRANKLIN_EXCERPT = [
    {
      pdfPage: 37,
      folio: '71–72',
      text: "I should have mentioned before, that, in the autumn of the preceding year, I had form'd most of my ingenious acquaintance into a club of mutual improvement, which we called the JUNTO; we met on Friday evenings. The rules that I drew up required that every member, in his turn, should produce one or more queries on any point of Morals, Politics, or Natural Philosophy, to be discuss'd by the company; and once in three months produce and read an essay of his own writing, on any subject he pleased.",
    },
    {
      pdfPage: 37,
      folio: '71–72',
      text: "Our debates were to be under the direction of a president, and to be conducted in the sincere spirit of inquiry after truth, without fondness for dispute, or desire of victory; and, to prevent warmth, all expressions of positiveness in opinions, or direct contradiction, were after some time made contraband, and prohibited under small pecuniary penalties.",
    },
    {
      pdfPage: 38,
      folio: '73–74',
      text: "But my giving this account of it here is to show something of the interest I had, every one of these exerting themselves in recommending business to us. Breintnal particularly procur'd us from the Quakers the printing forty sheets of their history, and upon this we work'd exceedingly hard, for the price was low. I compos'd of it a sheet a day, and Meredith worked it off at press; it was often eleven at night, and sometimes later, before I had finished my distribution for the next day's work.",
    },
    {
      pdfPage: 38,
      folio: '73–74',
      text: "But so determin'd I was to continue doing a sheet a day of the folio, that one night, when, having impos'd my forms, I thought my day's work over, one of them by accident was broken, and two pages reduced to pi, I immediately distributed and compos'd it over again before I went to bed; and this industry, visible to our neighbors, began to give us character and credit.",
    },
    {
      pdfPage: 38,
      folio: '73–74',
      text: "Particularly, I was told, that mention being made of the new printing-office at the merchants' Every-night club, the general opinion was that it must fail, there being already two printers in the place, Keimer and Bradford; but Dr. Baird gave a contrary opinion: 'For the industry of that Franklin,' says he, 'is superior to any thing I ever saw of the kind; I see him still at work when I go home from club, and he is at work again before his neighbors are out of bed.'",
    },
    {
      pdfPage: 41,
      folio: '81',
      text: "I began now gradually to pay off the debt I was under for the printing-house. In order to secure my credit and character as a tradesman, I took care not only to be in reality industrious and frugal, but to avoid all appearances to the contrary. I drest plainly; I was seen at no places of idle diversion. I never went out a fishing or shooting; a book, indeed, sometimes debauch'd me from my work, but that was seldom, snug, and gave no scandal; and, to show that I was not above my business, I sometimes brought home the paper I purchas'd at the stores thro' the streets on a wheelbarrow.",
    },
    {
      pdfPage: 61,
      folio: '121',
      text: "Thus being esteem'd an industrious, thriving young man, and paying duly for what I bought, the merchants who imported stationery solicited my custom; others proposed supplying me with books, and I went on swimmingly. My first promotion was my being chosen, in 1736, clerk of the General Assembly. The choice was made that year without opposition; but the year following, when I was again propos'd, a new member made a long speech against me, in order to favour some other candidate.",
    },
    {
      pdfPage: 62,
      folio: '121–122',
      text: "I therefore did not like the opposition of this new member, who was a gentleman of fortune and education, with talents that were likely to give him, in time, great influence in the House. I did not, however, aim at gaining his favour by paying any servile respect to him, but, after some time, took this other method. Having heard that he had in his library a certain very scarce and curious book, I wrote a note to him, expressing my desire of perusing that book, and requesting he would do me the favour of lending it to me for a few days. He sent it immediately, and I return'd it in about a week with another note, expressing strongly my sense of the favour.",
    },
    {
      pdfPage: 62,
      folio: '121–122',
      text: 'When we next met in the House, he spoke to me (which he had never done before), and with great civility; and he ever after manifested a readiness to serve me on all occasions, so that we became great friends. This is another instance of the truth of an old maxim I had learned, which says, "He that has once done you a kindness will be more ready to do you another, than he whom you yourself have obliged."',
      hl: true,
    },
    {
      pdfPage: 43,
      folio: '86–87',
      text: "About this time, our club meeting, a proposition was made by me, that, since our books were often referr'd to in our disquisitions upon the queries, it might be convenient to us to have them altogether where we met; and by thus clubbing our books to a common library, we should have each of us the advantage of using the books of all the other members. It was lik'd and agreed to, and we fill'd one end of the room with such books as we could best spare.",
    },
    {
      pdfPage: 43,
      folio: '86–87',
      text: "And now I set on foot my first project of a public nature, that for a subscription library. I drew up the proposals, got them put into form by our great scrivener, Brockden, and, by the help of my friends in the Junto, procured fifty subscribers of forty shillings each to begin with, and ten shillings a year for fifty years. We afterwards obtain'd a charter, the company being increased to one hundred: this was the mother of all the North American subscription libraries, now so numerous.",
    },
    {
      pdfPage: 47,
      folio: '90',
      text: "It is become a great thing itself, and continually increasing. These libraries have improved the general conversation of the Americans, made the common tradesmen and farmers as intelligent as most gentlemen from other countries, and perhaps have contributed in some degree to the stand so generally made throughout the colonies in defense of their privileges.",
    },
    {
      pdfPage: 48,
      folio: '91–92',
      text: "This library afforded me the means of improvement by constant study, for which I set apart an hour or two each day, and thus repair'd in some degree the loss of the learned education my father once intended for me. Reading was the only amusement I allow'd myself. I spent no time in taverns, games, or frolicks of any kind; and my industry in my business continu'd as indefatigable as it was necessary.",
    },
    {
      pdfPage: 48,
      folio: '91–92',
      text: "We kept no idle servants, our table was plain and simple, our furniture of the cheapest. For instance, my breakfast was a long time bread and milk (no tea), and I ate it out of a twopenny earthen porringer, with a pewter spoon. But mark how luxury will enter families, and make a progress, in spite of principle: being call'd one morning to breakfast, I found it in a China bowl, with a spoon of silver, which had cost my wife three-and-twenty shillings, because she thought her husband deserv'd them as well as any of his neighbors.",
    },
  ];

  // Track starting word index of every paragraph so X-Ray Source Peek matches reader position.
  /** @type {Array<{ pdfPage: number; folio: string; items: Array<{ text: string; startWord: number; endWord: number }> }>} */
  const XRAY_PAGES = [];
  {
    let wCursor = 0;
    for (const para of FRANKLIN_EXCERPT) {
      const count = para.text.trim().split(/\s+/).length;
      const item = { text: para.text, startWord: wCursor, endWord: wCursor + count - 1 };
      wCursor += count;
      const last = XRAY_PAGES[XRAY_PAGES.length - 1];
      if (last && last.pdfPage === para.pdfPage) {
        last.items.push(item);
      } else {
        XRAY_PAGES.push({ pdfPage: para.pdfPage, folio: para.folio, items: [item] });
      }
    }
  }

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
  const xrayHeaderSub = document.getElementById('v-xray-header-sub');
  const xrayPageEl = document.getElementById('v-xray-page');
  const xrayCounter = document.getElementById('v-xray-counter');
  const xrayPrev = /** @type {HTMLButtonElement | null} */ (document.getElementById('v-xray-prev'));
  const xrayNext = /** @type {HTMLButtonElement | null} */ (document.getElementById('v-xray-next'));
  const sizeRange = /** @type {HTMLInputElement | null} */ (document.getElementById('v-size-range'));
  const sizeVal = document.getElementById('v-size-val');
  const lhRange = /** @type {HTMLInputElement | null} */ (document.getElementById('v-lh-range'));
  const lhVal = document.getElementById('v-lh-val');
  const stampBtn = document.getElementById('privacy-stamp');
  const stampReply = document.getElementById('stamp-reply');
  const exLibrisCard = document.getElementById('ex-libris-card');
  const exLibrisQuote = document.getElementById('ex-libris-quote');

  /** @type {Array<{ html: string; startWord: number; endWord: number }>} */
  let pages = [];
  let pageIndex = 0;
  let anchorWord = 0;
  let xrayIndex = 0;
  let stampIndex = 0;
  let quoteIndex = -1;
  /** @type {number | undefined} */
  let turnTimer;

  /** @param {number} idx @param {number} [spotlightWord] */
  function renderXrayPage(idx, spotlightWord = -1) {
    if (!xrayPageEl || XRAY_PAGES.length === 0) return;
    xrayIndex = Math.min(XRAY_PAGES.length - 1, Math.max(0, idx));
    const page = XRAY_PAGES[xrayIndex];
    const body = page.items
      .map((item, i) => {
        const isHit =
          spotlightWord >= 0
            ? spotlightWord >= item.startWord && spotlightWord <= item.endWord
            : i === 0;
        const snippet = item.text.length > 215 ? `${item.text.slice(0, 212).trimEnd()}…` : item.text;
        return isHit
          ? `<div class="v-xray-spotlight">${escapeHtml(snippet)}</div>`
          : `<p style="margin:0 0 6px;">${escapeHtml(snippet)}</p>`;
      })
      .join('');
    xrayPageEl.innerHTML =
      `<div style="text-align:right;font-size:0.46rem;opacity:0.7;margin-bottom:6px;">The Autobiography of Benjamin Franklin · Page ${page.folio}</div>` +
      body +
      `<div style="text-align:center;margin-top:8px;opacity:0.65;">${page.pdfPage}</div>`;
    if (xrayHeaderSub) xrayHeaderSub.textContent = `PDF Page ${page.pdfPage} of 128`;
    if (xrayCounter) xrayCounter.textContent = `${page.pdfPage} / 128`;
    if (xrayPrev) xrayPrev.disabled = xrayIndex === 0;
    if (xrayNext) xrayNext.disabled = xrayIndex === XRAY_PAGES.length - 1;
  }

  function syncXrayToReaderPage() {
    const matched = XRAY_PAGES.findIndex((p) =>
      p.items.some((item) => anchorWord >= item.startWord && anchorWord <= item.endWord)
    );
    renderXrayPage(matched >= 0 ? matched : 0, anchorWord);
  }

  /** @param {string} s */
  function escapeHtml(s) {
    return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  }

  /** @param {string[]} words @param {boolean | undefined} hl */
  function paraHtml(words, hl) {
    const safe = escapeHtml(words.join(' '));
    return hl ? `<p><span class="v-hl-amber">${safe}</span></p>` : `<p>${safe}</p>`;
  }

  function repaginateBook() {
    if (!readerBody || !pageStage) return;
    const maxHeight = Math.max(120, readerBody.clientHeight - 28);
    let measureEl = readerBody.querySelector('.v-page-measure');
    if (!measureEl) {
      measureEl = document.createElement('div');
      measureEl.className = 'v-page-measure';
      measureEl.setAttribute('aria-hidden', 'true');
      readerBody.appendChild(measureEl);
    }

    /** @type {Array<{ html: string; startWord: number; endWord: number }>} */
    const nextPages = [];
    let currentHtml = '';
    let pageStartWord = 0;
    let cursorWord = 0;

    /** @param {string} candidate */
    const fits = (candidate) => {
      measureEl.innerHTML = candidate;
      return /** @type {HTMLElement} */ (measureEl).offsetHeight <= maxHeight;
    };

    const flushPage = () => {
      if (!currentHtml) return;
      nextPages.push({
        html: currentHtml,
        startWord: pageStartWord,
        endWord: Math.max(pageStartWord, cursorWord - 1),
      });
      currentHtml = '';
      pageStartWord = cursorWord;
    };

    for (const para of FRANKLIN_EXCERPT) {
      let words = para.text.trim().split(/\s+/);
      while (words.length > 0) {
        const fullBlock = paraHtml(words, para.hl);
        if (fits(currentHtml + fullBlock)) {
          currentHtml += fullBlock;
          cursorWord += words.length;
          words = [];
          break;
        }

        let lo = 1;
        let hi = words.length;
        let best = 0;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          const trial = currentHtml + paraHtml(words.slice(0, mid), para.hl);
          if (fits(trial)) {
            best = mid;
            lo = mid + 1;
          } else {
            hi = mid - 1;
          }
        }

        if (best === 0) {
          if (currentHtml) {
            flushPage();
            continue;
          }
          // Guarantee progress even on absurdly huge custom sizes.
          currentHtml = paraHtml(words.slice(0, 1), para.hl);
          cursorWord += 1;
          words = words.slice(1);
          flushPage();
          continue;
        }

        currentHtml += paraHtml(words.slice(0, best), para.hl);
        cursorWord += best;
        words = words.slice(best);
        flushPage();
      }
    }
    flushPage();

    measureEl.innerHTML = '';
    pages = nextPages;

    const matched = pages.findIndex((p) => anchorWord >= p.startWord && anchorWord <= p.endWord);
    pageIndex = matched >= 0 ? matched : Math.min(pageIndex, Math.max(0, pages.length - 1));
    renderReaderPage(pageIndex, null);
  }

  /** @param {'light' | 'dark'} theme */
  function applySiteTheme(theme) {
    root.dataset.siteTheme = theme === 'dark' ? 'dark' : '';
    localStorage.setItem('kadambari-site-theme', theme);
    if (themeBtn) themeBtn.textContent = theme === 'dark' ? 'Paper Mode' : 'Night Mode';
  }

  /** @param {PreviewMode} mode */
  function setMode(mode) {
    if (!viewport) return;
    if (mode === 'xray') syncXrayToReaderPage();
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
    if (!pageStage || !viewport || pages.length === 0) return;
    const prevHtml = pageStage.innerHTML;
    pageIndex = (nextIndex + pages.length) % pages.length;
    const turnMode = /** @type {TurnMode} */ (viewport.dataset.turnmode || 'turn');

    clearTimeout(turnTimer);
    pageUnder?.classList.remove('is-visible');
    pageStage.classList.remove('anim-turn-next', 'anim-turn-prev', 'anim-slide-next', 'anim-slide-prev');
    curlCrease?.classList.remove('anim-crease-next', 'anim-crease-prev');

    if (turnMode === 'scroll') {
      pageStage.innerHTML = FRANKLIN_EXCERPT.map((p) => paraHtml(p.text.trim().split(/\s+/), p.hl)).join('');
      if (footerLeft) footerLeft.textContent = 'Continuous Scroll';
      if (footerRight) footerRight.textContent = `1–${pages.length}/${pages.length}`;
      return;
    }

    const entry = pages[pageIndex];
    anchorWord = entry.startWord;
    const totalWords = pages[pages.length - 1].endWord + 1;
    const remainingWords = Math.max(0, totalWords - entry.startWord);
    const minsLeft = Math.max(1, Math.round(remainingWords / 195));
    const pct = Math.round(((pageIndex + 1) / pages.length) * 100);
    pageStage.innerHTML = entry.html;
    if (footerLeft) footerLeft.textContent = `${minsLeft} min left in chapter`;
    if (footerRight) footerRight.textContent = `${pageIndex + 1}/${pages.length} · ${pct}%`;
    if (hudFill) hudFill.style.width = `${pct}%`;
    if (hudSub) hudSub.textContent = `Page ${pageIndex + 1} of ${pages.length} · ${pct}% read`;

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
  repaginateBook();
  syncXrayToReaderPage();

  window.addEventListener('scroll', updateRibbon, { passive: true });
  window.addEventListener('resize', () => {
    updateRibbon();
    repaginateBook();
  }, { passive: true });

  sizeRange?.addEventListener('input', () => {
    const pt = Number(sizeRange.value);
    if (sizeVal) sizeVal.textContent = `${pt} pt`;
    if (viewport) viewport.style.setProperty('--v-font-size', `${(0.54 + (pt - 14) * 0.068).toFixed(3)}rem`);
    repaginateBook();
  });

  lhRange?.addEventListener('input', () => {
    const lh = Number(lhRange.value).toFixed(2);
    if (lhVal) lhVal.textContent = `${lh}x`;
    if (viewport) viewport.style.setProperty('--v-line-height', lh);
    repaginateBook();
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
    if (target.closest('#v-xray-prev')) return renderXrayPage(xrayIndex - 1);
    if (target.closest('#v-xray-next')) return renderXrayPage(xrayIndex + 1);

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
      repaginateBook();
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

  // Vercel Web Analytics (cookieless page views on Hobby; custom click events activate on Pro).
  // Respects DNT/GPC and skips localhost previews.
  const isLocalHost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  const optOut = navigator.doNotTrack === '1' || /** @type {any} */ (navigator).globalPrivacyControl === true;
  /** @param {MouseEvent} ev */
  const onTrackedClick = (ev) => {
    if (isLocalHost || optOut || (ev.type === 'auxclick' && ev.button !== 1)) return;
    const target = /** @type {HTMLElement | null} */ (ev.target);
    const dlEl = target?.closest('[data-download-platform]');
    if (dlEl) {
      const platform = dlEl.getAttribute('data-download-platform') || 'unknown';
      /** @type {any} */ (window).va?.('event', {
        name: 'app_download_click',
        platform,
        page: window.location.pathname,
      });
      return;
    }
    const el = target?.closest('[data-track]');
    const event = el?.getAttribute('data-track');
    if (event === 'github' || event === 'support' || event === 'download') {
      /** @type {any} */ (window).va?.('event', { name: event });
    }
  };
  document.addEventListener('click', onTrackedClick, { capture: true });
  document.addEventListener('auxclick', onTrackedClick, { capture: true });
})();
