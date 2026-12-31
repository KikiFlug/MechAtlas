// Time-scaled illustrations for the control course. Speed in m/s, time in s.
import {timedFigures} from './timed-figure.js?v=control-1';
import {correction} from './conveyor-labs.js?v=signals-1';
import {response} from './conveyor-art.js?v=stability-1';

export function feedbackState(cm,stage){
  const reading=cm/100,actual=(cm-(stage===2?10:0))/100;
  return {reading,actual,...correction(cm)};
}
export function loopState(time,cm,noisy){
  const loss=cm/100,dt=Math.max(0,time-1),w=2*Math.PI;
  // After the load step the additional output obeys y' + 5y = -4 b.
  // A 1 Hz reading error b starts at zero with amplitude 0.05 m/s.
  const ripple=noisy?-.2*(5*Math.sin(w*dt)-w*Math.cos(w*dt)+w*Math.exp(-5*dt))/(25+w*w):0;
  return {open:response(0,loss,0,time),closed:response(4,loss,0,time)+ripple,
    openLimit:response(0,loss,0),closedLimit:response(4,loss,0)};
}
export const stepOutput=(time,tau)=>-Math.expm1(-time/tau);
export function disturbance(time,stage){
  const equilibrium=stage===1 ? .8:1;
  const amplitude=stage===2 ? .035*Math.exp(.25*time):.42*Math.exp(-.42*time);
  return equilibrium+amplitude*Math.cos(Math.PI*time);
}
export function proportional(time,k){
  const limit=k/(1+k),output=limit*stepOutput(time,1/(1+k));
  return {limit,output,error:1-output,command:k*(1-output)};
}
// Prescribed error for comparing the three actions, independent of the plant.
export function actions(time,k){
  const w=Math.PI/2,error=(1-Math.cos(w*time))/2;
  return {error,p:k*error,i:(time-Math.sin(w*time)/w)/2,d:w*Math.sin(w*time)/2};
}

