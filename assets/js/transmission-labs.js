// Positive rotation is clockwise in this side view (SVG y points down).
// These are pitch circles. Rim ticks count teeth, not mating tooth profiles.
export function planetRates(carrier){
  const sun=60,relative=-(sun-carrier)*24/12;
  return {sun,carrier,relative,planet:carrier+relative};
}
export function beltRates(slip){
  const driver=600, surface=driver*Math.PI*.1/60;
  return {driver, driven:driver*100/150*(1-slip/100), speed:surface*(1-slip/100)};
}
export function sliderState(deg){
  const theta=deg%360*Math.PI/180;
  const offset=14*Math.sin(theta),x=14*Math.cos(theta)+Math.sqrt(42**2-offset**2);
  return {x,offset,arm:Math.abs(x*offset/42),direction:deg%180===0?0:offset>0?-1:1};
}

export function transmissionArt({el,path,group,arrow,ice,warm,steel,end,dark,label,t}){
  const rpm=v=>Number(Math.abs(v).toFixed(1))+' '+t('转/分','rpm');
  const turn=v=>v>0?'↻ ':v<0?'↺ ':t('静止','Stopped');
  const rate=v=>turn(v)+(v?rpm(v):'');
  const text=(x,y,v,c=ice,n=19)=>label(x,y,v,c,n);
  const rotating=(x,y,k,body)=>group('translate('+x+' '+y+')','<g data-spin="'+k+'">'+body+'</g>');
  const ticks=(n,r)=>Array.from({length:n},(_,i)=>group('rotate('+360*i/n+')',
    path('M0 '+(6-r)+'V'+(2-r),dark,2))).join('');
  function disk(r,n,accent){
    return el(0,0,r,r,steel,ice,1.5)+el(0,0,r*.70,r*.70,end,dark,1)+
      (n?ticks(n,r):'')+path('M0 0V'+(-r*.81),accent,3)+
      el(0,-r*.79,4.8,4.8,accent,dark,1.5)+el(0,0,r*.46,r*.46,dark,ice);
  }
  function pair(z1,z2,input,output,summary){
    const unit=2.45,r=unit*z1,R=unit*z2,x=255-R,y=255+r;
    const wheel=(cx,radius,z,ratio,color)=>
      rotating(cx,139,ratio,disk(radius,z,color))+text(cx,146,z,color,19);
    const tip=(cx,sign,c)=>arrow(cx,139+sign*24,cx,139-sign*24,c,3,9);
    return text(255,24,t('节圆 · 刻线表示轮齿','Pitch circles · One tick per tooth'))+
      wheel(x,r,z1,Math.sign(input),ice)+wheel(y,R,z2,output/Math.abs(input),warm)+
      tip(x-r-17,Math.sign(input),ice)+tip(y+R+17,-Math.sign(output),warm)+
      el(x+r,139,4,4,warm,dark,1.5)+
      text(120,268,t('主动','Input')+'  '+rate(input))+
      text(386,268,t('从动','Output')+'  '+rate(output),warm)+text(255,310,summary,warm,21);
  }
  function spur(z){
    return pair(20,z,600,-12000/z,t('转速比','Speed ratio')+'   '+(z/20).toFixed(1)+' : 1');
  }
  function planets(carrier){
    const {sun,planet,relative}=planetRates(carrier);
    const cx=155,cy=153,r=66,d=99;
    const row=(y,key,reading,color)=>text(406,y,key,color,18)+text(406,y+28,reading,color,21);
    // The axis of the planet travels with the arm. Its spin inside that
    // rotating frame is relative to the arm, not its absolute speed.
    return el(cx,cy,d,d,'none','#5989a4',1.5)+
      rotating(cx,cy,sun/60,disk(r,24,ice))+
      rotating(cx,cy,carrier/60,path('M0 0H99',dark,15)+path('M0 0H99',warm,9)+
        rotating(d,0,relative/60,disk(r/2,12,warm)))+
      el(cx,cy,7,7,dark,ice,2)+
      row(44,t('太阳轮 · 24 齿','Sun · 24 teeth'),rate(sun),ice)+
      row(132,t('行星架','Carrier'),rate(carrier),warm)+
      row(220,t('行星轮 · 12 齿','Planet · 12 teeth'),planet?rate(planet):t('自转为零','No spin'),warm)+
      text(255,316,t('相对行星架的自转','Spin relative to carrier')+'   '+rate(relative),ice,18);
  }
  function belt(slip){
    const {driver,driven,speed}=beltRates(slip);
    const r=56,R=84,x=122,y=376,c=143;
    // Common external tangents. The belt only slips on the input pulley.
    const s=(R-r)/(y-x),h=Math.sqrt(1-s*s),a=x-r*s,b=y-R*s;
    const track='M'+a+' '+(c-r*h)+'L'+b+' '+(c-R*h)+'A84 84 0 1 1 '+b+' '+(c+R*h)+
      'L'+a+' '+(c+r*h)+'A56 56 0 0 1 '+a+' '+(c-r*h)+'Z';
    return text(255,25,t('开口平带 · 直径 100 / 150 mm','Open belt · Diameters 100 / 150 mm'))+
      rotating(x,c,1,disk(r,0,ice))+rotating(y,c,driven/driver,disk(R,0,warm))+
      path(track,ice,7)+path(track,dark,4,'none','stroke-dasharray="10 11" data-travel="'+(R*driven/driver)+'"')+
      arrow(208,61,286,61-78*s/h,warm,3,10)+arrow(286,230,208,230-78*s/h,warm,3,10)+
      text(x,266,rate(driver))+text(y,266,rate(driven),warm)+
      text(255,310,t('带速','Belt speed')+'   '+speed.toFixed(2)+' m/s',warm,22);
  }
  return {pair,spur,planets,belt};
}

