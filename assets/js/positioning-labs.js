// Planar two-link arm, lengths in mm. Angles are positive counterclockwise.
// Solve for position only. The tool axis follows the last link.
const rad=Math.PI/180;
export function solvePosition(x,y,branch=1){
  const r=Math.hypot(x,y);
  if(r<40||r>200)return null;
  const b=branch*Math.acos((r*r-120**2-80**2)/(2*120*80));
  const a=Math.atan2(y,x)-Math.atan2(80*Math.sin(b),120+80*Math.cos(b));
  return [a/rad,b/rad];
}

// Five illustrative readings relative to the target, not an ISO test statistic.
export function readings(i){
  const scale=i===1 ? .8 : .2;
  const points=[[-2,-1],[-1,2],[1,2],[2,-1],[0,-2]].map(([x,y])=>[x*scale+(i===0?1.5:0),y*scale]);
  const centre=[0,1].map(j=>points.reduce((s,p)=>s+p[j],0)/points.length);
  return {points,centre,offset:Math.hypot(...centre),
    spread:Math.max(...points.map(([x,y])=>Math.hypot(x-centre[0],y-centre[1])))};
}

export function positioningLabs({el,path,arrow,group,ice,warm,steel,end,dark,copper,label,t,armPose,cases}){
  const ink='#e3f4ff',muted='#709bae',mint='#79e3d5';
  const text=(x,y,s,c=ice,n=18)=>label(x,y,s,c,n);
  const title=s=>text(255,25,s,ink,20);
  const note=s=>text(255,313,s,warm,20);
  const dash=(d,c=muted)=>path(d,c,1.6,'none','stroke-dasharray="5 5"');
  const circle=(x,y,r,f='none',c=ice,w=1.6)=>el(x,y,r,r,f,c,w);
  const target=(x,y,r=11)=>circle(x,y,r,'none',warm,2)+
    path('M'+(x-r-4)+' '+y+'h'+(2*r+8)+'M'+x+' '+(y-r-4)+'v'+(2*r+8),warm,1.8);
  const deg=v=>Number(v.toFixed(2))+'°';
  const mm=v=>v.toFixed(2)+' mm';
  const value=(x,y,s,v,c=warm)=>text(x,y,s)+text(x,y+29,v,c,22);
  function arm(x,y,k,a,b,ghost=false){
    const {elbow:[u,v],tip:[h,j]}=armPose(a,b);
    const link=(x,y,len,q,f)=>group('translate('+x+' '+y+') rotate('+(-q)+')',
      path('M0 -8h'+len+'v16H0Z',ink,1,f));
    const hub=(x,y)=>circle(x,y,12,end,ink)+circle(x,y,7,steel,dark)+circle(x,y,3,dark,ice,1);
    return group('translate('+x+' '+y+') scale('+k+')',ghost?
      dash('M0 0L'+u+' '+(-v)+'L'+h+' '+(-j))+circle(u,-v,9,'none',muted):
      link(0,0,120,a,steel)+link(u,-v,80,a+b,copper)+hub(0,0)+hub(u,-v)+circle(h,-j,6,ink,dark,2));
  }
  function joints(v,stage){
    const a=[0,30,v][stage],b=stage===2?60:v;
    const {elbow:[u,h],tip:[x,y]}=armPose(a,b);
    const k=1.14,ex=53+u*k,ey=257-h*k;
    const arc=(x,y,r,from,to)=>{
      const point=q=>[x+r*Math.cos(q*rad),y-r*Math.sin(q*rad)].join(' ');
      return to===from?'':path('M'+point(from)+'A'+r+' '+r+' 0 0 0 '+point(to),warm,2.8);
    };
    // The moving tip follows a circle about the one joint that turns.
    const tipAt=q=>stage===2?armPose(q,b).tip:armPose(a,q).tip;
    const point=q=>{const [u,v]=tipAt(q);return [53+k*u,257-k*v].join(' ')};
    const r=k*(stage===2?Math.hypot(...tipAt(0)):80);
    return title(t('上臂 120 mm · 前臂 80 mm','Upper arm 120 mm · Forearm 80 mm'))+
      arrow(32,257,311,257,muted,2,9)+arrow(53,276,53,41,muted,2,9)+
      text(312,280,'x')+text(34,55,'y')+
      dash('M'+ex+' '+ey+'l'+(100*Math.cos(a*rad))+' '+(-100*Math.sin(a*rad)))+
      dash('M'+(53+x*k)+' 257V'+(257-y*k)+'H53')+
      dash('M'+point(0)+'A'+r+' '+r+' 0 0 0 '+point(stage===2?60:150),ice)+
      (stage===2?arm(53,257,k,0,60,true):arm(53,257,k,a,0,true))+
      arm(53,257,k,a,b)+arc(53,257,42,0,a)+arc(ex,ey,33,a,a+b)+
      value(407,71,t('肩角','Shoulder'),deg(a),ice)+
      value(407,145,t('相对肘角','Relative elbow'),deg(b))+
      value(407,219,t('前臂方向','Forearm angle'),deg(a+b),ink)+
      note(t('末端 ','Tip ')+'('+x.toFixed(1)+', '+y.toFixed(1)+') mm');
  }
  function reach(v){
    const r=Math.max(40,Math.min(v,200)),k=.58;
    const [a,b]=solvePosition(r,0);
    return title(t('关节可整周转动 · 忽略碰撞','Full joint turns · No collisions'))+
      circle(165,163,200*k,'#1c4867')+circle(165,163,40*k,dark)+
      dash('M32 163H319M165 38V286')+arm(165,163,k,a,b)+
      target(165+v*k,163,9)+
      value(411,66,t('最近','Minimum'),'40 mm',ice)+
      value(411,143,t('最远','Maximum'),'200 mm',ice)+
      value(411,220,t('还差','Shortfall'),mm(Math.abs(v-r)))+
      note(r===v?t('位置可达','Within reach'):t('位置不可达','Out of reach'));
  }
  function inverse(i,quiz){
    const x=i===2?220:120,y=i===2?0:80;
    const [a,b]=solvePosition(x,y,i?-1:1)??[0,0];
    return title(t('目标 ','Target ')+'('+x+', '+y+') mm')+
      dash('M24 247H317M49 267V47')+
      (i===2?'':arm(49,247,1.12,...solvePosition(x,y,i?1:-1),true))+
      arm(49,247,1.12,a,b)+target(49+x*1.12,247-y*1.12)+
      (i===2?value(400,120,t('还差','Shortfall'),'20 mm'):
        value(395,90,t('肩角 / 相对肘角','Shoulder / elbow'),deg(a)+' / '+deg(b).replace('-','−'),ink)+
        (quiz?'':value(395,173,t('工具方向','Tool angle'),deg(a+b))))+
      note(i===2?t('超过最大臂展 200 mm','Beyond the 200 mm reach'):t('虚线为另一构型','Dashed line shows the other pose'));
  }
  function error(v,quiz){
    const {tip:[x,y],error:d}=armPose(0,90-v);
    const arc=80*v*rad,tx=324+8*(x-120),ty=147-8*(y-80);
    return title(t('目标肘角 90° · 前臂 80 mm','Target elbow 90° · Forearm 80 mm'))+
      arm(35,221,1.26,0,90,true)+arm(35,221,1.26,0,90-v)+target(186.2,120.2)+
      dash('M201 106L315 58M201 137L306 221')+
      circle(377,147,96,dark,muted)+text(377,94,t('局部放大','Detail'))+
      dash('M298 147H457M324 113V187')+target(324,147)+
      path('M324 147L'+tx+' '+ty,warm,3)+circle(tx,ty,5,ink,dark)+
      text(377,202,t('偏差 ','Error ')+deg(v),ink)+
      (quiz?'':text(127,275,t('弧长 ','Arc ')+arc.toFixed(4)+' mm')+
        text(377,275,t('弦长 ','Chord ')+d.toFixed(4)+' mm'))+
      note(t('末端误差 ','Tip error ')+mm(d));
  }
  function scatter(i){
    const {points,centre,offset,spread}=readings(i);
    const at=([x,y])=>[150+54*x,164-54*y];
    const [x,y]=at(centre);
    return title(t('橙色目标 · 白色落点 · 蓝色中心','Orange target · White hits · Blue centre'))+
      circle(150,164,117,'#123552',muted)+circle(150,164,54,'none',muted,1)+
      dash('M27 164H273M150 42V286')+target(150,164,9)+
      (offset?path('M150 164H'+x,warm,2):'')+
      circle(x,y,54*spread,'none',ice,2)+circle(x,y,4,ice,dark)+
      points.map(p=>circle(...at(p),4,ink,dark,1)).join('')+
      value(391,88,t('中心偏移','Centre offset'),mm(offset))+
      value(391,179,t('最远点到中心','Max. from centre'),mm(spread),ice)+
      note([t('偏离目标 · 散布小','Off target · Tight group'),t('中心对准 · 散布大','Centred · Wide spread'),t('中心对准 · 散布小','Centred · Tight group')][i]);
  }
  function verify(i,quiz){
    const [angle,time]=cases[i],distance=armPose(0,angle).error;
    const row=(y,name,v,unit)=>{
      const color=v>2?warm:mint;
      return text(112,y,name,ink)+label(463,y,v.toFixed(2)+unit,quiz?ice:color,20,'end')+
        path('M47 '+(y+25)+'H463','#345571',14)+path('M47 '+(y+25)+'h'+v*135,quiz?ice:color,14)+
        path('M317 '+(y+8)+'v34',ink,2)+text(317,y+62,'2'+unit);
    };
    return title(t('肘角 ','Elbow ')+deg(angle)+t(' · 目标 90°',' · Target 90°'))+
      row(73,t('末端误差','Tip error'),distance,' mm')+row(183,t('动作时间','Move time'),time,' s')+
      (quiz?'':note(distance>2?t('位置超差','Position outside limit'):time>2?t('用时超限','Time over limit'):t('两项通过','Both pass')));
  }
  return {joints,reach,inverse:(i,stage,quiz)=>inverse(i,quiz),error:(v,stage,quiz)=>error(v,quiz),scatter,verify:(i,stage,quiz)=>verify(i,quiz)};
}

