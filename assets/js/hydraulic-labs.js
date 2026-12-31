// Gauge pressures in MPa, flows in L/min, areas in mm². Same 50/30 mm
// single-rod cylinder and 100 mm stroke as the piston-rod workshop.
import {measures} from './workshop-model.js';

export function hydraulicState({reverse=false,flow=6,pressure=4,back=0}={}){
  const m=measures('hydraulic',{reverse,flow,pressure});
  const resistance=measures('hydraulic',{reverse:!reverse,pressure:back,flow:m.drain}).force;
  return {...m,reverse,flow,pressure,back,resistance,net:m.force-resistance,
    power:(pressure*flow-back*m.drain)*1000/60};
}

// Both players use the same physical rod position (mm) and directed oil paths.
const ramX=position=>124+1.2*position;
function oilOffset(reverse,position,side){
  const distance=reverse?100-position:position;
  const annular=(side==='in')===reverse;
  return -distance*(annular ? .64 : 1);
}

export function hydraulicLabs({t,el,path,arrow,steel,end,dark,copper,ice,warm,label}){
  const muted='#80a8c0',blue='#225879',amber='#814629',ink='#e3f4ff';
  const rect=(x,y,w,h,f,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.5,f);
  const txt=(x,y,s,c=ice,n=18)=>label(x,y,s,c,n);
  const title=s=>txt(255,25,s,ink,20);
  const note=s=>txt(255,312,s,warm,20);
  const tube=(d,c)=>path(d,dark,9)+path(d,c,4);
  const speed=m=>m.speed.toFixed(1)+' mm/s';
  const force=v=>v.toFixed(2)+' kN';
  const amount=v=>Number(v.toFixed(2))+' L/min';

  function pipe(flow,narrow,quiz){
    // Round pipe in section. The height ratio is the square root of the area ratio.
    const a=flow/6,b=narrow?2*a:a,h=narrow?48/Math.SQRT2:48;
    const wall=k=>'M42 '+(155+k*48)+'H188L306 '+(155+k*h)+'H468';
    const arrows=(x,v)=>[-1,0,1].map(j=>arrow(x,155+j*19,x+v*38,155+j*19,warm,2.6,Math.min(7,v*26))).join('');
    return title(t('体积流量','Volume flow')+' · '+amount(flow))+
      txt(114,79,'1 cm²')+txt(391,79,narrow?'0.5 cm²':'1 cm²')+
      path(wall(-1)+'V'+(155+h)+'H306L188 203H42Z','none',0,blue)+
      path(wall(-1),ice,3)+path(wall(1),ice,3)+
      el(65,155,12,48,'none',ice,2)+el(449,155,12,h,'none',ice,2)+
      arrows(80,a)+arrows(310,b)+
      (quiz?'':txt(114,245,a.toFixed(2)+' m/s',ink,21)+txt(391,245,b.toFixed(2)+' m/s',ink,21))+
      note(narrow?t('面积减半 · 平均流速加倍','Half the area · Twice the mean speed'):t('同一根管道 · 等截面','Same pipe · Constant area'));
  }
  function forces(n,stage){
    const m=hydraulicState(stage===2?{back:n/10}:stage===1?{flow:n}:{pressure:n});
    const bar=(y,name,value,c)=>txt(101,y,name,c)+label(468,y,force(value),c,19,'end')+
      path('M39 '+(y+14)+'H470','#335570',8)+(value?path('M39 '+(y+14)+'h'+value*35,c,8):'');
    return title(t('伸出 · 缸径 50 mm · 杆径 30 mm','Extension · 50 mm bore · 30 mm rod'))+
      txt(119,62,m.pressure+' MPa',warm)+txt(364,62,m.back.toFixed(1)+' MPa')+
      rect(43,79,185,83,amber,warm)+rect(250,79,159,83,blue)+rect(249,96,234,49,steel)+
      rect(228,76,22,89,end)+rect(234,76,8,89,copper,warm)+
      arrow(220-m.force*14,120,220,120,warm,4,10)+
      (m.resistance?arrow(258+m.resistance*14,87,258,87,ice,3,Math.min(8,m.resistance*8)):'')+
      bar(189,t('进油侧推力','Inlet force'),m.force,warm)+bar(239,t('回油侧反力','Opposing force'),m.resistance,ice)+
      txt(255,283,amount(m.flow)+' · '+speed(m),ink,18)+note(t('净推力','Net thrust')+' · '+force(m.net));
  }
  function circuit(reverse,flow,quiz=false,position=reverse?100:0){
    const m=hydraulicState({reverse,flow});
    const cap=reverse?ice:warm,rod=reverse?warm:ice;
    const x=ramX(position);
    const port=(x,y,toValve,c)=>arrow(x,toValve?y:y+21,x,toValve?y+21:y,c,3,9);
    const valve=rect(137,173,124,57,dark,muted)+
      (reverse?arrow(159,177,239,226,ice,3,10)+path('M159 226L239 177',dark,9)+arrow(159,226,239,177,warm,3,10):
        arrow(159,226,159,177,warm,3,10)+arrow(239,177,239,226,ice,3,10))+
      txt(135,162,'A',cap)+txt(261,162,'B',rod)+txt(136,251,'P',warm)+txt(262,251,'T',ice);
    const pulse=(side,d)=>path(d,ink,2,'none','data-oil="'+side+'" stroke-dashoffset="'+oilOffset(reverse,position,side)+'" stroke-dasharray="6 17"');
    const direction=reverse?t('缩回','Retract'):t('伸出','Extend');
    const routes=reverse?'P → B   ·   A → T':'P → A   ·   B → T';
    return '<g data-hydraulic="'+(reverse?'retract':'extend')+'" data-speed="'+m.speed+'">'+
      txt(125,23,direction+' · 4 MPa',ink,19)+txt(377,23,routes,ink,18)+
      rect(38,41,291,85,steel)+rect(48,49,270,69,reverse?amber:blue,rod)+
      '<rect data-chamber x="48" y="49" height="69" width="'+(x-48)+'" fill="'+(reverse?blue:amber)+'"/>'+
      '<g data-ram transform="translate('+x+' 0)">'+rect(0,63,243,41,steel)+el(243,83.5,6,20.5,end,ice)+
      rect(-12,49,24,69,end)+rect(-6,49,4,69,dark,muted)+rect(4,49,4,69,dark,muted)+
      arrow(reverse?68:20,83,reverse?20:68,83,dark,3,10)+'</g>'+
      rect(318,55,14,57,copper,warm)+rect(318,63,15,41,steel)+
      tube('M75 108V142H159V173',cap)+tube('M293 108V142H239V173',rod)+
      port(75,114,reverse,cap)+port(293,114,!reverse,rod)+
      tube('M74 220V246H113V261H159V230',warm)+arrow(159,257,159,232,warm,3,8)+
      tube('M239 230V261H343V229',ice)+arrow(239,234,239,257,ice,3,8)+
      path('M359 218V280H21V202H56',muted,2)+arrow(26,202,54,202,muted,2,7)+
      pulse('in','M74 220V246H113V261H159V230')+
      pulse('out','M239 230V261H343V229')+
      pulse(reverse?'out':'in',reverse?'M75 108V142H159V173':'M159 173V142H75V108')+
      pulse(reverse?'in':'out',reverse?'M239 173V142H293V108':'M293 108V142H239V173')+
      el(74,202,18,18,dark,warm,2)+path('M67 203L74 218L81 203Z',warm,1,warm)+
      path('M316 190V218H370V190',ice,2)+path('M319 199H367V215H319Z','none',0,blue)+
      path('M343 229V207',ice,3)+arrow(343,226,343,205,ice,3,8)+
      txt(74,174,t('泵','Pump'),warm)+txt(343,177,t('油箱','Tank'))+valve+
      txt(428,144,t('进油','Inlet'),warm)+txt(428,168,amount(flow),warm,19)+
      (quiz?'':txt(430,211,t('理论力','Ideal force'))+txt(430,235,force(m.force),ink,19))+
      (quiz?note(t('比较两侧有效面积','Compare the two effective areas')):
        note(t('回油 ','Return ')+m.drain.toFixed(2)+' L/min · '+speed(m)+' · '+Number(m.power.toFixed(1))+' W'))+'</g>';
  }
  function valve(i){
    // Function sketches, not standardized port symbols.
    const values=[t('换向阀 · 切换通路','Direction valve · Switch paths'),t('溢流阀 · 限制压力','Relief valve · Limit pressure'),t('节流阀 · 改变开口','Throttle · Change the opening')];
    const symbol=(x,rev)=>rect(x,82,134,125,dark,muted)+
      txt(x+30,69,'A',rev?ice:warm)+txt(x+104,69,'B',rev?warm:ice)+
      txt(x+30,233,'P',warm)+txt(x+104,233,'T')+
      arrow(x+(rev?30:104),90,x+104,199,ice,4,12)+
      (rev?path('M'+(x+30)+' 199l74 -109',dark,11):'')+
      arrow(x+30,199,x+(rev?104:30),90,warm,4,12);
    const bypass=open=>tube('M33 94H211',warm)+arrow(55,94,107,94,warm,3,10)+
      tube('M135 94V148',warm)+el(135,94,5,5,warm)+
      rect(113,148,44,47,dark,muted)+
      (open?arrow(135,152,135,191,warm,3,9)+tube('M135 195V239',ice)+arrow(135,201,135,236,ice,3,9):
        path('M120 168H150',warm,4)+path('M135 195V239',muted,2))+
      path('M108 225V249H162V225',ice,2);
    const throttle=(x,gap)=>rect(x,107,182,80,blue,muted)+[-1,1].map(k=>
      path('M'+(x+57)+' '+(147+k*40)+'l34 '+(-k*(40-gap))+' 34 '+(k*(40-gap))+'Z',ice,1.5,steel)).join('')+
      arrow(x+17,147,x+165,147,warm,2+gap/5,12);
    return title(values[i])+(i===0?symbol(56,false)+symbol(320,true):
      i===1?bypass(false)+'<g transform="translate(240 0)">'+bypass(true)+'</g>':
      throttle(43,8)+throttle(285,24))+
      txt(124,275,[t('伸出','Extend'),t('旁路关闭','Bypass closed'),t('小开口','Small opening')][i])+
      txt(385,275,[t('缩回','Retract'),t('旁路开启','Bypass open'),t('大开口','Large opening')][i])+
      note([t('橙色进油 · 蓝色回油','Orange in · Blue out'),t('部分油液流回油箱','Oil can flow back to the tank'),t('压差相同 · 右侧流量更大','Same pressure drop · More flow on right')][i]);
  }
  function parameter(id,stage){
    const flow={name:t('体积流量','Volume flow'),min:1,step:1,unit:' L/min'};
    switch(id){
      case 'flow':case 'throat':return flow;
      case 'supply':return {...flow,name:t('进油流量','Inlet flow')};
      case 'cylinder':return [
        {name:t('进油表压','Inlet gauge pressure'),min:1,step:.5,unit:' MPa'},
        {...flow,name:t('进油流量','Inlet flow')},
        {name:t('回油背压','Return pressure'),min:0,step:2,format:n=>(n/10).toFixed(1)+' MPa'}
      ][stage];
      case 'valves':return {name:t('阀的作用','Valve function'),options:[t('换向','Direction'),t('溢流','Relief'),t('节流','Throttle')]};
      case 'reverse':return {name:t('行程方向','Stroke'),options:[t('伸出','Extend'),t('缩回','Retract')]};
    }
  }
  function draw(id,i,stage,quiz){
    const p=parameter(id,stage),v=p.options?i:p.min+i*p.step;
    switch(id){
      case 'flow':case 'throat':return pipe(v,id==='throat',quiz);
      case 'cylinder':return forces(v,stage);
      case 'supply':return circuit(false,v);
      case 'reverse':return circuit(Boolean(i),6,quiz);
      case 'valves':return valve(i);
    }
  }
  return {parameter,draw,circuit,initial:{flow:15,throat:15,cylinder:16,supply:15,valves:10,reverse:10}};
}

