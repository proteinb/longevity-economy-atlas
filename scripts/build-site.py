#!/usr/bin/env python3
import json,html,subprocess,shutil,hashlib,re
from pathlib import Path
R=Path(__file__).resolve().parents[1];products=json.loads((R/'content/products.json').read_text());esc=html.escape
origin='https://www.agingbuy.com'
for p in products:p['path']='/care-bed.html' if p['id']=='care-bed' else '/figures/'+p['id']+'.html'
detail_pages=[R/p['path'].lstrip('/') for p in products]
product_names=[p['name'] for p in products]
name_list='与'.join(filter(None, ['、'.join(product_names[:-1]), *product_names[-1:]]))
home_seo={
 'title':'AgingBuy · 适老产品交互图鉴，把照护放回生活',
 'description':f'适老产品交互图鉴。用彩绘交互图鉴看懂{name_list}。',
 'canonical':origin+'/',
}
for p in products:
 topics='、'.join(point['title'] for point in p['points'])
 p['seo']={
  'title':f"{p['name']}交互图解：{p['line']} · AgingBuy",
  'description':f"{p['line']}{p['audience']}图解支持旋转和查看部件，可按步骤了解工作原理，并查阅相关资料来源。重点包括{topics}。",
  'canonical':origin+p['path'],
 }

count=len(products)

node=shutil.which('node') or str(Path.home()/'.local/bin/node')
names=json.loads(subprocess.check_output([node,'--input-type=module','-e',"const ids=JSON.parse(process.argv[1]);const out={};for(const id of ids){const m=await import('./models/'+id+'.js');out[id]=m.createScene().steps.map(s=>s.name);}console.log(JSON.stringify(out));",json.dumps([p['id'] for p in products])],cwd=R,text=True))
for p in products:p['stepNames']=names[p['id']]
(R/'catalog.js').write_text('export const products='+json.dumps(products,ensure_ascii=False,indent=2)+';\nexport const homeMetadata='+json.dumps(home_seo,ensure_ascii=False,indent=2)+';\n')
catalog_hash=hashlib.sha256((R/'catalog.js').read_bytes()).hexdigest()[:12]
site=R/'site.js';site.write_text(re.sub(r"import \{products,homeMetadata\} from './catalog.js(?:\?v=[a-f0-9]+)?';", "import {products,homeMetadata} from './catalog.js?v="+catalog_hash+"';",site.read_text()))
for css in [R/'site.css',R/'embed/embed.css']:
 s=css.read_text()
 for name in [f'aging-{font}-subset.{ext}' for font in ['hand','caveat'] for ext in ['woff2','ttf']]:
  f=R/'fonts'/name
  if f.exists():s=re.sub(r'/fonts/'+re.escape(name)+r'(?:\?v=[a-f0-9]+)?','/fonts/'+name+'?v='+hashlib.sha256(f.read_bytes()).hexdigest()[:12],s)
 css.write_text(s)
def head(title, description, canonical, *, home=False, robots=None, stylesheet='/site.css'):
 verification = '<meta name="baidu-site-verification" content="codeva-RkxVUQSOKu" />' if home else ''
 robots_meta = f'<meta name="robots" content="{esc(robots)}">' if robots else ''
 return f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="description" content="{esc(description)}">{verification}{robots_meta}<link rel="canonical" href="{esc(canonical)}"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://hm.baidu.com https://cloud.umami.is; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://hm.baidu.com; font-src 'self'; connect-src 'self' https://hm.baidu.com https://gateway.umami.is; object-src 'none'; base-uri 'self'"><title>{esc(title)}</title><link rel="stylesheet" href="{esc(stylesheet)}?v=2.1"></head><body>'''
mast='''<a class="skip" href="#main">跳到正文</a><div class="page"><header class="mast"><a href="/" class="wordmark" data-home><img src="/assets/agingbuy-wordmark.svg" alt="agingbuy"><span>日常，值得更好。</span></a><nav aria-label="主要导航"><a href="/#figures" data-home>产品图鉴</a><a href="/#sources" data-home>资料来源</a><a href="/atlas.html">产业研究 ↗</a><a href="/#contact" data-home data-umami-event="contact" data-umami-event-location="nav" data-umami-event-method="link">联系我们</a></nav></header><main id="main">'''
contact_email='protein_jun@foxmail.com'
def email_link(location):
 return f'<a class="contact-email" href="mailto:{contact_email}" data-umami-event="contact" data-umami-event-location="{location}" data-umami-event-method="email">{contact_email}</a>'
