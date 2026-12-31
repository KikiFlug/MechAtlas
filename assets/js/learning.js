import {studioCourses} from './cnc-studio/courses.js?v=9';
import {mount as mountPortals} from './reader-portals.js?v=stability-1';
import {speakingDirectory, speakingCard} from './speaking.js';
import {connectCases} from './case-studies.js?v=stability-1';
import {connectRehearsal} from './rehearsal.js?v=reader-3';
// Positions in the sidecar are frozen independently of the bilingual teaching texts.
export const figureId = v => v.animation ? 'animation-' + v.animation :
  'fig-' + v.figure.split('/').pop().replace(/\.svg$/, '');

const params = new URLSearchParams(globalThis.location?.search);
const id = params.get('id');
const chapter = params.get('chapter');
const readingLinks = '.study-links a, .related a, .story-courses a';
const label = (en, zh) => `<span lang="en">${en}</span>${window.MechReader ? "" : " · "}<span lang="zh-CN">${zh}</span>`;

function questionTargets(site, cid, i, j) {
  const key = site.catalog.courses[cid].questions[i][j];
  const parent = site.content[cid].questions[i].articleId;
  const extra = site.links.extra[cid + '#' + key] || [];
  // Without a more specific reference, retain the parent as background only.
  return {key, background: j && !extra.length, targets: j && extra.length ? extra : [parent, ...extra]};
}

// Fragment navigation normally runs on hashchange. A repeated jump to a
// collapsed question or to the same paragraph needs to reveal it again.
function repeatJump(site, event) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) {
    event.preventDefault();
    locate(site);
  }
}

function coursePositions(site) {
  const {main, catalog, knowledge, articleUrl} = site;
  const intro = main.querySelector('.level-zero');
  if (!intro) return;
  intro.id = 'overview';
  const map = catalog.courses[id];
  if (!map) return;
  const questions = site.content[id].questions;
  if (questions.length && questions.every(q => q.topic)) {
    const nav = document.createElement('nav');
    nav.className = 'overview-topics';
    nav.setAttribute('aria-label', 'Level 1 questions / 一级追问');
    questions.forEach(({topic}, i) => {
      const link = document.createElement('a');
      link.href = '#' + map.questions[i][0];
      link.innerHTML = label(site.esc(topic.en), site.esc(topic.zh));
      nav.append(link);
    });
    intro.append(nav);
    speakingCard(site, intro, id, event => repeatJump(site,event));
    intro.addEventListener('click', event => repeatJump(site,event));
  }
  main.querySelectorAll('.core-item').forEach((el, i) => {
    // Retain legacy #core-N on the section and give the title a permanent address.
    const key = map.cores[i];
    el.querySelector('h3').id = key;
    main.querySelector('.core-nav a[href="#' + el.id + '"]').href = '#' + key;
    const aid = site.content[id].coreKnowledge[i].articleId;
    const original = el.querySelector('.knowledge-link');
    const targets = site.links.coreSections?.[id]?.[key] || [];
    if (original && targets.length) {
      const nav = document.createElement('div');
      nav.className = 'core-reading';
      for (const section of targets) {
        const s = knowledge.articles[aid].sections[catalog.articles[aid].indexOf(section)];
        if (!s) continue;
        const link = original.cloneNode(false);
        link.href = articleUrl(aid) + '#' + section;
        link.innerHTML = site.ui('Explore', '图解') + ' · ' + site.ui(s.en, s.zh) + ' ↗';
        nav.append(link);
      }
      if (nav.childElementCount) original.replaceWith(nav);
    }
  });
  main.querySelectorAll('.question').forEach((question, i) => {
    [question, ...question.querySelectorAll('.followup')].forEach((item, j) => {
      const {key, targets, background} = questionTargets(site, id, i, j);
      item.id = key;
      const answers = item.querySelector(j ? '.followup-answer' : '.question-body');
      for (const target of targets.slice(j ? 0 : 1)) {
        const [aid, pos] = target.split('#');
        const a = knowledge.articles[aid];
        const link = document.createElement('a');
        link.className = 'knowledge-link';
        link.href = articleUrl(aid) + (pos ? '#' + pos : '');
        const kind = background ? 'Background / 相关背景' : pos?.startsWith('fig-') ?
          'See figure / 查看对应图示' : 'Explore / 图解解释';
        const section = a.sections[catalog.articles[aid].indexOf(pos)];
        link.innerHTML = site.ui(...kind.split(' / ')) + ' · ' + (section ? site.ui(section.en, section.zh) : site.ui(a.titleEn, a.titleZh)) + ' ↗';
        answers.querySelector(':scope > .followups')?.before(link);
        if (!link.isConnected) answers.append(link);
      }
    });
  });
}

