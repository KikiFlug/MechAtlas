import {speakingDirectory, speakingCard} from './speaking.js';
import {connectCases} from './case-studies.js';
import {connectRehearsal} from './rehearsal.js';
// Positions in the sidecar are frozen independently of the bilingual teaching texts.
export const figureId = v => v.animation ? 'animation-' + v.animation :
  'fig-' + v.figure.split('/').pop().replace(/\.svg$/, '');

const params = new URLSearchParams(location.search);
const id = params.get('id');
const chapter = params.get('chapter');
const readingLinks = '.oral-links a, .study-links a, .related a, .story-courses a';
const label = (en, zh) => `<span lang="en">${en}</span> · <span lang="zh-CN">${zh}</span>`;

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
  const map = catalog.courses[id];
  const intro = main.querySelector('.level-zero');
  if (intro) intro.id = 'overview';
  if (!intro || !map) return;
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
        link.textContent = 'Explore / 图解 · ' + s.en + ' / ' + s.zh + ' ↗';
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
        link.textContent = kind + ' · ' + (section ? section.en + ' / ' + section.zh : a.titleEn + ' / ' + a.titleZh) + ' ↗';
        answers.querySelector(':scope > .followups')?.before(link);
        if (!link.isConnected) answers.append(link);
      }
    });
  });
}

