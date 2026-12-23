/**
 * 페이지 생성기.
 *
 * 짜임은 네 가지뿐이다.
 *   full    사진이 화면을 가득 채우고, 글은 사진 위에 한 줄
 *   index   줄줄이 늘어선 목록 자체가 화면. 줄에 손을 얹으면 그 사진이 뜬다
 *   run     사실을 가로로 늘어놓은 띠. 세로로 쌓은 표가 아니다
 *   sheet   종이 한 장. 한 줄짜리 제목 아래 덩어리 하나
 *
 * 제목 밑에 설명문단을 또 쌓는 짜임은 쓰지 않는다.
 * 프로젝트 네 건의 글은 src/venues/<id>/data.js 가 원본이다.
 *
 *   node scripts/build-pages.mjs
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');

/* ── 자료 ───────────────────────── */

const VENUES = [
  {
    id: 'apec',
    name: 'APEC CEO Summit 특별만찬',
    client: '대한상공회의소',
    place: '경주 황룡원',
    hero: ['apec/real-drone', '행사 당일 상공에서 내려다본 황룡원 만찬장'],
    peek: 'apec/real-drone',
    sim: ['apec/sim-front', '만찬장 무대와 객석을 3D로 옮긴 preVue 시뮬레이션'],
    real: ['apec/real-show', '밤의 황룡원과 무대'],
    big: ['apec/real-table', '무대 화면과 만찬 객석'],
    small: [
      ['apec/real-terrace', '귀빈동 테라스에서 내려다본 만찬장'],
      ['apec/real-foh', '중계와 음향을 맡은 FOH'],
    ],
  },
  {
    id: 'hyundai',
    name: '현대자동차 1억대 생산기념 전시',
    client: '현대자동차',
    place: '현대 모터스튜디오 도산',
    hero: ['hyundai/real-conveyor', '천장에 매달린 컨베이어 미니카'],
    peek: 'hyundai/sim-atrium',
    sim: ['hyundai/sim-atrium', '전시장 아트리움을 3D로 옮긴 preVue 시뮬레이션'],
    real: ['hyundai/real-facade', '현대 모터스튜디오 도산 외관'],
    big: ['hyundai/real-pony', '1억 대째 생산을 알리는 아치와 포니'],
    small: [
      ['hyundai/real-elantra', '엘란트라와 전시 벽면'],
      ['hyundai/real-archive', '브랜드 아카이브 진열대'],
    ],
  },
  {
    id: 'basquiat',
    name: '장미셸 바스키아 SEOUL 전시',
    client: '숨프로젝트',
    place: '동대문디자인플라자',
    hero: ['basquiat/real-gallery', '작품이 걸린 전시실'],
    peek: 'basquiat/real-gallery',
    sim: ['basquiat/sim-entrance', '전시 입구를 3D로 옮긴 preVue 시뮬레이션'],
    real: ['basquiat/real-intro', '전시 도입부'],
    big: ['basquiat/real-corridor', '영상이 흐르는 전시 복도'],
    small: [
      ['basquiat/real-media', '미디어아트 상영 구역'],
      ['basquiat/real-poster', '전시 포스터'],
    ],
  },
  {
    id: 'localpower',
    name: 'LOCAL POWER 2025 홍콩 패션 in 서울',
    client: '홍콩 특별행정구 정부',
    place: '성수동 세원정밀 창고',
    hero: ['localpower/real-runway', '붉은 조명을 켠 런웨이와 객석'],
    peek: 'localpower/real-runway',
    sim: ['localpower/sim-runway', '런웨이를 3D로 옮긴 preVue 시뮬레이션'],
    real: ['localpower/real-entrance', '전시장 입구'],
    big: ['localpower/real-curtain', '커튼으로 두른 의상 전시 무대'],
    small: [
      ['localpower/real-exhibit', '마네킹에 입힌 의상 전시'],
      ['localpower/real-photowall', '홍콩 간판으로 꾸민 포토월'],
    ],
  },
];

const PILLARS = [
  ['전시, 이벤트, 행사', '기획부터 운영까지, 고객사 맞춤형 통합 솔루션'],
  ['IT 개발', '지속적 R&amp;D로 완성하는 IT 비즈니스 파트너'],
  ['콘텐츠 제작', '모션, 3D 기술 기반의 멀티 플랫폼 콘텐츠 제작'],
];

/* 사업 부문을 사진으로 보여 주는 칸. 서비스 페이지의 해당 자리로 이어진다 */
const FIELDS = [
  ['event', '전시, 이벤트, 행사', '기획, 연출, 시공부터 현장 운영까지', 'apec/real-drone', '상공에서 내려다본 APEC CEO Summit 특별만찬'],
  ['prevue', 'preVue', '행사장을 3D로 미리 짓는 사전 시뮬레이션', 'hyundai/sim-atrium', '현대자동차 전시장 아트리움을 3D로 옮긴 시뮬레이션'],
  ['it', 'IT 개발', '앱, 웹사이트, 쇼핑몰, AR', 'plusultra/moon-wide', '달 탐사 앱 PlusUltra의 달'],
  ['media', '콘텐츠 제작', '콘서트 배경영상, 홍보 영상, 숏폼', 'services/treasure', 'YG TREASURE 콘서트 무대와 배경영상'],
];

