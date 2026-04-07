/* ============================================================
   ANKIT.SYS — Interactive System Engine v2.0
   Terminal, Keyboard Shortcuts, Command Palette, Boot Sequence,
   Skills Graph, Sound System, State Management
   ============================================================ */

const SYS = (function() {
  'use strict';

  // ── STATE ────────────────────────────────────────────────
  const state = {
    currentSection: 'home',
    terminalOpen: false,
    sidebarOpen: true,
    cmdPaletteOpen: false,
    soundEnabled: false,
    bootDone: false,
    startTime: Date.now(),
    visitCount: parseInt(localStorage.getItem('ankit_visits') || '0') + 1,
    commandHistory: [],
    historyIndex: -1,
    skillsInitialized: false
  };

  localStorage.setItem('ankit_visits', state.visitCount);

  // ── ELEMENTS ─────────────────────────────────────────────
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // ── SOUND SYSTEM ─────────────────────────────────────────
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) audioCtx = new AudioCtx();
  }

  function playTone(freq, duration, type = 'square', vol = 0.04) {
    if (!state.soundEnabled || !audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = vol;
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  function playKeyClick() { playTone(800, 0.03, 'square', 0.02); }
  function playNav() { playTone(440, 0.08, 'sine', 0.03); }
  function playOpen() { playTone(660, 0.06, 'sine', 0.03); playTone(880, 0.06, 'sine', 0.03); }
  function playBoot() { playTone(220, 0.15, 'sawtooth', 0.03); }
  function playError() { playTone(200, 0.2, 'square', 0.04); }

  // ── BOOT SEQUENCE ────────────────────────────────────────
  const bootLines = [
    { text: 'ankit.sys v2.0.0 — system boot', cls: 'ok' },
    { text: 'BIOS:    POST check ........................ OK', cls: 'dim' },
    { text: 'KERNEL:  loading linux-6.8.0-ankit ......... OK', cls: 'dim' },
    { text: 'CPU:     intel core i7 .................... detected', cls: 'info' },
    { text: 'RAM:     16384 MB ......................... mapped', cls: 'info' },
    { text: 'DISK:    512 GB NVMe ...................... mounted', cls: 'dim' },
    { text: 'NET:     eth0 ............................ connected', cls: 'ok' },
    { text: 'DISPLAY: GPU renderer .................... active', cls: 'info' },
    { text: 'SERVICE: portfolio-server ................. starting', cls: 'warn' },
    { text: 'SERVICE: portfolio-server ................. ONLINE', cls: 'ok' },
    { text: 'SERVICE: skills-graph ..................... loaded', cls: 'ok' },
    { text: 'SERVICE: terminal-engine .................. initialized', cls: 'ok' },
    { text: 'SERVICE: sound-system ..................... standby', cls: 'warn' },
    { text: '', cls: 'dim' },
    { text: '  ┌─────────────────────────────────────────┐', cls: 'ok' },
    { text: '  │  ANKIT.SYS — All systems operational   │', cls: 'ok' },
    { text: '  │  Press any key or wait to continue...  │', cls: 'dim' },
    { text: '  └─────────────────────────────────────────┘', cls: 'ok' },
  ];

  function runBoot() {
    const bootScreen = $('#boot-screen');
    const bootLog = $('#boot-log');
    if (!bootScreen || !bootLog) { finishBoot(); return; }

    let i = 0;
    const lineEls = [];

    bootLines.forEach(line => {
      const div = document.createElement('div');
      div.className = 'line ' + line.cls;
      div.textContent = line.text;
      bootLog.appendChild(div);
      lineEls.push(div);
    });

    // Add blinking cursor
    const cursor = document.createElement('span');
    cursor.className = 'boot-cursor';
    bootLog.appendChild(cursor);

    function showNext() {
      if (i >= lineEls.length) {
        // Wait for key or auto-proceed
        setTimeout(finishBoot, 1500);
        return;
      }
      lineEls[i].classList.add('visible');
      i++;
      setTimeout(showNext, 80 + Math.random() * 60);
    }

    setTimeout(showNext, 300);

    // Skip boot on any key
    function skipBoot(e) {
      document.removeEventListener('keydown', skipBoot);
      document.removeEventListener('click', skipBoot);
      finishBoot();
    }
    document.addEventListener('keydown', skipBoot);
    document.addEventListener('click', skipBoot);
  }

  function finishBoot() {
    if (state.bootDone) return;
    state.bootDone = true;
    const bootScreen = $('#boot-screen');
    if (bootScreen) bootScreen.classList.add('done');
    playBoot();
    initSystems();
  }

  // ── SYSTEM INIT ──────────────────────────────────────────
  function initSystems() {
    initClock();
    initUptime();
    initVisitCounter();
    initSidebar();
    initKeyboard();
    initCmdPalette();
    initTerminal();
    initProjectModules();
    // Skills canvas initialized lazily on first visit (section starts hidden)
    initSoundToggle();
    initTypingEffect();
    initScrollToTop();
  }

  // ── CLOCK & UPTIME ───────────────────────────────────────
  function initClock() {
    function update() {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      const s = String(now.getSeconds()).padStart(2, '0');
      const el = $('#clock-display');
      if (el) el.textContent = `${h}:${m}:${s}`;
    }
    update();
    setInterval(update, 1000);
  }

  function initUptime() {
    function update() {
      const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
      const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
      const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
      const s = String(elapsed % 60).padStart(2, '0');
      const display = `${h}:${m}:${s}`;
      const el = $('#system-uptime');
      if (el) el.textContent = display;
      const profileEl = $('#profile-uptime');
      if (profileEl) profileEl.textContent = display;
    }
    update();
    setInterval(update, 1000);
  }

  function initVisitCounter() {
    const el = $('#visit-counter');
    if (el) el.textContent = state.visitCount;
  }

  // ── NAVIGATION ───────────────────────────────────────────
  function navigate(section) {
    if (section === state.currentSection) return;

    // Hide all sections
    $$('.section').forEach(s => s.classList.remove('active'));

    // Show target
    const target = $(`#sec-${section}`);
    if (target) {
      target.classList.add('active');
      state.currentSection = section;

      // Update sidebar
      $$('.sidebar__item[data-section]').forEach(item => {
        item.classList.toggle('active', item.dataset.section === section);
      });

      // Update status bar
      const label = $('#active-section-label');
      if (label) label.textContent = section;

      // Scroll to top of main
      const main = $('#main-content');
      if (main) main.scrollTop = 0;
      window.scrollTo(0, 0);

      playNav();

      // Close cmd palette if open
      closeCmdPalette();

      // Lazy init skills canvas on first visit
      if (section === 'skills' && !state.skillsInitialized) {
        state.skillsInitialized = true;
        setTimeout(() => initSkillsCanvas(), 50);
      }
    }
  }

  // ── SIDEBAR ──────────────────────────────────────────────
  function initSidebar() {
    const sidebar = $('#sidebar');
    const toggle = $('#sidebar-toggle');
    const main = $('#main-content');
    const terminal = $('#terminal');

    if (toggle) {
      toggle.addEventListener('click', () => {
        state.sidebarOpen = !state.sidebarOpen;
        sidebar.classList.toggle('collapsed', !state.sidebarOpen);
        main.classList.toggle('expanded', !state.sidebarOpen);
        terminal.classList.toggle('expanded-left', !state.sidebarOpen);
        playKeyClick();
      });
    }

    // Sidebar nav clicks
    $$('.sidebar__item[data-section]').forEach(item => {
      item.addEventListener('click', () => {
        navigate(item.dataset.section);
      });
    });

    // Responsive: collapse sidebar on mobile
    if (window.innerWidth <= 900) {
      state.sidebarOpen = false;
      if (sidebar) sidebar.classList.add('collapsed');
      if (main) main.classList.add('expanded');
      if (terminal) terminal.classList.add('expanded-left');
    }
  }

  // ── KEYBOARD SHORTCUTS ───────────────────────────────────
  function initKeyboard() {
    document.addEventListener('keydown', (e) => {
      // Don't capture when typing in inputs
      const tag = e.target.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA';

      // Ctrl+K — Command Palette
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        toggleCmdPalette();
        return;
      }

      // Ctrl+` — Terminal
      if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        toggleTerminal();
        return;
      }

      // Ctrl+B — Sidebar
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        const sidebar = $('#sidebar');
        const main = $('#main-content');
        const terminal = $('#terminal');
        state.sidebarOpen = !state.sidebarOpen;
        sidebar.classList.toggle('collapsed', !state.sidebarOpen);
        main.classList.toggle('expanded', !state.sidebarOpen);
        terminal.classList.toggle('expanded-left', !state.sidebarOpen);
        playKeyClick();
        return;
      }

      // Escape — close overlays
      if (e.key === 'Escape') {
        if (state.cmdPaletteOpen) closeCmdPalette();
        else if (state.terminalOpen) toggleTerminal();
        return;
      }

      if (isInput) return;

      // Number keys 1-7 navigate sections
      const num = parseInt(e.key);
      if (num >= 1 && num <= 7) {
        const sections = ['home', 'about', 'skills', 'education', 'projects', 'experience', 'contact'];
        if (sections[num - 1]) {
          navigate(sections[num - 1]);
          playKeyClick();
        }
      }
    });
  }

  // ── COMMAND PALETTE ──────────────────────────────────────
  const commands = [
    { name: 'Go to Home', icon: 'fa-home', action: () => navigate('home'), key: '1' },
    { name: 'Go to About', icon: 'fa-user-circle', action: () => navigate('about'), key: '2' },
    { name: 'Go to Skills', icon: 'fa-project-diagram', action: () => navigate('skills'), key: '3' },
    { name: 'Go to Education', icon: 'fa-graduation-cap', action: () => navigate('education'), key: '4' },
    { name: 'Go to Projects', icon: 'fa-cube', action: () => navigate('projects'), key: '5' },
    { name: 'Go to Experience', icon: 'fa-briefcase', action: () => navigate('experience'), key: '6' },
    { name: 'Go to Contact', icon: 'fa-terminal', action: () => navigate('contact'), key: '7' },
    { name: 'Open Terminal', icon: 'fa-terminal', action: () => { closeCmdPalette(); openTerminal(); }, key: 'Ctrl+`' },
    { name: 'Toggle Sidebar', icon: 'fa-columns', action: () => { const t = $('#sidebar-toggle'); if(t) t.click(); }, key: 'Ctrl+B' },
    { name: 'Toggle Sound', icon: 'fa-volume-up', action: () => { const t = $('#sound-toggle'); if(t) t.click(); } },
    { name: 'Open LinkedIn', icon: 'fa-linkedin', action: () => window.open('https://www.linkedin.com/in/ankit-kumar-09945b2b2/', '_blank') },
    { name: 'Open GitHub', icon: 'fa-github', action: () => window.open('https://github.com/', '_blank') },
    { name: 'Send Email', icon: 'fa-envelope', action: () => window.open('mailto:ankitsingh2576@gmail.com') },
  ];

  let cmdSelectedIndex = 0;
  let filteredCommands = [...commands];

  function initCmdPalette() {
    const input = $('#cmd-input');
    const overlay = $('#cmd-overlay');

    if (input) {
      input.addEventListener('input', () => {
        const q = input.value.toLowerCase().trim();
        filteredCommands = q
          ? commands.filter(c => c.name.toLowerCase().includes(q))
          : [...commands];
        cmdSelectedIndex = 0;
        renderCmdResults();
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          cmdSelectedIndex = Math.min(cmdSelectedIndex + 1, filteredCommands.length - 1);
          renderCmdResults();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          cmdSelectedIndex = Math.max(cmdSelectedIndex - 1, 0);
          renderCmdResults();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (filteredCommands[cmdSelectedIndex]) {
            filteredCommands[cmdSelectedIndex].action();
            closeCmdPalette();
          }
        }
      });
    }

    if (overlay) {
      overlay.addEventListener('click', closeCmdPalette);
    }
  }

  function renderCmdResults() {
    const container = $('#cmd-results');
    if (!container) return;

    container.innerHTML = filteredCommands.map((cmd, i) => {
      const isFa = cmd.icon.startsWith('fa-linkedin') || cmd.icon.startsWith('fa-github');
      const prefix = isFa ? 'fab' : 'fas';
      return `<div class="cmd-palette__item ${i === cmdSelectedIndex ? 'selected' : ''}"
                   data-index="${i}">
        <i class="${prefix} ${cmd.icon}"></i>
        <span>${cmd.name}</span>
        ${cmd.key ? `<span class="cmd-key">${cmd.key}</span>` : ''}
      </div>`;
    }).join('');

    // Click handlers
    container.querySelectorAll('.cmd-palette__item').forEach(item => {
      item.addEventListener('click', () => {
        const idx = parseInt(item.dataset.index);
        if (filteredCommands[idx]) {
          filteredCommands[idx].action();
          closeCmdPalette();
        }
      });
    });
  }

  function toggleCmdPalette() {
    state.cmdPaletteOpen ? closeCmdPalette() : openCmdPalette();
  }

  function openCmdPalette() {
    state.cmdPaletteOpen = true;
    $('#cmd-palette').classList.add('open');
    $('#cmd-overlay').classList.add('open');
    const input = $('#cmd-input');
    if (input) { input.value = ''; input.focus(); }
    filteredCommands = [...commands];
    cmdSelectedIndex = 0;
    renderCmdResults();
    playOpen();
  }

  function closeCmdPalette() {
    state.cmdPaletteOpen = false;
    $('#cmd-palette').classList.remove('open');
    $('#cmd-overlay').classList.remove('open');
  }

  // ── TERMINAL ENGINE ──────────────────────────────────────
  const terminalCommands = {
    help: () => {
      return [
        { text: 'Available commands:', cls: 'info' },
        { text: '  about       — view system identity', cls: '' },
        { text: '  skills      — show dependency graph', cls: '' },
        { text: '  projects    — list deployed systems', cls: '' },
        { text: '  experience  — show career timeline', cls: '' },
        { text: '  education   — academic background', cls: '' },
        { text: '  contact     — establish connection', cls: '' },
        { text: '  home        — return to home screen', cls: '' },
        { text: '  whoami      — display user identity', cls: '' },
        { text: '  uptime      — show system uptime', cls: '' },
        { text: '  neofetch    — system information', cls: '' },
        { text: '  ls          — list sections', cls: '' },
        { text: '  clear       — clear terminal', cls: '' },
        { text: '  date        — current date/time', cls: '' },
        { text: '  ping        — test connection', cls: '' },
        { text: '  sudo        — try it ;)', cls: '' },
        { text: '  matrix      — ???', cls: '' },
        { text: '  exit        — close terminal', cls: '' },
      ];
    },
    about: () => { navigate('about'); return [{ text: '→ navigating to about.md', cls: 'success' }]; },
    skills: () => { navigate('skills'); return [{ text: '→ navigating to skills.json', cls: 'success' }]; },
    projects: () => { navigate('projects'); return [{ text: '→ navigating to projects/', cls: 'success' }]; },
    experience: () => { navigate('experience'); return [{ text: '→ navigating to experience.log', cls: 'success' }]; },
    education: () => { navigate('education'); return [{ text: '→ navigating to education/', cls: 'success' }]; },
    contact: () => { navigate('contact'); return [{ text: '→ navigating to contact.sh', cls: 'success' }]; },
    home: () => { navigate('home'); return [{ text: '→ navigating to home', cls: 'success' }]; },
    whoami: () => [
      { text: 'Ankit Kumar', cls: 'info' },
      { text: 'Full-Stack Developer | CSE @ Galgotias University', cls: '' },
      { text: 'Location: Greater Noida, India', cls: '' },
      { text: 'Stack: MERN, iOS (Swift), Python, C++, Java', cls: '' },
    ],
    uptime: () => {
      const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
      const m = Math.floor(elapsed / 60);
      const s = elapsed % 60;
      return [{ text: `System uptime: ${m}m ${s}s`, cls: 'info' }];
    },
    neofetch: () => [
      { text: '        ╔══════════════════════╗', cls: 'info' },
      { text: '        ║    ankit.sys v2.0    ║', cls: 'info' },
      { text: '        ╚══════════════════════╝', cls: 'info' },
      { text: '', cls: '' },
      { text: '  OS:     ankit.sys 2.0 x86_64', cls: '' },
      { text: '  Host:   Portfolio Interface', cls: '' },
      { text: '  Kernel: web-engine 6.8.0', cls: '' },
      { text: '  Shell:  ankit-shell 1.0', cls: '' },
      { text: '  DE:     Custom Terminal UI', cls: '' },
      { text: `  Uptime: ${Math.floor((Date.now()-state.startTime)/1000)}s`, cls: '' },
      { text: `  Visits: ${state.visitCount}`, cls: '' },
      { text: '  Stack:  React, Node, Express, MongoDB', cls: '' },
      { text: '  Lang:   JS, Python, C++, Java, Swift', cls: '' },
    ],
    ls: () => [
      { text: 'home/  about.md  skills.json  education/  projects/  experience.log  contact.sh', cls: 'info' },
    ],
    clear: () => {
      const output = $('#terminal-output');
      if (output) output.innerHTML = '';
      return [];
    },
    date: () => [{ text: new Date().toString(), cls: 'info' }],
    ping: () => {
      const ms = Math.floor(Math.random() * 30) + 5;
      return [
        { text: `PING ankit.sys (127.0.0.1): 56 data bytes`, cls: '' },
        { text: `64 bytes from 127.0.0.1: time=${ms}ms`, cls: 'success' },
        { text: `--- ankit.sys ping statistics ---`, cls: '' },
        { text: `1 packet transmitted, 1 received, 0% packet loss`, cls: 'success' },
      ];
    },
    sudo: () => [
      { text: '[sudo] password for visitor: ', cls: 'warn' },
      { text: 'Nice try! But this system is read-only 😄', cls: 'error' },
    ],
    matrix: () => {
      document.body.style.color = '#00ff88';
      setTimeout(() => document.body.style.color = '', 3000);
      return [{ text: 'Entering the Matrix... (3s)', cls: 'success' }];
    },
    exit: () => {
      toggleTerminal();
      return [{ text: 'Terminal closed.', cls: '' }];
    },
  };

  function initTerminal() {
    const input = $('#terminal-input');
    const closeBtn = $('#terminal-close');
    const minBtn = $('#terminal-minimize');

    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const cmd = input.value.trim().toLowerCase();
          input.value = '';
          if (cmd) {
            processCommand(cmd);
            state.commandHistory.push(cmd);
            state.historyIndex = state.commandHistory.length;
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (state.historyIndex > 0) {
            state.historyIndex--;
            input.value = state.commandHistory[state.historyIndex] || '';
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (state.historyIndex < state.commandHistory.length - 1) {
            state.historyIndex++;
            input.value = state.commandHistory[state.historyIndex] || '';
          } else {
            state.historyIndex = state.commandHistory.length;
            input.value = '';
          }
        }
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', () => toggleTerminal());
    if (minBtn) minBtn.addEventListener('click', () => toggleTerminal());
  }

  function processCommand(cmd) {
    const output = $('#terminal-output');
    if (!output) return;

    // Echo command
    const echoLine = document.createElement('div');
    echoLine.className = 'terminal__line';
    echoLine.innerHTML = `<span class="prompt">ankit@sys:~$ </span><span class="cmd">${escapeHtml(cmd)}</span>`;
    output.appendChild(echoLine);

    // Process
    const handler = terminalCommands[cmd];
    if (handler) {
      const results = handler();
      results.forEach(r => {
        const line = document.createElement('div');
        line.className = 'terminal__line';
        line.innerHTML = `<span class="output ${r.cls}">${escapeHtml(r.text)}</span>`;
        output.appendChild(line);
      });
      playKeyClick();
    } else {
      const errLine = document.createElement('div');
      errLine.className = 'terminal__line';
      errLine.innerHTML = `<span class="output error">command not found: ${escapeHtml(cmd)}. Type "help" for available commands.</span>`;
      output.appendChild(errLine);
      playError();
    }

    // Scroll to bottom
    output.scrollTop = output.scrollHeight;
  }

  function toggleTerminal() {
    const terminal = $('#terminal');
    if (!terminal) return;
    state.terminalOpen = !state.terminalOpen;
    terminal.classList.toggle('open', state.terminalOpen);
    if (state.terminalOpen) {
      const input = $('#terminal-input');
      if (input) setTimeout(() => input.focus(), 300);
      playOpen();
    }
  }

  function openTerminal() {
    if (!state.terminalOpen) toggleTerminal();
  }

  // ── PROJECT MODULES ──────────────────────────────────────
  function initProjectModules() {
    $$('.project-module').forEach(mod => {
      const header = mod.querySelector('.project-module__header');
      if (header) {
        header.addEventListener('click', () => {
          const wasExpanded = mod.classList.contains('expanded');
          // Close all others
          $$('.project-module').forEach(m => m.classList.remove('expanded'));
          // Toggle clicked
          if (!wasExpanded) {
            mod.classList.add('expanded');
            playOpen();
          } else {
            playKeyClick();
          }
        });
      }
    });
  }

  // ── SKILLS CANVAS ────────────────────────────────────────
  const skillsData = [
    { name: 'React', icon: 'https://img.icons8.com/external-tal-revivo-color-tal-revivo/48/external-react-a-javascript-library-for-building-user-interfaces-logo-color-tal-revivo.png', cat: 'frontend' },
    { name: 'Node.js', icon: 'https://img.icons8.com/color/48/nodejs.png', cat: 'backend' },
    { name: 'Express', icon: 'https://img.icons8.com/fluency/48/node-js.png', cat: 'backend' },
    { name: 'MongoDB', icon: 'https://img.icons8.com/color/48/mongodb.png', cat: 'database' },
    { name: 'JavaScript', icon: 'https://img.icons8.com/color/48/javascript--v1.png', cat: 'frontend' },
    { name: 'HTML5', icon: 'https://img.icons8.com/color/48/html-5--v1.png', cat: 'frontend' },
    { name: 'CSS3', icon: 'https://img.icons8.com/color/48/css3.png', cat: 'frontend' },
    { name: 'Python', icon: 'https://img.icons8.com/color/48/python--v1.png', cat: 'backend' },
    { name: 'Java', icon: 'https://img.icons8.com/color/48/java-coffee-cup-logo--v1.png', cat: 'backend' },
    { name: 'C++', icon: 'https://img.icons8.com/color/48/c-plus-plus-logo.png', cat: 'backend' },
    { name: 'Redux', icon: 'https://img.icons8.com/color/48/redux.png', cat: 'frontend' },
    { name: 'Firebase', icon: 'https://img.icons8.com/color/48/firebase.png', cat: 'cloud' },
    { name: 'Tailwind', icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Tailwind_CSS_Logo.svg/48px-Tailwind_CSS_Logo.png', cat: 'frontend' },
    { name: 'Bootstrap', icon: 'https://img.icons8.com/color/48/bootstrap.png', cat: 'frontend' },
    { name: 'MySQL', icon: 'https://img.icons8.com/color/48/mysql-logo.png', cat: 'database' },
    { name: 'PostgreSQL', icon: 'https://img.icons8.com/color/48/postgreesql.png', cat: 'database' },
    { name: 'AWS', icon: 'https://img.icons8.com/color/48/amazon-web-services.png', cat: 'cloud' },
    { name: 'Git', icon: 'https://img.icons8.com/color/48/git.png', cat: 'tools' },
    { name: 'GitHub', icon: 'https://img.icons8.com/glyph-neue/48/ffffff/github.png', cat: 'tools' },
    { name: 'Sass', icon: 'https://img.icons8.com/color/48/sass.png', cat: 'frontend' },
    { name: 'Kotlin', icon: 'https://img.icons8.com/color/48/kotlin.png', cat: 'backend' },
    { name: 'PHP', icon: 'https://img.icons8.com/offices/48/php-logo.png', cat: 'backend' },
    { name: 'Heroku', icon: 'https://img.icons8.com/color/48/heroku.png', cat: 'cloud' },
    { name: 'WordPress', icon: 'https://img.icons8.com/color/48/wordpress.png', cat: 'tools' },
  ];

  const catColors = {
    frontend: '#00ff88',
    backend: '#a78bfa',
    database: '#ff3d3d',
    cloud: '#ffb300',
    tools: '#00e5ff'
  };

  function initSkillsCanvas() {
    const canvas = $('#skills-canvas');
    if (!canvas || canvas.offsetParent === null) { fillSkillsGrid(); return; }
    if (window.innerWidth <= 600) { fillSkillsGrid(); return; }

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    }
    resize();

    const nodes = [];
    skillsData.forEach((skill, i) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = skill.icon;

      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      const pad = 50;
      const cols = 6;
      const rows = Math.ceil(skillsData.length / cols);
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellW = (w - pad * 2) / cols;
      const cellH = (h - pad * 2) / rows;

      nodes.push({
        x: pad + cellW * col + cellW / 2 + (Math.random() - 0.5) * 25,
        y: pad + cellH * row + cellH / 2 + (Math.random() - 0.5) * 18,
        baseX: 0, baseY: 0,
        radius: 24,
        image: img,
        name: skill.name,
        cat: skill.cat,
        hovered: false,
        glow: 0,
        phase: Math.random() * Math.PI * 2
      });
    });
    nodes.forEach(n => { n.baseX = n.x; n.baseY = n.y; });

    let mx = -1000, my = -1000;
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    });
    canvas.addEventListener('mouseleave', () => { mx = -1000; my = -1000; });

    function draw() {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      ctx.clearRect(0, 0, w, h);
      const time = Date.now() * 0.001;

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140 && nodes[i].cat === nodes[j].cat) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = catColors[nodes[i].cat] || '#ffffff';
            ctx.globalAlpha = (1 - dist / 140) * 0.12;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      nodes.forEach(node => {
        node.x = node.baseX + Math.sin(time + node.phase) * 2.5;
        node.y = node.baseY + Math.cos(time * 0.8 + node.phase) * 2.5;

        const dx = mx - node.x;
        const dy = my - node.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        node.hovered = dist < 42;

        if (dist < 100) {
          node.x -= dx * 0.015;
          node.y -= dy * 0.015;
          node.glow = Math.min(1, node.glow + 0.12);
        } else {
          node.glow = Math.max(0, node.glow - 0.06);
        }

        const color = catColors[node.cat] || '#ffffff';
        const r = node.hovered ? node.radius + 5 : node.radius;

        // Glow
        if (node.glow > 0) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 8, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.globalAlpha = node.glow * 0.08;
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        // Node bg
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = '#111111';
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.25 + node.glow * 0.4;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Icon
        if (node.image.complete && node.image.naturalWidth > 0) {
          const sz = node.hovered ? 22 : 18;
          ctx.drawImage(node.image, node.x - sz / 2, node.y - sz / 2, sz, sz);
        }

        // Label
        if (node.hovered || node.glow > 0.4) {
          ctx.fillStyle = '#d4d4d4';
          ctx.font = '500 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.globalAlpha = Math.min(1, node.glow + 0.5);
          ctx.fillText(node.name, node.x, node.y + r + 14);
          ctx.globalAlpha = 1;
        }
      });

      requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener('resize', () => { if (window.innerWidth > 600) resize(); });
  }

  function fillSkillsGrid() {
    const grid = $('#skills-grid');
    if (!grid) return;
    grid.innerHTML = skillsData.map(s => `
      <div class="skill-node">
        <img src="${s.icon}" alt="${s.name}" loading="lazy">
        <span>${s.name}</span>
      </div>
    `).join('');
  }

  // ── TYPING EFFECT ────────────────────────────────────────
  function initTypingEffect() {
    const el = $('#typing-text');
    if (!el) return;

    const strings = ['full-stack development', 'MERN stack', 'iOS apps (Swift)', 'web engineering', 'system design'];
    let strIdx = 0, charIdx = 0, deleting = false;

    function tick() {
      const current = strings[strIdx];
      if (deleting) {
        el.textContent = current.substring(0, charIdx - 1);
        charIdx--;
      } else {
        el.textContent = current.substring(0, charIdx + 1);
        charIdx++;
      }

      let speed = deleting ? 25 : 55;
      if (!deleting && charIdx === current.length) { speed = 2200; deleting = true; }
      else if (deleting && charIdx === 0) { deleting = false; strIdx = (strIdx + 1) % strings.length; speed = 400; }

      setTimeout(tick, speed);
    }
    tick();
  }

  // ── SOUND TOGGLE ─────────────────────────────────────────
  function initSoundToggle() {
    const btn = $('#sound-toggle');
    if (!btn) return;

    btn.addEventListener('click', () => {
      initAudio();
      state.soundEnabled = !state.soundEnabled;
      btn.classList.toggle('active', state.soundEnabled);
      btn.innerHTML = state.soundEnabled
        ? '<i class="fas fa-volume-up"></i>'
        : '<i class="fas fa-volume-xmark"></i>';
      if (state.soundEnabled) playOpen();
    });
  }

  // ── SCROLL TO TOP ────────────────────────────────────────
  function initScrollToTop() {
    // Tab title change
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        document.title = 'ankit.sys — system interface';
      } else {
        document.title = 'ankit.sys — suspended';
      }
    });
  }

  // ── UTILITY ──────────────────────────────────────────────
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ── INIT ─────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    runBoot();
  });

  // ── PUBLIC API ───────────────────────────────────────────
  return {
    navigate,
    toggleTerminal,
    openTerminal,
    toggleCmdPalette,
    state
  };

})();
