// One normalized animation timeline. The encoder and sampler show physical time.
import {timedFigures} from './timed-figure.js?v=control-1';
import {measure} from './conveyor-labs.js?v=signals-1';
import {samples} from './signal-labs.js?v=stability-1';

const travel=224,partWidth=66;
export function beamState(f,gap){
  const space=6*gap;
  const a=(travel/2-partWidth-space/2)/travel,b=.5-space/(2*travel);
  const windows=gap?[[a,b],[1-b,1-a]]:[[a,1-a]];
  return {windows,left:255+travel*(a-f),space,
    high:windows.some(([start,end])=>f>=start&&f<end),
    count:windows.filter(([start])=>f>=start).length};
}

export function encoderState(f,count,slip){
  const {rpm,speed}=measure(count);
  const pitch=f*count,phase=pitch%1;
  // Each slot covers half a pitch and is centred on the optical axis at phase 0.5.
  return {rpm,speed,belt:slip?speed*.9:speed,angle:30*pitch,
    high:phase>=.25&&phase<.75,pulses:Math.floor(pitch+.75)};
}

export function displacement(f,k){
  const x=f*10;
  return {x,mv:Math.min(60,k*x),limit:60/k,rounded:Math.round(x)};
}
export function calibrationState(f,cm){
  const reference=.2+.8*f,bias=cm/100,reading=reference+bias;
  return {reference,bias,reading,corrected:reading-bias};
}

// Illustrative normalized vibration records, not machine alarm limits.
const records=[
  [.38,.44,.39,.55,.51,.67,.73,.85,1.08,1.14,1.28],
  [.39,.42,.45,.62,1.24,.66,.5,.44,.46,.4,.41],
  [.41,.5,1.22,.54,.49,.75,1.09,1.13,1.25,1.24,1.34]
];
const temperature=[30,30,31,30,30,31,33,35,38,40,41];
export function trend(f,stage){
  const values=records[stage],i=Math.floor(f*10);
  let duration=0;
  for(let j=i;j>=0&&values[j]>1;j--)duration++;
  return {values,temperature,index:i,value:values[i],duration};
}