/* 서비스 페이지 자료. 행사명과 내용은 소개서와 data.js 에 있는 것만 쓴다 */
const EVENTS = [
  ['국제행사', 'APEC CEO Summit 특별만찬', 'apec/real-drone', '상공에서 내려다본 황룡원 만찬장', 'apec'],
  ['기업 전시', '현대자동차 1억대 생산기념 전시', 'hyundai/real-pony', '1억 대째 생산을 알리는 아치와 포니', 'hyundai'],
  ['미술 전시', '장미셸 바스키아 SEOUL 전시', 'basquiat/real-gallery', '작품이 걸린 바스키아 전시실', 'basquiat'],
  ['패션쇼', 'LOCAL POWER 2025 홍콩 패션 in 서울', 'localpower/real-curtain', '커튼으로 두른 의상 전시 무대', 'localpower'],
  ['기념식', '광복 80주년 임시정부수립 보훈단체 합동기념식', 'services/gov-ceremony', '의장대와 단상이 보이는 합동기념식 현장'],
  ['브랜드 행사', '비노파라다이스 하정우 와인 출시 행사', 'services/wine-launch', '와인 출시 행사에서 이야기를 듣는 관객'],
  ['축제 부스', 'HS효성 연세대학교 아카라카', 'services/hyosung-booth', '연세대학교에 세운 HS효성 축제 부스'],
  ['XR 행사', '성동구청 XR EVENT', 'services/xr-event', '초록 배경 앞 출연진과 합성 화면이 뜬 모니터'],
];

const STEPS = [
  ['공간을 3D로 옮깁니다', '행사장을 실측해 건물과 무대, 테이블까지 3D로 배치합니다.', 'apec/sim-aerial', '황룡원 만찬장 전체를 옮긴 3D 시뮬레이션'],
  ['앉은 자리에서 확인합니다', '테이블에 앉았을 때 무대와 LED 화면이 어떻게 보이는지 봅니다.', 'apec/sim-table', '객석 테이블 높이에서 본 3D 무대'],
  ['현장에서 그대로 운영합니다', '확정한 배치대로 설치하고 조명, 음향, 영상을 직접 운영합니다.', 'apec/real-foh', '무대를 보며 장비를 다루는 콘솔 부스'],
];

/* 전체 페이지 캡처. 손을 올리면 아래까지 훑는다 */
const WEBS = [
  ['동국산업', '홈페이지 리뉴얼', 'web-dongkuk-full', 1400, 2150],
  ['세방여행', '해외여행 상품몰', 'web-sebang-full', 777, 1416],
  ['효성', '임직원몰', 'web-hyosung-full', 1400, 1461],
  ['KPOP LIVE', '댄스 강의 플랫폼', 'web-kpoplive-full', 1400, 2380],
  ['유니콘한국어', '한국어 학습 웹과 앱', 'web-unicorn-full', 1400, 1719],
  ['움직이는 표지', 'AR로 재생되는 잡지 표지', 'ar-cover-tall', 848, 1010],
];

/* PlusUltra. 수치와 기능은 사업 완료 보고서와 스토어 등록 정보에 있는 것만 쓴다 */
const ERAS = [
  ['#ffe664', '코페르니쿠스기', '11억 년 전부터 지금까지'],
  ['#f0aa3c', '에라토스테네스기', '32억~11억 년 전'],
  ['#6496dc', '임브리움기', '39억~32억 년 전'],
  ['#a064b4', '넥타리스기', '39.2억~39억 년 전'],
  ['#82418c', '프리넥타리스기', '45억~39.2억 년 전'],
];
const ROCKS = [
  ['#2846aa', '바다를 채운 현무암'],
  ['#e6503c', '젊은 충돌구'],
  ['#b9a06e', '평원 퇴적물'],
  ['#d250a0', '오리엔탈레 분지'],
];
const legend = (rows) => `<ul class="legend">${rows.map(([c, t, d]) => `<li><i style="--c:${c}"></i>${t}${d ? `<span>${d}</span>` : ''}</li>`).join('')}</ul>`;
const MOON_LAYERS = [
  ['surface', '달 표면', '<p>앱에 쓴 것과 같은 NASA 공개 자료로 웹에 옮긴 달입니다. 끌어서 돌려 보세요.</p>'],
  ['sites', '착륙지점', '<p>1959년 루나 2호부터 2025년까지 탐사선이 닿은 55곳입니다. 점을 가리키면 이름과 날짜가 표시됩니다.</p>'],
  ['age', '지질시대', legend(ERAS)],
  ['units', '암석층', `<p>미국 지질조사국 지질도를 바탕으로 암석을 18가지로 나눴습니다.</p>${legend(ROCKS)}`],
  ['grid', '구역 격자', '<p>달 전체를 한 변 약 38m 구역 258억 개로 나눕니다. 화면의 선은 그 가운데 큰 눈금입니다.</p>'],
];
const APP_STORE = 'https://apps.apple.com/kr/app/cosmic-hub/id6770396244';

const FILMS = [
  ['YG WINNER', '예뻤더라 콘서트 배경영상', 'winner'],
  ['YG TREASURE', 'VOLKNO 콘서트 배경영상', 'treasure'],
  ['YG IKON', '이별길 콘서트 배경영상', 'ikon'],
  ['TV조선', '대학가요제 VJ', 'song-festival'],
  ['동국산업', '3D 홍보 영상', 'dongkuk-film'],
  ['UNIX', '헤어드라이어 프로모션 영상', 'unix'],
];