// Advance one labelled slider setting per frame. The regular input/change
// handlers keep the picture, keyboard, language switch and URL in sync.
export function mountMotion(figure,t){
  if(!figure?.querySelector('[data-arm-steps]'))return;
  const slider=figure.querySelector('.adjust input');
  if(!slider)return;
  const controls=document.createElement('div');
  controls.className='motion-controls';
  const button=(key,name)=>'<button type="button" data-motion="'+key+'">'+name+'</button>';
  controls.innerHTML=button('play','')+button('step',t('单步','Step'))+button('restart','')+
    '<span>'+t('逐帧示意','Frame by frame')+'</span>';
  figure.append(controls);
  const [play,step,restart]=controls.querySelectorAll('button');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let timer,updating=false;
  const atEnd=()=>slider.valueAsNumber>=Number(slider.max);
  function pause(){
    clearInterval(timer);timer=0;
    play.textContent=t('播放','Play');
  }
  function setFrame(first=false){
    if(first||atEnd())slider.value=slider.min;
    else slider.stepUp();
    updating=true;
    slider.dispatchEvent(new Event('input',{bubbles:true}));
    slider.dispatchEvent(new Event('change',{bubbles:true}));
    updating=false;
    if(atEnd())pause();
  }
  function start(){
    if(reduced.matches)return;
    if(atEnd())setFrame(true);
    play.textContent=t('暂停','Pause');
    timer=setInterval(()=>{
      if(document.hidden||!figure.isConnected)pause();
      else setFrame();
    },550);
  }
  function preference(){
    pause();
    play.hidden=reduced.matches;
    restart.textContent=reduced.matches?t('复位','Reset'):t('重播','Replay');
  }
  preference();
  play.onclick=()=>timer?pause():start();
  step.onclick=()=>{pause();setFrame()};
  restart.onclick=()=>{pause();setFrame(true);start()};
  const hide=()=>{if(document.hidden)pause()};
  const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause()});
  observer.observe(slider);
  document.addEventListener('visibilitychange',hide);
  reduced.addEventListener('change',preference);
  return {reset(){if(!updating)pause()},dispose(){
    pause();observer.disconnect();
    document.removeEventListener('visibilitychange',hide);
    reduced.removeEventListener('change',preference);
  }};
}
