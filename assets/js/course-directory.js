import {studioCourses} from './cnc-studio/courses.js?v=9';
import {mountLookup, creditLabel} from './lookup.js?v=motion-1';
import {createFan} from '../home/course-fan.js?v=entry-11';

// One-credit courses have only an overview. These labels come from that text.
const overviewTerms = {
  'introduction-to-mechanical-design-manufacturing-and-automation': [['Mechanical design','机械设计'],['Manufacturing','机械制造'],['Automation','自动化']],
  'fundamentals-of-manufacturing-technology': [['Forming','成形'],['Joining','连接'],['Machining','机械加工']],
  'introduction-to-materials-science': [['Structure','材料结构'],['Properties','材料性能'],['Material selection','材料选择']],
  'engineering-ethics': [['Public safety','公众安全'],['Environmental impact','环境影响'],['Honest reporting','如实报告']],
  'engineering-economics': [['Costs and benefits','成本与收益'],['Feasibility','技术可行性'],['Project constraints','项目约束']],
  'scientific-computing-and-matlab-programming-language': [['Numerical methods','数值方法'],['Data analysis','数据分析'],['Plotting','绘图']],
  'autocad-drafting-and-3d-modeling': [['2D drawings','二维绘图'],['Dimensions','尺寸'],['3D models','三维模型']],
  'introduction-to-engineering-culture': [['Technical choices','技术选择'],['Teamwork','团队协作'],['Social needs','社会需求']],
  'innovative-mechanical-design': [['Comparing ideas','比较构思'],['Structural changes','结构改进'],['Design requirements','设计要求']],
  'exploring-the-world-of-materials': [['Metals','金属'],['Plastics','塑料'],['Ceramics','陶瓷']]
};

const wrap = (i,n) => (i % n + n) % n;

export function courseTopics(content,c) {
  const questions = content[c.id].questions;
  return questions.length ? questions : overviewTerms[c.id].map(([en,zh]) => ({topic:{en,zh}}));
}

// Keep the same printed constellation as the preview. Every branch still
// links to the original question, including its secondary follow-ups.
function linkCard(site,card,c,topics){
  const {ui,courseUrl,catalog}=site;
  const url=courseUrl(c.id);
  const title=card.querySelector('.fan-title');
  title.innerHTML=`<h2><a href="${url}">${title.innerHTML}</a></h2>`;
  const badge=document.createElement('div');
  badge.className='fan-credits';
  badge.innerHTML=creditLabel(ui,c.credits);
  title.before(badge);
  const sky=card.querySelector('.fan-sky');
  const lines=sky.querySelectorAll('path');
  const caption=card.querySelector('.fan-topics');
  const original=caption.innerHTML;
  const points=[];
  function point(star,key,tip,i,topic){
    const link=document.createElement('a');
    link.className='map-point '+star.className;
    link.style.cssText=star.style.cssText;
    if(studioCourses.includes(c.id)){
      // The new course opens the same question in context. Existing hashes still open notes.
      const branch=catalog.courses[c.id].questions[i];
      link.href=url+(key==='overview'?'&panel=summary':'&panel=ask&branch='+i+'.'+branch.indexOf(key));
    }else link.href=url+'#'+key;
    const label=topic?ui(topic.en,topic.zh):'';
    link.setAttribute('aria-label',tip.en+' / '+tip.zh);
    link.innerHTML='<i></i>';
    star.replaceWith(link);
    points.push({link,x:parseFloat(link.style.left)||50,y:parseFloat(link.style.top)||50});
    function describe(active){
      lines[i]?.classList.toggle('traced',active);
      caption.classList.toggle('question-tip',active);
      caption.innerHTML=active?label+ui(tip.en,tip.zh):original;
    }
    for(const type of ['pointerenter','focus'])link.addEventListener(type,()=>describe(true));
    for(const type of ['pointerleave','blur'])link.addEventListener(type,()=>describe(false));
  }
  sky.querySelectorAll('.star:not(.sun)').forEach((star,i)=>{
    const {topic,q,followUps}=topics[i];
    const keys=catalog.courses[c.id]?.questions[i];
    const x=parseFloat(star.style.left),y=parseFloat(star.style.top);
    point(star,keys?.[0]||'overview',q||topic,i,q?topic:null);
    followUps?.forEach((follow,j)=>{
      const sign=j?-1:1;
      const fx=x+(50-x)*.29+(50-y)*.36*sign;
      const fy=y+(50-y)*.29+(x-50)*.36*sign;
      const twig=document.createElementNS('http://www.w3.org/2000/svg','path');
      twig.setAttribute('d',`M${x} ${y} Q${(x+fx)/2} ${y} ${fx} ${fy}`);
      twig.setAttribute('class','twig');
      sky.querySelector('svg').append(twig);
      const dot=document.createElement('span');
      dot.className='star satellite';
      dot.style.cssText=`left:${fx}%;top:${fy}%`;
      sky.append(dot);
      point(dot,keys[j+1],follow.q,i);
    });
  });
  point(sky.querySelector('.sun'),'overview',{en:'Course overview',zh:'课程概述'});
  // Some secondary questions are closer than the width of a finger. Cap
  // invisible hit areas at the nearest neighbour, even on a short card.
  for(const p of points){
    let nearest=Infinity;
    for(const other of points)if(p!==other)
      nearest=Math.min(nearest,Math.hypot(p.x-other.x,p.y-other.y));
    p.link.style.setProperty('--point-room',nearest*.41+'cqw');
  }
}