const LEDGER = [
  ['정부, 공공기관', ['광복회, 국가보훈부 주요 기념행사 다수', '광복 80주년 대한민국 임시정부수립 보훈단체 합동기념식']],
  ['행사, 이벤트, 전시', ['비노파라다이스 하정우 와인 출시 행사', 'HS효성 연세대학교 아카라카 축제 부스 운영', '성동구청 XR EVENT']],
  ['IT 개발', [
    '동국산업 홈페이지 리뉴얼', '노블레스 몰 리뉴얼',
    '한국어 교육 플랫폼 유니콘한국어 앱', 'KPOP LIVE 댄스 아카데미', '주식회사 효성 임직원몰',
    '세방여행 아웃바운드 몰', 'AR 기술을 활용한 움직이는 표지',
  ]],
  ['미디어, 콘텐츠', [
    'YG TREASURE, WINNER, IKON 콘서트 BG', 'TV조선 대학가요제 VJ', 'UNIX 헤어드라이어 프로모션 영상',
    '동국산업 3D 홍보 영상', '피레이워터 홍보 영상', '비노파라다이스 숏폼 콘텐츠',
  ]],
];

const NAV = [
  ['works/', '프로젝트'],
  ['services/', '서비스'],
  ['about/', '회사소개'],
  ['contact/', '문의'],
];

/* ── 조각 ───────────────────────── */

const page = ({ root, current, title, desc, bodyAttrs = '', entry = 'page', main }) => `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${desc}" />
    <link rel="icon" href="${root}images/site/logo/symbol-32.png" sizes="32x32" />
    <link rel="icon" href="${root}images/site/logo/symbol-512.png" sizes="512x512" />
    <link rel="apple-touch-icon" href="${root}images/site/logo/symbol-180.png" />
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
    />
  </head>
  <body data-root="${root}"${bodyAttrs}>
    <header class="topbar">
      <a class="logo" href="${root}">
        <img src="${root}images/site/logo/wordmark-light.png" alt="KYVIKOS" width="2201" height="241" />
      </a>
      <nav>
${NAV.map(([href, label]) => `        <a href="${root}${href}"${href === current ? ' class="current" aria-current="page"' : ''}>${label}</a>`).join('\n')}
      </nav>
    </header>
    <main id="content">
${main}
      <footer class="site-footer">
        <div class="shell">
          <p class="sign"><img src="${root}images/site/logo/wordmark-dark.png" alt="KYVIKOS" width="2201" height="241" /></p>
          <p class="sign-en">주식회사 큐비크스 · Tech-driven Design, Proven Experience, Creating Value.</p>
          <dl class="run run--foot">
            <div><dt>주소</dt><dd>서울시 종로구 자하문로7길 43, 4층</dd></div>
            <div><dt>이메일</dt><dd><a href="mailto:info@kyvikos.com">info@kyvikos.com</a></dd></div>
            <div><dt>웹사이트</dt><dd>www.kyvikos.com</dd></div>
            <div><dt>설립</dt><dd>2023년</dd></div>
          </dl>
          <p class="colophon">
            <span>© 2026 주식회사 큐비크스</span>
            <button type="button" data-scroll-top>맨 위로</button>
          </p>
        </div>
      </footer>
    </main>
    <script type="module" src="/src/${entry}.js"></script>
  </body>
</html>
`;

/** 사진이 화면을 가득 채우고, 글은 사진 위에 한 줄 */
const full = ({ root, img, alt, over, tag, mod = '', tall = true, first = false }) => `      <section class="full${tall ? ' full--tall' : ''}${mod ? ' ' + mod : ''}">
        <img src="${root}images/${img}.jpg" alt="${alt}" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} width="1800" height="1200" />
${over ? `        <div class="full-over shell">${over}</div>` : ''}
${tag ? `        <p class="full-tag">${tag}</p>` : ''}
      </section>`;

/** 3D 투어. 무대 안쪽은 main.js 가 그대로 맡는다 */
const stage = (root, title, line, shot) => `      <section id="experience">
        <p class="stage-line shell">${line}</p>
        <div class="stage">
          <canvas id="scene" aria-label="${title} 3D 투어"></canvas>
          <div id="hotspots"></div>

          <div id="loader">
            <div class="loader-inner">
              <span class="loader-brand"><img src="${root}images/site/logo/wordmark-light.png" alt="KYVIKOS" width="2201" height="241" /></span>
              <span class="loader-sub">preVue · Digital Twin</span>
              <div class="loader-bar"><i></i></div>
            </div>
          </div>

          <section class="project panel" id="project">
            <button class="project-toggle" type="button" aria-expanded="true" aria-label="프로젝트 정보 접기/펼치기">
              <span class="eyebrow" id="project-eyebrow"></span>
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" /></svg>
            </button>
            <h2 id="project-title"></h2>
            <div class="project-detail">
              <dl id="project-meta"></dl>
              <p class="tech" id="project-tech"></p>
              <div class="venues">
                <span class="venues-label">다른 공간 둘러보기</span>
                <div id="venues"></div>
              </div>
            </div>
          </section>

          <aside class="card panel" id="card" hidden>
            <div class="card-media">
              <img src="${root}images/${shot}.jpg" alt="" width="1600" height="1000" />
              <div class="card-tabs">
                <button data-source="sim" type="button">3D 시뮬레이션</button>
                <button data-source="real" type="button">실제 현장</button>
              </div>
            </div>
            <div class="card-body">
              <h3 class="card-title"></h3>
              <p class="card-desc"></p>
            </div>
            <button class="card-close" type="button" aria-label="닫기">×</button>
          </aside>

          <div class="dock">
            <div class="mode panel" role="group" aria-label="보기 모드">
              <i class="mode-thumb"></i>
              <button data-mode="wire" type="button" aria-pressed="true">
                <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zm0 0v18M4 7.5l8 4.5 8-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /></svg>
                와이어프레임
              </button>
              <button data-mode="built" type="button" aria-pressed="false">
                <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" fill="currentColor" /></svg>
                실제 구현
              </button>
            </div>
            <div class="views panel" id="views"></div>
          </div>

          <div class="zoom">
            <button data-zoom="in" type="button" aria-label="확대">+</button>
            <button data-zoom="out" type="button" aria-label="축소">−</button>
          </div>

          <div class="hint" id="hint">드래그해서 둘러보고, 핀을 눌러 시점을 이동해 보세요</div>
        </div>
        <div class="lightbox" id="lightbox" hidden><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" width="1" height="1" /></div>
      </section>`;

