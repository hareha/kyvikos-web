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
    year: '2025',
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
    year: '2025',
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
    year: '2025',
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
    year: '2025',
    hero: ['localpower/real-runway', '패션쇼가 진행 중인 런웨이'],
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
                <span class="row-year">${v.year}</span>
              </a>
            </li>`).join('\n')}
          </ol>
        </div>
      </section>`;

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

${stage(root, 'APEC CEO Summit 특별만찬', '행사장을 실측해 3D로 옮긴 뒤, 무대와 동선을 여기서 확정합니다.', 'apec/sim-front')}

${index(root)}

      <section class="sheet sheet--tint">
        <div class="shell">
          <h2 class="line">사업 부문</h2>
          <div class="trio">
${PILLARS.map(([t, d]) => `            <div>
              <h3>${t}</h3>
              <p>${d}</p>
            </div>`).join('\n')}
          </div>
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

      <a class="full full--link full--low" href="${root}contact/">
        <img src="${root}images/hyundai/real-facade.jpg" alt="밤의 현대 모터스튜디오 도산 외관" loading="lazy" width="1800" height="1200" />
        <span class="full-over shell">
          <span class="over-name">프로젝트를 상담해 보세요</span>
          <span class="over-meta">info@kyvikos.com</span>
        </span>
      </a>`,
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
        <span class="full-tag">${v.year}</span>
      </a>`).join('\n\n')}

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
  desc: '2023년 설립. 전시, IT, 콘텐츠를 한 팀에서 기획하고 구현하는 주식회사 큐비크스를 소개합니다.',
  main: `${full({
    root, img: 'localpower/real-curtain', alt: '커튼으로 두른 의상 전시 무대', first: true, mod: 'full--open',
    over: '<h1>기술로 설계하고, 경험으로 증명하며, 가치로 완성합니다.</h1>',
    tag: 'LOCAL POWER 2025 홍콩 패션 in 서울, 성수동',
  })}

      <section class="sheet">
        <div class="shell">
${run([
    ['회사명', '주식회사 큐비크스'],
    ['설립', '2023년'],
    ['주소', '서울시 종로구 자하문로7길 43, 4층'],
    ['주요 서비스', '행사, 이벤트, 전시, IT 솔루션, 미디어, 콘텐츠'],
  ], 'run--wide')}
        </div>
      </section>

      <section class="sheet sheet--tint">
        <div class="shell">
          <h2 class="line">사업 부문</h2>
          <div class="trio">
${PILLARS.map(([t, d]) => `            <div>
              <h3>${t}</h3>
              <p>${d}</p>
            </div>`).join('\n')}
          </div>
        </div>
      </section>

${full({
    root, img: 'hyundai/real-archive', alt: '브랜드 아카이브 진열대', tall: false,
    tag: '현대자동차 1억대 생산기념 전시, 현대 모터스튜디오 도산',
  })}

      <section class="sheet">
        <div class="shell">
          <h2 class="line">주요 고객사</h2>
          <div class="clients" id="clients"></div>
        </div>
      </section>`,
});

const services = (root) => page({
  root, current: 'services/',
  title: '서비스 · 주식회사 큐비크스',
  desc: '디지털 트윈 preVue, 이동식 몰입 공간 &BOX, ESG 이벤트 GREEN CHAIN, PROJECT 9.99.',
  main: `      <section class="sheet sheet--open">
        <div class="shell">
          <h1 class="line">사업 부문</h1>
          <div class="trio">
${PILLARS.map(([t, d]) => `            <div>
              <h2>${t}</h2>
              <p>${d}</p>
            </div>`).join('\n')}
          </div>
        </div>
      </section>

${full({
    root, img: 'apec/sim-front', alt: 'APEC 특별만찬 무대와 객석을 3D로 옮긴 preVue 시뮬레이션',
    over: '<h2>디지털 트윈으로 미리 보는 이벤트 공간</h2>',
    tag: 'preVue, 디지털 트윈',
  })}

      <section class="sheet">
        <div class="shell aside">
          <p>
            실측 공간과 전시 오브제를 3D로 옮겨, 레이아웃과 조명, 동선을 시뮬레이션 단계에서 확정합니다.
            현장 수정이 줄고, 클라이언트는 완성된 모습을 미리 확인할 수 있습니다.
          </p>
          <a class="btn" href="${root}works/apec/">APEC 만찬장을 3D로 둘러보기</a>
        </div>
      </section>

${full({
    root, img: 'site/andbox-1', alt: '4면 LED를 두른 이동식 몰입 공간 &amp;BOX의 3D 이미지', mod: 'full--dark',
    over: '<h2>이동 가능한 몰입형 공간</h2>',
    tag: '&amp;BOX',
  })}

      <section class="sheet">
        <div class="shell">
          <div class="aside">
            <p>
              3~4면 LED와 첨단 기술로 완성한 맞춤형 이동식 몰입 공간입니다.
              빠른 설치부터 ESG, 안전까지 갖춰 최적의 전시를 구현합니다.
            </p>
          </div>
${run([
    ['공간구조', '4면 LED + R150'],
    ['콘텐츠', '맞춤형 콘텐츠 제작'],
    ['센서, 오디오', 'LiDAR, 다채널 음향'],
    ['포터블', '모듈화로 빠른 설치'],
    ['ESG', '폐기물 없는 ZERO'],
    ['안전', 'HVAC, 비상문'],
  ], 'run--six')}
        </div>
      </section>

      <section class="sheet sheet--tint">
        <div class="shell">
          <h2 class="line">준비 중인 프로젝트</h2>
          <div class="duo">
            <article>
              <h3>ESG 이벤트 서비스</h3>
              <p class="duo-en">GREEN CHAIN</p>
              <p>행사 전 과정에 친환경 기준을 적용하는 ESG 이벤트 솔루션입니다.</p>
            </article>
            <article>
              <h3>온 국민이 만드는 9.99초의 기적</h3>
              <p class="duo-en">PROJECT 9.99</p>
              <p>대한민국 100m 육상 기록 9.99초를 염원하는 대규모 이벤트 프로젝트입니다.</p>
              <ul>
                <li>도심 한복판에서 펼쳐지는 1:1 100m 육상 라이벌전</li>
                <li>연간 화제성을 잇는 온오프 통합 콘텐츠</li>
                <li>집객 효과를 높이는 아티스트 공연</li>
                <li>엘리트 선수부터 일반인까지 폭넓은 참여</li>
              </ul>
            </article>
          </div>
        </div>
      </section>`,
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

${stage(root, v.name, `${v.place}을 실측해 그대로 3D로 옮겼습니다.`, v.sim[0])}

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

for (const [i, v] of VENUES.entries()) {
  const { project } = await import(pathToFileURL(resolve(ROOT, `src/venues/${v.id}/data.js`)).href);
  await out(`works/${v.id}/index.html`, venuePage('../../', v, i, project));
}
console.log('끝');