export function controlLabs({t,label,el,path,group,arrow,steel,end,dark,ice,warm},parameter){
  const white='#e6f5ff',muted='#97b9cc',dash='stroke-dasharray="5 6"';
  const text=(x,y,str,c=white,n=19,a='middle')=>label(x,y,str,c,n,a);
  const dot=(x,y,c=warm,r=5)=>el(x,y,r,r,c,dark,1.6);
  const signed=v=>(v>0?'+':'')+v.toFixed(2);
  const speed=v=>v.toFixed(2)+' m/s';
  const stat=(x,y,title,value,color)=>text(x,y,title,color,17)+text(x,y+27,value,white,21);
  const title=s=>text(255,26,s,white,21);
  const clock=v=>v.toFixed(2)+' s';
  const trace=(fn,n=120)=>Array.from({length:n+1},(_,i)=>(i?'L':'M')+fn(i/n).map(v=>v.toFixed(2)).join(' ')).join('');
  // Use a shared time axis for both traces. The cursor marks the current sample.
  function graph(f,seconds,lo,hi,lines,extra=()=>'',top=64,bottom=208){
    const X=u=>60+420*u,Y=v=>bottom-(v-lo)*(bottom-top)/(hi-lo);
    let svg=path('M60 '+top+'V'+bottom+'H480',muted,1.6);
    for(const v of new Set([lo,1,hi])){
      svg+=text(46,Y(v)+6,String(v),muted,16,'end');
      if(v!==lo)svg+=path('M60 '+Y(v)+'H480',v===1?ice:'#6589a4',1.6,'none',dash);
    }
    for(const u of [0,.5,1])svg+=text(X(u),bottom+23,seconds*u+' s',muted,16);
    svg+=extra(X,Y)+path('M'+X(f)+' '+top+'V'+bottom,white,1.5,'none',dash);
    for(const [fn,c] of lines){
      svg+=path(trace(u=>[X(u),Y(fn(u*seconds))]),c,1.8,'none',dash);
      if(f)svg+=path(trace(u=>[X(f*u),Y(fn(f*u*seconds))],Math.ceil(120*f)),c,3.2);
      svg+=dot(X(f),Y(fn(f*seconds)),c,6);
    }
    return svg;
  }

  function feedback(f,stage,cm){
    const {reading,actual,error,command}=feedbackState(cm,stage);
    const roller=x=>group('translate('+x+' 150)',el(0,0,29,29,steel,ice,1.5)+el(0,0,21,21,end,dark)+
      group('rotate('+(f*actual*720)+')',path('M0 0V-20',warm,4)+dot(0,-19,warm,4))+dot(0,0,white));
    const shift=(f*actual*4*Math.PI*29)%30;
    const belt=path('M118 118H393a32 32 0 0 1 0 64H118a32 32 0 0 1 0-64Z','#7facc7',6,dark)+
      roller(118)+roller(393)+path('M118 118H393M393 182H118',ice,4,'none','stroke-dasharray="13 17" stroke-dashoffset="'+(-shift)+'"');
    return title(t('目标 1.00 m/s','Target 1.00 m/s'))+
      stat(119,56,t('驱动指令','Drive command'),speed(command),warm)+
      stat(392,56,t('传感器读数','Sensor reading'),speed(reading),ice)+
      belt+arrow(208,102,301,102,ice,3,10)+text(255,157,speed(actual),white,22)+
      arrow(118,90,118,111,warm)+arrow(393,111,393,90,ice)+
      text(255,211,t('实际带速','Belt speed'),muted,17)+
      path('M430 72H466V243H44V72H72',ice,1.8,'none',dash)+arrow(44,72,64,72,warm)+
      dot(466-422*f,243,f<.5?ice:warm,6)+
      stat(125,278,t('偏差','Error'),signed(error)+' m/s',ice)+
      stat(385,278,t('修正量','Correction'),signed(2*error)+' m/s',warm);
  }
  function loops(f,stage,cm){
    const noisy=stage===2,at=s=>loopState(s,cm,noisy),state=at(6*f);
    return title(t('带速','Belt speed')+' · '+clock(6*f))+
      graph(f,6,.5,1.1,[[s=>at(s).open,ice],[s=>at(s).closed,warm]],(X,Y)=>
        path('M130 '+Y(1.1)+'V'+Y(.5),muted,1.6,'none',dash)+
        text(130,54,t('加载','Load'),muted,16))+
      text(125,260,t('当前','Now')+'  '+speed(state.open),ice,18)+
      text(385,260,t('当前','Now')+'  '+speed(state.closed),warm,18)+
      stat(125,289,t('开环稳态','Open · steady'),speed(state.openLimit),ice)+
      stat(385,289,noisy?t('闭环无噪声参考','Closed · noise-free'):t('闭环稳态','Closed · steady'),speed(state.closedLimit),warm);
  }
  function step(f,stage,tau){
    const lines=[[s=>stepOutput(s,tau),warm]];
    if(stage===2&&tau!==1)lines.unshift([s=>stepOutput(s,1),ice]);
    return title(t('单位阶跃','Unit step')+' · '+clock(20*f))+
      graph(f,20,0,1,lines,(X,Y)=>{
        const x=X(tau/20),y=Y(stepOutput(tau,tau));
        return path('M60 '+y+'H'+x+'V208',ice,1.6,'none',dash)+dot(x,y,ice,5);
      })+
      stat(128,276,t('当前输出','Output now'),(100*stepOutput(20*f,tau)).toFixed(1)+'%',warm)+
      stat(382,276,t('一个时间常数','One time constant'),tau+' s → 63.2%',ice);
  }
  function stability(f,stage){
    const heading=[t('振幅衰减','Decaying oscillation'),t('稳定但有偏差','Stable with offset'),t('振幅增大','Growing oscillation')][stage];
    return title(heading)+graph(f,10,.4,1.6,[[s=>disturbance(s,stage),warm]],(X,Y)=>
      stage===1?path('M60 '+Y(.8)+'H480',muted,1.6,'none',dash):'')+
      stat(124,276,t('当前输出','Output now'),disturbance(10*f,stage).toFixed(3),warm)+
      stat(385,276,t('稳态偏差','Steady error'),stage===2?t('不存在','No limit'):stage===1?'0.20':'0.00',ice);
  }
  function pid(f,stage,k){
    if(stage===2){
      const a=actions(4*f,k);
      return title(t('给定偏差曲线','Prescribed error')+' · '+clock(4*f))+
        graph(f,4,0,1,[[s=>actions(s,k).error,ice]],(X,Y)=>{
          const from=Math.max(0,f-.09),to=Math.min(1,f+.09);
          const tangent=u=>X(u)+' '+Y(a.error+4*(u-f)*a.d);
          return path(trace(u=>[X(f*u),Y(actions(4*f*u,k).error)],60)+'L'+X(f)+' 208H60Z','none',0,'#7bd6ff32')+
            path('M'+tangent(from)+'L'+tangent(to),warm,3);
        })+
        stat(84,276,t('比例 · 当前','P · present'),a.p.toFixed(2),white)+
        stat(255,276,t('积分 · 面积','I · area'),a.i.toFixed(2),ice)+
        stat(426,276,t('微分 · 斜率','D · slope'),Math.abs(a.d)<.005?'0.00':signed(a.d),warm);
    }
    const p=proportional(4*f,k);
    const lines=[[s=>proportional(s,k).output,warm]];
    if(stage===1&&k!==1)lines.unshift([s=>proportional(s,1).output,ice]);
    return title(t('比例控制','P control')+' · '+clock(4*f))+
      graph(f,4,0,1,lines,(X,Y)=>
        path('M60 '+Y(p.limit)+'H480',warm,1.6,'none',dash))+
      stat(86,276,t('当前指令','Command'),p.command.toFixed(2),white)+
      stat(255,276,t('稳态输出','Final output'),p.limit.toFixed(2),warm)+
      (stage===0?stat(425,276,t('当前偏差','Error now'),p.error.toFixed(2),ice):
        stat(425,276,t('稳态偏差','Steady error'),(1-p.limit).toFixed(2),ice));
  }
  const topics={
    feedback:{draw:feedback,parameter,caption:s=>s===2?t('读数偏高 0.10 m/s · 单次修正','Bias +0.10 m/s · One correction'):
      t('指令 = 目标 + 2 × 偏差','Command = target + 2 × error')},
    loops:{draw:loops,parameter,caption:s=>s===2?t('闭环测速叠加 1 Hz 噪声 · 目标 1 m/s','1 Hz noise in feedback · Target 1 m/s'):
      t('比例增益 4 · 目标 1 m/s','P gain 4 · Target 1 m/s')},
    response:{draw:step,parameter,initialTick:13,caption:s=>s===2?t('蓝线为 1 秒参考 · 两条曲线终值相同','Blue reference at 1 s · Same final value'):
      t('蓝点标出 63.2% · 目标 1','Blue dot at 63.2% · Target 1')},
    stability:{draw:stability,title:()=>t('时间','Time'),readout:f=>clock(10*f),
      caption:s=>s===1?t('目标 1 · 平衡值 0.80','Target 1 · Equilibrium 0.80'):t('目标 1 · 观察扰动后各次峰值','Target 1 · Compare successive peaks')},
    pid:{draw:pid,parameter,initialTick:14,caption:s=>s===2?t('积分和微分系数均为 1','Integral and derivative gains both 1'):
      s===1?t('蓝色参考增益 1 · 目标 1','Blue reference at gain 1 · Target 1'):
      t('当前指令 = 比例增益 × 当前偏差','Command = P gain × current error')}
  };
  return timedFigures(topics,t,el(255,160,242,157,'url(#ma-aura)'));
}
