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
    mount(target, { subtitle: '结构与动作示意 · 尺寸、角度与读数为演示数值' });
  } catch (error) {
    slot.remove();
    throw error;
  }

  // Size the existing interactive model for the embed's scrollable viewport.
  const layout = document.createElement('style');
  layout.textContent = `
    .sk {margin-inline:auto;padding:10px}
    .sk-head {margin-bottom:8px;gap:3px}
    .sk-title {font-size:23px}
    .sk-head .sk-sub {font:13px/1.5 var(--cn)!important}
    .sk-stage, .sk.compact .sk-stage {height:clamp(270px,52vh,460px)}
    .sk-pbtns {gap:7px;margin-top:10px}
    .sk-pbtns button {padding:5px 8px;gap:4px}
    @media (max-width:640px) {
      .sk-stage, .sk.compact .sk-stage {height:clamp(260px,46vh,360px)}
      .sk-pbtns {display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
      .sk-pbtns button {justify-content:center;padding:4px 1px;font-size:13px}
      .sk-pbtn b {width:20px;height:20px;font-size:13px}
    }
  `;
  target.append(layout);
  poster.remove();
  status.remove();
  host.dataset.ready = 'true';
} catch {
  status.textContent = '交互暂未加载，可继续查看静态图。';
}
