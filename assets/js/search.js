import {studies, stepUrl} from './case-studies.js';
import {figureId, updateQuery} from './learning.js';
import {speakingPaths} from './speaking.js';

const groups = {
  concepts:'概念与术语', articles:'知识文章', questions:'自编面审练习', core:'课程核心知识',
  courses:'课程', modules:'机器模块与学习步骤', story:'机械专业主线', figures:'教学图解与动画', topics:'知识主题',
  speaking:'口述自测', variations:'口述变式追问'
};
const clean = s => s.replaceAll('**','');
const normalize = s => clean(s).normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const pair = x => [x.en,x.zh];
const title = x => [x.titleEn,x.titleZh];

function buildIndex({knowledge, content, catalog, machine, story, courses, links, courseUrl, articleUrl, storyUrl}) {
  const entries = [];
  function add(group, href, names, texts=[], note='', aliases=[]) {
    entries.push({group, href, names, note, id:'hit-'+group+'-'+entries.length,
      titles:names.map(normalize), aliases:aliases.map(normalize), body:texts.map(normalize)});
  }
  for (const c of courses) {
    const data = content[c.id], slots = catalog.courses[c.id], url = courseUrl(c.id);
    add('courses',url,[c.nameEn,c.nameZh],data ? pair(data.overview) : [],c.credits + ' 学分');
    if (!slots) continue;
    data.questions.forEach((q,i) => [q,...q.followUps].forEach((v,j) => {
      const number = j ? `Level 2 · ${i+1}.${j}` : `Level 1 · ${i+1}`;
      add('questions',url+'#'+slots.questions[i][j],pair(v.q),pair(v.a),c.nameZh+' / '+number);
    }));
    data.coreKnowledge.forEach((v,i) => add('core',url+'#'+slots.cores[i],title(v),
      [...v.paragraphs,v.answer].flatMap(pair),c.nameZh+' / Core '+(i+1)));
  }
  function conceptEntry(term, {article,section}) {
    const a = knowledge.articles[article];
    const note = a.titleEn+' · '+a.titleZh;
    add('concepts',articleUrl(article)+(section ? '#'+section : ''),pair(term),[],
      term.status === 'conflict' ? note+' · 译名待审核 / Under review' : note,term.aliases);
  }
  for (const term of catalog.concepts) conceptEntry(term,term.locations[0]);
  for (const [id,a] of Object.entries(knowledge.articles)) {
    const url = articleUrl(id);
    add('articles',url,title(a),[],knowledge.topics.find(t => t.id === a.topicId).zh,a.terms.flatMap(pair));
    a.sections.forEach((s,i) => add('articles',url+'#'+catalog.articles[id][i],pair(s),s.paragraphs.flatMap(pair),a.titleZh));
    for (const v of a.visuals) {
      const kind = v.animation ? 'Animation / 动画' : 'Figure / 图解';
      add('figures',url+'#'+figureId(v),pair(v.caption),[v.alt,v.note].filter(Boolean).flatMap(pair),a.titleZh+' · '+kind);
    }
  }
  add('story','story.html#story-intro',pair(story.title),story.intro.flatMap(pair));
  for (const ch of story.chapters) {
    const url = storyUrl(ch.id);
    add('story',url,pair(ch.title),[ch.preview,ch.transition].flatMap(pair));
    ch.sections.forEach((s,i) => add('story',url+'#'+catalog.chapters[ch.id][i],
      pair(s.title),s.paragraphs.flatMap(pair),ch.title.zh));
  }
  for (const m of machine.topics) {
    add('modules','atlas.html#module-'+m.id,pair(m),[m.intro,m.next,m.scene.summary,...m.scene.keywords].flatMap(pair));
    m.groups.forEach((g,i) => add('modules',`atlas.html?step=${i+1}#module-${m.id}`,pair(g.title),pair(g.text),m.zh));
  }
  for (const t of knowledge.topics) add('topics','atlas.html#'+t.id,pair(t));
  for (const item of studies(links)) {
    add('articles',stepUrl({articleUrl},item.steps[0]),pair(item),pair(item.problem),
      'Case study / 跨课程案例',[...item.aliases,'跨课案例','跨课程案例','case studies','case study']);
    for (const step of item.steps) {
      add('articles',stepUrl({articleUrl},step),pair(step),pair(step.bridge),item.en+' / '+item.zh);
    }
  }
  // Preserve existing search return IDs while exposing other subject contexts.
  for (const term of catalog.concepts) {
    for (const location of term.locations.slice(1)) conceptEntry(term,location);
  }
  for (const path of speakingPaths(links)) {
    for (const [i,step] of path.steps.entries()) {
      const c = courses.find(course => course.id === step.course);
      add('speaking',courseUrl(step.course)+'#oral-trial',pair(step.exercise.prompt),
        [c.nameEn,c.nameZh,...pair(step.meaning)],c.nameZh+' · '+path.title.zh+' · '+(i+1)+'/'+path.steps.length,
        ['口述自测','speaking practice',...pair(step.exercise.topic),...pair(path.title)]);
    }
  }
  // Append after the original hits so existing search return anchors remain stable.
  for (const path of speakingPaths(links)) {
    for (const step of path.steps) {
      if (!step.variation) continue;
      const c = courses.find(course => course.id === step.course);
      add('variations',courseUrl(step.course)+'#oral-variation',pair(step.variation.prompt),
        [c.nameEn,c.nameZh,...pair(step.exercise.topic)],c.nameZh+' · 自编变式追问',
        ['换个条件','变式追问','what if']);
    }
  }
  return entries;
}

