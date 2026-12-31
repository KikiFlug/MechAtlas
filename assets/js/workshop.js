import {restore,limits,zones,measures} from './workshop-model.js';
import {draw,piston} from './workshop-art.js';

const icons=[
  'M3 20V4m0 16h18M4 18l8-12q2-3 5 0l4 5M4 18l14-7',
  'M3 5h6v5H3zM15 14h6v5h-6zM9 7h9v4m-3-2 3 3 3-3M6 13v4h6',
  'M2 7h8v10H2zM10 9h10v6H10M5 4v16M22 2h-6l-3 5h4z',
  'M2 4h20v5H2zM2 15h20v5H2zM8 2v9m8 2v9',
  'M2 6h15v12H2zM9 6v12m0-8h13v4H9M5 18v4m9-4v4'
];
const keyOf=el=>el?.dataset.action;
export function mount(site,scenes){
  const {esc,main,ui}=site;
  const t=pair=>esc(pair[document.documentElement.lang==='en'?1:0]);
  const root=document.createElement('section');
  root.id='workshop';root.className='page-wrap';
  root.innerHTML=`<header><a class="course-return" href="index.html#courses">${ui('← Courses','← 课程面审')}</a>
    <h1>${ui('Piston rod workshop','活塞杆工坊')}</h1><span class="wk-count"></span></header>
    <nav class="wk-path"></nav><div class="wk-body"><div class="wk-left">
      <div class="wk-view"></div><div class="wk-numbers"></div><div class="wk-controls"></div>
      <details id="wk-model"><summary></summary><p></p></details>
    </div><div class="wk-right"></div></div>`;
  const $=selector=>root.querySelector(selector);
  const btn=(action,label,active=null,cls='')=>`<button type="button" class="${cls}" data-action="${action}" ${active===null?'':'aria-pressed="'+active+'"'}>${label}</button>`;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let scene,s,step,pick,checked,raf=0,last=0;
  function read(){
    const q=new URLSearchParams(location.search);
    s=restore(q);
    scene=scenes.find(item=>item.id===q.get('workshop'))||scenes[0];
    step=['1','2','3','4'].includes(q.get('wk'))?Number(q.get('wk')):0;
    pick=step===3&&['0','1','2'].includes(q.get('choice'))?Number(q.get('choice')):-1;
    checked=q.get('verify')==='1'&&(pick>=0||step===4);
  }
  function save(push=false,continuous=false){
    const url=new URL(location.href),q=url.searchParams;
    q.set('workshop',scene.id);
    for(const [key,val] of Object.entries({...s,wk:step||null,choice:pick<0?null:pick,verify:checked?1:null})){
      if(val===null||limits[key]?.[2]===val)q.delete(key);
      else q.set(key,Math.round(val));
    }
    if(push)history.pushState({},'',url);
    else window.MechNav.replaceView(url,continuous);
  }
  const number=(label,value,unit='')=>`<div><small>${t(label)}</small><strong>${value} <em>${unit}</em></strong></div>`;
  function update(){
    const id=scene.id,m=measures(id,s);
    $('.wk-view').innerHTML=draw(id,s,t,t(scene.name)+' · '+t(scene.layers[0][0]));
    let values;
    if(id==='material')values=number(['钢杆伸长','Steel'],m.steel.toFixed(3),'mm')+
      number(['铝杆伸长','Alloy'],m.al.toFixed(3),'mm')+number(['正应力','Stress'],m.stress.toFixed(1),'MPa');
    if(id==='process')values=number(['当前外径','Diameter'],m.diameter.toFixed(1),'mm')+
      number(['目标外径','Target'],'30.0','mm')+number(['单边余量','Stock per side'],m.allowance.toFixed(2),'mm');
    if(id==='turning')values=number(['车后外径','Diameter'],m.diameter.toFixed(1),'mm')+
      number(['切削速度','Cutting speed'],m.speed.toFixed(1),'m/min')+number(['进给速度','Feed speed'],m.travel.toFixed(1),'mm/min');
    if(id==='fit')values=number(['孔径','Bore'],(30+s.bore/1000).toFixed(3),'mm')+
      number(['杆径','Rod'],(30+s.rod/1000).toFixed(3),'mm')+
      number(m.gap>0?['间隙','Clearance']:m.gap<0?['过盈','Interference']:['等径','Equal sizes'],Math.abs(m.gap),'μm');
    if(id==='hydraulic'){
      piston($('.wk-view'),s.stroke);
      values=number(['理想输出力','Ideal force'],m.force.toFixed(2),'kN')+
        number(['运动速度','Speed'],m.speed.toFixed(1),'mm/s')+number(['回油流量','Return flow'],m.drain.toFixed(2),'L/min');
    }
    $('.wk-numbers').innerHTML=values;
    const status=$('.wk-target');
    if(status){
      status.textContent=t(s.cut===27?['已达到粗车目标 · 单边留量 0.30 mm','Target reached · 0.30 mm per side']:
        s.cut>27?['精加工余量不足 · 减小切深','Too little stock · reduce depth']:['外径偏大 · 增加切深','Diameter too large · increase depth']);
      status.classList.toggle('met',s.cut===27);
    }
    for(const range of root.querySelectorAll('input[type=range]')){
      const text=formatted(range.name);
      range.previousElementSibling.textContent=text;
      range.setAttribute('aria-valuetext',text);
    }
  }
  function formatted(key){
    if(key==='rpm')return s.rpm+' r/min';
    if(key==='cut')return (s.cut/10).toFixed(1)+' mm';
    if(key==='feed')return (s.feed/100).toFixed(2)+t([' mm/转',' mm/rev']);
    if(key==='bore'||key==='rod')return (s[key]>0?'+':'')+s[key]+' μm';
    return s[key]+{pull:' kN',pressure:' MPa',flow:' L/min'}[key];
  }
  function range(key,name){
    const [lo,hi]=key==='rod'?zones[s.fit]:limits[key];
    return `<label><span>${t(name)}</span><output>${formatted(key)}</output><input type="range" name="${key}" min="${lo}" max="${hi}" step="${key==='rpm'?50:1}" value="${s[key]}"></label>`;
  }
  function choices(key,list,value=s[key]){
    return `<div class="wk-choices">${list.map((pair,i)=>btn(key+i,t(pair),value===i)).join('')}</div>`;
  }
  function controls(){
    switch(scene.id){
      case 'material':return range('pull',['轴向拉力','Axial pull']);
      case 'process':return choices('stage',[['毛坯','Blank'],['粗车','Rough'],['精加工','Finish'],['检验','Inspect']]);
      case 'turning':return '<div class="wk-target" role="status"></div>'+range('cut',['背吃刀量','Depth of cut'])+range('rpm',['主轴转速','Spindle speed'])+range('feed',['每转进给量','Feed per turn']);
      case 'fit':return choices('fit',[['间隙配合','Clearance'],['过渡配合','Transition'],['过盈配合','Interference']])+
        range('bore',['孔径偏差','Bore deviation'])+range('rod',['杆径偏差','Rod deviation']);
      case 'hydraulic':return `<div class="wk-motion">${choices('reverse',[['伸出','Extend'],['缩回','Retract']])}
        ${btn('play',playText())}${btn('replay',t(['重播','Replay']))}</div>`+
        range('pressure',['进油压力','Inlet pressure'])+range('flow',['进油流量','Inlet flow']);
    }
  }
  function links(){
    const courses=scene.courses.map(([id,n])=>{
      const c=site.courses.find(item=>item.id===id),topic=site.content[id].coreKnowledge[n-1];
      return `<a href="${site.courseUrl(id)}&amp;view=notes#core-${n}">${t([c.nameZh,c.nameEn])} · ${t([topic.titleZh,topic.titleEn])} ↗</a>`;
    }).join('');
    const articleId=scene.articles[Math.min(step,2)];
    const article=site.knowledge.articles[articleId];
    return `<details id="wk-notes"><summary>${t(['关联课程与图解','Courses and diagrams'])}</summary>
      ${courses}<a href="${site.articleUrl(articleId)}">${t([article.titleZh,article.titleEn])} ↗</a></details>`;
  }
  function lesson(){
    const q=scene.quiz,oral=step===4,idx=scenes.indexOf(scene);
    const stages=[['识图','Explore'],['追问','Why'],['深入','Deeper'],['自测','Check'],['口述','Speak']];
    const [title,explanation]=step<3?scene.layers[step]:oral?[q.oral,q.answer]:[q.q,q.why];
    const result=step===3&&checked?`<strong class="wk-verdict">${pick===q.key?t(['判断正确','Correct']):t(['再想一想','Review'])+' · '+t(q.choices[q.key])}</strong>`:'';
    const next=step<4?t([['继续追问','Follow-up'],['深入理解','Go deeper'],['开始自测','Test yourself'],['脱稿口述','Speak aloud']][step]):
      idx===scenes.length-1?t(['回到选材','Back to materials']):t(['下一站 · ','Next · '])+t(scenes[idx+1].name);
    return `<div class="wk-levels">${stages.map((v,i)=>btn('step'+i,t(v),i===step)).join('')}</div>
      <h2 tabindex="-1">${t(title)}</h2>
      ${step===3?choices('choose',q.choices,pick):''}
      <div aria-live="polite">${result}${step<3||checked?'<p>'+t(explanation)+'</p>':''}</div>
      <div class="wk-actions">${step>=3&&!checked?
        btn('check',t(oral?['看参考回答','Sample answer']:['核对答案','Check answer']),null,'wk-primary'):
        btn('next',next+' →',null,'wk-primary')+(checked?btn('retry',t(['再试一次','Retry'])):'')}</div>
      ${links()}`;
  }
  function render(){
    const idx=scenes.indexOf(scene);
    $('.wk-count').textContent='0'+(idx+1)+' / 05';
    $('.wk-path').setAttribute('aria-label',t(['工坊场景','Workshop stations']));
    $('.wk-path').innerHTML=scenes.map((v,i)=>btn('scene'+i,
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg>${t(v.name)}`,v===scene)).join('');
    $('.wk-controls').innerHTML=controls();
    $('#wk-model summary').textContent=t(['算例与图示说明','Model and assumptions']);
    $('#wk-model p').textContent=t(scene.model)+(scene.id==='hydraulic'?t([' P 为供油口，T 为油箱口。时间为走完全行程所需时长。',' P is supply. T leads to the tank. Time is for a full stroke.']):'');
    $('.wk-right').innerHTML=lesson();
    if(step===3&&!checked&&pick<0)$('[data-action=check]').disabled=true;
    update();
    document.title=t(scene.name)+' · '+$('h1').innerText+' · MechAtlas';
  }

  // The ports and the direction stay fixed for each stroke. No autoplay on navigation.
  const end=()=>s.reverse?0:100;
  const playText=()=>t(raf?['暂停','Pause']:reduced.matches?['看终点','Show end']:['播放','Play']);
  function pause(){
    if(raf)cancelAnimationFrame(raf);
    raf=last=0;
    const play=$('[data-action=play]');
    if(play)play.textContent=playText();
  }
  function tick(now){
    const delta=last?Math.min(64,now-last)/1000:0;
    last=now;
    const travel=Math.min(Math.abs(end()-s.stroke),delta*measures('hydraulic',s).speed);
    s.stroke+=s.reverse?-travel:travel;
    piston($('.wk-view'),s.stroke);
    if(Math.abs(s.stroke-end())<1e-6){s.stroke=end();pause();save()}
    else raf=requestAnimationFrame(tick);
  }
  function play(restart){
    if(raf&&!restart){pause();save();return}
    pause();
    // The controls can be below the diagram in a short window. Bring
    // the piston back into view if the user explicitly asks to watch it.
    const view=$('.wk-view'),box=view.getBoundingClientRect();
    if(box.bottom<=0||box.top>=innerHeight)view.scrollIntoView({block:'center',behavior:'instant'});
    if(reduced.matches)s.stroke=restart?100-end():end();
    else{
      if(restart||s.stroke===end())s.stroke=100-end();
      raf=requestAnimationFrame(tick);
    }
    piston($('.wk-view'),s.stroke);
    $('[data-action=play]').textContent=playText();
    save();
  }
  function stop(){
    if(raf){pause();save()}
  }
  root.addEventListener('input',e=>{
    const input=e.target;
    if(!input.matches('.wk-controls input'))return;
    s[input.name]=input.valueAsNumber;
    update();save(false,input);
  });
  function resetQuestion(n){step=n;pick=-1;checked=false}
  root.addEventListener('click',e=>{
    if(e.target.closest('a')){stop();return}
    const key=keyOf(e.target.closest('button'));
    if(!key)return;
    if(key==='play'||key==='replay'){play(key==='replay');return}
    let focus='[data-action="'+key+'"]',push=false;
    const n=Number(key.at(-1));
    if(key.startsWith('scene')||(key==='next'&&step===4)){
      const next=key==='next'?scenes[(scenes.indexOf(scene)+1)%scenes.length]:scenes[n];
      if(next===scene)return;
      stop();scene=next;resetQuestion(0);push=true;
      $('#wk-model').open=false;focus='h2';
      root.scrollIntoView({block:'start',behavior:'instant'});
    }else if(key.startsWith('step'))resetQuestion(n);
    else if(key==='next'){resetQuestion(step+1);focus='h2'}
    else if(key==='check'){checked=true;focus='.wk-primary'}
    else if(key==='retry'){resetQuestion(step);focus='h2'}
    else if(key.startsWith('choose')){pick=n;checked=false}
    else if(key.startsWith('stage'))s.stage=n;
    else if(key.startsWith('fit')){s.fit=n;s.rod=(zones[n][0]+zones[n][1])/2}
    else if(key.startsWith('reverse')){
      pause();
      if(n!==s.reverse){s.reverse=n;if(s.stroke===end())s.stroke=100-end()}
    }else return;
    render();save(push);
    window.MechNav.focusStep($(focus),key==='check'?$('.wk-actions').previousElementSibling:null);
  });
  window.addEventListener('popstate',()=>{pause();read();render()});
  document.addEventListener('readinglanguagechange',()=>{
    const open=$('#wk-notes').open;render();$('#wk-notes').open=open;
  });
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  reduced.addEventListener('change',()=>{stop();if(scene.id==='hydraulic')render()});
  read();render();main.replaceChildren(root);
  const visibility=new IntersectionObserver(entries=>{
    if(!entries.at(-1).isIntersecting)stop();
  });
  visibility.observe($('.wk-view'));
}
