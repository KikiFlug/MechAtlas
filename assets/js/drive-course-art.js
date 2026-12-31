import {driveLabs} from './drive-labs.js';
import {hydraulicLabs,mountMotion} from './hydraulic-labs.js';

// Each thumbnail and its larger diagram share the same 100 × 70 coordinate system.
export function driveCourseArt({el,path,arrow,group,box,shaft,ice,warm,steel,end,dark,copper,label,t}){
  const labs=driveLabs({el,path,arrow,ice,warm,steel,end,dark,copper,label,t});
  const hydro=hydraulicLabs({el,path,arrow,ice,warm,steel,end,dark,copper,label,t});
  const positions=n=>Array.from({length:n},(_,i)=>{
    const row=i<n/2?0:1;
    return [500+(i%(n/2)-(n/2-1)/2)*(n===6?310:236)+(row?-19:19),row*234+132+(i%2?11:-11)];
  });
  const grid=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const ink='#d7efff',water='#245e80',oil='#784632';
  const rect=(x,y,w,h,f=end,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,.55,f);
  const disc=(x,y,r=1.6,c=warm)=>el(x,y,r,r,c,dark,.5);
  const dash=d=>path(d,ice,.55,'none','stroke-dasharray="2 2"');
  const vec=(x,y,u,v,c=warm)=>arrow(x,y,u,v,c,1.4,3.7);
  const tag=(x,y,s,c=ink,n=4.5)=>label(x,y,s,c,n);
  const move=(x,y,k,body)=>group('translate('+x+' '+y+') scale('+k+')',body);
  const tank=rect(22,16,52,45,water,water)+path('M21 9V62H75V9',ink,1.5)+path('M22 16H74',ice,1.1)+
    grid(3,j=>vec(54-j*7,23+j*15,72,23+j*15));
  const pipe=(v,narrow=false)=>[1,-1].map(k=>path('M5 '+(35+k*20)+'H37L60 '+(35+k*(narrow?10:20))+'H95',ice,1.6)).join('')+
    (narrow?vec(10,35,24,35)+vec(62,35,90,35):rect(24,15,1,40,water)+grid(3,j=>vec(27,23+j*12,27+v*5.7,23+j*12)));
  const gas=w=>rect(30,13,40,45,water)+rect(30,44-w*.23,40,6,steel)+
    rect(48,7,4,37-w*.23,steel)+vec(10,53,29,53)+(w?vec(78,49,78,48-w*.36,ice):'')+
    grid(5,j=>disc(34+7.5*j,53-j%2*2,1.2,ice));
  function heat(i){
    const slab=box(12,19,17,38,3);
    if(i===0)return slab+box(32,19,52,38,3)+vec(15,37,76,37);
    if(i===1)return slab+grid(3,j=>path('M'+(38+14*j)+' 58q-10 -18 0 -33',ice,1.2)+vec(38+14*j,25,44+14*j,14,ice));
    return slab+grid(3,j=>path('M36 '+(24+j*12)+'q4 -7 8 0t8 0t8 0t8 0',warm,1.4)+vec(68,24+j*12,83,24+j*12));
  }
  const engine=rect(16,5,44,8,copper,warm)+el(38,35,12,12,end,ink,1)+rect(16,58,44,7,water)+
    vec(38,14,38,22)+vec(38,48,38,57,ice)+vec(51,35,89,35)+path('M32 34q6 -7 12 0t-12 0',ink,1);
  const screw=shaft(9,40,80,7)+grid(10,j=>path('M'+(11+7.8*j)+' 47l5 -14',dark,1.25))+
    box(36,28,24,24,3)+box(27,22,42,6,3)+vec(29,11,64,11);
  const relay=i=>rect(11,13,30,18,water)+grid(5,j=>el(16+5*j,22,3,7,'none',i?warm:ice,.85))+
    dash('M26 32V47')+path('M7 50H18M42 50H70M91 50H97',ink,1.25)+path(i?'M18 50H42':'M18 50L40 37',warm,1.8)+
    disc(18,50)+disc(42,50)+el(80,50,10,10,i?oil:end,i?warm:ice,1)+tag(80,52,'M',ink,6);
  const wave=v=>path('M6 36H95',ice,.6)+path('M'+Array.from({length:161},(_,j)=>[7+j*.53,36-18*Math.sin(j*Math.PI*v/1200)]).join('L'),warm,1.5);
  // The two ports exchange roles together. The rod occupies the right chamber.
  function cylinder(rev,pressure=4){
    const x=rev?36:53,a=rev?ice:warm,b=rev?warm:ice;
    const port=(u,inlet,c)=>path('M'+u+' 48V64',c,2)+vec(u,inlet?64:50,u,inlet?50:64,c);
    return rect(9,19,63,29,dark,ink)+rect(10,20,x-10,27,rev?water:oil,a)+rect(x+5,20,66-x,27,rev?oil:water,b)+
      rect(x,19,5,29,steel,ink)+rect(x+5,29,40,9,steel,ink)+port(17,!rev,a)+port(65,rev,b)+
      vec(rev?62:33,11,rev?32:33+pressure*7,11);
  }
  const pump=el(24,37,10,10,end,ice,1)+path('M19 33H29L24 28Z',warm,.7,warm);
  const supply=path('M12 53V62H84V53M24 55V47M76 37V54',ice,1.4)+path('M24 27V14H76V29',warm,1.4)+pump+
    rect(38,7,22,14,steel)+vec(27,14,37,14)+vec(76,30,76,46,ice)+vec(24,56,24,48,ice);
  const motor=el(44,35,21,21,end,ice,1.2)+path('M24 35L32 30V40Z',warm,1,warm)+shaft(44,35,34,6)+
    vec(4,35,22,35)+path('M80 20C96 20 96 49 80 49',ice,1.4)+vec(83,49,77,49,ice);
  function valves(i){
    if(i===0)return rect(29,16,42,37,water)+vec(36,48,63,21)+vec(36,21,63,48,ice);
    if(i===1)return path('M6 15H94M48 15V57M34 54V62H62V54',ice,1.6)+rect(37,24,22,22,end)+
      path('M60 34h4l3 -6 4 12 4 -12 4 12 3 -6h4',ink,1)+vec(48,27,48,42)+vec(10,15,25,15);
    return path('M9 35H91M36 19Q52 35 36 51M63 19Q47 35 63 51',ice,1.6)+vec(26,57,74,12);
  }
  const chip=rect(28,13,44,44,dark)+rect(36,21,28,28,end)+grid(7,j=>{
    const d=17+6*j;
    return path('M19 '+d+'h9M72 '+d+'h9M'+(d+15)+' 5v8M'+(d+15)+' 57v8',ice,1.7);
  })+tag(50,38,'CPU',warm,7);
  const io=path('M4 34H9L19 24M20 34H23',ink,1.5)+vec(22,34,35,34,ice)+rect(36,22,25,24,water)+
    tag(48.5,36,'I/O',ink,6)+vec(62,34,76,34)+rect(77,25,16,18,copper,warm)+vec(85,7,85,24);
  const axes=path('M9 8V58H94',ice,.9);
  const signal=v=>axes+path('M10 57L90 9',ice,1)+path('M10 57'+grid(8,j=>'h10'+(j<7?'v-6':'')),warm,1.55)+
    disc(10+v/50,57-Math.min(7,Math.floor(v/500))*6,2.5);
  const pulse=dt=>axes+path('M10 50H43.8V15H56.8V50H88',ice,1.55)+
    grid(Math.floor(30/dt)+1,j=>{const ms=j*dt,x=10+2.6*ms,y=ms>=13&&ms<18?15:50;return dash('M'+x+' 8V56')+disc(x,y,2)});
  const timer=i=>axes+grid(3,j=>path('M'+(10+j*27)+' 34l27 -22v22',ice,1.35)+
    dash('M'+(37+j*27)+' 12V53')+rect(37+j*27+(i&&j===0?12:1),42,6,9,copper,warm));
  function pwm(v){
    const h=v*.4;
    return axes+path(v===0?'M10 49H90':v===100?'M10 13H90':'M10 49'+grid(2,()=>'v-36h'+h+'v36h'+(40-h)),warm,1.65)+
      dash('M10 '+(49-.36*v)+'H90');
  }
  const mill=box(11,44,75,15,6)+rect(40,5,16,16,steel)+rect(43,21,10,22,steel)+
    grid(3,j=>path('M43 '+(27+j*7)+'l10 -6',dark,1.6))+vec(57,31,85,31);
  const chain=move(0,20,.41,chip)+vec(34,35,47,35)+move(41,19,.45,motor)+vec(82,35,95,35);
  const xy=(x,y,c)=>vec(x,y,x+24,y,c)+vec(x,y,x,y-24,c);
  const origins=i=>xy(12,57,ice)+xy(i?50:32,36,warm)+disc(79,13,2.5)+dash('M79 13V57M12 13H79');
  const mode=i=>path('M10 42H90',ice,1)+grid(4,j=>path('M'+(10+j*25)+' 37v10',ink,1))+
    vec(35,28,i?85:60,28)+disc(35,42)+disc(i?85:60,42);
  const route=i=>xy(20,54,ice)+(i?dash('M20 54H65M20 54V9')+path('M65 54A45 45 0 0 0 20 9',warm,1.4):path('M65 54L20 9',warm,1.4))+
    grid(6,j=>{const a=j*Math.PI/10;return disc(20+45*(i?Math.cos(a):1-j/5),54-45*(i?Math.sin(a):j/5),1.7)});
  const feedback=v=>rect(6,43,88,9,steel)+grid(11,j=>path('M'+(10+j*8)+' 43v5',dark,.8))+
    box(10+8*(v-45)-6,29,12,12,2)+dash('M50 15V56')+vec(50,7,50,23)+disc(10+8*(v-45),43,1.6,ice);
  const icons={pressure:tank,flow:pipe(8),throat:pipe(0,true),energy:gas(55),transfer:heat(2),engine,
    screw,relay:relay(0),frequency:wave(40),cylinder:cylinder(false),supply,actuator:motor,valves:valves(2),reverse:cylinder(true),
    chip,io,signal:signal(2400),sampling:pulse(5),timer:timer(1),pwm:pwm(40),
    cnc:mill,chain,origin:origins(0),mode:mode(0),path:route(1),feedback:feedback(47)};
  const initial={...labs.initial,...hydro.initial,energy:14,frequency:18,signal:16,pwm:14,feedback:13};
  function parameter(id,stage=0){
    if(id==='energy'&&stage===2)return; // Locked piston: no adjustable boundary work.
    if(Object.hasOwn(hydro.initial,id))return hydro.parameter(id,stage);
    if(Object.hasOwn(labs.initial,id))return labs.parameter(id);
    const options={
      transfer:[t('传导','Conduction'),t('对流','Convection'),t('辐射','Radiation')],
      relay:[t('断电','Coil off'),t('通电','Coil on')],
      actuator:[t('液压马达','Motor'),t('液压缸','Cylinder')],
      sampling:['10 ms','5 ms','2 ms'],timer:[t('固定延迟','Fixed delay'),t('延迟波动','Variable delay')],
      origin:[t('原点一','Origin 1'),t('原点二','Origin 2')],
      mode:[t('绝对','Absolute'),t('增量','Incremental')],
      path:[t('直线','Line'),t('圆弧','Arc')]
    }[id];
    if(options)return {name:t('比较图示','Compare views'),options};
    const slider={
      energy:[t('对外做功','Work out'),0,10,' J'],
      frequency:[t('供电频率','Supply frequency'),10,5,' Hz'],
      signal:[t('输入电压','Input voltage'),0,400,' mV'],
      pwm:[t('占空比','Duty cycle'),0,10,'%'],
      feedback:[t('测量位置','Measured position'),45,1,' mm']
    }[id];
    if(slider)return {name:slider[0],min:slider[1],step:slider[2],unit:slider[3]};
  }
  function drawing(id,position,stage=0,term,quiz=false){
    const i=position-10,p=parameter(id,stage);
    if(Object.hasOwn(hydro.initial,id)&&term!=='tank'){
      if(term==='back-pressure')return hydro.draw('cylinder',5,2);
      if(term==='relief')return hydro.draw('valves',1,0);
      if(term==='annulus')return hydro.draw('reverse',1,0);
      return hydro.draw(id,term?hydro.initial[id]-10:i,term?0:stage,quiz);
    }
    const v=p&&!p.options?p.min+i*p.step:0;
    // Keep component diagrams for glossary entries reached from other topics.
    if(Object.hasOwn(labs.initial,id)&&!['tank','driver','setpoint'].includes(term))return labs.draw(id,v);
    let body=icons[id],caption='',top='';
    switch(id){
      case 'pressure':caption=t('静水 · 距液面越深，压力越大','Still water · pressure rises with depth');break;
      case 'energy':
        body=gas(v);top=t('封闭气体 · 吸热 100 J','Closed gas · heat in 100 J');
        caption=t('做功 ','Work ')+v+' J · '+t('内能变化 ','Change in energy ')+(100-v)+' J';break;
      case 'transfer':
        body=heat(i);caption=[t('沿固体传导','Conduction through a solid'),t('沿热壁上升的空气','Air rising along a hot wall'),t('向外发射电磁波','Electromagnetic waves emitted')][i];break;
      case 'screw':caption=t('丝杠转动 · 螺母沿轴移动','Screw turns · nut travels along the axis');break;
      case 'relay':body=relay(i);caption=i?t('主触点闭合','Main contacts closed'):t('主触点断开','Main contacts open');break;
      case 'frequency':
        body=wave(v);top=t('四极 · 交流信号示意','Four poles · AC waveform');
        caption=t('同步转速 ','Synchronous speed ')+v*30+' rpm';break;
      case 'supply':
        body+=tag(25,23,t('泵','Pump'))+tag(50,16,t('阀','Valve'),dark)+tag(75,25,t('执行器','Actuator'));
        body+=rect(65,29,22,9,steel);
        caption=t('从油箱取油 · 经执行器回油','Supply and return · simplified flow path');break;
      case 'actuator':body=i?cylinder(false):motor;caption=i?t('推杆直线运动','Linear rod motion'):t('输出轴旋转','Rotating output shaft');break;
      case 'chip':caption=t('运算核心、存储和接口集成在芯片上','Processor, memory and interfaces on a chip');break;
      case 'io':
        body+=tag(15,47,t('输入','Input'))+tag(68,47,t('指令','Command'))+tag(86,55,t('驱动','Drive'));
        caption=t('上方箭头表示功率输入','Upper arrow · power to the drive');break;
      case 'signal':{
        const code=Math.min(7,Math.floor(v/500));
        body=signal(v)+tag(9,65,'0')+tag(90,65,'4 V')+tag(4,16,'7');
        top=t('3 位 · 每 0.5 V 向下分档','3 bits · round down in 0.5 V steps');
        caption=v+' mV → '+t('编码 ','Code ')+code+'  ('+code.toString(2).padStart(3,'0')+')';break;
      }
      case 'sampling':{
        const dt=[10,5,2][i];body=pulse(dt)+grid(4,j=>tag(10+26*j,65,j*10));
        top=t('13 ms 上升 · 18 ms 下降','High at 13 ms · low at 18 ms');
        caption=t('间隔 ','Interval ')+dt+' ms'+(quiz?'':t(' · 高电平采样次数 ',' · high samples ')+[0,1,2][i]);break;
      }
      case 'timer':body=timer(i);caption=t('上方计数 · 下方执行中断服务','Timer count above · interrupt service below');break;
      case 'pwm':
        body=pwm(v)+tag(5,14,'5')+tag(5,50,'0')+tag(50,65,'10 ms');
        caption=t('周期 10 ms · 平均电压 ','Period 10 ms · mean voltage ')+(v*.05).toFixed(1)+' V';break;
      case 'cnc':caption=t('立铣床侧视 · 刀具相对工件向右','Vertical mill · relative tool motion to right');break;
      case 'chain':body+=tag(21,57,t('控制器','Control'))+tag(61,57,t('驱动与电机','Drive and motor'));caption=t('指令传递到进给轴','Commands reach the feed axis');break;
      case 'origin':
        body=origins(i)+tag(10,64,'M',ice)+tag(i?50:32,43,'W',warm)+tag(82,9,'P');
        caption=t('机床原点固定 · 工件原点可移动','Machine origin fixed · work origin shifts');break;
      case 'mode':
        body=mode(i)+grid(4,j=>tag(10+j*25,54,j*10));
        caption=(i?'G91':'G90')+' → '+(i?30:20)+' mm';break;
      case 'path':
        body=route(i)+tag(19,62,'O')+tag(66,62,'A')+tag(13,10,'B');
        caption=i?t('从 A 逆时针到 B · 圆心 O','A to B counterclockwise · centre O'):t('从 A 到 B · 等进度参考点','A to B · equal progress intervals');break;
      case 'feedback':{
        const error=50-v;
        body=feedback(v)+grid(3,j=>tag(10+j*40,59,45+j*5));
        top=t('指令 50 mm · 测量 ','Target 50 mm · reading ')+v+' mm';
        caption=quiz?t('直线编码器测工作台位置','Linear encoder on the table'):t('跟随误差 ','Following error ')+(error>0?'+':'')+error+' mm';break;
      }
    }
    if(['origin','mode','path'].includes(id)){
      top=t('立铣 · 从 +Z 看，X 向右、Y 向上','Mill · view from +Z, X right, Y up');
      if(id==='mode')body+=tag(49,15,t('起点 10 mm · 输入 20 mm','Start 10 mm · input 20 mm'));
    }
    return (top?label(255,21,top,ink,18):'')+move(55,24,4,body)+label(255,317,caption,ice,19);
  }
  return {positions,icons,parameter,initial,drawing,mountMotion};
}

