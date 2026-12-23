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
  initRail();
  initPeek();

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-scroll-top]')) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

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

/** 레일이 사진 위에 있으면 흰 글씨, 종이 위로 올라오면 종이 바탕 */
function initRail() {
  const rail = document.querySelector('.topbar');
  if (!rail) return;
  const photos = document.querySelectorAll('.full, .stage, .moon, .story');
  if (!photos.length) {
    document.body.classList.add('onpaper');
    return;
  }

  const probe = () => {
    const y = rail.getBoundingClientRect().bottom - 8;
    let onPhoto = false;
    let onMoon = false;
    for (const el of photos) {
      const r = el.getBoundingClientRect();
      if (r.top <= y && r.bottom >= y) {
        onPhoto = true;
        onMoon = el.matches('.moon') || (el.matches('.story') && r.top < -40);
        break;
      }
    }
    document.body.classList.toggle('onpaper', !onPhoto);
    document.body.classList.toggle('onmoon', onMoon);
  };

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; probe(); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  probe();
}

/** 목록의 줄에 손을 얹으면 그 줄의 사진이 뜬다 */
function initPeek() {
  for (const index of document.querySelectorAll('.index')) {
    const shots = index.querySelectorAll('.index-peek img');
    const rows = index.querySelectorAll('.index-rows a');
    if (!shots.length || !rows.length) continue;

    const show = (i) => {
      shots.forEach((img, n) => img.classList.toggle('on', n === i));
    };
    rows.forEach((row) => {
      const i = Number(row.dataset.peek);
      row.addEventListener('pointerenter', () => show(i));
      row.addEventListener('focus', () => show(i));
    });
  }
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
