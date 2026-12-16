(function () {
  'use strict';

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------
   * 1. Scroll progress bar
   * ------------------------------------------------------------- */
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      const scrollTop = window.pageYOffset || root.scrollTop || document.body.scrollTop || 0;
      const docHeight = Math.max(
        document.body.scrollHeight,
        root.scrollHeight,
        document.body.offsetHeight,
        root.offsetHeight
      );
      const winHeight = window.innerHeight || root.clientHeight;
      const max = docHeight - winHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + '%';
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateProgress();
  }

  /* ---------------------------------------------------------------
   * 2. Theme toggle (shared preference with coinupbtc.com)
   * ------------------------------------------------------------- */
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.textContent = theme === 'dark' ? 'Light' : 'Dark';
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (themeIcon) {
      themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
    }
  };

  const readStoredTheme = () => {
    try {
      return localStorage.getItem('coinupbtc_theme');
    } catch (e) {
      return null;
    }
  };

  const storeTheme = (theme) => {
    try {
      localStorage.setItem('coinupbtc_theme', theme);
    } catch (e) {
      /* storage unavailable — ignore */
    }
  };

  const initialTheme = readStoredTheme() || root.dataset.theme || 'dark';
  applyTheme(initialTheme === 'light' ? 'light' : 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      storeTheme(next);
    });
  }

  /* ---------------------------------------------------------------
   * 3. Mobile menu drawer
   * ------------------------------------------------------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const setDrawer = (open) => {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      setDrawer(!mobileDrawer.classList.contains('open'));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        setDrawer(false);
      }
    });
  }

  /* ---------------------------------------------------------------
   * 4. 4-Spark Hardware Topology Switcher
   * ------------------------------------------------------------- */
  const topoModes = {
    tp4: {
      title: 'TP4 Ring · 4-Node Unified Inference',
      desc: 'All four champagne-gold DGX Sparks linked in a 200 GbE ConnectX-7 QSFP ring serving 1M-context DeepSeek-V4.1-Flash locally.',
      mem: '484 GiB Unified',
      fabric: '4× CX7 200 GbE Ring',
      workload: 'DeepSeek-V4.1-Flash TP4',
      status: 'ALL-CHAT ACTIVE',
      activeNodes: [1, 2, 3, 4],
      ring: true,
      pairA: false,
      pairB: false
    },
    dual: {
      title: 'Dual-Pair Split · Pair A Chat + Pair B Studio',
      desc: 'Pair A (Nodes 1–2) keeps interactive coding & vision live while Pair B (Nodes 3–4) renders local MiniMax H3 video, music, and 3D.',
      mem: '242 + 242 GiB Split',
      fabric: '2× Independent QSFP Pairs',
      workload: 'TP2 Chat + TP2 Media/3D',
      status: 'SPLIT PRODUCTION',
      activeNodes: [1, 2, 3, 4],
      ring: false,
      pairA: true,
      pairB: true
    },
    solo: {
      title: 'Solo Desk Node · Quiet Single-Spark Mode',
      desc: 'Single 121 GiB unified-memory node handling offline agent memory, browser verification, and deterministic QA tooling.',
      mem: '121 GiB Unified',
      fabric: 'Local NVMe + Loopback',
      workload: 'QA, Brain CLI & Vision',
      status: 'LOW-POWER STANDBY',
      activeNodes: [1],
      ring: false,
      pairA: false,
      pairB: false
    }
  };

  const topoTabs = Array.from(document.querySelectorAll('.topo-tab[data-mode]'));
  const topoTitle = document.getElementById('topo-title');
  const topoDesc = document.getElementById('topo-desc');
  const topoMem = document.getElementById('topo-mem');
  const topoFabric = document.getElementById('topo-fabric');
  const topoWorkload = document.getElementById('topo-workload');
  const topoStatus = document.getElementById('topo-status');
  const linkRing = document.getElementById('link-ring');
  const linkPairA = document.getElementById('link-pair-a');
  const linkPairB = document.getElementById('link-pair-b');
  const nodesActiveLabel = document.getElementById('nodes-active-label');

  const setTopoMode = (mode) => {
    const cfg = topoModes[mode];
    if (!cfg) return;

    if (topoTitle) topoTitle.textContent = cfg.title;
    if (topoDesc) topoDesc.textContent = cfg.desc;
    if (topoMem) topoMem.textContent = cfg.mem;
    if (topoFabric) topoFabric.textContent = cfg.fabric;
    if (topoWorkload) topoWorkload.textContent = cfg.workload;
    if (topoStatus) topoStatus.textContent = cfg.status;

    if (nodesActiveLabel) {
      nodesActiveLabel.textContent = cfg.activeNodes.length + ' / 4 Nodes Active';
    }

    document.querySelectorAll('[data-node]').forEach((node) => {
      const id = Number(node.getAttribute('data-node'));
      const isActive = cfg.activeNodes.indexOf(id) !== -1;
      node.classList.toggle('active', isActive);
      node.classList.toggle('dim', !isActive);
      node.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    if (linkRing) {
      linkRing.classList.toggle('active', cfg.ring);
      linkRing.classList.toggle('dim', !cfg.ring);
    }
    if (linkPairA) {
      linkPairA.classList.toggle('active', cfg.pairA);
      linkPairA.classList.toggle('dim', !cfg.pairA);
    }
    if (linkPairB) {
      linkPairB.classList.toggle('active', cfg.pairB);
      linkPairB.classList.toggle('dim', !cfg.pairB);
    }

    document.querySelectorAll('[data-cross-pair]').forEach((link) => {
      link.classList.toggle('dim', mode !== 'tp4');
    });

    topoTabs.forEach((tab) => {
      const isCurrent = tab.getAttribute('data-mode') === mode;
      tab.classList.toggle('active', isCurrent);
      tab.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
    });
  };

  topoTabs.forEach((tab) => {
    tab.addEventListener('click', () => setTopoMode(tab.getAttribute('data-mode')));
  });

  if (topoTabs.length) {
    const initialMode = topoTabs.find((t) => t.classList.contains('active'));
    setTopoMode(initialMode ? initialMode.getAttribute('data-mode') : 'tp4');
  }

  /* ---------------------------------------------------------------
   * 5. Video Play/Pause toggles
   * ------------------------------------------------------------- */
  const videoToggles = Array.from(document.querySelectorAll('.video-toggle[data-video]'));

  const syncVideoLabel = (btn, video) => {
    if (!btn || !video) return;
    btn.textContent = video.paused ? 'Play Loop' : 'Pause';
    btn.setAttribute('aria-pressed', video.paused ? 'false' : 'true');
  };

  videoToggles.forEach((btn) => {
    const video = document.getElementById(btn.getAttribute('data-video'));
    if (!video) return;

    if (prefersReducedMotion) {
      video.pause();
      video.removeAttribute('autoplay');
      syncVideoLabel(btn, video);
    } else {
      syncVideoLabel(btn, video);
    }

    btn.addEventListener('click', () => {
      if (video.paused) {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } else {
        video.pause();
      }
      syncVideoLabel(btn, video);
    });

    video.addEventListener('play', () => syncVideoLabel(btn, video));
    video.addEventListener('pause', () => syncVideoLabel(btn, video));
  });

  /* ---------------------------------------------------------------
   * 6. Image Lightbox
   * ------------------------------------------------------------- */
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCap = document.getElementById('lightbox-cap');
  const lightboxCount = document.getElementById('lightbox-count');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxClose = document.getElementById('lightbox-close');

  const lightboxItems = Array.from(document.querySelectorAll('[data-lightbox]'));
  let lightboxIndex = 0;

  const renderLightbox = () => {
    const item = lightboxItems[lightboxIndex];
    if (!item || !lightboxImg) return;
    const src = item.getAttribute('data-lightbox') || item.getAttribute('src') || '';
    const caption = item.getAttribute('data-caption') || item.getAttribute('alt') || '';
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    if (lightboxCap) lightboxCap.textContent = caption;
    if (lightboxCount) lightboxCount.textContent = (lightboxIndex + 1) + ' / ' + lightboxItems.length;
  };

  const openLightbox = (index) => {
    if (!lightboxModal || !lightboxItems.length) return;
    lightboxIndex = Math.max(0, Math.min(lightboxItems.length - 1, index));
    renderLightbox();
    lightboxModal.classList.add('open');
    lightboxModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('open');
    lightboxModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const stepLightbox = (delta) => {
    if (!lightboxItems.length) return;
    lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
    renderLightbox();
  };

  lightboxItems.forEach((item, index) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(index);
    });
  });

  if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightboxModal || !lightboxModal.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'ArrowRight') stepLightbox(1);
  });

  /* ---------------------------------------------------------------
   * 7. Command Palette
   * ------------------------------------------------------------- */
  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const cmdClose = document.getElementById('cmd-close');
  const cmdOpeners = Array.from(document.querySelectorAll('[data-open-cmd]'));

  const cmdItems = [
    { label: 'Toggle Light/Dark Theme', hint: 'Action', action: 'theme' },
    { label: 'Local AI Studio', hint: 'studio/', href: 'studio/' },
    { label: 'Song Shop — 24 Local Tracks', hint: 'songs/', href: 'songs/' },
    { label: 'The Arcade — 22 Games', hint: 'coinupbtc.com', href: 'https://coinupbtc.com/arcade/' },
    { label: 'Agent Lights', hint: 'GitHub', href: 'https://github.com/Coinupbtc/agent-lights' },
    { label: 'Agent Brain', hint: 'GitHub', href: 'https://github.com/Coinupbtc/agent-brain' },
    { label: 'Spark Media', hint: 'GitHub', href: 'https://github.com/Coinupbtc/spark-media' },
    { label: 'Local + Cloud Council', hint: 'GitHub', href: 'https://github.com/Coinupbtc/local-cloud-council' },
    { label: 'Live Talk', hint: 'GitHub', href: 'https://github.com/Coinupbtc/live-talk' },
    { label: 'Blockfield', hint: 'coinupbtc.com', href: 'https://coinupbtc.com/bitcoin-blockfield/' },
    { label: 'Falling Sand', hint: 'coinupbtc.com', href: 'https://coinupbtc.com/falling-sand/' },
    { label: 'Gravity Lander', hint: 'coinupbtc.com', href: 'https://coinupbtc.com/gravity-lander/' },
    { label: 'Render Cost Bench', hint: 'demos/render-cost.html', href: 'demos/render-cost.html' },
    { label: 'Speculative Decoding', hint: 'demos/spec-decode.html', href: 'demos/spec-decode.html' },
    { label: 'Memory Packer', hint: 'demos/memory-pack.html', href: 'demos/memory-pack.html' },
    { label: 'Context Carry', hint: 'demos/context-carry.html', href: 'demos/context-carry.html' },
    { label: 'Lean Audit', hint: 'demos/lean-audit.html', href: 'demos/lean-audit.html' },
    { label: 'Moiré Bench', hint: 'demos/moire.html', href: 'demos/moire.html' },
    { label: 'Quality Hub — coinupbtc.com', hint: 'coinupbtc.com', href: 'https://coinupbtc.com/' }
  ];

  let cmdFiltered = cmdItems.slice();
  let cmdActiveIndex = 0;

  const renderCmdList = () => {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    if (!cmdFiltered.length) {
      const empty = document.createElement('li');
      empty.className = 'cmd-empty';
      empty.textContent = 'No matches';
      cmdList.appendChild(empty);
      return;
    }
    cmdFiltered.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'cmd-item' + (index === cmdActiveIndex ? ' active' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', index === cmdActiveIndex ? 'true' : 'false');
      li.dataset.index = String(index);

      const label = document.createElement('span');
      label.className = 'cmd-label';
      label.textContent = item.label;

      const hint = document.createElement('span');
      hint.className = 'cmd-hint';
      hint.textContent = item.hint || '';

      li.appendChild(label);
      li.appendChild(hint);
      li.addEventListener('click', () => executeCmdItem(item));
      li.addEventListener('mouseenter', () => {
        cmdActiveIndex = index;
        renderCmdList();
      });
      cmdList.appendChild(li);
    });
  };

  const executeCmdItem = (item) => {
    if (!item) return;
    closeCmd();
    if (item.action === 'theme') {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      storeTheme(next);
      return;
    }
    if (item.href) {
      window.location.href = item.href;
    }
  };

  const filterCmd = (query) => {
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      cmdFiltered = cmdItems.slice();
    } else {
      cmdFiltered = cmdItems.filter((item) => {
        const hay = (item.label + ' ' + (item.hint || '')).toLowerCase();
        return hay.indexOf(q) !== -1;
      });
    }
    cmdActiveIndex = 0;
    renderCmdList();
  };

  const openCmd = () => {
    if (!cmdModal) return;
    cmdModal.classList.add('open');
    cmdModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (cmdInput) {
      cmdInput.value = '';
      cmdInput.focus();
    }
    filterCmd('');
  };

  const closeCmd = () => {
    if (!cmdModal) return;
    cmdModal.classList.remove('open');
    cmdModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  cmdOpeners.forEach((opener) => {
    opener.addEventListener('click', (e) => {
      e.preventDefault();
      openCmd();
    });
  });

  if (cmdClose) cmdClose.addEventListener('click', closeCmd);

  if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
      if (e.target === cmdModal) closeCmd();
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener('input', () => filterCmd(cmdInput.value));
  }

  document.addEventListener('keydown', (e) => {
    const isCmdK = (e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey);
    if (isCmdK) {
      e.preventDefault();
      if (cmdModal && cmdModal.classList.contains('open')) closeCmd();
      else openCmd();
      return;
    }

    if (!cmdModal || !cmdModal.classList.contains('open')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeCmd();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdFiltered.length) {
        cmdActiveIndex = (cmdActiveIndex + 1) % cmdFiltered.length;
        renderCmdList();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdFiltered.length) {
        cmdActiveIndex = (cmdActiveIndex - 1 + cmdFiltered.length) % cmdFiltered.length;
        renderCmdList();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeCmdItem(cmdFiltered[cmdActiveIndex]);
    }
  });

  renderCmdList();
})();