/** 사실을 가로로 늘어놓은 띠 */
const run = (cells, mod = '') => `          <dl class="run${mod ? ' ' + mod : ''}">
${cells.map(([k, v]) => `            <div><dt>${k}</dt><dd>${v}</dd></div>`).join('\n')}
          </dl>`;

/** 목록 그 자체가 화면 */
const index = (root, head = 'h2') => `      <section class="index-wrap">
        <${head} class="line shell">프로젝트</${head}>
        <div class="index shell">
          <div class="index-peek" aria-hidden="true">
${VENUES.map((v, i) => `            <img src="${root}images/${v.peek}.jpg" alt="" loading="lazy" data-peek="${i}"${i === 0 ? ' class="on"' : ''} width="1600" height="1000" />`).join('\n')}
          </div>
          <ol class="index-rows">
${VENUES.map((v, i) => `            <li>
              <a href="${root}works/${v.id}/" data-peek="${i}">
                <span class="row-name">${v.name}</span>
                <span class="row-meta">${v.client}<i>${v.place}</i></span>
              </a>
            </li>`).join('\n')}
          </ol>
        </div>
      </section>`;

/** 사진 한 장과 이름 두 줄. href 가 있으면 전체가 링크 */
const shot = (root, [kind, name, img, alt, href], mod = '') => {
  const inner = `<img src="${root}images/${img}.jpg" alt="${alt}" loading="lazy" width="1600" height="1067" />
              <figcaption><b>${kind}</b><span>${name}</span></figcaption>`;
  return `            <figure class="shot${mod}">
              ${href ? `<a href="${root}works/${href}/">${inner}</a>` : inner}
            </figure>`;
};

/** 사업 부문 네 칸 */
const fields = (root) => `          <div class="fields">
${FIELDS.map(([id, t, d, img, alt]) => `            <a href="${root}services/#${id}">
              <img src="${root}images/${img}.jpg" alt="${alt}" loading="lazy" width="1600" height="1067" />
              <b>${t}</b>
              <span>${d}</span>
            </a>`).join('\n')}
          </div>`;

/** 맺음. 문의로 잇는 사진 */
const closing = (root) => `      <a class="full full--link full--low" href="${root}contact/">
        <img src="${root}images/hyundai/real-facade.jpg" alt="밤의 현대 모터스튜디오 도산 외관" loading="lazy" width="1800" height="1200" />
        <span class="full-over shell">
          <span class="over-name">프로젝트를 상담해 보세요</span>
          <span class="over-meta">info@kyvikos.com</span>
        </span>
      </a>`;

/* ── 페이지 ───────────────────────── */

const home = (root) => page({
  root, current: '', entry: 'tour',
  bodyAttrs: ' data-mode="wire" data-venue="apec"',
  title: 'KYVIKOS, Tech-driven Creative',
  desc: '큐비크스는 디지털 트윈 preVue, AI, XR 기술로 전시·이벤트·행사 공간을 설계하고 구현합니다.',
  main: `${full({
    root, img: 'apec/real-terrace', alt: '밤의 경주 황룡원 잔디밭에 차려진 APEC CEO Summit 특별만찬',
    first: true, mod: 'full--open',
    over: '<h1>기술로 설계하고, 경험으로 증명하며, 가치로 완성합니다.</h1>',
    tag: '2025 APEC CEO Summit 특별만찬, 경주 황룡원',
  })}

${stage(root, 'APEC CEO Summit 특별만찬', '실제로 만든 공간을 3D로 둘러보세요', 'apec/sim-front')}

${index(root)}

      <section class="sheet sheet--tint">
        <div class="shell">
          <h2 class="line">사업 부문</h2>
${fields(root)}
        </div>
      </section>

      <section class="pitch">
        <div class="pitch-text">
          <p class="say">큐비크스는 모든 프로젝트에 3D 시뮬레이션, AI, XR 기술을 과감하게 투입합니다.</p>
          <a class="btn" href="${root}services/">서비스 보기</a>
        </div>
        <figure class="pitch-shot">
          <img src="${root}images/apec/sim-front.jpg" alt="APEC 특별만찬 무대와 객석을 3D로 옮긴 preVue 시뮬레이션" loading="lazy" width="1600" height="1000" />
          <figcaption>preVue, 디지털 트윈</figcaption>
        </figure>
      </section>

${closing(root)}`,
});

