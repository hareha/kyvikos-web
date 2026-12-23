/** 모든 페이지가 공유하는 껍데기. 3D 투어는 main.js 가 따로 맡는다. */

/** 소개서 35p 고객사 로고 */
const CLIENTS = [
  'HS효성', '성동구', '현대자동차', '숨프로젝트', 'APEC CEO Summit Korea 2025',
  '홍콩의류제조협회', '파라다이스', '국가보훈부', 'firay water', 'YG엔터테인먼트',
  'UNIX', '노블레스', '효성', '일지재단', '동국산업',
  '광복회', 'TV조선', '세방여행', 'LTC',
];

export function initChrome() {
  document.body.classList.add('js', 'anim');
  renderClients();

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-scroll-top]')) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // 첫 화면을 벗어나면 머리띠를 접는다
  const onScroll = () => document.body.classList.toggle('scrolled', window.scrollY > 80);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const riseObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        riseObserver.unobserve(entry.target);
      }
    },
    { threshold: 0.12 },
  );
  document.querySelectorAll('.rise').forEach((el) => riseObserver.observe(el));
}

function renderClients() {
  const host = document.getElementById('clients');
  if (!host) return;
  const root = document.body.dataset.root ?? './';
  // 흰 바탕을 떼어 낸 흰색 판본을 종이 위에서 먹색으로 뒤집어 쓴다
  host.innerHTML = CLIENTS.map(
    (name, i) => `<div><img src="${root}images/site/clients-mono/c${i + 1}.png" alt="${name}" loading="lazy" /></div>`,
  ).join('');
}