// Membership is keyed by course ID so credit sorting never reassigns subjects.
const subjects=[
  ['all','All courses','全部课程'],
  ['mechanics','Mechanics & heat','力学与热工',[
    'theoretical-mechanics',
    'mechanics-of-materials',
    'fluid-mechanics-and-fundamentals-of-thermal-engineering'
  ]],
  ['design','Machine design','机械设计',[
    'theory-of-machines-and-mechanisms',
    'mechanical-design',
    'innovative-mechanical-design'
  ]],
  ['cad','CAD & computing','制图与计算',[
    'mechanical-drawing-and-digital-representation-part-i',
    'mechanical-drawing-and-digital-representation-part-ii',
    'cad-cam-technology',
    'autocad-drafting-and-3d-modeling',
    'numerical-methods-and-optimization-design',
    'scientific-computing-and-matlab-programming-language'
  ]],
  ['materials','Materials & mfg.','材料与制造',[
    'engineering-materials-and-forming-technology',
    'fundamentals-of-mechanical-manufacturing-technology',
    'engineering-chemistry',
    'numerical-control-technology-and-systems',
    'interchangeability-and-technical-measurement',
    'numerical-control-machining-processes',
    'fundamentals-of-manufacturing-technology',
    'introduction-to-materials-science',
    'exploring-the-world-of-materials'
  ]],
  ['control','Power & control','机电与控制',[
    'fundamentals-of-electrical-engineering',
    'fundamentals-of-control-engineering-in-mechanical-engineering',
    'mechanical-electrical-and-hydraulic-transmission-and-control',
    'design-of-mechatronic-mechanical-systems',
    'robotics-technology',
    'sensing-and-intelligent-testing-technology',
    'microcomputer-control-technology-for-electromechanical-systems'
  ]],
  ['general','Engineering basics','工程通识',[
    'introduction-to-mechanical-design-manufacturing-and-automation',
    'engineering-ethics',
    'engineering-economics',
    'introduction-to-engineering-culture'
  ]],
];