foot=f'''</main>
<footer>
  <div class="footer-research">
    <h2>产业研究</h2>
    <ul>
      <li><a href="/atlas.html">进入产业图谱 ↗</a></li>
      <li><a href="/全球长寿经济市场分析与三家高成长企业.md">全球市场与企业案例 ↗</a></li>
      <li><a href="/atlas.html#clusters">BioBAY 地域研究 ↗</a></li>
      <li><a href="/atlas.html#evidence">原始资料、来源与日期 ↗</a></li>
    </ul>
  </div>
  <div class="footer-resources">
    <a href="/atlas.html#evidence">资料来源</a>
    <small>本站使用访问统计，统计事件不包含姓名或联系方式。</small>
    <a href="/licenses/fonts/README.md">字体与许可</a>
    {email_link('footer')}
  </div>
</footer>
</div><script type="module" src="/site.js?v=2.1"></script></body></html>'''
def card(p,i):
 return f'''<article class="card" data-catalog-item="{p['id']}"><a class="card-image" href="/product.html?item={p['id']}" data-product="{p['id']}" data-umami-event="open-product" data-umami-event-product-id="{p['id']}"><img src="/cards/{p['id']}.png" alt="{p['name']}固定步骤彩绘模型" width="1000" height="620" loading="lazy"><span class="card-number">FIG. {i+1:02d}</span></a><div class="card-copy"><p class="eyebrow">{p['tag']}</p><h3>{p['name']}</h3><p>{p['line']}</p><a class="button" href="/product.html?item={p['id']}" data-product="{p['id']}" data-umami-event="open-product" data-umami-event-product-id="{p['id']}">透视看看 <span aria-hidden="true">↗</span></a></div></article>'''
