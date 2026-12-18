(() => {
  // Site light / dark paper theme toggle
  const root = document.documentElement;
  const themeToggle = document.getElementById('site-theme-toggle');
  const savedTheme = localStorage.getItem('vellum-site-theme');
  if (savedTheme === 'dark') {
    root.setAttribute('data-site-theme', 'dark');
    if (themeToggle) themeToggle.textContent = 'Paper Mode';
  }

  themeToggle?.addEventListener('click', () => {
    const isDark = root.getAttribute('data-site-theme') === 'dark';
    if (isDark) {
      root.removeAttribute('data-site-theme');
      localStorage.setItem('vellum-site-theme', 'light');
      themeToggle.textContent = 'Night Mode';
    } else {
      root.setAttribute('data-site-theme', 'dark');
      localStorage.setItem('vellum-site-theme', 'dark');
      themeToggle.textContent = 'Paper Mode';
    }
  });

  // Realistic interactive Vellum phone replica state
  const viewport = document.getElementById('vellum-viewport');
  const libScreen = document.getElementById('v-screen-library');
  const readerScreen = document.getElementById('v-screen-reader');
  const xrayScreen = document.getElementById('v-screen-xray');
  const controlsPill = document.getElementById('v-controls-pill');
  const caption = document.getElementById('preview-caption');
  const readerBody = document.getElementById('v-reader-body');

  const captions = {
    reader: 'Tap ( ••• ) below the prose anytime to summon Vellum’s HUD & Typography studio',
    library: 'Library — custom shelves, Currently Reading grid, and unified View & Sort menu',
    hud: 'Floating Reader HUD — TOC, in-book search, Reflow Studio, and X-Ray Source Peek',
    typography: 'Typography Sheet — Paper, Sepia, Dark & OLED themes, 10 fonts, and turn modes',
    xray: 'X-Ray Source Peek — inspect the exact origin PDF page with an inverted spotlight',
  };

  function setMode(mode) {
    document.querySelectorAll('[data-vellum-mode]').forEach((b) =>
      b.classList.toggle('active', b.getAttribute('data-vellum-mode') === mode)
    );
    if (caption && captions[mode]) caption.textContent = captions[mode];

    libScreen?.classList.remove('active');
    readerScreen?.classList.remove('active', 'hud-open', 'typo-open');
    xrayScreen?.classList.remove('active');

    if (mode === 'library') {
      libScreen?.classList.add('active');
      return;
    }
    if (mode === 'xray') {
      xrayScreen?.classList.add('active');
      return;
    }

    readerScreen?.classList.add('active');
    if (mode === 'hud') {
      readerScreen?.classList.add('hud-open');
    } else if (mode === 'typography') {
      readerScreen?.classList.add('hud-open', 'typo-open');
    }

    if (controlsPill) {
      const open = mode === 'hud' || mode === 'typography';
      controlsPill.textContent = open ? '✕' : '•••';
      controlsPill.classList.toggle('open', open);
    }
  }

  document.querySelectorAll('[data-vellum-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-vellum-mode');
      if (m) setMode(m);
    });
  });

  // In-app interactive taps inside the phone screen itself
  controlsPill?.addEventListener('click', () => {
    const isOpen = readerScreen?.classList.contains('hud-open');
    setMode(isOpen ? 'reader' : 'hud');
  });

  document.getElementById('v-open-typo-btn')?.addEventListener('click', () => {
    setMode('typography');
  });

  document.getElementById('v-open-xray-btn')?.addEventListener('click', () => {
    setMode('xray');
  });

  document.getElementById('v-close-xray-btn')?.addEventListener('click', () => {
    setMode('reader');
  });

  document.getElementById('v-back-lib-btn')?.addEventListener('click', () => {
    setMode('library');
  });

  document.querySelectorAll('.v-book-card').forEach((card) => {
    card.addEventListener('click', () => setMode('reader'));
  });

  document.getElementById('v-xray-invert-btn')?.addEventListener('click', () => {
    xrayScreen?.classList.toggle('daylight');
  });

  // Live theme swatches inside Typography sheet
  document.querySelectorAll('[data-vtheme-pick]').forEach((sw) => {
    sw.addEventListener('click', () => {
      const theme = sw.getAttribute('data-vtheme-pick');
      if (viewport && theme) viewport.setAttribute('data-vtheme', theme);
      document.querySelectorAll('[data-vtheme-pick]').forEach((s) =>
        s.classList.toggle('active', s === sw)
      );
    });
  });

  // Live font chips inside Typography sheet
  document.querySelectorAll('[data-vfont-pick]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const font = chip.getAttribute('data-vfont-pick');
      if (readerBody && font) readerBody.setAttribute('data-vfont', font);
      document.querySelectorAll('[data-vfont-pick]').forEach((c) =>
        c.classList.toggle('active', c === chip)
      );
    });
  });

  // Open-source guide tabs
  document.querySelectorAll('.guide-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-panel');
      document.querySelectorAll('.guide-tab').forEach((t) =>
        t.classList.toggle('active', t === tab)
      );
      document.querySelectorAll('.guide-panel').forEach((p) =>
        p.classList.toggle('active', p.id === targetId)
      );
    });
  });

  // Clipboard copy buttons for shell commands
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.parentElement?.querySelector('pre')?.textContent ?? '';
      try {
        await navigator.clipboard.writeText(code.trim());
        const prev = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = prev;
        }, 1600);
      } catch {
        btn.textContent = 'Select & Copy';
      }
    });
  });
  // Guard unconfigured Support link placeholder so visitors never hit a dead link
  const supportBtn = document.getElementById('dodo-support-btn');
  const dodoNote = document.getElementById('dodo-config-note');
  supportBtn?.addEventListener('click', (e) => {
    const href = supportBtn.getAttribute('href') ?? '';
    if (href.includes('REPLACE_WITH_YOUR_PRODUCT_ID')) {
      e.preventDefault();
      if (dodoNote) dodoNote.hidden = false;
    }
  });

  // "Supported by" Sponsor Slots & Interactive "Sponsor a slot" Modal
  const SPONSOR_CONFIG = {
    priceLabel: '$149/month',
    checkoutUrl: 'https://checkout.dodopayments.com/buy/pdt_REPLACE_WITH_YOUR_SLOT_PRODUCT_ID',
    // Set an entry to { name, tagline, url, logo } to display an active supporter:
    slots: [null, null, null, null],
  };

  let selectedSlot = 1;
  let uploadedLogoDataUrl = null;

  const slotsGrid = document.getElementById('supported-slots-grid');
  const modal = document.getElementById('sponsor-modal');
  const modalCloseBtn = document.getElementById('sponsor-modal-close');
  const modalSlotPicker = document.getElementById('modal-slot-picker');
  const previewSlotNum = document.getElementById('preview-slot-num');
  const nameInput = document.getElementById('sp-name');
  const linkInput = document.getElementById('sp-link');
  const taglineInput = document.getElementById('sp-tagline');
  const taglineCount = document.getElementById('sp-tagline-count');
  const logoDrop = document.getElementById('sp-logo-drop');
  const logoInput = document.getElementById('sp-logo-input');
  const logoBtn = document.getElementById('sp-logo-btn');
  const ownerInput = document.getElementById('sp-owner');
  const emailInput = document.getElementById('sp-email');
  const submitBtn = document.getElementById('sponsor-submit-btn');
  const statusEl = document.getElementById('sponsor-form-status');

  const previewNameDesktop = document.getElementById('preview-name-desktop');
  const previewTagDesktop = document.getElementById('preview-tag-desktop');
  const previewLogoDesktop = document.getElementById('preview-logo-desktop');
  const previewNamePhone = document.getElementById('preview-name-phone');
  const previewTagPhone = document.getElementById('preview-tag-phone');
  const previewLogoPhone = document.getElementById('preview-logo-phone');

  function renderHomeSlots() {
    if (!slotsGrid) return;
    slotsGrid.replaceChildren();
    SPONSOR_CONFIG.slots.forEach((slot, idx) => {
      const slotNum = idx + 1;
      if (slot) {
        const card = document.createElement('a');
        card.className = 'slot-card filled';
        card.href = slot.url;
        card.target = '_blank';
        card.rel = 'noopener sponsored';

        if (slot.logo) {
          const img = document.createElement('img');
          img.className = 'slot-logo';
          img.src = slot.logo;
          img.alt = `${slot.name} logo`;
          card.appendChild(img);
        } else {
          const badge = document.createElement('div');
          badge.className = 'preview-badge';
          badge.textContent = slot.name.trim().charAt(0).toUpperCase() || 'S';
          card.appendChild(badge);
        }

        const textWrap = document.createElement('div');
        textWrap.style.minWidth = '0';
        const title = document.createElement('div');
        title.className = 'slot-title';
        title.textContent = slot.name;
        const tag = document.createElement('div');
        tag.className = 'slot-tagline';
        tag.textContent = slot.tagline;
        textWrap.append(title, tag);
        card.appendChild(textWrap);
        slotsGrid.appendChild(card);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'slot-card open';
        btn.addEventListener('click', () => openSponsorModal(slotNum));

        const plus = document.createElement('span');
        plus.className = 'slot-plus-ring';
        plus.textContent = '+';
        const label = document.createElement('span');
        label.textContent = 'Your logo here';
        btn.append(plus, label);
        slotsGrid.appendChild(btn);
      }
    });
  }

  function renderSlotPicker() {
    if (!modalSlotPicker) return;
    modalSlotPicker.replaceChildren();
    SPONSOR_CONFIG.slots.forEach((slot, idx) => {
      const slotNum = idx + 1;
      const isTaken = Boolean(slot);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-pick-btn' + (selectedSlot === slotNum ? ' active' : '');
      btn.disabled = isTaken;

      const numNode = document.createTextNode(String(slotNum));
      const stateSpan = document.createElement('span');
      stateSpan.textContent = isTaken ? 'Taken' : 'Open';
      btn.append(numNode, stateSpan);

      if (!isTaken) {
        btn.addEventListener('click', () => {
          selectedSlot = slotNum;
          renderSlotPicker();
          if (previewSlotNum) previewSlotNum.textContent = String(selectedSlot);
        });
      }
      modalSlotPicker.appendChild(btn);
    });
  }

  function setBadgeContent(el, nameText) {
    if (!el) return;
    el.replaceChildren();
    if (uploadedLogoDataUrl) {
      const img = document.createElement('img');
      img.src = uploadedLogoDataUrl;
      img.alt = 'Logo preview';
      el.appendChild(img);
    } else {
      el.textContent = (nameText || 'Your app').charAt(0).toUpperCase();
    }
  }

  function updateSponsorPreview() {
    const rawName = nameInput?.value.trim() ?? '';
    const rawTag = taglineInput?.value ?? '';
    const displayName = rawName || 'Your app';
    const displayTag = rawTag.trim() || 'What it does, in a few words';

    if (taglineCount) taglineCount.textContent = `${rawTag.length} / 40`;
    if (previewNameDesktop) previewNameDesktop.textContent = displayName;
    if (previewTagDesktop) previewTagDesktop.textContent = displayTag;
    if (previewNamePhone) previewNamePhone.textContent = displayName;
    if (previewTagPhone) previewTagPhone.textContent = displayTag;
    setBadgeContent(previewLogoDesktop, displayName);
    setBadgeContent(previewLogoPhone, displayName);

    if (logoDrop) {
      logoDrop.replaceChildren();
      if (uploadedLogoDataUrl) {
        const img = document.createElement('img');
        img.src = uploadedLogoDataUrl;
        img.alt = 'Uploaded logo';
        logoDrop.appendChild(img);
      } else {
        logoDrop.innerHTML =
          '<svg class="v-icon-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';
      }
    }
  }

  function openSponsorModal(slotNumber) {
    const firstOpen = SPONSOR_CONFIG.slots.findIndex((s) => s === null) + 1;
    selectedSlot = slotNumber && !SPONSOR_CONFIG.slots[slotNumber - 1]
      ? slotNumber
      : (firstOpen || 1);
    if (previewSlotNum) previewSlotNum.textContent = String(selectedSlot);
    renderSlotPicker();
    updateSponsorPreview();
    if (statusEl) {
      statusEl.hidden = true;
      statusEl.textContent = '';
    }
    if (modal) {
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeSponsorModal() {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-sponsor]').forEach((el) => {
    el.addEventListener('click', () => openSponsorModal());
  });
  modalCloseBtn?.addEventListener('click', closeSponsorModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeSponsorModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) closeSponsorModal();
  });

  [nameInput, taglineInput, linkInput].forEach((input) => {
    input?.addEventListener('input', updateSponsorPreview);
  });

  logoBtn?.addEventListener('click', () => logoInput?.click());
  logoInput?.addEventListener('change', () => {
    const file = logoInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        uploadedLogoDataUrl = reader.result;
        updateSponsorPreview();
      }
    };
    reader.readAsDataURL(file);
  });

  submitBtn?.addEventListener('click', () => {
    const name = nameInput?.value.trim() ?? '';
    const link = linkInput?.value.trim() ?? '';
    const tagline = taglineInput?.value.trim() ?? '';
    const owner = ownerInput?.value.trim() ?? '';
    const email = emailInput?.value.trim() ?? '';

    if (!name || !link || !tagline || !owner || !email || !email.includes('@')) {
      if (statusEl) {
        statusEl.textContent = 'Please enter app name, link, description, your name, and a valid email.';
        statusEl.hidden = false;
      }
      return;
    }

    if (SPONSOR_CONFIG.checkoutUrl.includes('REPLACE_WITH_YOUR_SLOT_PRODUCT_ID')) {
      if (statusEl) {
        statusEl.textContent =
          'Set SPONSOR_CONFIG.checkoutUrl in app.js to activate hosted checkout for this slot.';
        statusEl.hidden = false;
      }
      return;
    }

    const url = new URL(SPONSOR_CONFIG.checkoutUrl);
    url.searchParams.set('email', email);
    url.searchParams.set('metadata_slot', String(selectedSlot));
    url.searchParams.set('metadata_app_name', name);
    window.open(url.toString(), '_blank', 'noopener');
    closeSponsorModal();
  });

  renderHomeSlots();
})();
