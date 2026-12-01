// Public tracking IDs from the two dashboards. Leave either blank to disable it.
const baiduSiteId = 'b7406d83c026b4a7841c89e244cd580d';
const umamiWebsiteId = '';

const enabled = ['agingbuy.com', 'www.agingbuy.com'].includes(location.hostname);
const baiduEnabled = enabled && /^[a-f0-9]{32}$/i.test(baiduSiteId);
const umamiEnabled = enabled && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(umamiWebsiteId);

if (baiduEnabled) {
  window._hmt = window._hmt || [];
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://hm.baidu.com/hm.js?' + baiduSiteId;
  document.head.append(script);
}

if (umamiEnabled) {
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://cloud.umami.is/script.js';
  script.dataset.websiteId = umamiWebsiteId;
  script.dataset.excludeHash = 'true';
  document.head.append(script);
}

let lastPath = location.pathname;
export function trackRoute() {
  if (location.pathname === lastPath) return;
  lastPath = location.pathname;
  if (baiduEnabled) {
    window._hmt.push(['_trackPageview', location.pathname + location.search]);
  }
}

document.addEventListener('click', event => {
  const element = event.composedPath().find(node => node instanceof Element && node.hasAttribute('data-umami-event'));
  if (!element) return;

  const name = element.dataset.umamiEvent;
  const data = name === 'contact'
    ? { location: element.dataset.umamiEventLocation, method: element.dataset.umamiEventMethod }
    : { 'product-id': element.dataset.umamiEventProductId };

  if (name === 'outbound-shop') data.platform = element.dataset.umamiEventPlatform;

  if (baiduEnabled) {
    window._hmt.push(['_trackEvent', name, data.platform ?? data.method ?? 'click', data.location ?? data['product-id']]);
  }

  // The Umami document listener sees the shadow host as the click target.
  if (umamiEnabled && element.getRootNode() instanceof ShadowRoot) {
    window.umami?.track(name, data);
  }
}, { capture: true });
