/**
 * 페이지 생성기.
 *
 * 사이트는 한 장짜리 스크롤이 아니라 여러 페이지다. 머리글·푸터·프로젝트 자료가
 * 페이지마다 복사되면 금방 어긋나므로, 모든 HTML 을 여기서 한 번에 찍어 낸다.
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
    client: '대한상공회의소, 주식회사 스피언스',
    place: '경주 황룡원',
    year: '2025',
    hero: 'real-terrace',
    heroAlt: '밤의 경주 황룡원 잔디밭에 차려진 APEC CEO Summit 특별만찬',
    card: 'real-drone',
    sim: 'sim-front',
    real: 'real-drone',
    pairAlt: ['만찬장 무대와 객석을 3D로 옮긴 preVue 시뮬레이션', '행사 당일 상공에서 내려다본 만찬장'],
    gallery: [
      ['real-show', '밤의 황룡원과 만찬장'],
      ['real-table', '무대 화면과 만찬 객석'],
      ['real-foh', '중계와 음향을 맡은 FOH'],
    ],
  },
  {
    id: 'hyundai',
    name: '현대자동차 1억대 생산기념 전시',
    client: '현대자동차',
    place: '현대 모터스튜디오 도산',
    year: '2025',
    hero: 'real-facade',
    heroAlt: '현대 모터스튜디오 도산 외관',
    card: 'sim-atrium',
    sim: 'sim-atrium',
    real: 'real-conveyor',
    pairAlt: ['전시장 아트리움을 3D로 옮긴 preVue 시뮬레이션', '천장에 매달린 컨베이어 미니카'],
    gallery: [
      ['real-pony', '1억 대째 생산을 알리는 아치와 포니'],
      ['real-elantra', '엘란트라와 전시 벽면'],
      ['real-archive', '브랜드 아카이브 진열대'],
    ],
  },
  {
    id: 'basquiat',
    name: '장미셸 바스키아 SEOUL 전시',
    client: '숨프로젝트',
    place: '동대문디자인플라자',
    year: '2025',
    hero: 'real-intro',
    heroAlt: '바스키아 전시 도입부',
    card: 'real-gallery',
    sim: 'sim-entrance',
    real: 'real-gallery',
    pairAlt: ['전시 입구를 3D로 옮긴 preVue 시뮬레이션', '작품이 걸린 전시실'],
    gallery: [
      ['real-corridor', '영상이 흐르는 전시 복도'],
      ['real-media', '미디어아트 상영 구역'],
      ['real-poster', '전시 포스터'],
    ],
  },
  {
    id: 'localpower',
    name: 'LOCAL POWER 2025 홍콩 패션 in 서울',
    client: '홍콩 특별행정구 정부',
    place: '성수동 세원정밀 창고',
    year: '2025',
    hero: 'real-entrance',
    heroAlt: 'LOCAL POWER 전시장 입구',
    card: 'real-runway',
    sim: 'sim-runway',
    real: 'real-runway',
    pairAlt: ['런웨이를 3D로 옮긴 preVue 시뮬레이션', '패션쇼가 진행 중인 런웨이'],
    gallery: [
      ['real-exhibit', '마네킹에 입힌 의상 전시'],
      ['real-photowall', '홍콩 간판으로 꾸민 포토월'],
      ['real-curtain', '커튼으로 두른 의상 전시 무대'],
    ],
  },
];

const PILLARS = [
  ['전시, 이벤트, 행사', '기획부터 운영까지, 고객사 맞춤형 통합 솔루션'],
  ['IT 개발', '지속적 R&amp;D로 완성하는 IT 비즈니스 파트너'],
  ['콘텐츠 제작', '모션, 3D 기술 기반의 멀티 플랫폼 콘텐츠 제작'],
];

const LEDGER = [
  ['정부, 공공기관', ['광복회, 국가보훈부 주요 기념행사 다수', '광복 80주년 대한민국 임시정부수립 보훈단체 합동기념식']],
  ['행사, 이벤트, 전시', ['비노파라다이스 하정우 와인 출시 행사', 'HS효성 연세대학교 아카라카 축제 부스 운영', '성동구청 XR EVENT']],
  ['IT 개발', [
    '달 토지 개척 서비스 PlusUltra', '동국산업 홈페이지 리뉴얼', '노블레스 몰 리뉴얼',
    '한국어 교육 플랫폼 유니콘한국어 앱', 'KPOP LIVE 댄스 아카데미', '주식회사 효성 임직원몰',
    '세방여행 아웃바운드 몰', 'AR 기술을 활용한 움직이는 표지',
  ]],
  ['미디어, 콘텐츠', [
    'YG TREASURE, WINNER, IKON 콘서트 BG', 'TV조선 대학가요제 VJ', 'UNIX 헤어드라이어 프로모션 영상',
    '동국산업 3D 홍보 영상', '피레이워터 홍보 영상', '비노파라다이스 숏폼 콘텐츠',
  ]],
];

const NAV = [
  ['', '홈'],
  ['about/', '회사소개'],
  ['works/', '프로젝트'],
  ['services/', '서비스'],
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
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
    />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap" />
  </head>
  <body data-root="${root}"${bodyAttrs}>
${topbar(root, current)}
    <main id="content">
${main}
${footer(root)}
    </main>
    <script type="module" src="/src/${entry}.js"></script>
  </body>
</html>
`;

const topbar = (root, current) => `    <header class="topbar">
      <p class="banner">Tech-driven Creative</p>
      <div class="bar">
        <a class="logo" href="${root}">KYVIKOS<small>주식회사 큐비크스</small></a>
        <nav>
${NAV.map(([href, label]) => `          <a href="${root}${href}"${href === current ? ' class="current" aria-current="page"' : ''}>${label}</a>`).join('\n')}
        </nav>
        <a class="bar-mail" href="mailto:info@kyvikos.com">info@kyvikos.com</a>
      </div>
    </header>`;

const footer = (root) => `      <footer class="site-footer">
        <div class="container">
          <p class="sign">주식회사 큐비크스<span class="pencil">Tech-driven Design, Proven Experience, Creating Value.</span><span>서울시 종로구 자하문로7길 43, 4층</span></p>
          <nav class="foot-nav" aria-label="페이지 안내">
${NAV.slice(1).map(([href, label]) => `            <a href="${root}${href}">${label}</a>`).join('\n')}
            <a href="mailto:info@kyvikos.com">info@kyvikos.com</a>
          </nav>
          <p class="colophon">
            <span>© 2026 주식회사 큐비크스</span>
            <button type="button" data-scroll-top>맨 위로</button>
          </p>
        </div>
      </footer>`;

/** 사진 한 장 위에 무명천 카드를 얹은 표제부 */
const poster = ({ root, img, alt, h1, lead, action, label }) => `      <section class="poster${label ? '' : ' poster--short'}">
        <img class="poster-plate" src="${root}images/${img}.jpg" alt="${alt}" width="1800" height="1350" />
        <div class="container poster-inner">
          <div class="stock poster-card rise">
            <h1>${h1}</h1>
${lead ? `            <p class="lead">${lead}</p>` : ''}
${action ? `            <a class="btn" href="${action[0]}">${action[1]}</a>` : ''}
          </div>
        </div>
${label ? `        <figcaption class="poster-label">
          <span>${label[0]}</span>
          <span class="muted">${label[1]}</span>
        </figcaption>` : ''}
      </section>`;

