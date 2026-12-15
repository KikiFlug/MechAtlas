(() => {
  const page = document.body.dataset.page;
  const main = document.getElementById('main');
  const params = new URLSearchParams(location.search);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const emphasis = value => esc(value).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const pair = (en, zh, cls = '') => `<div class="pair ${cls}"><p lang="en" class="en">${emphasis(en)}</p><p lang="zh-CN" class="zh">${emphasis(zh)}</p></div>`;
  const courseUrl = id => `course.html?id=${encodeURIComponent(id)}`;
  const articleUrl = id => `article.html?id=${encodeURIComponent(id)}`;
  const storyUrl = id => `story.html${id ? `?chapter=${encodeURIComponent(id)}` : ''}`;
  const status = course => course.isPractice ? '依自身经历准备' : course.contentStatus === 'complete' ? '已建设' : '待建设';
  const statusClass = course => course.isPractice ? 'practice' : course.contentStatus === 'complete' ? 'complete' : 'pending';
  const badge = course => `<span class="badge ${statusClass(course)}">${status(course)}</span>`;

  document.getElementById('site-header').innerHTML = `<header class="site-header"><div class="wrap nav-wrap"><a class="brand" href="index.html" aria-label="MechAtlas 首页"><span class="brand-mark">M<span></span></span><span>MechAtlas<small>图解机械专业英语</small></span></a><nav aria-label="主导航">
    <a href="index.html" ${page === 'home' ? 'aria-current="page"' : ''}>首页</a>
    <a href="courses.html" ${page === 'courses' || page === 'course' ? 'aria-current="page"' : ''}>课程面审</a>
    <a href="atlas.html" ${page === 'atlas' || page === 'article' || page === 'story' ? 'aria-current="page"' : ''}>图解机械</a>
    <a class="nav-search" href="search.html" aria-label="全站搜索" title="全站搜索" ${page === 'search' ? 'aria-current="page"' : ''}></a>
  </nav></div></header>`;
  document.getElementById('site-footer').innerHTML = `<footer class="site-footer"><div class="wrap footer-inner"><div><strong>MechAtlas</strong><p>理解机械知识，用英语表达。</p></div><p>课程讲解采用通用基础知识；练习问题均为自编，不代表真实 APS 面审题目。</p></div></footer>`;

  const renderCourseRow = course => `<a class="course-row"${page === 'courses' ? ' id="course-' + esc(course.id) + '"' : ''} href="${courseUrl(course.id)}"><span class="course-name"><strong>${esc(course.nameZh)}</strong><span lang="en">${esc(course.nameEn)}</span></span><span class="course-meta"><span>${course.credits} 学分</span>${badge(course)}<span class="row-arrow" aria-hidden="true">↗</span></span></a>`;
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
          <p class="hero-zh">理解机械知识，用英语表达。</p>
          <p class="hero-note">从课程出发，以清晰图解理解概念，<span>再用简单英语说出来。</span></p>
          <div class="hero-actions">
            <a class="button primary" href="courses.html">浏览课程目录 <span aria-hidden="true">↗</span></a>
            <a class="button secondary" href="atlas.html">进入图解机械 <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <img class="hero-bearing" src="assets/svg/interface/bearing.svg" width="640" height="420"
             alt="Exploded view of a ball bearing, cage omitted, not to scale / 球轴承分解示意，省略保持架，不按比例绘制">
      </div>
    </section><div class="wrap mx-home">${window.MechMachineExplorer.render(machine, {compact:true,knowledge,story})}</div><section class="wrap home-section"><div class="section-top"><div><p class="eyebrow">START HERE</p><h2>从一门课，进入一条知识线索</h2></div><a class="text-link" href="search.html">搜索课程与文章 ↗</a></div><div class="entry-grid"><a class="entry" href="courses.html"><span class="entry-index">01 / COURSE</span><h3>课程面审准备</h3><p>先读双语概述；已建设的高学分课程还提供分层自编练习。</p><span class="entry-end">查看全部 ${count} 门课程 ↗</span></a><a class="entry" href="atlas.html"><span class="entry-index">02 / ATLAS</span><h3>图解机械</h3><p>沿机器的十个模块，串起机械基础解释与本地图解。</p><span class="entry-end">探索 ${machine.topics.length} 个模块 ↗</span></a></div></section><section class="wrap home-section"><div class="section-top"><div><p class="eyebrow">CORE COURSES</p><h2>高学分核心课程</h2></div><p class="muted">按学分规划复习篇幅；学分不代表面审提问概率。</p></div><div class="course-list">${high.map(renderCourseRow).join('')}</div></section><section class="wrap home-section last-section"><div class="section-top"><div><p class="eyebrow">READY TO READ</p><h2>已建设课程</h2></div></div><div class="course-list">${samples.map(renderCourseRow).join('')}</div></section>`;
  }

  function renderCourses(courses) {
    const regular = courses.filter(c => !c.isPractice).sort(byCredit);
    const practice = courses.filter(c => c.isPractice).sort((a,b) => a.sourceIndex - b.sourceIndex);
    main.innerHTML = `<div class="wrap page-wrap"><div class="page-intro"><p class="eyebrow">COURSE INTERVIEW PREPARATION</p><h1>课程目录</h1><p>完整收录 ${courses.length} 门课程。非实践课程按学分从高到低排列；实践课单独列出。非实践课程均已按学分规则建设概述；实践课按自身经历准备。</p></div><div class="search-bar"><label for="course-search">搜索课程名称 / Search courses</label><input id="course-search" type="search" placeholder="例如：材料力学 / Mechanics of Materials" autocomplete="off"><span id="course-result-count" aria-live="polite"></span></div><section class="list-section" id="regular-section"><div class="section-heading"><h2>非实践课程 <span>${regular.length}</span></h2><p>32门课程均有概述；高学分课程另有自编练习</p></div><div class="course-list" id="regular-list"></div></section><section class="list-section" id="practice-section"><div class="section-heading"><h2>实践课程 <span>${practice.length}</span></h2><p>以自身学习经历为准</p></div><div class="course-list" id="practice-list"></div></section></div>`;
    const input = document.getElementById('course-search');
    input.value = params.get('q') || '';
    const update = () => {
      const q = input.value.trim().toLocaleLowerCase();
      const match = c => `${c.nameZh} ${c.nameEn}`.toLocaleLowerCase().includes(q);
      const r = regular.filter(match), p = practice.filter(match);
      document.getElementById('regular-list').innerHTML = r.length ? r.map(renderCourseRow).join('') : '<p class="empty">没有匹配的非实践课程。</p>';
      document.getElementById('practice-list').innerHTML = p.length ? p.map(renderCourseRow).join('') : '<p class="empty">没有匹配的实践课程。</p>';
      document.getElementById('course-result-count').textContent = `${r.length + p.length} 门结果`;
    };
    input.addEventListener('input', update); update();
  }

  function renderQuestion(item, i, articles) {
    const article = articles[item.articleId];
    return `<details class="question"><summary><span class="question-number">${String(i+1).padStart(2,'0')}</span><span><small>LEVEL 1 · 直接追问</small><strong lang="en">${esc(item.q.en)}</strong><span lang="zh-CN">${esc(item.q.zh)}</span></span><span class="plus" aria-hidden="true">+</span></summary><div class="question-body"><p class="answer-label">参考回答 / Suggested answer</p>${pair(item.a.en,item.a.zh)}${article ? `<a class="knowledge-link" href="${articleUrl(item.articleId)}">图解解释 / Illustrated explanation · ${esc(article.titleEn)} / ${esc(article.titleZh)} ↗</a>` : ''}<div class="followups">${item.followUps.map((follow, j) => `<details class="followup"><summary><span class="question-number">${i+1}.${j+1}</span><span><small>LEVEL 2 · 深入追问</small><strong lang="en">${esc(follow.q.en)}</strong><span lang="zh-CN">${esc(follow.q.zh)}</span></span><span class="plus" aria-hidden="true">+</span></summary><div class="followup-answer"><p class="answer-label">参考回答 / Suggested answer</p>${pair(follow.a.en,follow.a.zh)}</div></details>`).join('')}</div></div></details>`;
  }

  function renderCoreKnowledge(item, i, articles) {
    const article = articles[item.articleId];
    return `<section class="core-item" id="core-${i+1}"><h3><span class="core-number">${String(i+1).padStart(2,'0')}</span><span lang="en">${esc(item.titleEn)}</span><span lang="zh-CN">${esc(item.titleZh)}</span></h3>${item.paragraphs.map(p => pair(p.en,p.zh)).join('')}<div class="core-answer"><p class="answer-label">口头参考表达 / Suggested oral answer</p>${pair(item.answer.en,item.answer.zh)}</div>${article ? `<a class="knowledge-link" href="${articleUrl(item.articleId)}">图解串讲 / Illustrated explanation · ${esc(article.titleEn)} / ${esc(article.titleZh)} ↗</a>` : ''}</section>`;
  }

  function renderCourse(courses, content, articles) {
    const id = params.get('id'); const c = courses.find(x => x.id === id);
    if (!c) return notFound('找不到这门课程', '返回课程目录', 'courses.html');
    document.title = `${c.nameZh} · MechAtlas`;
    const ordered = [...courses.filter(x => !x.isPractice).sort(byCredit), ...courses.filter(x => x.isPractice)];
    const index = ordered.findIndex(x => x.id === id);
    const switcher = `<div class="course-switch"><a href="courses.html">← 全部课程</a><div>${index > 0 ? `<a href="${courseUrl(ordered[index-1].id)}">← 上一门</a>` : ''}${index < ordered.length-1 ? `<a href="${courseUrl(ordered[index+1].id)}">下一门 →</a>` : ''}</div></div>`;
    const intro = `<div class="page-intro course-intro"><p class="eyebrow">COURSE ${String(index+1).padStart(2,'0')} / ${courses.length}</p><h1>${esc(c.nameZh)}</h1><p class="title-en" lang="en">${esc(c.nameEn)}</p><div class="title-meta"><span>${c.credits} 学分 / Credits</span>${!c.isPractice ? badge(c) : ''}</div></div>`;
    if (c.isPractice) {
      main.innerHTML = `<div class="wrap page-wrap narrow">${switcher}${intro}<div class="practice-note">${pair(c.experiencePrompt.en,c.experiencePrompt.zh)}</div></div>`;
      return;
    }
    const data = content[id];
    if (!data || c.contentStatus !== 'complete') {
      main.innerHTML = `<div class="wrap page-wrap narrow">${switcher}${intro}<div class="pending-note">${pair('Course content is under construction.','课程内容待建设。')}</div></div>`;
      return;
    }
    main.innerHTML = `<div class="wrap page-wrap narrow">${switcher}${intro}<div class="notice">${data.questions?.length ? '以下问答为自编练习，不代表真实 APS 面审题目。' : '本课程按1学分规则仅提供双语概述。'} 内容选取学科通用基础，不代表学校实际教学大纲。</div><section class="level-zero"><p class="eyebrow">LEVEL 0 · COURSE OVERVIEW / 课程概述</p>${pair(data.overview.en,data.overview.zh,'overview')}</section>${data.questions?.length ? `<section class="question-section"><div class="section-heading"><h2>从概述继续追问</h2><p>Level 1 直接追问 · Level 2 基于回答深入追问</p></div>${data.questions.map((x,i) => renderQuestion(x,i,articles)).join('')}</section>` : ''}${data.coreKnowledge?.length ? `<section class="core-section"><p class="eyebrow">CORE KNOWLEDGE / 课程核心知识</p><h2>课程核心知识</h2><p class="core-lead">补充课程概述之外的本科核心概念；每节附简洁双语口头表达。</p><nav class="core-nav" aria-label="课程核心知识">${data.coreKnowledge.map((item,i) => `<a href="#core-${i+1}">${esc(item.titleZh)} <span lang="en">${esc(item.titleEn)}</span></a>`).join('')}</nav>${data.coreKnowledge.map((item,i) => renderCoreKnowledge(item,i,articles)).join('')}</section>` : ''}${data.articleIds?.length ? `<section class="related"><p class="eyebrow">RELATED KNOWLEDGE / 关联知识</p><h2>沿着概念继续读</h2><div class="article-list">${data.articleIds.map(id => renderArticleRow({...articles[id],id})).join('')}</div></section>` : ''}</div>`;
  }

  function renderAtlas(knowledge, machine, story) {
    main.innerHTML = `<div class="wrap page-wrap mx-atlas">${window.MechMachineExplorer.render(machine, {landing:true,compact:true,knowledge,story})}</div>`;
  }

  function renderVisual(v) {
    if (v.type === 'animation') return `<figure class="diagram teaching-animation" data-animation="${esc(v.animation)}"><div class="animation-stage" role="img" aria-label="${esc(v.caption.en)} / ${esc(v.caption.zh)}"></div><div class="animation-controls"><button type="button" data-action="play">Play / 播放</button><button type="button" data-action="pause" disabled>Pause / 暂停</button><button type="button" data-action="replay">Replay / 重播</button><span class="animation-state" aria-live="polite">Ready / 就绪</span></div><figcaption>${pair(v.caption.en,v.caption.zh)}${pair(v.note.en,v.note.zh)}</figcaption></figure>`;
    return `<figure class="diagram"><div class="diagram-scroll"><img src="${esc(v.figure)}" alt="${esc(v.alt.en)} / ${esc(v.alt.zh)}" width="760" height="410" loading="lazy"></div><figcaption>${pair(v.caption.en,v.caption.zh)}</figcaption></figure>`;
  }

  function renderArticle(courses, knowledge, story) {
    const id = params.get('id'); const a = Object.hasOwn(knowledge.articles,id) && knowledge.articles[id];
    if (!a) return notFound('找不到这篇文章', '返回知识库', 'atlas.html');
    document.title = `${a.titleZh} · MechAtlas`;
    const topic = knowledge.topics.find(t => t.id === a.topicId);
    const storyLinks = story.chapters.filter(ch => ch.articleIds?.includes(id) || ch.sections?.some(section => section.articleIds?.includes(id)));
    const visuals = a.visuals || [];
    const at = (section, paragraph) => visuals.filter(v => v.section === section && v.afterParagraph === paragraph).map(renderVisual).join('');
    main.innerHTML = `<div class="wrap page-wrap article-wrap"><div class="course-switch"><a href="atlas.html">← 图解机械</a><span>${esc(topic.zh)}</span></div><header class="page-intro article-intro"><p class="eyebrow">ILLUSTRATED ARTICLE / 图解文章</p><h1 lang="en">${esc(a.titleEn)}</h1><p class="title-zh" lang="zh-CN">${esc(a.titleZh)}</p></header><article class="article-body">${a.sections.map((s,si) => `<section><h2><span lang="en">${esc(s.en)}</span><span lang="zh-CN">${esc(s.zh)}</span></h2>${s.paragraphs.map((p,pi) => pair(p.en,p.zh)+at(si,pi)).join('')}</section>`).join('')}</article><section class="terms"><p class="eyebrow">KEY TERMS / 核心术语</p><div>${a.terms.map(t => `<span><strong lang="en">${esc(t.en)}</strong><span lang="zh-CN">${esc(t.zh)}</span></span>`).join('')}</div></section>${a.relatedArticleIds?.length ? `<section class="related related-articles"><p class="eyebrow">RELATED ARTICLES / 关联图解</p><h2>Continue reading / 继续阅读</h2><div class="article-list">${a.relatedArticleIds.map(id => renderArticleRow({...knowledge.articles[id],id})).join('')}</div></section>` : ''}<section class="related"><p class="eyebrow">RELATED COURSES / 关联课程</p><h2>回到课程</h2><div class="course-list">${a.courseIds.map(cid => renderCourseRow(courses.find(c => c.id === cid))).join('')}</div></section>${storyLinks.length ? `<section class="related related-story"><h2>Read in context / 主线中的应用</h2>${storyLinks.map(ch => `<a class="article-row" href="${storyUrl(ch.id)}"><span><strong lang="en">${esc(ch.title.en)}</strong><span lang="zh-CN">${esc(ch.title.zh)}</span></span><span aria-hidden="true">↗</span></a>`).join('')}</section>` : ''}</div>`;
    if (window.MechAnimations) window.MechAnimations.mount(main);
  }

  function renderStory(courses, knowledge, story, machine) {
    const selected = params.get('chapter');
    const chapter = story.chapters.find(c => c.id === selected);
    if (selected && !chapter) return notFound('找不到这一章', '返回主线目录', 'story.html');
    document.title = `${chapter ? chapter.title.zh : story.title.zh} · MechAtlas`;
    const menu = `<nav class="story-chapters" aria-label="机械专业主线章节">${story.chapters.map((c,i) => `<a href="${storyUrl(c.id)}" ${c.id === selected ? 'aria-current="page"' : ''}><span>${String(i+1).padStart(2,'0')}</span><strong lang="en">${esc(c.title.en)}</strong><span lang="zh-CN">${esc(c.title.zh)}</span><small>${c.status === 'complete' ? '完整讲解 / Full chapter' : c.status === 'partial' ? '部分建设 / Partly built' : '简短导读 / Preview'}</small></a>`).join('')}</nav>`;
    if (!chapter) {
      main.innerHTML = `<div class="wrap page-wrap"><div class="course-switch"><a href="atlas.html">← 图解机械</a></div>${window.MechMachineExplorer.render(machine, {landing:true,knowledge,story})}<details class="mx-chapter-directory"><summary>Read chapter by chapter / 按十章顺序阅读</summary>${menu}</details></div>`;
      window.MechMachineExplorer.mount(main, machine);
      return;
    }
    const idx = story.chapters.indexOf(chapter);
    const reading = chapter.sections ? chapter.sections.map(s => `<section><h2><span lang="en">${esc(s.title.en)}</span><span lang="zh-CN">${esc(s.title.zh)}</span></h2>${s.paragraphs.map((p,pi) => pair(p.en,p.zh)+(s.visuals || []).filter(v => v.afterParagraph === pi).map(renderVisual).join('')).join('')}${s.articleIds?.length ? `<div class="story-links">${s.articleIds.map(id => renderArticleRow({...knowledge.articles[id],id})).join('')}</div>` : ''}</section>`).join('') + (chapter.status === 'partial' ? `<div class="pending-note">${pair(chapter.pendingNote?.en || 'Detailed section views, part drawings and assembly drawings are still under construction.',chapter.pendingNote?.zh || '详细剖视、零件图与装配图仍待建设。')}</div>` : '') : `<div class="pending-note">${pair(chapter.preview.en,chapter.preview.zh)}${pair('This chapter is a preview. Detailed teaching content is still under construction.','本章目前为简短导读，详细教学内容待建设。')}</div>`;
    main.innerHTML = `<div class="wrap page-wrap article-wrap"><div class="course-switch"><a href="story.html">← 主线目录</a><span>${String(idx+1).padStart(2,'0')} / 10</span></div><header class="page-intro article-intro"><p class="eyebrow">${chapter.status === 'complete' ? 'FULL CHAPTER / 完整讲解' : chapter.status === 'partial' ? 'PARTLY BUILT / 部分建设' : 'PREVIEW / 待建设'}</p><h1 lang="en">${esc(chapter.title.en)}</h1><p class="title-zh" lang="zh-CN">${esc(chapter.title.zh)}</p>${pair(chapter.preview.en,chapter.preview.zh)}</header><article class="article-body">${reading}</article>${chapter.articleIds?.length ? `<section class="related"><h2>Related articles / 关联文章</h2><div class="article-list">${chapter.articleIds.map(id => renderArticleRow({...knowledge.articles[id],id})).join('')}</div></section>` : ''}<section class="story-courses"><h2>Related courses / 相关课程</h2><p>以下为课程单中的相关课程，不表示学校实际教学章节。</p><div class="course-list">${chapter.courseIds.map(id => renderCourseRow(courses.find(c=>c.id===id))).join('')}</div></section>${idx < 9 ? `<a class="story-next" href="${storyUrl(story.chapters[idx+1].id)}">${pair(chapter.transition.en,chapter.transition.zh)}<strong>Next chapter / 下一章 ↗</strong></a>` : `<div class="story-next">${pair(chapter.transition.en,chapter.transition.zh)}</div>`}</div>`;
  }

  function notFound(message, label, url) { main.innerHTML = `<div class="wrap page-wrap narrow"><h1>${esc(message)}</h1><p><a class="text-link" href="${url}">${esc(label)} ↗</a></p></div>`; }

  const sources = ['data/courses.json','data/course-content.json','data/knowledge.json','data/story.json','data/machine-explorer.json','data/concepts.json','data/knowledge-links.json'];
  const json = url => fetch(url).then(r => {
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return r.json();
  });
  Promise.all([...sources.map(json), import('./learning.js'), page === 'search' && import('./search.js')])
    .then(([source, content, knowledge, story, machine, catalog, links, learning, search]) => {
      const courses = source.courses.map((c,i) => ({...c,sourceIndex:i}));
      const site = {main, page, courses, content, knowledge, story, machine, catalog, links, esc, pair, articleUrl, courseUrl, storyUrl, renderCourseRow};
      if (page === 'home') renderHome(courses, knowledge, machine, story);
      else if (page === 'courses') renderCourses(courses);
      else if (page === 'course') renderCourse(courses, content, knowledge.articles);
      else if (page === 'atlas') renderAtlas(knowledge, machine, story);
      else if (page === 'article') renderArticle(courses, knowledge, story);
      else if (page === 'story') renderStory(courses, knowledge, story, machine);
      else if (page === 'search') search.renderSearch(site);
      if (page === 'home' || page === 'atlas') window.MechMachineExplorer.mount(main, machine);
      learning.connect(site);
    })
    .catch(error => { console.error(error); main.innerHTML = `<div class="wrap page-wrap narrow"><h1>内容加载失败</h1><p>请按 README 中的命令启动本地 HTTP 服务后刷新页面。</p></div>`; });
})();
