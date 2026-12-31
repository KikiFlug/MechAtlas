// Signal and speed comparisons use the same physical units as the conveyor drill.
import {response} from './conveyor-art.js?v=stability-1';

export function samples(rate){
  // Closed interval [0,1]. The final point also starts the next second.
  return Array.from({length:rate+1},(_,i)=>{
    const time=i/rate;
    return {time,value:Math.sin(4*Math.PI*time)};
  });
}
export function signalLabs({t,el,label,arrow,path,ice,warm,dark,steel}){
  const dash='stroke-dasharray="7 6"',muted='#7099b2';
  const speed=v=>v.toFixed(2)+' m/s';
  const dot=(x,y)=>el(x,y,6,6,warm,dark,1.7);
  const line=(d,c=muted)=>path(d,c,1.5,'none',dash);
  const title=(text,c=ice)=>label(255,29,text,c,20);
  const result=text=>label(255,310,text,warm,21);
  const axes=(x,y)=>arrow(62,256,460,256,ice,2)+arrow(62,256,62,53,ice,2)+
    label(52,61,y,ice,17,'end')+label(468,262,x,ice,17,'start');
  function sampling(rate){
    const X=s=>48+414*s,Y=v=>150-v*78;
    const wave=f=>Array.from({length:161},(_,i)=>(i?'L':'M')+X(i/160).toFixed(2)+' '+Y(Math.sin(2*Math.PI*f*i/160)).toFixed(2)).join('');
    const tag=rate===3?t('虚线也穿过所有采样点 · 1 Hz','Dashed wave fits every sample · 1 Hz'):
      rate<=4?t('这个起始相位下，所有采样值均为零','All samples are zero at this phase'):
      t('采样率高于信号频率的两倍','Above twice the signal frequency');
    return title(t('连续信号 · 2 Hz','Continuous signal · 2 Hz'))+
      line('M48 72H462M48 228H462')+path('M48 150H462',muted,1.6)+
      [0,.25,.5,.75,1].map(s=>line('M'+X(s)+' 57V243')+label(X(s),266,s+'',ice,17)).join('')+
      label(491,266,'s',ice,17)+path(wave(2),ice,3.4)+
      (rate<=4?path(wave(rate===3?-1:0),warm,2.6,'none',dash):'')+
      samples(rate).map(({time,value})=>path('M'+X(time)+' 150V'+Y(value),warm,1.6)+dot(X(time),Y(value))).join('')+
      result(tag);
  }
  function sensitivity(k){
    const X=x=>62+37*x,Y=y=>256-y*3;
    const limit=Math.min(10,60/k);
    return title(t('位移传感器 · 输出上限 60 mV','Displacement sensor · 60 mV limit'))+axes('mm','mV')+
      line('M62 76H432M247 256V'+Y(5*k)+'H62')+
      [0,5,10].map(n=>label(X(n),277,String(n),ice,17)).join('')+
      label(50,82,'60',ice,17,'end')+
      path('M62 256L'+X(limit)+' '+Y(limit*k),ice,3.6)+
      (limit<10?path('M'+X(limit)+' 76H432',warm,4):'')+dot(247,Y(5*k))+
      result('5 mm  →  '+5*k+' mV');
  }
  function calibration(cm){
    const X=x=>62+310*x,Y=y=>256-150*y,b=cm/100;
    return title(cm?t('虚线为理想读数 · 圆点为实测值','Dashed ideal line · Measured points'):t('实测值与参考值重合','Readings match the reference'))+axes('m/s','m/s')+
      label(78,75,t('读数','Reading'),ice,18,'start')+
      label(479,225,t('参考值','Reference'),ice,18,'end')+
      line('M62 256L434 76',ice)+
      path('M'+X(.2)+' '+Y(.2+b)+'L434 '+Y(1.2+b),warm,2.6)+
      [.2,.6,1].map(v=>line('M'+X(v)+' 256V'+Y(v+b))+dot(X(v),Y(v+b))+label(X(v),278,v.toFixed(1),ice,16)).join('')+
      result('1.00 m/s  →  '+speed(1+b));
  }
  function detection(gap){
    const width=120,left=255-width-6*gap,right=255+6*gap;
    const part=x=>path('M'+x+' 72h120v67h-120Z',ice,1.6,steel);
    const beam=gap?ice:warm;
    return title(t('工件向左通过光束','Parts move left past the beam'))+
      path('M50 145H460',muted,5)+arrow(190,49,110,49,ice,2.5)+
      line('M255 54V165',beam)+part(left)+part(right)+el(255,54,8,6,beam)+el(255,159,8,6,beam)+
      label(255,195,t('挡光时输出高电平','High signal when blocked'),ice,18)+
      arrow(40,263,462,263,muted,1.6)+label(473,269,'t',ice,18)+
      path('M40 263H'+left+'v-44h120'+(gap?'v44H'+right+'v-44':'')+'h120v44H455',ice,3)+
      dot(left,219)+(gap?dot(right,219):'')+result(t('上升沿计数','Rising edges')+' · '+(gap?2:1));
  }
  function loops(cm){
    const row=(y,k,c)=>label(40,y,k?t('闭环','Closed loop'):t('开环','Open loop'),c,20,'start')+
      label(470,y,speed(response(k,cm/100,0)),c,21,'end')+
      path('M40 '+(y+24)+'h430','#335570',15)+path('M40 '+(y+24)+'h'+430*response(k,cm/100,0),c,14);
    return title(t('稳态带速 · 目标 1.00 m/s','Steady speed · Target 1.00 m/s'))+
      row(86,0,ice)+row(177,4,warm)+line('M470 99V218')+
      path('M448 216v25H62',warm,2)+arrow(62,241,62,216,warm,2)+
      label(255,266,t('测速反馈 · 比例增益 4','Speed feedback · Gain 4'),ice,18)+
      result(t('闭环剩余偏差','Closed-loop error')+' · '+speed(cm/500));
  }
  return {
    detection:{initial:14,min:0,step:1,unit:' mm',name:t('工件间距','Part gap'),draw:detection,
      caption:t('恒速 · 忽略光束宽度与响应时间','Constant speed · Ideal beam and detector')},
    sampling:{initial:11,min:2,step:1,unit:' Hz',name:t('采样率','Sample rate'),draw:sampling,
      caption:t('圆点为采样值 · 含起点与终点','Dots include both ends of the interval')},
    sensitivity:{initial:17,min:1,step:1,unit:' mV/mm',name:t('灵敏度','Sensitivity'),draw:sensitivity,
      caption:t('达到上限后，输出不再增加','At the limit, the output stops rising')},
    calibration:{initial:20,min:-10,step:2,unit:' cm/s',format:n=>(n>0?'+':'')+speed(n/100),
      name:t('固定偏差','Fixed bias'),draw:calibration,caption:t('读数 = 参考值 + 偏差','Reading = reference + bias')},
    loops:{initial:15,min:10,step:3,unit:' cm/s',format:n=>speed(n/100),name:t('负载造成的开环降速','Open-loop speed loss'),
      draw:loops,caption:t('测速准确 · 闭环降速为开环的五分之一','Accurate sensor · Closed loop cuts speed loss by 80%')}
  };
}