/** 매트에 끼워 벽에 건 인화물 */
const work = (root, v, lead = false, first = false) => `          <a class="work${lead ? ' work--lead' : ''}" href="${root}works/${v.id}/">
            <span class="print">
              <img src="${root}images/${v.id}/${v.card}.jpg" alt="" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} width="1600" height="900" />
            </span>
            <span class="wall">
              <span class="wall-name">${v.name}</span>
              <span class="wall-fact">${v.client}</span>
              <span class="wall-fact muted">${v.place}</span>
            </span>
          </a>`;

const ruled = (rows, cls = '') => `          <dl class="ruled ${cls} rise">
${rows.map(([dt, dd]) => `            <div><dt>${dt}</dt><dd>${dd}</dd></div>`).join('\n')}
          </dl>`;

const head = (h2, lead) => `          <div class="head rise">
            <h2>${h2}</h2>
${lead ? `            <p class="lead">${lead}</p>` : ''}
          </div>`;

/* ── 페이지 ───────────────────────── */

const home = (root) => page({
  root, current: '', entry: 'page',
  title: 'KYVIKOS, Tech-driven Creative',
  desc: '큐비크스는 디지털 트윈 preVue, AI, XR 기술로 전시·이벤트·행사 공간을 설계하고 구현합니다.',
  main: `${poster({
    root, img: 'apec/real-terrace', alt: VENUES[0].heroAlt,
    h1: '기술로 설계하고,<br />경험으로 증명하며,<br />가치로 완성합니다.',
    lead: '큐비크스는 모든 프로젝트에 3D 시뮬레이션, AI, XR 기술을 과감하게 투입합니다. 기술로 경험의 품질을 바꾸는 기업입니다.',
    action: [`${root}works/`, '수행한 공간 보기'],
    label: ['2025 APEC CEO Summit 특별만찬', '경주 황룡원'],
  })}

      <section id="works">
        <div class="container">
${head('3D로 둘러보는 주요 실적', '프로젝트를 누르면 그 공간을 3D 투어로 둘러볼 수 있습니다.')}
          <div class="hang rise">
${VENUES.map((v, i) => work(root, v, i === 0, i === 0)).join('\n')}
          </div>
        </div>
      </section>

      <section id="what" class="band">
        <div class="container">
          <article class="split split--wide rise">
            <div class="split-text">
              <h2>사업 부문</h2>
              <p>
                전시, IT, 콘텐츠 영역의 경계를 허무는 큐비크스만의 통합 솔루션으로
                독보적인 기술력과 크리에이티브를 융합하여 고객의 브랜드 가치를 극대화합니다.
              </p>
${ruled(PILLARS, 'pillars')}
              <a class="btn" href="${root}services/">서비스 자세히 보기</a>
            </div>
            <figure class="split-visual">
              <span class="print">
                <img src="${root}images/apec/sim-front.jpg" alt="APEC 특별만찬 무대와 객석을 3D로 옮긴 preVue 시뮬레이션" loading="lazy" width="1600" height="1000" />
              </span>
              <figcaption>preVue, 디지털 트윈</figcaption>
            </figure>
          </article>
        </div>
      </section>

      <section id="ask">
        <div class="container">
          <div class="ask rise">
            <h2>프로젝트를 상담해 보세요</h2>
            <a class="ask-mail" href="mailto:info@kyvikos.com">info@kyvikos.com</a>
            <dl class="ruled ask-facts">
              <div><dt>주소</dt><dd>서울시 종로구 자하문로7길 43, 4층<span class="muted">누하동</span></dd></div>
              <div><dt>웹사이트</dt><dd>www.kyvikos.com<span class="muted">Kyvikos Co., Ltd.</span></dd></div>
            </dl>
          </div>
        </div>
      </section>`,
});