const works = (root) => page({
  root, current: 'works/',
  title: '프로젝트 · 주식회사 큐비크스',
  desc: 'APEC 특별만찬, 현대자동차 전시, 바스키아 서울전, LOCAL POWER 패션쇼. 큐비크스가 만든 공간을 3D로 둘러보세요.',
  main: `${VENUES.map((v, i) => `      <a class="full full--tall full--link${i === 0 ? ' full--open' : ''}" href="${root}works/${v.id}/">
        <img src="${root}images/${v.hero[0]}.jpg" alt="${v.hero[1]}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} width="1800" height="1200" />
        <span class="full-over shell">
          <span class="over-name">${v.name}</span>
          <span class="over-meta">${v.client}<i>${v.place}</i></span>
        </span>
      </a>`).join('\n\n')}

      <a class="full full--tall full--link full--moon" href="${root}works/plusultra/">
        <img src="${root}images/plusultra/moon-wide.jpg" alt="비스듬한 빛을 받은 달 표면" loading="lazy" width="2000" height="1250" />
        <span class="full-over shell">
          <span class="over-name">달 탐사 앱 PlusUltra</span>
          <span class="over-meta">주식회사 플러스울트라<i>iOS, Android</i></span>
        </span>
      </a>

      <section class="sheet">
        <div class="shell">
          <h2 class="line">그 외 실적</h2>
          <dl class="ledger">
${LEDGER.map(([dt, items]) => `            <div>
              <dt>${dt}</dt>
              <dd>
                <ul>
${items.map((i) => `                  <li>${i}</li>`).join('\n')}
                </ul>
              </dd>
            </div>`).join('\n')}
          </dl>
        </div>
      </section>

      <section class="sheet sheet--tint">
        <div class="shell">
          <h2 class="line">주요 고객사</h2>
          <div class="clients" id="clients"></div>
        </div>
      </section>`,
});

const about = (root) => page({
  root, current: 'about/',
  title: '회사소개 · 주식회사 큐비크스',
  desc: '서울 서촌의 전시·이벤트·행사 기획사. 기획부터 연출, 시공, 콘텐츠 제작, 현장 운영까지 한 팀이 맡는 주식회사 큐비크스를 소개합니다.',
  main: `${full({
    root, img: 'localpower/real-curtain', alt: '커튼으로 두른 의상 전시 무대', first: true, mod: 'full--open',
    over: '<h1>기술로 설계하고, 경험으로 증명하며, 가치로 완성합니다.</h1>',
    tag: 'LOCAL POWER 2025 홍콩 패션 in 서울, 성수동',
  })}

      <section class="sheet">
        <div class="shell">
          <div class="intro">
            <p class="say">큐비크스는 서울 서촌에 있는 전시·이벤트·행사 기획사입니다.</p>
            <div>
              <p>국제행사, 기업 전시, 정부·공공기관 기념행사, 패션쇼, 브랜드 론칭까지 성격이 다른 행사를 맡아 왔습니다. 기획부터 연출, 시공, 콘텐츠 제작, 현장 운영까지 한 팀이 끝까지 진행합니다.</p>
              <p>2023년 설립 이후 대한상공회의소, 홍콩 특별행정구 정부, 현대자동차, 광복회, HS효성 등과 함께했고, 정부·공공기관 기념행사는 정기적으로 수행하고 있습니다.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="sheet sheet--tint">
        <div class="shell">
          <h2 class="line">일하는 방식</h2>
          <div class="ways">
            <article>
              <img src="${root}images/hyundai/sim-atrium.jpg" alt="현대자동차 전시장 아트리움을 3D로 옮긴 시뮬레이션" loading="lazy" width="1600" height="1000" />
              <h3>기획 단계에서 기술을 씁니다</h3>
              <p>행사장을 실측해 3D로 구현하고 무대, 동선, 조명, 좌석을 클라이언트와 미리 확정합니다. 현장에서 고치는 일이 줄어듭니다.</p>
            </article>
            <article>
              <img src="${root}images/basquiat/real-corridor.jpg" alt="직접 만든 미디어아트가 흐르는 바스키아 전시 복도" loading="lazy" width="1600" height="1000" />
              <h3>콘텐츠를 안에서 만듭니다</h3>
              <p>영상과 3D 콘텐츠, 미디어아트, XR 중계, 행사와 연계한 웹·앱을 외주 없이 내부 IT·콘텐츠 팀에서 제작합니다.</p>
            </article>
            <article>
              <img src="${root}images/apec/real-foh.jpg" alt="APEC 특별만찬을 운영하는 콘솔 부스" loading="lazy" width="1600" height="1000" />
              <h3>담당자가 끝까지 책임집니다</h3>
              <p>담당자 한 명이 프로젝트를 처음부터 끝까지 맡습니다. 무대, 영상, 조명, 음향은 협력사 네트워크와 함께 움직입니다.</p>
            </article>
          </div>
        </div>
      </section>

      <section class="sheet">
        <div class="shell">
          <h2 class="line">주요 고객사</h2>
          <div class="clients" id="clients"></div>
        </div>
      </section>

${closing(root)}`,
});

