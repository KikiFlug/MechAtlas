import {progressPage,weakPage,readMarks as readWeakMarks,marksChanged as weakChanged} from './cnc-studio/weak-questions.js?v=2';
import {diagramName,figuresFor} from './review-figures.js';
import {contextNotes} from './review-terms.js';
import {curriculum} from './review-model.js';
import {diagramSource} from './reading-diagrams.js?v=stability-1';

export function mount(site,shaft){
  const {esc,main,ui,pair,knowledge,courseUrl,articleUrl,conveyor,workshop}=site;
  const courses=curriculum(site),all=courses.flatMap(c=>c.items);
  const store='mechatlas.review.v1',marks=new Map();
  const lang=()=>document.documentElement.lang==='en'?'en':'zh';
  const t=(en,zh)=>lang()==='en'?en:zh;
  const title=c=>t(c.nameEn,c.nameZh);
  const name=pair=>t(pair[1],pair[0]);
  const q=new URL(location.href).searchParams;
  let temporary=false,saved,marksChanged=false;
  function readMarks(){
    try{
      saved=JSON.parse(localStorage.getItem(store));
      marks.clear();
      for(const v of all){
        const value=saved?.marks?.[v.key];
        if(value==='known'||value==='retry')marks.set(v.key,value);
      }
    }catch{temporary=true}
  }
  readMarks();
  const count=(list,state)=>list.filter(v=>marks.get(v.key)===state).length;
  const round=new Set();
  const revisit=v=>marks.get(v.key)==='retry';
  const initial=courses.find(c=>c.id===q.get('id'));
  const pool=initial?.items||all;
  let retry=(q.has('reviewMode')?q.get('reviewMode')==='retry':!initial&&saved?.retry)&&all.some(revisit);
  let current=pool.find(v=>v.slot===q.get('item'))||pool.find(v=>v.key===saved?.last)||
    pool.find(v=>marks.get(v.key)!=='known')||pool[0];
  if(retry&&!revisit(current))current=all.find(revisit);
  // Marks are shared. The items already attempted in a retry round belong to this tab.
  const roundStore=store+'.round';
  if(retry)try{
    const seen=JSON.parse(sessionStorage.getItem(roundStore));
    if(Array.isArray(seen))for(const key of seen)if(marks.get(key)==='retry')round.add(key);
  }catch{temporary=true}
  let shown=q.get('show')==='1',complete=false,fig=q.get('fig'),figures=[];
  if(retry&&round.has(current.key)){
    const pending=all.find(v=>revisit(v)&&!round.has(v.key));
    if(pending){current=pending;shown=false;fig=null}else complete=true;
  }
  const root=document.createElement('section');
  root.id='review';root.className='page-wrap';
  root.innerHTML=`<header><a class="course-return" href="index.html#courses">${ui('← Courses','← 课程面审')}</a>
    <h1>${ui('Course review','课程复习')}</h1><div class="rv-total"></div></header>
    <div class="rv-layout"><aside><div class="rv-modes"></div><div class="rv-links">
    <a class="rv-progress" href="${progressPage}&amp;track=review">${ui('Progress','学习进度')} →</a>
    <a class="rv-weak" href="${weakPage}"></a></div>
    <input type="search" autocomplete="off"><div class="rv-courses"></div></aside>
    <section class="rv-card"></section></div><small class="rv-local"></small>`;
  main.replaceChildren(root);
  const $=s=>root.querySelector(s);
  const action=(key,text,cls='',attrs='')=>`<button type="button" class="${cls}" data-rv="${key}" ${attrs}>${text}</button>`;
  const filter=$('input');
  const list=()=>retry?all.filter(revisit):all;
  const section=()=>courses.find(c=>c.id===current.id);
  function save(){
    const url=new URL(location.href),p=url.searchParams;
    p.set('id',current.id);p.set('item',current.slot);p.set('reviewMode',retry?'retry':'all');
    if(shown)p.set('show','1');else p.delete('show');
    if(fig&&!complete)p.set('fig',fig);else p.delete('fig');
    history.replaceState(history.state,'',url);
    try{
      if(retry)sessionStorage.setItem(roundStore,JSON.stringify([...round]));
      else sessionStorage.removeItem(roundStore);
    }catch{temporary=true}
    try{
      // Navigating a stale tab must never write yesterday's grades over another tab's work.
      const latest=marksChanged?null:JSON.parse(localStorage.getItem(store));
      localStorage.setItem(store,JSON.stringify({last:current.key,retry,
        marks:latest?.marks||Object.fromEntries(marks)}));
      marksChanged=false;
    }catch{temporary=true}
    $('.rv-local').textContent=temporary?t('Storage unavailable. Progress lasts until you leave this page.','本地存储不可用，进度仅在当前页面有效。'):
      t('Progress is saved in this browser.','复习进度保存在当前浏览器。');
  }
  function revealInList(item){
    const box=item.parentElement,b=box.getBoundingClientRect(),r=item.getBoundingClientRect();
    if(r.top<b.top||r.bottom>b.bottom)box.scrollTop+=r.top-b.top-(b.height-r.height)/2;
    if(r.left<b.left||r.right>b.right)box.scrollLeft+=r.left-b.left-(b.width-r.width)/2;
  }
  // Tab can land on a partly visible button without scrolling its list.
  root.addEventListener('focusin',e=>{
    if(e.target.matches(':is(.rv-courses,.rv-track) > button:focus-visible'))revealInList(e.target);
  });
  function sidebar(){
    const query=filter.value.trim().toLowerCase(),box=$('.rv-courses');
    const {scrollTop,scrollLeft}=box;
    box.innerHTML=courses.map((c,i)=>{
      const total=c.items.length,left=count(c.items,'retry'),done=count(c.items,'known');
      if((retry&&!left)||!(c.nameEn+' '+c.nameZh).toLowerCase().includes(query))return '';
      return action('course-'+i,`<span>${esc(title(c))}</span><small>${retry?left:done+' / '+total}</small>`,
        done===total?'finished':'',c.id===current.id?'aria-current="true"':'');
    }).join('')||`<p>${t('No matching courses','未找到相符课程')}</p>`;
    box.scrollTop=scrollTop;
    box.scrollLeft=scrollLeft;
    if(query)return;
    const chosen=box.querySelector('[aria-current]');
    if(chosen)revealInList(chosen);
  }
  function routes(c){
    const related=[];
    const link=(href,label)=>`<a href="${esc(href)}">${esc(label)} ↗</a>`;
    const best=entries=>entries.find(p=>p.courses.some(([id,n])=>id===c.id&&n===current.core))||
      entries.find(p=>p.courses.some(([id])=>id===c.id));
    const s=shaft.find(x=>x.course===c.id&&x.core===current.core)||shaft.find(x=>x.course===c.id);
    if(s)related.push(link(courseUrl('mechanics-of-materials')+'&shaft='+s.id,t('Drive shaft','传动轴')));
    const part=best(conveyor?.parts||[]),scene=best(workshop?.scenes||[]);
    if(part)related.push(link(conveyor.pathUrl(site,part.id),t('Conveyor','输送机')+' · '+name(part.name)));
    if(scene)related.push(link(workshop.workshopUrl(site,scene.id),t('Workshop','活塞杆工坊')+' · '+name(scene.name)));
    if(c.id==='mechanics-of-materials')related.push(link(courseUrl(c.id),t('Topic map','气泡全景')));
    related.push(link(courseUrl(c.id)+'&view=notes#'+current.slot,t('Course notes','对应讲义')));
    return related.join('');
  }
  function kind(v){
    return {overview:t('Overview','课程概述'),question:t('Follow-up','一级追问'),
      deep:t('Go deeper','二级追问'),core:t('Core idea','核心知识')}[v.kind];
  }
  function drawFigure(index){
    const figure=figures[index],link=$('.rv-figure'),image=document.createElement('img');
    fig=diagramName(figure);
    link.href=articleUrl(current.article)+'#fig-'+fig;
    $('.rv-enlarge').disabled=true;
    image.hidden=true;image.alt=figure.alt[lang()];
    link.querySelector('div').replaceChildren(image);
    const number=$('.rv-pages small');
    if(number)number.textContent=(index+1)+' / '+figures.length;
    diagramSource(figure.figure,document.documentElement.lang,figure.alt).then(url=>{
      if(image.isConnected){image.src=url;image.hidden=false;$('.rv-enlarge').disabled=false}
    }).catch(()=>{if(image.isConnected)image.parentElement.textContent=t('Open diagram','打开图解')});
  }
  function lesson(c){
    const expanded=[...root.querySelectorAll('details[open]')].map(el=>el.className);
    const v=current,article=knowledge.articles[v.article];
    const items=retry?c.items.filter(revisit):c.items;
    const label=x=>x.prompt?.[lang()]||x.topic?.[lang()]||kind(x);
    const question=v.kind==='overview'?t('How would you describe this course?','你会怎样介绍这门课？'):
      v.kind==='core'?t('Explain in your own words','用自己的话解释')+' · '+label(v):label(v);
    const steps=items.map(x=>{
      const mark=marks.get(x.key),status=mark==='known'?t('Mastered','已掌握'):mark==='retry'?t('Try again','再练'):'';
      const text=esc([kind(x),label(x),status].filter(Boolean).join(' · '));
      return action('item-'+x.index,'<i></i>',mark||'',`title="${text}" aria-label="${text}" ${x===v?'aria-current="step"':''}`);
    }).join('');
    const notes=shown&&article?contextNotes(v.article,article,site.links.termGuides,lang()):[];
    const note=shown?pair(v.answer.en,v.answer.zh,'rv-answer')+(notes.length?
      `<details class="rv-terms"><summary>${t('Terms in context','易混术语辨析')}</summary>${notes.map(x=>'<p>'+esc(x)+'</p>').join('')}</details>`:''):'';
    const controls=shown?action('again',t('Review again','再练'), 'rv-secondary')+action('known',t('Mastered','已掌握')+'  →','rv-primary'):
      action('show',t('Reveal answer','查看参考回答'),'rv-primary');
    figures=article?figuresFor(v,article,site.catalog.articles[v.article]):[];
    const enlarge=action('zoom',t('Enlarge','放大看图'),'rv-enlarge');
    const pages=figures.length>1?`<div class="rv-pages">
      ${action('backFig','<span aria-hidden="true">‹</span>','','aria-label="'+t('Previous diagram','上一幅图')+'"')}
      <small aria-live="polite"></small>
      ${action('nextFig','<span aria-hidden="true">›</span>','','aria-label="'+t('Next diagram','下一幅图')+'"')}${enlarge}</div>`:`<div class="rv-pages">${enlarge}</div>`;
    const media=article?`<div class="rv-media"><a class="rv-figure">
        <div></div><span>${esc(t(article.titleEn,article.titleZh))} ↗</span></a>${pages}</div>`:'';
    $('.rv-card').innerHTML=`<div class="rv-title"><h2>${esc(title(c))}</h2><small>${c.credits} ${t(c.credits===1?'credit':'credits','学分')}</small></div>
      <div class="rv-track">${steps}</div>
      <div class="rv-stage ${article?'':'rv-short'}">${media}
        <div class="rv-copy">
          <div class="rv-kind">${kind(v)} <span>${items.indexOf(v)+1} / ${items.length}</span></div>
          ${v.parent?`<details class="rv-parent"><summary>${t('Previous question','上一级问题')}</summary>${esc(v.parent[lang()])}</details>`:''}
          <h3 tabindex="-1">${esc(question)}</h3>
          ${note}<div class="rv-actions">${controls}</div>
        </div>
      </div>
      <div class="rv-tools">${action('prev','← '+t('Previous','上一条'))}
        <div>${routes(c)}</div>${action('next',t('Next','下一条')+' →')}</div>`;
    const track=$('.rv-track'),active=track.querySelector('[aria-current]');
    if(active && track.scrollWidth>track.clientWidth)
      track.scrollLeft=active.offsetLeft+(active.offsetWidth-track.clientWidth)/2;
    if(figures.length)drawFigure(Math.max(0,figures.findIndex(x=>diagramName(x)===fig)));
    else fig=null;
    for(const el of root.querySelectorAll('details'))el.open=expanded.includes(el.className);
  }
  function weakLink(){
    const count=readWeakMarks()?.length;
    $('.rv-weak').innerHTML=t('Interview review','面审薄弱题')+(count?' · '+count:'')+' <span aria-hidden="true">→</span>';
  }
  window.addEventListener('storage',e=>{if(weakChanged(e))weakLink()});
  window.addEventListener('pageshow',weakLink);
  function render(persist=true){
    weakLink();
    const done=count(all,'known'),n=count(all,'retry');
    $('.rv-total').innerHTML=`<span>${t('Mastered','已掌握')} <b>${done}</b> / ${all.length}</span><progress max="${all.length}" value="${done}"></progress>`;
    $('.rv-modes').innerHTML=action('all',t('Courses','全部课程')+' '+courses.length,'','aria-pressed="'+!retry+'"')+
      action('retry',t('Retry','再练')+' '+n,'','aria-pressed="'+!!retry+'" '+(!n?'disabled':''));
    filter.placeholder=t('Find a course','搜索课程');filter.setAttribute('aria-label',filter.placeholder);
    sidebar();
    if(complete){
      $('.rv-card').innerHTML=`<div class="rv-finish"><h2 tabindex="-1">${done===all.length?t('All items mastered','全部条目已掌握'):t('Review round complete','本轮复习完成')}</h2>
      <p>${t('Mastered','已掌握')} ${done} / ${all.length} · ${t('Retry','再练')} ${n}</p>
      ${action(n?'retry':'all',n?t('Try again','复习待练条目'):t('Browse courses','浏览课程'),'rv-primary')}</div>`;
    }else lesson(section());
    if(persist)save();
  }
  function move(item){
    root.querySelectorAll('details[open]').forEach(el=>el.open=false);
    current=item;fig=null;complete=false;shown=false;filter.value='';render();
    const heading=$('.rv-copy h3');
    heading.focus({preventScroll:true});
    const rect=heading.getBoundingClientRect();
    if(rect.top<document.getElementById('site-header').offsetHeight || rect.bottom>innerHeight)
      heading.scrollIntoView({block:'center',behavior:'instant'});
  }
  function grade(state){
    readMarks();
    const i=all.indexOf(current);
    if(retry)round.add(current.key);
    marks.set(current.key,state);marksChanged=true;
    const pending=[...all.slice(i+1),...all.slice(0,i)].find(v=>retry?revisit(v)&&!round.has(v.key):!marks.has(v.key));
    if(pending){move(pending);return}
    if(!all.some(revisit))retry=false;
    shown=false;complete=true;render();window.MechNav.focusStep($('.rv-finish h2'));
  }
  root.addEventListener('click',e=>{
    const btn=e.target.closest('[data-rv]');
    if(!btn)return;
    const [key,arg]=btn.dataset.rv.split('-'),c=section(),items=list(),i=items.indexOf(current);
    if(key==='zoom'){
      const image=$('.rv-figure img[src]');
      if(!image)return;
      const dialog=document.createElement('dialog');
      dialog.className='rv-detail';
      dialog.setAttribute('aria-label',image.alt);
      const close=document.createElement('button');
      close.textContent=t('Close ×','关闭 ×');
      const plate=document.createElement('div');
      plate.className='rv-plate';
      plate.append(image.cloneNode());
      close.dataset.dismiss='';
      close.autofocus=true;
      const fit=document.createElement('button'),bar=document.createElement('div');
      bar.className='rv-view-tools';
      fit.textContent=t('Fit diagram','显示全图');
      fit.addEventListener('click',()=>{
        const fitted=plate.classList.toggle('fitted');
        fit.textContent=fitted?t('Enlarge','放大细节'):t('Fit diagram','显示全图');
      });
      bar.append(fit,close);
      plate.setAttribute('role','region');
      plate.setAttribute('aria-label',image.alt);
      const observer=new ResizeObserver(()=>{
        const scrolls=plate.scrollWidth>plate.clientWidth || plate.scrollHeight>plate.clientHeight;
        if(scrolls)plate.tabIndex=0;
        else plate.removeAttribute('tabindex');
      });
      plate.addEventListener('keydown',e=>{
        if(e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)return;
        const dx={ArrowLeft:-48,ArrowRight:48}[e.key];
        const dy={ArrowUp:-48,ArrowDown:48}[e.key];
        if(dx || dy){e.preventDefault();plate.scrollBy(dx||0,dy||0);}
      });
      dialog.append(bar,plate);
      dialog.onclick=event=>{if(event.target===dialog||event.target===close)dialog.close()};
      dialog.onclose=()=>{observer.disconnect();dialog.remove()};
      root.append(dialog);dialog.showModal();
      observer.observe(plate);
      observer.observe(plate.firstElementChild);
    }else if(key==='backFig'||key==='nextFig'){
      const j=figures.findIndex(x=>diagramName(x)===fig);
      drawFigure((j+figures.length+(key==='nextFig'?1:-1))%figures.length);
      save();
    }else if(key==='course'){
      if(complete)round.clear();
      const pool=courses[arg].items.filter(v=>!retry||revisit(v));
      move(pool.find(v=>!marks.has(v.key))||pool[0]);
    }else if(key==='item')move(c.items[arg]);
    else if(key==='next'||key==='prev')move(items[(i+items.length+(key==='next'?1:-1))%items.length]);
    else if(key==='show'){shown=true;render();window.MechNav.focusStep($('[data-rv=again]'),$('.rv-answer'))}
    else if(key==='known'||key==='again')grade(key==='known'?'known':'retry');
    else if(key==='all'||key==='retry'){
      retry=key==='retry';round.clear();
      move(retry?all.find(revisit):all.find(v=>!marks.has(v.key))||current);
    }
  });
  filter.addEventListener('input',sidebar);
  window.addEventListener('storage',e=>{
    if(e.key!==store&&e.key!==null)return;
    const previous=new Map(marks);
    readMarks();
    if(previous.size===marks.size&&[...marks].every(([key,value])=>previous.get(key)===value))return;
    if(retry&&!revisit(current)&&!complete){
      const pending=all.find(v=>revisit(v)&&!round.has(v.key));
      if(pending){move(pending);return}
      complete=true;retry=all.some(revisit);
    }
    render(false);
  });
  document.addEventListener('readinglanguagechange',()=>render());
  render();
}