const about = (root) => page({
  root, current: 'about/',
  title: '회사소개 · 주식회사 큐비크스',
  desc: '2023년 설립. 전시, IT, 콘텐츠를 한 팀에서 기획하고 구현하는 주식회사 큐비크스를 소개합니다.',
  main: `${poster({
    root, img: 'basquiat/real-intro', alt: '바스키아 전시 도입부',
    h1: '기술로 설계하고,<br />경험으로 증명하며,<br />가치로 완성합니다.',
    lead: '큐비크스는 모든 프로젝트에 3D 시뮬레이션, AI, XR 기술을 과감하게 투입합니다. 기술로 경험의 품질을 바꾸는 기업입니다.',
  })}

      <section id="particulars">
        <div class="container">
${head('회사 개요')}
${ruled([
    ['회사명', '주식회사 큐비크스<span class="muted">Kyvikos Co., Ltd.</span>'],
    ['설립', '2023년'],
    ['주소', '서울시 종로구 자하문로7길 43, 4층<span class="muted">누하동</span>'],
    ['주요 서비스', '행사, 이벤트, 전시<span class="muted">IT 솔루션, 디지털 기술</span><span class="muted">미디어, 콘텐츠 제작</span>'],
  ])}
        </div>
      </section>

      <section id="pillars" class="band">
        <div class="container">
${head('사업 부문', '전시, IT, 콘텐츠 영역의 경계를 허무는 큐비크스만의 통합 솔루션으로 독보적인 기술력과 크리에이티브를 융합하여 고객의 브랜드 가치를 극대화합니다.')}
${ruled(PILLARS, 'pillars')}
        </div>
      </section>

      <section id="clients-sec">
        <div class="container">
${head('주요 고객사')}
          <div class="clients rise" id="clients"></div>
        </div>
      </section>`,
});