const services = (root) => page({
  root, current: 'services/',
  title: '서비스 · 주식회사 큐비크스',
  desc: '전시·이벤트·행사 기획과 운영, 3D 사전 시뮬레이션 preVue, IT 개발, 콘텐츠 제작. 큐비크스가 하는 일을 실제 프로젝트로 소개합니다.',
  main: `${full({
    root, img: 'apec/real-terrace', alt: '밤의 황룡원 잔디밭에 차려진 APEC CEO Summit 특별만찬', first: true, mod: 'full--open',
    over: '<h1>기획부터 현장 운영까지 한 팀이 끝까지 맡습니다</h1>',
    tag: 'APEC CEO Summit 특별만찬, 경주 황룡원',
  })}

      <nav class="jump shell" aria-label="서비스 바로가기">
${FIELDS.map(([id, t, d]) => `        <a href="#${id}"><b>${t}</b><span>${d}</span></a>`).join('\n')}
      </nav>

      <section class="sheet svc" id="event">
        <div class="shell">
          <div class="svc-head">
            <h2>전시, 이벤트, 행사</h2>
            <p>국제행사부터 기념식, 패션쇼, 축제 부스까지 맡습니다. 콘셉트와 예산을 세우는 일에서 무대, 영상, 조명, 음향 협력사 조율과 현장 총괄, 행사 뒤 정산과 결과 보고까지 이어집니다.</p>
          </div>
          <div class="mosaic">
${EVENTS.map((e) => shot(root, e)).join('\n')}
          </div>
        </div>
      </section>

      <section class="sheet svc svc--dark" id="prevue">
        <div class="shell">
          <div class="svc-head">
            <h2>preVue, 행사장을 3D로 먼저 짓습니다</h2>
            <p>도면만으로는 알기 어려운 거리감과 시야를 시공 전에 확인합니다. 무대, 동선, 조명, 좌석을 클라이언트와 함께 보며 확정하고, 현장 수정을 최소화합니다.</p>
          </div>
          <div class="steps">
${STEPS.map(([t, d, img, alt]) => `            <article>
              <img src="${root}images/${img}.jpg" alt="${alt}" loading="lazy" width="1600" height="1000" />
              <h3>${t}</h3>
              <p>${d}</p>
            </article>`).join('\n')}
          </div>
          <a class="btn" href="${root}works/apec/#experience">APEC 만찬장을 3D로 둘러보기</a>
        </div>
      </section>

      <section class="svc svc--it" id="it">
        <div class="sheet sheet--head">
          <div class="shell">
            <div class="svc-head">
              <h2>IT 개발</h2>
              <p>기획과 디자인부터 앱, 웹사이트, 관리자 시스템, 출시까지 외주 없이 내부에서 만듭니다. 행사와 연계한 웹·앱도 같은 팀이 맡습니다.</p>
            </div>
          </div>
        </div>

        <div class="moon" data-moon="panel">
          <div class="moon-view">
            <img class="moon-still" src="${root}images/plusultra/moon-still.webp" alt="" loading="lazy" width="1600" height="1600" />
            <canvas aria-hidden="true"></canvas>
            <div class="moon-labels" aria-hidden="true"></div>
            <div class="moon-grab" data-grab tabindex="0" role="img" aria-label="끌어서 돌려 보는 달. 좌우 화살표로도 돌릴 수 있습니다"></div>
          </div>
          <div class="moon-text shell">
            <div>
              <h3>달 탐사 앱<br />PlusUltra</h3>
              <ul class="moon-layers">
${MOON_LAYERS.map(([k, t, body], i) => `                <li${i === 0 ? ' class="on"' : ''}>
                  <button type="button" data-layer="${k}" aria-expanded="${i === 0}">${t}</button>
                  <div class="moon-note"><div>${body}</div></div>
                </li>`).join('\n')}
              </ul>
              <a class="btn" href="${root}works/plusultra/">PlusUltra 프로젝트 보기</a>
            </div>
          </div>
        </div>

        <div class="sheet">
          <div class="shell">
            <div class="webs">
${WEBS.map(([k, n, img, w, h]) => `              <figure>
                <div class="web-pane"><img src="${root}images/services/${img}.jpg" alt="${k} ${n} 화면" loading="lazy" width="${w}" height="${h}" /></div>
                <figcaption><b>${k}</b><span>${n}</span></figcaption>
              </figure>`).join('\n')}
            </div>
          </div>
        </div>
      </section>

      <section class="sheet sheet--tint svc" id="media">
        <div class="shell">
          <div class="svc-head">
            <h2>콘텐츠 제작</h2>
            <p>공연장을 채우는 배경영상부터 제품 홍보 영상, 세로형 숏폼까지 모션과 3D로 만듭니다. 전시에 들어가는 미디어아트도 직접 제작합니다.</p>
          </div>
          <div class="films">
${FILMS.map(([k, n, img]) => shot(root, [k, n, `services/${img}`, `${k} ${n}`])).join('\n')}
          </div>
          <div class="shorts">
            <div>
              <h3>비노파라다이스 숏폼</h3>
              <p>와인과 어울리는 한 접시를 회차마다 하나씩 소개하는 세로형 영상입니다.</p>
            </div>
${[1, 2, 3, 4, 5].map((n) => `            <img src="${root}images/services/short-${n}.jpg" alt="비노파라다이스 숏폼 ${n}화" loading="lazy" width="640" height="1137" />`).join('\n')}
          </div>
        </div>
      </section>

      <section class="sheet svc">
        <div class="shell plans">
          <article>
            <h2>PROJECT 9.99</h2>
            <p>대한민국 100m 육상 9초대 기록을 염원하는 대규모 이벤트 프로젝트입니다. 엘리트 선수와 일반인이 참여하는 도심 1:1 라이벌전을 중심으로, 아티스트 공연과 연간 온오프라인 콘텐츠를 함께 기획했습니다.</p>
          </article>
          <article>
            <h2>GREEN CHAIN</h2>
            <p>행사 전 과정에 친환경 기준을 적용하는 ESG 이벤트 솔루션입니다.</p>
          </article>
        </div>
      </section>

${closing(root)}`,
});

