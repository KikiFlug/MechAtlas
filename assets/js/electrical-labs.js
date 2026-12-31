// Ideal teaching examples. All animations are time-scaled; the slider shows
// physical time except on the motor, where it sets slip directly.
import {timedFigures} from './timed-figure.js?v=electrical-1';
import {motorRPM} from './conveyor-labs.js?v=signals-1';

export function circuitState(f,stage){
  const open=stage===2&&f>=.5;
  return {open,current:open?0:2,voltage:open?12:0,charge:6*(open ? .5 : f)};
}
export function branchState(f,stage){
  const failed=stage===2&&f>=.5;
  return {failed,upper:failed?0:1,lower:1,total:failed?1:2,series:failed?0:.5};
}
export function storageState(f,stage){
  // Independent 12 V circuits with equal 0.1 s time constants:
  // R=10 ohms with C=10 mF or L=1 H. At 0.5 s the supply is replaced
  // by a short, leaving a closed path through R for each discharge.
  const decay=stage!==2&&f>=.5;
  const fraction=decay?-Math.expm1(-5)*Math.exp(-10*(f-.5)):-Math.expm1(-10*f);
  return {decay,fraction,volts:12*fraction,amps:1.2*fraction};
}
export function inductionState(f,stage){
  // Prescribed half-cosine flux per turn. The winding reference stays fixed.
  const duration=stage===1 ? .5 : 1,u=Math.min(f/duration,1),dir=stage===2?-1:1;
  const position=(1-dir*Math.cos(Math.PI*u))/2;
  const emf=u===1||u===0?0:-dir*.1*Math.PI*Math.sin(Math.PI*u)/duration;
  return {position,emf,flux:1+2*position};
}
export function motorState(f,slip){
  // One mechanical turn of the three-pair field in 60 ms.
  const sync=motorRPM(0),rotor=motorRPM(slip);
  return {sync,rotor,fieldAngle:360*f,rotorAngle:360*f*rotor/sync};
}