age_friendly = '<span class="brand-shi"><span>适</span><svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7"><path d="M9 7Q17 13 23 22M3 43H19V81M4 94Q15 75 29 83T96 90M88 6Q65 12 32 13M29 31H96M62 11V54"/><rect x="39" y="53" width="44" height="23" fill="#f3cd6a"/><path d="M39 75V82M83 75V81"/></svg></span>老'
home=f'''<section class="intro"><p class="eyebrow">{age_friendly}产品图鉴 · 共 {count} 件</p><h1>把照护，<br>放回<span>生活。</span></h1><div><p class="intro-copy">看懂一件{age_friendly}产品，<br>从一张<mark>会动的图</mark>开始。</p><p class="muted">转动 · 透视 · 动手操作</p></div></section><section id="figures" aria-labelledby="figures-title"><div class="section-heading"><h2 id="figures-title">{age_friendly}产品图鉴</h2><div class="catalog-controls"><p>护理床、制氧机、楼梯升降椅……给父母选之前，先看懂它。</p><label class="catalog-sort" hidden>排序 <select id="catalog-sort"><option value="newest">最新加入</option><option value="popular">热度（本机浏览）</option><option value="catalog">图鉴顺序</option></select></label></div></div><div class="cards">'''+''.join(card(products[i],i) for i in reversed(range(count)))+f'''</div></section>'''
qr_path='/assets/wechat-qr.png'
contact_qr = f'''    <figure class="contact-qr">
      <img src="{qr_path}" alt="微信咨询二维码" width="112" height="112" loading="lazy">
      <figcaption><a href="{qr_path}" target="_blank" rel="noopener" data-umami-event="contact" data-umami-event-location="customization" data-umami-event-method="wechat">微信咨询</a></figcaption>
    </figure>
''' if (R/qr_path.lstrip('/')).is_file() else ''
home+=f'''<section id="contact" class="contact" aria-labelledby="contact-title">
  <h2 id="contact-title">让每一件照护产品，被看懂</h2>
  <div class="contact-content">
    <div class="contact-copy">
      <h3>单个动作交互图</h3>
      <p>把一件产品的一个关键动作讲清楚，比如护理床的抬背过程。可转动、可透视、可一键拆开。</p>
      <ul class="contact-details">
        <li><strong>交付：</strong>可嵌入官网的网页文件，也可用于展会大屏和培训</li>
        <li><strong>周期：</strong>约两周，含两轮修改</li>
        <li><strong>价格：</strong>3,000 元起</li>
      </ul>
      <div class="contact-actions">
        <a class="button" href="/embed-demo.html" target="_blank" rel="noopener" data-umami-event="embed-demo">看嵌入演示 →</a>
        {email_link('customization')}
      </div>
      <p class="small">请告诉我们产品名称和用途，两个工作日内回复。</p>
    </div>
{contact_qr}  </div>
</section>'''
home+='''<section id="sources" class="source-note" aria-label="依据说明">
  <p>图解讲原理，不代表真实产品性能；<a href="/atlas.html#evidence">资料来源</a>见各产品详情页。</p>
</section>'''
(R/'index.html').write_text(head(**home_seo, home=True)+mast+home+foot)
chess_products = '''<section class="similar-products" aria-labelledby="similar-products-title">
  <h3 id="similar-products-title">想看看真实产品？</h3>
  <p>上面的图解是原理示意，参考了公开的产品参数，不是对任何型号的实测或评测。以下是电商平台的搜索结果，非推广链接，我们不获得佣金。</p>
  <div class="similar-product-links">
    <a class="button" href="https://search.jd.com/Search?keyword=AI下棋机器人" target="_blank" rel="noopener nofollow" data-umami-event="outbound-shop" data-umami-event-product-id="chess-robot" data-umami-event-platform="jd">在京东搜索同类产品</a>
    <a class="button" href="https://s.taobao.com/search?q=AI下棋机器人" target="_blank" rel="noopener nofollow" data-umami-event="outbound-shop" data-umami-event-product-id="chess-robot" data-umami-event-platform="taobao">在淘宝搜索同类产品</a>
  </div>
</section>'''
def detail(p):
 bed_steps='护理床沿用七按钮顺序。' if p['id']=='care-bed' else ''
 sources=''.join(f'''<article class="source-row"><div><span class="badge">{esc(s['kind'])}</span><h3>{esc(s['title'])}</h3></div><dl><dt>版本／日期</dt><dd>{esc(s['version'])} · {esc(s['date'])}</dd><dt>适用型号／范围</dt><dd>{esc(s['scope'])}</dd><dt>条款核验</dt><dd>{esc(s['clause'])}</dd><dt>状态</dt><dd>{esc(s['status'])}{' · 核对日期 '+esc(s['checkedAt']) if s.get('checkedAt') else ''}</dd><dt>原始链接</dt><dd>{('<a href="'+esc(s['url'])+'" target="_blank" rel="noopener">查看来源 ↗</a>') if s['url'] else '原链接未提供；不补造链接'}</dd></dl></article>''' for s in p['sources'])
 points=''.join(f'''<article class="buy-point"><span class="number">0{i+1}</span><h3>{esc(b['title'])}</h3><p>{esc(b['text'])}</p><button type="button" data-inspect="{i}">看图中位置 ↗</button></article>''' for i,b in enumerate(p['points']))
 return f'''<nav class="product-nav" aria-label="切换产品"><a href="/" data-home>← 全部图鉴</a><div>{''.join(f'<a href="/product.html?item={x["id"]}" data-product="{x["id"]}"'+(' aria-current="page"' if p['id']==x['id'] else '')+f'>{x["name"]}</a>' for x in products)}</div></nav><section class="product-heading"><p class="eyebrow">FIG. {products.index(p)+1:02d} / {p['en']}</p><h1>{p['name']}</h1><p class="product-line">{p['line']}</p><p>{p['audience']}</p><p class="boundary"><strong>示意边界</strong> {p['boundary']}</p></section><section class="interaction" aria-labelledby="interaction-title"><div class="section-heading"><h2 id="interaction-title">动手试试</h2><p>转动 · 透视 · 点部件读中文名称</p></div><div class="state-return"><button id="return-view" hidden>返回原视图（保持暂停）</button><span id="state-message" role="status"></span></div><div id="model-host" data-item="{p['id']}"><img class="model-poster" src="/cards/{p['id']}.png" alt="{p['name']}静态图板" width="1000" height="620"><p class="load-status" role="status">正在准备交互；静态图与下方资料可先阅读。</p></div>{chess_products if p["id"] == "chess-robot" else ""}<p class="customization-cta">想为你的产品也做一张？ <a href="/#contact" data-home data-umami-event="contact" data-umami-event-location="customization" data-umami-event-method="link">→ 合作定制</a></p><div class="colour-key" aria-label="颜色含义">{''.join('<span style="--sw:'+c+'"><i aria-hidden="true"></i>'+t+'</span>' for c,t in p.get('legend',[('#6baed2','水／清洗'),('#e5a064','加热／热水'),('#df6965','报警／危险'),('#b2c665','电源／信号'),('#c5a0ca','人体／交互'),('#91a7b8','机械／支撑')]))}</div><p class="small">活动部件与步骤同色提亮；非工作部件淡化。颜色只作索引，编号、名称与文字说明同时保留。</p><details class="audit-details"><summary>模型工具检查范围</summary><p>只检查程序声明的几何／ID／变换条件，另需人工看图。零问题也不等于制造装配、无碰撞或安全合格。</p><button id="run-audit">运行模型检查</button><pre id="audit-result" role="status">尚未运行</pre></details></section><section class="buying"><div class="section-heading"><h2>选购前，先看这些</h2><p>点“看图中位置”定位部件，可返回原视图。</p></div><div class="buy-grid">{points}</div></section><section id="usage"><div class="section-heading"><h2>使用步骤与动作</h2></div><p>图板中的步骤按钮／时间轴只控制演示。{bed_steps}真实使用请按具体型号说明。点击步骤会先合拢拆解模型。</p></section><section id="product-sources"><div class="section-heading"><h2>标准与资料来源</h2><p>事实、线索与假设分开读。</p></div>{sources}<details open class="assumptions"><summary>模拟假设 · 不是产品指标</summary><ul>{''.join('<li>'+esc(x)+'</li>' for x in p['assumptions'])}</ul><p>所有读数与模型共用动画状态，不等于真实产品认证。</p></details></section><section class="cautions"><h2>注意与限制</h2><p>{p['cautions']}</p></section>'''