const contact = (root) => page({
  root, current: 'contact/',
  title: '문의 · 주식회사 큐비크스',
  desc: '프로젝트 문의와 제안은 info@kyvikos.com 으로 보내 주세요. 서울시 종로구 자하문로7길 43, 4층.',
  main: `${full({
    root, img: 'basquiat/real-corridor', alt: '영상이 흐르는 전시 복도', first: true, mod: 'full--open',
    over: '<h1>프로젝트를 상담해 보세요</h1>',
    tag: '장미셸 바스키아 SEOUL 전시, 동대문디자인플라자',
  })}

      <section class="sheet sheet--mail">
        <div class="shell">
          <a class="mail-big" href="mailto:info@kyvikos.com">info@kyvikos.com</a>
${run([
    ['주소', '서울시 종로구 자하문로7길 43, 4층'],
    ['웹사이트', 'www.kyvikos.com'],
    ['설립', '2023년'],
  ], 'run--wide')}
        </div>
      </section>

${index(root)}`,
});

const venuePage = (root, v, i, project) => {
  const next = VENUES[(i + 1) % VENUES.length];
  const meta = project.meta.map(([k, val]) => [k, val.replace(/ · /g, ', ')]);
  return page({
    root, current: 'works/', entry: 'tour',
    bodyAttrs: ` data-mode="wire" data-venue="${v.id}"`,
    title: `${v.name} · 주식회사 큐비크스`,
    desc: `${v.client}, ${v.place}. ${project.tech.replace(/<[^>]+>/g, '')}`,
    main: `${full({
      root, img: v.hero[0], alt: v.hero[1], first: true, mod: 'full--open',
      over: `<h1>${v.name}</h1>`,
      tag: `${v.client}, ${v.place}`,
    })}

      <section class="sheet sheet--brief">
        <div class="shell">
${run(meta.slice(0, 2), 'run--wide')}
${run(meta.slice(2), 'run--wide run--long')}
        </div>
      </section>

${stage(root, v.name, '실제로 만든 공간을 3D로 둘러보세요', v.sim[0])}

      <section class="twin">
        <figure>
          <img src="${root}images/${v.sim[0]}.jpg" alt="${v.sim[1]}" loading="lazy" width="1600" height="1000" />
          <figcaption>3D 시뮬레이션</figcaption>
        </figure>
        <figure>
          <img src="${root}images/${v.real[0]}.jpg" alt="${v.real[1]}" loading="lazy" width="1600" height="1000" />
          <figcaption>실제 현장</figcaption>
        </figure>
      </section>

${full({ root, img: v.big[0], alt: v.big[1], tall: false, tag: v.big[1] })}

      <section class="sheet">
        <div class="shell">
          <div class="pair-small">
${v.small.map(([f, alt]) => `            <figure>
              <img src="${root}images/${f}.jpg" alt="${alt}" loading="lazy" width="1600" height="1066" />
              <figcaption>${alt}</figcaption>
            </figure>`).join('\n')}
          </div>
        </div>
      </section>

      <a class="full full--tall full--link full--next" href="${root}works/${next.id}/">
        <img src="${root}images/${next.hero[0]}.jpg" alt="${next.hero[1]}" loading="lazy" width="1800" height="1200" />
        <span class="full-over shell">
          <span class="over-kicker">다음 프로젝트</span>
          <span class="over-name">${next.name}</span>
        </span>
      </a>`,
  });
};

const PLUS_ROLES = [
  ['기획', ['서비스 구조와 메뉴', '이용 흐름과 화면 설계', '구역, 이용권, 콘텐츠 운영 정책']],
  ['브랜드, 디자인', ['로고, 색, 서체', '앱 아이콘과 로딩 화면', '앱 전체 화면 디자인']],
  ['앱 개발', ['iOS와 Android 앱', '3D 달 지도와 구역 격자', '실제 하늘의 달을 찾는 AR', '소셜 로그인과 앱 내 결제']],
  ['운영 준비', ['관리자 웹', 'AI 기사 제작 도구', '기기별 테스트', 'App Store와 Google Play 등록']],
];
const PLUS_SCREENS = [
  ['app-insight', '달과 우주 소식을 읽고', '우주복 사진이 걸린 기사 화면'],
  ['app-satellite', '지금 달을 도는 위성을 찾고', '다누리와 LRO의 궤도가 보이는 화면'],
  ['app-mineral', '광물이 모인 곳을 살피고', '광물 분포를 색으로 칠한 달'],
  ['app-ai', 'AI에게 구역을 추천받아', 'AI가 고른 구역 세 곳과 추천 이유'],
  ['app-pick', '내 구역으로 남깁니다', '격자에서 구역 하나를 고른 화면'],
];
const PLUS_NEWS = [
  ['원문 수집', '달 관련 기사 주소를 관리자 웹에 등록합니다.'],
  ['사실 추출', 'AI가 원문에서 확인된 사실만 골라 정리합니다.'],
  ['초안 작성', '정리한 사실로 기사 초안을 씁니다.'],
  ['검토와 발행', '운영자가 고치고 승인한 글만 앱에 올라갑니다.'],
];

