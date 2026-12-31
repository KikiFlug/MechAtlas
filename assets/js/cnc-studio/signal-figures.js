import {materialTools} from '../material-tools.js';
import {mechanismLabs} from '../mechanism-labs.js';
import {electricalLabs} from '../electrical-labs.js';
import {sensingLabs} from '../sensing-labs.js';
import {microcomputerLabs} from '../microcomputer-labs.js';

// Keep the saved variant index separate from the physical input. The two
// sampling lessons use different signals, units and time scales.
const values=(numbers,suffix)=>numbers.map(n=>[n+suffix,n+suffix,0,n]);
const presets={
  electrical:{
    circuit:[['电流','Current',0],['压降','Voltage',1],['断开','Open',2]],
    ohm:values([6,12,24],' Ω'),
    branches:[['并联','Parallel',0],['串联','Series',1],['断路','Break',2]],
    kirchhoff:[['节点','Node',0],['回路','Loop',1],['反向假设','Reverse',2]],
    storage:[['充放电','Charge cycle',0],['持续供电','DC supply',2]],
    ac:values([1,2,4],' Hz'),energy:values([6,12,24],' V'),
    induction:[['靠近','Approach',0],['加速靠近','Faster',1],['远离','Recede',2]],
    transformer:values([50,100,200],''),
    phases:[['正相序','ABC',0],['逆相序','ACB',1]],motor:values([0,4,8],'%'),
    relay:[['吸合','Pick up',0],['释放','Release',2]]
  },
  sensing:{
    detection:values([0,4,10],' mm'),
    principles:[['一圈','One turn',0,12],['两圈','Two turns',1,24],['打滑','Slip',2,24]],
    sensitivity:[['5 mV/mm','5 mV/mm',0,5],['1 mm 分档','1 mm steps',1,5],['10 mV/mm','10 mV/mm',2,10]],
    calibration:[['+0.10','+0.10',0,10],['重复测量','Repeat',1,10],['−0.10','−0.10',2,-10]],
    sampling:values([3,4,10],' Hz'),
    monitoring:[['趋势','Trend',0],['单次峰值','Spike',1],['持续超限','Sustained',2]]
  },
  micro:{
    chip:[['执行','CPU',0],['存储','Memory',1],['接口','I/O',2]],
    io:values([0,5,8],' ms'),signal:values([2000,2400,2500],' mV'),
    sampling:[10,5,2].map((n,i)=>[n+' ms',n+' ms',0,i]),
    timer:[['固定延迟','Fixed delay',1,0],['抖动','Jitter',2,1]],
    pwm:[20,50,80].map(n=>[n+'%',n+'%',1,n])
  }
};
const defaults={
  electrical:{circuit:[0,1,2,2],ohm:[0,1,2,2],branches:[0,1,2,2],kirchhoff:[0,1,2,0],storage:[0,0,1,0],
    ac:[1,1,2,0],energy:[1,1,1,1],induction:[0,1,2,0],transformer:[0,1,2,0],phases:[0,0,1,0],motor:[1,1,0,2],relay:[0,0,1,1]},
  sensing:{detection:[1,2,0,1],principles:[1,1,2,0],sensitivity:[0,1,2,0],calibration:[0,1,2,2],sampling:[0,0,1,2],monitoring:[0,1,2,1]},
  micro:{chip:[0,1,2,2],io:[0,1,1,2],signal:[0,1,1,2],sampling:[0,1,0,2],timer:[0,0,1,1],pwm:[1,1,1,2]}
};
export function diagrams(course){
  const choices=presets[course];
  const initial=(id,q)=>{
    const value=defaults[course][id][q];
    const frame=({induction:25,storage:38,relay:72,circuit:72,branches:72,phases:36,ac:65,
      sensitivity:80,monitoring:93,io:79,timer:94,principles:100,detection:100,sampling:100})[id]??65;
    return {frame,value};
  };
  function options(id,value,t,btn,view,q){
    if(view==='speak'&&!(q<3&&['ohm','motor','transformer','detection','calibration','sampling','io','sensitivity','signal','pwm','principles','induction'].includes(id)))return '';
    return choices[id].map(([zh,en],i)=>btn('variant-'+i,t(zh,en),'','aria-pressed="'+(value===i)+'"')).join('');
  }
  function draw(id,frame,value,t,view,q){
    const tools={...materialTools(t),t},f=frame/100;
    if(view==='case'&&id==='reduction'){
      return mechanismLabs(tools).pair(14,28,-960,480,t('滚筒周长 125 mm','Roller circumference 125 mm'));
    }
    const [,,stage,n]=choices[id][value];
    if(course==='electrical'){
      const existing=electricalLabs(tools).topics[id];
      return existing?existing.draw(f,stage,n):circuitFigure(id,f,stage,n,tools);
    }
    if(course==='sensing')return sensingLabs(tools).topics[id].draw(f,stage,n);
    const phase=view==='speak'&&q<3&&['timer','signal','sampling','pwm','io'].includes(id)?q:stage;
    return microcomputerLabs(tools).topics[id].draw(f,phase,n);
  }
  function progress(id,frame){
    if(course==='electrical'){
      const seconds={ac:1,circuit:3,branches:2,energy:10,storage:1,induction:1}[id];
      if(seconds)return (frame*seconds/100).toFixed(2)+' s';
      if(id==='ohm')return (frame*.12).toFixed(2)+' V';
    }
    if(course==='sensing'&&id==='principles')return (frame*2.5)+' ms';
    if(course==='sensing'&&id==='sampling')return (frame/100).toFixed(2)+' s';
    const duration={timer:36,pwm:20,io:30,sampling:30}[id];
    if(course==='micro'&&duration)return (frame*duration/100).toFixed(1)+' ms';
    return frame+'%';
  }
  return {initial,draw,options,progress,reading:(id,n,d,int)=>int(n,0,choices[id].length-1,d)};
}