const works = (root) => page({
  root, current: 'works/',
  title: '프로젝트 · 주식회사 큐비크스',
  desc: 'APEC 특별만찬, 현대자동차 전시, 바스키아 서울전, LOCAL POWER 패션쇼. 큐비크스가 만든 공간을 3D로 둘러보세요.',
  main: `      <section id="index">
        <div class="container">
${head('수행한 공간', '네 건은 실측 그대로 3D로 옮겨 두었습니다. 프로젝트를 누르면 그 공간을 직접 둘러볼 수 있습니다.')}
          <div class="hang hang--all rise">
${VENUES.map((v, i) => work(root, v, false, i === 0)).join('\n')}
          </div>
        </div>
      </section>

      <section id="ledger" class="band">
        <div class="container">
          <h2 class="rise sub">그 외 실적</h2>
          <dl class="ruled ledger rise">
${LEDGER.map(([dt, items]) => `            <div>
              <dt>${dt}</dt>
              <dd>
                <ul${items.length === 3 ? ' class="one"' : ''}>
${items.map((i) => `                  <li>${i}</li>`).join('\n')}
                </ul>
              </dd>
            </div>`).join('\n')}
          </dl>

          <h2 class="rise sub clients-head">주요 고객사</h2>
          <div class="clients rise" id="clients"></div>
        </div>
      </section>`,
});