export function electricalLabs({t,label,el,arrow,path,group,steel,copper,end,dark,ice,warm}){
  const white='#e6f5ff',muted='#81adc7',dash='stroke-dasharray="5 5"';
  const text=(x,y,s,c=ice,n=19)=>label(x,y,s,c,n);
  const dot=(x,y,r=5,c=ice)=>el(x,y,r,r,c,dark,1.5);
  const glow=el(255,160,242,157,'url(#ma-aura)');
  const wire=(d,rate,f)=>path(d,rate?muted:'#527992',3)+(rate?
    path(d,ice,4,'none','stroke-dasharray="3 21" stroke-dashoffset="'+(-180*rate*f)+'"'):'');
  const battery=(x,y)=>path('M'+(x-21)+' '+(y-7)+'h42',warm,4)+
    path('M'+(x-10)+' '+(y+7)+'h20',ice,5)+text(x-23,y-17,'+',warm,20)+text(x-23,y+29,'−',ice,20);
  const seconds=n=>n.toFixed(2)+' s';
  const timed=(draw,caption,duration=1)=>({draw,caption,title:()=>t('时间','Time'),readout:f=>seconds(duration*f)});

  function circuit(f,stage){
    const {open,current,charge,voltage}=circuitState(f,stage);
    return wire('M90 148V84H176',current/2,f)+wire('M252 84H402V115',current/2,f)+
      wire('M402 195V227H90V162',current/2,f)+battery(90,155)+text(42,162,'12 V',white)+
      path('M387 115h30v80h-30Z',ice,2,end)+
      path('M402 119l-9 10 18 13-18 13 18 13-18 13 9 10',warm,3)+text(458,161,'6 Ω',white)+
      path(open?'M176 84L243 49':'M176 84H252',warm,5)+dot(176,84,6,warm)+dot(252,84,6,warm)+
      (current?arrow(298,62,355,62,warm,3.5,10)+arrow(270,247,213,247,warm,3,9):'')+
      text(214,28,t('开关两端','Across switch')+'  '+voltage+' V',open?warm:ice,19)+
      text(241,155,t('电流','Current')+'  '+current+' A',warm,25)+
      text(241,190,open?t('断路','Open circuit'):t('通路','Closed circuit'),white)+
      (stage===1?text(255,299,t('电阻两端','Across resistor')+'  '+(12-voltage)+' V',ice,21):
        path('M167 210V244',warm,2,'none',dash)+
        text(255,299,t('通过虚线的电荷量','Charge past the dashed line')+'  '+charge.toFixed(2)+' C',ice,20));
  }

  function lamp(x,y,amps){
    return (amps?el(x,y,37,37,'#ffaf691c')+el(x,y,29,29,amps===1?'#ffa14e62':'#f4a76324'):'')+
      el(x,y,19,19,amps===1?'#ffc475':amps?'#af7246':dark,amps?warm:muted,2.5)+
      path('M'+(x-13)+' '+(y-13)+'l26 26m0 -26l-26 26',amps?dark:muted,2.5);
  }
  function branches(f,stage){
    const {failed,upper,lower,total,series}=branchState(f,stage);
    const upperLamp=(x,y,a)=>failed?path('M'+(x-20)+' '+y+'h40',dark,5)+dot(x-20,y,4,warm)+dot(x+20,y,4,warm)+
      path('M'+(x-20)+' '+y+'l31 -19',warm,3):lamp(x,y,a);
    return text(125,28,t('并联','Parallel'),stage===1?ice:warm,22)+
      text(385,28,t('串联','Series'),stage===0?ice:warm,22)+
      path('M255 45V253','#48708b',1.5,'none',dash)+
      wire('M46 185V141',total,f)+battery(46,192)+wire('M220 141V235H46V199',total,f)+
      wire('M46 141V78H220V141',upper,f)+wire('M46 141H220',lower,f)+
      dot(46,141)+dot(220,141)+upperLamp(135,78,upper)+lamp(135,141,lower)+
      (upper?arrow(67,65,94,65,ice,2.4):'')+arrow(67,128,94,128,ice,2.4)+
      wire('M310 149V78H478V235H310V163',series,f)+battery(310,156)+
      upperLamp(397,78,series)+lamp(397,235,series)+
      (series?arrow(334,65,361,65,ice,2.4)+arrow(458,222,431,222,ice,2.4):'')+
      text(131,212,'12 V',white)+text(395,162,'12 V',white)+
      text(125,279,t('总电流','Total')+'  '+total+' A',ice,19)+
      text(385,279,t('总电流','Total')+'  '+series+' A',ice,19)+
      text(255,317,failed?t('上灯断路 · 并联下灯仍亮','Upper lamp open · Lower parallel lamp stays lit'):
        stage===1?t('串联两灯电流相同','Series lamps carry the same current'):
        t('并联两灯电压相同','Parallel lamps have the same voltage'),warm,18);
  }

  const curves=[0,2].map(stage=>Array.from({length:121},(_,j)=>(j?'L':'M')+j*1.6+' '+(-70*storageState(j/120,stage).fraction)).join(''));
  function storage(f,stage){
    const {decay,fraction,volts,amps}=storageState(f,stage);
    const plot=(x,color)=>group('translate('+x+' 292)',
      path('M0 -80V0H200',muted,1.6)+path('M0 -70H192',muted,1,'none',dash)+
      (stage===2?'':path('M96 0V-76',muted,1.6,'none',dash))+
      path(curves[stage===2?1:0],color,3)+dot(192*f,-70*fraction,6,color));
    let field='',coil='';
    for(let j=-2;j<=2;j++)if(fraction>.01){
      field+=arrow(96,108+13*j,96+64*fraction,108+13*j,warm,2.5,Math.min(7,25*fraction));
    }
    for(let j=0;j<6;j++)coil+=el(335+18*j,106,14,31,'none',dark,8)+el(335+18*j,106,14,31,'none',copper,5);
    return text(130,26,t('电容 · 电场','Capacitor · Electric field'),warm,18)+
      text(380,26,t('电感 · 磁场','Inductor · Magnetic field'),ice,18)+
      path('M44 108H85M173 108H218',muted,3)+path('M85 64V152',warm,7)+path('M173 64V152',ice,7)+
      (fraction?text(69,82,'+',warm,21)+text(189,82,'−',ice,21):'')+field+
      (fraction>.01?[0,1,2].map(j=>el(380,106,63+(8+j*9)*fraction,12+(26+j*9)*fraction,'none',ice,.5+1.7*fraction)).join(''):'')+
      path('M292 106H322M434 106H469',muted,3)+coil+
      text(130,188,t('电压','Voltage')+'  '+volts.toFixed(2)+' V',white,20)+
      text(380,188,t('电流','Current')+'  '+amps.toFixed(3)+' A',white,20)+
      plot(34,warm)+plot(284,ice)+
      text(255,322,stage===2?t('直流稳态极限 · 电容开路，电感短路','DC limit · Capacitor open, inductor shorted'):
        decay?t('电源移除 · 经电阻放能','Supply removed · Energy flows to the resistors'):
        t('接入直流电源 · 储能','DC supply connected · Energy builds up'),white,18);
  }

  const wave=[0,1,2].map(stage=>Array.from({length:121},(_,j)=>(j?'L':'M')+(45+j*3.5)+' '+(244-77*inductionState(j/120,stage).emf)).join(''));
  function induction(f,stage){
    const {position,emf,flux}=inductionState(f,stage);
    const x=31+140*position,sign=emf>0?'+':'';
    let coil='';
    for(let i=0;i<8;i++)coil+=el(344+14*i,100,17,38,'none',dark,9)+el(344+14*i,100,17,38,'none',copper,6);
    return text(126,27,t('每匝磁通','Flux per turn')+'  '+flux.toFixed(2)+' mWb',ice,19)+
      text(389,27,t('线圈','Coil')+'  '+t('100 匝','100 turns'),ice,19)+
      path('M21 100H484','#578ca8',1.6,'none',dash)+
      [0,1,-1].map(i=>path('M'+(x+119)+' '+(100+12*i)+' Q310 '+(100+41*i)+' 468 '+(100+16*i),ice,1+position*1.8)).join('')+
      group('translate('+x+' 72)',path('M0 0H60V56H0Z',ice,1.6,end)+
        path('M60 0H120V56H60Z',warm,1.6,'#bb6236')+text(30,36,'S',white,24)+text(90,36,'N',white,24))+
      (emf?arrow(x+60,54,x+60+(stage===2?-1:1)*(12+64*Math.abs(emf)),54,warm,3,9):'')+coil+
      text(255,173,t('感应电动势','Induced voltage')+'  '+sign+emf.toFixed(3)+' V',warm,22)+
      path('M45 193V296M45 244H473',muted,1.6)+text(24,206,'+')+text(24,294,'−')+
      path(wave[stage],ice,2.8)+path('M'+(45+420*f)+' 195V296',muted,1.5,'none',dash)+
      dot(45+420*f,244-77*emf,6,warm)+text(47,319,'0 s',ice,17)+text(255,319,'0.5 s',ice,17)+text(463,319,'1 s',ice,17);
  }

  const poles=Array.from({length:6},(_,i)=>{
    const color=i%2?ice:warm;
    return group('rotate('+i*60+')',path('M-42 -89A98.4 98.4 0 0 1 42 -89L33 -70A77.4 77.4 0 0 0 -33 -70Z',color,1.6,i%2?'#1d4963':'#69412e'));
  }).join('');
  const rpm=n=>n+' '+t('转/分','rpm');
  function motor(f,stage,slip){
    const {sync,rotor,fieldAngle,rotorAngle}=motorState(f,slip);
    const turn=(a,art)=>group('translate(133 153) rotate('+a+')',art);
    const names=Array.from({length:6},(_,i)=>{
      const a=(i*60+fieldAngle)*Math.PI/180;
      return text(133+88*Math.sin(a),159-88*Math.cos(a),i%2?'S':'N',white,16);
    }).join('');
    const row=(y,title,value,color)=>text(379,y,title,color,18)+text(379,y+27,rpm(value),white,21)+
      path('M298 '+(y+43)+'h162',dark,9)+path('M298 '+(y+43)+'h'+162*value/sync,color,6);
    return text(254,23,t('三相六极感应电机 · 50 Hz','Three-phase induction motor · 6 poles · 50 Hz'),white,19)+
      el(133,153,114,114,steel,ice,1.5)+el(133,153,104,104,dark)+
      turn(fieldAngle,poles+dot(0,-103,6,ice))+names+
      turn(rotorAngle,el(0,0,67,67,steel,white)+el(0,0,54,54,end,dark)+
        path('M0 0V-61',dark,8)+path('M0 0V-61',warm,4)+dot(0,-61,6,warm)+dot(0,0,13,steel))+
      row(61,t('旋转磁场','Rotating field'),sync,ice)+row(145,t('转子','Rotor'),rotor,warm)+
      text(379,225,t('转速差','Speed difference'),ice,18)+text(379,251,rpm(sync-rotor),white,20)+
      text(255,305,slip===0?t('同步 · 稳态感应转矩为零','Synchronous · No steady induction torque'):
        t('转子落后磁场','Rotor trails the field by')+'  '+(fieldAngle-rotorAngle).toFixed(1)+'°',warm,20);
  }

  const topics={
    circuit:timed(circuit,s=>s===2?t('1.5 秒断开开关 · 忽略瞬态','Switch opens at 1.5 s · Transients omitted'):
      t('箭头表示约定电流方向','Arrows show conventional current'),3),
    branches:timed(branches,s=>s===2?t('每灯按 12 Ω 计算 · 1 秒时上灯断路','12 Ω per lamp · Upper lamp opens at 1 s'):
      t('两组电源均为 12 V · 每灯按 12 Ω 计算','Both sources 12 V · Each lamp modelled as 12 Ω'),2),
    storage:timed(storage,s=>s===2?t('独立回路 · 持续接入 12 V 直流电源','Separate circuits · Steady 12 V supply'):
      t('独立回路 · 0.5 秒时改接放电回路','Separate circuits · Discharge starts at 0.5 s')),
    induction:timed(induction,s=>[t('磁铁靠近 · 用时 1 秒','Approach in 1 s'),t('相同磁通变化 · 用时 0.5 秒','Same flux change in 0.5 s'),
      t('磁铁远离 · 线圈参考方向不变','Magnet recedes · Same winding reference')][s]),
    motor:{draw:motor,control:{min:0,max:10,offset:10,unit:'%',title:()=>t('转差率','Slip')},
      caption:()=>t('蓝点跟随磁场，橙点跟随转子','Blue marker follows the field, orange follows the rotor')}
  };
  return timedFigures(topics,t,glow);
}
