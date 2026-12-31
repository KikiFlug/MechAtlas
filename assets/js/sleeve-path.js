// Shared navigation for cross-course study stations. Keep previews transient and answers in the URL.
export function mountPath({pathKey,root,site,c,sets,mode,drawings,localize,t,syncLanguage}){
  const stations=Object.entries(sets).map(([id,set])=>({
    id,...set,course:site.courses.find(v=>v.id===id),
    topic:set.topics.find(v=>v.id===set.station)
  }));
  const practice=mode==='practice';
  const drive=pathKey==='drive';
  const [heading,exercise,backLabel]={
    arm:[['机械臂定位','Arm positioning'],['机械臂练习','Arm practice'],['回到机械臂图解','Back to arm']],
    drive:[['能量与驱动','Energy and drives'],['驱动练习','Drive practice'],['回到驱动图解','Back to drives']],
    rod:[['活塞杆','Piston rod'],['活塞杆练习','Rod practice'],['回到活塞杆图解','Back to rod']],
    sleeve:[['带法兰轴套','Flanged sleeve'],['轴套练习','Sleeve practice'],['回到轴套图解','Back to sleeve']]
  }[pathKey];
  const practiceTitle=()=>t(...exercise);
  const url=new URL(location.href);
  let index=stations.findIndex(s=>s.station===url.searchParams.get('step'));
  if(index<0)index=stations.findIndex(s=>s.id===c.id);
  const choice=url.searchParams.get('pick');
  let selected=/^[012]$/.test(choice)?Number(choice):-1;
  const $=s=>root.querySelector(s);
  const host=practice?$('.scene'):document.createElement('div');
  if(practice){
    root.classList.add('sl-path');
    site.main.replaceChildren(root);
  }else{
    host.className='sl-path';
    $('.scene').replaceChildren(host);
  }
  const link=(s,view)=>site.courseUrl(s.id)+'&amp;'+pathKey+'='+view;
  function save(continuous=false){
    url.searchParams.set('step',stations[index].station);
    if(selected<0)url.searchParams.delete('pick');else url.searchParams.set('pick',selected);
    window.MechNav.replaceView(url,continuous);
  }
  function figure(s){
    const initial=drawings.initial?.[s.station]??{views:12,sections:10,fit:13,toolpath:10}[s.station]??10;
    return '<svg class="shaft-view" role="img" viewBox="0 0 510 330" aria-label="'+localize(s.topic.name)+'">'+
      drawings.drawing(s.station,initial,0,null,practice&&selected!==s.quiz.correct)+'</svg>';
  }
  function preview(i){
    const s=stations[i];
    $('.sl-figure').innerHTML=figure(s);
    $('.sl-copy').innerHTML='<p>'+site.esc(t(s.course.nameZh,s.course.nameEn))+'</p><h2>'+localize(s.topic.questions[0].question)+'</h2>'+
      '<a class="advance" href="'+site.courseUrl(s.id)+'&amp;topic='+s.station+'">'+t('进入图解','Open topic')+' →</a>';
    root.querySelectorAll('.sl-route a').forEach((a,j)=>a.classList.toggle('selected',i===j));
    if(s.lab){
      const lab=s.topics.find(v=>v.id===s.lab);
      $('.sl-copy').insertAdjacentHTML('beforeend','<a class="sl-lab" href="'+site.courseUrl(s.id)+'&amp;topic='+lab.id+'">'+
        t('动手试试 · ','Try it · ')+localize(lab.name)+' →</a>');
    }
    if(s.workshop&&site.workshop){
      const settings={selection:'&amp;pull=15',turning:'&amp;rpm=600&amp;feed=15',quality:'&amp;stage=1'};
      const href=site.workshop.workshopUrl(site,s.workshop)+(settings[s.station]||'');
      $('.sl-copy').insertAdjacentHTML('beforeend','<a class="rod-workshop" href="'+href+'">'+(drive?t('操作液压缸','Try the cylinder'):t('进入活塞杆工坊','Open rod workshop'))+' ↗</a>');
    }
    $('.sl-practice').href=site.courseUrl(s.id)+'&'+pathKey+'=practice';
  }
  function render(){
    syncLanguage();
    const s=stations[index],q=s.quiz;
    const title=practice?practiceTitle():t(...heading);
    document.title=title+' · MechAtlas';
    if(!practice){
      host.innerHTML='<div class="head"><h1>'+title+'</h1><a class="sl-practice">'+practiceTitle()+' →</a></div>'+
        '<div class="lesson"><div class="graphic sl-figure"></div><div class="words sl-copy"></div></div>'+
        '<nav class="sl-route" style="--stations:'+stations.length+'" aria-label="'+title+'">'+stations.map((v,j)=>
          '<a href="'+site.courseUrl(v.id)+'&amp;topic='+v.station+'"><svg viewBox="0 0 100 70" aria-hidden="true">'+drawings.icons[v.station]+
          '</svg><span>'+localize(v.topic.name)+'</span></a>').join('')+'</nav>';
      preview(index);
      return;
    }
    $('.sections').innerHTML='<h1>'+title+'</h1>';
    $('.reader-link').href=site.courseUrl(s.id)+'&'+pathKey+'=map';
    $('.reader-link').textContent=t('跨课探索','Connections');
    const correct=selected===q.correct;
    const next=index+1<stations.length?'<button class="advance" data-next>'+t('下一题','Next')+' →</button>':
      '<a class="advance" href="'+link(s,'map')+'">'+t(...backLabel)+' →</a>';
    host.innerHTML='<div class="lesson"><div class="graphic">'+figure(s)+'</div><div class="words sl-copy">'+
      '<p><label>'+t('自编练习','Practice')+' · <select class="sl-step">'+stations.map((v,j)=>
        '<option value="'+j+'" '+(index===j?'selected':'')+'>'+(j+1)+' / '+stations.length+' · '+localize(v.topic.name)+'</option>').join('')+'</select></label></p>'+
      '<h2 tabindex="-1">'+localize(q.question)+'</h2><div class="sl-choices">'+q.choices.map((v,j)=>
        '<button data-pick="'+j+'" aria-pressed="'+(selected===j)+'">'+localize(v)+'</button>').join('')+'</div>'+
      '<div role="status">'+(selected<0?'':correct?localize(q.reason):t('再试一次，或回到图解核对。','Try again or check the diagram.'))+'</div>'+
      '<div class="explore">'+(correct?next:'')+'<a href="'+site.courseUrl(s.id)+'&amp;topic='+s.station+'">'+t('查看图解','View topic')+'</a></div></div></div>';
  }
  function highlight(e){
    const node=e.target.closest('.sl-route a');
    if(!node || node.contains(e.relatedTarget))return;
    index=[...root.querySelectorAll('.sl-route a')].indexOf(node);
    preview(index);save(true);
  }
  host.addEventListener('pointerover',highlight);
  host.addEventListener('focusin',highlight);
  host.addEventListener('change',e=>{
    if(!e.target.matches('.sl-step'))return;
    index=e.target.selectedIndex;selected=-1;save();render();$('.sl-step').focus();
  });
  host.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-next')){
      index++;selected=-1;save();render();
      $('h2').focus();
    }else if(b.hasAttribute('data-pick')){
      selected=Number(b.dataset.pick);save();render();
      $('[data-pick="'+selected+'"]').focus({preventScroll:true});
    }
  });
  if(practice)document.addEventListener('readinglanguagechange',render);
  render();
}
