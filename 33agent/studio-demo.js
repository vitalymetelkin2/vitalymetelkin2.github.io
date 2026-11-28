(() => {
  'use strict';
  const root = document.querySelector('#producer-studio');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const $$ = selector => [...root.querySelectorAll(selector)];
  const screen = $('.studio-screen');
  const canvas = $('.studio-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const DURATION = 9;
  const BUILD_DURATION = 4.2;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const themes = {
    hook: { title: 'Почему твои ролики пролистывают сразу?', captions: ['«Всем привет, сегодня расскажу…»', 'Начни с вопроса, который волнует зрителя', 'И сразу переходи к сути'] },
    faceless: { title: 'Как снимать ролики, не показывая лицо?', captions: ['Лицо в кадре — не обязательное условие', 'Покажи процесс, предметы или экран', 'Добавь голос и короткие надписи'] },
    remix: { title: 'Одна идея — пять роликов. Как это сделать?', captions: ['Возьми одну тему', 'Ошибка, совет, миф, история и разбор', 'Пять подходов — пять разных роликов'] },
    edit: { title: 'Красивый монтаж есть. Почему ролик скучный?', captions: ['Переходы есть. А что ты хочешь сказать?', 'Оставь одну мысль и понятный пример', 'Монтаж помогает истории'] },
    ideas: { title: 'Что снимать, когда кажется, что всё уже сняли?', captions: ['Кажется, всё уже сняли?', 'Загляни в вопросы под своими постами', 'Ответ на один вопрос — тема для ролика'] }
  };
  Object.entries(themes).forEach(([key, item]) => {
    const button = document.createElement('button'); button.type = 'button'; button.dataset.studioIdea = key;
    const copy = document.createElement('span'); copy.className = 'studio-topic-copy';
    const title = document.createElement('span'); title.className = 'studio-topic-title'; title.textContent = item.title; copy.append(title);
    button.append(copy); button.setAttribute('aria-label', 'Создать ролик: '+item.title); $('.studio-ideas').append(button);
  });
  let cancelPublish = null;
  let theme = 'hook';
  let phase = 'choose';
  let current = 0;
  let playing = false;
  let animation = 0;
  let run = 0;
  let lastTimestamp = 0;
  let stageStart = 0;
  let lastScene = -1;
  let scrubWasPlaying = false;
  let scrubbing = false;
  let controlsTimer = 0;
  let keyboardRun = false;
  function say(text) { $('.studio-live').textContent = text; }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function draw(c, selectedTheme, time, w=960, h=540) {
    window.CreatorScenes.draw(c,selectedTheme,time,w,h);
  }
  function render(time) {
    draw(ctx,theme,time);const scene=Math.min(2,Math.floor(time/3));
    if(scene!==lastScene){lastScene=scene;$('.studio-caption').textContent=themes[theme].captions[scene];canvas.setAttribute('aria-label',themes[theme].captions[scene]);}
  }
  function timeString(value){return '0:'+String(Math.floor(value)).padStart(2,'0');}
  function updateControls(){
    $('.studio-time').textContent=timeString(current)+' / 0:09';$('.studio-scrubber').value=String(Math.round(current*1000));$('.studio-scrubber').setAttribute('aria-valuetext',Math.floor(current)+' секунд из 9');
    const label=playing?'Пауза':current>=DURATION?'Смотреть ещё раз':'Смотреть';
    $('.studio-play').setAttribute('aria-label',label);$('.studio-play').title=label;
    screen.dataset.playing=String(playing);screen.dataset.ended=String(current>=DURATION);
    $('.studio-back').disabled=current<=0;$('.studio-forward').disabled=current>=DURATION;
  }
  function hideControls(){clearTimeout(controlsTimer);controlsTimer=0;screen.dataset.controls='hidden';}
  function revealControls(){
    if(phase!=='review')return;
    clearTimeout(controlsTimer);screen.dataset.controls='visible';
    if(playing&&!scrubbing)controlsTimer=setTimeout(()=>{if(phase==='review'&&playing&&!scrubbing)screen.dataset.controls='hidden';},2400);
  }
  function stopLoop(){run+=1;cancelAnimationFrame(animation);animation=0;lastTimestamp=0;playing=false;}
  function setPhase(next){
    phase=next;root.dataset.phase=next;hideControls();screen.tabIndex=next==='review'?0:-1;
    $$('[data-studio-panel]').forEach(panel=>panel.hidden=panel.dataset.studioPanel!==next);
    $('.studio-reset').hidden=next==='choose';$('.studio-render-badge').hidden=next!=='build';
    $('.studio-screen').hidden=!['build','review'].includes(next);
    $('.studio-publication').hidden=!['publish','done'].includes(next);
    $('.studio-chosen').hidden=next==='choose';
    $('#studio-title').textContent=next==='choose'?'Выбери тему для своего ролика':next==='build'?'Агент создаёт ролик':next==='review'?'Твой ролик готов':next==='publish'?'Публикую ролик':'Готово!';
    $('.studio-screen-label').textContent=next==='build'?'Собираю твой ролик':'Посмотри перед публикацией';
  }
  function refreshThumbnails(){for(const [i,thumb] of $$('.studio-clips canvas').entries())draw(thumb.getContext('2d'),theme,i*3+1.6,180,100);}
  function choose(key,fromKeyboard=false){
    if(!themes[key]||phase!=='choose')return;
    keyboardRun=fromKeyboard;theme=key;$('.studio-chosen').textContent='Сделай ролик: «'+themes[key].title+'»';
    create();$('.studio-chosen').focus({preventScroll:true});
  }
  function startLoop(mode){
    const ticket=++run;lastTimestamp=0;stageStart=0;
    const tick=now=>{
      if(ticket!==run)return;
      if(!stageStart)stageStart=now;
      const delta=lastTimestamp?Math.min((now-lastTimestamp)/1000,.1):0;lastTimestamp=now;
      if(mode==='review'){
        if(!playing||phase!=='review')return;
        current=Math.min(DURATION,current+delta);render(current);updateControls();
        if(current>=DURATION){playing=false;updateControls();return;}
      }else if(mode==='build'){
        const elapsed=(now-stageStart)/1000;const p=clamp(elapsed/BUILD_DURATION,0,1);render(p*DURATION*.99);
        const stage=p<.22?'Пишу сценарий':p<.65?'Собираю кадры':p<.86?'Добавляю звук и надписи':'Проверяю готовый ролик';$('.studio-build-label').textContent=stage;$('.studio-build-percent').textContent=Math.round(p*100)+'%';$('.studio-build-progress').setAttribute('aria-valuenow',String(Math.round(p*100)));$('.studio-build-progress>span').style.width=(p*100)+'%';
        $$('.studio-clips>span').forEach((clip,i)=>clip.dataset.ready=String(p>.16+i*.16));$('.studio-audio').dataset.ready=String(p>.62);$('.studio-title-clips').dataset.ready=String(p>.75);$('.studio-playhead').style.left=(p*100)+'%';
        if(p>=1){stopLoop();setPhase('review');current=0;lastScene=-1;render(0);playing=!reduced.matches;updateControls();say('Ролик готов. Посмотри видео, перемотай или поставь на паузу. Публикация — только после твоего подтверждения.');if(keyboardRun)screen.focus({preventScroll:true});if(!playing)revealControls();if(playing)startLoop('review');return;}
      }
      animation=requestAnimationFrame(tick);
    };
    animation=requestAnimationFrame(tick);
  }
  function create(){stopLoop();current=0;lastScene=-1;refreshThumbnails();setPhase('build');$('.studio-build-progress').setAttribute('aria-valuenow','0');$('.studio-build-progress>span').style.width='0';$('.studio-build-percent').textContent='0%';$('.studio-build-label').textContent='Пишу сценарий';$$('.studio-clips>span').forEach(clip=>clip.dataset.ready='false');$('.studio-audio').dataset.ready='false';$('.studio-title-clips').dataset.ready='false';$('.studio-playhead').style.left='0%';say('ИИ-продюсер собирает сценарий, кадры, звук и надписи.');startLoop('build');}
  function toggle(){if(phase!=='review')return;if(playing){stopLoop();updateControls();revealControls();return;}if(current>=DURATION){current=0;render(0);}playing=true;updateControls();revealControls();startLoop('review');}
  function seek(value){if(phase!=='review')return;current=clamp(value,0,DURATION);render(current);if(current>=DURATION)stopLoop();updateControls();}
  function reset(focus=true){
    stopLoop();if(cancelPublish){cancelPublish();cancelPublish=null;}
    $('.studio-publication').replaceChildren();current=0;lastScene=-1;scrubbing=false;scrubWasPlaying=false;
    setPhase('choose');say(focus?'Выбери тему для нового ролика.':'');
    if(focus)$('[data-studio-idea]').focus({preventScroll:true});
  }
  $$('[data-studio-idea]').forEach(button=>button.addEventListener('click',event=>choose(button.dataset.studioIdea,event.detail===0)));
  $('.studio-play').addEventListener('click',toggle);$('.studio-back').addEventListener('click',()=>{seek(current-3);revealControls();});$('.studio-forward').addEventListener('click',()=>{seek(current+3);revealControls();});
  $('.studio-scrubber').addEventListener('input',event=>{seek(Number(event.target.value)/1000);revealControls();});
  $('.studio-scrubber').addEventListener('pointerdown',()=>{if(phase!=='review')return;scrubWasPlaying=playing;scrubbing=true;stopLoop();updateControls();revealControls();});
  function endScrub(){if(!scrubbing)return;scrubbing=false;if(scrubWasPlaying&&phase==='review'&&current<DURATION){playing=true;updateControls();startLoop('review');}scrubWasPlaying=false;revealControls();}
  window.addEventListener('pointerup',endScrub);window.addEventListener('pointercancel',endScrub);
  screen.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')screen.dataset.touch='true';});
  screen.addEventListener('pointermove',event=>{if(event.pointerType==='mouse')screen.dataset.touch='false';});
  screen.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'&&!scrubbing)hideControls();});
  screen.addEventListener('click',event=>{
    if(phase!=='review'||event.target.closest('button,input'))return;
    if(screen.dataset.touch==='true'){if(screen.dataset.controls==='visible'&&playing)hideControls();else revealControls();}
    else toggle();
  });
  screen.addEventListener('keydown',event=>{
    if(phase!=='review'||event.target.matches('input'))return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();seek(current+(event.key==='ArrowLeft'?-3:3));revealControls();}
    else if(event.target===screen&&(event.key===' '||event.key==='Enter')){event.preventDefault();toggle();}
  });
  $('.studio-approve').addEventListener('click',()=>{
    if(phase!=='review')return;stopLoop();render(7.3);setPhase('publish');
    say('Ролик утверждён. Показываю публикацию в демоленте.');$('.studio-chosen').focus({preventScroll:true});
    const ticket=run;
    cancelPublish=window.DemoPublish.start({container:$('.studio-publication'),variant:1,thumbnail:canvas.toDataURL('image/png'),title:themes[theme].title,reducedMotion:reduced.matches,onDone:()=>{
      if(ticket!==run||phase!=='publish')return;
      setPhase('done');say('Готово: ролик появился в трёх демолентах.');$('.studio-again').focus({preventScroll:true});
    }});
  });
  $('.studio-reset').addEventListener('click',reset);$('.studio-again').addEventListener('click',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='review'){stopLoop();updateControls();}});
  window.addEventListener('pagehide',()=>{hideControls();stopLoop();if(cancelPublish)cancelPublish();});reduced.addEventListener('change',()=>{if(reduced.matches&&phase==='review'){stopLoop();updateControls();}});
  reset(false);
})();
