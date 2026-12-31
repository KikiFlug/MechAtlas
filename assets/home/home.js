// The static renderer and the live model share this timeline. It must
// remain available even if the optional WebGL model fails to download.
const TAU = Math.PI * 2;
const mix = (a,b,t) => a + (b-a)*t;
const smooth = (a,b,t) => {
  const q = Math.max(0,Math.min(1,(t-a)/(b-a)));
  return q*q*(3-2*q);
};

(() => {
  if(!window.MechNav)return;
  window.MechNav.startPage();
  if(!window.MechReader||typeof createDirectory!=='function'){
    window.MechNav.showFailure(document.getElementById('main'),'page');
    return;
  }
  const $ = selector => document.querySelector(selector);
  const canvas = $('canvas[tabindex]'), scene = $('.scene'), motion = matchMedia('(prefers-reduced-motion: reduce)');
  const callout = $('.callout');
  const mast=$('#site-header'), slogan=$('.slogan');
  const still=$('.still'),shade=$('.shade'),captions=$('.routes');
  const backup=$('#static-parts'),solos=backup.content.querySelectorAll('.solo');
  let framing;
  const parts = [
    null,
    ['Spur gear','直齿圆柱齿轮','Its teeth transfer motion and torque to another gear.','轮齿把运动和转矩传给另一个齿轮。'],
    ['Shaft','轴','It carries rotating parts and transmits torque.','支承旋转零件并传递转矩。'],
    ['Outer ring','外圈','It fits in the housing and guides the balls.','装在轴承座内，为滚珠提供滚道。'],
    ['Inner ring','内圈','It fits on the shaft and guides the balls.','装在轴上，为滚珠提供滚道。'],
    ['Balls','滚珠','They roll between the rings and carry load.','在内外圈之间滚动并传递载荷。'],
    ['Cage','保持架','It keeps the balls apart.','使滚珠彼此隔开。'],
    ['Retaining collar','固定环','It holds the inner ring in position along the shaft.','沿轴向固定轴承内圈的位置。'],
    ['Spacer','隔圈','It sets the gap between the gear and the bearing.','确定齿轮与轴承之间的间距。'],
    ['Rear bearing','后侧轴承','It supports the other end of the shaft.','支承轴的另一端。']
  ];
  const copy = [...document.querySelectorAll('[data-zh],[data-label]')].map(el => ({
    el, en:el.dataset.label ? el.getAttribute('aria-label') : el.textContent
  }));
  let locale=0, model=null, progress=-1, target=0, lastTime=0, frame=0;
  let pinned=0, hover=0, endpoint=false, pointer=null;
  let scrollLength=0, scrollFraction=0, viewportHeight=0, keyboardIndex=0;
  const entries=[$('.course'),$('.knowledge-map')];
  const viewLinks=[...document.querySelectorAll('[data-view]')];
  const views={courses:-1,'knowledge-map':1};
  // Keep the original motion preview bookmark as an alias for the network.
  const getView=()=>location.hash==='#courses'?-1:['#knowledge-map','#atlas'].includes(location.hash)?1:0;
  const initialView=getView();
  let view=0, zoom=0, trip=null, flight=0, returnPoint=0, opener=null;
  if(initialView)window.MechNav.setBusy(scene,true);
  // Keep a position per history entry. A header link opens a new entry,
  // so it also needs the latest position for this tab and deployment.
  const homeKey='mechatlas.home:'+new URL('.',location.href).pathname;
  history.scrollRestoration='manual';
  let saved=history.state?.home;
  if(!saved){
    try { saved=JSON.parse(sessionStorage.getItem(homeKey)); } catch {}
  }
  const fraction=value=>Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
  const homePosition=()=>scrollLength ? fraction(scrollY/scrollLength) : fraction(saved?.progress);
  const remember=()=>{
    if(!guide.ready)return;
    const home={progress:view||trip?returnPoint:homePosition(),course:guide.snapshot()};
    history.replaceState({...history.state,home},'');
    try {sessionStorage.setItem(homeKey,JSON.stringify(home));} catch {}
    return home;
  };
  const guide=createDirectory(scene,()=>{
    window.MechNav.setBusy(scene,false);
    scroll(true);
    if(getView())navigate(getView(),initialView===getView());
  },saved?.course);
  function updateTitle() {
    const label=viewLinks.find(link=>views[link.dataset.view]===view);
    const title=copy.find(item=>item.el.tagName==='TITLE');
    document.title=label ? label.textContent+' · MechAtlas' : locale ? title.el.dataset.zh : title.en;
  }
  function selectLanguage(zh) {
    locale=Number(zh);
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    for (const {el,en} of copy) {
      if (el.dataset.label) el.setAttribute('aria-label',zh?el.dataset.label:en);
      else el.textContent=zh?el.dataset.zh:en;
    }
    updateTitle();
    guide.language(locale);
    updateUI();
  }
  function updateUI() {
    const inspect=pinned||hover;
    if(model && canvas.style.pointerEvents!=='none')model.draw(endpoint ? hover : inspect);
    canvas.style.cursor=hover?'pointer':'default';
    callout.hidden=!inspect||endpoint;
    if(!callout.hidden) {
      $('#part-name').textContent=parts[inspect][locale];
      $('#function').hidden=!pinned;
      $('#function').textContent=parts[inspect][locale+2];
      const [x,y]=pointer || [innerWidth*.5,innerHeight*.55];
      const w=callout.offsetWidth,h=callout.offsetHeight;
      callout.style.left=Math.max(12, x+20+w>innerWidth-10?x-w-20:x+20)+'px';
      callout.style.top=Math.max(8,Math.min(y-h*.5,innerHeight-h-12))+'px';
    }
  }
  // Scroll and module navigation draw the same scene at different scales.
  function place(raw) {
    progress=raw;
    const t=Math.min(raw*312/155,1);
    const morph=guide.ready?Math.max(0,(raw*312-173)/139):0;
    const turn=smooth(0,.29,morph);
    // Move around the outer rim before ascending. Keep labels clear of the
    // turning faces even in a tall desktop pane.
    const orbit=smooth(.183,.495,morph);
    const sweep=smooth(.014,.194,morph)*(1-smooth(.395,.593,morph));
    const title=1-smooth(.015,.25,t);
    const split=smooth(.72,.975,t);
    const style=scene.style;
    style.setProperty('--solid',1-smooth(.17,.415,morph));
    style.setProperty('--darken',.82*smooth(.1,.84,morph));
    const caption=mix(63+7.4*smooth(.01,.168,morph),framing.caption,orbit);
    captions.style.setProperty('--caption-y',caption+'%');
    const stack=guide.stacked?smooth(.34,.76,morph):0;
    captions.style.setProperty('--stack',stack*(1-Math.abs(zoom)));
    entries.forEach((entry,i)=>{
      const active=i===0?-zoom:zoom;
      const grow=Math.max(0,active);
      const pan=grow*orbit*orbit;
      const handoff=i===0 ? smooth(.19,.49,pan) : 0;
      entry.style.setProperty('--presence',(1-smooth(0,.42,-active))*(1-handoff));
      entry.style.setProperty('--caption-x',mix(26.2-18.77*sweep,50,Math.max(stack,pan))+'%');
      entry.style.setProperty('--scale',mix(1-.25*orbit-.43*sweep+.18*sweep*orbit,1.06,pan));
      entry.toggleAttribute('inert',active<0 || handoff===1);
    });
    for(const [i,solo] of solos.entries()){
      const f=i===0?-zoom:zoom;
      solo.style.setProperty('--part',Math.max(0,f));
      solo.style.setProperty('--presence',1-smooth(0,.42,-f));
    }
    slogan.style.setProperty('--title',title);
    slogan.style.setProperty('--offset',(1-title)*38+'px');
    style.setProperty('--split',split);
    captions.style.setProperty('--rise',(1-split)*38+'px');
    shade.style.setProperty('--shade',.54+.46*title);
    still.style.setProperty('--still',1-smooth(.64,.98,t));
    slogan.toggleAttribute('inert',title<.32);
    endpoint=t>=.88 && morph<.13;
    captions.toggleAttribute('inert',!endpoint && morph<.88);

    canvas.style.pointerEvents=morph>0?'none':'auto';
    const tabIndex=endpoint||morph>0||!model?-1:0;
    if(canvas.tabIndex!==tabIndex)canvas.tabIndex=tabIndex;
    guide.paint(morph,zoom);
    if(model && morph<.43){
      model.pose(t,turn,zoom,framing);
      model.draw(0);
    }
  }
  function step(now) {
    const elapsed=lastTime?Math.min(64,now-lastTime):16;
    lastTime=now;
    const diff=target-progress;
    const done=motion.matches || Math.abs(diff)<.00045;
    place(done ? target : progress + diff*(1-Math.exp(-elapsed/53)));
    if(done){frame=lastTime=0;scene.classList.remove('scrolling');if(endpoint)updateUI();}
    else frame=requestAnimationFrame(step);
  }
  function scroll(immediate=false) {
    if(trip||view){
      if(immediate)place(progress);
      return;
    }
    const raw=scrollFraction=homePosition();
    target=motion.matches ? (raw<.29?0:raw<.74 ? .52 : 1) : raw;
    if(target===progress && !immediate && !frame)return;
    pinned=hover=keyboardIndex=0;
    pointer=null;
    callout.hidden=true;
    canvas.style.cursor='default';
    if(immediate||motion.matches){
      cancelAnimationFrame(frame);
      scene.classList.remove('scrolling');
      frame=lastTime=0;
      place(target);
    } else if(!frame){
      scene.classList.add('scrolling');
      frame=requestAnimationFrame(step);
    }
  }
  // Reserve the measured navigation and copy before fitting either renderer.
  // Transformed bounds change every frame, so read only the layout boxes here.
  function measureScene(){
    const h=scene.clientHeight, top=mast.offsetHeight, bottom=slogan.offsetTop;
    const available=Math.max(1,bottom-top);
    const diameter=Math.min(available*.92,scene.clientWidth*.88);
    const captionTop=top+Math.min(h*.026,32);
    framing={center:(top+bottom)/2,diameter,caption:100*captionTop/h};
    scene.style.setProperty('--model-center',framing.center+'px');
    scene.style.setProperty('--model-height',diameter*1.18+'px');
    guide.resize(captionTop+entries[1].offsetHeight);
    scroll(true);
  }
  let pixelRatio;
  function resize() {
    pixelRatio=window.devicePixelRatio;
    // A window resize can clamp scrollY before the event arrives. Keep the
    // previous fraction, including between stops in reduced-motion mode.
    // Use the authored track. WebKit can temporarily count the oversized
    // fallback artwork in document.scrollHeight during the first layout.
    viewportHeight=innerHeight;
    const length=scene.parentElement.offsetHeight-scene.clientHeight;
    // WebKit can deliver a transient intrinsic size while styles load.
    // Rewriting the canvas in an unbounded scene would grow its parent again.
    if(length<=0 && framing)return;
    if(length>0 && length!==scrollLength){
      scrollLength=length;
      if(!view && !trip && progress>=0)
        window.scrollTo({top:scrollFraction*length,behavior:'instant'});
    }
    model?.resize();
    measureScene();
  }
  // Keep the opening poster eager. The two separate part images are only
  // displayed by the static renderer, including during context recovery.
  function loadFallbackParts(){
    if(backup.isConnected)backup.replaceWith(backup.content);
  }
  function init() {
    try { model=assembly(canvas); }
    catch(error){console.warn('Static preview',error.message);model=null;}
    if(!model)loadFallbackParts();
    scene.classList.toggle('live',!!model);
    canvas.hidden=!model;
    resize();
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    model=null;
    hover=pinned=keyboardIndex=0;
    canvas.tabIndex=-1;
    canvas.style.cursor='default';
    loadFallbackParts();
    scene.classList.remove('live');
    callout.hidden=true;
  });
  canvas.addEventListener('webglcontextrestored',init);

  // A small offscreen ID pass matches the visible mesh, including holes and occlusion.
  canvas.addEventListener('pointermove',event=>{
    if(!model||pinned||frame||trip)return;
    pointer=[event.clientX,event.clientY];
    const hit=model.hit(...pointer);
    if(hit===hover)return;
    hover=hit;
    updateUI();
  });
  canvas.addEventListener('pointerleave',()=>{
    if(!pinned && hover){hover=0;updateUI();}
  });
  canvas.addEventListener('click',event=>{
    if(!model||trip)return;
    if(frame)scroll(true);
    pointer=[event.clientX,event.clientY];
    const hit=model.hit(...pointer);
    if(endpoint) {
      if(hit===1) $('.course h2 a').click();
      else if(hit>=3&&hit<=6) $('.knowledge-map h2 a').click();
      return;
    }
    hover=0;
    pinned=hit===pinned?0:hit;
    updateUI();
  });
  function order() {
    const fraction=progress*312/155;
    return fraction<.08?[1,2,3,4,5,6,7]:fraction<.64?[1,2,3,4,5,6,7,8,9]:[1,3,4,5,6];
  }
  canvas.addEventListener('keydown',event=>{
    if(endpoint || frame || canvas.tabIndex<0)return;
    const ids=order(), i=ids.indexOf(keyboardIndex);
    if(event.key.startsWith('Arrow')){
      const back=['ArrowLeft','ArrowUp'].includes(event.key);
      keyboardIndex=ids[i===-1?0:(i+(back?-1:1)+ids.length)%ids.length];
      hover=keyboardIndex;pinned=0;
    } else if(['Enter',' '].includes(event.key)){
      keyboardIndex ||= ids[0];
      pinned=pinned?0:keyboardIndex;hover=keyboardIndex;
    } else return;
    event.preventDefault();pointer=null;updateUI();
  });
  canvas.addEventListener('blur',()=>{hover=pinned=keyboardIndex=0;updateUI();});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      if(event.target.matches('input[type=search]')&&event.target.value)return;
      if(view||!guide.ready&&getView()){exitView();return;}
      hover=pinned=keyboardIndex=0;
      updateUI();
    }
  });
  // Keep the native scroll position behind the expanded view. No page load,
  // snapshot overlay, or scroll animation can race the camera movement.
  function animate(now){
    const {from,to,start,duration,origin,destination}=trip;
    const u=motion.matches||!duration?1:Math.min(1,(now-start)/duration);
    // The camera can move in only once the two parts have separated.
    const delay=origin===0?.45*(1-smooth(0,.5,from)):0;
    const settle=destination===0?.45*(1-smooth(0,.5,to)):0;
    const span=smooth(delay,1-settle,u);
    zoom=u===1?destination:mix(origin,destination,span);
    const time=smooth(0,1,u);
    place(u===1?to:mix(from,to,time));
    if(u<1){flight=requestAnimationFrame(animate);return;}
    trip=null;
    flight=0;
    scene.classList.remove('entering');
    scene.inert=false;
    if(view){
      const heading=view===1 ? entries[1].querySelector('h2 a') : $('.home-courses h1');
      if(duration)heading.focus({preventScroll:true});
    }else{
      document.documentElement.classList.remove('focused');
      window.scrollTo({top:returnPoint*scrollLength,behavior:'instant'});
      scroll(true);
      opener?.focus({preventScroll:true});
      opener=null;
      if(endpoint)updateUI();
    }
  }
  function markView(next){
    view=next;
    updateTitle();
    for(const link of viewLinks){
      if(views[link.dataset.view]===view)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    // The same label becomes the main heading when the map fills the stage.
    const mapTitle=entries[1].querySelector('h2');
    if(next===1)mapTitle.setAttribute('aria-level','1');
    else mapTitle.removeAttribute('aria-level');
  }
  function navigate(next,instant=false){
    if(!guide.ready){
      window.MechNav.setBusy(scene,!!next&&!scene.classList.contains('offline'));
      return;
    }
    if(next===view&&(!trip||next||trip.to===returnPoint))return;
    if(!view&&!trip){
      // During an initial deep link, styles may still be anchoring the
      // scroll position. The saved return point belongs to this entry.
      returnPoint=instant && saved ? fraction(saved.progress) : homePosition();
      opener=document.activeElement;
    }
    cancelAnimationFrame(frame);
    cancelAnimationFrame(flight);
    scene.classList.remove('scrolling');
    frame=lastTime=0;
    pinned=hover=0;
    callout.hidden=true;
    if(view===-1)guide.leaveCourses();
    else guide.finishPreview();
    const to=next?1:returnPoint;
    const distance=Math.abs(to-progress);
    // A background tab can receive a navigation before it can draw a frame.
    // Finish that request synchronously without altering the saved return point.
    const skipMotion=instant||document.hidden;
    const duration=skipMotion?0:Math.max(300,Math.abs(next-zoom)*720+distance*1390);
    trip={from:progress,to,start:performance.now(),duration,origin:zoom,destination:next};
    markView(next);
    scene.classList.add('entering');
    scene.inert=!skipMotion&&!motion.matches;
    document.documentElement.classList.add('focused');
    animate(trip.start);
  }
  function exitView(){
    if(history.state?.expanded)history.back();
    else{
      history.replaceState(null,'',location.pathname+location.search);
      navigate(0);
    }
  }
  $('.course-launch').onclick=()=>$('.course h2 a').click();
  window.addEventListener('popstate',()=>navigate(getView()));
  for(const link of viewLinks){
    link.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      if(scene.classList.contains('offline')){
        const href=link.dataset.view==='courses'?'courses.html':'story.html';
        const routes=window.MechNav.transitions;
        if(routes)routes.go(href,link);
        else location.assign(href);
        return;
      }
      const next=views[link.dataset.view];
      // Pending choices share one history entry before the directory arrives.
      const current=guide.ready?view:getView();
      if(next===current)return;
      const method=current?'replaceState':'pushState';
      const home=remember();
      history[method]({expanded:!current||!!history.state?.expanded,home},'',link.hash);
      navigate(next);
    });
  }
  $('.wordmark').addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    const home=remember();
    history.replaceState({home},'','#top');
    if(view||trip||scene.hasAttribute('aria-busy')){
      navigate(0);
      return;
    }
    window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});
  });
  // iOS WebKit can dispatch a layout-induced scroll before resize.
  window.addEventListener('scroll',()=>{if(innerHeight===viewportHeight)scroll();},{passive:true});
  // The observer below already measures CSS size changes before paint.
  // Moving between displays may change pixel density without resizing a box.
  window.addEventListener('resize',()=>{if(pixelRatio!==window.devicePixelRatio)resize()});
  motion.addEventListener('change',()=>scroll(true));
  window.MechNav.onLanguage(lang=>selectLanguage(lang==='zh-CN'));
  window.addEventListener('pagehide',remember);
  init();
  function restorePosition(){
    const point=fraction(history.state?.home?.progress ?? saved?.progress);
    window.scrollTo({top:point*scrollLength,behavior:'instant'});
    scroll(true);
  }
  if(saved)restorePosition();
  window.addEventListener('pageshow',event=>{
    if(event.persisted || saved && (!location.hash || location.hash==='#top'))restorePosition();
  });
  const layoutObserver=new ResizeObserver(resize);
  for(const el of [scene.parentElement,scene,mast,slogan,entries[1]])layoutObserver.observe(el);
})();
