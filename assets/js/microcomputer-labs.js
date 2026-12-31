import {timedFigures} from './timed-figure.js?v=drawing-1';
import {samples} from './drive-labs.js';

// Time in ms. Both views use the exercise's [13,18) pulse.
// The ADC has eight half-volt bins, including full scale in the last bin.
export const codeOf=mv=>Math.min(7,Math.floor(mv/500));
export const bits=n=>n.toString(2).padStart(3,'0');
export function readings(dt){
  return Array.from({length:30/dt+1},(_,i)=>{
    const time=i*dt,high=time>=13&&time<18;
    return {time,high,code:codeOf(high?3000:0)};
  });
}
export function schedule(variable){
  return [10,20,30].map((request,i)=>({
    request,service:request+(variable&&i===1?3:1)
  }));
}
export function pulseWidth(duty,time){
  const width=duty/10;
  return {width,average:5*duty/100,high:time%10<width};
}

export function microcomputerLabs({t,label,el,path,arrow,ice,warm,steel,end,dark},parameter){
  const blue='#8ddeff',muted='#82a6bf',water='#194968',ink='#e3f4ff';
  const title=s=>label(255,28,s,ink,20);
  const text=(x,y,s,c=ice)=>label(x,y,s,c,18);
  const note=s=>label(255,309,s,warm,19);
  const many=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
  const rect=(x,y,w,h,f,c=muted)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.4,f);
  const dot=(x,y,c=warm,r=6)=>el(x,y,r,r,c,dark,1.5);
  const dash=(d,c=muted)=>path(d,c,1.4,'none','stroke-dasharray="5 5"');
  const cursor=(x,top,bottom)=>path('M'+x+' '+top+'V'+bottom,ink,1.6)+
    path('M'+(x-6)+' '+(top-5)+'h12l-6 8Z',ink,1,ink);
  const x=ms=>45+14*ms;
  const axis=(y,count)=>many(count+1,j=>text(x(j*10),y,j*10+' ms',muted));

  function chip(f,stage){
    // One example instruction sequence. The active path carries information,
    // not the energy that powers the load.
    const moves=[
      [255,102,255,134,t('读取程序指令','Fetch an instruction')],
      [88,164,183,164,t('从输入口读取信号','Read the input')],
      [255,194,255,225,t('保存读数','Store the reading')],
      [255,225,255,194,t('取回读数并计算','Read back and calculate')],
      [327,164,422,164,t('更新输出指令','Update the output')]
    ];
    const phase=Math.min(4,Math.floor(f*5)),u=f*5-phase;
    const [x1,y1,x2,y2,action]=moves[phase];
    const box=(left,top,w,h,name,active)=>rect(left,top,w,h,active?'#613c31':water,active?warm:blue)+
      text(left+w/2,top+h/2+6,name,active?warm:ink);
    return title([t('微控制器 · 一次控制过程','Microcontroller · one control cycle'),t('指令与读数存放在哪里？','Where are instructions and readings kept?'),t('传感器 → 微控制器 → 驱动器','Sensor → controller → drive')][stage])+
      rect(111,42,288,244,dark)+
      many(5,i=>path('M95 '+(113+25*i)+'h16m288 0h16',muted,4))+
      path('M88 164H422M255 102V225',muted,2)+
      box(159,56,192,46,stage===1?t('程序 · 断电保留','Program · retained'):t('程序存储器','Program memory'),phase===0)+
      box(159,225,192,46,stage===1?t('读数 · 临时存放','Data · temporary'):t('工作存储器','Working memory'),phase===2||phase===3)+
      box(183,134,144,60,t('处理器','Processor'),true)+
      box(120,119,48,37,t('入','In'),phase===1)+box(342,119,48,37,t('出','Out'),phase===4)+
      el(59,164,29,29,end,blue,2)+dot(59,164,blue,12)+dot(59,164,ink,4)+
      rect(422,137,57,54,steel)+path('M431 173h10v-19h18v19h12',dark,3)+
      text(51,219,t('传感器','Sensor'))+text(455,219,t('驱动器','Drive'))+
      (stage===2?text(451,75,t('电源','Power'),warm)+arrow(451,87,451,134,warm,3,9):'')+
      arrow(x1,y1,x2,y2,warm,2.5,8)+dot(x1+(x2-x1)*u,y1+(y2-y1)*u)+note(action);
  }

  const input=(top,bottom)=>rect(x(13),top,70,bottom-top,water,water)+
    path('M45 '+bottom+'H227V'+top+'H297V'+bottom+'H465',blue,3);
  const marks=(rows,now,top,bottom)=>rows.map(({time,high})=>
    dash('M'+x(time)+' '+(top-6)+'V'+(bottom+9))+
    dot(x(time),high?top:bottom,time<=now?warm:dark,6)+
    (time<=now?'':el(x(time),high?top:bottom,5,5,'none',muted,2))).join('');
  function io(f,stage,start){
    const rows=samples(start),hit=rows.find(r=>r.high),now=Math.round(300*f)/10;
    const command=hit?'M45 243H'+x(hit.time)+'V199H465':'M45 243H465';
    return title(t('13 ms 上升 · 18 ms 下降','Rises at 13 ms · falls at 18 ms'))+
      input(67,123)+marks(rows,now,67,123)+
      rows.map(r=>text(x(r.time),161,r.time+' ms',r.high?warm:ice)).join('')+
      text(255,188,t('输出指令','Output command'),ink)+
      path(command,muted,2)+
      path('M45 243'+(hit&&now>=hit.time?'H'+x(hit.time)+'V199':'')+'H'+x(now),warm,4)+
      cursor(x(now),51,133)+dot(x(now),hit&&now>=hit.time?199:243)+
      text(255,275,t('已读取 ','Readings ')+rows.filter(r=>r.time<=now).length+' / 3')+
      note(t('三次结果 · ','Result · ')+(hit?t('读到高电平 · 输出指令','High detected · command on'):t('漏掉脉冲 · 无指令','Pulse missed · no command')));
  }

  function signal(f,stage,mv){
    const code=codeOf(mv),px=v=>63+v/10.5,py=k=>239-23*k;
    const scan=Math.round(4000*f),level=codeOf(scan);
    return (stage===1?
      text(145,28,t('八种编码','Eight codes'))+many(3,j=>rect(273+j*43,5,34,32,bits(code)[j]==='1'?water:dark,blue)+text(290+j*43,28,bits(code)[j],ink)):
      title(stage===2?t('同一档内 · 编码相同','Same interval · same code'):t('三位量化 · 每档 0.5 V','Three bits · 0.5 V per level')))+
      rect(px(code*500),48,500/10.5,191,water,water)+
      many(8,k=>dash('M63 '+py(k)+'H445')+text(38,py(k)+6,k,k===code?warm:muted))+
      path('M63 49V239H452',muted,2)+
      path('M63 239'+many(8,k=>'H'+px((k+1)*500)+(k<7?'v-23':'')),blue,3)+
      many(5,i=>text(px(1000*i),267,i+' V'))+
      cursor(px(scan),53,239)+dot(px(scan),py(level),ink,5)+
      path('M'+px(mv)+' 239V'+py(code)+'H63',warm,2)+dot(px(mv),py(code),warm,8)+
      note(mv+' mV  →  '+t('编码 ','Code ')+code+'  ·  '+bits(code));
  }

  function sampling(f,stage,index){
    const dt=[10,5,2][index],rows=readings(dt),now=Math.round(300*f)/10;
    const last=rows.filter(r=>r.time<=now).at(-1);
    const y=r=>r.high?169:221;
    const hold='M45 221'+rows.filter(r=>r.time<=now).map(r=>'H'+x(r.time)+'V'+y(r)).join('')+'H'+x(now);
    const captured=rows.filter(r=>r.high).length;
    return title(t('输入脉冲 · 13 至 18 ms','Input pulse · 13 to 18 ms'))+
      input(59,118)+marks(rows,now,59,118)+
      (stage===2?
        text(255,153,t('数模输出 · 保持上次电平','Analog output · hold last level'))+
        path('M45 221H465',muted,1.5)+path(hold,warm,4)+dot(x(now),y(last)):
        stage===1?
          text(134,168,t('采样电压','Sampled voltage'))+text(134,207,last.high?'3 V':'0 V',warm)+
          arrow(212,190,288,190,warm,3,9)+text(373,168,t('三位编码','3-bit code'))+
          label(373,209,bits(last.code),warm,25):
          many(rows.length,i=>rect(x(rows[i].time)-7,183,14,rows[i].high?42:14,
            rows[i].time>now?dark:rows[i].high?warm:water))+
          text(255,165,t('采样记录','Sample record')))+
      cursor(x(now),49,128)+axis(260,3)+
      note(t('间隔 ','Interval ')+dt+' ms'+t(' · 高电平采样次数 ',' · high samples ')+captured);
  }

  function timer(f,stage,variable){
    const events=schedule(variable),now=Math.round(300*f)*3/25,px=ms=>39+12*ms;
    const ticks=many(36,i=>'h12v'+(i%10===9?63:-7));
    const y=ms=>125-7*(Math.floor(ms)%10);
    const interval=i=>events[i+1].service-events[i].service;
    return title(t('计数 · 每 10 ms 请求一次','Counter · request every 10 ms'))+
      path('M39 125'+ticks,blue,2.6)+
      events.map(({request,service})=>
        dash('M'+px(request)+' 49V209',blue)+dot(px(request),62,blue,5)+
        arrow(px(request),175,px(service),175,warm,2.2,6)+
        rect(px(service),160,16,31,now>=service?warm:water,warm)+
        text(px(service)+7,222,service+' ms',warm)).join('')+
      text(91,179,t('开始处理','Service'),ink)+
      cursor(px(now),43,132)+dot(px(now),y(now),ink,5)+
      text(255,270,t('相邻启动间隔','Start intervals')+'  ·  '+interval(0)+' ms  /  '+interval(1)+' ms')+
      note(variable?t('延迟波动 · 采样出现抖动','Variable delay · sampling jitter'):t('固定延迟 · 间隔不变','Fixed delay · equal intervals'));
  }

  function pwm(f,stage,duty){
    const now=Math.round(f*300)/15,{width,average,high}=pulseWidth(duty,now),px=ms=>65+19*ms;
    const top=83,bottom=208,mean=bottom-average*25;
    const wave=duty===0?'M65 208H445':duty===100?'M65 83H445':
      'M65 208'+many(2,i=>'V83H'+px(i*10+width)+'V208H'+px((i+1)*10))+'V83';
    return title(t('设定周期 10 ms · 100 Hz','Set period 10 ms · 100 Hz'))+
      many(3,i=>dash('M'+px(i*10)+' 59V223'))+
      (stage===1&&width?many(2,i=>rect(px(i*10),top,19*width,125,water,water)):'')+
      text(32,89,'5 V')+text(32,214,'0 V')+path(wave,blue,3)+
      (stage===0&&width?path('M65 71V60H'+px(width)+'V71',warm,2.5):
        dash('M65 '+mean+'H445',warm))+
      cursor(px(now),57,219)+dot(px(now),high?top:bottom,warm,7)+
      many(3,i=>text(px(i*10),246,i*10+' ms'))+
      (stage===2?text(255,277,t('驱动器 → 电机 → 负载','Drive → motor → load'),ink):
        text(255,277,t('每周期高电平 ','High time per cycle ')+width+' ms'))+
      note(t('平均电压 ','Mean voltage ')+average.toFixed(1)+' V');
  }

  const topics={
    chip:{draw:chip,notes:[['亮点表示指令或数据','The dot carries instructions or data'],['程序与临时读数分开存放','Program and data use separate memory'],['输出只给指令 · 驱动器提供功率','The drive supplies the power']]},
    io:{draw:io,parameter,notes:[['每隔 10 ms 读取一次','Read every 10 ms'],['移动首次读取时刻','Shift the first reading'],['本例首次读高后保持指令','One high reading latches the command']]},
    signal:{draw:signal,parameter,notes:[['白点扫描 · 橙点标出所选电压','White scans · orange marks your input'],['三位共有八种组合','Three bits give eight combinations'],['比较 2000 和 2400 mV 的编码','Compare 2000 and 2400 mV']]},
    sampling:{draw:sampling,parameter,notes:[['上升沿算高 · 下降沿算低','Rising edge high · falling edge low'],['输入为 0 或 3 V · 每档 0.5 V','Input 0 or 3 V · 0.5 V per level'],['比较输入脉冲和保持输出','Compare pulse and held output']]},
    timer:{draw:timer,parameter,notes:[['每毫秒计一次 · 满十次复位','Count each ms · reset at ten'],['蓝点为请求 · 橙框为处理','Blue request · orange service'],['假设进入处理程序时采样','Sample at the start of service']]},
    pwm:{draw:pwm,parameter,notes:[['改变高电平宽度 · 周期不变','Change pulse width at a fixed period'],['橙色虚线表示周期平均值','Orange dashes show the mean'],['转速还取决于驱动器、电机和负载','Drive, motor and load also affect speed']]}
  };
  for(const spec of Object.values(topics))spec.caption=stage=>t(...spec.notes[stage]);
  return timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
}