// Position is the extension in millimetres, independent of the active valve path.
export function mountMotion(figure,t,saved,sync){
  const svg=figure?.querySelector('.shaft-view');
  const circuit=()=>svg?.querySelector('[data-hydraulic]');
  if(!circuit())return;
  const controls=document.createElement('div');
  controls.className='motion-controls';
  const button=(id,title)=>'<button type="button" data-motion="'+id+'">'+title+'</button>';
  controls.innerHTML=button('play','')+button('step',t('单步','Step'))+button('restart','')+'<span></span>';
  figure.append(controls);
  const [play,step,restart]=controls.querySelectorAll('button');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const reverse=()=>circuit().dataset.hydraulic==='retract';
  const start=()=>reverse()?100:0;
  const finished=()=>position===100-start();
  let position=saved?.reverse===reverse()?saved.position:start(),frame=0,last=0;
  function paint(){
    const x=ramX(position);
    for(const line of svg.querySelectorAll('[data-oil]')){
      line.setAttribute('stroke-dashoffset',oilOffset(reverse(),position,line.dataset.oil));
    }
    svg.querySelector('[data-ram]').setAttribute('transform','translate('+x+' 0)');
    svg.querySelector('[data-chamber]').setAttribute('width',x-48);
    controls.lastElementChild.textContent=(reduced.matches?'':t('半速','½×')+' · ')+Math.round(position)+' mm';
  }
  function store(){
    if(!sync)return;
    position=Math.round(position*3)/3;
    paint();
    sync(position);
  }
  function pause(){
    const running=frame;
    cancelAnimationFrame(frame);frame=last=0;
    if(running)store();
    play.textContent=t('播放','Play');
  }
  function advance(distance){
    position=Math.max(0,Math.min(100,position+(reverse()?-distance:distance)));
    paint();
  }
  function tick(now){
    if(reduced.matches)return preference();
    if(!svg.isConnected||document.hidden)return pause();
    if(last)advance(Number(circuit().dataset.speed)*Math.min(64,now-last)/2000);
    last=now;
    if(finished())pause();
    else frame=requestAnimationFrame(tick);
  }
  function run(){
    if(reduced.matches)return;
    if(finished())position=start();
    play.textContent=t('暂停','Pause');
    frame=requestAnimationFrame(tick);
  }
  function preference(){
    pause();
    play.hidden=reduced.matches;
    restart.textContent=reduced.matches?t('复位','Reset'):t('重播','Replay');
    paint();
  }
  preference();
  play.onclick=()=>frame?pause():run();
  step.onclick=()=>{pause();if(finished())position=start();advance(10);store()};
  restart.onclick=()=>{pause();position=start();paint();store();run()};
  const hidden=()=>{if(document.hidden)pause()};
  const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause()});
  observer.observe(svg);
  reduced.addEventListener('change',preference);
  document.addEventListener('visibilitychange',hidden);
  return {get phase(){return {position,reverse:reverse()}},
    stop:pause,
    reset(){pause();paint()},
    switchPath(){if(finished())position=start();paint();store()},
    dispose(){
      cancelAnimationFrame(frame);observer.disconnect();reduced.removeEventListener('change',preference);
      document.removeEventListener('visibilitychange',hidden);
    }};
}