function dialControl(dial,onSelect) {
  const motionOff=matchMedia('(prefers-reduced-motion: reduce)');
  let buttons=[],current=0,position=0,drag=null,frame=0;
  function place(item,delta){
    const english=document.documentElement.lang==='en';
    const distance=Math.abs(delta);
    const w=Math.max(0,1-distance);
    const emphasis=w*w*(3-2*w);
    const edge=Math.max(0,Math.min(1,(3.45-distance)*2.2));
    item.style.setProperty('--delta',delta);
    // Place label origins along the left edge of an ellipse. The hit area
    // stays horizontal so short labels are as easy to select as long ones.
    const angle=delta*Math.PI/10.5;
    const arc=1-Math.cos(angle);
    item.style.setProperty('--dy',3.45*Math.sin(angle));
    item.style.setProperty('--indent', ((english?10:18)+arc*(english?25:43))+'%');
    item.style.setProperty('--angle',(-delta*(english?.7:1.2))+'deg');
    item.style.setProperty('--zoom',1-.037*distance+(english?.16:.29)*emphasis);
    item.style.setProperty('--softness',Math.min(1.15,distance*.36)+'px');
    item.style.opacity=(.82-.105*distance+.18*emphasis)*edge;
  }
  function paint(value){
    position=value;
    const n=buttons.length;
    buttons.forEach((button,i)=>{
      const delta=wrap(i-position+n/2,n)-n/2;
      place(button,delta);
    });
    const nearest=wrap(Math.round(position),n);
    buttons.forEach((b,i)=>{
      const pressed=String(i===nearest);
      if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
    });
  }
  function updateSelection(i){
    const next=wrap(i,buttons.length);
    if(next===current)return;
    const previous=buttons[current];
    previous.tabIndex=-1;
    current=next;
    buttons[current].tabIndex=0;
    if(dial.contains(document.activeElement))buttons[current].focus({preventScroll:true});
    onSelect(current);
  }
  // Keep the continuous position separate from the selected course. Re-grabbing
  // during a snap starts at the last painted position, even across the seam.
  function settle(target){
    cancelAnimationFrame(frame);
    updateSelection(target);
    const start=position, distance=target-start;
    if(motionOff.matches || Math.abs(distance)<.002)return paint(target);
    const began=performance.now();
    const duration=235+Math.min(3,Math.abs(distance))*105;
    function animate(now){
      const progress=motionOff.matches?1:Math.min(1,Math.max(0,(now-began)/duration));
      const eased=progress*progress*(3-2*progress);
      paint(start+distance*eased);
      if(progress<1)frame=requestAnimationFrame(animate);
    }
    frame=requestAnimationFrame(animate);
  }
  function select(i){
    // Keep the requested arrow direction even when both neighbours are the same.
    const n=buttons.length;
    const delta=wrap(i-current+Math.floor(n/2),n)-Math.floor(n/2);
    settle(current+Math.round((position-current)/n)*n+delta);
  }
  function finish(e){
    if(!drag || (e && drag.id!==e.pointerId))return;
    const released=e?.type==='pointerup';
    const {timer,hit,moved,velocity,time}=drag;
    clearTimeout(timer);
    drag=null;
    dial.classList.remove('grabbing');
    if(released && !moved && hit!==null)return settle(hit);
    // A slow stop or a pause means precise placement. Bound fast flicks so
    // a short group never jumps a full revolution on release.
    const limit=buttons.length===2 ? .42 : .72;
    const coast=moved && released && !motionOff.matches && e.timeStamp-time<75
      ? Math.max(-limit,Math.min(limit,velocity*95)) : 0;
    settle(Math.round(position+coast));
  }
  // A tab switch can consume the release without a pointercancel. Snap to
  // the visible group and never apply a click or throw from a lost gesture.
  function interrupt(){
    if(!drag)return;
    const {id}=drag;
    finish();
    if(dial.hasPointerCapture(id))dial.releasePointerCapture(id);
  }
  window.addEventListener('blur',interrupt);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
  dial.addEventListener('pointerdown',e=>{
    if(e.button!==0 || drag || buttons.length<2)return;
    const item=e.target.closest('[data-choice]');
    e.preventDefault();
    cancelAnimationFrame(frame);
    dial.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,origin:e.clientY,start:position,time:e.timeStamp,velocity:0,
      hit:item?Math.round(position+Number(item.style.getPropertyValue('--delta'))):null,
      step:buttons[current].getBoundingClientRect().height,
      timer:setTimeout(()=>dial.classList.add('grabbing'),160)};
  });
  dial.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const pixels=drag.origin-e.clientY;
    if(!drag.moved && Math.abs(pixels)<4)return;
    drag.moved=true;
    dial.classList.add('grabbing');
    const value=drag.start+pixels/drag.step;
    const dt=Math.max(1,e.timeStamp-drag.time);
    const velocity=(value-position)/dt;
    drag.velocity=velocity*drag.velocity<=0 || dt>75?velocity:.65*drag.velocity+.35*velocity;
    if(Math.abs(pixels)<9)drag.velocity=0;
    drag.time=e.timeStamp;
    paint(value);
    updateSelection(Math.round(value));
  });
  for(const event of ['lostpointercapture','pointercancel','pointerup'])dial.addEventListener(event,finish);
  dial.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b && !e.detail)select(buttons.indexOf(b));
  });
  dial.addEventListener('keydown',e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || drag)return;
    const keys={ArrowDown:1,ArrowUp:-1};
    const target=e.key==='Home'?0:e.key==='End'?buttons.length-1:current+keys[e.key];
    if(!Number.isInteger(target))return;
    e.preventDefault();
    select(target);
    buttons[current].focus({preventScroll:true});
  });
  // Ratchet a mouse wheel by one category. Accumulate small trackpad deltas.
  let scroll=0, last=0, advanced=-Infinity;
  dial.addEventListener('wheel',e=>{
    if(e.ctrlKey || e.metaKey || !e.deltaY || Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    e.preventDefault();
    if(drag)return;
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?dial.clientHeight:1);
    const now=performance.now();
    if(now-last>130 || scroll*dy<0)scroll=0;
    last=now;
    scroll+=dy;
    if(Math.abs(scroll)<16 || (Math.abs(dy)<80 && now-advanced<125))return;
    select(current+Math.sign(scroll));
    if(dial.contains(document.activeElement))buttons[current].focus({preventScroll:true});
    scroll=0;
    advanced=now;
  },{passive:false});
  function reset(labels,index){
    scroll=0;
    cancelAnimationFrame(frame);
    clearTimeout(drag?.timer);
    drag=null;
    dial.classList.remove('grabbing');
    current=index;
    dial.innerHTML=labels.map((label,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===current}" tabindex="${i===current?0:-1}">${label}</button>`).join('');
    buttons=[...dial.children];
    paint(index);
  }
  return {reset,interrupt,language:()=>paint(position)};
}

