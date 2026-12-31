// The film's embedded lesson frames keep their original bilingual composition.
(() => {
  const header = document.getElementById('site-header');
  // The shared header is also the entry point for document navigation.
  // Prefer a single first paint for the native reveal and the matching portal.
  // A slow optional module must never hold a ready view, progress cue or error.
  const releasePaint = () => document.getElementById('route-motion')?.remove();
  if (!header || window.frameElement?.classList.contains('film-frame')) {
    releasePaint();
    return;
  }
  // Direct loads have no outgoing snapshot. A slow optional transition
  // should never delay the initial content on these pages.
  if (!document.referrer) releasePaint();
  const arrival = new AbortController();
  function interruptArrival(){
    arrival.abort();
    document.activeViewTransition?.skipTransition();
  }
  for(const event of ['pointerdown','keydown','wheel'])
    window.addEventListener(event,interruptArrival,{capture:true,passive:true,signal:arrival.signal});
  let transitions;
  import('./page-transitions.js?v=motion-1').then(module => {
    module.connect(arrival.signal.aborted);
    transitions = module;
  }).catch(error => {
    console.warn('Using native navigation', error);
  }).finally(()=>arrival.abort());
  const page = document.body.dataset.page;
  const home = page === 'home';
  // A failed deferred entry script never reaches its own error handler.
  // Check for the start signal after deferred scripts, not after data loads.
  let started=false;
  if(page!=='film')document.addEventListener('DOMContentLoaded',()=>{
    if(!started)showFailure(document.getElementById('main'),'page');
    // Some views (the home model, the reader shell) are ready before
    // their secondary imports. Only a busy view has a progress handler.
    else if(!waitTimer)releasePaint();
  },{once:true});
  const machine = page === 'atlas' && !location.hash && !new URLSearchParams(location.search).has('reading');
  const active = machine ? 'machine' : {
    course:'courses', courses:'courses', atlas:'knowledge-map', article:'knowledge-map',
    story:'knowledge-map', search:'search'
  }[page];
  const index = home ? '' : 'index.html';
  const languageButton = `<button type="button" class="reader-language">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/></svg>
    <span></span>
  </button>`;

  header.classList.add('mast','site-header');
  header.classList.toggle('over-scene',home || machine);
  header.innerHTML = `
    <a class="wordmark" href="${home?'#top':'index.html'}">
      <svg viewBox="0 0 48 34" aria-hidden="true"><path d="M0 31 12 3h8L8 31zm13 0L25 3h8L21 31zM38 3l10 28h-9l-5.5-16L27 31h-3l12-28Z"/></svg>MechAtlas
    </a>
    <nav>
      <a href="${index}#courses" data-view="courses"></a>
      <a href="${index}#knowledge-map" data-view="knowledge-map" class="machine-map-link"></a>
      <a href="atlas.html" class="machine-link">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/></svg>
        <span></span>
      </a>
      <a href="search.html" class="nav-search" aria-haspopup="dialog" aria-expanded="false" aria-controls="site-lookup"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6"/></svg></a>
      ${languageButton}
    </nav>`;
  const nav = header.querySelector('nav');
  const courses = nav.querySelector('[data-view=courses]');
  const map = nav.querySelector('[data-view=knowledge-map]');
  const model = nav.querySelector('.machine-link');
  const search = nav.querySelector('.nav-search');
  // Keep the standalone page for modified clicks and unavailable modules.
  let lookup,opening;
  search.addEventListener('click',async event=>{
    if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(opening)return;
    // A slow first import may finish after Escape, a different dialog, or a
    // camera change. Cache the module, but only honour the current click.
    const request=opening=new AbortController();
    const options={capture:true,signal:request.signal};
    const cancel=()=>{request.abort();opening=null};
    for(const name of ['pagehide','popstate','hashchange'])window.addEventListener(name,cancel,options);
    window.addEventListener('click',e=>{if(!search.contains(e.target))cancel()},options);
    window.addEventListener('keydown',e=>{
      if(e.key==='Escape'){
        e.preventDefault();
        e.stopPropagation();
        cancel();
      }else if(e.key==='Tab'||e.key==='/')cancel();
    },options);
    try{
      lookup??=Promise.all([import('./site-lookup.js?v=motion-1'),readJSON('data/courses.json')])
        .then(([module,{courses}])=>module.createSiteLookup(search,courses));
      const panel=await lookup;
      if(!request.signal.aborted)panel.open();
    }catch(error){
      if(lookup)console.warn('Search dialog unavailable',error);
      lookup=null;
      if(!request.signal.aborted)location.assign(search.href);
    }finally{
      if(opening===request)cancel();
    }
  });
  const button = nav.querySelector('button');
  button.id = machine ? 'language-toggle' : 'language';
  const current = {courses, 'knowledge-map':map, machine:model, search}[active];
  current?.setAttribute('aria-current','page');
  // Starting a native link drag cancels the press. Some engines keep :active
  // after dragend until the next click. Leave the drag itself untouched.
  header.addEventListener('dragstart',e=>e.target.closest('a')?.setAttribute('data-dragged',''));
  function resetPress(e){e.target.closest('a')?.removeAttribute('data-dragged');}
  header.addEventListener('pointerdown',resetPress);
  header.addEventListener('keydown',resetPress);
  // Reverse Tab and an on-screen keyboard can obscure a focused input on
  // either edge. Leave page position and user-controlled pinch zoom alone
  // as long as the field is visible.
  if(page==='search'||page==='course'){
    let pending;
    function revealInput(){
      const input=document.activeElement;
      if(pending||!input?.matches('#site-search,#review input[type=search]'))return;
      pending=requestAnimationFrame(()=>{
        pending=0;
        const view=window.visualViewport;
        if(input!==document.activeElement||view?.scale>1.01)return;
        const rect=input.getBoundingClientRect();
        const top=Math.max(view?.offsetTop||0,header.getBoundingClientRect().bottom);
        const bottom=view?view.offsetTop+view.height:innerHeight;
        const delta=rect.top<top+4?rect.top-top-12:rect.bottom>bottom-4?rect.bottom-bottom+12:0;
        if(delta)window.scrollBy({top:delta,behavior:'instant'});
      });
    }
    document.addEventListener('focusin',revealInput);
    window.addEventListener('resize',revealInput);
    window.visualViewport?.addEventListener('resize',revealInput);
  }
  // A new explanation can push the focused action out of the viewport.
  // Wait for the scene's own scroll reset and reveal just the obscured part.
  function focusStep(target,answer){
    if(!target)return;
    target.focus({preventScroll:true});
    if(!answer&&!target.matches(':focus-visible'))return;
    requestAnimationFrame(()=>{
      if(document.activeElement!==target)return;
      const top=header.getBoundingClientRect().bottom+10, bottom=innerHeight-12;
      const rect=target.getBoundingClientRect();
      const start=answer?.getBoundingClientRect().top??rect.top;
      const fits=rect.bottom-start<=bottom-top;
      if(answer&&!fits){
        // On a very short screen, start with the answer. Tab still reaches
        // its links and the next action in the original reading order.
        answer.tabIndex=-1;
        answer.focus({preventScroll:true});
      }
      const offset=!fits||start<top ? start-top : Math.max(0,rect.bottom-bottom);
      if(Math.abs(offset)>1)window.scrollBy({top:offset,behavior:'instant'});
    });
  }

  const key = 'preview.language';
  const description=document.querySelector('meta[data-description-zh]');
  const englishDescription=description?.content;
  let language = 'en';
  const listeners = new Set();
  function stored() {
    try { return sessionStorage.getItem(key)==='zh-CN' ? 'zh-CN' : 'en'; }
    catch { return language; }
  }
  // WebKit limits History API writes per document. Keep ordinary actions
  // synchronous, and coalesce only a burst of slider, typing or key events.
  let pendingView, viewTimer;
  const streams = new WeakMap();
  function discardView() {
    clearTimeout(viewTimer);
    pendingView = null;
  }
  function flushView() {
    const change = pendingView;
    discardView();
    if (!change || change.from !== location.href || change.to === location.href) return;
    history.replaceState(history.state,'',change.to);
    if (change.writes) {
      if (change.writes.length === 6) change.writes.shift();
      change.writes.push(performance.now());
    }
  }
  function replaceView(url, continuous=false) {
    // Each control starts independently, even when questions change rapidly.
    const stream = continuous === true ? document : continuous;
    if (stream && !streams.has(stream)) streams.set(stream,[]);
    const writes = streams.get(stream);
    pendingView = {from:location.href, to:new URL(url,location.href).href, writes};
    clearTimeout(viewTimer);
    const wait = writes?.length === 6 ? writes[0] + 1000 - performance.now() : 0;
    if (wait <= 0) flushView();
    else viewTimer = setTimeout(flushView,Math.min(180,wait));
  }
  window.addEventListener('popstate',discardView);
  window.addEventListener('pagehide',flushView);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) flushView(); });
  document.addEventListener('click',event=>{
    if (pendingView && event.target.closest('a[href],button')) flushView();
  },true);

  // Bound data waits independently of the optional visual modules. Failed
  // loads are never cached here, so a retry can use a recovered connection.
  let courseList;
  function readJSON(url) {
    if(url!=='data/courses.json')return fetchJSON(url);
    // The page and its search dialog use the same immutable source list.
    return courseList??=fetchJSON(url).catch(error=>{
      courseList=null;
      throw error;
    });
  }
  async function fetchJSON(url) {
    const response = await fetch(url,{signal:AbortSignal.timeout?.(12000)});
    if (!response.ok) throw Error(url+' '+response.status);
    const data = await response.json();
    if (!data || typeof data !== 'object' || !Object.keys(data).length) throw Error('Empty response '+url);
    if(url==='data/courses.json'&&!data.courses?.length)throw Error('Missing course list');
    return data;
  }
  // Read the directory preview alongside the controls, without waiting for their entire import tree.
  // The directory needs question labels, links and chapter relationships.
  // Keep older static copies usable if the generated projection is unavailable.
  async function readPreview(json){
    try {
      const preview=await json('data/directory-preview.json');
      const {content,catalog,machine,knowledge}=preview;
      if(!Object.keys(content||{}).length || !catalog?.courses || !machine?.topics?.length ||
         !Object.keys(knowledge?.articles||{}).length)throw Error('Incomplete directory preview');
      return preview;
    } catch(error){
      if(error.name==='TimeoutError')throw error;
      console.warn('Reading directory from full study data',error);
      const [content,catalog,machine,knowledge]=await Promise.all(
        ['course-content','concepts','machine-explorer','knowledge'].map(name=>json('data/'+name+'.json'))
      );
      return {content,catalog,machine,knowledge};
    }
  }

  const failures = {
    slow:['Still loading. You can wait or retry.','加载时间较长，可以继续等待或重试。'],
    page:['This page could not load. Check your connection and try again.','页面加载失败，请检查网络后重试。'],
    home:['The course list and map could not load.','课程目录和知识图谱未能加载。'],
    partial:['Some study activities could not load.','部分学习内容未能加载。'],
    search:['Some topics are missing from these results.','部分主题未能加载，搜索结果可能不完整。'],
    diagram:['Diagram unavailable.','图解未能加载。']
  };
  // Supplement the route's progress line for slow responses and reduced motion.
  // Keep the announcement outside the busy area and out of document flow.
  let waiting, waitTimer;
  function syncWait(){
    if(waiting && !waiting.firstElementChild)waiting.textContent=language==='zh-CN'?'正在加载…':'Loading…';
  }
  function setBusy(host,busy){
    if(!busy){
      releasePaint();
      host.removeAttribute('aria-busy');
      clearTimeout(waitTimer);
      if(waiting?.contains(document.activeElement)){
        const main=document.getElementById('main');
        main.tabIndex=-1;
        main.focus({preventScroll:true});
      }
      waiting?.remove();
      waiting=null;
      return;
    }
    if(host.hasAttribute('aria-busy'))return;
    host.setAttribute('aria-busy','true');
    waitTimer=setTimeout(()=>{
      releasePaint();
      waiting=document.createElement('div');
      waiting.dataset.routeStatus='';
      waiting.setAttribute('role','status');
      document.body.append(waiting);
      syncWait();
      // A module request can outlast the JSON timeout. Offer a way out
      // without discarding a slow response or mounting the route twice.
      waitTimer=setTimeout(()=>{
        waiting.removeAttribute('role');
        waiting.replaceChildren();
        showFailure(waiting,'slow');
      },14500);
    },500);
  }
  function showFailure(host,kind,retry) {
    releasePaint();
    const notice = document.createElement('div');
    notice.dataset.failure = kind;
    notice.setAttribute('role','status');
    const message = document.createElement(kind==='page'?'h1':'span');
    const button = document.createElement('button');
    button.type='button';
    button.dataset.retry='';
    notice.append(message,button);
    if (kind==='page') host.replaceChildren(notice);
    else host.prepend(notice);
    syncFailure(notice);
    button.addEventListener('click',async()=>{
      if (!retry) { location.reload(); return; }
      button.disabled=true;
      syncFailure(notice);
      try { await retry(); notice.remove(); }
      catch { button.disabled=false; syncFailure(notice); button.focus({preventScroll:true}); }
    });
  }
  function syncFailure(notice) {
    const zh=language==='zh-CN';
    notice.firstElementChild.textContent=failures[notice.dataset.failure][Number(zh)];
    notice.lastElementChild.textContent=notice.lastElementChild.disabled
      ? (zh?'正在重试…':'Retrying…') : (zh?'重试':'Retry');
  }
  function syncButtons(container) {
    const zh = language === 'zh-CN';
    for (const control of container.querySelectorAll('.reader-language')) {
      control.title = zh ? '切换至英文' : 'Switch to Chinese';
      control.setAttribute('aria-label',(zh ? '中文 · ' : 'EN · ') + control.title);
      control.lastElementChild.textContent = zh ? '中文' : 'EN';
    }
  }
  function labelReturn() {
    model.classList.add('atlas-return');
    model.querySelector('path').setAttribute('d','M21 12H3m7-7-7 7 7 7');
    model.title = language === 'zh-CN' ? '返回三维整机' : 'Back to 3D Machine';
    model.setAttribute('aria-label',model.title);
  }
  function render(lang) {
    language = lang;
    const zh = lang === 'zh-CN';
    document.documentElement.lang = lang;
    if(description){
      description.lang=lang;
      description.content=zh?description.dataset.descriptionZh:englishDescription;
    }
    header.querySelector('.wordmark').setAttribute('aria-label',zh ? 'MechAtlas 首页' : 'MechAtlas home');
    nav.setAttribute('aria-label',zh ? '主导航' : 'Main navigation');
    courses.textContent = zh ? '课程面审' : 'Courses';
    map.textContent = zh ? '机械知识图谱' : 'Knowledge Map';
    model.querySelector('span').textContent = zh ? '三维整机' : '3D Machine';
    if (model.classList.contains('atlas-return')) labelReturn();
    search.title = zh ? '全站搜索' : 'Search';
    search.setAttribute('aria-label',search.title);
    syncButtons(document);
    syncWait();
    document.querySelectorAll('[data-failure]').forEach(syncFailure);
    for (const update of listeners) update(lang);
  }
  render(stored());
  document.addEventListener('click',event=>{
    const control = event.target.closest('.reader-language');
    if (!control) return;
    render(language === 'en' ? 'zh-CN' : 'en');
    try { sessionStorage.setItem(key,language); } catch {}
    if (machine && event.detail) document.querySelector('#machine')?.focus({preventScroll:true});
  });
  window.addEventListener('pageshow',()=>{
    const lang = stored();
    if (language !== lang) render(lang);
  });
  window.MechNav = {
    startPage(){started=true;},
    get transitions() { return transitions; },
    languageButton, syncButtons, labelReturn, readJSON, readPreview, showFailure, replaceView, setBusy, focusStep,
    onLanguage(update) { listeners.add(update); update(language); }
  };
})();
