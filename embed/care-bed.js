const revision = new URL(import.meta.url).searchParams.get('v') || '2.1';
const host = document.querySelector('#embed-model');
const poster = host.querySelector('.embed-poster');
const status = host.querySelector('.embed-status');

try {
  const { mount } = await import('/models/care-bed.js?v=' + revision);
  const slot = document.createElement('div');
  const target = document.createElement('div');
  slot.attachShadow({ mode: 'open' }).append(target);
  host.append(slot);

  try {
    mount(target);
  } catch (error) {
    slot.remove();
    throw error;
  }

  // Size the existing interactive model for the embed's scrollable viewport.
  const layout = document.createElement('style');
  layout.textContent = `
    .sk {margin-inline:auto}
    .sk-head {margin-bottom:8px}
    .sk-stage, .sk.compact .sk-stage {height:clamp(280px, 54vh, 460px)}
    @media (max-width:560px) {
      .sk-title {font-size:22px}
      .sk-stage, .sk.compact .sk-stage {height:clamp(260px, 47vh, 360px)}
    }
  `;
  target.append(layout);
  poster.remove();
  status.remove();
  host.dataset.ready = 'true';
} catch {
  status.textContent = '交互暂未加载，可继续查看静态图。';
}
