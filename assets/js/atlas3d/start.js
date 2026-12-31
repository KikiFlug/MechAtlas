// Old case links open the directory without mounting a machine underneath it.
function mode() {
  if (window.frameElement?.classList.contains('film-frame')) return 'reader';
  const query = new URLSearchParams(location.search);
  if (query.get('reading') === 'cases' || /^#(?:cases$|case-|outline-)/.test(location.hash)) return 'cases';
  return location.hash || query.has('reading') ? 'reader' : 'model';
}
const initial = mode();
window.MechNav?.startPage();
window.addEventListener('hashchange', () => {
  if (initial !== mode()) location.reload();
});

if (!window.MechNav && !window.frameElement?.classList.contains('film-frame')) {
  // This script also supplies the standalone retry when navigation is missing.
  await import('../reading-language.js?v=motion-1');
} else if (initial !== 'model') {
  const skip = document.createElement('a');
  skip.className = 'skip';
  skip.href = '#main';
  skip.textContent = '跳到正文 / Skip to content';
  document.body.prepend(skip);
  document.querySelector('#main').replaceChildren();
  try {
    if (initial === 'cases') document.body.dataset.page = 'cases';
    await Promise.all([
      import('../reading-language.js?v=motion-1'),
      initial !== 'cases' && import('../machine-concepts.js?v=stability-1').catch(error=>console.warn('Static diagrams',error)),
      initial !== 'cases' && import('../machine-explorer.js?v=stability-1')
    ]);
    await import('../app.js?v=motion-1');
  } catch (error) {
    console.warn('Guide unavailable',error);
    window.MechNav?.showFailure(document.querySelector('#main'),'page');
  }
} else {
  const canvas = document.querySelector('#machine');
  const query=new URLSearchParams(location.search);
  const targets={'power-source':'motor','power-path':'gears',motion:'belt',control:'control'};
  const focus=Object.hasOwn(targets,query.get('focus'))?query.get('focus'):null;
  // A machine link may return to a particular question. Keep the target local.
  const button=document.createElement('a');
  button.className='cv-atlas-link';
  button.hidden=true;
  document.querySelector('#main').append(button);
  let previous;
  try {
    const via=JSON.parse(query.get('via'));
    if(Array.isArray(via)&&typeof via.at(-1)==='string'&&via.at(-1).startsWith('course.html?')){
      const from=new URL(via.pop(),location.href);
      if(from.searchParams.has('conveyor')){
        if(via.length)from.searchParams.set('via',JSON.stringify(via.slice(-16)));
        previous='course.html'+from.search;
      }
    }
  } catch { /* A direct model link still has a course destination. */ }
  const part=focus==='control'&&query.get('part')==='sensor'?'sensor':targets[focus];
  const names={motor:'Electric motor',gears:'Driven gear',belt:'Conveyor belt',sensor:'Optical sensor',control:'Control cabinet'};
  // The lesson shortcut is independent of the WebGL viewer. A slow route
  // module must not delay the viewer, the recovery poster or a known return.
  let controlCourse;
  import('../conveyor-route.js').then(route=>{
    controlCourse=route.controlCourse;
    linkLesson();
  },error=>console.warn('Conveyor shortcut unavailable',error));
  function linkLesson(){
    const id=focus||canvas.dataset.expanded;
    button.hidden=!Object.hasOwn(targets,id)||(!previous&&!controlCourse);
    if(button.hidden)return;
    button.href=previous||'course.html?id='+controlCourse+'&conveyor='+(part||targets[id]);
    const zh=document.documentElement.lang==='zh-CN';
    button.textContent=focus?(zh?'← 返回输送机图解':'← Back to conveyor'):(zh?'输送机与控制系统 →':'Conveyor and control →');
  }
  new MutationObserver(linkLesson).observe(canvas,{attributes:true,attributeFilter:['data-expanded']});
  window.MechNav.onLanguage(linkLesson);
  // Use the same local still when WebGL is missing or temporarily lost.
  // Keep one link (and one language listener) across repeated restores.
  let preview;
  function fallback(temporary=false) {
    if(!preview){
      preview=document.createElement('a');
      preview.className='poster-link';
      const poster=new Image(),label=document.createElement('span');
      poster.className='machine-poster';
      poster.src='assets/media/atlas-machine.webp';
      label.className='poster-action';
      preview.append(poster,label);
      window.MechNav.onLanguage(lang=>{
        const zh=lang==='zh-CN';
        poster.alt=zh?'输送加工线':'Conveyor machining line';
        label.textContent=zh?'打开整机图解 →':'Open the illustrated guide →';
        document.title=zh?'三维整机 · MechAtlas':'3D Machine · MechAtlas';
      });
    }
    const id=canvas.dataset.expanded||focus;
    preview.href='atlas.html?reading=1'+(id?'#module-'+id:'');
    if(!temporary)return canvas.replaceWith(preview);
    preview.dataset.gpuRecovery='';
    canvas.after(preview);
    if(document.activeElement===canvas)preview.focus({preventScroll:true});
    canvas.inert=true;
  }
  function recover(lost) {
    if(lost)return fallback(true);
    canvas.inert=false;
    if(document.activeElement===preview)canvas.focus({preventScroll:true});
    preview?.remove();
  }
  window.MechNav.setBusy(canvas,true);
  try {
    const [{ mount }, data] = await Promise.all([
      import('./viewer.js?v=hover-1'),
      window.MechNav.readJSON('data/machine-explorer.json')
    ]);
    if(data.topics?.length!==10)throw Error('Incomplete machine modules');
    mount(canvas, data.topics, window.MechNav?.transitions?.openModelTopic,focus,names[part],recover);
  } catch (error) {
    console.warn('Static machine view', error);
    fallback();
  } finally {
    window.MechNav.setBusy(canvas,false);
  }
}
