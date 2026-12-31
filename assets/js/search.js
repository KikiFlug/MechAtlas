import {studies, stepUrl} from './case-studies.js?v=stability-1';
import {figureId, updateQuery} from './learning.js?v=motion-1';
import {speakingPaths} from './speaking.js';

const groups = {
  bubbles:'课程气泡', concepts:'概念与术语', articles:'知识文章', questions:'自编面审练习', core:'课程核心知识',
  courses:'课程', modules:'机器模块与学习步骤', story:'机械专业主线', figures:'教学图解与动画', topics:'知识主题',
  speaking:'口述自测', variations:'口述变式追问'
};
const englishGroups = {
  bubbles:'Course topics', concepts:'Concepts and terms', articles:'Illustrated articles', questions:'Practice questions', core:'Core knowledge',
  courses:'Courses', modules:'Machine modules and steps', story:'Chapters', figures:'Diagrams and animations', topics:'Topics',
  speaking:'Speaking practice', variations:'Follow-up variations'
};
const clean = s => s.replaceAll('**','');
const normalize = s => clean(s).normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const pair = x => [x.en,x.zh];
const title = x => [x.titleEn,x.titleZh];

export function buildIndex({workshop,conveyor, bubbles, bubbleCourses, knowledge, content, catalog, machine, story, courses, links, courseUrl, articleUrl, storyUrl}) {
  const entries = [];
  let position=0;
  function add(group, href, names, texts=[], note='', aliases=[]) {
    entries.push({group, href, names, note, id:'hit-'+group+'-'+position++,
      titles:names.map(normalize), aliases:aliases.map(normalize), body:texts.map(normalize)});
  }
  for (const c of courses) {
    const data = content?.[c.id], slots = catalog.courses[c.id], url = courseUrl(c.id);
    add('courses',url,[c.nameEn,c.nameZh],data ? pair(data.overview) : [],c.credits + ' 学分');
    if (!slots) continue;
    if (!content) {
      // Keep the same return anchors before full-text search is requested.
      position+=slots.questions.flat().length+slots.cores.length;
      continue;
    }
    data.questions.forEach((q,i) => [q,...q.followUps].forEach((v,j) => {
      const number = j ? `Level 2 · ${i+1}.${j}` : `Level 1 · ${i+1}`;
      add('questions',url+'#'+slots.questions[i][j],pair(v.q),pair(v.a),[c.nameEn+' · '+number, c.nameZh+' · '+number.replace('Level 1','一级追问').replace('Level 2','二级追问')]);
    }));
    data.coreKnowledge.forEach((v,i) => add('core',url+'#'+slots.cores[i],title(v),
      [...v.paragraphs,v.answer].flatMap(pair),[c.nameEn+' · Core '+(i+1), c.nameZh+' · 核心知识 '+(i+1)]));
  }
  if(!content)return entries;
  function conceptEntry(term, {article,section}) {
    const a = knowledge.articles[article];
    const note = title(a);
    add('concepts',articleUrl(article)+(section ? '#'+section : ''),pair(term),[],
      term.status === 'conflict' ? [note[0]+' · Under review',note[1]+' · 译名待审核'] : note,term.aliases);
  }
  for (const term of catalog.concepts) conceptEntry(term,term.locations[0]);
  for (const [id,a] of Object.entries(knowledge.articles)) {
    const url = articleUrl(id);
    add('articles',url,title(a),[],pair(knowledge.topics.find(t => t.id === a.topicId)),a.terms.flatMap(pair));
    a.sections.forEach((s,i) => add('articles',url+'#'+catalog.articles[id][i],pair(s),s.paragraphs.flatMap(pair),title(a)));
    for (const v of a.visuals) {
      const kind = v.animation ? ['Animation','动画'] : ['Figure','图解'];
      add('figures',url+'#'+figureId(v),pair(v.caption),[v.alt,v.note].filter(Boolean).flatMap(pair),[a.titleEn+' · '+kind[0],a.titleZh+' · '+kind[1]]);
    }
  }
  add('story','story.html#story-intro',pair(story.title),story.intro.flatMap(pair));
  for (const ch of story.chapters) {
    const url = storyUrl(ch.id);
    add('story',url,pair(ch.title),[ch.preview,ch.transition].flatMap(pair));
    ch.sections.forEach((s,i) => add('story',url+'#'+catalog.chapters[ch.id][i],
      pair(s.title),s.paragraphs.flatMap(pair),pair(ch.title)));
  }
  for (const m of machine.topics) {
    add('modules','atlas.html#module-'+m.id,pair(m),[m.intro,m.next,m.scene.summary,...m.scene.keywords].flatMap(pair));
    m.groups.forEach((g,i) => add('modules',`atlas.html?step=${i+1}#module-${m.id}`,pair(g.title),pair(g.text),pair(m)));
  }
  for (const t of knowledge.topics) add('topics','atlas.html#'+t.id,pair(t));
  for (const item of studies(links)) {
    add('articles',stepUrl({articleUrl},item.steps[0]),pair(item),pair(item.problem),
      ['Case study','跨课程案例'],[...item.aliases,'跨课案例','跨课程案例','case studies','case study']);
    for (const step of item.steps) {
      add('articles',stepUrl({articleUrl},step),pair(step),pair(step.bridge),pair(item));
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
        [c.nameEn,c.nameZh,...pair(step.meaning)],[c.nameEn+' · '+path.title.en, c.nameZh+' · '+path.title.zh].map(text=>text+' · '+(i+1)+'/'+path.steps.length),
        ['口述自测','speaking practice',...pair(step.exercise.topic),...pair(path.title)]);
    }
  }
  // Append after the original hits so existing search return anchors remain stable.
  for (const path of speakingPaths(links)) {
    for (const step of path.steps) {
      if (!step.variation) continue;
      const c = courses.find(course => course.id === step.course);
      add('variations',courseUrl(step.course)+'#oral-variation',pair(step.variation.prompt),
        [c.nameEn,c.nameZh,...pair(step.exercise.topic)],[c.nameEn+' · Variation',c.nameZh+' · 自编变式追问'],
        ['换个条件','变式追问','what if']);
    }
  }
  if (bubbles) {
    const base=courseUrl('mechanics-of-materials');
    add('bubbles',base+'&shaft=force',['Drive shaft practice','传动轴练习'],[],['Five steps','五步练习'],['传动轴','shaft']);
    for (const kind of ['topic','term']) {
      for (const item of bubbles[kind+'s']) {
        if (!item.id) continue;
        add('bubbles',base+'&'+kind+'='+item.id,pair(item.name),[],['Mechanics of Materials','材料力学'],
            item.id==='torque'?['转矩']:[]);
      }
    }
  }
  for(const [id,set] of Object.entries(bubbleCourses||{})){
    const course=courses.find(c=>c.id===id);
    for(const kind of ['topic','term'])for(const item of set[kind+'s']){
      const titles=pair(item.name);
      const related=kind==='topic'?content[id].coreKnowledge[item.core-1]:null;
      add('bubbles',courseUrl(id)+'&'+kind+'='+item.id,titles,
        item.questions.flatMap(q=>pair(q.question)),[course.nameEn,course.nameZh],
        related?[related.titleEn,related.titleZh]:[]);
    }
  }
  if(conveyor){
    const url=part=>conveyor.pathUrl({courseUrl},part);
    for(const part of conveyor.parts){
      add('bubbles',url(part.id),['Conveyor · '+part.name[1],'输送机 · '+part.name[0]],
        part.layers.flat(2),['Conveyor and control','输送机与控制系统'],['输送机与控制系统','conveyor control']);
    }
    add('bubbles',url('control')+'&drill=load',['Speed control practice','反馈调速练习'],[],
      ['Conveyor','输送机'],['反馈控制','闭环调速','输送机','conveyor','feedback control']);
  }
  for(const scene of workshop?.scenes||[]){
    add('bubbles',workshop.workshopUrl({courseUrl},scene.id),['Piston rod · '+scene.name[1],'活塞杆 · '+scene.name[0]],
        scene.layers.flat(2),['Piston rod workshop','活塞杆工坊'],['活塞杆工坊','piston rod workshop',...scene.aliases]);
  }
  add('speaking','course.html?review=1',['Course review','课程复习'],[],
    ['Recall and self-assessment','口述与自测'],['复习','再练','错题','review','revision']);
  return entries;
}