// The home camera owns #courses. Keep its selection separate from document anchors.
export function mount(site,courses,home=null) {
  const {main,ui,renderCourseRow,reader}=site;
  // The film player records the original bilingual list and search field.
  if(!reader){
    main.innerHTML=`<div class="wrap page-wrap"><div class="page-intro"><h1>Courses / 课程</h1></div>
      <div class="search-bar"><label for="course-search">Search courses / 搜索课程</label><input id="course-search" type="search"></div>
      <div class="course-list"></div></div>`;
    const input=main.querySelector('input');
    const filter=()=>main.querySelector('.course-list').innerHTML=courses.filter(c=>matches(c,input.value)).map(renderCourseRow).join('');
    input.oninput=filter;
    filter();
    return;
  }
  main.innerHTML=`<div class="wrap page-wrap course-explorer">
    <section class="course-stage">
      <header class="page-intro">
        <h1 tabindex="-1">${ui('Courses','课程')}</h1>
        ${home || !new URLSearchParams(location.search).has('via')?'':'<a class="course-return" href="index.html" aria-label="Back / 返回"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>'}
        <div class="subject-dial" role="group" aria-label="Subjects / 课程分类"></div>
        <a class="review-start" href="course.html?review=1${home?'&amp;via='+encodeURIComponent(JSON.stringify(['index.html#courses'])):''}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2 7M3 5v6h6m-1 1 3 3 5-6"/></svg>${ui('Course review','跨课复习')}</a>
      </header>
      <article class="course-glass course-fan" aria-label="Courses / 课程">
        <div class="hand"></div>
        <div class="group-list fan-wheel" role="slider" tabindex="0" aria-label="Select course / 选择课程" aria-valuemin="1"></div>
      </article>
    </section>
  </div>`;
  const $=s=>main.querySelector(s);
  const deck=$('.course-glass'), hand=deck.querySelector('.hand');
  const motionOff=matchMedia('(prefers-reduced-motion: reduce)');
  let changeEffect;
  motionOff.addEventListener('change',()=>{
    if(motionOff.matches)changeEffect?.cancel();
  });
  const byId=new Map(courses.map(c=>[c.id,c]));
  const groups=subjects.map(([key,en,zh,ids])=>({
    key,label:ui(en,zh),list:ids?ids.map(id=>byId.get(id)).filter(Boolean):courses
  })).filter(g=>g.list.length);
  let active=0, current,saveAnchor=false;
  const fan=createFan(deck,site,{courseTopics},id=>{
    current=byId.get(id);
    const anchor='course-'+id;
    $('h1').id=anchor;
    if(home)home.id=id;
    else if(saveAnchor)window.MechNav.replaceView('#'+anchor,deck);
  },(card,c,topics)=>linkCard(site,card,c,topics));
  function selectGroup(i,c=current,animate=true){
    active=i;
    const {key,list}=groups[i];
    if(home)home.subject=key;
    saveAnchor=animate;
    fan.reset(list,Math.max(0,list.indexOf(c)));
    saveAnchor=true;
    changeEffect?.cancel();
    if(animate&&!motionOff.matches)changeEffect=hand.animate?.(
      [{opacity:.45,translate:'0 7px'},{opacity:1,translate:'0 0'}],
      {duration:230,easing:'ease-out'});
  }
  const dial=dialControl($('.subject-dial'),i=>selectGroup(i));
  function restore(id,key){
    const c=byId.get(id);
    const i=Math.max(0,groups.findIndex(g=>g.key===key && g.list.includes(c)));
    dial.reset(groups.map(g=>g.label),i);
    selectGroup(i,c||courses[0],false);
  }
  if(!home && site.courses.some(c=>c.isPractice && location.hash==='#course-'+c.id)){
    history.replaceState(null,'',location.pathname+location.search);
  }
  const anchorId=()=>location.hash.slice('#course-'.length);
  restore(home?home.id:anchorId(),home?.subject);
  if(!home)window.addEventListener('hashchange',()=>{
    if(location.hash.startsWith('#course-') && anchorId()!==current.id)restore(anchorId());
  });
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||main.closest('[inert]'))return;
    if(e.target!==document.body&&e.target!==$('h1'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')fan.handleKey(e);
    else if(e.key==='Enter'&&!e.repeat){
      e.preventDefault();$('.open-course').click();
    }
  });
  // Keep the course-only keyboard search and bookmarked queries anchored to the mast.
  const lookup=mountLookup(document.querySelector('#site-header .nav-search'),$('.course-explorer'),courses,site.courseUrl,home);
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||main.closest('[inert]'))return;
    if(e.key==='/'&&!e.target.closest('input,textarea,[contenteditable],dialog')){
      e.preventDefault();lookup.open();
    }
  });
  // A course chosen in search should be the one shown when the reader returns.
  $('.lookup-results').addEventListener('click',event=>{
    const link=event.target.closest('.lookup-course');
    if(!home||!link||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    restore(new URL(link.href).searchParams.get('id'),groups[active].key);
  });
  window.MechNav.onLanguage(()=>{dial.language();fan.language()});
  if(home)return {
    finish(){dial.interrupt();fan.finish()},
    showCourse(id){
      if(current.id!==id)restore(id,groups[active].key);
      lookup.clear();
    }
  };
}

function matches(c,value){
  return (c.nameEn+' '+c.nameZh).toLowerCase().includes(value.trim().toLowerCase());
}
