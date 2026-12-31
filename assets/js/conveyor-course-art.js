import {signalLabs} from './signal-labs.js?v=stability-1';
import {conveyorLabs} from './conveyor-labs.js?v=signals-1';
import {transmissionArt,mountMotion,sliderState} from './transmission-labs.js?v=components-1';

// Share view boxes and drawing primitives with the materials course.
// All dimensions below are schematic unless the diagram gives a scale.
export function conveyorCourseArt({mechanismLabs,el,path,arrow,group,box,shaft,ice,warm,steel,end,dark,copper,label,t}){
  const drive=transmissionArt({el,path,group,arrow,ice,warm,steel,end,dark,label,t});
  function positions(n){
    const rows=({6:[3,3],8:[4,4],10:[3,4,3],12:[4,4,4]})[n];
    return rows.flatMap((count,row)=>Array.from({length:count},(_,col)=>[
      500+(col-(count-1)/2)*(count===3?300:246)+(row%2?-18:18),
      (row+.5)*500/rows.length+((row+col)%2?8:-8)
    ]));
  }
  const disk=(x,y,r=3,f=end,s=ice)=>el(x,y,r,r,f,s,1);
  const pin=(x,y)=>disk(x,y,3,dark,warm);
  const bar=(x,y,u,v,c=steel)=>group('translate('+x+' '+y+') rotate('+Math.atan2(v-y,u-x)*180/Math.PI+')',
    '<rect x="-4" y="-4" width="'+(8+Math.hypot(v-y,u-x))+'" height="8" rx="4" fill="'+c+'" stroke="'+ice+'" stroke-width=".6"/>');
  const ground=path('M9 55H92M18 56l-6 6M33 56l-6 6M48 56l-6 6M63 56l-6 6M78 56l-6 6');
  const guide=path('M39 30H94M39 49H94',ice,2);
  const polar=(x,y,r,a)=>[x+r*Math.cos(a),y-r*Math.sin(a)];
  function crank(degrees){
    const state=sliderState(degrees);
    const x=22+14*Math.cos(degrees*Math.PI/180),y=40-state.offset,s=22+state.x;
    return guide+disk(22,40,19,end)+box(s-7,34,14,12,2)+bar(x,y,s,40)+bar(22,40,x,y,copper)+pin(x,y)+pin(22,40)+pin(s,40)
      +path('M50 21V14M78 21V14M50 17H78',warm,1.4);
  }
  function gear(x,y,n,phase=0){
    const pts=Array.from({length:4*n},(_,i)=>polar(x,y,n*1.32+(i%4<2?1.35:-1.35),2*Math.PI*(i-.5+phase)/(4*n)));
    return path('M'+pts.join('L')+'Z',ice,.7,steel)+disk(x,y,n*.85)+pin(x,y);
  }
  const rect=(x,y,w,h,f=end)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1" fill="'+f+'" stroke="'+ice+'"/>';
  const axis=path('M10 6V60H94',ice,1.2);
  const curve=(fn,c=warm,w=2)=>path('M'+Array.from({length:101},(_,i)=>[10+i*.8,fn(i/100)]).join('L'),c,w);
  const wave=(phase=0,amp=18,c=warm,n=1.5)=>curve(u=>34-amp*Math.sin(2*Math.PI*n*u-phase),c,1.8);
  const source=path('M14 31V14H38M62 14H86V55H14V38M4 31H24M9 38H19',ice,2)+rect(38,9,24,10,steel);
  const coiled=path('M6 38h8a6 6 0 0 1 12 0a6 6 0 0 1 12 0a6 6 0 0 1 12 0h6',warm,2.6);
  const loop=arrow(4,25,20,25)+disk(27,25,7)+path('M23 23h6M26 20v6M25 29h4',ice,1)
    +arrow(34,25,46,25,ice,1.6,4)+rect(47,15,25,20,steel)+arrow(72,25,95,25)+path('M82 25V53H27V38')+arrow(27,40,27,33,ice,1.6,4);
  const meter=axis+path('M10 54L88 12',warm,2.3);
  const light=box(7,24,11,17,3)+box(79,24,11,17,3)+path('M20 32H43',warm,2.8)+box(42,19,16,26,4)+bar(17,54,82,54);
  const icons={
    links:ground+bar(27,51,46,16)+bar(46,16,84,26,copper)+pin(27,51)+pin(46,16),
    joints:bar(15,52,49,32)+bar(49,32,85,47,copper)+pin(49,32)+path('M35 22Q52 2 70 22',warm,2)+arrow(66,18,71,23),
    mobility:ground+path('M10 30H90',ice,2)+box(34,36,26,17,4)+arrow(26,17,75,17),
    'four-bar':ground+bar(21,51,30,34,copper)+bar(30,34,68,13)+bar(68,13,81,51)+pin(21,51)+pin(30,34)+pin(68,13)+pin(81,51),
    'dead-center':crank(0)+arrow(97,40,88,40),'slider-crank':crank(72),
    cam:el(50,43,22,16,steel,ice)+pin(42,43)+disk(50,22,5)+bar(50,17,50,5)+path('M42 7V17M58 7V17')+arrow(76,24,76,6),
    'gear-mesh':gear(21,37,10)+gear(60.6,37,20,2)+arrow(29,17,13,17)+arrow(50,5,71,5),
    'gear-trains':disk(50,35,32,dark)+gear(50,35,10)+gear(71.12,35,6,2)+bar(50,35,71,35,copper)+pin(50,35)+pin(71,35)+path('M50 14Q69 14 71 35',warm,1.6),
    analysis:path('M10 42C31 -4 90 8 87 31S47 63 10 42Z',warm,1.5,'none','stroke-dasharray="3 3"')+bar(33,52,61,14)+pin(33,52)+pin(61,14),
    circuit:source+arrow(86,24,86,43),
    ohm:source+arrow(30,30,68,3)+arrow(70,55,37,55),
    branches:path('M5 33H20V15H80V51H20V33M80 33H95')+rect(38,10,24,10,steel)+rect(38,46,24,10,steel)+pin(20,33)+pin(80,33),
    kirchhoff:arrow(9,34,45,34)+arrow(50,34,87,9,ice)+arrow(50,34,87,59,ice)+pin(50,34),
    storage:coiled+path('M56 38H67M67 23V53M77 23V53M77 38H96',ice,2.5),
    ac:axis+path('M10 34H92M10 11H92',ice,1.4)+wave(),
    energy:axis+path('M11 60V18H76V60Z',warm,1.5,'#f8a56440')+path('M19 49l16 -22M36 49l16 -22M53 49l16 -22',warm,1.5),
    induction:shaft(8,36,24,10,copper)+arrow(28,15,53,15)+[55,63,71,79].map(x=>el(x,35,8,21,'none',ice,2)).join(''),
    transformer:rect(25,8,50,54,steel)+rect(34,17,32,36,dark)+Array.from({length:5},(_,i)=>bar(22,20+7*i,37,20+7*i,copper)).join('')+bar(64,24,78,24,copper)+bar(64,39,78,39,copper),
    phases:axis+wave(0,22)+wave(2*Math.PI/3,22,ice)+wave(4*Math.PI/3,22,'#f1f9ff'),
    motor:shaft(20,36,45,19)+shaft(65,36,25,6,copper)+path('M31 21H51M31 27H51M31 33H51M31 39H51M31 45H51',dark)+ground+arrow(73,8,83,20),
    relay:group('translate(18 17)',coiled)+path('M13 16H40M60 16H89M40 16L58 5',ice,2)+pin(40,16)+pin(60,16)+path('M49 39V14',warm,1,'none','stroke-dasharray="3 3"'),
    feedback:loop,loops:group('translate(0 16) scale(1 .85)',loop)+arrow(5,10,92,10,ice,1.8)+rect(46,4,25,12,steel),
    model:disk(49,35,24,steel)+disk(49,35,16)+pin(49,35)+arrow(49,11,92,11)+arrow(49,59,72,59,ice),
    transfer:arrow(5,35,30,35)+rect(31,19,38,32,steel)+arrow(69,35,95,35)+label(50,40,'G(s)',dark,12),
    response:axis+path('M10 12H90',ice,1)+curve(x=>12+47*Math.exp(-5*x)),
    stability:axis+path('M10 26H92',ice,1)+curve(x=>34+25*Math.exp(-3*x)*Math.cos(6*Math.PI*x)),
    pid:loop+label(59,30,'P',dark,13),
    'frequency-response':axis+wave(0,23,ice)+wave(1,14),
    detection:light,
    principles:disk(46,34,28,steel)+Array.from({length:12},(_,i)=>group('rotate('+30*i+' 46 34)',rect(44,9,4,10,dark))).join('')+pin(46,34)+arrow(92,13,61,13),
    sensitivity:meter+path('M10 54L88 33',ice,1.4),
    calibration:meter+path('M10 45L88 3',ice,2)+arrow(49,32,49,24),
    sampling:axis+wave(0,20,ice,2)+Array.from({length:13},(_,i)=>disk(10+80*i/12,34-20*Math.sin(i*Math.PI/3),2.5,warm,dark)).join(''),
    monitoring:axis+path('M10 23H93',warm,1.6,'none','stroke-dasharray="4 3"')+path('M11 50L23 46L33 51L45 38L57 42L69 28L80 16L90 11',ice,2)+pin(80,16)
  };
  // Translator reads the current language. Rebuild only after a language change.
  let labs,language;
  function lab(id){
    if(language!==t('zh','en')){
      language=t('zh','en');
      const mechanisms=mechanismLabs?.({el,path,group,arrow,ice,warm,steel,end,dark,copper,label,t});
      labs=conveyorLabs({t,el,label,group,arrow,path,steel,ice,warm,dark,end,copper,pair:mechanisms?.pair??drive.pair});
      if(mechanisms)Object.assign(labs,mechanisms.topics);
      Object.assign(labs,signalLabs({t,el,label,arrow,path,ice,warm,dark,steel}));
      labs['gear-trains']={name:t('行星架顺时针转速','Clockwise carrier speed'),min:0,step:5,unit:t(' 转/分',' rpm'),initial:14,
        draw:drive.planets,caption:t('单个行星轮 · 右侧转速以机架为参照','One planet · Speeds on the right use the fixed frame')};
    }
    return labs[id];
  }
  function parameter(id){
    if(lab(id))return lab(id);
    const spec={
      'slider-crank':[t('曲柄角','Crank angle'),0,36,'°'],
      'dead-center':[t('偏离死点','From dead centre'),0,3,'°'],
      ohm:[t('电阻','Resistance'),10,5,' Ω'],
      transformer:[t('副边匝数','Secondary turns'),20,10,''],
      response:[t('时间常数','Time constant'),1,1,' s'],
      pid:[t('比例增益','P gain'),0,1,''],
    }[id];
    if(spec)return {name:spec[0],min:spec[1],step:spec[2],unit:spec[3],
      caption:id==='slider-crank'?t('曲柄逆时针转动 · 箭头表示滑块速度方向','Crank turns counterclockwise · Arrow shows slider motion'):
        id==='dead-center'?t('虚线为连杆力的作用线 · 橙线为力臂','Dashed line of action · Orange moment arm'):''};
  }
  function drawing(id,position,stage=0,term){
    const param=parameter(id),v=param?param.min+(position-10)*param.step:0;
    if(param?.paint)return param.draw(Math.round(v));
    if(param?.draw&&term!=='involute')return param.draw(v,stage,term);
    const caption={
      links:['底座固定，铰点允许转动','Fixed base and pivot'],
      joints:['转动副 · 共用销轴','Revolute pair · shared pin'],
      mobility:['移动副 · 水平导轨','Sliding pair · horizontal guide'],
      'four-bar':['两处固定铰点 · 一根机架','Two fixed pivots · one frame'],
      cam:['偏心轮与滚子从动件','Eccentric cam and roller follower'],
      'gear-trains':['太阳轮、行星轮与行星架','Sun, planet and carrier'],
      analysis:['虚线表示运动轨迹示意','Dashed line · example path'],
      circuit:['直流回路 · 约定电流方向','DC circuit · conventional current'],
      branches:['两个支路 · 相同端电压','Two branches · same voltage'],
      kirchhoff:['流入电流等于流出电流之和','Current in equals total current out'],
      storage:['左侧电感 · 右侧电容','Inductor on left · capacitor on right'],
      ac:['电流随时间变化 · 直流与交流','Current over time · DC and AC'],
      energy:['功率随时间变化 · 面积为电能','Power over time · area is energy'],
      induction:['磁铁向线圈靠近','Magnet moving towards a coil'],
      phases:['三相电压 · 依次相差 120°','Phase voltages · 120° apart'],
      relay:['线圈未通电 · 常开触点断开','Coil off · normally open contact'],
      model:['驱动力矩与反向阻力矩','Drive and resisting torques'],
      transfer:['输入 → 传递函数 → 输出','Input → transfer function → output'],
      stability:['响应趋于稳定，仍有偏差','Output settles below the target'],
      'frequency-response':['蓝色输入 · 橙色输出','Blue input · orange output'],
      monitoring:['振动随时间变化 · 虚线为阈值','Vibration over time · dashed limit']
    }[id];
    let body=icons[id],text=caption?t(...caption):'';
    switch(id){
      case 'dead-center':
      case 'slider-crank':{
        const {x,offset,arm,direction}=sliderState(v),slider=x+22;
        const force=id==='dead-center';
        body=crank(v);
        if(force){
          // The slider pushes along the guide. The connecting rod transmits
          // force along its axis, whose perpendicular distance to the pivot is h.
          const nx=offset/42,ny=-Math.sqrt(1-nx*nx);
          const footX=22+arm*nx,footY=40+arm*ny;
          const line='M'+(footX+16*ny)+' '+(footY-16*nx)+'L'+slider+' 40';
          body+=arrow(98,40,slider+9,40,warm,1.1,2.3)+
            path(line,dark,1.2)+path(line,ice,.55,'none','stroke-dasharray="2 1"')+
            path('M22 40L'+footX+' '+footY,warm,.95)+disk(footX,footY,1,warm,dark);
          text=t('向左推滑块 · 力臂 ','Push slider left · Arm ')+arm.toFixed(1)+' mm';
        }else{
          if(direction)body+=arrow(slider-9*direction,8,slider+9*direction,8,warm,1.1,2.6);
          text=(direction?t('滑块','Slider')+(direction>0?' →':' ←'):t('瞬时静止','At rest'))+
            '  ·  '+t('距左端 ','From left ')+(x-28).toFixed(1)+' mm';
        }
        text+=' · '+t('行程 ','stroke ')+'28 mm';
        break;
      }
      case 'ohm':
        body=source+arrow(76,55,76-500/v,55);
        text='12 V ÷ '+v+' Ω = '+(12/v).toFixed(2)+' A';
        break;
      case 'transformer':{
        const coil=(x,n)=>Array.from({length:n},(_,i)=>rect(x,16+i*3.5,18,3,copper)).join('');
        body=rect(25,8,50,54,steel)+rect(34,15,32,40,dark)+coil(20,10)+coil(62,v/10);
        text=t('每格 10 匝 · 理想变压器','10 turns per bar · ideal');
        body+=label(12,38,'12 V',ice,5)+label(89,38,(12*v/100).toFixed(1)+' V',warm,5);
        break;
      }
      case 'response':
        body=axis+path('M10 12H90',ice,1)+curve(x=>12+47*Math.exp(-20*x/v))+pin(10+4*v,12+47/Math.E);
        text=t('单位阶跃 · ','Unit step · ')+v+' s → 63.2% · '+t('横轴 0 至 20 秒','time 0–20 s');
        break;
      case 'pid':{
        const y=v/(1+v);
        body=axis+rect(23,11,20,48,steel)+rect(57,59-48*y,20,48*y,copper)+path('M15 11H88',ice,1);
        text=t('目标 1 · 输出 ','Target 1 · output ')+y.toFixed(2)+t(' · 偏差 ',' · error ')+(1-y).toFixed(2);
        break;
      }
    }
    if(term==='involute'){
      // End of a taut string unwinding clockwise in screen coordinates.
      const r=16,angle=2.1;
      const endAt=a=>[51+r*(Math.cos(a)+a*Math.sin(a)),30+r*(Math.sin(a)-a*Math.cos(a))];
      const [x,y]=endAt(angle),u=51+r*Math.cos(angle),z=30+r*Math.sin(angle);
      body=disk(51,30,r)+pin(51,30)+path('M'+Array.from({length:51},(_,i)=>endAt(angle*i/50)).join('L'),warm,2)
        +path('M51 30L'+u+' '+z+'L'+x+' '+y,ice,1.3)+pin(x,y);
      text=t('基圆 · 切线与渐开线','Base circle · tangent and involute');
    }
    if(term==='phase'||term==='lag'){
      const shift=term==='phase'?2*Math.PI/3:Math.PI/2;
      body=axis+wave(0,18,ice,1)+wave(shift,18,warm,1)+path('M30 9H'+(30+40*shift/Math.PI),ice,1.5)
        +pin(30,9)+pin(30+40*shift/Math.PI,9);
      text=t('两个波峰的相位差','Phase shift between peaks')+(term==='phase'?' · 120°':' · 90°');
    }
    return group('translate(62 8) scale(3.86)',body)+label(255,313,text,ice,19);
  }
  return {drawing,icons,positions,parameter,mountMotion,initial:Object.fromEntries(Object.keys(icons).filter(id=>lab(id)).map(id=>[id,lab(id).initial]))};
}

