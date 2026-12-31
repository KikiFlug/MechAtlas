import {workshopUrl} from './workshop-route.js';
import {pathUrl} from './conveyor-route.js';

const magnifier='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6"/></svg>';
export function creditLabel(ui,n){
  return ui(n.toFixed(1)+(n===1?' credit':' credits'),n.toFixed(1)+' 学分');
}

export function mountLookup(find,host,courses,courseUrl,home,site=null){
  const search=document.createElement('dialog');
  search.id=site?'site-lookup':'course-lookup';
  search.className='lookup-dialog';
  const creditToggle=`<button class="credit-toggle" aria-expanded="false" aria-controls="credit-options"><span></span>
    <svg aria-hidden="true" viewBox="0 0 20 20"><path d="m4 7 6 6 6-6"/></svg></button>`;
  search.innerHTML=`<div class="lookup-shade" aria-hidden="true"></div>
    <section class="lookup-panel">
      <div class="lookup-line">${magnifier}
        <input type="search" id="${site?'nav-query':'course-search'}" autofocus autocomplete="off">
        ${site?'':creditToggle}
      </div>
      ${site?'<div class="lookup-types" role="group"></div>':
        '<div id="credit-options" class="credit-options" inert><div class="credit-row" role="group"></div></div>'}
      <div class="lookup-results"></div>
    </section>`;
  host.append(search);
  const $=s=>search.querySelector(s);
  const query=$('input'),results=$('.lookup-results'),toggle=$('.credit-toggle');
  const options=$('.credit-options'),row=$('.lookup-types,.credit-row');
  const t=(en,zh)=>document.documentElement.lang==='zh-CN'?zh:en;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const values=site?Object.keys(site.categories):[null,...new Set(courses.map(c=>c.credits))];
  let selected=site?'all':values.includes(home?.credit)?home.credit:null;
  const includes=type=>!site||selected==='all'||selected===type;
  if(!site)query.value=home?home.query:new URLSearchParams(location.search).get('q')||'';
  const practices=[
    ['Drive shaft practice','传动轴练习',courseUrl('mechanics-of-materials')+'&shaft=force','shaft-shortcut'],
    ['Conveyor control','输送机与控制',pathUrl({courseUrl},'motor'),'cv-shortcut'],
    ['Piston rod workshop','活塞杆工坊',workshopUrl({courseUrl},'material'),'wk-shortcut']
  ];
  const courseByUrl=new Map(courses.map(c=>[courseUrl(c.id),c]));
  let route;
  if(site)results.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    if(link.href===location.href)closePanel(true);
    else route.save();
  });
  function expand(open){
    if(!options)return;
    options.inert=!open;
    toggle.setAttribute('aria-expanded',String(open));
  }
  if(toggle)toggle.onclick=()=>expand(options.inert);
  if(toggle)toggle.onkeydown=e=>{
    if(e.key!=='ArrowDown')return;
    e.preventDefault();
    expand(true);
    row.querySelector('[aria-pressed=true]').focus();
  };
  if(site)row.style.setProperty('--type-count',values.length);
  const buttons=values.map((value,i)=>{
    const button=document.createElement('button');
    if(site)button.dataset.type=value;
    row.append(button);
    button.onclick=()=>{
      selected=value;
      if(home)home.credit=value;
      expand(false);
      refresh();
      query.focus({preventScroll:true});
    };
    button.onkeydown=e=>{
      const k={Home:0,End:values.length-1,ArrowLeft:i-1,ArrowRight:i+1}[e.key];
      if(typeof k!=='number')return;
      e.preventDefault();
      buttons[(k+values.length)%values.length].focus();
    };
    return button;
  });

  function message(text){
    const p=document.createElement('p');
    p.className='lookup-note';
    p.setAttribute('role','status');
    p.textContent=text;
    results.append(p);
  }
  function add(href,title,meta,css='',note=''){
    const item=document.createElement(href?'a':'div');
    if(href)item.href=site?route.href(href):href;
    item.className=css;
    const copy=document.createElement('span');
    copy.className='result-copy';
    copy.textContent=title.replaceAll('**','');
    if(note){
      const hint=document.createElement('span');
      hint.textContent=note.replaceAll('**','');
      copy.append(hint);
    }
    item.append(copy);
    if(meta){
      const label=document.createElement('small');
      label.textContent=meta;
      item.append(label);
    }
    results.append(item);
  }
  function course(c,href){
    add(c.isPractice?null:href,t(c.nameEn,c.nameZh),creditLabel(t,c.credits),
      c.isPractice?'practice-record':'lookup-course',
      c.isPractice?t('Based on your own learning experience.','以自身学习经历为准。'):'');
  }
  function indexed(hits){
    let start=0;
    function more(){
      const end=Math.min(start+40,hits.length);
      for(;start<end;start++){
        const item=hits[start],c=courseByUrl.get(item.href);
        if(c)course(c,item.href+(item.score===4?'#overview':''));
        else{
          const group=t(...item.groupName),note=item.note?t(...item.note):'';
          const all=selected==='all';
          add(item.href,t(...item.names),all?group:'','lookup-hit',note||(!all?group:''));
        }
      }
      if(start===hits.length)return;
      const button=document.createElement('button');
      button.className='lookup-more';
      button.textContent=t('Show more results','显示更多结果');
      button.onclick=()=>{
        const last=button.previousElementSibling;
        button.remove();
        more();
        last.nextElementSibling?.focus({preventScroll:true});
      };
      results.append(button);
    }
    more();
  }

  // A slower response must never replace a newer query or a filter selection.
  let revision=0,pending;
  function refresh(){
    const request=++revision;
    if(site){
      route=site.lookupRoute();
      row.style.setProperty('--selected',values.indexOf(selected));
    }else{
      toggle.querySelector('span').textContent=selected===null?t('All credits','全部学分'):creditLabel(t,selected);
    }
    buttons.forEach((button,i)=>{
      const value=values[i];
      button.textContent=site?t(...site.categories[value]):value===null?t('All','全部'):value.toFixed(1);
      button.setAttribute('aria-pressed',String(value===selected));
      button.tabIndex=value===selected?0:-1;
    });
    const raw=query.value.trim(),needle=raw.toLowerCase();
    results.replaceChildren();
    results.scrollTop=0;
    const visible=new Set();
    const credit=site?null:selected;
    if(includes('courses'))for(const [href,c] of courseByUrl){
      if(credit!==null&&c.credits!==credit)continue;
      if(!(c.nameEn+' '+c.nameZh).toLowerCase().includes(needle))continue;
      course(c,href);
      visible.add(href);
    }
    if(credit===null&&includes('practice'))for(const [en,zh,href,css] of practices){
      if(!(en+' '+zh+' 专项练习 practice').toLowerCase().includes(needle))continue;
      add(href,t(en,zh),selected==='practice'?'':t('Practice','专项练习'),css);
      visible.add(href);
    }
    function empty(){
      if(!results.children.length)message(site?
        t('No matches. Try another keyword or category.','未找到匹配项，试试其他关键词或分类。'):
        t('No matches. Try another keyword or credit value.','未找到匹配项，试试其他关键词或学分。'));
    }
    pending=null;
    if(!site||(!raw&&selected==='all'))return empty();
    message(t('Searching…','正在搜索…'));
    const loading=results.lastChild;
    pending=site.find(raw).then(({guide,hits})=>{
      if(request!==revision)return;
      loading.remove();
      if(guide&&includes('terms'))message(t(guide.en,guide.zh));
      indexed(hits.filter(item=>!visible.has(item.href)&&includes(site.categoryFor(item))));
      empty();
    }).catch(()=>{
      if(request!==revision)return;
      loading.remove();
      add('search.html?q='+encodeURIComponent(raw),t('Retry on the search page','在搜索页重试'),t('Incomplete results','结果不完整'));
    });
  }
  window.MechNav.onLanguage(()=>{
    query.placeholder=site?t('Search MechAtlas','全站搜索'):t('Find a course or practice','搜索课程与练习');
    search.setAttribute('aria-label',query.placeholder);
    query.setAttribute('aria-label',query.placeholder);
    row.setAttribute('aria-label',site?t('Content type','内容类型'):t('Filter by credits','按学分筛选'));
    if(!site||search.open)refresh();
  });
  // Reveal from the actual search trigger, leaving text at its natural size.
  const panel=search.querySelector('.lookup-panel');
  let transitions=[],closing=false;
  function openPanel(){
   if(search.open){
     if(closing){closing=false;transitions.forEach(a=>{a.playbackRate=1;a.play()});query.focus()}
     return;
   }
   if(site)refresh();
   const from=find.getBoundingClientRect();
   search.showModal();
   find.setAttribute('aria-controls',search.id);
   find.setAttribute('aria-expanded','true');
   query.focus({preventScroll:true});
   if(reduced.matches||!panel.animate)return;
   const to=panel.getBoundingClientRect();
   const tx=from.left-to.left,ty=from.top-to.top;
   const timing={duration:370,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'};
   const reveal=panel.animate([
     {transform:'translate('+tx+'px,'+ty+'px)',clipPath:'inset(0 '+(to.width-from.width)+'px calc(100% - '+from.height+'px) 0 round 21px)'},
     {transform:'translate(0,0)',clipPath:'inset(0 0 0 0 round 20px)'}
   ],timing);
   const fade=$('.lookup-shade').animate([{opacity:0},{opacity:1}],timing);
   const list=results.animate([{opacity:0,transform:'translateY(-7px)'},{opacity:1,transform:'translateY(0)'}],{...timing,delay:85,duration:285});
   const field=$('.lookup-line').animate([{transform:'translate(-10px,-15px)'},{transform:'translate(0,0)'}],timing);
   transitions=[reveal,fade,list,field];
   // Release the clip after opening so the shadow and scroll bar are unrestricted.
   reveal.onfinish=()=>{if(closing)hidePanel();else transitions.forEach(a=>a.effect.updateTiming({fill:'backwards'}))};
   reveal.oncancel=settlePanel;
  }
  function release(){
   for(const a of transitions){a.onfinish=a.oncancel=null;a.cancel()}
   transitions=[];
  }
  function settlePanel(){
   // Removing the effects reveals the natural open layout. A closing
   // dialog must also release its modal focus trap.
   if(closing)hidePanel();
   else release();
  }
  reduced.addEventListener('change',()=>{if(reduced.matches&&transitions.length)settlePanel()});
  function hidePanel(){
   release();closing=false;
   search.close();expand(false);
   find.setAttribute('aria-expanded','false');
   find.setAttribute('aria-controls','site-lookup');
   find.focus({preventScroll:true});
  }
  function closePanel(immediate=false){
   if(!search.open)return;
   // Playing backwards from time zero auto-seeks to the end of the effect.
   // An Escape before the first paint must not flash a fully open panel.
   if(immediate||reduced.matches||!transitions[0]?.currentTime){hidePanel();return}
   if(closing)return;
   closing=true;
   transitions.forEach(a=>{
     a.playbackRate=-1.45;
     a.play();
   });
  }
  search.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
  query.oninput=refresh;
  $('.lookup-shade').onclick=()=>closePanel();
  search.addEventListener('keydown',async e=>{
    e.stopPropagation();
    if(e.isComposing)return;
    if(e.key==='Escape'){
      e.preventDefault();
      if(!options||options.inert)closePanel();
      else {expand(false);toggle.focus()}
    }else if(e.target===query&&e.key==='Enter'){
      e.preventDefault();
      const request=revision;
      if(pending)await pending;
      if(request===revision&&search.open&&!closing&&document.activeElement===query)results.querySelector('a')?.click();
    }
  });
  for(const event of ['pagehide','popstate','hashchange']){
    window.addEventListener(event,()=>closePanel(true));
  }
  if(!site){
    search.setAttribute('aria-keyshortcuts','/');
    if(!home&&query.value&&!location.hash)openPanel();
  }
  return {open:openPanel,clear(){query.value='';selected=site?'all':null;if(home)home.credit=null;refresh()}};
}
