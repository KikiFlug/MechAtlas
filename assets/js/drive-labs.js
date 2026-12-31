import {hydraulicState} from './hydraulic-labs.js';

// One operating point at a time. Work and heat are per cycle, power is per second.
export const cycle=work=>({rejected:100-work,efficiency:work/100});
export function extension(flow){
  return hydraulicState({flow});
}
export function samples(start){
  return [0,10,20].map(t=>({time:t+start,high:t+start>=13&&t+start<18}));
}
export function axisCommand(position){
  const error=50-position,request=20*error;
  return {error,request,speed:Math.max(-60,Math.min(60,request))};
}

export function driveLabs({el,path,arrow,ice,warm,steel,end,dark,copper,label,t}){
  const line=(d,c=ice,w=1.5)=>path(d,c,w);
  const dash=(d,c=ice)=>path(d,c,1.5,'none','stroke-dasharray="5 5"');
  const rect=(x,y,w,h,f,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.4,f);
  const dot=(x,y,r,c)=>el(x,y,r,r,c,dark,1.2);
  const text=(x,y,s,c=ice)=>label(x,y,s,c,19);
  const aura=el(255,157,250,149,'url(#ma-aura)');
  const signed=n=>(n>0?'+':'')+n;
  function engine(work){
    const {rejected,efficiency}=cycle(work);
    // Each joule occupies one vertical unit at the inlet and outlets.
    const split=104+work;
    return text(255,28,t('每个循环的能量','Energy per cycle'))+
      path('M36 104H164C249 104 235 62 321 62H453v'+work+'H321C235 '+(62+work)+' 249 '+split+' 164 '+split+'H36Z',warm,1,copper)+
      path('M36 '+split+'H164C249 '+split+' 235 '+(248-rejected)+' 321 '+(248-rejected)+'H453V248H321C235 248 249 204 164 204H36Z',ice,1,end)+
      line('M36 104V204',ice,2)+text(100,85,t('吸热 ','Heat in ')+'100 J')+
      text(381,48,t('净功 ','Work ')+work+' J',warm)+text(382,274,t('排热 ','Heat out ')+rejected+' J')+
      text(255,312,t('热效率 ','Efficiency ')+Math.round(100*efficiency)+'%',warm);
  }
  function io(start){
    const reads=samples(start),hit=reads.some(v=>v.high),x=n=>45+14*n;
    return text(255,27,t('高电平从 13 ms 到 18 ms 前','High from 13 ms until just before 18 ms'))+
      rect(x(13),62,70,125,'#245e80',dark)+
      line('M30 187H227V62H297V187H480',ice,3)+
      reads.map(({time,high})=>dash('M'+x(time)+' 49V210',warm)+dot(x(time),high?62:187,6,warm)+
        text(x(time),232,time+' ms',warm)).join('')+
      text(255,270,t('每隔 10 ms 读取一次','Read every 10 ms'))+
      text(255,310,hit?t('读到高电平 · 输出指令','High detected · command on'):t('漏掉脉冲 · 无指令','Pulse missed · no command'),warm);
  }
  function chain(position){
    const {error,request,speed}=axisCommand(position),x=255+(position-50)*38;
    const saturated=request!==speed;
    return text(255,28,t('目标 50 mm · 测量 ','Target 50 mm · reading ')+position+' mm')+
      rect(35,112,440,25,steel)+Array.from({length:11},(_,j)=>line('M'+(65+38*j)+' 113v11',dark,2)).join('')+
      rect(x-25,87,50,24,end)+dot(x,112,4,warm)+dash('M255 44V145',warm)+
      (speed?arrow(x,69,x+speed*1.6,69,warm,3,9):dot(x,69,6,warm))+
      [45,50,55].map(n=>text(255+(n-50)*38,163,n+'',n===50?warm:ice)).join('')+
      text(255,203,t('位置误差 ','Error ')+signed(error)+' mm · '+t('请求 ','Request ')+signed(request)+' mm/s')+
      line('M72 245H438',ice,2)+line('M255 233V257')+
      [-60,60].map(n=>dash('M'+(255+n*1.5)+' 223V264')).join('')+
      line('M255 245h'+speed*1.5,warm,7)+dot(255+speed*1.5,245,6,warm)+
      (saturated?el(255+request*1.5,245,6,6,dark,ice,2):'')+
      text(165,279,'−60')+text(345,279,'+60')+text(255,279,'0')+
      text(255,312,(saturated?t('限幅后 ','Limited to '):t('速度指令 ','Command '))+signed(speed)+' mm/s',warm);
  }
  function parameter(id){
    switch(id){
      case 'engine':return {name:t('每循环净功','Work per cycle'),min:10,step:5,unit:' J'};
      case 'io':return {name:t('首次读取时刻','First reading'),min:0,step:1,unit:' ms'};
      case 'chain':return {name:t('测量位置','Measured position'),min:45,step:1,unit:' mm'};
    }
  }
  const drawings={engine,io,chain};
  return {initial:{engine:16,io:15,chain:13},parameter,draw:(id,v)=>aura+drawings[id](v)};
}