// Shared playback for rotating wheels and angle-controlled linkages.
let motionPreference;
export function mountMotion(figure,t,phase=0,model=null){
  const svg=figure?.querySelector('.shaft-view');
  if(!svg||(!model&&!svg.querySelector('[data-spin]')))return;
  if(model)phase=model.read();
  const limit=model?.limit??model?.step*10;
  const atStop=()=>model&&limit<360&&phase>=limit;
  const controls=document.createElement('div');
  controls.className='motion-controls';
  const button=(action,title)=>'<button type="button" data-motion="'+action+'">'+title+'</button>';
  controls.innerHTML=button('play',t('播放','Play'))+button('step',t('单步','Step'))+button('restart',t('重播','Replay'))+
    '<span>'+t('慢速示意','Slow motion')+'</span>';
  if(model?.status)controls.classList.add('load-controls');
  figure.append(controls);
  const [play,step,restart]=controls.querySelectorAll('button');
  // Keep a stable media query when a language change rebuilds the figure.
  const reduced=motionPreference??=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,previous=0;
  function paint(){
    if(model){
      const value=Math.round(phase);
      if(value!==model.read())model.paint(value);
      if(model.status){
        controls.lastElementChild.textContent=model.status();
        play.disabled=step.disabled=restart.disabled=!!model.disabled?.();
      }
      return;
    }
    for(const e of svg.querySelectorAll('[data-spin]'))e.setAttribute('transform','rotate('+phase*e.dataset.spin+')');
    const track=svg.querySelector('[data-travel]');
    if(track)track.setAttribute('stroke-dashoffset',-phase*Math.PI/180*track.dataset.travel);
  }
  function pause(){
    cancelAnimationFrame(frame);frame=0;previous=0;
    play.textContent=t('播放','Play');
  }
  function stop(){
    if(!frame)return;
    pause();
    model?.commit();
  }
  function tick(time){
    // A frame may observe the new preference before a change event arrives.
    if(reduced.matches){preference();return}
    if(!svg.isConnected||document.hidden){stop();return}
    if(previous)phase+=Math.min(64,time-previous)*(model?limit/6000:.09);
    if(atStop()){phase=limit;paint();stop();return}
    if(model&&phase>limit)phase%=limit;
    previous=time;paint();
    frame=requestAnimationFrame(tick);
  }
  function start(){
    if(reduced.matches){preference();return}
    if(frame)return;
    if(atStop()){phase=0;paint()}
    play.textContent=t('暂停','Pause');
    frame=requestAnimationFrame(tick);
  }
  function reset(){pause();phase=model?model.read():0;paint()}
  function preference(){
    stop();
    play.hidden=reduced.matches;
    if(!model?.status)controls.lastElementChild.textContent=reduced.matches?t('逐步观察','Step by step'):t('慢速示意','Slow motion');
    restart.textContent=reduced.matches?t('复位','Reset'):t('重播','Replay');
  }
  preference();
  paint();
  play.onclick=()=>frame?stop():start();
  step.onclick=()=>{
    pause();
    if(model){
      const increment=model.increment??(limit===360?12:3);
      const current=model.read();
      phase=current>=limit?0:Math.min(limit,(Math.floor(current/increment)+1)*increment);
    }else phase+=15;
    paint();model?.commit();
  };
  restart.onclick=()=>{pause();phase=0;paint();model?.commit();start()};
  const hidden=()=>{if(document.hidden)stop()};
  const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()});
  observer.observe(svg);
  reduced.addEventListener('change',preference);
  document.addEventListener('visibilitychange',hidden);
  return {reset,stop,get phase(){return phase},dispose(){
    pause();observer.disconnect();reduced.removeEventListener('change',preference);
    document.removeEventListener('visibilitychange',hidden);
  }};
}
