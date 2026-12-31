// Document navigation stays native. Only the clicked geometry crosses documents,
// never HTML, search text, reading history, or a delayed navigation callback.
import {drawings} from './reader-portals.js?v=stability-1';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const key = 'mechatlas.route';
let main;
const file = url => url.pathname.split('/').pop() || 'index.html';
let pending, layer, entering, localTransition, observer;
let moduleRequest = 0;

function kindFor(url) {
  switch (file(url)) {
    case 'index.html': return ['#knowledge-map','#atlas'].includes(url.hash) ? 'map' : url.hash === '#courses' ? 'course' : 'home';
    case 'search.html': return 'search';
    case 'article.html': return 'article';
    case 'story.html': return 'chapter';
    case 'course.html': case 'courses.html': return 'course';
    case 'atlas.html': return url.searchParams.get('reading') === 'cases' ||
      /^#(?:cases$|case-|outline-)/.test(url.hash) ? 'cases' : 'module';
    default: return 'home';
  }
}

function origin(rect, art) {
  const clamp = (n,max) => Math.min(max,Math.max(0,n));
  const left = clamp(rect.left,innerWidth), right = clamp(rect.right,innerWidth);
  const top = clamp(rect.top,innerHeight), bottom = clamp(rect.bottom,innerHeight);
  return [top,innerWidth-right,innerHeight-bottom,left,
    (art ? art.left+art.width/2 : (left+right)/2)-innerWidth/2,
    (art ? art.top+art.height/2 : (top+bottom)/2)-innerHeight/2,
    (art?.width || Math.min(108,right-left,bottom-top))/Math.min(innerWidth*.28,280)];
}

function clear() {
  observer?.disconnect();
  observer = null;
  entering?.element.removeAttribute('data-route-enter');
  entering = null;
  layer?.remove();
  layer = null;
  root.removeAttribute('data-route');
  root.removeAttribute('data-leaving');
  root.style.removeProperty('--route-from');
  pending = null;
}

function interrupt() {
  const transition = document.activeViewTransition || localTransition;
  if (transition) transition.skipTransition();
  if (layer || entering || pending || observer) clear();
}

// Never wait for a click animation before issuing a request. Browsers with
// cross-document transitions retain the old frame during the reveal.
function leave(url, rect, art, returning = false) {
  moduleRequest++;
  interrupt();
  if (reduced.matches) return;
  pending = {path:url.pathname, box:origin(rect,art), returning, time:Date.now()};
  root.dataset.leaving = returning ? 'return' : 'page';
}

export function go(href, source) {
  const url = new URL(href,location.href);
  if (url.href === location.href) return;
  if (url.origin === location.origin) leave(url,source.getBoundingClientRect());
  location.assign(url.href);
}

export function openModelTopic(id, point) {
  const x = point?.clientX ?? innerWidth/2, y = point?.clientY ?? innerHeight/2;
  const url = new URL('atlas.html?reading=1#module-'+encodeURIComponent(id),location.href);
  leave(url,new DOMRect(x-48,y-36,96,72));
  location.assign(url.href);
}

function consume() {
  try {
    const value = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    const data = JSON.parse(value);
    if (data?.path === location.pathname && Date.now()-data.time < 15000 &&
        Array.isArray(data.box) && data.box.length === 7 && data.box.every(Number.isFinite)) return data;
  } catch { /* Private browsing can disable storage. Use a centered transition. */ }
}

// CSS animationcancel need not fire if a transition is cancelled before its
// first frame. Follow the actual CSSAnimation, including its cancelled state.
function onCompletion(element,name,finish) {
  const pending=new AbortController();
  const {signal}=pending;
  function done(){
    pending.abort();
    finish();
  }
  function ended(event){
    if(event.target===element && event.animationName===name)done();
  }
  function observe(){
    if(signal.aborted)return;
    if(!element.isConnected)return done();
    const effect=element.getAnimations?.().find(a=>a.animationName===name);
    if(effect){
      if(effect.playState==='finished')return done();
      effect.addEventListener('finish',done,{signal});
      effect.addEventListener('cancel',done,{signal});
      return;
    }
    // WebKit can present a frame before the stylesheet's @import resolves.
    // Follow CSS events in the meantime, then recheck missing or failed CSS.
    const style=getComputedStyle(element);
    if(document.readyState!=='complete' && !style.getPropertyValue('--route-exit'))
      window.addEventListener('load',observe,{once:true,signal});
    else if(element.getAnimations || !style.animationName.split(/,\s*/).includes(name))return done();
    element.addEventListener('animationend',ended,{signal});
    element.addEventListener('animationcancel',ended,{signal});
  }
  requestAnimationFrame(observe);
}

