(() => {
  const root = document.querySelector('#producer-demo');
  if (!root) return;
  const query = selector => root.querySelector(selector);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ideas = {
    coffee: { title: 'Почему кофе горчит', frames: ['Кофе горчит?', 'Попробуй более крупный помол', 'Меняй один параметр за раз'], alternate: 'Горький кофе можно исправить', color: '#f0d6c5', art: '<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><ellipse cx="159" cy="181" rx="90" ry="12" fill="#c49375" opacity=".3"/><g class="demo-main-shape"><path d="M110 86h94v67c0 24-94 24-94 0z" fill="#fff8ee"/><path d="M204 99h15c32 0 26 40-15 38" fill="none" stroke="#fff8ee" stroke-width="16"/><ellipse cx="157" cy="86" rx="47" ry="12" fill="#7c4a32"/><ellipse cx="157" cy="84" rx="35" ry="6" fill="#b77b50"/><path d="M136 65c-15-15 14-18 0-32M165 63c-14-13 13-20 0-32M191 63c-11-12 12-16 0-30" fill="none" stroke="#fff8ee" stroke-width="5" stroke-linecap="round"/></g><ellipse cx="72" cy="169" rx="9" ry="14" fill="#805139" transform="rotate(-25 72 169)"/><path d="M73 159l-2 20" stroke="#d2a183" stroke-width="2"/></svg>' },
    travel: { title: 'Что взять в поездку', frames: ['Собираешься в поездку?', 'Документы, зарядка, удобная обувь', 'Сохрани список перед выездом'], alternate: 'Собери важное в один рюкзак', color: '#e2d6c4', art: '<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><circle cx="248" cy="51" r="23" fill="#bd7b54"/><path d="M0 174l68-63 50 40 60-69 142 94v44H0z" fill="#afa18d" opacity=".45"/><g class="demo-main-shape"><rect x="107" y="66" width="100" height="117" rx="17" fill="#fff8ed"/><path d="M137 67V53c0-18 39-18 39 0v14" fill="none" stroke="#7e6250" stroke-width="8"/><rect x="121" y="104" width="72" height="49" rx="8" fill="#cb9473"/><path d="M130 81v90M184 81v90" stroke="#c5b7a5" stroke-width="3"/><circle cx="129" cy="187" r="7" fill="#655345"/><circle cx="187" cy="187" r="7" fill="#655345"/></g></svg>' },
    morning: { title: 'Утро без спешки', frames: ['Утром всё впопыхах?', 'Подготовь одежду и сумку с вечера', 'Оставь утро для себя'], alternate: 'Спокойное утро начинается вечером', color: '#eadbc8', art: '<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><rect x="69" y="30" width="182" height="144" rx="7" fill="#fff8ee"/><rect x="80" y="41" width="160" height="122" rx="2" fill="#e8bc90"/><circle cx="160" cy="114" r="39" fill="#b86742"/><path d="M80 137c34-22 80-18 160 3v23H80z" fill="#ceb296"/><path d="M160 41v122M80 102h160" stroke="#fff8ee" stroke-width="8"/><g class="demo-main-shape"><path d="M94 168h132v16H94z" fill="#8e6c51"/><path d="M110 184h12v25h-12M199 184h12v25h-12" fill="#8e6c51"/><rect x="128" y="146" width="37" height="22" rx="4" fill="#fff8ee"/><path d="M165 149c21-2 18 14 0 13" fill="none" stroke="#fff8ee" stroke-width="5"/><rect x="180" y="156" width="27" height="12" rx="2" fill="#bd7b54"/></g></svg>' }
  };
  let selected = null;
  let phase = 'choose';
  let frame = 0;
  let revised = false;
  let playing = false;
  let generation = 0;
  const timers = new Set();
  let playback = null;
  function announce(text) { query('.demo-live').textContent = text; }
  function later(fn, delay) {
    const token = generation;
    const timer = window.setTimeout(() => { timers.delete(timer); if (token === generation) fn(); }, delay);
    timers.add(timer);
  }
  function stopPlayback() {
    window.clearInterval(playback); playback = null; playing = false;
    query('.demo-video').dataset.playing = 'false';
    query('.demo-play').textContent = frame === 2 ? 'Смотреть ещё раз' : 'Смотреть';
  }
  function clearWork() { generation += 1; timers.forEach(window.clearTimeout); timers.clear(); stopPlayback(); }
  function setPhase(next) {
    phase = next; root.dataset.demoPhase = next;
    root.querySelectorAll('[data-demo-stage]').forEach(stage => { stage.hidden = stage.dataset.demoStage !== next; });
    const step = next === 'choose' ? 0 : next === 'published' ? 2 : 1;
    root.querySelectorAll('.demo-steps li').forEach((li, index) => { if (index === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    query('.demo-reset').disabled = next === 'choose';
  }
  function renderFrame(next) {
    if (!selected) return;
    frame = next;
    const idea = ideas[selected];
    query('.demo-art').innerHTML = idea.art;
    query('.demo-caption').textContent = next === 0 && revised ? idea.alternate : idea.frames[next];
    query('.demo-frame-number').textContent = `${next + 1} / 3`;
    query('.demo-video').style.setProperty('--demo-warm', idea.color);
    query('.demo-video').dataset.theme = selected;
    root.querySelectorAll('[data-demo-frame]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.demoFrame) === next)));
  }
  function play() {
    if (playing) { stopPlayback(); return; }
    if (phase !== 'review') return;
    if (frame === 2) renderFrame(0);
    playing = true; query('.demo-play').textContent = 'Пауза'; query('.demo-video').dataset.playing = 'true';
    playback = window.setInterval(() => { if (frame >= 2) { stopPlayback(); return; } renderFrame(frame + 1); }, 1700);
  }
  function choose(key) {
    if (!ideas[key]) return;
    clearWork(); selected = key; revised = false; frame = 0;
    query('.demo-revise').textContent = 'Изменить начало';
    query('.demo-ready-message').textContent = 'Ролик готов. Посмотри и реши, можно ли публиковать.';
    setPhase('build');
    query('.demo-build-message').textContent = 'Пишу сценарий для идеи «' + ideas[key].title + '»…';
    query('.demo-progress').setAttribute('aria-valuenow', '25'); query('.demo-progress span').style.width = '25%';
    announce('Идея выбрана. ИИ-продюсер готовит пример ролика.');
    later(() => { query('.demo-build-message').textContent = 'Собираю кадры и добавляю надписи…'; query('.demo-progress').setAttribute('aria-valuenow', '70'); query('.demo-progress span').style.width = '70%'; }, 650);
    later(() => { query('.demo-progress').setAttribute('aria-valuenow', '100'); query('.demo-progress span').style.width = '100%'; setPhase('review'); renderFrame(0); announce('Пример ролика готов. Можно посмотреть, изменить начало или утвердить публикацию.'); if (!reducedMotion.matches) play(); query('.demo-play').focus({preventScroll:true}); }, 1400);
  }
  function reset() { clearWork(); selected = null; revised = false; frame = 0; setPhase('choose'); announce('Выбери новую идею для ролика.'); query('[data-demo-idea]').focus({preventScroll:true}); }
  root.querySelectorAll('[data-demo-idea]').forEach(button => button.addEventListener('click', () => choose(button.dataset.demoIdea)));
  root.querySelectorAll('[data-demo-frame]').forEach(button => button.addEventListener('click', () => { stopPlayback(); renderFrame(Number(button.dataset.demoFrame)); announce(query('.demo-caption').textContent); }));
  query('.demo-play').addEventListener('click', play);
  query('.demo-revise').addEventListener('click', () => { stopPlayback(); revised = !revised; renderFrame(0); query('.demo-revise').textContent = revised ? 'Вернуть первое начало' : 'Изменить начало'; query('.demo-ready-message').textContent = revised ? 'Заменил начало. Остальной ролик оставил без изменений.' : 'Вернул первое начало. Ролик снова готов к просмотру.'; announce(query('.demo-ready-message').textContent); });
  query('.demo-approve').addEventListener('click', () => {
    if (phase !== 'review' || !selected) return;
    clearWork(); setPhase('published'); const idea = ideas[selected];
    query('.demo-post-image').innerHTML = idea.art; query('.demo-post-image').style.setProperty('--demo-warm', idea.color);
    query('.demo-post-caption').textContent = revised ? idea.alternate : idea.title;
    announce('Ролик утверждён. Публикация показана в демоленте. В реальных аккаунтах ничего не опубликовано.');
    query('.demo-again').focus({preventScroll:true});
  });
  query('.demo-reset').addEventListener('click', reset); query('.demo-again').addEventListener('click', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopPlayback(); });
  window.addEventListener('pagehide', clearWork);
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) stopPlayback(); });
  setPhase('choose');
})();
