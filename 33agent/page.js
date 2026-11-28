(() => {
  const video = document.querySelector('#egor-video');
  const start = document.querySelector('.founder-play');
  const status = document.querySelector('.video-status');
  if (video && start) {
    start.addEventListener('click', async () => {
      status.hidden = true;
      try { await video.play(); start.hidden = true; }
      catch { start.hidden = false; status.textContent = 'Видео пока не загрузилось. Попробуй нажать ещё раз.'; status.hidden = false; }
    });
    video.addEventListener('play', () => { start.hidden = true; });
    video.addEventListener('ended', () => { start.hidden = false; });
  }
  const reel = document.querySelector('#reel-video');
  const reelStart = document.querySelector('.reel-play');
  if (reel && reelStart) {
    const playReel = async () => {
      reelStart.hidden = true;
      reel.controls = true;
      try { await reel.play(); }
      catch { reelStart.hidden = false; reel.controls = false; }
    };
    reelStart.addEventListener('click', playReel);
    reel.addEventListener('play', () => { reelStart.hidden = true; });
    reel.addEventListener('ended', () => { reelStart.hidden = false; reel.controls = false; });
  }
  const faqItems = [...document.querySelectorAll('.faq-item')];
  const hoverOpen = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const setOpen = (item, open) => {
    item.classList.toggle('open', open);
    const button = item.querySelector('button');
    if (button) button.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  faqItems.forEach(item => {
    const button = item.querySelector('button');
    if (!button) return;
    const openThis = () => faqItems.forEach(other => setOpen(other, other === item));
    if (hoverOpen) {
      button.addEventListener('mouseenter', openThis);
      button.addEventListener('focus', openThis);
    }
    button.addEventListener('click', event => {
      if (hoverOpen && event.detail !== 0) return;
      const open = !item.classList.contains('open');
      faqItems.forEach(other => setOpen(other, open && other === item));
    });
  });
  const faqList = document.querySelector('.faq-list');
  if (faqList) {
    const reserveFaq = () => {
      faqList.style.minHeight = '0px';
      const open = faqList.querySelector('.faq-item.open .faq-a > div');
      const maxAnswer = Math.max(...[...faqList.querySelectorAll('.faq-a > div')].map(node => node.scrollHeight));
      const openHeight = open ? open.getBoundingClientRect().height : 0;
      const base = faqList.getBoundingClientRect().height - openHeight;
      faqList.style.minHeight = Math.ceil(base + maxAnswer) + 'px';
    };
    reserveFaq();
    addEventListener('resize', reserveFaq);
  }
  const pricing = document.querySelector('#pricing');
  const header = document.querySelector('.site-header');
  if (pricing && header) {
    const syncHeader = () => {
      document.documentElement.classList.toggle('light', pricing.getBoundingClientRect().top <= header.offsetHeight + 4);
    };
    syncHeader();
    addEventListener('scroll', syncHeader, { passive: true });
    addEventListener('resize', syncHeader);
  }
  const flow = document.querySelector('.flow-steps');
  if (flow) {
    const tabs = [...flow.querySelectorAll('.flow-nav button')];
    const panels = [...flow.querySelectorAll('.flow-panel')];
    const select = id => {
      tabs.forEach(tab => {
        const on = tab.getAttribute('aria-controls') === id;
        if (on) tab.setAttribute('aria-current', 'true');
        else tab.removeAttribute('aria-current');
      });
    };
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    if ('IntersectionObserver' in window) {
      const watch = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) select(visible.target.id);
      }, { threshold: [0.35, 0.6], rootMargin: '-18% 0px -40% 0px' });
      panels.forEach(panel => watch.observe(panel));
    }
  }
  const pace = document.querySelector('.pace-row');
  if (pace) {
    const clocks = [...pace.querySelectorAll('[data-count]')];
    const paint = (node, minutes) => {
      if (node.dataset.unit === 'hm') {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        node.textContent = hours + ' ч ' + mins + ' мин';
      } else node.textContent = minutes + ' мин';
    };
    clocks.forEach(node => paint(node, 0));
    let token = 0;
    let seen = false;
    const run = () => {
      const mine = ++token;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const started = performance.now();
      const duration = 900;
      const tick = now => {
        if (mine !== token) return;
        const t = reduce ? 1 : Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        clocks.forEach(node => paint(node, Math.round(Number(node.dataset.count) * eased)));
        if (t < 1) requestAnimationFrame(tick);
      };
      clocks.forEach(node => paint(node, 0));
      requestAnimationFrame(tick);
    };
    const arrive = () => { if (!seen) { seen = true; run(); } };
    const leave = () => { seen = false; token += 1; clocks.forEach(node => paint(node, 0)); };
    if (!('IntersectionObserver' in window)) run();
    else {
      const watch = new IntersectionObserver(entries => {
        entries.forEach(entry => entry.isIntersecting ? arrive() : leave());
      }, { threshold: 0.55 });
      watch.observe(pace);
    }
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', () => {
        const id = link.getAttribute('href').slice(1);
        if (id !== 'how' && id !== 'egor') return;
        setTimeout(() => {
          const box = pace.getBoundingClientRect();
          const visible = box.top < innerHeight * 0.72 && box.bottom > innerHeight * 0.28;
          if (!visible) return;
          seen = false;
          arrive();
        }, 700);
      });
    });
  }
  const rows = [...document.querySelectorAll('[data-time-row]')];
  if (!rows.length) return;
  const inputs = rows.flatMap(row => [...row.querySelectorAll('input')]);
  const defaults = inputs.map(input => input.value);
  const format = value => {
    const n = Math.abs(value); const hours = Math.floor(n / 60); const mins = n % 60;
    return (hours ? hours + ' ч' : '') + (hours && mins ? ' ' : '') + (mins || !hours ? mins + ' мин' : '');
  };
  function update() {
    let manualTotal = 0, agentTotal = 0, valid = true;
    rows.forEach(row => {
      const manual = row.querySelector('[data-time="manual"]');
      const agent = row.querySelector('[data-time="agent"]');
      const okay = [manual,agent].every(input => input.value.trim() !== '' && input.validity.valid && Number.isFinite(input.valueAsNumber));
      const output = row.querySelector('.row-saving');
      if (!okay) { valid = false; output.textContent = '—'; return; }
      manualTotal += manual.valueAsNumber; agentTotal += agent.valueAsNumber;
      const delta = manual.valueAsNumber-agent.valueAsNumber;
      output.textContent = (delta < 0 ? '−' : '')+format(delta);
      output.classList.toggle('negative',delta<0);
    });
    document.querySelector('#manual-total').textContent = valid ? format(manualTotal) : '—';
    document.querySelector('#agent-total').textContent = valid ? format(agentTotal) : '—';
    const difference = manualTotal-agentTotal;
    document.querySelector('#saving-label').textContent = !valid ? 'Укажи целое число от 0 до 1440 в каждом поле' : difference < 0 ? 'В этом примере с агентом требуется больше времени' : difference === 0 ? 'В этом примере время одинаковое' : 'В этом примере освобождается';
    document.querySelector('#time-saved').textContent = valid ? format(difference) : '—';
  }
  inputs.forEach(input => input.addEventListener('input',update));
  document.querySelector('.estimate-reset').addEventListener('click',()=>{inputs.forEach((input,i)=>{input.value=defaults[i]});update()});
  update();
})();
