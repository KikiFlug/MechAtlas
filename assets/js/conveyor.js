import {machine,glyphs,cube,graph,response,loop} from './conveyor-art.js?v=stability-1';

export function mount(site,{parts,tasks},host=null){
  const {main,esc,ui}=site;
  const t=pair=>esc(pair[document.documentElement.lang==='en'?1:0]);
  const root=document.createElement('section');
  root.id='conveyor';
  root.className=host?'cv-embedded':'page-wrap';
  root.innerHTML=`<header><a class="course-return" href="index.html#courses">${ui('← Courses','← 课程面审')}</a>
    <div class="cv-path"></div></header><div class="cv-stage"></div>`;
  if(host)root.querySelector('.course-return').remove();
  const $=s=>root.querySelector(s),stage=$('.cv-stage');
  const control=(key,text,cls='',on=null)=>`<button type="button" data-cv="${key}" class="${cls}" ${on===null?'':'aria-pressed="'+on+'"'}>${text}</button>`;
  const courseLink=([id,n])=>{
    const c=site.courses.find(v=>v.id===id);
    return `<a href="${site.courseUrl(id)}#core-${n}">${t([c.nameZh,c.nameEn])} ↗</a>`;
  };
  let part,level,task,choice,checked,loss,gain,bias;
  function restore(){
    const q=new URLSearchParams(location.search);
    const int=(k,a,b,fallback)=>{const v=Number(q.get(k));return q.has(k)&&Number.isInteger(v)&&v>=a&&v<=b?v:fallback};
    part=parts.find(v=>v.id===q.get('conveyor'))||parts[0];
    level=int('depth',0,2,0);
    task=tasks.find(v=>v.id===q.get('drill'));
    choice=int('pick',0,(task?.options?.length||0)-1,-1);
    checked=q.get('reveal')==='1' && (!task?.options||choice>=0);
    loss=int('load',10,40,30);gain=int('gain',2,6,4);bias=int('bias',5,15,10);
  }
  function save(push=false,continuous=false){
    const url=new URL(location.href),q=url.searchParams;
    for(const [name,value] of Object.entries({conveyor:part.id,depth:level||null,drill:task?.id,
      pick:choice<0?null:choice,reveal:checked?1:null,load:task?loss:null,gain:task?gain:null,bias:task?bias:null})){
      if(value==null)q.delete(name);else q.set(name,value);
    }
    if(push){
      const state={...history.state,fromConveyor:true};
      if(host)state.maTrail=[...(state.maTrail||[]),'conveyor'];
      history.pushState(state,'',url);
    }else window.MechNav.replaceView(url,continuous);
  }
  function overview(){
    const index=parts.indexOf(part),[q,a]=part.layers[level];
    const nodes=parts.map((v,i)=>control('part-'+v.id,`
      <svg viewBox="0 0 28 28" aria-hidden="true"><path d="${glyphs[i]}"/></svg>
      ${t(v.name)}`,'cv-node',v===part)).join('');
    const examples={
      gears:['gear-mesh','齿轮转速','Gear speed'],motor:['motor','电机转差','Motor slip'],
      sensor:['principles','滚筒测速','Roller encoder'],control:['feedback','反馈方向','Feedback direction']
    };
    const example=examples[part.id];
    const labLink=example?'<a class="cv-example" href="'+site.courseUrl(part.courses[0][0])+'&amp;topic='+example[0]+'">'+
      t(example.slice(1))+' →</a>':'';
    const levels=[['识图','Explore'],['追问','Follow-up'],['深入','Go deeper']];
    return `<div class="cv-left">
      ${machine(parts,index,t)}
      <nav class="cv-nodes" aria-label="${t(['部件','Parts'])}">${nodes}</nav>
      <div class="cv-related">${labLink}<a class="cv-3d" href="atlas.html?focus=${part.module}&amp;part=${part.id}">${cube}${t(['在三维整机中查看','View in 3D'])} ↗</a></div>
    </div>
    <section class="cv-right">
      <div class="cv-levels">${levels.map((v,i)=>control('level'+i,t(v),'',i===level)).join('')}</div>
      <h2 tabindex="-1">${t(q)}</h2>
      <p>${t(a)}</p>
      <div class="cv-courses">${part.courses.map(courseLink).join('')}</div>
      <div class="cv-actions">${level<2?control('level'+(level+1),t(levels[level+1])+' →','cv-forward'):
        index<parts.length-1?control('part-'+parts[index+1].id,t(parts[index+1].name)+' →','cv-forward'):''}
        ${control('lab',t(['反馈调速练习','Speed control'])+' →','cv-main')}</div>
    </section>`;
  }
  function chart(){
    const id=task.id,d=loss/100,k=gain,b=bias/100;
    const compare=id==='load'?[0,0,['开环','Open loop']]:id==='gain'?[1,0,['增益 1','Gain 1']]:[k,0,['准确测速时的带速','Actual · accurate sensor']];
    const test=id==='bias'?[k,b,['读数偏高时的带速','Actual · biased sensor']]:[k,0,id==='gain'?['增益 '+k,'Gain '+k]:['闭环','Closed loop']];
    const curves=[compare,test].map(([g,offset,label],i)=>[g,d,offset,i?'var(--accent)':'var(--link)',label]);
    return graph(t,curves)+`<div class="cv-values">${curves.map(([g,d,offset,color,label])=>`
      <span style="color:${color}"><span class="cv-key">${t(label)}</span><span class="cv-speed"><b>${response(g,d,offset).toFixed(2)}</b> m/s</span></span>`).join('')}</div>
      <p class="cv-caption">${id==='bias'?'<span class="cv-reading">'+t(['偏高的稳态读数','Biased steady reading'])+' '+(response(k,d,b)+b).toFixed(2)+' m/s</span>':t(['稳态实际带速','Actual steady speed'])}</p>`;
  }
  function experiment(){
    const id=task.id;
    if(id==='oral')return `${machine(parts,parts.indexOf(part),t)}<p class="cv-caption">${t(task.cue)}</p>`;
    const [label,min,max,val]=id==='load'?[['负载引起的开环降速','Open-loop speed loss'],10,40,loss]:
      id==='gain'?[['比例增益','Proportional gain'],2,6,gain]:[['测速读数偏高','Positive sensor bias'],5,15,bias];
    return `<div class="cv-chart">${chart()}</div>
      <label class="cv-range"><span>${t(label)}</span><output></output>
      <input type="range" min="${min}" max="${max}" value="${val}" step="1"></label>
      <details id="cv-model"><summary>${t(['图解与模型假设','How to read the model'])}</summary>
      <p>${t(['目标带速为 1 m/s。1 秒时加入恒定负载，第三题同时加入测速偏差。这里另设带速传感器，光电计数器只检测工件。','The target is 1 m/s. A constant load starts at 1 s. In task three a sensor bias also starts then. A separate sensor measures speed. The optical counter only detects parts.'])}</p>
      <p>${t(['用一阶模型表示带速逐渐接近新值的过程。时间常数为 1 秒，忽略延迟、打滑与驱动上限。以下为教学算例。','A first-order model describes how speed approaches a new value. Its time constant is 1 s. This example ignores delay, slip and drive limits.'])}</p>
      ${loop(t)}
      <p>${t(['r 是目标，m 是测量值，u 是换算成速度的驱动指令。控制器把目标与测量值的差乘以 K，再加到原指令上。','r is the target, m is the reading and u is the drive command in speed units. The controller adds K times the error to the original command.'])}</p>
      <p>τ dv/dt = 1 − v − d + K (1 − v − b)</p>
      <p>${t(['v 为实际带速，t 为时间，τ 为时间常数，d 为负载造成的开环降速，b 为读数偏差。速度单位均为米每秒。K 为比例增益，开环时取 0。','v is actual belt speed, t is time and τ is the time constant. d is the open-loop speed loss and b is sensor bias. Speeds are in m/s. K is proportional gain. For open loop, K is zero.'])}</p>
      <p class="cv-params"></p></details>`;
  }
  function readout(){
    if(!$('.cv-range'))return;
    const value=task.id==='gain'?String(gain):((task.id==='load'?loss:bias)/100).toFixed(2)+' m/s';
    $('output').textContent=value;
    if(task.id==='gain')$('h2').textContent=t(task.question).replace('{K}',gain);
    $('input').setAttribute('aria-valuetext',[value,...Array.from(root.querySelectorAll('.cv-values>span,.cv-caption'),node=>node.innerText)].join(' · '));
    $('.cv-params').textContent='d = '+(loss/100).toFixed(2)+' m/s · K = '+gain+' · b = '+(task.id==='bias'?bias/100:0).toFixed(2)+' m/s';
  }
  function lab(){
    const index=tasks.indexOf(task),oral=task.id==='oral';
    const feedback=!oral&&checked?(choice===task.correct?t(['判断正确','Correct']):t(['再比较实际带速','Compare the actual speeds'])+' · '+t(task.options[task.correct])):'';
    return `<div class="cv-left">${experiment()}</div>
      <section class="cv-right">
        <details id="cv-steps"><summary>${t(task.title)} <small>${t(['自编练习','Practice'])} · 0${index+1} / 04</small></summary>
          <nav>${tasks.map((v,i)=>control('step'+i,'0'+(i+1)+' '+t(v.title),'',v===task)).join('')}</nav>
        </details>
        <div class="cv-progress">${tasks.map((v,i)=>`<i class="${i<=index?'past':''}"></i>`).join('')}</div>
        <h2 tabindex="-1">${t(task.question).replace('{K}',gain)}</h2>
        ${oral?'':`<div class="cv-choices">${task.options.map((v,i)=>control('pick'+i,t(v),'',i===choice)).join('')}</div>`}
        ${checked?`<div class="cv-solution" role="status">${feedback?'<strong>'+feedback+'</strong>':''}<p>${t(task.reason)}</p>
        ${oral?`<details id="cv-follow"><summary>${t(task.follow[0])}</summary><p>${t(task.follow[1])}</p></details>`:''}
        ${courseLink(task.course)}</div>`:''}
        <div class="cv-actions">${checked?control('again',t(['再试一次','Retry']))+control(oral?'back':'step'+(index+1),oral?t(['完成练习','Finish']):t(tasks[index+1].title)+' →','cv-main'):
         control('check',oral?t(['看参考回答','Sample answer']):t(['核对答案','Check answer']),'cv-main')}</div>
      </section>`;
  }
  function paint(keep=false){
    const open=keep?[...stage.querySelectorAll('details[open]')].map(v=>v.id):[];
    const name=t(['输送机与控制系统','Conveyor and control']);
    $('.cv-path').innerHTML=task?control('back',name)+' <span>›</span> <h1>'+t(['反馈调速练习','Speed control'])+'</h1>':'<h1>'+name+'</h1>';
    stage.innerHTML=task?lab():overview();
    for(const id of open)if($('#'+id))$('#'+id).open=true;
    if(task?.options&&!checked&&choice<0)$('[data-cv=check]').disabled=true;
    readout();
    document.title=$('h1').textContent+' · MechAtlas';
  }
  function showPart(id){
    root.querySelectorAll('.cv-unit').forEach(el=>el.classList.toggle('lit',el.dataset.part===id));
    root.querySelectorAll('.cv-node').forEach(el=>el.classList.toggle('preview',el.dataset.cv==='part-'+id));
  }
  stage.addEventListener('pointerover',e=>{
    const b=e.target.closest('[data-part],.cv-node');
    if(!task&&b)showPart(b.dataset.part||b.dataset.cv.slice(5));
  });
  stage.addEventListener('pointerout',e=>{
    if(!task&&e.target.closest('[data-part],.cv-node'))showPart(part.id);
  });
  stage.addEventListener('input',e=>{
    if(!e.target.matches('.cv-range input'))return;
    if(task.id==='load')loss=e.target.valueAsNumber;
    if(task.id==='gain')gain=e.target.valueAsNumber;
    if(task.id==='bias')bias=e.target.valueAsNumber;
    $('.cv-chart').innerHTML=chart();readout();save(false,e.target);
  });
  root.addEventListener('click',e=>{
    const item=e.target.closest('[data-cv],[data-part]');
    if(!item||task&&item.dataset.part)return;
    const key=item.dataset.cv||'part-'+item.dataset.part;
    let focus='h2',push=false;
    if(key.startsWith('part-')){
      part=parts.find(v=>v.id===key.slice(5));level=0;focus='.cv-node[aria-pressed=true]';
    }else if(key.startsWith('level')){
      level=Number(key.at(-1));focus='.cv-levels [aria-pressed=true]';
    }else if(key==='lab'||key.startsWith('step')){
      push=key==='lab';task=tasks[push?0:Number(key.at(-1))];choice=-1;checked=false;
    }else if(key.startsWith('pick')){
      choice=Number(key.at(-1));checked=false;focus='[data-cv="'+key+'"]';
    }else if(key==='check'){checked=true;focus='.cv-main'}
    else if(key==='again'){checked=false;choice=-1}
    else if(key==='back'){
      if(history.state?.fromConveyor)return history.back();
      task=null;choice=-1;checked=false;
    }
    paint(key==='check'||key.startsWith('pick')||key==='again');save(push);
    window.MechNav.focusStep($(focus),key==='check'?$('.cv-solution'):null);
    if(push||key.startsWith('step')||key==='back')root.scrollIntoView({block:'start',behavior:'instant'});
  });
  if(!host)window.addEventListener('popstate',()=>{restore();paint();(task?$('h2'):$('[data-cv=lab]')).focus({preventScroll:true})});
  if(!host)document.addEventListener('readinglanguagechange',()=>paint(true));
  (host||main).replaceChildren(root);
  restore();paint();
  // Embedded scenes reuse their controls on language changes and history traversal.
  return ()=>{restore();paint(true)};
}