for p,path in zip(products,detail_pages):
 path.write_text(head(**p['seo']).replace('<body>','<body data-product="'+p['id']+'">')+mast+detail(p)+foot)
(R/'product.html').write_text(head(**home_seo, robots="noindex,follow")+mast+home+foot)
# A trusted local template lets navigation render the same statically built content.
(R/'detail-templates.json').write_text(json.dumps({p['id']:detail(p) for p in products},ensure_ascii=False))
for dest in [*detail_pages,R/'detail-templates.json']:
 s=dest.read_text()
 for p in products:
  marker='点击步骤会先合拢拆解模型。</p></section>'
  steps='<ol class="usage-steps">'+''.join('<li>'+esc(name)+'</li>' for name in p['stepNames'])+'</ol>'
  # Replace only the current product's static usage section (JSON templates separately).
  if dest.suffix=='.html' and dest.name==('care-bed.html' if p['id']=='care-bed' else p['id']+'.html'):s=s.replace(marker,'点击步骤会先合拢拆解模型。</p>'+steps+'</section>')
 if dest.suffix=='.json':
  data=json.loads(s)
  for p in products:
   steps='<ol class="usage-steps">'+''.join('<li>'+esc(name)+'</li>' for name in p['stepNames'])+'</ol>'
   data[p['id']]=data[p['id']].replace('点击步骤会先合拢拆解模型。</p></section>','点击步骤会先合拢拆解模型。</p>'+steps+'</section>')
  s=json.dumps(data,ensure_ascii=False)
 dest.write_text(s)
# Progressive links reach the correct static detail even without JS or templates.
for dest in [R/'index.html',R/'product.html',*detail_pages,R/'detail-templates.json']:
 s=dest.read_text()
 for p in products:s=s.replace('/product.html?item='+p['id'],p['path'])
 for p in products:
  image=R/'cards'/f'{p["id"]}.png'
  if image.exists():s=s.replace('/cards/'+p['id']+'.png','/cards/'+p['id']+'.png?v='+hashlib.sha256(image.read_bytes()).hexdigest()[:12])
 dest.write_text(s)