const services = (root) => page({
  root, current: 'services/',
  title: '서비스 · 주식회사 큐비크스',
  desc: '디지털 트윈 preVue, 이동식 몰입 공간 &BOX, ESG 이벤트 GREEN CHAIN, PROJECT 9.99.',
  main: `      <section id="pillars">
        <div class="container">
${head('사업 부문', '전시, IT, 콘텐츠 영역의 경계를 허무는 큐비크스만의 통합 솔루션으로 독보적인 기술력과 크리에이티브를 융합하여 고객의 브랜드 가치를 극대화합니다.')}
${ruled(PILLARS, 'pillars')}
        </div>
      </section>

      <section id="prevue" class="band">
        <div class="container">
          <article class="split rise">
            <div class="split-text">
              <h2>디지털 트윈으로 미리 보는 이벤트 공간</h2>
              <p>
                실측 공간과 전시 오브제를 3D로 옮겨, 레이아웃과 조명, 동선을 시뮬레이션 단계에서 확정합니다.
                현장 수정이 줄고, 클라이언트는 완성된 모습을 미리 확인할 수 있습니다.
              </p>
              <a class="btn" href="${root}works/apec/">APEC 만찬장을 3D로 둘러보기</a>
            </div>
            <figure class="split-visual">
              <span class="print">
                <img src="${root}images/apec/sim-front.jpg" alt="APEC 특별만찬 무대와 객석을 3D로 옮긴 preVue 시뮬레이션" fetchpriority="high" width="1600" height="1000" />
              </span>
              <figcaption>preVue, 디지털 트윈</figcaption>
            </figure>
          </article>
        </div>
      </section>

      <section id="andbox">
        <div class="container">
          <article class="split split--mirror rise">
            <div class="split-text">
              <h2>이동 가능한 몰입형 공간</h2>
              <p>
                3~4면 LED와 첨단 기술로 완성한 맞춤형 이동식 몰입 공간입니다.
                빠른 설치부터 ESG, 안전까지 갖춰 최적의 전시를 구현합니다.
              </p>
${ruled([
    ['공간구조', '4면 LED + R150'],
    ['콘텐츠', '맞춤형 콘텐츠 제작'],
    ['센서, 오디오', 'LiDAR, 다채널 음향'],
    ['포터블', '모듈화로 빠른 설치'],
    ['ESG', '폐기물 없는 ZERO'],
    ['안전', 'HVAC, 비상문'],
  ], 'specs')}
            </div>
            <figure class="split-visual">
              <span class="print print--dark">
                <img src="${root}images/site/andbox-1.jpg" alt="4면 LED를 두른 이동식 몰입 공간 &amp;BOX의 3D 이미지" loading="lazy" width="1600" height="1000" />
              </span>
              <figcaption>&amp;BOX, 이동식 몰입 공간</figcaption>
            </figure>
          </article>
        </div>
      </section>

      <section id="projects" class="band">
        <div class="container">
          <h2 class="rise sub">준비 중인 프로젝트</h2>
          <dl class="ruled projects rise">
            <div>
              <dt>ESG 이벤트 서비스<span class="muted">GREEN CHAIN</span></dt>
              <dd>행사 전 과정에 친환경 기준을 적용하는 ESG 이벤트 솔루션입니다.</dd>
            </div>
            <div>
              <dt>온 국민이 만드는 9.99초의 기적<span class="muted">PROJECT 9.99</span></dt>
              <dd>
                대한민국 100m 육상 기록 9.99초를 염원하는 대규모 이벤트 프로젝트입니다.
                <ul>
                  <li>도심 한복판에서 펼쳐지는 1:1 100m 육상 라이벌전</li>
                  <li>연간 화제성을 잇는 온오프 통합 콘텐츠</li>
                  <li>집객 효과를 높이는 아티스트 공연</li>
                  <li>엘리트 선수부터 일반인까지 폭넓은 참여</li>
                </ul>
              </dd>
            </div>
          </dl>
        </div>
      </section>`,
});

const contact = (root) => page({
  root, current: 'contact/',
  title: '문의 · 주식회사 큐비크스',
  desc: '프로젝트 문의와 제안은 info@kyvikos.com 으로 보내 주세요. 서울시 종로구 자하문로7길 43, 4층.',
  main: `      <section id="reach">
        <div class="container">
${head('프로젝트를 상담해 보세요')}
${ruled([
    ['이메일', '<a href="mailto:info@kyvikos.com">info@kyvikos.com</a><span class="muted">프로젝트 문의 및 제안</span>'],
    ['웹사이트', '<a href="https://www.kyvikos.com" target="_blank" rel="noopener">www.kyvikos.com</a><span class="muted">Kyvikos Co., Ltd.</span>'],
    ['주소', '서울시 종로구 자하문로7길 43, 4층<span class="muted">누하동</span>'],
  ], 'reach')}
        </div>
      </section>

      <section id="last" class="band">
        <div class="container">
${head('먼저 둘러보셔도 좋습니다')}
          <div class="hang rise">
${VENUES.slice(0, 2).map((v, i) => work(root, v, false, i === 0)).join('\n')}
          </div>
        </div>
      </section>`,
});

