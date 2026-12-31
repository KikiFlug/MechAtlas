// Independent snapshots of the same conveyor at a nominal belt speed of 1 m/s.
// The sensor measures the roller. Belt speed assumes no slip at the roller.
const circumference=.125, pulsesPerTurn=12, windowSeconds=.25;
const syncRPM=60*50/3;
export const motorRPM=slip=>syncRPM*(100-slip)/100;
const beltSpeed=rpm=>rpm*circumference/60;
export function gearing(teeth){
  const rpm=motorRPM(4)*14/teeth;
  return {rpm,speed:beltSpeed(rpm)};
}
export function measure(count){
  const rpm=count*60/(windowSeconds*pulsesPerTurn);
  return {rpm,speed:beltSpeed(rpm)};
}
export function correction(cmPerSecond){
  const error=(100-cmPerSecond)/100;
  return {error,command:1+2*error};
}

export function conveyorLabs({t,el,label,group,arrow,path,steel,ice,warm,dark,end,copper,pair}){
  const aura=el(255,152,241,146,'url(#ma-aura)');
  const dash='stroke-dasharray="6 5"';
  const rpm=n=>Number(n.toFixed(1))+' '+t('转/分','rpm');
  const signed=n=>(n>0?'+':'')+n.toFixed(2);
  function mesh(teeth){
    const result=gearing(teeth);
    return pair(14,teeth,-motorRPM(4),result.rpm,t('带速','Belt speed')+' · '+result.speed.toFixed(2)+' m/s');
  }
  function motor(slip){
    const speed=motorRPM(slip),x=64+3.8*(speed-900);
    const bar=(y,width,f)=>path('M64 '+y+'h380v18H64Z','#57768b',1,dark)+
      (width?path('M64 '+y+'h'+width+'v18H64Z',f,1,f):'');
    return aura+label(255,30,t('六极感应电机 · 50 Hz','Six-pole induction motor · 50 Hz'),ice,20)+
      label(64,78,t('旋转磁场','Rotating field'),ice,19,'start')+label(444,78,rpm(syncRPM),ice,20,'end')+
      bar(91,380,steel)+label(64,159,t('转子','Rotor'),warm,19,'start')+label(444,159,rpm(speed),warm,20,'end')+
      bar(172,x-64,copper)+path('M'+x+' 164V201',warm,3)+
      [900,925,950,975,1000].map((n,i)=>path('M'+(64+i*95)+' 212v8',ice,1.6)+label(64+i*95,243,String(n),ice,17)).join('')+
      path('M64 212H444',ice,1.6)+label(255,302,t('转速差','Speed difference')+' · '+rpm(syncRPM-speed),warm,22);
  }
  function speedBar(y,name,value,color,scale){
    return label(32,y,name,color,19,'start')+label(478,y,value.toFixed(2)+' m/s',color,20,'end')+
      path('M32 '+(y+19)+'H478','#335570',10)+path('M32 '+(y+19)+'h'+value*scale,color,9);
  }
  function encoder(count,stage,term){
    const result=measure(count);
    if(stage===2||term==='belt-slip'){
      return aura+label(255,35,rpm(result.rpm)+' · '+t('皮带慢 10%','Belt runs 10% slower'),ice,21)+
        speedBar(97,t('滚筒表面','Roller surface'),result.speed,ice,236)+
        speedBar(188,t('实际带速','Actual belt speed'),result.speed*.9,warm,236)+
        path('M'+(32+236*result.speed)+' 105V228',ice,1.6,'none',dash)+
        label(255,287,t('速度差','Speed difference')+' · '+(result.speed*.1).toFixed(3)+' m/s',warm,21);
    }
    const slots=Array.from({length:pulsesPerTurn},(_,i)=>group('rotate('+30*i+' 117 111)',
      path('M111 41h12v26h-12Z',ice,1.4,dark))).join('');
    const w=432/count;
    let pulses='M39 255';
    for(let i=0;i<count;i++)pulses+='h'+w/4+'v-38h'+w/2+'v38h'+w/4;
    return aura+el(117,111,80,80,steel,ice,1.6)+slots+el(117,111,24,24,end,ice)+
      el(117,111,10,10,dark,ice)+arrow(198,47,127,54,warm,3,10)+
      label(349,66,t('每转 12 个脉冲','12 pulses per turn'),ice,19)+label(349,113,rpm(result.rpm),warm,25)+
      label(349,156,t('表面速度','Surface speed')+' · '+result.speed.toFixed(2)+' m/s',ice,19)+
      path(pulses,warm,2.6)+path('M39 268v10M471 268v10M39 273H471',ice,1.4)+
      label(255,306,t('计数时间窗','Counting window')+' · 0.25 s',ice,19);
  }
  function feedback(cm,stage){
    const {error,command}=correction(cm);
    const row=(y,name,value,color)=>speedBar(y,name,value,color,310);
    if(stage===2){
      return aura+label(255,26,t('目标 1.00 m/s · 读数偏高 0.10 m/s','Target 1.00 m/s · Bias +0.10 m/s'),ice,20)+
        row(74,t('传感器读数','Sensor reading'),cm/100,ice)+
        row(139,t('实际带速','Actual belt speed'),(cm-10)/100,warm)+
        row(204,t('驱动指令','Drive command'),command,ice)+
        path('M342 82V242','#e6f4fb',1.5,'none',dash)+
        label(255,289,t('控制偏差','Control error')+' · '+signed(error)+' m/s',warm,21);
    }
    const direction=error===0?t('保持','Hold'):error>0?t('调高','Raise'):t('调低','Lower');
    return aura+row(36,t('目标','Target'),1,ice)+row(106,t('测速读数','Reading'),cm/100,ice)+
      row(250,t('驱动指令','Command'),command,warm)+path('M342 44V287','#e6f4fb',1.5,'none',dash)+
      label(31,176,t('偏差','Error')+'  '+signed(error)+' m/s',ice,19,'start')+
      label(31,209,t('修正量','Correction')+'  '+signed(2*error)+' m/s',warm,19,'start')+
      label(409,195,direction,warm,24);
  }
  return {
    'gear-mesh':{initial:15,min:18,step:2,unit:'',name:t('从动轮齿数','Driven teeth'),draw:mesh,
      caption:t('滚筒周长 125 mm · 无打滑','125 mm roller circumference · No slip')},
    motor:{initial:14,min:0,step:1,unit:'%',name:t('转差率','Slip'),draw:motor,
      caption:t('局部刻度 · 900 至 1,000 转/分','Detail · 900 to 1,000 rpm')},
    principles:{initial:15,min:4,step:4,unit:'',name:t('脉冲数','Pulse count'),draw:encoder,
      caption:t('滚筒周长 125 mm · 计数时间 0.25 s','Roller circumference 125 mm · Window 0.25 s')},
    feedback:{initial:12,min:80,step:4,unit:' cm/s',format:n=>(n/100).toFixed(2)+' m/s',name:t('测量值','Reading'),draw:feedback,
      caption:t('指令 = 目标 + 2 × 偏差','Command = target + 2 × error')}
  };
}
