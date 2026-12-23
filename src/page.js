/* 3D 투어가 없는 페이지의 진입점 */
import './site.css';
import { initChrome } from './site.js';

initChrome();

/* 달은 가까이 왔을 때만 부른다. 열리지 않으면 깔아 둔 사진이 그대로 남는다 */
for (const host of document.querySelectorAll('[data-moon]')) {
  const near = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    try {
      const { mountMoon, mountStory } = await import('./moon.js');
      await (host.dataset.moon === 'story' ? mountStory : mountMoon)(host);
    } catch (err) {
      console.warn('달을 열지 못했습니다', err);
    }
  }, { rootMargin: '600px' });
  near.observe(host);
}