embed_path='/embed/care-bed.html'
care_bed=next(p for p in products if p['id']=='care-bed')
embed_canonical=care_bed['seo']['canonical']
embed_analytics='<script type="module" src="/analytics.js?v=2.1"></script>'
embed_code=f'<iframe src="{origin+embed_path}" width="100%" height="640" style="border:0" loading="lazy"></iframe>'
embed_head=head('护理床交互图解 · AgingBuy','可嵌入网页的护理床交互图解。',embed_canonical,robots='noindex',stylesheet='/embed/embed.css')
(R/embed_path.lstrip('/')).write_text(embed_head+f'''
  <main id="embed-model" tabindex="0" aria-label="护理床交互图解">
    <img class="embed-poster" src="/cards/care-bed.png" alt="护理床静态图板" width="1000" height="620">
    <p class="embed-status" role="status"></p>
  </main>
  <a class="embed-credit" href="{origin}/" target="_blank" rel="noopener">图解 · agingbuy.com</a>
  {embed_analytics}
  <script type="module" src="/embed/care-bed.js?v=2.1"></script>
</body></html>
''')
demo_head=head('护理床嵌入效果演示 · 示例品牌','查看护理床交互图在品牌产品页里的嵌入效果。',embed_canonical,robots='noindex')
(R/'embed-demo.html').write_text(demo_head+f'''
  <main class="embed-demo">
    <div class="demo-top">
      <p>这是嵌入效果演示</p>
      <a href="/#contact" data-umami-event="contact" data-umami-event-location="nav" data-umami-event-method="link">← 合作定制</a>
    </div>
    <div class="demo-product">
      <p>示例品牌</p>
      <h1>电动护理床</h1>
    </div>
    <iframe src="{embed_path}" width="100%" height="640" loading="lazy" title="护理床交互图解"></iframe>
    <section class="demo-code" aria-labelledby="demo-code-title">
      <div class="demo-code-heading">
        <h2 id="demo-code-title"><label for="embed-code">嵌入代码</label></h2>
        <button type="button" id="copy-embed-code">复制嵌入代码</button>
      </div>
      <textarea id="embed-code" readonly rows="4" spellcheck="false">{esc(embed_code, quote=False)}</textarea>
      <p id="copy-status" role="status"></p>
    </section>
  </main>
  {embed_analytics}
  <script src="/embed-demo.js?v=2.1" defer></script>
</body></html>
''')
active=[R/'analytics.js',R/'embed-demo.js',R/'embed/care-bed.js',R/'embed/embed.css',R/'assets/favicon.svg',R/'assets/agingbuy-wordmark.svg',R/'site.js',R/'site.css',R/'catalog.js',R/'semantic.js',R/'engine.js',R/'motion-renderer.js',R/'vendor/earcut.js',R/'detail-templates.json',*sorted((R/'models').glob('*.js')),*sorted((R/'cards').glob('*.png')),*sorted((R/'fonts').glob('*.ttf')),*sorted((R/'fonts').glob('*.woff2'))]
analytics_version=hashlib.sha256((R/'analytics.js').read_bytes()).hexdigest()[:12]
site.write_text(re.sub(r"from './analytics.js(?:\?v=[a-f0-9]+)?';", "from './analytics.js?v="+analytics_version+"';",site.read_text()))
revision=hashlib.sha256(b''.join(p.read_bytes() for p in active)).hexdigest()[:16]
for dest in [R/'index.html',R/'product.html',*detail_pages]:
 dest.write_text(dest.read_text().replace('/site.js?v=2.1','/site.js?v='+revision).replace('/site.css?v=2.1','/site.css?v='+revision))
for dest in [R/'embed-demo.html',R/embed_path.lstrip('/')]:
 s=dest.read_text().replace('/analytics.js?v=2.1','/analytics.js?v='+analytics_version)
 dest.write_text(s.replace('?v=2.1','?v='+revision))
(R/'build-info.json').write_text(json.dumps({'version':'2.1','revision':revision,'assets':{str(p.relative_to(R)):hashlib.sha256(p.read_bytes()).hexdigest() for p in active}},indent=2))
sitemap_paths=['/',*(p['path'] for p in products),'/atlas.html']
sitemap_entries=''.join(f'  <url><loc>{esc(origin+path)}</loc></url>\n' for path in sitemap_paths)
(R/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
 '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
 +sitemap_entries+'</urlset>\n')
(R/'robots.txt').write_text('User-agent: *\nAllow: /\n'
 'Disallow: /model-source/\nDisallow: /scripts/\nDisallow: /docs/\n'
 f'Disallow: /licenses/\nDisallow: /product.html\n\nSitemap: {origin}/sitemap.xml\n')
print(f'Built static home, {len(products)} progressive detail pages and canonical catalog.')