function showPortal(kind, data) {
  root.dataset.route = data.returning ? 'return' : 'open';
  const [top,right,bottom,left,x,y,scale] = data.box;
  if (!data.returning) root.style.setProperty('--route-from',`inset(${top}px ${right}px ${bottom}px ${left}px round 12px)`);
  layer = document.createElement('div');
  layer.className = 'portal-opening';
  layer.dataset.portal = kind;
  layer.setAttribute('aria-hidden','true');
  layer.style.setProperty('--route-origin',`translate(${x}px,${y}px) scale(${scale})`);
  layer.innerHTML = `<svg viewBox="0 0 150 116">${drawings[kind]}</svg>`;
  document.body.append(layer);
  const cover=layer;
  onCompletion(cover,'route-cover',()=>{
    if (cover!==layer) return;
    root.removeAttribute('data-route');
    root.style.removeProperty('--route-from');
    layer.remove();
    layer = null;
  });
}

// Wait for the actual content, including WebGL startup or a static fallback,
// without awaiting lazy diagrams, changing focus or moving the scroll position.
function enter(returning = false) {
  if (!main || reduced.matches) return;
  const canvas = main.querySelector('#machine');
  const scene = main.querySelector('.scene');
  const waiting = (!main.firstElementChild && !main.textContent.trim()) || (canvas && !canvas.dataset.playback) ||
    scene?.getAttribute('aria-busy') === 'true';
  if (waiting) {
    if (!observer) {
      observer = new MutationObserver(()=>enter(returning));
      observer.observe(main,{childList:true,subtree:true,attributeFilter:['data-playback','aria-busy']});
    }
    return;
  }
  observer?.disconnect();
  observer = null;
  const element=canvas || scene || main.querySelector('.machine-poster') || main;
  // Adjacent module changes can animate the very same element.
  const entry=entering={element};
  element.dataset.routeEnter = returning ? 'return' : 'page';
  onCompletion(element,'route-enter',()=>{
    if (entering!==entry) return;
    element.removeAttribute('data-route-enter');
    entering=null;
  });
}

// A module change is the one full reading view that stays in this document.
export function changeModule(button, select) {
  const request = ++moduleRequest;
  interrupt();
  if (reduced.matches) return select();
  const data = {box:origin(button.getBoundingClientRect())};
  const update = () => {
    // Skipped transitions still run their callback. Only commit the last request.
    if (request !== moduleRequest) return;
    select();
    if (reduced.matches) return;
    showPortal('module',data);
    enter();
  };
  if (!document.startViewTransition) return update();
  const transition = localTransition = document.startViewTransition(update);
  // A skip rejects ready, but still commits the view and restores focus.
  transition.ready.catch(()=>{});
  transition.finished.finally(()=>{ if (localTransition === transition) localTransition = null; });
}

function arrive(restored) {
  const data = consume();
  const type = performance.getEntriesByType('navigation')[0]?.type;
  if (reduced.matches || document.body.classList.contains('clean')) return;
  if (!restored && !data && (type === 'reload' || (!document.referrer && type !== 'back_forward'))) return;
  // A late optional script must never cover a page that is already in use.
  if (!restored && performance.now() > 1000 && main?.firstElementChild && !document.activeViewTransition) return;
  if (data) showPortal(kindFor(new URL(location.href)),data);
  enter(data?.returning);
}

// The header connects once the document is parsed. An early module fetch
// must not attach handlers to an empty document or to a film preview.
export function connect(interrupted) {
  if (main) return;
  main = document.querySelector('main');
  // Bubble after the study trail has added its exact return URL. Do not
  // intercept modified links, downloads, fragments or the homepage camera.
  window.addEventListener('click',event=>{
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;
    const a = event.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || (a.getAttribute('target') || '_self') !== '_self') return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    const url = new URL(href,location.href);
    if (url.origin !== location.origin || !/\/(?:[^/]+\.html)?$/i.test(url.pathname)) return;
    if (url.href === location.href) {
      if (!url.hash) event.preventDefault();
      return;
    }
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
    leave(url,a.getBoundingClientRect(),a.querySelector('.portal-art')?.getBoundingClientRect(),
      a.classList.contains('atlas-return'));
  });
  // Stopping a document request need not cause pagehide or an input event.
  // A superseded navigation may abort after its replacement has already started.
  window.navigation?.addEventListener('navigate',event=>{
    const outgoing=pending;
    if(!outgoing || event.destination.sameDocument)return;
    event.signal.addEventListener('abort',()=>{
      // A pagehide listener saving the deck via replaceState can also abort
      // this signal. Give that exit its snapshot before cleaning a live page.
      requestAnimationFrame(()=>{if(pending===outgoing)clear()});
    },{once:true});
  });
  window.addEventListener('pagehide',()=>{
    moduleRequest++;
    try {
      if (pending) sessionStorage.setItem(key,JSON.stringify(pending));
    } catch { /* The native transition still works without storage. */ }
    clear();
  });
  window.addEventListener('pageshow',event=>{ if (event.persisted) arrive(true); });
  window.addEventListener('pointerdown',interrupt,true);
  window.addEventListener('keydown',interrupt,true);
  reduced.addEventListener('change',interrupt);
  if(interrupted)consume();
  else arrive(false);
}