export function sensingLabs({t,el,label,path,group,arrow,steel,end,copper,dark,ice,warm},parameter){
  const white='#e6f5ff',muted='#9dbed3',dash='stroke-dasharray="5 5"';
  const text=(x,y,s,c=white,n=18,a='middle')=>label(x,y,s,c,n,a);
  const dot=(x,y,c=warm,r=5)=>el(x,y,r,r,c,dark,1.5);
  const title=s=>text(255,26,s,white,21);
  const stat=(x,y,name,value,c=ice)=>text(x,y,name,c,17)+text(x,y+27,value,white,21);
  const speed=v=>v.toFixed(2)+' m/s';
  const guide=(d,c=muted)=>path(d,c,1.5,'none',dash);
  const line=points=>'M'+points.map(([x,y])=>x.toFixed(2)+' '+y.toFixed(2)).join('L');
  const ticks=(nums,X,y)=>nums.map(n=>text(X(n),y,String(n),muted,16)).join('');
  const cursor=(x,y1,y2)=>path('M'+x+' '+y1+'V'+y2,white,1.7)+dot(x,y1,white,4);

  function pulses(f,windows,y,h,high){
    const X=u=>45+420*u;
    const d='M45 '+y+windows.map(([a,b])=>'H'+X(a)+'v-'+h+'H'+X(b)+'v'+h).join('')+'H465';
    return path(d,ice,2.5)+cursor(X(f),y-h-9,y+9)+dot(X(f),high?y-h:y,warm,6);
  }

  function detection(f,stage,gap){
    const {left,space,windows,count,high}=beamState(f,gap);
    const part=(x,fill)=>path('M'+x+' 75h66v56h-66Z',white,1.3,fill)+
      path('M'+(x+8)+' 87h50M'+(x+8)+' 119h50',dark,1.4);
    const color=high?warm:ice;
    return title(t('光电计数','Optical counter'))+arrow(160,55,82,55,ice,3,9)+
      path('M30 135H480',muted,6)+path('M30 135H480',ice,5,'none',
        'stroke-dasharray="10 12" stroke-dashoffset="'+(travel*f)+'"')+
      path('M255 55V'+(high?75:150),color,4)+el(255,53,13,7,steel,color,2)+
      el(255,151,13,7,high?dark:ice,white,1.5)+part(left,steel)+part(left+partWidth+space,copper)+
      text(255,184,high?t('挡光 · 高电平','Blocked · High'):t('透光 · 低电平','Clear · Low'),color,19)+
      pulses(f,windows,247,39,high)+
      windows.map(([a])=>dot(45+420*a,208,f>=a?warm:ice,4)).join('')+
      text(125,301,t('当前计数','Count now')+' · '+count,warm,20)+
      text(365,301,t('上升沿计数','Rising edges')+' · '+windows.length,ice,20);
  }

  function encoder(f,stage,count){
    const slip=stage===2,{rpm,speed:v,belt,angle,high,pulses:seen}=encoderState(f,count,slip);
    const rpmLabel=rpm+t(' 转/分',' rpm');
    if(slip){
      const row=(y,name,s,c)=>text(33,y,name,c,18,'start')+text(477,y,speed(s),white,20,'end')+
        path('M33 '+(y+20)+'H477','#335570',10)+path('M33 '+(y+20)+'h'+s*235,c,8);
      // Markers start together and travel in proportion to the two distances.
      return title(rpmLabel+' · '+t('皮带慢 10%','Belt 10% slower'))+
        row(75,t('滚筒表面','Roller surface'),v,ice)+row(143,t('实际带速','Belt speed'),belt,warm)+
        text(255,212,t('从同一起点出发','Travel from a common start'),muted,17)+
        path('M33 237H477M33 266H477','#527792',2)+
        [v,belt].map((s,j)=>path('M33 '+(237+29*j)+'h'+235*s*f,j?warm:ice,4)+
          dot(33+235*s*f,237+29*j,j?warm:ice,7)).join('')+
        text(255,312,t('路程差','Distance gap')+' · '+((v-belt)*250*f).toFixed(1)+' mm',white,20);
    }
    const slots=Array.from({length:12},(_,i)=>group('rotate('+(30*i+15)+')',
      path('M-8.62 -65.44A66 66 0 0 1 8.62 -65.44L6 -45.61A46 46 0 0 0 -6 -45.61Z',ice,1,dark))).join('');
    const windows=Array.from({length:count},(_,i)=>[(i+.25)/count,(i+.75)/count]);
    return group('translate(122 117)',el(0,0,80,80,steel,ice,1.5)+
      group('rotate('+angle+')',slots+path('M0 -24V-41',dark,5)+dot(0,-39,white,5))+
      el(0,0,23,23,end,white)+dot(0,0,dark,10)+dot(0,-56,high?warm:dark,6))+
      arrow(122,10,122,41,high?warm:ice,3,9)+
      text(349,40,t('每转 12 个脉冲','12 pulses per turn'),ice,19)+
      text(349,79,rpmLabel,white,25)+text(349,116,speed(v),white,21)+
      text(349,163,t('已计脉冲','Pulses')+'  '+seen+' / '+count,warm,21)+
      pulses(f,windows,266,42,high)+text(255,310,(250*f).toFixed(1)+' / 250 ms',ice,19);
  }

  function sensitivity(f,stage,k){
    const {x,mv,limit,rounded}=displacement(f,k),X=u=>57+40*u,Y=u=>226-2.65*u;
    const knee=Math.min(10,limit);
    let comparison='';
    if(stage===0)comparison=guide('M57 226L457 '+Y(50));
    if(stage===1){
      let stairs='M57 226';
      for(let i=1;i<=10;i++)stairs+='H'+X(i-.5)+'V'+Y(Math.min(60,k*i));
      comparison=path(stairs+'H457',muted,2,'none',dash);
    }
    return title(t('位移传感器 · 输出上限 60 mV','Displacement sensor · 60 mV limit'))+
      path('M57 49V226H467',muted,1.7)+guide('M57 67H457')+
      text(45,73,'60',muted,16,'end')+text(36,48,'mV',muted,16)+
      ticks([0,2,4,6,8,10],X,249)+text(488,231,'mm',muted,16)+comparison+
      path('M57 226L'+X(knee)+' '+Y(knee*k),ice,3.3)+
      (limit<10?path('M'+X(limit)+' 67H457',warm,3.5)+guide('M'+X(limit)+' 67V226',warm):'')+
      guide('M57 '+Y(mv)+'H'+X(x)+'V226')+dot(X(x),Y(mv),warm,6)+
      (stage===1?dot(X(x),Y(Math.min(60,k*rounded)),white,4):'')+
      stat(128,281,t('当前位移','Position')+' · '+x.toFixed(1)+' mm',Number(mv.toFixed(1))+' mV',warm)+
      stat(384,281,t('参考位移','Reference')+' · 5 mm',5*k+' mV');
  }

  function calibration(f,stage,cm){
    const {reference,reading,bias,corrected}=calibrationState(f,cm);
    const X=x=>65+360*x,Y=y=>231-155*y;
    const refs=[.2,.4,.6,.8,1];
    const marks=refs.map(x=>{
      const y=x+bias;
      return guide('M'+X(x)+' 231V'+Y(y))+
        (stage===1?[-.045,.045].map(b=>dot(X(x),Y(y+b),muted,3)).join(''):'')+
        dot(X(x),Y(y),warm,4);
    }).join('');
    return title([t('固定偏差','Fixed bias'),t('重复测量与均值','Repeated readings and means'),t('参考值','Reference')+' 1.00 m/s → '+speed(1+bias)][stage])+
      path('M65 49V231H464',muted,1.7)+text(79,65,t('读数','Reading')+' (m/s)',muted,16,'start')+
      text(470,251,'m/s',muted,16)+
      ticks(refs,X,252)+[.2,.6,1].map(v=>text(51,Y(v)+5,v.toFixed(1),muted,16,'end')).join('')+
      guide('M65 231L461 '+Y(1.1),ice)+path('M137 '+Y(.2+bias)+'L425 '+Y(1+bias),warm,2)+marks+
      cursor(X(reference),Y(reading),231)+dot(X(reference),Y(reading),warm,6)+
      (stage===2?dot(X(reference),Y(corrected),ice,5):'')+
      stat(85,282,t('参考值','Reference'),speed(reference))+
      stat(255,282,stage===1?t('均值','Mean'):t('读数','Reading'),speed(reading),warm)+
      (stage===2?stat(425,282,t('修正后','Corrected'),speed(corrected)):stat(425,282,t('参考 1 m/s','At 1 m/s'),speed(1+bias)));
  }

  function sampling(f,stage,rate){
    const X=s=>46+416*s,Y=v=>138-v*78;
    const wave=hz=>line(Array.from({length:181},(_,i)=>[X(i/180),Y(Math.sin(2*Math.PI*hz*i/180))]));
    const dots=samples(rate),acquired=dots.filter(s=>s.time<=f).length;
    const tag=rate===3?t('虚线也穿过所有采样点 · 1 Hz','Dashed wave fits every sample · 1 Hz'):
      rate<=4?t('此相位下采样值全为零','All samples are zero at this phase'):
      t('采样率高于信号频率的两倍','Above twice the signal frequency');
    return title(t('连续信号 · 2 Hz','Continuous signal · 2 Hz'))+
      path('M46 138H462',muted,1.5)+guide('M46 60H462M46 216H462')+
      ticks([0,.25,.5,.75,1],X,244)+text(487,244,'s',muted,17)+
      path(wave(2),ice,3.4)+(rate<=4?path(wave(rate===3?-1:0),warm,2.6,'none',dash):'')+
      cursor(X(f),49,225)+dot(X(f),Y(Math.sin(4*Math.PI*f)),white,5)+
      dots.map(({time,value},i)=>i<acquired?
        path('M'+X(time)+' 138V'+Y(value),warm,1.8)+dot(X(time),Y(value),warm,6):
        el(X(time),Y(value),5,5,dark,warm,2)).join('')+
      text(255,279,t('已采样','Collected')+'  '+acquired+' / '+dots.length+'   ·   '+f.toFixed(2)+' s',warm,19)+
      text(255,314,tag,ice,18);
  }

  function monitoring(f,stage){
    const {values,temperature,index,value,duration}=trend(f,stage);
    const X=i=>46+41.6*i,Y=v=>216-112*v;
    const points=values.map((v,i)=>[X(i),Y(v)]);
    const temp=temperature.map((v,i)=>[X(i),216-5*(v-30)]);
    const flag=value>1;
    return title([t('振动趋势','Vibration trend'),t('短时越限','Brief excursion'),t('振动与温度','Vibration and temperature')][stage])+
      path('M46 49V222H464',muted,1.6)+guide('M46 104H462',warm)+
      text(54,56,t('示例阈值 1.00','Example limit 1.00'),warm,16,'start')+
      ticks([0,2,4,6,8,10],X,244)+
      guide(line(points),ice)+path(line(points.slice(0,index+1)),ice,3)+
      (stage===2?guide(line(temp),'#d3e5f2')+path(line(temp.slice(0,index+1)),white,2.5)+dot(...temp[index],white):'')+
      cursor(X(10*f),49,222)+
      points.map(([x,y],i)=>el(x,y,i===index?7:4,i===index?7:4,i>index?dark:values[i]>1?warm:ice,values[i]>1?warm:ice,1.7)).join('')+
      stat(82,277,t('振动指标','Vibration'),value.toFixed(2),ice)+
      stat(253,277,t('连续越限','Above limit'),duration+t(' 次',' in a row'),flag?warm:muted)+
      (stage===2?stat(425,277,t('温度','Temperature'),temperature[index]+' °C',white):
        stat(425,277,t('当前状态','Status'),flag?t('检查','Inspect'):t('阈值内','In range'),flag?warm:muted));
  }

  const topics={
    detection:{draw:detection,parameter,caption:s=>s===0?t('光束被挡时，输出变高','Blocking the beam raises the signal'):
      t('每次从低到高计一次 · 理想光束','Count each rising edge · Ideal beam')},
    principles:{draw:encoder,parameter,caption:s=>s===2?t('打滑率为示例设定值 · 计时 0.25 秒','Assumed slip · Travel over 0.25 s'):
      t('橙点表示透光 · 假设皮带无打滑','Orange means light passes · No belt slip')},
    sensitivity:{draw:sensitivity,parameter,caption:s=>[t('虚线为 5 mV/mm 的参照线','Dashed reference at 5 mV/mm'),
      t('虚线示例 · 位移按 1 mm 取整','Dashed example · Rounded to 1 mm'),
      t('橙色水平段表示输出饱和','An orange plateau indicates saturation')][s]},
    calibration:{draw:calibration,parameter,caption:s=>[t('虚线为理想读数 · 橙点为实测值','Ideal line dashed · Readings in orange'),
      t('每个参考点测三次 · 橙点为均值','Three readings per point · Orange mean'),
      t('蓝点为修正值 · 读数减去偏差','Blue dot = reading minus bias')][s]},
    sampling:{draw:sampling,parameter,caption:()=>t('含两个端点 · 实心橙点为已采样值','Both ends included · Filled dots collected')},
    monitoring:{draw:monitoring,title:()=>t('记录进度','Progress'),caption:s=>s===2?
      t('蓝线为振动 · 白线为温度 · 独立刻度','Blue vibration · White temperature · Separate scales'):
      t('横轴为记录序号 · 越限仅提示检查','Record index · An alert calls for inspection')}
  };
  return timedFigures(topics,t,el(255,160,242,157,'url(#ma-aura)'));
}