function articleConnections(site) {
  const {main, courses, content, knowledge, catalog, machine, links, esc, courseUrl, articleUrl, storyUrl, story} = site;
  const article = knowledge.articles[id];
  const module = machine.topics.find(t => t.groups.some(g => g.articleIds.includes(id)));
  const back = main.querySelector('.course-switch a');
  back.href = 'atlas.html?at=' + id + '#module-' + module.id;
  back.textContent = '← 图解机械 / ' + module.en + ' · ' + module.zh;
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
  const next = links.readingPaths.flatMap(path => {
    const n = path.indexOf(id);
    return n >= 0 && path[n+1] ? [path[n+1]] : [];
  });
  const compare = links.compare.filter(pair => pair.includes(id)).flat().filter(x => x !== id);
  const groups = [
    ['Foundations','补习基础', links.foundation[id]],
    ['Next','接着读', next],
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
  const practice = [];
  for (const c of courses) {
    const cid = c.id, data = content[cid], map = catalog.courses[cid];
    if (!map) continue;
    function add(key, kind, en, zh) {
      practice.push(`<a href="${courseUrl(cid)}#${key}"><small>${esc(c.nameZh)} · ${kind}</small>${label(esc(en),esc(zh))} ↗</a>`);
    }
    data.questions.forEach((q,i) => {
      [q,...q.followUps].forEach((item,j) => {
        const ref = questionTargets(site,cid,i,j);
        if (!ref.background && ref.targets.some(a => a.split('#')[0] === id)) {
          add(ref.key, j ? 'Level 2' : 'Level 1', item.q.en, item.q.zh);
        }
      });
    });
    data.coreKnowledge.forEach((v,i) => {
      const key = map.cores[i];
      if (v.articleId === id || links.supplement[id] === cid+'#'+key) {
        add(key,'Core',v.titleEn,v.titleZh);
      }
    });
  }
  main.querySelector('.terms').insertAdjacentHTML('afterend',`
    <nav class="study-links" aria-label="学习路径">${rows}</nav>
    <details id="oral-links" class="oral-links"><summary>Explain in English / 回到口述练习与核心知识 · ${practice.length}</summary>
      ${practice.join('')}</details>`);
  for (const a of main.querySelectorAll('.related-story a')) {
    const cid = new URL(a.href).searchParams.get('chapter');
    const ch = story.chapters.find(c => c.id === cid);
    const i = ch.sections.findIndex(s => s.articleIds?.includes(id));
    if (i >= 0) a.href = storyUrl(cid) + '#' + catalog.chapters[cid][i];
  }
}

function positions(site) {
  const {main, catalog, page, pair, story} = site;
  if (page === 'course') coursePositions(site);
  if (page === 'courses') speakingDirectory(site);
  if (main.querySelector('.article-body')) {
    const ids = chapter && page === 'story' ? catalog.chapters[chapter] : catalog.articles[id];
    main.querySelectorAll('.article-body > section').forEach((s,i) => { s.id = ids[i]; });
    if (page === 'article') articleConnections(site);
    else {
      main.querySelector('.course-switch a').href = 'story.html#directory-' + chapter;
      const end = main.querySelector('.story-next:not(a)');
      if (end) end.insertAdjacentHTML('beforeend','<a class="text-link" href="story.html#directory-control">Review chapters / 回看十章 ↗</a>');
    }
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
  if (focus.tabIndex < 0) focus.tabIndex = -1;
  focus.focus({preventScroll:true});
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
    const target = at ? [...panel.querySelectorAll('.mx-lesson-link')].find(a => a.dataset.articleId === at) :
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
  'atlas.html':'图解机械','index.html':'首页','search.html':'搜索结果'
};
function valid(value) {
  return typeof value === 'string' && value.length < 2400 &&
    Object.hasOwn(routes,value.split(/[?#]/)[0]) && !/[\u0000-\u0020\\]/.test(value);
}
function local(url) { return (url.pathname.split('/').pop() || 'index.html') + url.search + url.hash; }
function trail() {
  try {
    const entries = JSON.parse(params.get('via'));
    if (Array.isArray(entries)) return entries.filter(valid).slice(-5);
  } catch { /* invalid links keep their normal fallback */ }
  return [];
}
function destination(path, stack) {
  const u = new URL(path,location.href);
  u.searchParams.delete('via');
  if (stack.length) u.searchParams.set('via',JSON.stringify(stack));
  return local(u);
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
  const stack = trail();
  if (stack.length) {
    const source = stack.at(-1);
    const back = document.createElement('a');
    back.className = 'study-return';
    back.href = destination(source,stack.slice(0,-1));
    back.textContent = '← Back / 返回' + routes[source.split(/[?#]/)[0]];
    const wrap = main.querySelector('.page-wrap') || main;
    wrap.prepend(back);
  }
  const filter = main.querySelector('#course-search');
  if (filter) filter.addEventListener('input', () => updateQuery(filter.value));
  main.addEventListener('click', event => {
    const a = event.target.closest('a[href]');
    if (!a || event.defaultPrevented || a.classList.contains('study-return')) return;
    const path = a.getAttribute('href');
    if (!valid(path) || path.startsWith('#')) return;
    const here = new URL(location.href);
    here.searchParams.delete('via');
    const spot = a.closest(readingLinks + ',#oral-check,#oral-variation,#oral-trial,.speaking-entry,.followup,.question,.core-item,.article-body > section,.story-chapters a,.search-hit,.case-card a,.course-cases a');
    if (spot) here.hash = spot.matches('.core-item') ? spot.querySelector('h3').id : spot.id;
    const panel = a.closest('[data-module-panel]');
    if (panel) {
      if (!here.hash || here.hash.startsWith('#module-')) here.hash = 'module-' + panel.dataset.modulePanel;
      if (a.dataset.articleId) here.searchParams.set('at',a.dataset.articleId);
    }
    if (page === 'story' && chapter && path.startsWith('story.html')) return;
    if (a.closest('.course-switch,.story-next')) return;
    if (page === 'courses' && !spot) here.hash = 'course-' + new URL(a.href).searchParams.get('id');
    const source = local(here) || 'index.html';
    if (!valid(source)) return;
    // Persist native Back as well as the explicit return link, even after a reload.
    const expanded = [...main.querySelectorAll('details[open][id]')].map(el => el.id);
    history.replaceState({readingPosition:scrollY,expanded},'',location.href);
    const previous = path;
    a.setAttribute('href',destination(path,[...stack,source].slice(-5)));
    setTimeout(() => a.setAttribute('href',previous),0);
  });
}

export function updateQuery(value) {
  if (window.top !== window) return;
  const url = new URL(location.href);
  if (value) url.searchParams.set('q',value); else url.searchParams.delete('q');
  url.hash = '';
  history.replaceState(null,'',url);
}

export function connect(site) {
  positions(site);
  connectCases(site,id);
  if (window.top===window && site.page==='course' && site.main.querySelector('#oral-trial')) {
    connectRehearsal(site,id);
  }
  context(site);
  for (const key of history.state?.expanded || []) {
    const el = document.getElementById(key);
    if (el?.tagName === 'DETAILS') el.open = true;
  }
  locate(site);
  const y = history.state?.readingPosition;
  if (typeof y === 'number') requestAnimationFrame(() => window.scrollTo({top:y,behavior:'instant'}));
  window.addEventListener('hashchange',() => locate(site));
}
