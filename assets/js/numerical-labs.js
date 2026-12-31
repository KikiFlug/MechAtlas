import {timedFigures} from './timed-figure.js?v=drawing-1';
import {armPose,bracket,shaftChecks} from './arm-course-art.js?v=positioning-1';

// Same five samples as the course icon, with the axes at y=56 and x=16.
const readings=[12,28,24,44,42];
const mean=readings.reduce((s,y)=>s+y,0)/readings.length;
const slope=readings.reduce((s,y,i)=>s+(i-2)*(y-mean),0)/10;
export function estimate(x,fit){
  if(fit)return mean+slope*(x-2);
  const i=Math.min(3,Math.floor(x));
  return readings[i]+(x-i)*(readings[i+1]-readings[i]);
}
export function gap(angle){
  const pose=armPose(0,90-angle);
  return {dx:pose.tip[0]-120,dy:80-pose.tip[1],chord:pose.error,arc:80*angle*Math.PI/180};
}
// In this model shear scales with d^-3, twist with d^-4.
const ref=shaftChecks(22);
export const shearMin=22*Math.cbrt(ref.stress/60),twistMin=22*ref.twist**.25;
export const wholeMin=Math.ceil(Math.max(shearMin,twistMin));

export function numericalLabs({t,label,el,path,arrow,shaft,ice,warm,end,dark},parameter){
  const ink='#e3f4ff',blue='#8ddeff',muted='#86acc2',pass='#81e0c9';
  const txt=(x,y,s,c=ink,n=18)=>label(x,y,s,c,n);
  const line=(x,y,u,v,c=ice,w=2)=>path('M'+x+' '+y+'L'+u+' '+v,c,w);
  const dot=(x,y,c=warm,r=5)=>el(x,y,r,r,c,dark,1.5);
  const dash=(d,c=muted)=>path(d,c,1.5,'none','stroke-dasharray="5 5"');
  const row=(y,s,c=ink)=>txt(255,y,s,c,20);
  const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const root=Math.hypot(120,80);

  function approx(f,stage,digits){
    const r=root.toFixed(digits),delta=Math.abs(Number(r)-root);
    let body=row(29,stage===1?'(120 mm)² + (80 mm)² = 20 800 mm²':'√(20 800) mm ≈ '+r+' mm',blue);
    if(stage<2){
      body+=path('M98 227H353V57Z',ice,2,'#173d57')+path('M336 227v-17h17')+
        txt(226,253,'120 mm')+txt(407,149,'80 mm')+
        line(98,227,98+255*f,227-170*f,warm,4)+dot(98,227)+dot(353,57,blue)+
        dot(98+255*f,227-170*f,warm,7)+txt(161,108,'≈ '+r+' mm',warm,21);
    }else{
      // Zoom to one unit of the selected decimal place, centred on the displayed value.
      const half=.5*10**-digits,x=255+(root-Number(r))*198/half;
      body+=row(78,t('舍入区间','Rounding interval')+'  ± '+half+' mm')+
        path('M57 142H453M57 130v24M453 130v24M255 121v42',ice,2)+
        txt(73,185,(Number(r)-half).toFixed(digits+1))+txt(437,185,(Number(r)+half).toFixed(digits+1))+
        txt(255,185,r,warm)+line(x,110,x,155,blue,3)+line(x,142,x+(255-x)*f,142,warm,5)+
        dot(x+(255-x)*f,142,warm,7)+row(237,t('蓝线为真值','Blue mark = exact value')+' ≈ 144.22205 mm',blue);
    }
    return body+row(302,t('绝对误差 ','Absolute error ')+delta.toFixed(5)+' mm',warm);
  }

  function error(f,stage,a){
    const scale=5/3,base=236-80*scale;
    const target=gap(a),g=gap(f*a),x=225+scale*g.dx,y=base+scale*g.dy;
    const mag=10,u=307+mag*g.dx,v=125+mag*g.dy;
    return row(29,t('肘角偏差 ','Elbow error ')+ (a*f).toFixed(1)+'°  /  '+a+'°',blue)+
      dash('M225 236V'+base+'L304 103M225 '+base+'L304 149')+line(25,236,225,236,ice,10)+
      line(225,236,x,y,warm,9)+dot(25,236,end,10)+dot(225,236,end,11)+dot(x,y)+
      txt(162,164,'80 mm')+txt(119,267,t('肩关节固定','Fixed shoulder'))+
      el(377,132,112,66,dark,muted,1.7)+txt(377,105,t('末端放大','Tip detail'),blue)+
      path('M307 125A800 800 0 0 1 '+(307+mag*target.dx)+' '+(125+mag*target.dy),muted,2)+
      line(307,125,u,v,warm,3)+dot(307,125,blue,6)+dot(u,v,warm,4)+
      txt(377,170,t('弦长 ','Chord ')+g.chord.toFixed(stage===1?5:3)+' mm',warm)+
      txt(377,233,t('弧长 ','Arc ')+g.arc.toFixed(stage===1?5:3)+' mm',blue)+
      row(306,t('最终位置误差 ','Final tip error ')+target.chord.toFixed(2)+' mm',warm);
  }

  function bisect(f,stage,n){
    const k=Math.floor(n*f),b=bracket(k),last=bracket(n);
    const x=v=>55+40*(v-140),at=55+400*(root-b.lo)/(b.hi-b.lo);
    // A scan of the current interval, followed by the next discrete halving.
    const scan=55+400*(n===0?f:k===n?1:n*f-k);
    return row(26,t('对半次数 ','Halvings ')+k+' / '+n+'    ·    r² = 20 800 mm²',blue)+
      line(55,73,455,73,muted,3)+line(x(b.lo),73,x(b.hi),73,warm,9)+
      txt(55,58,'140')+txt(455,58,'150')+
      dash('M'+x(b.lo)+' 79L55 122M'+x(b.hi)+' 79L455 122')+
      line(55,128,455,128,ice,6)+line(at,108,at,148,blue,4)+dot(255,128,warm,7)+
      arrow(scan,91,scan,117,ink,2,6)+txt(83,168,b.lo+'')+txt(427,168,b.hi+'')+
      row(200,t('当前中点 ','Midpoint ')+b.mid+' mm',warm)+
      (stage===1?row(235,b.mid+'² '+(b.mid>root?'&gt;':'&lt;')+' 20 800'+(k===0?'   (145² = 21 025)':'')):
        row(235,t('实际误差 ','Actual error ')+b.error.toFixed(5)+' mm'))+
      row(269,t('当前上界 ','Current bound ')+b.bound+' mm',blue)+
      row(307,t('第 '+n+' 步 · 误差上界 ','Step '+n+' · Error bound ')+last.bound+' mm',warm);
  }

  function fit(f,stage,linear){
    const x=i=>73+i*90,y=v=>245-v*4;
    const points=readings.map((v,i)=>[x(i),y(estimate(i,linear))]);
    const a=4*f,b=estimate(a,linear);
    const sum=readings.reduce((s,v,i)=>s+(v-estimate(i,linear))**2,0);
    return row(28,stage===1&&linear?t('直线残差平方和 ','Line fit · squared errors sum to ')+sum.toFixed(1):
      linear?t('最小二乘直线','Least-squares line'):t('分段线性插值','Linear interpolation'),blue)+
      each(3,i=>dash('M54 '+y(20*i)+'H462')+txt(31,y(20*i)+6,String(i*20)))+
      path('M54 49V245H463',ice,2)+
      each(5,i=>txt(x(i),270,String(i)))+
      (linear?each(5,i=>line(x(i),y(readings[i]),x(i),points[i][1],warm,3)):'')+
      path('M'+points.join('L'),blue,3)+dash('M'+x(a)+' 245V'+y(b),warm)+
      each(5,i=>dot(x(i),y(readings[i]),ink,6))+dot(x(a),y(b),warm,7)+
      row(309,t('输入 ','Input ')+a.toFixed(1)+'     ·     '+t('估计值 ','Estimate ')+b.toFixed(2),warm);
  }

  function objective(f,stage,d){
    const start=d>=24?18:28,now=start+(d-start)*f,r=2*now;
    const m=shaftChecks(now);
    return row(28,t('实心轴 · 长 500 mm','Solid shaft · 500 mm')+'   ·   7850 kg/m³',blue)+
      shaft(59,131,234,r)+el(405,131,r,r,end,ice,2)+
      line(405-r,131,405+r,131,warm,3)+dot(405,131,warm,4)+
      dash('M34 131H333')+txt(405,214,'Ø '+now.toFixed(1)+' mm',warm)+
      txt(177,214,t('质量 ','Mass ')+m.mass.toFixed(3)+' kg')+
      (stage===2?row(260,t('剪应力 ','Shear ')+m.stress.toFixed(1)+' MPa   ·   '+t('扭转角 ','Twist ')+m.twist.toFixed(2)+'°',blue):
      row(260,'π × '+now.toFixed(1)+'² / 4 = '+(Math.PI*now**2/4).toFixed(1)+' mm²',blue))+
      row(305,t('选定直径 ','Selected ')+d+' mm    ·    '+shaftChecks(d).mass.toFixed(3)+' kg',warm);
  }

  function limits(f,stage,d){
    const m=shaftChecks(d),x=v=>48+(v-18)*41;
    const gauge=(y,title,ratio,min)=>{
      const color=ratio>1?warm:pass;
      return txt(255,y,title+'    '+(ratio>1?t('超限','Over'):t('通过','Pass')),color,19)+
        line(48,y+33,458,y+33,muted,4)+line(x(min),y+33,458,y+33,pass,8)+
        line(x(min),y+21,x(min),y+45,ink,2)+dot(x(d),y+33,color,8)+
        txt(x(min),y+68,'≈ '+min.toFixed(2)+' mm');
    };
    const probe=18+10*f,ok=shaftChecks(probe).allowed;
    return row(25,t('纯扭转 · 100 N·m','Pure torsion · 100 N·m')+'    ·    Ø '+d+' mm',blue)+
      gauge(62,t('剪应力 ','Shear ')+m.stress.toFixed(1)+' / 60 MPa',m.stress/60,shearMin)+
      gauge(164,t('扭转角 ','Twist ')+m.twist.toFixed(2)+' / 1°',m.twist,twistMin)+
      dash('M'+x(probe)+' 80v30M'+x(probe)+' 182v30',ink)+
      row(269,t('试探 ','Trial ')+probe.toFixed(1)+' mm    ·    '+(ok?t('可行','Feasible'):t('不可行','Infeasible')),ok?pass:ink)+
      txt(255,307,'Ø '+d+' mm · '+(m.allowed?t('两项通过','Both limits met'):t('不满足约束','Outside limits'))+
        (stage===2?t('    ·    整毫米最小值 ','    ·    Min (1 mm step) ')+wholeMin+' mm':''),m.allowed?pass:warm,stage===2?17:20);
  }

  const topics={
    approx:{draw:approx,parameter,notes:[['按比例连接基座与目标','Join the base to the target'],['平方和的单位是平方毫米','The squared distance is in mm²'],['这里只考虑舍入误差','Only rounding error is shown']]},
    error:{draw:error,parameter,notes:[['蓝点为目标 · 橙点为实际位置','Blue target · orange actual tip'],['比较弧长和弦长 · 单位为毫米','Compare the arc and chord in mm'],['计算收敛后仍需测量落点','Check the real tip after convergence']]},
    bisect:{draw:bisect,parameter,notes:[['上方固定刻度 · 下方放大当前区间','Fixed scale above · current interval below'],['蓝线为正根 · 橙点为中点','Blue root · orange midpoint'],['比较实际误差与当前上界','Compare the error with its bound']]},
    fit:{draw:fit,parameter,notes:[['白点为读数 · 橙点为估计值','White samples · orange estimate'],['拟合时橙色实线表示残差','Orange bars show fit residuals'],['切换两种方法比较中间值','Switch methods at the same input']]},
    objective:{draw:objective,parameter,notes:[['轴向长度示意 · 截面按直径缩放','Length schematic · section to scale'],['同样长度下质量与截面积成正比','Fixed length · mass follows area'],['相同材料和长度 · 转矩为 100 N·m','Same material and length · 100 N·m']]},
    limits:{draw:limits,parameter,notes:[['圆点为选定直径 · 绿色为通过区间','Dots show selection · green marks pass'],['虚线依次测试 18 至 28 毫米','Dashed line scans 18 to 28 mm'],['比较整毫米直径的可行性','Compare feasible whole millimetres']]}
  };
  for(const spec of Object.values(topics))spec.caption=stage=>t(...spec.notes[stage]);
  return timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
}