// Plain text matching, with English word boundaries for acronyms (rapid ≠ PID).
function matcher(word) {
  const latin = /^[a-z0-9]+$/.test(word);
  if (!latin) return text => text.includes(word);
  const exactWord = new RegExp('(?:^|[^a-z0-9])'+word+'(?:$|[^a-z0-9])');
  const prefix = new RegExp('(?:^|[^a-z0-9])'+word);
  return text => exactWord.test(text) || (word.length > 3 && prefix.test(text));
}

function rank(entries,query) {
  if (!query) return entries.filter(e => e.group === 'courses').map(item => ({item,score:0}));
  const terms = [...new Set(query.split(' '))].map(matcher);
  const matches = [];
  for (const item of entries) {
    const {titles, aliases, body} = item;
    let score;
    if (titles.includes(query)) score = 0;
    else if (aliases.includes(query)) score = 1;
    else if (terms.every(test => titles.some(test))) score = 2;
    else if (terms.every(test => titles.some(test) || aliases.some(test))) score = 3;
    else if (terms.every(test => titles.some(test) || aliases.some(test) || body.some(test))) score = 4;
    else continue;
    matches.push({item,score});
  }
  return matches.sort((a,b) => a.score-b.score);
}

export function renderSearch(site) {
  const {main,esc,renderCourseRow,courses} = site;
  const index = buildIndex(site);
  main.innerHTML = `<div class="wrap page-wrap">
    <div class="page-intro"><p class="eyebrow">SITE SEARCH</p><h1>全站搜索</h1>
    <p>查找中英文术语、图解、课程练习和机器模块。多个关键词用空格分开。</p></div>
    <div class="search-bar"><label for="site-search">关键词 / Keyword</label>
    <input id="site-search" type="search" placeholder="例如：齿轮 / Gear / 压力 流量" autocomplete="off">
    <span id="search-count" aria-live="polite"></span></div>
    <nav class="result-index" aria-label="搜索结果分类"></nav>
    <aside class="term-guide" hidden>
      <strong>Which meaning? / 语境辨析</strong>
      <p lang="en"></p><p lang="zh-CN"></p>
    </aside>
    <div class="result-groups"></div></div>`;
  const input = main.querySelector('#site-search');
  const nav = main.querySelector('.result-index');
  const results = main.querySelector('.result-groups');
  const guide = main.querySelector('.term-guide');
  const guides = new Map(Object.entries(site.links.termGuides || {}));
  input.value = new URLSearchParams(location.search).get('q') || '';
  const sections = Object.keys(groups).map(group => {
    const section = document.createElement('section');
    section.className = 'list-section';
    section.id = 'results-'+group;
    section.innerHTML = `<div class="section-heading"><h2>${groups[group]} <span></span></h2></div>
      <div id="search-${group}" class="${group==='courses'?'course':'article'}-list"></div>`;
    return {group,section};
  });
  function row(item,score) {
    if (item.group === 'courses') {
      const c = courses.find(c => item.href === site.courseUrl(c.id));
      const href = score===4 ? item.href+'#overview' : item.href;
      return renderCourseRow(c).replace('class="course-row"',`id="${item.id}" class="course-row search-hit"`).replace(item.href,href);
    }
    const [en,zh] = item.names.map(s => esc(clean(s)));
    return `<a class="article-row search-hit" id="${item.id}" href="${esc(item.href)}">
      <span>${item.note ? '<small>'+esc(item.note)+'</small>' : ''}<strong lang="en">${en}</strong>
      <span lang="zh-CN">${zh}</span></span><span aria-hidden="true">↗</span></a>`;
  }
  function update() {
    const query = normalize(input.value);
    const note = guides.get(query);
    guide.hidden = !note;
    guide.querySelector('[lang="en"]').textContent = note?.en || '';
    guide.querySelector('[lang="zh-CN"]').textContent = note?.zh || '';
    const selected = rank(index,query);
    const byGroup = sections.map(({group,section}) => {
      const hits = selected.filter(h => h.item.group === group);
      section.hidden = !hits.length;
      section.querySelector('h2 span').textContent = hits.length;
      section.lastElementChild.innerHTML = hits.map(({item,score}) => row(item,score)).join('');
      return {section,group,count:hits.length,score:hits[0]?.score ?? 9};
    }).sort((a,b) => a.score-b.score);
    results.replaceChildren(...byGroup.map(g => g.section));
    nav.innerHTML = byGroup.filter(g => g.count).map(g =>
      `<a href="#${g.section.id}">${groups[g.group]} · ${g.count}</a>`).join('') ||
      '<p class="empty">没有匹配结果，请尝试其他关键词。 / No matches.</p>';
    main.querySelector('#search-count').textContent = query ? selected.length+' 项结果' : '浏览全部 43 门课程';
  }
  input.addEventListener('input',() => { updateQuery(input.value); update(); });
  update();
}
