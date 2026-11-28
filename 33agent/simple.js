const videoDialog = document.querySelector('#video-modal');
const player = videoDialog.querySelector('video');
function openDialog(dialog) { dialog.showModal(); document.body.classList.add('locked'); }
document.querySelectorAll('[data-video]').forEach(button => button.addEventListener('click', () => {
  const egor = button.dataset.video === 'egor';
  player.src = egor ? 'https://33agent.ru/agents/next/assets/egor-grokbot-v6-7mb.mp4?v=39' : 'https://33agent.ru/agents/next/assets/agents-landscape.mp4';
  player.poster = egor ? 'assets/egor-grokbot-v6-poster.webp' : 'assets/agents-landscape-poster.jpg';
  document.querySelector('#video-caption').textContent = egor ? 'Егор Приказчиков о работе ИИ-продюсера.' : 'Демонстрация процесса: пример задачи, работы агента и согласования публикации.';
  openDialog(videoDialog);
  player.play().catch(() => {});
}));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('locked');
    if (dialog === videoDialog) { player.pause(); player.removeAttribute('src'); player.load(); }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
});
const plans = {
  zoom: ['Запуск с командой', '137 тыс. ₽', ['Созвон по Zoom: настраиваем агента вместе с тобой и сопровождаем первый запуск. В вариантах за 67 и 33 тыс. ₽ настройку делаешь сам по инструкции.', 'Клуб на 3 месяца входит вместе с настройкой: общение с командой и участниками, новости и обновления.']],
  club: ['Вместе с клубом', '67 тыс. ₽', ['Клуб на 3 месяца: общение с командой и участниками, новости и обновления.']],
  self: ['Самостоятельный старт', '33 тыс. ₽', []]
};
const common = ['ИИ-продюсер: идеи, сценарии, создание кадров, монтаж и публикация после твоего согласия.', 'Пять уроков: установка, оплата сервисов, запуск продюсера, работа с Cursor и Grok Bot, первый ролик и правки.', 'Пошаговая инструкция и помощь с первым запуском.'];
document.querySelectorAll('[data-plan]').forEach(button => button.addEventListener('click', () => {
  const [name, price, extra] = plans[button.dataset.plan];
  document.querySelector('#plan-name').textContent = name;
  document.querySelector('#plan-price').textContent = price;
  document.querySelector('#plan-contents').replaceChildren(...[...common, ...extra].map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
  openDialog(document.querySelector('#plan-modal'));
}));
