import {questionUnits} from './question-units.js';
import {courseIds} from './courses.js?v=9';
import {createInterview} from './interview.js?v=4';
import {oralAnswers} from './oral-answers.js';
import {materialDefs} from '../material-tools.js';
import {forCourse,series,illustration} from './cross-practice.js?v=3';
import {linksFor} from './topic-links.js';

export function mount(site,course,sets,content,subject,cnc){
const {lessons,application}=subject||cnc;
const {mill,diagram,referenceSketch}=cnc||{};
const model=sets[course.id],topics=model.topics;
const control=site.courses.find(c=>c.id==='fundamentals-of-control-engineering-in-mechanical-engineering');
const url=site.courseUrl(course.id);
const notes=()=>url+'&amp;view=notes';
const root=document.createElement('section');
root.id='cnc-studio';
const $=s=>root.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const t=(zh,english)=>document.documentElement.lang==='en'?english:zh;
const tr=pair=>t(...pair);
const local=obj=>t(obj.zh,obj.en);
const name=c=>t(c.nameZh,c.nameEn);
const figs=subject?null:cnc.buildFigures(t);
if(subject)root.classList.add(...subject.className.split(' '));
const startUnit=subject?.startUnit??'cnc';
const modes={map:['课程全景','Overview'],explore:['知识探索','Explore'],speak:['面审训练','Practice']};
const shortNames={cnc:'CNC machine',chain:'CNC system',origin:'Coordinates',mode:'Distance modes',path:'Interpolation',feedback:'Position feedback'};
const marks={
  cnc:[216,243,'M-23 100H70L216 243'],
  chain:[498,174,'M623 100H561L498 174'],
  origin:[152,307,'M-23 270H86L152 307'],
  mode:[534,242,'M623 270H579L534 242'],
  path:[259,292,'M623 440H501L259 292'],
  feedback:[303,369,'M-23 440H136L303 369']
};
const icons={
  parent:'M14.5 5 7.5 12l7 7',
  resume:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',
  map:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M7 15l5-8 5 8Z',
  explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.5 5.5L8 16l2.5-5.5Z',
  speak:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
  ask:'M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7l-6 4ZM10 8a2 2 0 1 1 3 1.7Q12 10.2 12 11.4M12 14h.01',
  next:'M4 12h16m-7-7 7 7-7 7',
  stars:'M6 14l4-7m4-1 4 3m0 4-3 4m-4 1-4-1M7 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M14 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M22 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M15 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  play:'M6 4l13 8-13 8Z',pause:'M8 5v14m8-14v14',again:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  close:'M5 5l14 14M19 5 5 19',expand:'M6 9l6 6 6-6',
  cross:'M4 6h2c5 0 7 12 12 12h3m-4-4 4 4-4 4M4 18h2q2 0 4-3m4-6q2-3 4-3h3m-4-4 4 4-4 4'
};
const icon=key=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
const btn=(action,text,cls='',extra='')=>`<button type="button" class="${cls}" data-action="${action}" ${extra}>${text}</button>`;
const tool=(action,key,label)=>btn(action,icon(key),'tool',`title="${label}" aria-label="${label}"`);
const arrow=(label)=>label+icon('next');
const grades=[['还需练习','Try again'],['需要提示','With a hint'],['独立说清','On my own']];
const label=x=>t(x.name.zh,subject?x.name.en:shortNames[x.id]??x.name.en);
const topic=()=>topics.find(x=>x.id===state.id);
const branches=questionUnits[course.id];
const groups={guided:['引导口述','Guided practice'],mix:['随机提问','Mixed questions'],case:['综合面审','Applied interview']};
const setsHere=forCourse(course.id);
const crossTitle=['跨课串讲','Cross-course practice'];
const textPair=pair=>site.pair(pair.en,pair.zh);
const interview=createInterview({course,content,branches,
  samples:oralAnswers[course.id],series,figure,sourceName:id=>name(site.courses.find(c=>c.id===id)),t,local,btn,icon,arrow,textPair,sketch:subject?null:referenceSketch});
const total=4;
let animation,state,playbackObserver;
root.innerHTML=(subject?.defs??materialDefs)+`<div class="crumbs">
  <a class="course-return" href="index.html?course=${encodeURIComponent(course.id)}#courses">
    <svg class="deck" viewBox="0 0 40 34" aria-hidden="true">
      <rect x="12" y="7" width="16" height="23" rx="3"/>
      <rect x="12" y="7" width="16" height="23" rx="3"/>
      <rect x="11.5" y="4" width="17" height="25" rx="3.5"/>
      <circle cx="20" cy="16.5" r="2.5"/>
    </svg>
    <svg class="exit" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4h10v16H10M15 12H3m5-5-5 5 5 5"/></svg>
    <span class="exit-name">${site.ui('Courses','课程面审')}</span>
  </a>
  <nav></nav><a class="star-map" href="${url}&amp;view=bubbles">${icon('stars')}${site.ui('Star Map','知识星图')}</a>
</div><div class="stage" tabindex="-1"></div>
<dialog aria-labelledby="detail-title"></dialog>`;
const main=$('.stage'),dialog=$('dialog');
const integer=(value,low,high,otherwise)=>value!==null&&/^\d+$/.test(value)&&+value>=low&&+value<=high?+value:otherwise;
function initial(id,q){
  if(subject)return subject.initial(id,q);
  const stage=topics.find(x=>x.id===id).questions[q];
  const example={cnc:0,chain:54,origin:1,mode:0,path:1,feedback:48};
  return {frame:id==='feedback'?100:50,value:stage?.exampleSetting??example[id]};
}
function example(id){
  return {...initial(id,0),...(!subject&&id==='feedback'?{value:48}:{})};
}
function reading(id,v,fallback){
  if(subject)return subject.reading(id,v,fallback,integer);
  return ['chain','feedback'].includes(id)?integer(v,45,55,fallback):integer(v,0,1,fallback);
}
// The short URL also travels through the existing study-return stack. Never
// depend on a captured DOM node or an in-memory history entry for restoration.
function readURL(p=new URLSearchParams(location.search)){
  const unit=topics.find(x=>x.id===p.get('unit'))?.id||startUnit;
  const view=Object.hasOwn(modes,p.get('studio'))?p.get('studio'):'map';
  const panels=['summary','ask','core','training'];
  if(!subject)panels.push('bridge');
  const candidate=p.get('branch')||'';
  const [i,j]=candidate.split('.').map(Number);
  const branch=/^\d+\.\d+$/.test(candidate) && j<=content.questions[i]?.followUps.length?candidate:'0.0';
  const order=(p.get('order')||'').split('.').map(x=>integer(x,0,topics.length*4-1,-1));
  const set=setsHere.find(([key])=>key===p.get('set'))?.[0];
  const kind=set&&p.get('kind')==='cross'?'cross':p.get('kind')==='case'?'case':p.get('kind')==='mix'&&order.length===4&&!order.includes(-1)?'mix':'guided';
  const q=view==='speak'?integer(p.get('q'),0,total,0):0;
  if(view!=='speak'||(q<total&&kind!=='cross'))panels.push('related');
  const sheet=panels.includes(p.get('panel'))?p.get('panel'):'';
  const scores=(p.get('grades')||'').slice(0,4).split('').map(x=>integer(x,0,2,null));
  const current={view,id:unit,sheet,branch,q,kind,set,order,grades:scores,
    parentShown:integer(p.get('parentShow'),0,2,0),shown:integer(p.get('show'),0,2,0),
    reading:integer(p.get('reading'),45,55,48),retry:p.has('retry')};
  const scenario=p.get('kind')==='scenario'&&set;
  if(view==='speak'&&(p.get('kind')==='interview'||scenario)){
    Object.assign(current,interview.read(p,scenario||undefined),{sheet:sheet==='training'?sheet:''});
  }
  const item=exercise(current,Math.min(current.q,total-1));
  const defaults=view==='speak'?initial(item.unit,item.step):example(unit);
  current.frame=integer(p.get('frame'),0,100,defaults.frame);
  current.value=reading(view==='speak'?item.unit:unit,p.get('value'),defaults.value);
  const [frame,value]=(p.get('from')||'').split('.');
  if(frame)current.previous={frame:integer(frame,0,100,50),value:reading(unit,value,example(unit).value)};
  if(view==='explore' && p.get('entry')?.length<=512){
    const entry=new URLSearchParams(p.get('entry'));
    if(['map','speak'].includes(entry.get('studio')))current.entry=entry;
  }
  return current;
}
const studioKeys=['thread','run','phase','studio','unit','frame','value','show','grades','order','q','kind','set','retry','from','panel','reading','branch','parentShow','entry'];
function lessonParams(s){
  const p=new URLSearchParams();
  if(s.view!=='map')p.set('studio',s.view);
  if(s.id!==startUnit)p.set('unit',s.id);
  if(s.view!=='map'){p.set('frame',s.frame);p.set('value',s.value)}
  if(s.view==='speak'){
    p.set('q',s.q);
    if(interview.isRound(s))interview.write(p,s);
    if(s.kind!=='guided')p.set('kind',s.kind);
    if(s.kind==='cross')p.set('set',s.set);
    if(s.kind==='mix')p.set('order',s.order.join('.'));
    if(s.grades.length)p.set('grades',Array.from(s.grades,v=>v??'x').join(''));
    if(s.previous)p.set('from',s.previous.frame+'.'+s.previous.value);
    if(s.retry)p.set('retry','1');
  }
  if(s.sheet)p.set('panel',s.sheet);
  if(s.sheet==='ask'){
    p.set('branch',s.branch);
    if(s.parentShown)p.set('parentShow',s.parentShown);
  }
  if(s.sheet==='bridge')p.set('reading',s.reading);
  if(s.shown)p.set('show',s.shown);
  if(s.view==='explore' && s.entry)p.set('entry',s.entry.toString());
  return p;
}
function save(push=false,hasParent=history.state?.cncParent){
  const u=new URL(location.href);
  u.hash='';
  for(const k of studioKeys)u.searchParams.delete(k);
  for(const [k,v] of lessonParams(state))u.searchParams.set(k,v);
  const cncExplore=state.view==='explore' && !state.sheet && (push || !!history.state?.cncExplore);
  history[push?'pushState':'replaceState']({...history.state,cncParent:!!hasParent,cncExplore},'',u);
}
function route(change){
  pause();
  const inside=!!state.sheet;
  const parent=inside?history.state?.cncParent:false;
  const entering=change.view==='explore';
  if(!inside || entering)save();
  if(entering){
    // Keep only this studio's fields, never a destination URL or a nested trail.
    change.entry=lessonParams(state);
    change.entry.set('studio',state.view);
  }
  state={...state,sheet:'',shown:0,...change};
  // Drill down in one overlay. Closing it returns to the underlying lesson.
  save(entering||!inside||(!parent&&!state.sheet),!!state.sheet&&(!inside||parent));
  if(state.sheet)openSheet();
  else render();
}
// A return within the course belongs to its destination. The outer link
// always leaves the studio, regardless of the selected mode.
function sourceMode(){
  if(state.view==='speak')return state.previous?'explore':'map';
  if(state.view!=='explore')return null;
  if(state.entry?.get('panel')==='ask')return 'ask';
  return state.entry?.get('studio')||'map';
}
function header(){
  const nav=$('nav'),source=sourceMode();
  nav.setAttribute('aria-label',t('课程导航','Course navigation'));
  nav.style.setProperty('--slot',Object.keys(modes).indexOf(state.view));
  nav.innerHTML=Object.entries(modes).map(([key,val])=>{
    const current=state.view===key,resume=source===key;
    const action=resume&&state.view==='explore'?'return':key;
    const attrs=current?'aria-current="page"':resume?
      `aria-label="${t('返回','Back to ')+tr(val)}"`:'';
    return btn(action,icon(resume?'resume':key)+tr(val),resume?'lesson-return':'',attrs);
  }).join('');
}
function overview(){
  const title=subject?tr(subject.headline):t('一段程序，怎样让铣刀沿指定路径加工？','How does a program guide a milling cutter along a path?');
  const heading=`<header class="heading">
      <h1>${name(course)}</h1>
      <p>${title}</p>
      <div class="course-meta"><span>${course.credits.toFixed(1)} ${t('学分','credits')}</span>
        ${btn('summary',t('课程概述','Course summary')+icon('expand'),'link','aria-haspopup="dialog"')}
      </div>
    </header>`;
  if(subject)return heading+subject.overview(state.id,{topics,btn,t,tr,label});
  const nodes=topics.map(x=>{
    const [cx,cy,d]=marks[x.id];
    return `<g class="lead" data-point="${x.id}"><path d="${d}"/><circle cx="${cx}" cy="${cy}" r="11"/><circle cx="${cx}" cy="${cy}" r="5"/></g>`;
  }).join('');
  return heading+`<div class="drawing-space"><div class="blueprint">
      <svg class="machine" viewBox="-240 0 1080 540" role="img" aria-label="${t('立式数控铣床及六个知识主题','Vertical CNC mill with six topics')}">${mill()}${nodes}</svg>
      ${topics.map(x=>btn('topic-'+x.id,`<strong>${label(x)}</strong><span>${tr(lessons[x.id].caption)}</span>`,'hot '+x.id,`data-label="${x.id}"`)).join('')}
    </div></div>`;
}
function blueprintEvents(){
  const surface=$('.blueprint');
  function highlight(id){
    for(const el of surface.querySelectorAll('[data-point],[data-label]')){
      el.classList.toggle('lit',(el.dataset.point||el.dataset.label)===id);
    }
  }
  // The saved unit controls the lesson, not the hover preview.
  const focused=()=>surface.querySelector('[data-label]:focus-visible')?.dataset.label;
  surface.onpointerover=e=>highlight(e.target.closest('[data-label]')?.dataset.label||
    e.target.closest('[data-point]')?.dataset.point||focused());
  surface.onpointerleave=surface.onpointercancel=()=>highlight(focused());
  surface.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible'))highlight(e.target.dataset.label);
  });
  surface.addEventListener('focusout',()=>highlight());
}
function exercise(s,index){
  if(interview.isRound(s))return {unit:interview.unit(s),step:0};
  if(s.kind==='cross'){
    // Keep the studio's own topic in its URL. The linked diagram carries
    // the other course's topic and physical settings independently.
    return {...series[s.set].steps[index],unit:s.id,step:0};
  }
  if(s.kind==='case')return {...application[index],step:0};
  const key=s.order[index],mixed=s.kind==='mix';
  const unit=mixed?topics[Math.floor(key/4)].id:s.id;
  const step=mixed?key%4:index;
  const item=topics.find(x=>x.id===unit),lesson=lessons[unit];
  const row=item.questions[step];
  const [prompt,hint,answer]=step===3?lesson.change:
    [[row.question.zh,row.question.en],lesson.hints[step],[row.answer.zh,row.answer.en]];
  return {unit,step,prompt,hint,answer};
}
function active(){
  return state.view==='speak'?exercise(state,state.q):{unit:state.id,step:1};
}
function figure(){
  const {unit:id,step}=active(),{value}=state;
  if(state.view==='speak'&&['cross','scenario'].includes(state.kind)){
    const row=series[state.set].steps[state.q];
    const target=site.courses.find(c=>c.id===row.course);
    const href=site.courseUrl(row.course)+'&amp;studio=explore&amp;unit='+row.unit+'&amp;frame='+row.frame+'&amp;value='+row.value;
    return `<a class="lab cross-figure" href="${href}">
      <svg class="plot" viewBox="0 0 510 330" role="img" aria-busy="true"></svg>
      <span>${icon('explore')}${state.kind==='scenario'?t('进入互动图解','Open interactive diagram'):name(target)}${icon('next')}</span></a>`;
  }
  if(state.view==='speak'&&state.kind==='case')
    return '<section class="lab"><svg class="plot" viewBox="0 0 510 330" role="img"></svg></section>';
  const variants={
    path:[t('直线','Line'),t('圆弧','Arc')],
    origin:['W₁ (10, 10)','W₂ (30, 10)'],
    mode:[t('绝对','Absolute')+' · G90',t('增量','Incremental')+' · G91']
  };
  let options='';
  const fixed=state.view==='speak'&&(['chain','feedback'].includes(id)||step===3&&id==='mode');
  if(subject)options=subject.options(id,value,t,btn,state.view,step);
  else if(variants[id]&&!fixed) options=variants[id].map((opt,i)=>btn('variant-'+i,opt,'',`aria-pressed="${value===i}"`)).join('');
  if(!subject&&!fixed&&(id==='chain'||id==='feedback'))options=range('reading',id==='chain'?t('测量值','Reading'):t('终点测量值','Final reading'),value);
  return `<section class="lab" aria-label="${t('交互图解','Interactive diagram')}">
    <svg class="plot" viewBox="0 0 510 330" role="img"></svg>
    <div class="options">${options}</div>
    <div class="transport">
      ${reduced.matches?'':tool('play','play',t('播放','Play'))}
      <input id="progress" type="range" min="0" max="100" value="${state.frame}" aria-label="${t('演示进度','Progress')}">
      <output for="progress">${state.frame}%</output>
      ${tool('again','again',reduced.matches?t('复位','Reset'):t('重播','Replay'))}
    </div>
  </section>`;
}
function range(key,title,value){
  return `<label>${title}<input type="range" id="${key}" min="45" max="55" value="${value}"><output for="${key}">${value} mm</output></label>`;
}
function plot(){
  const {unit:id,step:q}=active(),{frame,value,view}=state;
  if(view==='speak'&&['cross','scenario'].includes(state.kind)){
    const svg=$('.plot');
    illustration(series[state.set].steps[state.q],t).then(body=>{
      if(!svg.isConnected)return;
      svg.innerHTML=body;
      describe(svg);
    }).catch(()=>{
      if(svg.isConnected)svg.outerHTML='<span>'+t('打开原课图解','Open the diagram in the course')+'</span>';
    }).finally(()=>svg.removeAttribute('aria-busy'));
    return;
  }
  if(view==='speak'&&state.kind==='case'){
    const svg=$('.plot');
    svg.innerHTML=subject?subject.caseDiagram(state.q,t):diagram(state.q,t);
    describe(svg);
    return;
  }
  const stage=view==='speak'?Math.min(q,2):1;
  const svg=$('.plot');
  const variant=q===3&&view==='speak';
  const drawing=variant?({cnc:'reverseTable',mode:'zeroStart'}[id]||id):id;
  svg.innerHTML=subject?subject.draw(id,frame,value,t,view,q):figs[drawing].draw(frame/100,variant&&id==='origin'?1:stage,value);
  describe(svg);
  // Some diagrams use named stops on the timeline. Keep the controls in sync
  // when scrubbing, playing or restoring a URL, including between stops.
  if(subject?.frameOption){
    const selected=subject.frameOption(id,frame);
    for(const button of $('.options').querySelectorAll('button')){
      const pressed=String(button.dataset.action==='variant-'+selected);
      if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
    }
  }
  $('#progress').value=frame;
  const readout=subject?.progress(id,frame,t,value)??frame+'%';
  $('output[for="progress"]').textContent=readout;
  $('#progress').setAttribute('aria-valuetext',readout);
}
function playing(on){
  const b=$('[data-action=play]');
  if(!b)return;
  b.innerHTML=icon(on?'pause':'play');
  b.title=on?t('暂停','Pause'):t('播放','Play');
  b.setAttribute('aria-label',b.title);
}
function pause(){
  playbackObserver?.disconnect();
  playbackObserver=null;
  cancelAnimationFrame(animation);animation=null;playing(false);
}
function play(restart){
  if(animation&&!restart){pause();save();return}
  pause();
  if(restart||state.frame===100)state.frame=0;
  plot();
  if(reduced.matches){save();return}
  const msPerStep=subject?.msPerStep?.(active().unit,state.value)??54;
  const start=performance.now()-state.frame*msPerStep;
  const drawing=$('.plot');
  // Like the workshop, keep the last visible step until the learner resumes.
  if('IntersectionObserver' in window){
    playbackObserver=new IntersectionObserver((entries,observer)=>{
      if(observer!==playbackObserver||entries.at(-1).isIntersecting)return;
      pause();
      if(drawing.isConnected)save();
    });
    playbackObserver.observe(drawing);
  }
  playing(true);
  function tick(now){
    // A media change re-renders and pauses the player. Polling .matches
    // from this frame can consume the pending change before controls update.
    if(!drawing.isConnected||document.hidden){pause();return}
    const f=Math.min(100,Math.max(0,Math.floor((now-start)/msPerStep)));
    if(f!==state.frame){state.frame=f;plot()}
    if(f<100)animation=requestAnimationFrame(tick);
    else{pause();save()}
  }
  animation=requestAnimationFrame(tick);
}
function bridge(){
  const id=active().unit;
  const related=btn('related',icon('cross')+t('跨课探索','Related courses'),'link');
  if(subject)return related+(subject.bridge?.(id,url,t,icon)??'');
  return related+(['feedback','chain','path'].includes(id)||state.view==='speak'
    ?btn('bridge',icon('explore')+t('闭环控制','Closed-loop control'),'link'):'');
}
function related(){
  const id=active().unit;
  const links=linksFor(course.id,id).map(link=>{
    const dest=site.courses.find(c=>c.id===link.course);
    return '<a class="concept-link" href="'+site.courseUrl(dest.id)+'&amp;studio=explore&amp;unit='+link.unit+'"><small>'+
      name(dest)+'</small><strong>'+arrow(tr(link.question))+'</strong></a>';
  }).join('');
  return '<div class="kicker">'+t('跨课探索','Related courses')+'</div><h2 id="detail-title">'+
    label(topics.find(x=>x.id===id))+'</h2>'+links+(subject?.related?.(id,{site,t,tr,arrow})??'');
}
function explore(){
  const item=topic(),lesson=lessons[item.id];
  const questionLink=sourceMode()==='ask'?
    btn('return',icon('resume')+icon('ask'),'lesson-return question-link',`aria-label="${t('返回追问','Back to question')}"`):'';
  return `<header class="topic-heading">
      <div class="topic-position">${questionLink}<h1>${label(item)}</h1></div>
      <p>${local(item.questions[0].question)}</p>
    </header>
    <div class="workspace">${figure()}<section class="copy">
    <p>${tr(lesson.intro)}</p><p class="try">${tr(lesson.tryIt)}</p>
    <div class="actions">${btn('core',icon('book')+t('核心知识','Core knowledge'),'link')}
    ${bridge()}</div>
    ${sourceMode()==='speak'?'':'<div>'+btn('guided',arrow(t('试着口述','Try explaining')),'primary')+'</div>'}
    </section></div>`;
}
function describe(svg){
  svg.setAttribute('aria-label',Array.from(svg.querySelectorAll('text'),el=>el.textContent).join(' · '));
}
function question(){
  const {shown,q,kind}=state;
  const row=active(),unit=topics.find(x=>x.id===row.unit);
  const cross=kind==='cross'?series[state.set]:null;
  const steps=cross?cross.steps.map(x=>tr(x.title)):kind==='case'?application.map(x=>tr(x.title)):kind==='mix'?
    ['01','02','03','04']:[t('读图','Read'),t('追问','Follow-up'),t('深入','Go deeper'),t('换个条件','Change a condition')];
  const reveal=shown===2?`<p class="answer">${tr(row.answer)}</p>
    <small>${t('自评后继续','Rate your answer to continue')}</small>
    <div class="ratings">${grades.map((g,i)=>btn('grade-'+i,tr(g))).join('')}</div>`:
    `${shown===1?'<p class="try">'+tr(row.hint)+'</p>':''}
    <div class="actions">${shown===0?btn('hint',t('关键词提示','Get a hint'),'link'):''}
    ${btn('answer',t('看参考回答','Show sample answer')+icon('expand'),'link warm')}</div>`;
  return `<div class="workspace">${figure()}<section class="copy">
    <div class="kicker">${cross?tr(cross.title):kind==='case'?tr(groups.case):label(unit)} · ${t('自编练习','Original practice')}</div>
    <div class="steps">${steps.map((s,i)=>`<span ${q===i?'class="here" aria-current="step"':''}>${s}</span>`).join('')}</div>
    <h1>${tr(row.prompt)}</h1>${reveal}
    ${cross?'':'<div class="actions">'+bridge()+'</div>'}
    </section></div>`;
}
function recap(){
  return `<section class="recap"><div class="kicker">${t('本轮自评','Self-assessment')} · ${state.kind==='cross'?tr(series[state.set].title):tr(groups[state.kind])}</div>
    <h1>${t('哪些问题还想再练一次？','What would you like to try again?')}</h1>
    ${Array.from({length:total},(_,i)=>btn('retry-'+i,
      `<span>${tr(exercise(state,i).prompt)}</span><small>${tr(grades[state.grades[i]]||['未练习','Not tried'])} ${icon('again')}</small>`,'result')).join('')}
    <div class="foot"><a href="${url}&amp;review=1">${t('复习本课','Review this course')}</a>
    ${btn('repeat',arrow(t('重练本组','Repeat set')),'primary')}</div></section>`;
}
function option(key,text){
  return btn(key,'<span>'+text+'</span>'+icon('next'),'choice');
}
function summary(){
  return `<div class="kicker">${name(course)}</div><h2 id="detail-title">${t('课程概述','Course summary')}</h2>
    ${textPair(content.overview)}
    <div class="kicker">${t('从概述继续追问','Follow-up questions')}</div>
    ${content.questions.map((x,i)=>option('ask-'+i+'.0',local(x.q))).join('')}`;
}
function ask(){
  const [i,j]=state.branch.split('.').map(Number),parent=content.questions[i];
  const row=j?parent.followUps[j-1]:parent;
  const unit=branches[i][j];
  const sample=oralAnswers[course.id]?.[i];
  const termId=sample?.terms[j];
  const term=state.shown&&termId&&model.terms.find(x=>x.id===termId);
  // Shaft courses share the materials glossary. Their term viewer only
  // resolves entries used by a local topic. The materials tree uses indices.
  const termCourse=term&&course.id!==courseIds.materials&&!topics.some(x=>x.terms.includes(term.id))
    ?courseIds.materials:course.id;
  const response=!state.shown?btn('reveal',t('看参考回答','Show sample answer')+icon('expand'),'warm'):
    j||!sample?textPair(row.a):
    `<section class="spoken"><h3>${t('口述示例','Short answer')}</h3>${textPair(sample)}</section>
    <details class="explanation"${state.shown===2?' open':''}>
      <summary>${t('完整讲解','Full explanation')}${icon('expand')}</summary>${textPair(row.a)}
    </details>`;
  const lesson=label(topics.find(x=>x.id===unit));
  return `<div class="kicker">${local(parent.topic)} · ${j?t('二级追问','Level 2'):t('一级追问','Level 1')} · ${t('自编练习','Original practice')}</div>
    <h2 id="detail-title">${local(row.q)}</h2>
    ${!subject&&i===1?referenceSketch(j===2,t):''}
    ${response}
    ${j?'':parent.followUps.map((x,k)=>option('ask-'+i+'.'+(k+1),local(x.q))).join('')}
    <div class="foot ask-links">
      ${term?'<a class="ask-term" href="'+site.courseUrl(termCourse)+'&amp;term='+term.id+'">'+icon('book')+local(term.name)+'</a>':''}
      ${btn('topic-'+unit,arrow(t('探索','Explore ')+lesson),'link')}
    </div>`;
}
function knowledge(){
  const item=topic();
  if(subject?.knowledge)return subject.knowledge(item,{model,content,t,tr,local,url,notes,textPair,icon,site,arrow});
  const core=content.coreKnowledge[item.core-1];
  const terms=item.terms.map(id=>model.terms.find(x=>x.id===id));
  return `<div class="kicker">${t('核心知识','Core knowledge')} · ${item.core} / ${topics.length}</div>
    <h2 id="detail-title">${t(core.titleZh,core.titleEn)}</h2>
    ${core.paragraphs.map((row,i)=>textPair(row)+(cnc&&item.id==='path'?referenceSketch(i===1,t):'')).join('')}
    <div class="term-list">${terms.map(term=>`<a href="${url}&amp;term=${term.id}">${local(term.name)}</a>`).join('')}</div>
    <div class="foot">
      <a href="${notes()}#core-${item.core}">${icon('book')}${t('相关讲义','Related notes')}</a>
      <a href="${site.articleUrl(core.articleId)}">${arrow(t('看完整图解','Read illustrated article'))}</a>
    </div>`;
}
function training(){
  const info=[t('围绕「'+label(topic())+'」逐层追问','Four steps on '+label(topic())),
    t('从不同主题抽选四道题','Four questions across topics'),
    subject?tr(subject.caseTitle):t('从工件坐标到加工偏差','From coordinates to machining errors')];
  return `<div class="kicker">${name(course)} · ${t('自编练习','Original practice')}</div>
    <div class="recap-top"><h2 id="detail-title">${tr(modes.speak)}</h2>${interview.reviewLink()}</div>
    ${interview.menu()}
    <a class="choice session-entry" href="course.html?review=1&amp;reviewMode=session&amp;set=${setsHere[0][0]}">
      <span>${t('整场模拟面审','Full mock interview')}<small>${t('四门课程连续追问，再做跨课应用','Four courses, then a shared case')}</small></span>${icon('next')}
    </a>
    ${Object.entries(groups).map(([key,title],i)=>option(key,tr(title)+'<small>'+info[i]+'</small>')).join('')}
    <div class="kicker cross-heading">${icon('cross')}${tr(crossTitle)}</div>
    ${setsHere.map(([key,row])=>`<div class="scenario-options">
      ${option('cross-'+key,tr(row.title))}${interview.caseButton(key)}</div>`).join('')}`;
}
function loop(){
  return `<div class="kicker">${name(control)}</div><h2 id="detail-title">${t('闭环控制','Closed-loop control')}</h2>
    <p>${t('测量装置把位置读数送回控制器。控制器比较指令与读数，根据差值调整输出。信号这样回到起点，形成闭环。','A sensor sends a position reading back to the controller. The controller compares it with the target and adjusts its output. This return path closes the loop.')}</p>
    <svg viewBox="0 0 510 330" class="loop" role="img"></svg>
    ${range('loopReading',t('测量位置','Position reading'),state.reading)}
    <p class="note">${t('每毫米误差对应 20 mm/s 的速度请求，指令限幅为 ±60 mm/s。这里只演示一次计算。','Each millimetre of error calls for 20 mm/s. The command is limited to ±60 mm/s. This shows one calculation.')}</p>
    <div class="foot">
      <a class="control-notes" href="${site.courseUrl(control.id)}&amp;view=notes#core-2">${icon('book')}${t('开环与闭环控制','Open and closed loops')}</a>
    </div>`;
}
function openSheet(){
  const content={summary,ask,core:knowledge,training,bridge:loop,related}[state.sheet]();
  const [i,j]=state.branch.split('.').map(Number);
  const parent=state.sheet==='ask'?btn(j?'ask-'+i+'.0':'summary',icon('parent'),'sheet-parent',
    `aria-label="${j?t('一级追问','Parent question'):t('课程概述','Course summary')}"`):'';
  dialog.innerHTML=parent+btn('dismiss',icon('close'),'tool',`aria-label="${t('关闭','Close')}"`)+content;
  // A modal makes the site mast inert. Reuse its language control here.
  if(['ask','summary','training'].includes(state.sheet)){
    const kicker=dialog.querySelector('.kicker');
    kicker.classList.add('oral-heading');
    kicker.insertAdjacentHTML('beforeend',window.MechNav.languageButton);
    window.MechNav.syncButtons(kicker);
  }
  const explanation=dialog.querySelector('.explanation');
  if(explanation)explanation.ontoggle=()=>{
    if(!explanation.isConnected||state.sheet!=='ask')return;
    const shown=explanation.open?2:1;
    if(state.shown!==shown){state.shown=shown;save()}
  };
  if(state.sheet==='bridge'){
    const draw=()=>{
      const svg=$('.loop');
      svg.innerHTML=figs.chain.draw(.86,1,state.reading);
      describe(svg);
    };
    $('#loopReading').oninput=e=>{
      state.reading=e.target.valueAsNumber;
      $('output[for="loopReading"]').textContent=state.reading+' mm';draw();
    };
    draw();
  }
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#detail-title').tabIndex=-1;
  $('#detail-title').focus({preventScroll:true});
}
function render(focus='',keepPosition=false){
  pause();
  if(dialog.open&&!state.sheet)dialog.close();
  const previous=main.dataset.mode;
  main.dataset.mode=state.view;
  const order=Object.keys(modes);
  const direction=previous&&previous!==state.view?Math.sign(order.indexOf(state.view)-order.indexOf(previous)):0;
  main.style.setProperty('--enter-x',direction*18+'px');
  header();
  document.title=name(course)+' · '+tr(modes[state.view])+' · MechAtlas';
  main.innerHTML=state.view==='map'?overview():state.view==='explore'?explore():
    interview.isRound(state)?interview.screen(state):state.q===total?recap():question();
  if(interview.isRound(state)){
    interview.remember(state,lessonParams(state));
    const explanation=main.querySelector('.explanation');
    if(explanation)explanation.ontoggle=()=>{
      if(!explanation.isConnected||state.sheet)return;
      state.shown=explanation.open?2:0;
      save();
      interview.remember(state,lessonParams(state));
    };
  }
  if(state.view==='map')blueprintEvents();
  if($('.plot')){
    plot();
    const progress=$('#progress');
    if(progress)progress.oninput=e=>{pause();state.frame=e.target.valueAsNumber;plot()};
    if(progress&&subject?.nextFrame)progress.onkeydown=e=>{
      const dir={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];
      if(!dir||e.altKey||e.metaKey||e.ctrlKey)return;
      e.preventDefault();
      pause();
      state.frame=subject.nextFrame(active().unit,state.frame,dir);
      plot();save();
    };
    if($('#reading'))$('#reading').oninput=e=>{
      pause();state.value=e.target.valueAsNumber;
      $('output[for="reading"]').textContent=state.value+' mm';plot();
    };
  }
  if(state.sheet)openSheet();
  else if(focus)window.MechNav.focusStep($('[data-action="'+focus+'"]')||$('[data-action="summary"]')||main,$('.answer'));
  else if(!keepPosition){
    main.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
}
function exploreTopic(id,settings=example(id)){
  route({view:'explore',id,q:0,grades:[],...settings});
}
function randomOrder(){
  const ids=topics.map((_,i)=>i);
  return Array.from({length:total},()=>ids.splice(Math.floor(Math.random()*ids.length),1)[0]*4+Math.floor(Math.random()*4));
}
function practice(kind,q=0,scores=[],retry=false,order=state.order,set=state.set){
  const next={view:'speak',q,kind,retry,grades:scores,order,set};
  // Opening a series from the overview gives Explore a relevant local
  // destination. Preserve a saved diagram when starting from Explore.
  if(kind==='cross'&&state.view==='map'){
    next.id=series[set].steps.find(row=>row.course===course.id).unit;
  }
  if(state.view!=='speak')next.previous=state.view==='explore'?{frame:state.frame,value:state.value}:null;
  const row=exercise({...state,...next},Math.min(q,total-1));
  route({...next,...initial(row.unit,row.step)});
}
function dismiss(){
  if(history.state?.cncParent){history.back();return}
  if(state.sheet==='ask')state.shown=0;
  state.sheet='';save(false,false);render();
}
function act(key){
  const [action,...rest]=key.split('-'),arg=rest.join('-');
  switch(action){
    case 'return':{
      pause();
      save();
      // Only go back when this very entry was pushed from inside the studio.
      if(history.state?.cncExplore){history.back();break}
      // Direct links and round trips through another document have no local parent.
      state=state.entry?readURL(state.entry):{...state,view:'map',sheet:''};
      save(false,false);
      render();
      break;
    }
    case 'map':if(state.view!=='map')route({view:'map',q:0});break;
    case 'explore':
      if(state.view==='speak'&&state.previous)exploreTopic(state.id,state.previous);
      else if(state.view==='speak'&&state.q<total)exploreTopic(active().unit);
      else if(state.view!=='explore')exploreTopic(state.id);
      break;
    case 'choose':case 'speak':route({sheet:'training',shown:state.shown});break;
    case 'scenario':{
      const start=interview.enterCase(arg);
      const id=state.view==='map'?series[arg].steps.find(row=>row.course===course.id).unit:state.id;
      const previous=state.view==='explore'?{frame:state.frame,value:state.value}:null;
      route({...start,id,previous});
      break;
    }
    case 'interview':{
      const previous=state.view==='explore'?{frame:state.frame,value:state.value}:null;
      route({previous,...interview.enter(state)});
      break;
    }
    case 'respond':route(interview.advance(state));break;
    case 'assess':route(interview.advance(state,Number(arg)));break;
    case 'thread':route(interview.start(Number(arg)));break;
    case 'another':route(interview.another(state));break;
    case 'restart':route(interview.restart(state));break;
    case 'weak':route(interview.retry(state));break;
    case 'revisit':route(interview.retry(state,Number(arg)));break;
    case 'inspect':exploreTopic(interview.unit(state));break;
    case 'guided':case 'case':practice(action);break;
    case 'cross':practice('cross',0,[],false,[],arg);break;
    case 'mix':practice('mix',0,[],false,randomOrder());break;
    case 'repeat':practice(state.kind);break;
    case 'group':
      state.id=arg;save();render('',true);
      $('[data-action="'+key+'"]').focus({preventScroll:true});break;
    case 'topic':exploreTopic(arg);break;
    case 'related':route({sheet:action,shown:state.shown});break;
    case 'summary':case 'core':route({sheet:action});break;
    case 'ask':{
      const child=!arg.endsWith('.0');
      const fromQuestion=state.sheet==='ask';
      route({sheet:'ask',branch:arg,parentShown:child&&fromQuestion?state.shown:0,
        shown:!child&&fromQuestion?state.parentShown:0});
      break;
    }
    case 'bridge':{
      const id=active().unit;
      route({sheet:'bridge',reading:state.kind!=='case'&&['chain','feedback'].includes(id)?state.value:48,shown:state.shown});
      break;
    }
    case 'dismiss':dismiss();break;
    case 'reveal':state.shown=1;save();openSheet();break;
    case 'variant':
      pause();
      state.frame=subject?.variantFrame?.(active().unit,state.frame,state.value,Number(arg))??state.frame;
      state.value=Number(arg);
      for(const b of $('.options').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.action===key);
      plot();save();break;
    case 'play':play(false);break;
    case 'again':play(true);break;
    case 'hint':case 'answer':
      pause();state.shown=action==='hint'?1:2;save();render(action==='hint'?'answer':'grade-0');break;
    case 'grade':{
      const scores=state.grades.slice();
      scores[state.q]=Number(arg);
      practice(state.kind,state.retry?total:state.q+1,scores);break;
    }
    case 'retry':practice(state.kind,Number(arg),state.grades,true);break;
  }
}
state=readURL();
site.main.replaceChildren(root);
render('',true);
root.addEventListener('click',e=>{
  const target=e.target.closest('[data-action]');
  const mark=e.target.closest('[data-point]');
  if(e.target.closest('a')){pause();save();return}
  if(target)act(target.dataset.action);
  else if(mark)exploreTopic(mark.dataset.point);
  else if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
  }
});
dialog.oncancel=e=>{e.preventDefault();dismiss()};
root.addEventListener('change',e=>{if(e.target.type==='range')save()});
window.addEventListener('popstate',()=>{
  const from=state.sheet;
  state=readURL();
  render(from==='training'?'speak':from);
});
document.addEventListener('readinglanguagechange',()=>{
  const switching=dialog.open&&document.activeElement.matches('.reader-language');
  const picking=$('.mock-picker[open]');
  render('',true);
  if(picking)$('.mock-picker').open=true;
  if(switching)dialog.querySelector('.reader-language')?.focus({preventScroll:true});
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&animation){pause();save()}});
document.addEventListener('click',e=>{
  if(e.target.closest('#site-header')&&animation){pause();save()}
},true);
reduced.addEventListener('change',()=>render('',true));
}
