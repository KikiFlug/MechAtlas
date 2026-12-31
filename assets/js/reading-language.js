// Use the same tab preference as the 3D viewer. Embedded film scenes keep their bilingual layout.
(() => {
  if (window.frameElement?.classList.contains('film-frame')) return;
  const root = document.documentElement;
  const nav = window.MechNav;
  if(!nav){
    document.getElementById('route-motion')?.remove();
    // This recovery path must also work when the navigation bundle itself
    // is missing. No imports or other network requests are needed to retry.
    let zh=false;
    try{zh=sessionStorage.getItem('preview.language')==='zh-CN'}catch{}
    root.lang=zh?'zh-CN':'en';
    const notice=document.createElement('div');
    notice.dataset.failure='page';
    notice.setAttribute('role','alert');
    const message=document.createElement('h1');
    message.textContent=zh?'页面未能完整加载。':'The page could not finish loading.';
    const button=document.createElement('button');
    button.type='button';
    button.dataset.retry='';
    button.textContent=zh?'重试':'Retry';
    button.addEventListener('click',()=>location.reload());
    notice.append(message,button);
    document.getElementById('main').replaceChildren(notice);
    return;
  }
  root.dataset.readingLang = root.lang;
  const button = nav.languageButton;
  const names = {
    '搜索结果分类':'Result categories', '主导航':'Main navigation', 'MechAtlas 首页':'MechAtlas home', '全站搜索':'Search',
    '学习路径':'Study paths', '跨课程案例':'Case studies', '课程核心知识':'Core knowledge',
    '机械专业主线章节':'Mechanical engineering chapters'
  };
  const attributes = ['aria-label','alt','title','placeholder'];
  function prepare(container) {
    for (const el of container.querySelectorAll('[aria-label], [alt], [title], [placeholder]')) {
      if (el.closest('.mast')) continue;
      for (const attr of attributes) {
        const value = el.getAttribute(attr);
        if (!value || el.hasAttribute('data-en-'+attr)) continue;
        const middle = value.lastIndexOf(' / ',value.search(/[一-龥]/));
        const en = names[value] || (middle > 0 ? value.slice(0, middle) : '');
        if (!en) continue;
        el.setAttribute('data-en-'+attr, en);
        el.setAttribute('data-zh-'+attr, middle > 0 ? value.slice(middle+3) : value);
      }
    }
    sync(container);
  }
  function sync(container) {
    const zh = root.lang === 'zh-CN';
    nav.syncButtons(container);
    for (const attr of attributes) {
      const key = 'data-' + (zh ? 'zh-' : 'en-') + attr;
      container.querySelectorAll('['+key+']').forEach(el => el.setAttribute(attr, el.getAttribute(key)));
    }
  }

  function updateTitle() {
    const heading = document.querySelector('main .mx-stage-copy:not([hidden]) h1') || document.querySelector('main h1');
    if (heading) document.title = heading.innerText.trim().replace(/\s+/g,' ') + ' · MechAtlas';
  }
  // Capture before navigation changes <html lang>. Dynamic lessons replace their
  // entire subtree on translation, so a saved DOM node may no longer be in the document.
  const anchors='main :is(.mx-stage,.mx-module-lead,.mx-reading-step,.mx-portals,.pair,.diagram,h1,h2,summary,.case-card,.course-row,.article-row,.study-links,.terms,.cv-range,.cv-solution,#cv-model p,.cv-loop,.words .note,.adjust,.term-links)';
  let pending;
  function readingPosition(){
    if(!window.scrollY||document.body.dataset.page==='home')return null;
    const header=document.querySelector('#site-header').getBoundingClientRect().bottom;
    const items=document.querySelectorAll(anchors);
    for(let i=0;i<items.length;i++){
      const el=items[i],rect=el.getBoundingClientRect();
      if(rect.width>1&&rect.bottom>header+8&&rect.top<innerHeight){
        return {el,index:i,top:rect.top};
      }
    }
    return null;
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('.reader-language'))pending=readingPosition();
  },true);
  function switchLanguage(lang) {
    if (lang === root.dataset.readingLang) return;
    const anchor=pending===undefined?readingPosition():pending;
    pending=undefined;
    root.lang = root.dataset.readingLang = lang;
    sync(document);
    document.dispatchEvent(new Event('readinglanguagechange'));
    updateTitle();
    if(anchor){
      const target=anchor.el.isConnected?anchor.el:document.querySelectorAll(anchors)[anchor.index];
      if(target?.getClientRects().length&&target.localName===anchor.el.localName)
        window.scrollBy({top:target.getBoundingClientRect().top-anchor.top,behavior:'instant'});
    }
  }
  let mounted = false;
  function mount() {
    if (mounted) return;
    mounted = true;
    const skip = document.querySelector('.skip');
    if (skip) skip.innerHTML = '<span lang="en">Skip to content</span><span lang="zh-CN">跳到正文</span>';
    prepare(document);
    const diagrams = document.querySelectorAll('.diagram-scroll img,.mx-stage-art img');
    if (diagrams.length) {
      // Hold the source geometry and reveal each translated SVG independently.
      window.MechReader.diagramsReady = import('./reading-diagrams.js?v=stability-1')
        .then(module => module.mountDiagrams())
        .catch(error => {
          console.warn('Using original diagrams',error);
          for (const img of diagrams) if (img.dataset.source) img.src=img.dataset.source;
          const main=document.getElementById('main');
          if(!main.querySelector('[data-failure]'))nav.showFailure(main,'partial');
        });
    }
    updateTitle();
    nav.onLanguage(switchLanguage);
  }
  window.MechReader = {mount, prepare, button, updateTitle};
})();