function circuitFigure(id,f,stage,n,{el,path,arrow,shaft,box,group,steel,end,copper,dark,ice,warm,label,t}){
  const text=(x,y,s,c=ice,size=20)=>label(x,y,s,c,size);
  const head=s=>text(255,29,s),foot=s=>text(255,309,s,warm);
  const dot=(x,y,c=warm)=>el(x,y,6,6,c,dark,1);
  const line=(d,c=ice)=>path(d,c,3);
  const guide=d=>path(d,ice,1.3,'none','stroke-dasharray="5 5"');
  const series=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
  const angle=2*Math.PI*f;
  switch(id){
    case 'ohm':{
      const x=68+378*f,y=239-84*12*f/n;
      return head(t('线性电阻 · 电流与电压','Linear resistor · current vs voltage'))+
        line('M68 52V239H463')+text(33,42,'A')+text(477,247,'V')+
        [6,12,24].map(r=>path('M68 239L446 '+(239-84*12/r),r===n?warm:ice,r===n?4:1.4)).join('')+
        guide('M68 '+y+'H'+x+'V239')+dot(x,y)+text(44,78,'2')+text(44,162,'1')+
        [0,3,6,9,12].map(v=>text(68+31.5*v,264,v)).join('')+
        foot((12*f).toFixed(2)+' V ÷ '+n+' Ω = '+(12*f/n).toFixed(3)+' A');
    }
    case 'kirchhoff':{
      const x=56+368*f,reverse=stage===2;
      if(stage===1)return head(t('沿顺时针方向绕行','Clockwise loop'))+
        line('M85 142V78H425V237H85V160M60 142H110M72 160H98')+
        box(191,64,125,28)+box(411,117,28,82)+text(256,112,'4 Ω')+text(366,164,'8 Ω')+
        text(142,159,'12 V')+text(254,162,'1 A',warm)+arrow(306,195,213,195,warm,3)+
        dot(255+130*Math.cos(angle),158+45*Math.sin(angle))+
        foot('+12 V − 4 V − 8 V = 0 V');
      return head(reverse?t('假设右上支路流入','Assume inward current at top right'):t('流入与流出','Current in and out'))+
        line('M56 157H240L424 75M240 157L424 239')+dot(240,157,ice)+
        arrow(98,157,176,157,warm,4)+arrow(303,185,384,221,warm,4)+
        (reverse?arrow(384,93,303,129,warm,4):arrow(303,129,384,93,warm,4))+
        text(129,133,'3 A')+text(312,93,reverse?'−2 A':'2 A')+text(316,247,'1 A')+
        dot(x,157-Math.max(0,x-240)*82/184)+foot(reverse?'3 A + (−2 A) = 1 A':'3 A = 2 A + 1 A');
    }
    case 'ac':case 'phases':{
      const ac=id==='ac',cycles=ac?n:1,dir=stage?-1:1;
      const colors=[warm,ice,'#eef7ff'],a=ac?60:35,w=ac?390:300;
      const Y=(s,i)=>ac&&i===1?101:154-76*Math.sin(2*Math.PI*s*cycles-dir*i*2*Math.PI/3);
      const wave=i=>path('M'+Array.from({length:201},(_,j)=>[a+j*w/200,Y(j/200,i)].join(',')).join('L'),colors[i],3)+dot(a+f*w,Y(f,i),colors[i]);
      return head(ac?t('电流 · 直流与交流','Current · DC and AC'):t('对称三相 · 相差 120°','Balanced phases · 120° apart'))+
        line('M'+a+' 57V244M'+a+' 154h'+w)+guide('M'+(a+f*w)+' 52V240')+
        series(ac?2:3,wave)+(ac?text(31,66,'I')+text(474,161,'t')+text(410,92,'DC')+
        text(256,263,t('时间','Time')+'   '+f.toFixed(2)+' s')+foot(n+' Hz     T = '+(1/n)+' s'):
        el(426,154,58,58,end,ice,2)+group('translate(426 154) rotate('+dir*f*360+')',arrow(0,0,0,-47,warm,4,11))+
        series(3,i=>text(114+i*70,266,'ABC'[i],colors[i]))+foot(stage?t('A → C → B · 反向','A → C → B · Reverse'):t('A → B → C · 正向','A → B → C · Forward')));
    }
    case 'energy':{
      const p=n*2,x=68+365*f,y=239-3.5*p;
      return head(t('直流负载 · 电流 2 A','DC load · current 2 A'))+line('M68 50V239H455')+
        path('M68 239V'+y+'H'+x+'V239Z',warm,2,'#ffb27432')+line('M68 '+y+'H433',warm)+dot(x,y)+
        text(30,40,'W')+text(37,y+7,p)+text(470,245,'s')+series(6,i=>text(68+i*73,264,i*2))+
        foot(p+' W × '+(10*f).toFixed(1)+' s = '+(p*10*f).toFixed(1)+' J');
    }
    case 'transformer':{
      const turns=n/10;
      const coil=(x,count)=>series(count,i=>shaft(x,155+(i-(count-1)/2)*9,60,4.5,copper));
      return head(t('理想变压器 · 交流有效值','Ideal transformer · RMS voltages'))+
        box(145,57,220,203)+path('M186 94H324V223H186Z',ice,2,dark)+coil(134,10)+coil(314,turns)+
        text(73,133,t('100 匝','100 turns'))+text(73,180,'12 V')+text(441,133,n+t(' 匝',' turns'))+text(441,180,n*.12+' V',warm)+
        text(255,143,t('磁通','Flux'))+arrow(255,171,255+52*Math.sin(angle),171,warm,4,10*Math.abs(Math.sin(angle)))+
        foot(t('匝数比','Turns ratio')+'   100 : '+n+'     ·     12 V → '+n*.12+' V');
    }
    case 'relay':{
      const on=stage===2?f<.5:f>=.5;
      const cell=x=>line('M'+(x-8)+' 183v38m16 -30v22');
      const lamp=el(413,95,26,26,on?warm:dark,ice,2)+path('M395 77l36 36m0 -36l-36 36',on?dark:ice,2);
      return head(t('非保持型继电器','Non-latching relay'))+
        line('M96 95H48V202H112M128 202H186V95H142M320 95H281V202H356M372 202H460V95H439M387 95H364')+
        cell(120)+cell(364)+lamp+path('M96 95L'+(on?'142 95':'135 65'),warm,5)+dot(96,95)+dot(142,95)+
        series(8,i=>shaft(160,116+8*i,52,4,copper))+
        guide('M215 146H339V'+(on?95:82))+path('M320 95L'+(on?'364 95':'358 65'),warm,5)+dot(320,95)+dot(364,95)+
        text(129,248,t('线圈','Coil'))+text(383,248,t('负载','Load'))+
        guide('M59 273H451')+dot(59+392*f,273)+
        foot(on?t('励磁 · 触点闭合','Energised · contacts closed'):t('失电 · 触点断开','Coil off · contacts open'));
    }
  }
}
