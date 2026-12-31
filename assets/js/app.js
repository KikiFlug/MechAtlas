(() => {
  const page = document.body.dataset.page;
  const main = document.getElementById('main');
  const params = new URLSearchParams(location.search);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reader = window.MechReader;
  window.MechNav?.startPage();
  if(!reader && !window.frameElement?.classList.contains('film-frame')){
    window.MechNav?.showFailure(main,'page');
    return;
  }
  const changeModule = reader && ((button,select) => {
    const routes = window.MechNav.transitions;
    if (routes) routes.changeModule(button,select);
    else select();
  });
  const ui = (en, zh, original = en + ' / ' + zh) => reader
    ? `<span lang="en">${esc(en)}</span><span lang="zh-CN">${esc(zh)}</span>` : esc(original);
  // Remove inline translation glosses only. Keep abbreviations and short definitions.
  const english = value => reader ? value
    .replace(/\([一-龥]+[，,] *([^()]+)\)/g, '($1)')
    .replace(/ *[（(][^()（）]*[一-龥][^()（）]*[)）]/g, '') : value;
  const chinese = value => reader ? value
    .replace(/（(?:[23]D )?[A-Za-z][A-Za-z ’/–-]*[a-z][A-Za-z ’/–-]*）/g, '')
    .replace(/（[a-z][a-z /-]+，/g, '（') : value;
  const emphasis = value => esc(value).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const pair = (en, zh, cls = '') => `<div class="pair ${cls}"><p lang="en" class="en">${emphasis(english(en))}</p><p lang="zh-CN" class="zh">${emphasis(chinese(zh))}</p></div>`;
  const courseUrl = id => `course.html?id=${encodeURIComponent(id)}`;
  const articleUrl = id => `article.html?id=${encodeURIComponent(id)}`;
  const storyUrl = id => `story.html${id ? `?chapter=${encodeURIComponent(id)}` : ''}`;

  // Only the embedded, bilingual film frames use the original header.
  if (!window.MechNav) document.getElementById('site-header').innerHTML = `<header class="site-header"><div class="wrap nav-wrap"><a class="brand" href="index.html" aria-label="MechAtlas 首页"><span class="brand-mark">M<span></span></span><span>MechAtlas<small>${ui('Mechanical English', '图解机械专业英语', '图解机械专业英语')}</small></span></a><nav aria-label="主导航">
    <a href="index.html" ${page === 'home' ? 'aria-current="page"' : ''}>${ui('Home', '首页', '首页')}</a>
    <a href="courses.html" ${page === 'courses' || page === 'course' ? 'aria-current="page"' : ''}>${ui('Courses', '课程面审', '课程面审')}</a>
    <a href="atlas.html" ${page === 'atlas' || page === 'cases' || page === 'article' || page === 'story' ? 'aria-current="page"' : ''}>${ui('3D Machine', '三维整机', '三维整机')}</a>
    <a class="nav-search" href="search.html" aria-label="全站搜索" title="全站搜索" ${page === 'search' ? 'aria-current="page"' : ''}></a>
  </nav></div></header>`;
  const footer = `<footer class="site-footer"><div class="wrap footer-inner"><div><strong>MechAtlas</strong><p>${ui('Understand mechanics. Explain it in English.', '理解机械知识，用英语表达。', '理解机械知识，用英语表达。')}</p></div><p>${ui('These lessons cover general principles. The practice questions are original exercises, not actual APS interview questions.', '课程讲解采用通用基础知识；练习问题均为自编，不代表真实 APS 面审题目。', '课程讲解采用通用基础知识；练习问题均为自编，不代表真实 APS 面审题目。')}</p></div></footer>`;

  function renderCourseRow(course) {
    const tag = course.isPractice ? 'div' : 'a';
    const id = page === 'courses' ? ` id="course-${esc(course.id)}"` : '';
    const href = course.isPractice ? '' : ` href="${courseUrl(course.id)}"`;
    const arrow = course.isPractice ? '' : '<span class="row-arrow" aria-hidden="true">↗</span>';
    return `<${tag} class="course-row"${id}${href}>
      <span class="course-name"><strong lang="zh-CN">${esc(course.nameZh)}</strong><span lang="en">${esc(course.nameEn)}</span></span>
      <span class="course-meta"><span>${course.credits} ${ui(course.credits === 1 ? 'credit' : 'credits', '学分', '学分')}</span>${arrow}</span>
    </${tag}>`;
  }
  const renderArticleRow = article => `<a class="article-row" href="${articleUrl(article.id)}"><span><strong lang="en">${esc(article.titleEn)}</strong><span lang="zh-CN">${esc(article.titleZh)}</span></span><span aria-hidden="true">↗</span></a>`;
  const byCredit = (a, b) => b.credits - a.credits || a.sourceIndex - b.sourceIndex;

  function renderHome(courses, knowledge, machine, story) {
    const count = courses.length;
    const samples = courses.filter(c => c.contentStatus === 'complete').sort(byCredit);
    const high = courses.filter(c => !c.isPractice && c.credits >= 3).sort((a,b) => (b.contentStatus === 'complete') - (a.contentStatus === 'complete') || byCredit(a,b)).slice(0, 6);
    main.innerHTML = `<section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <p class="eyebrow" lang="en">MECHANICAL ENGINEERING · APS PREPARATION</p>
          <h1 lang="en">Understand Mechanics.<br><em>Explain It in English.</em></h1>
          <p class="hero-zh">${ui('Understand mechanics. Explain it in English.', '理解机械知识，用英语表达。', '理解机械知识，用英语表达。')}</p>
          <p class="hero-note">从课程出发，以清晰图解理解概念，<span>再用简单英语说出来。</span></p>
          <div class="hero-actions">
            <a class="button primary" href="courses.html">浏览课程目录 <span aria-hidden="true">↗</span></a>
            <a class="button secondary" href="atlas.html">进入图解机械 <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <img class="hero-bearing" src="assets/svg/interface/bearing.svg" width="640" height="420"
             alt="Exploded view of a ball bearing, cage omitted, not to scale / 球轴承分解示意，省略保持架，不按比例绘制">
      </div>
    </section><div class="wrap mx-home">${window.MechMachineExplorer.render(machine, {compact:true,knowledge,story})}</div><section class="wrap home-section"><div class="section-top"><div><p class="eyebrow">START HERE</p><h2>从一门课，进入一条知识线索</h2></div><a class="text-link" href="search.html">搜索课程与文章 ↗</a></div><div class="entry-grid"><a class="entry" href="courses.html"><span class="entry-index">${ui('01', 'COURSE')}</span><h3>课程面审准备</h3><p>先读双语概述；已建设的高学分课程还提供分层自编练习。</p><span class="entry-end">查看全部 ${count} 门课程 ↗</span></a><a class="entry" href="atlas.html"><span class="entry-index">${ui('02', 'ATLAS')}</span><h3>${ui('Atlas', '图解机械', '图解机械')}</h3><p>沿机器的十个模块，串起机械基础解释与本地图解。</p><span class="entry-end">探索 ${machine.topics.length} 个模块 ↗</span></a></div></section><section class="wrap home-section"><div class="section-top"><div><p class="eyebrow">CORE COURSES</p><h2>高学分核心课程</h2></div><p class="muted">按学分规划复习篇幅；学分不代表面审提问概率。</p></div><div class="course-list">${high.map(renderCourseRow).join('')}</div></section><section class="wrap home-section last-section"><div class="section-top"><div><p class="eyebrow">READY TO READ</p><h2>已建设课程</h2></div></div><div class="course-list">${samples.map(renderCourseRow).join('')}</div></section>`;
  }

  function renderQuestion(item, i, articles) {
    const article = articles[item.articleId];
    return `<details class="question"><summary><span class="question-number">${String(i+1).padStart(2,'0')}</span><span><small>${ui('LEVEL 1 · FOLLOW-UP', '一级追问')}</small><strong lang="en">${esc(item.q.en)}</strong><span lang="zh-CN">${esc(item.q.zh)}</span></span><span class="plus" aria-hidden="true">+</span></summary><div class="question-body"><p class="answer-label">${ui('Suggested answer','参考回答','参考回答 / Suggested answer')}</p>${pair(item.a.en,item.a.zh)}${article ? `<a class="knowledge-link" href="${articleUrl(item.articleId)}">${ui('Illustrated explanation','图解解释')} · ${ui(article.titleEn,article.titleZh)} ↗</a>` : ''}<div class="followups">${item.followUps.map((follow, j) => `<details class="followup"><summary><span class="question-number">${i+1}.${j+1}</span><span><small>${ui('LEVEL 2 · IN DEPTH', '二级追问')}</small><strong lang="en">${esc(follow.q.en)}</strong><span lang="zh-CN">${esc(follow.q.zh)}</span></span><span class="plus" aria-hidden="true">+</span></summary><div class="followup-answer"><p class="answer-label">${ui('Suggested answer','参考回答','参考回答 / Suggested answer')}</p>${pair(follow.a.en,follow.a.zh)}</div></details>`).join('')}</div></div></details>`;
  }

  function renderCoreKnowledge(item, i, articles) {
    const article = articles[item.articleId];
    return `<section class="core-item" id="core-${i+1}"><h3><span class="core-number">${String(i+1).padStart(2,'0')}</span><span lang="en">${esc(item.titleEn)}</span><span lang="zh-CN">${esc(item.titleZh)}</span></h3>${item.paragraphs.map(p => pair(p.en,p.zh)).join('')}<div class="core-answer"><p class="answer-label">${ui('Suggested oral answer','口头参考表达','口头参考表达 / Suggested oral answer')}</p>${pair(item.answer.en,item.answer.zh)}</div>${article ? `<a class="knowledge-link" href="${articleUrl(item.articleId)}">${ui('Illustrated explanation','图解串讲')} · ${ui(article.titleEn,article.titleZh)} ↗</a>` : ''}</section>`;
  }

  function renderCourse(courses, content, articles) {
    const id = params.get('id'); const c = courses.find(x => x.id === id);
    if (!c) return notFound('找不到这门课程', '返回课程目录', 'courses.html');
    document.title = `${c.nameZh} · MechAtlas`;
    const ordered = courses.filter(x => !x.isPractice).sort(byCredit);
    const index = ordered.findIndex(x => x.id === id);
    const switcher = `<div class="course-switch"><a href="courses.html">${ui('← All courses', '← 全部课程', '← 全部课程')}</a><div>${index > 0 ? `<a href="${courseUrl(ordered[index-1].id)}">${ui('← Previous course', '← 上一门', '← 上一门')}</a>` : ''}${index < ordered.length-1 ? `<a href="${courseUrl(ordered[index+1].id)}">${ui('Next course →', '下一门 →', '下一门 →')}</a>` : ''}</div></div>`;
    const intro = `<div class="page-intro course-intro"><p class="eyebrow">${ui('COURSE','课程','COURSE')} ${String(index+1).padStart(2,'0')} / ${ordered.length}</p>${reader ? `<h1>${ui(c.nameEn, c.nameZh)}</h1>` : `<h1>${esc(c.nameZh)}</h1><p class="title-en" lang="en">${esc(c.nameEn)}</p>`}<div class="title-meta"><span>${c.credits} ${ui(c.credits === 1 ? 'credit' : 'credits', '学分', '学分 / Credits')}</span></div></div>`;
    const data = content[id];
    if (!data || c.contentStatus !== 'complete') {
      main.innerHTML = `<div class="wrap page-wrap narrow">${switcher}${intro}<div class="pending-note">${pair('Course content is under construction.','课程内容待建设。')}</div></div>`;
      return;
    }
    main.innerHTML = `<div class="wrap page-wrap narrow">${switcher}${intro}<div class="notice">${ui(data.questions?.length ? 'These are original practice questions, not actual APS interview questions.' : 'Only an overview is provided under the one-credit rule.', data.questions?.length ? '以下问答为自编练习，不代表真实 APS 面审题目。' : '本课程按1学分规则仅提供双语概述。')} ${ui('The material covers general principles and does not represent the actual syllabus.', '内容选取学科通用基础，不代表学校实际教学大纲。')}</div><section class="level-zero"><p class="eyebrow">${ui('LEVEL 0 · COURSE OVERVIEW', '课程概述')}</p>${pair(data.overview.en,data.overview.zh,'overview')}</section>${data.questions?.length ? `<section class="question-section"><div class="section-heading"><h2>${ui('Follow-up questions', '从概述继续追问', '从概述继续追问')}</h2><p>${ui('Level 1 follows the overview. Level 2 builds on the answers.', '一级直接追问 · 二级基于回答深入追问', 'Level 1 直接追问 · Level 2 基于回答深入追问')}</p></div>${data.questions.map((x,i) => renderQuestion(x,i,articles)).join('')}</section>` : ''}${data.coreKnowledge?.length ? `<section class="core-section"><p class="eyebrow">${ui('CORE KNOWLEDGE', '课程核心知识')}</p><h2>${ui('Core knowledge', '课程核心知识', '课程核心知识')}</h2><p class="core-lead">${ui('Explore core concepts beyond the overview. Each section includes a short sample answer.', '补充课程概述之外的本科核心概念；每节附简洁双语口头表达。', '补充课程概述之外的本科核心概念；每节附简洁双语口头表达。')}</p><nav class="core-nav" aria-label="课程核心知识">${data.coreKnowledge.map((item,i) => `<a href="#core-${i+1}"><span lang="zh-CN">${esc(item.titleZh)}</span> <span lang="en">${esc(item.titleEn)}</span></a>`).join('')}</nav>${data.coreKnowledge.map((item,i) => renderCoreKnowledge(item,i,articles)).join('')}</section>` : ''}${data.articleIds?.length ? `<section class="related"><p class="eyebrow">${ui('RELATED KNOWLEDGE', '关联知识')}</p><h2>${ui('Explore related concepts', '沿着概念继续读', '沿着概念继续读')}</h2><div class="article-list">${data.articleIds.map(id => renderArticleRow({...articles[id],id})).join('')}</div></section>` : ''}</div>`;
  }

  function renderAtlas(knowledge, machine, story) {
    // The film embeds the original module picker. Atlas readers arrive from the 3D model or a deep link.
    const showModuleNav = Boolean(window.frameElement?.classList.contains('film-frame'));
    main.innerHTML = `<div class="wrap page-wrap mx-atlas">${window.MechMachineExplorer.render(machine, {landing:true,compact:true,showModuleNav,knowledge,story})}</div>`;
  }

  // Reserve the measured viewBox before the translated SVG becomes available.
  const tallFigures=new Set(['bending-torsion','fatigue-failure','friction-wear-lubrication','load-deformation',
    'mechanical-connections','power-transmission','strength-stiffness-stability','stress-strain-curve']);
  function renderVisual(v) {
    if (v.type === 'animation') return `<figure class="diagram teaching-animation" data-animation="${esc(v.animation)}"><div class="animation-stage" role="img" aria-label="${esc(v.caption.en)} / ${esc(v.caption.zh)}"></div><div class="animation-controls"><button type="button" data-action="play">${ui('Play', '播放')}</button><button type="button" data-action="pause" disabled>${ui('Pause', '暂停')}</button><button type="button" data-action="replay">${ui('Replay', '重播')}</button><span class="animation-state" aria-live="polite">Ready / 就绪</span></div><figcaption>${pair(v.caption.en,v.caption.zh)}${pair(v.note.en,v.note.zh)}</figcaption></figure>`;
    return `<figure class="diagram"><div class="diagram-scroll"><img ${reader?'data-source':'src'}="${esc(v.figure)}" alt="${esc(v.alt.en)} / ${esc(v.alt.zh)}" width="760" height="${tallFigures.has(v.figure.split('/').pop().replace(/\.svg$/,''))?420:410}"></div><figcaption>${pair(v.caption.en,v.caption.zh)}</figcaption></figure>`;
  }

  function renderArticle(courses, knowledge) {
    const id = params.get('id'); const a = Object.hasOwn(knowledge.articles,id) && knowledge.articles[id];
    if (!a) return notFound('找不到这篇文章', '返回三维整机', 'atlas.html');
    document.title = `${a.titleZh} · MechAtlas`;
    const visuals = a.visuals || [];
    const at = (section, paragraph) => visuals.filter(v => v.section === section && v.afterParagraph === paragraph).map(renderVisual).join('');
    main.innerHTML = `<div class="wrap page-wrap article-wrap"><header class="page-intro article-intro"><p class="eyebrow">${ui('ILLUSTRATED ARTICLE', '图解文章')}</p>${reader ? `<h1>${ui(a.titleEn, a.titleZh)}</h1>` : `<h1 lang="en">${esc(a.titleEn)}</h1><p class="title-zh" lang="zh-CN">${esc(a.titleZh)}</p>`}</header><article class="article-body">${a.sections.map((s,si) => `<section><h2><span lang="en">${esc(s.en)}</span><span lang="zh-CN">${esc(s.zh)}</span></h2>${s.paragraphs.map((p,pi) => pair(p.en,p.zh)+at(si,pi)).join('')}</section>`).join('')}</article><section class="terms"><p class="eyebrow">${ui('KEY TERMS', '核心术语')}</p><div>${a.terms.map(t => `<span><strong lang="en">${esc(t.en)}</strong><span lang="zh-CN">${esc(t.zh)}</span></span>`).join('')}</div></section>${a.relatedArticleIds?.length ? `<section class="related related-articles"><p class="eyebrow">${ui('RELATED ARTICLES', '关联图解')}</p><h2>${ui('Continue reading', '继续阅读')}</h2><div class="article-list">${a.relatedArticleIds.map(id => renderArticleRow({...knowledge.articles[id],id})).join('')}</div></section>` : ''}<section class="related"><p class="eyebrow">${ui('RELATED COURSES', '关联课程')}</p><h2>${ui('Back to courses', '回到课程', '回到课程')}</h2><div class="course-list">${a.courseIds.map(cid => renderCourseRow(courses.find(c => c.id === cid))).join('')}</div></section></div>`;
    if (window.MechAnimations) window.MechAnimations.mount(main);
    else if(reader && main.querySelector('.teaching-animation')){
      partial=true;
      main.querySelectorAll('.animation-controls button').forEach(button=>{button.disabled=true});
    }
  }

  function renderStory(courses, knowledge, story, machine) {
    const selected = params.get('chapter');
    const chapter = story.chapters.find(c => c.id === selected);
    if (selected && !chapter) return notFound('找不到这一章', '返回主线目录', 'story.html');
    document.title = `${chapter ? chapter.title.zh : story.title.zh} · MechAtlas`;
    const menu = `<nav class="story-chapters" aria-label="机械专业主线章节">${story.chapters.map((c,i) => `<a href="${storyUrl(c.id)}" ${c.id === selected ? 'aria-current="page"' : ''}><span>${String(i+1).padStart(2,'0')}</span><strong lang="en">${esc(c.title.en)}</strong><span lang="zh-CN">${esc(c.title.zh)}</span><small>${c.status === 'complete' ? ui('Full chapter','完整讲解','完整讲解 / Full chapter') : c.status === 'partial' ? ui('Partly built','部分建设','部分建设 / Partly built') : ui('Preview','简短导读','简短导读 / Preview')}</small></a>`).join('')}</nav>`;
    if (!chapter) {
      main.innerHTML = `<div class="wrap page-wrap"><div class="course-switch"><a href="atlas.html">${ui('← 3D Machine', '← 三维整机', '← 三维整机')}</a></div>${window.MechMachineExplorer.render(machine, {landing:true,knowledge,story})}<details class="mx-chapter-directory"><summary>${ui('Read chapter by chapter', '按十章顺序阅读')}</summary>${menu}</details></div>`;
      window.MechMachineExplorer.mount(main, machine, changeModule);
      return;
    }
    const reading = chapter.sections ? chapter.sections.map(s => `<section><h2><span lang="en">${esc(s.title.en)}</span><span lang="zh-CN">${esc(s.title.zh)}</span></h2>${s.paragraphs.map((p,pi) => pair(p.en,p.zh)+(s.visuals || []).filter(v => v.afterParagraph === pi).map(renderVisual).join('')).join('')}${s.articleIds?.length ? `<div class="story-links">${s.articleIds.map(id => renderArticleRow({...knowledge.articles[id],id})).join('')}</div>` : ''}</section>`).join('') + (chapter.status === 'partial' ? `<div class="pending-note">${pair(chapter.pendingNote?.en || 'Detailed section views, part drawings and assembly drawings are still under construction.',chapter.pendingNote?.zh || '详细剖视、零件图与装配图仍待建设。')}</div>` : '') : `<div class="pending-note">${pair(chapter.preview.en,chapter.preview.zh)}${pair('This chapter is a preview. Detailed teaching content is still under construction.','本章目前为简短导读，详细教学内容待建设。')}</div>`;
    main.innerHTML = `<div class="wrap page-wrap article-wrap"><header class="page-intro article-intro"><p class="eyebrow">${chapter.status === 'complete' ? ui('FULL CHAPTER','完整讲解') : chapter.status === 'partial' ? ui('PARTLY BUILT','部分建设') : ui('PREVIEW','待建设')}</p>${reader ? `<h1>${ui(chapter.title.en, chapter.title.zh)}</h1>` : `<h1 lang="en">${esc(chapter.title.en)}</h1><p class="title-zh" lang="zh-CN">${esc(chapter.title.zh)}</p>`}${pair(chapter.preview.en,chapter.preview.zh)}</header><article class="article-body">${reading}</article>${chapter.articleIds?.length ? `<section class="related"><h2>${ui('Related articles', '关联文章')}</h2><div class="article-list">${chapter.articleIds.map(id => renderArticleRow({...knowledge.articles[id],id})).join('')}</div></section>` : ''}<section class="story-courses"><h2>${ui('Related courses', '相关课程')}</h2><p>${ui('These related courses come from the course list. They do not indicate the actual syllabus.', '以下为课程单中的相关课程，不表示学校实际教学章节。', '以下为课程单中的相关课程，不表示学校实际教学章节。')}</p><div class="course-list">${chapter.courseIds.map(id => renderCourseRow(courses.find(c=>c.id===id))).join('')}</div></section></div>`;
  }

  function notFound(message, label, url) {
    const messages = {'找不到这门课程':'Course not found','找不到这篇文章':'Article not found','找不到这一章':'Chapter not found',
      '返回课程目录':'Back to courses','返回三维整机':'Back to 3D Machine','返回主线目录':'Back to chapters'};
    main.innerHTML = `<div class="wrap page-wrap narrow"><h1>${ui(messages[message],message)}</h1><p><a class="text-link" href="${url}">${ui(messages[label],label)} ↗</a></p></div>`; }

  // The reading endpoints share their connector, but not every dataset.
  // Request each required file once, in parallel with optional practice material.
  const json = window.MechNav?.readJSON || (async url => {
    const response = await fetch(url);
    if (!response.ok) throw Error(url);
    return response.json();
  });
  const data = (file,...pages) => !pages.length || pages.includes(page) ? json('data/'+file+'.json') : null;
  let partial = false;
  function optional(error) {
    partial = true;
    console.warn('Optional learning content unavailable',error);
    return null;
  }
  const id = params.get('id');
  const conveyorMap = [
    'theory-of-machines-and-mechanisms','fundamentals-of-electrical-engineering',
    'fundamentals-of-control-engineering-in-mechanical-engineering','sensing-and-intelligent-testing-technology'
  ].includes(id);
  const sleeveMap = [
    'mechanical-drawing-and-digital-representation-part-i','mechanical-drawing-and-digital-representation-part-ii',
    'interchangeability-and-technical-measurement','cad-cam-technology'
  ].includes(id);
  const rodMap = ['engineering-chemistry','engineering-materials-and-forming-technology',
    'fundamentals-of-mechanical-manufacturing-technology','numerical-control-machining-processes'].includes(id);
  const driveMap = [
    'fluid-mechanics-and-fundamentals-of-thermal-engineering',
    'mechanical-electrical-and-hydraulic-transmission-and-control',
    'microcomputer-control-technology-for-electromechanical-systems','numerical-control-technology-and-systems'
  ].includes(id);
  const armMap = ['numerical-methods-and-optimization-design','robotics-technology',
    'design-of-mechatronic-mechanical-systems'].includes(id);
  const family = armMap ? 'arm' : driveMap ? 'drive' : rodMap ? 'rod' :
    sleeveMap ? 'sleeve' : conveyorMap ? 'conveyor' :
    ['mechanics-of-materials','theoretical-mechanics','mechanical-design'].includes(id) ? 'shaft' : null;
  const visual = reader && page==='course' && family;
  const notes = params.get('view') === 'notes' || (location.hash && location.hash !== '#main');
  const reviewing=reader && page==='course' && params.get('review')==='1';
  // These scenes contain their own explanations and diagrams. Fetch the full
  // reader only when opened, or when the visual lesson needs a fallback.
  const mapOnly=visual && !notes && !reviewing;
  // Old topic, term, bubble and drive bookmarks keep their original player.
  const cncId='numerical-control-technology-and-systems';
  const materials=id==='mechanics-of-materials';
  const connected=['mechanical-design','theory-of-machines-and-mechanisms',
    'fundamentals-of-control-engineering-in-mechanical-engineering'].includes(id);
  const production=['theoretical-mechanics','engineering-materials-and-forming-technology',
    'fundamentals-of-mechanical-manufacturing-technology'].includes(id);
  const signals=['fundamentals-of-electrical-engineering','sensing-and-intelligent-testing-technology',
    'microcomputer-control-technology-for-electromechanical-systems'].includes(id);
  const handling=['fluid-mechanics-and-fundamentals-of-thermal-engineering',
    'mechanical-electrical-and-hydraulic-transmission-and-control','design-of-mechatronic-mechanical-systems'].includes(id);
  const cell=['numerical-methods-and-optimization-design','robotics-technology',
    'numerical-control-machining-processes','engineering-chemistry'].includes(id);
  const hasStudio=materials||id===cncId||connected||production||signals||handling||sleeveMap||cell;
  const studio=mapOnly && hasStudio && !['topic','term','bubble','drive','rod','arm','sleeve','view','conveyor','workshop','shaft']
    .some(key=>params.has(key));
  async function loadTopics(){
    if(studio){
      try{
        // Start the shared player alongside each entry. A failed modulepreload
        // can outlive a reload in WebKit. Join normal imports in the same batch.
        const player=import('./cnc-studio/studio.js?v=19');
        if(connected||production||signals||handling||sleeveMap||cell){
          const [module,sets,notes,shared]=await Promise.all([
            cell?import('./cnc-studio/cell.js?v=19'):
            sleeveMap?import('./cnc-studio/drawing.js?v=19'):
            handling?import('./cnc-studio/handling.js?v=19'):
            signals?import('./cnc-studio/signals.js?v=19'):
            production?import('./cnc-studio/production.js?v=19'):import('./cnc-studio/connected.js?v=19'),
            data(family+'-courses'),
            data('reading/notes-'+family).catch(()=>data('course-content')),
            family==='shaft' && data('materials-bubbles'),player
          ]);
          const model=sets[id];
          if(shared)model.terms=[...shared.terms.filter(term=>!term.localOnly),...model.terms];
          if(module.accepts(id,model,notes[id]))return {bubbles:module,sets,notes:notes[id]};
        }else if(materials){
          const [module,model,notes]=await Promise.all([
            import('./cnc-studio/materials.js?v=19'),data('materials-bubbles'),
            data('reading/notes-shaft').catch(()=>data('course-content')),player
          ]);
          if(model.topics?.length===16 && notes[id]?.questions?.length===5 && notes[id]?.coreKnowledge?.length===11)
            return {bubbles:module,sets:{[id]:model},notes:notes[id]};
        }else{
          const [module,sets,notes]=await Promise.all([
            import('./cnc-studio/numerical-control.js'),data('drive-courses'),
            data('reading/notes-drive').catch(()=>data('course-content')),player,import('./nc-system-labs.js')
          ]);
          if(sets[id]?.topics.length===6 && notes[id]?.questions.length===3 && notes[id]?.coreKnowledge.length===6)
            return {bubbles:module,sets,notes:notes[id]};
        }
      }catch(error){ console.warn('Using the course topic map',error) }
    }
    const [bubbles,sets]=await Promise.all([
      import('./materials-bubbles.js?v=studio-9'),
      family!=='shaft' && json('data/'+family+'-courses.json?v=knowledge-closure-1')
    ]);
    if(family!=='shaft' && !sets?.[id])throw Error('Missing course map');
    return {bubbles,sets};
  }
  async function activities(onError,deck) {
    if (!reader || !['course','search'].includes(page)) return {};
    // A review needs only the names and destinations for related practice.
    const source=key=>deck?deck.then(d=>d.practice?.[key] || data(key)):data(key);
    const [workshop,conveyor] = await Promise.all([
      (!mapOnly || rodMap) && Promise.all([source('workshop'),import('./workshop-route.js')]).then(([scenes,route])=>({scenes,...route})).catch(onError),
      (!mapOnly || conveyorMap) && Promise.all([source('conveyor'),import('./conveyor-route.js')]).then(([parts,route])=>({...parts,...route})).catch(onError)
    ]);
    return {workshop,conveyor};
  }
  async function topicIndex(onError) {
    if (page !== 'search') return {};
    if(reader){
      try{
        const subset=await data('search-topics');
        if(subset.bubbles?.topics?.length && subset.bubbles.terms?.length &&
           Object.keys(subset.bubbleCourses).length && Object.values(subset.bubbleCourses)
             .every(c=>c.topics?.length && c.terms?.length))return subset;
      }catch{ /* Older or incomplete deployments still have the course files. */ }
    }
    const families = ['materials-bubbles','shaft-courses','conveyor-courses','sleeve-courses','rod-courses','drive-courses','arm-courses'];
    const [bubbles,...sets] = await Promise.all(families.map(file=>json('data/'+file+'.json?v=knowledge-closure-1').catch(onError)));
    return {bubbles,bubbleCourses:Object.assign({},...sets)};
  }
  window.MechNav?.setBusy(main,true);
  const registry=data('courses');
  const directoryModule=page==='courses'&&import('./course-directory.js?v=motion-1');
  const preview=reader&&directoryModule&&window.MechNav.readPreview(json);
  const needsLinks=mapOnly ? family==='shaft' : page!=='courses'||!reader||/^#(speaking$|path-|speak-)/.test(location.hash);
  // WebKit may already expose the destination history state in pagehide.
  // Read only the snapshot for this visit, never an earlier visit to the same URL.
  const visitsKey='mechatlas.visits:'+new URL('.',location.href).pathname;
  const entryKey=()=>window.navigation?.currentEntry?.key || location.pathname;
  const navigationType=performance.getEntriesByType('navigation')[0]?.type;
  let readingVisit,saveVisit;
  if(reader && window.top===window){
    const entries=()=>JSON.parse(sessionStorage.getItem(visitsKey)||'[]');
    if(navigationType==='reload'||(navigationType==='back_forward' && window.navigation)){
      try {
        const saved=entries().find(x=>x.key===entryKey());
        if(Number.isFinite(saved?.readingPosition)&&Array.isArray(saved.expanded))readingVisit=saved;
      }catch{ /* Native history still works without storage. */ }
    }
    saveVisit=state=>{
      const key=entryKey();
      try{
        const list=entries().filter(x=>x.key!==key).slice(-15);
        list.push({key,...state});
        sessionStorage.setItem(visitsKey,JSON.stringify(list));
        return !!window.navigation?.currentEntry;
      }catch{ /* Positions are optional. No query text or answers are stored. */ }
    };
  }
  // The input can be used while a direct query is loading. Mount complete
  // results before restoring the position of an existing history entry.
  const earlySearch=reader && page==='search' && !location.hash && !readingVisit?.readingPosition && !history.state?.readingPosition;
  const searchModule=page==='search' && import('./search.js?v=motion-1');
  const compact=earlySearch && params.get('q') &&
    searchModule.then(m=>m.lookup(json,params.get('q'))).catch(()=>null);
  let terms;
  function allTerms(){
    return terms ||= data('concepts').catch(error=>{terms=null;throw error});
  }
  async function searchMenu(){
    try{
      const [menu,{courses}]=await Promise.all([data('reading/search-menu'),registry]);
      if(courses.every(c=>{
        const slots=menu.courses[c.id];
        return c.isPractice || c.credits<=1 ||
          (slots?.questions?.every(Array.isArray) && Array.isArray(slots.cores));
      }))return menu;
    }catch{ /* Full term index includes course positions. */ }
    return allTerms();
  }
  async function courseData(){
    if(mapOnly)return null;
    if(preview)return (await preview).content;
    // Cross-course practice and review can open another course in the same
    // document. Only use the smaller set for a self-contained reader.
    if(reader && page==='course' && id && !reviewing && !params.has('workshop') && !params.has('conveyor')){
      try{
        const group=await data('reading/notes-'+(family || 'brief'));
        if(Object.hasOwn(group,id) && group[id].overview && Array.isArray(group[id].questions) &&
           Array.isArray(group[id].coreKnowledge))return group;
      }catch{ /* The full notes are the source of truth. */ }
    }
    return data('course-content','home','course','courses','search');
  }
  async function reviewData(){
    try{
      const [deck,{courses}]=await Promise.all([data('reading/review'),registry]);
      const {articles,content,links,catalog,practice}=deck;
      const labels=rows=>rows?.length && rows.every(r=>r.id && r.name?.length===2 && r.courses?.length);
      const complete=courses.every(c=>{
        if(c.isPractice)return true;
        const section=content[c.id],slots=catalog.courses[c.id];
        return section?.overview?.en && section.overview.zh &&
          section.coreKnowledge.length===(slots?.cores.length||0) &&
          section.questions.length===(slots?.questions.length||0) &&
          section.questions.every((q,i)=>q.followUps.length+1===slots.questions[i].length);
      });
      const ids=Object.keys(catalog.articles);
      if(complete && labels(practice.workshop) && labels(practice.conveyor.parts) &&
         links?.extra && links.coreSections && links.termGuides && ids.length &&
         ids.every(key=>articles[key]?.visuals?.length && articles[key].terms?.length))
        return {content,links,catalog,knowledge:{articles},practice};
    }catch{ /* Also support older, figures-only copies of the deck. */ }
    const [content,links,catalog,knowledge]=await Promise.all([
      data('course-content'),data('knowledge-links'),data('concepts'),data('knowledge')
    ]);
    return {content,links,catalog,knowledge};
  }
  async function workshopRefs(scenes){
    try{
      const {content,articles}=await data('reading/workshop');
      const titled=item=>item?.titleEn && item.titleZh;
      if(scenes.every(s=>s.courses.every(([id,n])=>titled(content[id]?.coreKnowledge?.[n-1])) &&
         s.articles.every(id=>titled(articles[id]))))return {content,knowledge:{articles}};
    }catch{ /* The workshop links only need the original labels. */ }
    const [content,knowledge]=await Promise.all([data('course-content'),readingData()]);
    return {content,knowledge};
  }
  async function readingData(){
    if(!reader || !['course','article','atlas','story'].includes(page))
      return data('knowledge','home','course','article','atlas','story','search');
    // Headings suffice for the map, related articles and course section links.
    // A missing or out-of-sync derived file must not strand a reader.
    try{
      const index=await data('reading/index');
      if(!index.topics?.length || !index.topics.every(t=>t.articleIds.every(aid=>{
        const a=index.articles[aid];
        return a?.topicId===t.id && a.titleEn && a.titleZh && Array.isArray(a.sections);
      })))throw Error('Incomplete article index');
      if(page==='article'){
        const item=Object.hasOwn(index.articles,id) && index.articles[id];
        if(!item || !/^[a-z0-9-]+$/.test(item.topicId))return data('knowledge');
        const article=(await data('reading/'+item.topicId))[id];
        if(article?.topicId!==item.topicId || !article.terms || !article.sections?.length ||
           article.sections.length!==item.sections.length)throw Error('Incomplete article');
        index.articles[id]=article;
      }
      return index;
    }catch{
      return data('knowledge');
    }
  }
  const chapterPage=page==='story' && !!params.get('chapter');
  async function guideData(){
    if(mapOnly && family==='shaft'){
      try{
        const links=await data('reading/shaft');
        const oral=links.speakingPaths.find(p=>p.id==='shaft')?.steps.find(s=>s.course==='mechanics-of-materials');
        if(oral?.variation && (oral.exercise||links.oralTrials[oral.course]))return [null,links];
      }catch{ /* Fall back to the complete course links. */ }
    }
    if(reader && (page==='atlas'||page==='cases'||(page==='story'&&!chapterPage))){
      try{
        const {story,links}=await data('reading/guide');
        if(story?.title?.en && story.title.zh && story.chapters?.length===10 &&
           story.intro?.length && story.intro.every(p=>p.en && p.zh) &&
           story.chapters.every(c=>c.id && c.title?.zh && c.title.en && c.status) &&
           links?.caseStudies?.length && links.shaftCase?.length && links.shaftPractice)
          return [story,links];
      }catch{ /* The original chapters and references remain the fallback. */ }
    }
    return Promise.all([data('story','home','atlas','story','search'),
      needsLinks && !chapterPage ? data('knowledge-links') : {}]);
  }
  async function studyData(){
    // An earlier failed request must not mark a later search retry as partial.
    let incomplete=false;
    function onError(error){incomplete=true;return optional(error)}
    if(reviewing){
      const deck=reviewData();
      const [cards,paths]=await Promise.all([deck,activities(onError,deck)]);
      return {...cards,...paths,partial:incomplete};
    }
    const [content,knowledge,[story,links],machine,paths,index]=await Promise.all([
      courseData(),
      mapOnly?null:readingData(),
      guideData(),chapterPage?null:data('machine-explorer','home','atlas','story','search'),
      activities(onError),topicIndex(onError)
    ]);
    if(knowledge&&!Object.keys(knowledge.articles||{}).length)throw Error('Missing articles');
    return {content,knowledge,story,machine,links,...paths,...index,partial:incomplete};
  }
  async function loadSearch(){
    const [content,catalog]=await Promise.all([studyData(),allTerms()]);
    return {...content,catalog};
  }
  Promise.all([
    registry, earlySearch?{links:{}}:studyData(),
    mapOnly || reviewing || (page==='story' && !chapterPage) ? null :
      preview?preview.then(p=>p.catalog):earlySearch?searchMenu():data('concepts','course','courses','article','story','search'),
    import('./learning.js?v=motion-1'), searchModule,
    directoryModule,
    mapOnly && !params.has('conveyor') && !params.has('workshop') && loadTopics().catch(error=>({error})),
    reviewing && (params.get('reviewMode')==='progress'
      ? Promise.all([import('./cnc-studio/progress.js?v=2')])
      : params.get('reviewMode')==='session'
      ? Promise.all([import('./cnc-studio/session.js?v=3')])
      : params.get('reviewMode')==='interview'
      ? Promise.all([import('./cnc-studio/weak-review.js?v=4')])
      : Promise.all([import('./review.js?v=interview-2'),data('shaft-practice')]))
  ])
    .then(async ([source,study,catalog,learning,search,directory,topics,reviewTools]) => {
      if (!source.courses?.length) throw Error('Missing course list');
      const {content,knowledge,story,machine}=study;
      const courses = source.courses.map((c,i) => ({...c,sourceIndex:i}));
      // Retired course bookmarks open the directory without adding a history step.
      if (page === 'course' && courses.some(c => c.isPractice && c.id === params.get('id'))) {
        location.replace('courses.html');
        return;
      }
      const site = {reader, readingVisit, saveVisit, ui, main, page, courses, catalog, esc, pair,
        articleUrl, courseUrl, storyUrl, renderCourseRow, json, optional, ...study};
      if (page === 'home') renderHome(courses, knowledge, machine, story);
      else if (page === 'courses') directory.mount(site, courses.filter(c => !c.isPractice).sort(byCredit));
      else if (page === 'course') {
        async function fallback(error){
          optional(error);
          if(!site.content){
            [site.content,site.knowledge,site.catalog,site.links]=await Promise.all([
              data('course-content'),data('knowledge'),data('concepts'),data('knowledge-links')
            ]);
          }
          renderCourse(courses,site.content,site.knowledge.articles);
        }
        const cv=site.conveyor;
        const wk=site.workshop;
        if (reviewing) {
          const [review,shaft]=reviewTools;
          review.mount(site,shaft);
        } else if (wk && id===wk.workshopCourse && params.has('workshop') && !notes) {
          try {
            const [lesson,refs]=await Promise.all([
              import('./workshop.js?v=stability-1'),workshopRefs(wk.scenes)
            ]);
            lesson.mount({...site,...refs},wk.scenes);
          } catch (error) {
            await fallback(error);
          }
        } else if (cv && id===cv.controlCourse && params.has('conveyor') && !params.get('bubble')?.startsWith('2.') && !notes) {
          try {
            const lesson=await import('./conveyor.js?v=stability-1');
            lesson.mount(site,cv);
          } catch (error) {
            await fallback(error);
          }
        } else if (visual && !notes) {
          try {
            if(topics?.error)throw topics.error;
            const {bubbles,sets,notes:courseNotes}=topics || await loadTopics();
            await bubbles.mount(site, courses.find(course => course.id === id),sets,courseNotes);
          } catch (error) {
            await fallback(error);
          }
        } else {
          renderCourse(courses, content, knowledge.articles);
          if(reader && Object.hasOwn(content,id))main.querySelector('.course-intro').insertAdjacentHTML('beforeend',
            `<a class="review-entry" href="${courseUrl(id)}&amp;review=1">${ui('Review this course','复习本课')} →</a>`);
          for(const scene of wk?.scenes||[]){
            if(scene.courses.some(([course])=>course===id))main.querySelector('.course-intro').insertAdjacentHTML('beforeend',
              `<a class="wk-entry" href="${wk.workshopUrl(site,scene.id)}">${ui('Piston rod workshop','活塞杆工坊')} · ${ui(scene.name[1],scene.name[0])} →</a>`);
          }
          const related=cv?.parts.filter(v=>v.courses.some(([course])=>course===id))||[];
          for(const part of related) main.querySelector('.course-intro').insertAdjacentHTML('beforeend',
            `<a class="cv-entry" href="${cv.pathUrl(site,part.id)}">${ui('Conveyor and control','输送机与控制系统')} · ${ui(part.name[1],part.name[0])} →</a>`);
          if (visual) main.querySelector('.course-switch').insertAdjacentHTML('afterbegin',
            `<a href="${courseUrl(id)}">${hasStudio?ui('Course overview','课程全景'):ui('Topic map', '气泡全景')}</a>`);
        }
      }
      else if (page === 'atlas') renderAtlas(knowledge, machine, story);
      else if (page === 'article') renderArticle(courses, knowledge);
      else if (page === 'story') renderStory(courses, knowledge, story, machine);
      else if (page === 'search') search.renderSearch({...site,compact,loadSearch});
      if (reader && !window.MechMachineConcepts && main.querySelector('.machine-explorer')) partial=true;
      if (partial && page!=='search') window.MechNav?.showFailure(main,'partial');
      document.getElementById('site-footer').innerHTML = footer;
      if (page === 'home' || page === 'atlas') window.MechMachineExplorer.mount(main, machine, page === 'atlas' && changeModule);
      learning.connect(site);
    })
    .catch(error => {
      console.error(error);
      if (window.MechNav) window.MechNav.showFailure(main,'page');
      else main.textContent = '内容加载失败';
      reader?.mount();
    })
    .finally(()=>window.MechNav?.setBusy(main,false));
})();
