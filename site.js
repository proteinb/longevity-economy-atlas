import {trackRoute} from './analytics.js?v=79267d517dbe';
const revision=new URL(import.meta.url).searchParams.get('v')||'2.1';
import {products,homeMetadata} from './catalog.js?v=4393b3c8c980';
const main=document.querySelector('main');let controller=null,generation=0,templates=null,saved=null,current=null;
const homeAnchors=['#figures','#sources','#contact'];
const description=document.querySelector('meta[name="description"]');
const canonical=document.querySelector('link[rel="canonical"]');
const aliasRobots=document.querySelector('meta[name="robots"]');
function setMetadata(metadata){
 const alias=location.pathname==='/product.html';
 document.title=metadata.title;
 description.content=metadata.description;
 canonical.href=alias?homeMetadata.canonical:metadata.canonical;
 if(aliasRobots){
  if(alias&&!aliasRobots.isConnected)document.head.append(aliasRobots);
  if(!alias)aliasRobots.remove();
 }
}
const originalHome=location.pathname==='/'||location.pathname.endsWith('/index.html')?main.innerHTML:null;
const visitKey='agingbuy:product-views';
let views={};
try{views=JSON.parse(localStorage.getItem(visitKey))||{};}catch{}
let catalogOrder='popular';
const catalogIndex=new Map(products.map((product,index)=>[product.id,index]));
function viewCount(id){
 const count=views[id];
 return Number.isSafeInteger(count)&&count>0?count:0;
}
function recordProductView(id){
 views={...views,[id]:Math.min(viewCount(id)+1,Number.MAX_SAFE_INTEGER)};
 try{localStorage.setItem(visitKey,JSON.stringify(views));}catch{}
}
function initCatalogSort(){
 const control=main.querySelector('#catalog-sort');
 if(!control)return;
 const cards=main.querySelector('.cards');
 function sort(){
  const items=[...cards.children];
  items.sort((first,second)=>{
   const a=first.dataset.catalogItem,b=second.dataset.catalogItem;
   const order=catalogIndex.get(a)-catalogIndex.get(b);
   if(catalogOrder==='popular')return viewCount(b)-viewCount(a)||order;
   return catalogOrder==='newest'?-order:order;
  });
  cards.append(...items);
 }
 control.value=catalogOrder;
 control.addEventListener('change',()=>{catalogOrder=control.value;sort();});
 control.parentElement.hidden=false;
 sort();
}
function cleanup(){generation++;controller?.destroy();controller=null;saved=null;}
async function model(p){
 const ticket=++generation,host=document.querySelector('#model-host');current=p;host.dataset.item=p.id;
 try{
  const module=await import('./models/'+p.id+'.js?v='+encodeURIComponent(revision));if(ticket!==generation)return;
  const slot=document.createElement('div');slot.id='interactive-model';const shadow=slot.attachShadow({mode:'open'}),target=document.createElement('div');shadow.appendChild(target);
  host.appendChild(slot);controller=module.mount(target);
  const params=new URLSearchParams(location.search);
  params.delete('item');
  if(params.size){const audit=controller.query(params);if(audit)showAudit(audit);}
  host.querySelector('.model-poster')?.remove();
  host.querySelector('.load-status')?.remove();
  host.dataset.ready='true';
  const ret=document.querySelector('#return-view'),message=document.querySelector('#state-message');
  document.querySelectorAll('[data-inspect]').forEach(b=>b.onclick=()=>{if(!saved)saved=controller.snapshot();controller.inspect(p.points[Number(b.dataset.inspect)]);ret.hidden=false;message.textContent='已定位示意部件；动画暂停。';host.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
  ret.onclick=()=>{if(saved){controller.restore(saved);saved=null;ret.hidden=true;message.textContent='已返回原视图，保持暂停；可自行继续播放。';}};
  document.querySelector('#run-audit').onclick=()=>{try{showAudit(controller.audit());}catch(e){document.querySelector('#audit-result').textContent='工具检查未完成：'+e.message;}};
 }catch(e){if(ticket!==generation)return;controller?.destroy();controller=null;host.querySelector('#interactive-model')?.remove();const s=host.querySelector('.load-status');s.textContent='交互暂未加载，可继续看静态图与文字。';const retry=document.createElement('button');retry.textContent='重试交互';retry.onclick=()=>location.reload();s.appendChild(retry);host.dataset.error=e.message;}
}
function showAudit(r){document.querySelector('#audit-result').textContent=JSON.stringify({...r,notice:'仅限工具覆盖范围，不是实物认证；仍需人工复核。'},null,2);}
async function navigate(p,{history=true,countView=history}={}){
 cleanup();const ticket=generation;
 if(!templates){const r=await fetch('/detail-templates.json',{cache:'no-cache'});if(!r.ok)throw Error('详情文本不可用');templates=await r.json();}
 if(ticket!==generation)return;main.innerHTML=templates[p.id];if(countView)recordProductView(p.id);if(history){window.history.pushState({},'',p.path);trackRoute();main.scrollIntoView({block:'start',behavior:'auto'});}setMetadata(p.seo);await model(p);
}
function restoreHome(){
 cleanup();
 current=null;
 main.innerHTML=originalHome;
 setMetadata(homeMetadata);
 initCatalogSort();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;
 if(a.dataset.product){
  e.preventDefault();
  navigate(products.find(p=>p.id===a.dataset.product)).catch(()=>location.href=a.href);
 }else if(a.hasAttribute('data-home')&&originalHome){
  e.preventDefault();
  if(current||!main.querySelector('#contact'))restoreHome();
  else cleanup();
  const hash=homeAnchors.includes(a.hash)?a.hash:'';
  history.pushState({},'','/'+hash);
  trackRoute();
  (hash?document.querySelector(hash):main).scrollIntoView({block:'start',behavior:'auto'});
 }
});
addEventListener('popstate',()=>{
 const id=new URLSearchParams(location.search).get('item');
 const p=products.find(p=>p.id===id||p.path===location.pathname);
 if(p){trackRoute();navigate(p,{history:false});}
 else if(originalHome){
  trackRoute();
  if(current||!main.querySelector('#contact'))restoreHome();
  else cleanup();
  if(homeAnchors.includes(location.hash))document.querySelector(location.hash).scrollIntoView({block:'start'});
 }else location.reload();
});
addEventListener('pagehide',cleanup);
addEventListener('pageshow',e=>{if(e.persisted&&current)navigate(current,{history:false}).catch(()=>location.reload());});
const query=new URLSearchParams(location.search),initial=products.find(p=>p.id===(query.get('item')||document.body.dataset.product));
if(initial){if(document.body.dataset.product===initial.id&&!query.get('item')){recordProductView(initial.id);setMetadata(initial.seo);model(initial);}else navigate(initial,{history:false,countView:true}).catch(()=>location.replace(initial.path));}
else initCatalogSort();