// Plain text matching, with English word boundaries for acronyms (rapid ≠ PID).
function matcher(word) {
  const latin = /^[a-z0-9]+$/.test(word);
  if (!latin) return text => text.includes(word);
  // Match Latin tokens at word boundaries. A long paste must not become
  // a generated regular expression. Keep prefix search for longer words.
  const letter = /[a-z0-9]/;
  return text => {
    for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word,at+1)) {
      if (at && letter.test(text[at-1])) continue;
      if (word.length > 3 || at+word.length === text.length || !letter.test(text[at+word.length])) return true;
    }
    return false;
  };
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

// A Latin match starts at a word boundary, a Han match anywhere in a run.
// The static builder uses this same partition. Other scripts and punctuation
// always use the full text, as do edits outside the initially fetched lists.
export function wordList(term){
  if(/^[a-z0-9]+$/.test(term))return term.charCodeAt(0)%6;
  if(/^\p{Script=Han}+$/u.test(term))return 'han';
  return null;
}
function partsFor(query) {
  const parts = new Set();
  if(!query)return parts; // Browse titles without loading any full-text partitions.
  for(const term of query.split(' ')){
    const list=wordList(term);
    if(list===null)return null;
    parts.add(list);
  }
  return parts;
}
export async function lookup(json, raw){
  const parts=partsFor(normalize(raw));
  if(!parts)return;
  try{
    const read=file=>json('data/reading/search-'+file+'.json');
    const [list,...terms]=await Promise.all([read('list'),...Array.from(parts,read)]);
    const {items,termGuides,version}=list;
    const strings=words=>Array.isArray(words) && words.every(t=>typeof t==='string');
    if(!items?.length || !termGuides || !version ||
       terms.some(t=>t.version!==version || t.words?.length!==items.length || !strings(t.words)))return;
    const entries=items.map(([group,href,names,note,aliases],i)=>{
      if(!Object.hasOwn(groups,group) || !/^(article|course|atlas|story)\.html([?#]|$)/.test(href) ||
         !strings(names) || names.length!==2 || !strings(aliases) ||
         (group!=='courses' && note && !strings(note)))throw Error('Invalid search record');
      return {group,href,names,note,aliases,id:'hit-'+group+'-'+i,titles:names.map(normalize),
        body:terms.map(t=>t.words[i])};
    });
    return {entries,termGuides,covers(query){
      const need=partsFor(query);
      return need && [...need].every(k=>parts.has(k));
    }};
  }catch{ /* Mixed caches or older deployments still have the original source. */ }
}

export function renderSearch(site) {
  const {main,esc,ui,renderCourseRow,courses} = site;
  const groupLabel = key => ui(englishGroups[key],groups[key]);
  let index = buildIndex(site);
  main.innerHTML = `<div class="wrap page-wrap">
    <div class="page-intro"><p class="eyebrow">${ui('SITE SEARCH','站内检索')}</p><h1>${ui('Search','全站搜索')}</h1>
    <p>${ui('Search in English or Chinese for terms, diagrams, practice questions and modules. Separate keywords with spaces.', '查找中英文术语、图解、课程练习和机器模块。多个关键词用空格分开。')}</p></div>
    <div class="search-bar"><label for="site-search">${ui('Keyword','关键词')}</label>
    <input id="site-search" type="search" placeholder="Examples: gear, pressure flow / 例如：齿轮、压力 流量" autocomplete="off">
    <span id="search-count" aria-live="polite"></span></div>
    <nav class="result-index" aria-label="搜索结果分类"></nav>
    <aside class="term-guide" hidden>
      <strong>${ui('Which meaning?','语境辨析')}</strong>
      <p lang="en"></p><p lang="zh-CN"></p>
    </aside>
    <div class="result-groups"></div></div>`;
  const input = main.querySelector('#site-search');
  const nav = main.querySelector('.result-index');
  const results = main.querySelector('.result-groups');
  const guide = main.querySelector('.term-guide');
  let guides = new Map(Object.entries(site.links.termGuides || {}));
  let waiting=!site.content,started=false,compact=site.compact,covered;
  // Browsing course names does not need every article or practice problem.
  // A single request group serves rapid edits, including composition input.
  function offerRetry(){
    window.MechNav.showFailure(main,'search',async()=>{
      // Keep the actual input, including queries too long to store in the URL.
      waiting=true;
      started=true;
      update();
      await fetchIndex();
      input.focus();
    });
  }
  function loadIndex(){
    if(!waiting||started)return;
    started=true;
    fetchIndex().catch(offerRetry);
  }
  async function fetchIndex(){
    try{
      const pending=compact;
      compact=null;
      if(pending){
        const fast=await pending;
        if(fast && fast.covers(normalize(input.value))){
          index=fast.entries;
          guides=new Map(Object.entries(fast.termGuides));
          covered=fast.covers;
          return;
        }
      }
      const data=await site.loadSearch();
      index=buildIndex({...site,...data});
      guides=new Map(Object.entries(data.links.termGuides||{}));
      if(data.partial)throw Error('Incomplete search index');
    }finally{
      waiting=false;
      results.removeAttribute('aria-busy');
      if(input.value.trim())update();
    }
  }
  input.value = new URLSearchParams(location.search).get('q') || '';
  const sections = Object.keys(groups).map(group => {
    const section = document.createElement('section');
    section.className = 'list-section';
    section.id = 'results-'+group;
    section.innerHTML = `<div class="section-heading"><h2>${groupLabel(group)} <span class="result-count"></span></h2></div>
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
      <span>${item.note ? '<small>'+ui(...item.note)+'</small>' : ''}<strong lang="en">${en}</strong>
      <span lang="zh-CN">${zh}</span></span><span aria-hidden="true">↗</span></a>`;
  }
  // Rank the full set first. For broad queries, let the first rows paint
  // while more are added in order. A second keystroke replaces pending work.
  let timer,finish;
  function fill(ordered,progressive){
    let group=0,offset=0;
    function append(size){
      const start=performance.now();
      let limit=size;
      while(group<ordered.length && limit>0){
        const {section,hits}=ordered[group];
        const rows=hits.slice(offset,offset+limit);
        if(rows.length)section.lastElementChild.insertAdjacentHTML('beforeend',
          rows.map(({item,score})=>row(item,score)).join(''));
        offset+=rows.length;
        limit-=rows.length;
        if(offset===hits.length){group++;offset=0}
      }
      if(group<ordered.length){
        // Aim for ~9 ms of DOM work, leaving time for paint and the next
        // keystroke. Bound the estimate on coarse clocks and very slow CPUs.
        const elapsed=Math.max(1,performance.now()-start);
        const next=Math.min(360,Math.max(64,Math.round(size*9/elapsed)));
        timer=setTimeout(()=>append(next),0);
      }else{
        finish=null;
        results.removeAttribute('aria-busy');
      }
    }
    if(progressive){
      results.setAttribute('aria-busy','true');
      finish=()=>{clearTimeout(timer);append(Infinity)};
    }
    append(progressive?100:Infinity);
  }
  // A link or keyboard jump must see the final, measured row positions.
  const complete=()=>finish?.();
  input.addEventListener('blur',complete);
  nav.addEventListener('click',complete);
  window.addEventListener('hashchange',complete);
  function update() {
    if(finish){
      clearTimeout(timer);
      finish=null;
      results.removeAttribute('aria-busy');
    }
    const query = normalize(input.value);
    if(query && covered && !covered(query)){
      index=buildIndex(site);
      covered=null;
      waiting=true;
      started=false;
    }
    if(query && waiting){
      loadIndex();
      if(!results.hasAttribute('aria-busy')){
        results.setAttribute('aria-busy','true');
        results.replaceChildren();
        nav.replaceChildren();
        main.querySelector('#search-count').innerHTML=ui('Searching…','正在搜索…');
      }
      return;
    }
    results.removeAttribute('aria-busy');
    const note = guides.get(query);
    guide.hidden = !note;
    guide.querySelector('[lang="en"]').textContent = note?.en || '';
    guide.querySelector('[lang="zh-CN"]').textContent = note?.zh || '';
    const selected = rank(index,query);
    const byGroup = sections.map(({group,section}) => {
      const hits = selected.filter(h => h.item.group === group);
      section.hidden = !hits.length;
      section.querySelector('.result-count').textContent = hits.length;
      section.lastElementChild.replaceChildren();
      return {section,group,hits,count:hits.length,score:hits[0]?.score ?? 9};
    }).sort((a,b) => a.score-b.score);
    fill(byGroup,selected.length>300 && document.activeElement===input);
    results.replaceChildren(...byGroup.map(g => g.section));
    nav.innerHTML = byGroup.filter(g => g.count).map(g =>
      `<a href="#${g.section.id}">${groupLabel(g.group)} · ${g.count}</a>`).join('') ||
      `<p class="empty">${ui('No matches. Try another keyword.','没有匹配结果，请尝试其他关键词。')}</p>`;
    main.querySelector('#search-count').innerHTML = query ? ui(selected.length+' results',selected.length+' 项结果') : ui('Browse all 43 courses','浏览全部 43 门课程');
  }
  input.addEventListener('focus',loadIndex,{once:true});
  input.addEventListener('input',() => { updateQuery(input.value); update(); });
  update();
  if(site.partial)offerRetry();
}

// The header uses the same bilingual ranking, aliases and result labels as
// search.html. Keep its compact word lists local to this document.
export function panelSearch(readJSON,fullIndex){
  const files=new Map();
  function read(path){
    if(!files.has(path))files.set(path,readJSON(path).catch(error=>{
      files.delete(path);
      throw error;
    }));
    return files.get(path);
  }
  let compact,full,last;
  return async function find(value){
    const query=normalize(value);
    if(last?.query===query)return last;
    if(!full&&!compact?.covers(query))compact=await lookup(read,query);
    if(!compact&&!full)full=fullIndex().catch(error=>{full=null;throw error});
    const index=full?await full:compact;
    const ranked=query?rank(index.entries,query):index.entries.map(item=>({item,score:0}));
    last={
      query,guide:index.termGuides[query],
      hits:ranked.map(({item,score})=>({
        ...item,score,groupName:[englishGroups[item.group],groups[item.group]]
      }))
    };
    return last;
  };
}
