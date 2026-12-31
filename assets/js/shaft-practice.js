import {speakingPaths} from './speaking.js';

// The drawing uses a fixed coordinate system. Only the current page owns the ink.
function sketchBoard(host,t,art){
  const {path,arrow,label,el,group}=art;
  const blue='#174560', copper='#a3420c';
  let strokes=[], mode='pen', reference=false;
  const tools=()=>[['pen','画笔','Pen'],['arrow','箭头','Arrow'],['undo','撤销','Undo'],
    ['clear','清空','Clear'],['reference',reference?'收起参考图':'参考图',reference?'Hide guide':'Guide']];
  function drawing(stroke){
    const a=stroke.points, [x,y]=a[0], [u,v]=a.at(-1);
    if(a.length===1)return el(x,y,1.6,1.6,blue);
    return stroke.kind==='arrow'?arrow(x,y,u,v,blue,3,11):path('M'+a.join('L'),blue,3);
  }
  function guide(){
    let out=el(237,161,104,104,'none',copper,1.8)+el(237,161,3,3,copper);
    for(let i=0;i<4;i++)for(let r=1;r<=4;r++)
      out+=group('rotate('+i*90+' 237 161)',arrow(237,161-r*26,237+r*17,161-r*26,copper,2.7));
    return out+path('M237 161L327 91H389',copper)+label(395,97,'0',copper,18,'start')+
      path('M125 107A125 125 0 0 1 171 55',copper,2.5)+path('M176 52L169 63L164 54Z',copper,1,copper)+
      label(119,74,'T',copper,19)+label(239,35,t('外缘最大','Peak at rim'),copper,17)+label(239,308,t('沿切线方向','Tangential direction'),copper,17);
  }
  function board(){
    return `<div class="sp-paper"><svg viewBox="0 0 510 330" role="img" aria-label="${t('剪应力草图','Shear stress sketch')}">
      <g class="sp-ink">${strokes.map(drawing).join('')}</g>
      <g class="sp-guide">${reference?guide():''}</g></svg></div>
      <div class="sp-tools">${tools().map(([id,zh,en])=>`<button data-tool="${id}" ${['arrow','pen','reference'].includes(id)?'aria-pressed="'+(id==='reference'?reference:mode===id)+'"':''}>${t(zh,en)}</button>`).join('')}</div>`;
  }
  function attach(){
    const paper=host.querySelector('.sp-paper svg');
    if(!paper)return;
    const ink=paper.querySelector('.sp-ink');
    let pointer=null, stroke, live;
    const point=e=>{
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
      return [Math.round(p.x),Math.round(p.y)];
    };
    paper.onpointerdown=e=>{
      if(pointer!==null||e.button!==0)return;
      pointer=e.pointerId;paper.setPointerCapture(pointer);
      stroke={kind:mode,points:[point(e)]};
      live=document.createElementNS(paper.namespaceURI,'g');ink.append(live);
      live.innerHTML=drawing(stroke);
    };
    paper.onpointermove=e=>{
      if(pointer!==e.pointerId)return;
      const p=point(e),[x,y]=stroke.points.at(-1);
      if(p[0]===x&&p[1]===y)return;
      if(stroke.kind==='arrow')stroke.points.length=1;
      stroke.points.push(p);
      live.innerHTML=drawing(stroke);
    };
    paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=e=>{
      if(pointer!==e.pointerId)return;
      if(e.type==='pointerup')paper.onpointermove(e);
      strokes.push(stroke);pointer=null;
    };
    host.querySelector('.sp-tools').onclick=e=>{
      const id=e.target.dataset.tool;
      if(!id)return;
      if(id==='undo')strokes.pop();
      if(id==='clear')strokes=[];
      if(id==='pen'||id==='arrow')mode=id;
      if(id==='reference')reference=!reference;
      ink.innerHTML=strokes.map(drawing).join('');
      paper.querySelector('.sp-guide').innerHTML=reference?guide():'';
      for(const [key,zh,en] of tools()){
        const b=host.querySelector('[data-tool="'+key+'"]');
        b.textContent=t(zh,en);
        if(b.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed',key==='reference'?reference:key===mode);
      }
    };
  }
  return {board,attach,reset(){strokes=[];mode='pen';reference=false}};
}

export async function createPractice({steps,site,root,host,data,t,render,save,returnToParent,art}){
  const courseId='mechanics-of-materials';
  const oral=speakingPaths(site.links).find(p=>p.id==='shaft').steps.find(s=>s.course===courseId);
  const byId=id=>steps.find(s=>s.id===id);
  const term=id=>data.terms.find(x=>x.id===id);
  const {path,arrow,label,el,group,shaft,gear,steel,dark,end,ice,warm,svg,torsion}=art;
  const sketch=sketchBoard(host,t,art);
  const esc=site.esc;
  let current, hint='', answer=false;
  let prediction=0, radius=10, force=1000, rounded=true, keyboard=0;
  let feedback='', glossary=null;
  // Preserve learning state in the existing local return link, never any stroke data.
  function restore(){
    reset();
    const start=new URLSearchParams(location.search);
    current=byId(start.get('shaft'));
    if(!current)return;
    const n=(key,min,max,base)=>{
      const value=Number(start.get(key));
      return Number.isInteger(value)&&value>=min&&value<=max?value:base;
    };
    radius=n('r',10,20,10);force=n('ft',250,1500,1000);
    prediction=n('guess',0,3,0);rounded=start.get('fillet')!=='0';
    keyboard=n('sketch',0,2,0);answer=start.get('check')==='1';
    hint=['again','starter'].includes(start.get('hint'))?start.get('hint'):'';
    feedback=['again','starter','draw','vary'].includes(start.get('retry'))?start.get('retry'):'';
  }
  restore();
  function write(params){
    const values={shaft:current?.id,r:radius,ft:force,guess:prediction,fillet:+rounded,sketch:keyboard,check:+answer,hint,retry:feedback};
    for(const [key,value] of Object.entries(values)){
      if(!current || value==='')params.delete(key);else params.set(key,value);
    }
  }
  function reset(){
    sketch.reset();hint='';answer=false;prediction=0;radius=10;force=1000;
    keyboard=0;rounded=true;feedback='';glossary=null;
  }
  const btn=(key,text,on,cls='')=>`<button type="button" class="${cls}" data-sp="${key}" ${on==null?'':'aria-pressed="'+on+'"'}>${text}</button>`;
  const line=([en,zh])=>`<span>${esc(t(zh,en))}</span>`;
  const pair=obj=>[obj.en,obj.zh];
  const link=(id,n)=> {
    const c=site.courses.find(v=>v.id===id);
    return `<a href="${site.courseUrl(id)}&amp;view=notes#core-${n}">${esc(t(c.nameZh,c.nameEn))}</a>`;
  };
  function gearEnd(){
    let rim='',holes='';
    for(let i=0;i<24;i++){
      for(const [d,r] of [[0,99],[.18,99],[.32,114],[.68,114],[.82,99]]){
        const a=2*Math.PI*(i+d)/24;
        rim+=(rim?'L':'M')+(213+r*Math.cos(a)).toFixed(2)+' '+(172+r*Math.sin(a)).toFixed(2);
      }
      if(i%4===0)holes+=group('rotate('+i*15+' 213 172)',el(213,106,16,16,dark,'#a2c9e3',1.3));
    }
    return path(rim+'Z','#b2cde3',1.3,steel)+el(213,172,89,89,end,warm,2)+holes+
      el(213,172,38,38,steel,ice)+el(213,172,25,25,dark,ice)+
      el(213,172,106,106,'none',ice,1.6).replace('<ellipse','<ellipse stroke-dasharray="4 5"')+
      path('M213 172V66H425',ice,1.5,'none','stroke-dasharray="5 4"')+
      path('M213 80H227V66',ice,1.5)+el(213,66,5,5,warm)+el(213,172,4,4,ice)+
      arrow(213,66,213+force*.13,66,warm,4,12)+label(329,43,'Fₜ = '+force+' N',warm,20)+
      path('M213 126H352',ice,1.2)+label(358,132,'r = 0.10 m',ice,17,'start')+
      label(350,257,'T = '+(force/10)+' N·m',warm,22,'start');
  }
  function shoulder(){
    const corner=rounded?'V107 Q228 130 251 130':'V130H251';
    return path('M48 76H228'+corner+'H455V216H251'+(rounded?'Q228 216 228 239':'H228')+'V270H48Z',ice,1.5,steel)+
      path('M20 173H487',dark,1.4,'none','stroke-dasharray="7 4"')+
      path('M228 95'+corner+'H277',warm,4)+el(235,122,37,37,'none',warm,1.5)+
      path('M264 101L309 64H449',warm,1.5)+label(378,50,t(rounded?'圆角过渡':'尖角',rounded?'Fillet':'Sharp corner'),warm,18)+
      label(244,307,t('轴向轮廓示意','Shaft profile'),ice,16);
  }
  function loaded(){
    let out=shaft(73,172,354,24)+group('translate(-72 22)',gear())+shaft(254,172,173,24);
    for(const x of [105,392]){
      out+=group('translate('+x+' 172)',path('M-20 -36H20V36H-20Z',ice,1.3,end)+
        path('M-27 36H27L34 52H-34Z',ice,1.2,steel)+path('M-34 59H34',ice,2));
    }
    return out+label(105,264,t('轴承','Bearing'),ice,17)+label(392,264,t('轴承','Bearing'),ice,17);
  }
  function figure(){
    switch(current.id){
      case 'force': return gearEnd();
      case 'radius': return torsion(radius);
      case 'shoulder':return shoulder();
      case 'speak':return loaded();
      case 'vary':return torsion(radius);
    }
  }
  function controls(){
    switch(current.id){
      case 'force':case 'radius':{
        const gearStep=current.id==='force';
        return `<label class="sp-range"><span>${gearStep?t('切向力','Tangential force'):t('轴半径','Shaft radius')}</span>
          <output>${gearStep?force+' N':radius+' mm'}</output>
          <input type="range" ${gearStep?'min="250" max="1500" step="50" value="'+force+'"':'min="10" max="20" value="'+radius+'"'+(prediction?'':' disabled')}></label>`;
      }
      case 'shoulder':return btn('sharp',t('尖角','Sharp'),!rounded)+btn('round',t('圆角','Fillet'),rounded);
      default:return '';
    }
  }
  function prompt(){
    if(current.topic){
      const q=data.topics.find(x=>x.id===current.topic).questions[current.level];
      return [pair(q.question),pair(q.answer)];
    }
    if(['speak','vary'].includes(current.id)){
      const q=current.id==='speak'?oral.exercise:oral.variation;
      return [pair(q.prompt),pair(q.answer)];
    }
    return [current.question,current.answer];
  }
  function task(){
    if(current.id==='radius'){
      return `<p class="sp-caption">${t('纯扭矩 100 N·m，实心圆轴半径从 10 mm 增至 20 mm。先选峰值的变化，再拖动滑块。','Pure torque of 100 N·m. Double the solid shaft radius from 10 to 20 mm. Predict first, then drag.')}</p>
      <div class="sp-options">${['1/2','1/4','1/8'].map((v,i)=>btn('guess'+(i+1),v,prediction===i+1)).join('')}</div>
      <p class="sp-caption sp-result" aria-live="polite">${result()}</p>`;
    }
    if(current.id==='draw'){
      return `<p class="sp-caption">${t('画出实心圆轴纯扭转的截面，标出扭矩 T 的方向。用箭头长度表示线弹性剪应力大小。','Sketch a solid circular section in elastic torsion. Mark the torque T and use arrow lengths to show shear stress.')}</p>
       <p class="sp-caption">${t('也可以选出从轴心到外缘的变化','Or choose the trend from centre to rim')}</p>
       <div class="sp-options">${btn('trend1',t('线性增大','Linear rise'),keyboard===1)}${btn('trend2',t('处处相同','Uniform'),keyboard===2)}</div>
       ${keyboard?'<p class="sp-caption">'+(keyboard===1?t('正确，轴心为零，外缘最大。','Correct. Zero at the centre, greatest at the rim.'):t('再看参考图中箭头的长度。','Compare the arrow lengths in the guide.'))+'</p>':''}`;
    }
    return '';
  }
  function result(){
    if(!prediction||radius!==20)return '';
    return (prediction===3?t('预测正确','Correct'):t('对比预测','Compare'))+' · 63.66 → 7.96 MPa  (1/8)';
  }
  function definition(){
    if(!glossary)return '';
    const item=term(glossary);
    return `<div class="sp-text sp-definition" data-term="${glossary}">${line(pair(item.definition))}
      ${item.questions.map(({question,answer},i)=>`<details><summary>${t('追问','Follow-up')} ${i+1}</summary>
        ${line(pair(question))}<details><summary>${t('核对回答','Check answer')}</summary>${line(pair(answer))}</details></details>`).join('')}
      <a href="${site.courseUrl(courseId)}&amp;term=${glossary}">${t('查看术语图解','Open diagram')}</a></div>`;
  }
  function paint(){
    const id=current.id, index=steps.indexOf(current), speaking=id==='speak'||id==='vary';
    const [q,a]=prompt();
    // A language change rebuilds the drawing and labels. Keep the same term open.
    const expanded=glossary && host.querySelector('.sp-definition')?.dataset.term===glossary
      ? [...host.querySelectorAll('.sp-definition details')].map(el=>el.open) : [];
    const heading=t('传动轴练习','Drive shaft practice');
    const captions={
      force:t('节圆示意 · 调节切向力','Pitch circle · vary the tangential force'),
      radius:t('线弹性纯扭转 · 变形放大','Linear elastic torsion · twist exaggerated'),
      draw:t('剪应力分布 · 自由绘图','Shear stress · sketch'),
      shoulder:t('比较两种轴肩轮廓','Compare shaft profiles'),
      speak:t('齿轮安装在两个轴承之间','Gear between two bearings'),
      vary:t('纯扭转 · 变形放大','Pure torsion · twist exaggerated')
    };
    const terms=current.terms.map(key=>{
      const name=term(key).name;
      return btn('term-'+key,esc(t(name.zh,name.en)),glossary===key);
    }).join('');
    const extra=id==='force'?link('theory-of-machines-and-mechanisms',8):'';
    const sameStep=host.querySelector('.sp')?.dataset.step===id;
    const openHelp=sameStep && host.querySelector('.sp-help')?.open;
    const openSteps=sameStep && host.querySelector('.sp-steps')?.open;
    const position=Math.min(index,4);
    const next=id==='vary'?t('完成练习','Finish practice'):
      t('下一步 · ','Next · ')+t(...steps[index+1].title);
    const hints=speaking?
      btn('retry-again',t('没听懂，换个问法','Rephrase'),hint==='again')+
      btn('retry-starter',t('说不清，给个提示','Give me a cue'),hint==='starter')+
      btn('retry-draw',t('回到绘图','Try the sketch'))+
      btn('retry-vary',id==='vary'?t('能解释，完成练习','I can explain · Finish'):t('能解释，试试变式','Try a variation')):
      btn('again',hint==='again'?t('原问题','Original question'):t('换个问法','Rephrase'),hint==='again')+
      btn('starter',t('开口提示','Speaking cue'),hint==='starter');
    const solution=answer?`<div class="sp-text sp-answer" role="status">${line(a)}${id==='radius'?line(['For this solid shaft, peak shear stress is 2T / (πR³). T is torque and R is the shaft radius.','实心圆轴最大剪应力为 2T / (πR³)。T 是扭矩，R 是轴半径。']):''}</div>`:'';
    document.title=heading+' · '+t(...current.title)+' · MechAtlas';
    host.innerHTML=`<div class="sp" data-step="${id}">
      <div class="sp-body">
        <div class="sp-left">
          ${id==='draw'?sketch.board():`<div class="sp-figure" role="img" aria-label="${captions[id]}">${svg('0 0 510 330',figure(),'sp-model')}</div>
            <div class="sp-options ${id==='shoulder'?'sp-switch':''}">${controls()}</div>`}
          <div class="sp-legend">${captions[id]}</div>
        </div>
        <div class="sp-right">
          <details class="sp-steps" ${openSteps?'open':''}>
            <summary>
              <span class="sp-stage">${t(...current.title)}</span>
              <span class="sp-count">${t('自编练习','Practice')} · 0${position+1} / 05</span>
              <span class="sp-track" aria-hidden="true">${steps.slice(0,5).map((_,i)=>`<i class="${i===position?'current':i<position?'past':''}"></i>`).join('')}</span>
            </summary>
            <nav aria-label="${t('练习步骤','Exercise steps')}">
              ${steps.map((s,i)=>btn(s.id,'<b>'+(i===5?'05b':'0'+(i+1))+'</b>'+t(...s.title),i===index)).join('')}
              ${index?btn('previous',t('上一步','Previous')):''}
              ${btn('reset',t('重新开始','Restart'))}
            </nav>
          </details>
          <h2 tabindex="-1">${line(hint==='again'?current.again:q)}</h2>
          ${task()}
          ${!answer&&hint==='starter'?'<p class="sp-text">'+line(current.starter)+'</p>':''}
          ${solution}
          <div class="sp-actions">
            ${answer?btn('next',next,null,'sp-main')+btn('answer',t('收起答案','Hide answer'),true):
              btn('answer',t('核对答案','Check answer'),false,'sp-main')}
          </div>
          <details class="sp-help" ${openHelp?'open':''}>
            <summary>${t('提示与知识点','Hints and concepts')}</summary>
            <div class="sp-hints">${hints}</div>
            <div class="sp-terms">${terms}</div>${definition()}
            <div class="sp-links">${link(current.course,current.core)}${extra}</div>
            ${speaking?`<a class="sp-more" href="${site.courseUrl(courseId)}&amp;view=notes#rehearse-overview">${t('完整五步口述','Full five-question rehearsal')}</a>`:''}
          </details>
        </div>
      </div>
    </div>`;
    host.querySelectorAll('.sp-definition details').forEach((el,i)=>{el.open=!!expanded[i]});
    if(id==='draw')sketch.attach();
    const slider=host.querySelector('.sp-range input');
    if(!slider)return;
    function describe(){
      slider.setAttribute('aria-valuetext',id==='force' ?
        force+' N, '+t('扭矩','torque')+' '+force/10+' N·m' :
        radius+' mm, '+t('最大剪应力','peak shear stress')+' '+host.querySelector('.sp-model text:last-child').textContent);
    }
    describe();
    slider.oninput=()=>{
      if(id==='force')force=slider.valueAsNumber;
      else radius=slider.valueAsNumber;
      host.querySelector('.sp-range output').textContent=slider.value+(id==='force'?' N':' mm');
      host.querySelector('.sp-model').innerHTML=figure();
      if(id==='radius')host.querySelector('.sp-result').textContent=result();
      describe();
      save(null,slider);
    };
  }
  function jump(s){current=s;hint='';answer=false;glossary=null}
  function close(){current=null;reset()}
  function finish(){
    if(returnToParent())return;
    close();render();save();
    (host.querySelector('.shaft-launch')||root.querySelector('.sections [aria-pressed="true"]')||root.querySelector('h1'))?.focus({preventScroll:true});
    root.scrollIntoView({block:'start',behavior:'instant'});
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-sp]');
    if(!b||!current)return;
    const key=b.dataset.sp,index=steps.indexOf(current);
    const previous=current;
    if(key.startsWith('term-'))glossary=glossary===key.slice(5)?null:key.slice(5);
    if(byId(key))jump(byId(key));
    if(key==='next'&&!steps[index+1])return finish();
    if(key==='next')jump(steps[index+1]);
    if(key==='previous')jump(steps[index-1]);
    if(key==='exit'||!current)return finish();
    if(key==='reset'){reset();jump(steps[0])}
    if(byId(key)||key==='reset'||key==='previous')host.querySelector('.sp-steps').open=false;
    if(key==='answer')answer=!answer;
    if(key==='again'||key==='starter'){hint=hint===key?'':key;answer=false}
    if(key.startsWith('guess')){prediction=Number(key.at(-1));radius=10;answer=false}
    if(key.startsWith('trend'))keyboard=Number(key.at(-1));
    if(key==='sharp'||key==='round')rounded=key==='round';
    if(key.startsWith('retry-')){
      feedback=key.slice(6);answer=false;
      if(byId(feedback))jump(byId(feedback));
      else {hint=hint===feedback?'':feedback;glossary=null}
    }
    if(key==='answer' && answer)host.querySelector('.sp-help').open=false;
    paint();save();
    if(key==='answer'){
      window.MechNav.focusStep(host.querySelector('.sp-main'),host.querySelector('.sp-answer'));
    }else if(previous!==current||!host.querySelector('[data-sp="'+key+'"]')||byId(key)||key==='reset'){
      window.MechNav.focusStep(host.querySelector('h2'));
      root.scrollIntoView({block:'start',behavior:'instant'});
    }else host.querySelector('[data-sp="'+key+'"]')?.focus({preventScroll:true});
  });
  return {paint,write,close,restore,get active(){return !!current},
    open(id){if(current)return;reset();current=byId(id)||steps[0]}};
}