const plusultra = (root) => page({
  root, current: 'works/',
  title: 'PlusUltra 달 탐사 앱 · 주식회사 큐비크스',
  desc: '3D 달 지도에서 착륙지점과 지질, 위성을 탐사하고 38m 구역을 개척하는 iOS·Android 앱. 기획부터 디자인, 개발, 출시까지 큐비크스가 맡았습니다.',
  main: `      <div class="story" data-moon="story">
        <div class="moon-view">
          <img class="moon-still" src="${root}images/plusultra/moon-still.webp" alt="" fetchpriority="high" width="1600" height="1600" />
          <canvas aria-hidden="true"></canvas>
          <div class="moon-labels" aria-hidden="true"></div>
        </div>
        <section class="chapter chapter--open on" data-pose="open">
          <div class="shell">
            <h1>달 탐사 앱<br />PlusUltra</h1>
            <p>주식회사 플러스울트라, iOS와 Android</p>
          </div>
        </section>
        <section class="chapter" data-pose="sites">
          <div class="shell">
            <div class="chapter-text">
              <h2>탐사선이 닿은 자리를 지도에 담았습니다</h2>
              <p>아폴로 11호부터 찬드라얀 3호까지, 착륙지점을 누르면 임무와 날짜, 위치를 읽을 수 있습니다. 다누리처럼 지금 달을 도는 위성의 궤도도 함께 보입니다.</p>
            </div>
            <img class="screen" src="${root}images/plusultra/app-landing.webp" alt="달 지도에서 아폴로 11호 착륙지점을 고른 앱 화면" loading="lazy" width="640" height="1389" />
          </div>
        </section>
        <section class="chapter" data-pose="units">
          <div class="shell">
            <div class="chapter-text">
              <h2>광물과 암석을 색으로 읽습니다</h2>
              <p>광물 12종과 암석층 18종, 지질시대 다섯 개를 달 표면에 겹쳐 봅니다. NASA 공개 자료와 미국 지질조사국 지질도를 썼습니다.</p>
              ${legend(ROCKS)}
            </div>
            <img class="screen" src="${root}images/plusultra/app-units.webp" alt="암석층을 색으로 나눈 달을 보여 주는 앱 화면" loading="lazy" width="410" height="892" />
          </div>
        </section>
        <section class="chapter" data-pose="grid">
          <div class="shell">
            <div class="chapter-text">
              <h2>달을 구역 258억&nbsp;개로 나눴습니다</h2>
              <p>한 변 약 38m의 구역마다 고유한 주소가 있습니다. 마음에 드는 곳을 개척하면 앱 안에 내 구역으로 남고, 위치와 면적, 지질 정보를 다시 볼 수 있습니다.</p>
            </div>
            <img class="screen" src="${root}images/plusultra/app-grid.webp" alt="달 전체에 구역 격자를 씌운 앱 화면" loading="lazy" width="640" height="1389" />
          </div>
        </section>
      </div>

      <section class="sheet">
        <div class="shell">
          <h2 class="line">기획부터 출시까지 한 팀이 만들었습니다</h2>
          <dl class="ledger">
${PLUS_ROLES.map(([dt, items]) => `            <div>
              <dt>${dt}</dt>
              <dd>
                <ul>
${items.map((x) => `                  <li>${x}</li>`).join('\n')}
                </ul>
              </dd>
            </div>`).join('\n')}
          </dl>
${run([
    ['클라이언트', '주식회사 플러스울트라'],
    ['기간', '2026년 1월~7월'],
    ['언어', '한국어, 영어'],
    ['출시 이름', `<a href="${APP_STORE}" target="_blank" rel="noopener">Cosmic Hub</a>`],
  ], 'run--plus')}
        </div>
      </section>

      <section class="sheet sheet--tint reel-wrap">
        <div class="shell"><h2 class="line">앱을 쓰는 순서</h2></div>
        <ol class="reel">
${PLUS_SCREENS.map(([img, t, alt]) => `          <li><img class="screen" src="${root}images/plusultra/${img}.webp" alt="${alt}" loading="lazy" width="640" height="1389" /><span>${t}</span></li>`).join('\n')}
        </ol>
      </section>

      <section class="sheet">
        <div class="shell newsroom">
          <h2 class="line">기사는 AI가 쓰고, 사람이 확인해 올립니다</h2>
          <ol>
${PLUS_NEWS.map(([t, d]) => `            <li><b>${t}</b><p>${d}</p></li>`).join('\n')}
          </ol>
        </div>
      </section>

      <a class="full full--tall full--link full--next" href="${root}works/${VENUES[0].id}/">
        <img src="${root}images/${VENUES[0].hero[0]}.jpg" alt="${VENUES[0].hero[1]}" loading="lazy" width="1800" height="1200" />
        <span class="full-over shell">
          <span class="over-kicker">다음 프로젝트</span>
          <span class="over-name">${VENUES[0].name}</span>
        </span>
      </a>`,
});

/* ── 쓰기 ───────────────────────── */

const out = async (path, html) => {
  const file = resolve(ROOT, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, 'utf8');
  console.log('  ' + path);
};

console.log('페이지 생성');
await out('index.html', home('./'));
await out('works/index.html', works('../'));
await out('services/index.html', services('../'));
await out('about/index.html', about('../'));
await out('contact/index.html', contact('../'));
await out('works/plusultra/index.html', plusultra('../../'));

for (const [i, v] of VENUES.entries()) {
  const { project } = await import(pathToFileURL(resolve(ROOT, `src/venues/${v.id}/data.js`)).href);
  await out(`works/${v.id}/index.html`, venuePage('../../', v, i, project));
}
console.log('끝');