const venuePage = (root, v, i, project) => {
  const next = VENUES[(i + 1) % VENUES.length];
  return page({
    root, current: 'works/', entry: 'tour',
    bodyAttrs: ` data-mode="wire" data-venue="${v.id}"`,
    title: `${v.name} · 주식회사 큐비크스`,
    desc: `${v.client} · ${v.place}. ${project.tech.replace(/<[^>]+>/g, '')}`,
    main: `${poster({
      root, img: `${v.id}/${v.hero}`, alt: v.heroAlt,
      h1: v.name,
      lead: project.tech.replace(/<[^>]+>/g, ''),
      label: [v.client, v.place],
    })}

      <section id="brief">
        <div class="container">
${ruled(project.meta.map(([k, val]) => [k, val.replace(/ · /g, ', ')]), 'brief')}
        </div>
      </section>

      <section id="experience">
        <div class="container exp-head">
          <h2 class="rise">이 공간을 3D로 둘러보세요</h2>
          <p class="lead rise">
            ${v.place}을 실측해 그대로 3D로 옮겼습니다.
            <b>와이어프레임</b>과 <b>실제 구현</b>을 전환하고, 핀을 눌러 시점을 옮겨 보세요.
          </p>
        </div>
        <div class="stage">
          <canvas id="scene" aria-label="${v.name} 3D 투어"></canvas>
          <div id="hotspots"></div>

          <div id="loader">
            <div class="loader-inner">
              <span class="loader-brand">KYVIKOS</span>
              <span class="loader-sub">preVue · Digital Twin</span>
              <div class="loader-bar"><i></i></div>
            </div>
          </div>

          <section class="project panel" id="project">
            <button class="project-toggle" type="button" aria-expanded="true" aria-label="프로젝트 정보 접기/펼치기">
              <span class="eyebrow" id="project-eyebrow"></span>
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" /></svg>
            </button>
            <h3 id="project-title"></h3>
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
              <img src="${root}images/${v.id}/${v.sim}.jpg" alt="" width="1600" height="1000" />
              <div class="card-tabs">
                <button data-source="sim" type="button">3D 시뮬레이션</button>
                <button data-source="real" type="button">실제 현장</button>
              </div>
            </div>
            <div class="card-body">
              <h4 class="card-title"></h4>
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
      </section>

      <section id="pair" class="band">
        <div class="container">
${head('시뮬레이션과 현장')}
          <div class="pair rise">
            <figure>
              <span class="print"><img src="${root}images/${v.id}/${v.sim}.jpg" alt="${v.pairAlt[0]}" loading="lazy" width="1600" height="1000" /></span>
              <figcaption>3D 시뮬레이션</figcaption>
            </figure>
            <figure>
              <span class="print"><img src="${root}images/${v.id}/${v.real}.jpg" alt="${v.pairAlt[1]}" loading="lazy" width="1600" height="1000" /></span>
              <figcaption>실제 현장</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="gallery">
        <div class="container">
${head('현장')}
          <div class="strip rise">
${v.gallery.map(([f, alt]) => `            <figure>
              <span class="print"><img src="${root}images/${v.id}/${f}.jpg" alt="${alt}" loading="lazy" width="1600" height="900" /></span>
              <figcaption>${alt}</figcaption>
            </figure>`).join('\n')}
          </div>
        </div>
      </section>

      <section id="next" class="band">
        <div class="container">
          <a class="next-work rise" href="${root}works/${next.id}/">
            <span class="next-label">다음 프로젝트</span>
            <span class="next-name">${next.name}</span>
            <span class="next-fact muted">${next.client}, ${next.place}</span>
          </a>
        </div>
      </section>`,
  });
};

/* ── 쓰기 ───────────────────────── */

const out = async (path, html) => {
  const file = resolve(ROOT, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, 'utf8');
  console.log('  ' + path);
};

console.log('페이지 생성');
await out('index.html', home('./'));
await out('about/index.html', about('../'));
await out('works/index.html', works('../'));
await out('services/index.html', services('../'));
await out('contact/index.html', contact('../'));

for (const [i, v] of VENUES.entries()) {
  const { project } = await import(pathToFileURL(resolve(ROOT, `src/venues/${v.id}/data.js`)).href);
  await out(`works/${v.id}/index.html`, venuePage('../../', v, i, project));
}
console.log('끝');