function articleConnections(site) {
  const {main, knowledge, catalog, links, esc, articleUrl} = site;
  const article = knowledge.articles[id];
  main.querySelectorAll('.diagram').forEach((el, i) => { el.id = figureId(article.visuals[i]); });
  const terms = main.querySelector('.terms');
  const local = new Map();
  for (const concept of catalog.concepts) {
    const here = concept.locations.find(loc => loc.article === id);
    if (here) local.set(concept.en+'|'+concept.zh, here.section);
  }
  terms.querySelectorAll(':scope > div > span').forEach((chip,i) => {
    const term = article.terms[i];
    const section = local.get(term.en+'|'+term.zh);
    if (!section) return;
    const jump = document.createElement('a');
    jump.href = '#'+section;
    jump.append(...chip.childNodes);
    chip.append(jump);
  });
  terms.addEventListener('click', event => repeatJump(site,event));
  const compare = links.compare.filter(pair => pair.includes(id)).flat().filter(x => x !== id);
  const groups = [
    ['Foundations','补习基础', links.foundation[id]],
    ['Compare','辨析', compare],
    ['Applications','工程应用', links.application[id]]
  ];
  const used = new Set();
  const rows = groups.map(([en,zh,ids]) => {
    const items = (ids || []).filter(aid => !used.has(aid)).map(aid => {
      used.add(aid);
      const a = knowledge.articles[aid];
      return `<a href="${articleUrl(aid)}">${label(esc(a.titleEn),esc(a.titleZh))} ↗</a>`;
    });
    return items.length ? `<div><strong>${label(en,zh)}</strong><div>${items.join('')}</div></div>` : '';
  }).join('');
  // Retain legacy links without displaying the same destination twice.
  const related = main.querySelector('.related-articles');
  if (related) {
    for (const a of related.querySelectorAll('a')) {
      if (used.has(new URL(a.href).searchParams.get('id'))) a.remove();
    }
    if (!related.querySelector('a')) related.remove();
  }
  if (rows) terms.insertAdjacentHTML('afterend',`
    <nav class="study-links" aria-label="学习路径">${rows}</nav>`);
}

