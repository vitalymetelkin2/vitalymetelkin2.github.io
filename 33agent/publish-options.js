/*
 * Integration:
 * const cancel = window.DemoPublish.start({
 *   container: document.querySelector('.your-publish-container'),
 *   variant: 1, // 1: distribution, 2: chat reports, 3: feed cards
 *   thumbnail: canvas.toDataURL('image/png'),
 *   title: 'Тема выбранного ролика',
 *   reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
 *   onDone() { ... } // one callback after 3.1–3.4 seconds; final visual remains
 * });
 * cancel() stops all timers/animations, removes only this module's subtree,
 * and prevents onDone. cancel.cancel() is an equivalent convenience alias.
 * Starting again in the same container cancels the previous run.
 * Nothing is uploaded or published. All cards are a local demo.
 */
(() => {
  'use strict';
  const active = new WeakMap();
  const platforms = [
    { name: 'YouTube', initial: 'Y' },
    { name: 'Instagram', initial: 'I' },
    { name: 'TikTok', initial: 'T' }
  ];
  function start(options = {}) {
    const { container, thumbnail, onDone } = options;
    if (!(container instanceof Element)) throw new TypeError('DemoPublish.start requires a container element.');
    if (active.has(container)) active.get(container)();
    const variant = [1, 2, 3].includes(Number(options.variant)) ? Number(options.variant) : 1;
    const reduced = Boolean(options.reducedMotion);
    const title = typeof options.title === 'string' && options.title.trim() ? options.title.trim() : 'Твой ролик';
    const safeImage = typeof thumbnail === 'string' && /^data:image\/(?:png|jpeg|webp);base64,/i.test(thumbnail) ? thumbnail : null;
    let cancelled = false;
    let complete = false;
    const timers = new Set();
    const animations = new Set();
    const disposers = [];
    const root = node('div', 'pub-root');
    root.dataset.variant = String(variant);
    root.setAttribute('aria-label', 'Пример публикации ролика');
    container.replaceChildren(root);
    function node(tag, className, text) {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (text !== undefined) element.textContent = text;
      return element;
    }
    function picture(className = 'pub-image', alt = '') {
      if (!safeImage) return node('div', 'pub-placeholder ' + className, 'Ролик');
      const image = node('img', className);
      image.src = safeImage;
      image.alt = alt;
      image.decoding = 'async';
      return image;
    }
    function later(callback, delay) {
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!cancelled) callback();
      }, delay);
      timers.add(timer);
      return timer;
    }
    function animate(element, keyframes, settings) {
      if (cancelled || reduced || typeof element.animate !== 'function') return;
      const animation = element.animate(keyframes, settings);
      animations.add(animation);
      animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
      return animation;
    }
    function listen(element, event, callback) {
      element.addEventListener(event, callback);
      disposers.push(() => element.removeEventListener(event, callback));
    }
    function done() {
      if (cancelled || complete) return;
      complete = true;
      root.dataset.complete = 'true';
      if (typeof onDone === 'function') onDone();
    }
    function cancel() {
      if (cancelled) return;
      cancelled = true;
      timers.forEach(clearTimeout);
      timers.clear();
      animations.forEach(animation => animation.cancel());
      animations.clear();
      disposers.forEach(dispose => dispose());
      root.remove();
      if (active.get(container) === cancel) active.delete(container);
    }
    cancel.cancel = cancel;
    active.set(container, cancel);

    function distribution() {
      root.classList.add('pub-dispatch');
      const heading = node('p', 'pub-heading', 'Один ролик — три публикации');
      const source = node('div', 'pub-source');
      const sourceImage = picture('pub-image', 'Выбранный ролик');
      source.append(sourceImage, node('p', '', 'Твой ролик'));
      const destinations = node('div', 'pub-destinations');
      const cards = platforms.map(platform => {
        const card = node('div', 'pub-destination');
        const slot = node('div', 'pub-slot');
        slot.append(picture('pub-image', 'Пример публикации в ' + platform.name));
        const status = node('p', 'pub-destination-status', 'Ожидает');
        card.append(node('p', 'pub-app-name', platform.name), slot, status);
        destinations.append(card);
        return { card, slot, status };
      });
      const result = node('p', 'pub-dispatch-done', 'Размещаю после твоего одобрения');
      root.append(heading, source, destinations, result);
      cards.forEach(({ card, slot, status }, index) => {
        later(() => {
          status.textContent = 'Отправляю';
          if (!reduced) {
            const a = sourceImage.getBoundingClientRect();
            const b = slot.getBoundingClientRect();
            const host = root.getBoundingClientRect();
            const flyer = picture('pub-flight');
            const width = a.width || 112;
            const height = a.height || 63;
            flyer.style.width = width + 'px';
            flyer.style.height = height + 'px';
            flyer.style.left = (a.left - host.left) + 'px';
            flyer.style.top = (a.top - host.top) + 'px';
            root.append(flyer);
            const dx = b.left - a.left;
            const dy = b.top - a.top;
            const scale = (b.width || 76) / width;
            animate(flyer, [
              { transform: 'translate(0,0) scale(1)', opacity: 1 },
              { transform: `translate(${dx * .5}px,${dy * .35 - 18}px) scale(${(1 + scale) / 2})`, opacity: 1, offset: .45 },
              { transform: `translate(${dx}px,${dy}px) scale(${scale})`, opacity: 1 }
            ], { duration: 730, easing: 'cubic-bezier(.22,.75,.22,1)', fill: 'forwards' });
            later(() => flyer.remove(), 760);
          }
          later(() => {
            card.dataset.ready = 'true';
            status.textContent = 'В демоленте ✓';
            animate(card, [{ opacity: .55 }, { opacity: 1 }], { duration: 200 });
          }, 740);
        }, 200 + index * 620);
      });
      later(() => { result.textContent = 'Готово: ролик показан на трёх площадках.'; }, 2620);
      later(done, 3100);
    }

    function chatReports() {
      root.classList.add('pub-chat');
      const heading = node('p', 'pub-heading', 'ИИ-продюсер');
      const intro = node('div', 'pub-chat-intro');
      intro.append(node('span', 'pub-agent-avatar', 'ИИ'), node('p', '', 'Ролик утверждён. Показываю публикации.'));
      const log = node('div', 'pub-chat-log');
      log.setAttribute('role', 'log');
      log.setAttribute('aria-live', 'polite');
      const messages = platforms.map(platform => {
        const message = node('div', 'pub-chat-message');
        message.hidden = true;
        const top = node('div', 'pub-chat-message-top');
        top.append(node('span', 'pub-chat-platform', platform.name), node('span', 'pub-check', 'Готово ✓'));
        const body = node('div', 'pub-chat-body');
        body.append(picture('pub-image', 'Обложка ролика'), node('p', '', title));
        message.append(top, body);
        log.append(message);
        return message;
      });
      const summary = node('p', 'pub-chat-done', 'Три поста в демолентах. Готово!');
      summary.hidden = true;
      root.append(heading, intro, log, summary);
      messages.forEach((message, index) => later(() => {
        message.hidden = false;
        animate(message, [{ transform: 'translateX(-12px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 320, easing: 'ease-out' });
      }, 350 + index * 840));
      later(() => { summary.hidden = false; animate(summary, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); }, 2850);
      later(done, 3350);
    }

    function socialFeeds() {
      root.classList.add('pub-feeds');
      const heading = node('p', 'pub-heading', 'Так ролик появится в лентах');
      const viewport = node('div', 'pub-feed-window');
      const track = node('div', 'pub-feed-track');
      const cards = platforms.map(platform => {
        const card = node('article', 'pub-feed-card');
        const header = node('div', 'pub-feed-header');
        header.append(node('span', 'pub-feed-avatar', platform.initial), node('p', '', platform.name));
        const media = node('div', 'pub-feed-media');
        media.append(picture('pub-image', 'Пример видео в ' + platform.name), node('span', 'pub-feed-wait', 'Готовлю пост'));
        card.append(header, media, node('p', 'pub-feed-caption', title), node('p', 'pub-feed-status', 'Ждёт публикации'));
        track.append(card);
        return card;
      });
      viewport.append(track);
      const controls = node('div', 'pub-feed-controls');
      controls.setAttribute('aria-label', 'Посмотреть публикации');
      let selected = 0;
      let manualSelection = false;
      let trackAnimation = null;
      const buttons = platforms.map((platform, index) => {
        const button = node('button', '', String(index + 1));
        button.type = 'button';
        button.setAttribute('aria-label', 'Показать публикацию в ' + platform.name);
        button.setAttribute('aria-pressed', String(index === 0));
        listen(button, 'click', () => { manualSelection = true; select(index, true); });
        controls.append(button);
        return button;
      });
      const result = node('p', 'pub-feed-result', 'Посты появляются по очереди');
      root.append(heading, viewport, controls, result);
      function select(index, smooth) {
        selected = index;
        const compact = root.clientWidth <= 460;
        const shift = compact ? cards[index].offsetLeft - cards[0].offsetLeft : 0;
        if (trackAnimation) trackAnimation.cancel();
        if (smooth && !reduced) {
          trackAnimation = animate(track, [{ transform: track.style.transform || 'translateX(0)' }, { transform: `translateX(${-shift}px)` }], { duration: 360, easing: 'cubic-bezier(.22,.75,.22,1)' });
        }
        track.style.transform = `translateX(${-shift}px)`;
        buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      }
      let resizeObserver = null;
      if (typeof ResizeObserver === 'function') {
        resizeObserver = new ResizeObserver(() => { if (!cancelled) select(selected, false); });
        resizeObserver.observe(root);
        disposers.push(() => resizeObserver.disconnect());
      }
      cards.forEach((card, index) => later(() => {
        if (!manualSelection) select(index, true);
        card.dataset.ready = 'true';
        card.querySelector('.pub-feed-status').textContent = 'В демоленте ✓';
        const media = card.querySelector('.pub-feed-media');
        animate(media, [{ opacity: .25, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' });
      }, 400 + index * 900));
      later(() => { result.textContent = 'Три публикации готовы. Можно посмотреть каждую.'; }, 2920);
      later(done, 3400);
    }
    if (variant === 1) distribution();
    else if (variant === 2) chatReports();
    else socialFeeds();
    return cancel;
  }
  window.DemoPublish = Object.freeze({ start });
})();