function positions(site) {
  const {main, catalog, page, pair, story} = site;
  if (page === 'course') coursePositions(site);
  // Keep direct links from course exercises, without a practice menu in the directory.
  if (page === 'courses' && (!site.reader || /^#(speaking$|path-|speak-)/.test(location.hash))) {
    speakingDirectory(site);
  }
  if (main.querySelector('.article-body')) {
    const ids = chapter && page === 'story' ? catalog.chapters[chapter] : catalog.articles[id];
    main.querySelectorAll('.article-body > section').forEach((s,i) => { s.id = ids[i]; });
    if (page === 'article') articleConnections(site);
  }
  const directory = main.querySelector('.mx-chapter-directory');
  if (directory) {
    directory.querySelector('summary').insertAdjacentHTML('afterend',
      '<div id="story-intro">' + story.intro.map(p => pair(p.en,p.zh)).join('') + '</div>');
    directory.querySelectorAll('.story-chapters a').forEach((a,i) => { a.id = 'directory-' + story.chapters[i].id; });
  }
}

function reveal(el) {
  if (!el) return;
  for (let node = el; node; node = node.parentElement) {
    if (node.tagName === 'DETAILS') node.open = true;
  }
  const focus = el.matches('details') ? el.querySelector('summary') : el;
  if (!focus.matches('div.course-row')) {
    if (focus.tabIndex < 0) focus.tabIndex = -1;
    focus.focus({preventScroll:true});
  }
  el.scrollIntoView({block:'start',behavior:'instant'});
}

function locate(site) {
  let key;
  try { key = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  const {main} = site;
  const panel = main.querySelector('.mx-module-panel:not([hidden])');
  if (panel && (!key || key.startsWith('module-') || site.knowledge.topics.some(t => t.id === key))) {
    const current = new URLSearchParams(location.search);
    const at = current.get('at');
    const step = Number(current.get('step'));
    const portal = current.get('portal');
    const target = portal ? [...panel.querySelectorAll('[data-portal]')].find(a => a.dataset.portal === portal) : at ? [...panel.querySelectorAll('.mx-lesson-link')].find(a => a.dataset.articleId === at) :
      step > 0 ? panel.querySelectorAll('.mx-reading-step')[step-1] : null;
    if (target) requestAnimationFrame(() => reveal(target));
    return;
  }
  if (!key || key === 'main') return;
  const el = document.getElementById(key);
  if (el && main.contains(el)) reveal(el);
}

// Use a bounded trail of local URLs. Never accept a host, arbitrary path or script.
const routes = {
  'course.html':'课程','courses.html':'课程目录','story.html':'主线','article.html':'图解文章',
  'atlas.html':'机械模块','index.html':'首页','search.html':'搜索结果'
};
function valid(value) {
  if (typeof value !== 'string' || value.length >= 2400 || !Object.hasOwn(routes,value.split(/[?#]/)[0])) return false;
  // Reject ASCII spaces, controls and backslashes in stored local routes.
  for (const char of value) if (char <= ' ' || char === '\\') return false;
  return true;
}
function local(url) { return (url.pathname.split('/').pop() || 'index.html') + url.search + url.hash; }
// Twelve rod topics plus the source, notes and follow-on article links.
const trailLimit=16;
function trail() {
  try {
    const entries = JSON.parse(params.get('via'));
    if (Array.isArray(entries)) return entries.filter(valid).slice(-trailLimit);
  } catch { /* invalid links keep their normal fallback */ }
  return [];
}
function destination(path, stack) {
  const u = new URL(path,location.href);
  u.searchParams.delete('via');
  if (stack.length) u.searchParams.set('via',JSON.stringify(stack));
  return local(u);
}

// Native Back owns a history entry. Explicit study-return links create a
// new document, so carry their positions separately along the study trail.
const positionKey=globalThis.location && 'mechatlas.reading:'+new URL('.',location.href).pathname;
function readingState(main) {
  const expanded=[...main.querySelectorAll('details[open][id]')].map(el=>el.id);
  return {readingPosition:scrollY,expanded};
}

// Some engines apply native fragment scrolling after pageshow. Preserve the
// latest position, including any scrolling while a noncritical image loaded.
function restorePosition(top) {
  const move=y=>window.scrollTo({top:y,behavior:'instant'});
  requestAnimationFrame(()=>{
    move(top);
    if(document.readyState==='complete')return;
    window.addEventListener('pageshow',()=>{
      const y=scrollY;
      requestAnimationFrame(()=>{if(Math.abs(scrollY-y)>1)move(y)});
    },{once:true});
  });
}
function disclosures(main,position) {
  if (!Array.isArray(position?.expanded)) return;
  const open=new Set(position.expanded);
  for (const el of main.querySelectorAll('details[id]')) {
    if (el.open!==open.has(el.id))el.open=open.has(el.id);
  }
}

// A back traversal to the source of a jump must not re-run the original
// fragment and pull the reader away from the link they just followed.
function bindJumps(site) {
  const {main}=site;
  const selector='a[href^="#"]';
  const matching=hash=>[...main.querySelectorAll(selector)].filter(a=>a.hash===hash);
  main.addEventListener('click',event=>{
    if(event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)return;
    const link=event.target.closest(selector);
    if(!link?.hash || link.hash===location.hash || link.target || link.hasAttribute('download'))return;
    // Several terms can lead to one paragraph. Restore the precise source.
    const jump={source:location.hash,target:link.hash,index:matching(link.hash).indexOf(link)};
    history.replaceState({...history.state,...readingState(main),jump},'');
  });
  window.addEventListener('hashchange',()=>{
    const state=history.state;
    if(state?.jump?.source!==location.hash)return locate(site);
    disclosures(main,state);
    const link=matching(state.jump.target)[state.jump.index];
    link?.focus({preventScroll:true});
    window.scrollTo({top:state.readingPosition,behavior:'instant'});
  });
}
function rememberTrail(path,state) {
  try {
    const entries=JSON.parse(sessionStorage.getItem(positionKey) || '[]');
    const next=entries.filter(item=>item.path!==path).slice(1-trailLimit);
    next.push({path,state});
    sessionStorage.setItem(positionKey,JSON.stringify(next));
  } catch { /* History still works without tab storage. */ }
}
function returningState() {
  try {
    const key=positionKey+':return';
    const path=sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    if(path===local(new URL(location.href))){
      const entries=JSON.parse(sessionStorage.getItem(positionKey) || '[]');
      return entries.find(item=>item.path===path)?.state;
    }
  } catch { /* Fall back to the normal section anchor. */ }
}
function saveReadingPosition(main,source,stack){
  const state=readingState(main);
  history.replaceState({...history.state,...state},'');
  rememberTrail(destination(source,stack.slice(1-trailLimit)),state);
}

// The header dialog lives outside main. Record the reading position only
// when following a result, just as for links in the article itself.
export function lookupRoute(){
  const here=new URL(location.href);
  here.searchParams.delete('via');
  const source=local(here),stack=trail();
  return {
    href(path){
      if(!valid(source)||!valid(path)||source===path)return path;
      return destination(path,[...stack,source].slice(-trailLimit));
    },
    save(){
      const main=document.getElementById('main');
      if(main&&valid(source)&&document.body.dataset.page!=='home')saveReadingPosition(main,source,stack);
    }
  };
}

function context(site) {
  if (window.top !== window) return;
  const {main,page} = site;
  // A reading list can be far below the section from which the page was opened.
  // Use the destination, not the list order, to identify the exact return link.
  for (const link of main.querySelectorAll(readingLinks)) {
    const target = new URL(link.href);
    const kind = target.pathname.split('/').pop().replace('.html','');
    const key = target.searchParams.get('id') || target.searchParams.get('chapter');
    if (key) link.id = 'return-' + kind + '-' + key + target.hash.replace('#','-');
  }
  window.addEventListener('pagehide',()=>{
    const state=readingState(main);
    const reader=main.querySelector('.article-body,.course-intro,.machine-explorer,#speaking,.case-card,#site-search');
    if(reader && site.saveVisit?.(state))return;
    history.replaceState({...history.state,...state},'');
  });
  const stack = trail().filter(path => {
    if (path.split(/[?#]/)[0] !== 'course.html') return true;
    const courseId = new URL(path, location.href).searchParams.get('id');
    return !site.courses.some(c => c.isPractice && c.id === courseId);
  });
  if (stack.length) {
    const source = stack.at(-1);
    const back = document.createElement('a');
    back.className = 'study-return';
    back.href = destination(source,stack.slice(0,-1));
    const route = source.split(/[?#]/)[0];
    const title = {course:'course', courses:'course directory', story:'chapters', article:'article', atlas:'machine module', index:'home', search:'search results'};
    const previousQuery = new URL(source, location.href).searchParams;
    // The workshop also stores a numeric rod diameter offset in "rod".
    const fromRod=['map','practice'].includes(previousQuery.get('rod'));
    const fromDrive=['map','practice'].includes(previousQuery.get('drive'));
    const fromArm=['map','practice'].includes(previousQuery.get('arm'));
    const fromPath=fromArm||fromDrive||fromRod||previousQuery.has('sleeve')||previousQuery.has('conveyor');
    const origin = fromArm ?
      (previousQuery.get('arm')==='practice'?['arm practice','机械臂练习']:['arm positioning','机械臂定位']) :
      fromDrive ?
      (previousQuery.get('drive')==='practice'?['drive practice','驱动练习']:['energy and drives','能量与驱动']) :
      fromRod ?
      (previousQuery.get('rod')==='practice'?['rod practice','活塞杆练习']:['piston rod','活塞杆图解']) :
      previousQuery.has('sleeve') ?
      (previousQuery.get('sleeve')==='practice'?['sleeve practice','轴套练习']:['sleeve','轴套图解']) :
      previousQuery.get('reviewMode')==='progress'?['learning progress','学习进度']:
      previousQuery.get('reviewMode')==='session'?['full mock interview','整场模拟面审']:
      previousQuery.get('reviewMode')==='interview'?['interview review','面审薄弱题']:
      previousQuery.has('review')?['review','课程复习']:previousQuery.has('workshop')?['piston rod workshop','活塞杆工坊']:previousQuery.has('conveyor') ?
      (previousQuery.has('drill')?['speed control','反馈调速练习']:['conveyor diagram','输送机图解']) : {
      'index.html#knowledge-map':['Knowledge Map','机械知识图谱'],
      'index.html#courses':['Courses','课程面审']
    }[source];
    back.innerHTML = site.ui('← Back to ' + (origin?.[0] || title[route.split('.')[0]]),
      '← 返回' + (origin?.[1] || routes[route]));
    const wrap = main.querySelector('.page-wrap') || main;
    const toolbarBack=wrap.querySelector('.course-return');
    if(toolbarBack){
      toolbarBack.href=back.href;
      const fromTopic=route==='course.html' && previousQuery.get('id')!==id &&
        previousQuery.get('bubble')?.startsWith('1.');
      const fromCore=route==='course.html' && previousQuery.get('id')===id &&
        previousQuery.get('studio')==='explore' && previousQuery.get('panel')==='core';
      const fromAsk=route==='course.html' && studioCourses.includes(previousQuery.get('id')) &&
        previousQuery.get('panel')==='ask' && params.has('term');
      const hasStudio=studioCourses.includes(id);
      const fromStudio=route==='course.html' && !previousQuery.has('review') && previousQuery.get('id')===id &&
        hasStudio && (params.get('view')==='bubbles'||params.has('shaft'));
      const exitName=toolbarBack.querySelector('.exit-name');
      if(exitName){
        if(source==='index.html#courses' || route==='courses.html'){
          const target=new URL(back.href);
          if(route==='courses.html')target.hash='course-'+id;
          else target.searchParams.set('course',id);
          toolbarBack.href=local(target);
        }else{
          toolbarBack.classList.add('to-source');
          exitName.innerHTML=back.innerHTML;
        }
      }else if(fromStudio && toolbarBack.closest('#ma-bubbles')){
        const mode=previousQuery.get('studio');
        toolbarBack.innerHTML=mode==='explore'?site.ui('← Explore','← 知识探索'):
          mode==='speak'?site.ui('← Practice','← 面审训练'):site.ui('← Overview','← 课程全景');
      }else if((fromCore||fromAsk) && toolbarBack.closest('#ma-bubbles')){
        if(hasStudio)toolbarBack.closest('#ma-bubbles').classList.add('cnc-layer');
        toolbarBack.classList.add('from-topic');
        toolbarBack.innerHTML=fromAsk?site.ui('← Question','← 追问'):site.ui('← Core knowledge','← 核心知识');
      }else if(fromTopic && toolbarBack.closest('#ma-bubbles')){
        toolbarBack.classList.add('from-topic');
        toolbarBack.innerHTML=site.ui('← Previous question','← 上一题');
      }else if(toolbarBack.closest('.weak-review')&&
        (previousQuery.get('studio')==='speak'||previousQuery.get('panel')==='training')){
        toolbarBack.innerHTML=site.ui('← Practice','← 面审训练');
      }else if(previousQuery.get('reviewMode')==='progress'){
        toolbarBack.innerHTML=site.ui('← Progress','← 学习进度');
      }else if(previousQuery.get('reviewMode')==='interview'){
        toolbarBack.innerHTML=site.ui('← Interview review','← 面审薄弱题');
      }else if(previousQuery.get('reviewMode')==='session'){
        toolbarBack.innerHTML=site.ui('← Full mock interview','← 整场模拟面审');
      }else if(previousQuery.has('review')){
        toolbarBack.classList.add('from-review');
        toolbarBack.innerHTML=site.ui('← Review','← 课程复习');
      }else if((toolbarBack.closest('#ma-bubbles,#conveyor,#workshop,#review,.sl-path') || fromPath) && source!=='index.html#courses'){
        toolbarBack.innerHTML=back.innerHTML;
        if(fromPath)toolbarBack.classList.add('from-sleeve');
      }
      toolbarBack.classList.add('study-return');
    }else wrap.prepend(back);
  }
  const filter = main.querySelector('#course-search');
  if (filter) filter.addEventListener('input', () => updateQuery(filter.value));
  main.addEventListener('click', event => {
    const a = event.target.closest('a[href]');
    if (!a || event.defaultPrevented)return;
    if (a.matches('.study-return,.course-return')) {
      if(!event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey){
        try { sessionStorage.setItem(positionKey+':return',local(new URL(a.href))); } catch {}
      }
      return;
    }
    const path = a.getAttribute('href');
    if (!valid(path) || path.startsWith('#')) return;
    const here = new URL(location.href);
    here.searchParams.delete('via');
    // Return to the underlying diagram or exercise, with its exact parameters.
    if (a.closest('#cnc-studio :is(.concept-link,.related-topic,.related-practice)')) here.searchParams.delete('panel');
    const spot = a.closest(readingLinks + ',#oral-check,#oral-variation,#oral-trial,.speaking-entry,.followup,.question,.core-item,.article-body > section,.story-chapters a,.search-hit,.case-card a,.course-cases a');
    if (spot) here.hash = spot.matches('.core-item') ? spot.querySelector('h3').id : spot.id;
    const panel = a.closest('[data-module-panel]');
    if (panel) {
      if (!here.hash || here.hash.startsWith('#module-')) here.hash = 'module-' + panel.dataset.modulePanel;
      here.searchParams.delete('portal');
      if (a.dataset.articleId) here.searchParams.set('at',a.dataset.articleId);
      if (a.dataset.portal) {
        here.searchParams.delete('at');
        here.searchParams.delete('step');
        here.searchParams.set('portal',a.dataset.portal);
      }
    }
    if (page === 'story' && chapter && path.startsWith('story.html')) return;
    if (a.closest('.course-switch')) return;
    if (page === 'courses' && !spot && !a.matches('.review-start')) here.hash = 'course-' + new URL(a.href).searchParams.get('id');
    const source = local(here) || 'index.html';
    if (!valid(source)) return;
    // Persist native Back as well as the explicit return link, even after a reload.
    saveReadingPosition(main,source,stack);
    const previous = path;
    a.setAttribute('href',destination(path,[...stack,source].slice(-trailLimit)));
    setTimeout(() => a.setAttribute('href',previous),0);
  });
}

// Keep filtering synchronous. Coalesce only URL updates during typing and
// finish the pending edit before a result captures its return address.
export function updateQuery(value) {
  if (window.top !== window) return;
  const url = new URL(location.href);
  // A very large paste can still be searched locally, but a URL that
  // cannot be stored by the study trail would break reload and Back.
  if (value && new URLSearchParams({q:value}).toString().length <= 2000) url.searchParams.set('q',value);
  else url.searchParams.delete('q');
  url.hash = '';
  window.MechNav.replaceView(url,true);
}

export function connect(site) {
  positions(site);
  connectCases(site,id);
  if (window.top===window && site.page==='course' && site.main.querySelector('#oral-trial')) {
    connectRehearsal(site,id);
  }
  context(site);
  if (site.page === 'atlas' && site.reader) mountPortals(site);
  const position=window.top===window && returningState() || site.readingVisit || history.state;
  disclosures(site.main,position);
  site.reader?.mount();
  if(typeof position?.readingPosition!=='number')locate(site);
  if (site.reader && (['atlas','cases','article','story'].includes(site.page) ||
      trail().some(path => /^(atlas|story|article)\.html[?#]?/.test(path)))) {
    window.MechNav.labelReturn();
  }
  const y = position?.readingPosition;
  if (typeof y === 'number') restorePosition(y);
  bindJumps(site);
}
