import {timedFigures} from './timed-figure.js?v=drawing-1';
import {armPose} from './arm-course-art.js?v=positioning-1';
import {solvePosition,readings,positioningLabs} from './positioning-labs.js';
import {pathAngles} from './arm-labs.js';

const rad=Math.PI/180;
const clamp=v=>Math.max(0,Math.min(1,v));

// Rotate the nearest attainable point about the base, including both limiting poses.
export function radialPose(distance,f){
  const radius=Math.max(40,Math.min(200,distance));
  const [a,b]=solvePosition(radius,0);
  return {radius,a:a+360*f,b,gap:Math.abs(distance-radius)};
}
export function comparePaths(percent){
  const angles=pathAngles(percent);
  const tips=angles.map(pair=>armPose(...pair).tip);
  const gap=Math.hypot(tips[0][0]-tips[1][0],tips[0][1]-tips[1][1]);
  return {angles,tips,gap};
}

export function roboticsLabs(tools,parameter){
  const {t,label,el,path,arrow,group,steel,copper,ice,warm,end,dark}=tools;
  const base=positioningLabs({...tools,armPose});
  const ink='#e3f4ff',muted='#83abc3',blue='#8ddeff',mint='#81e0c9';
  const text=(x,y,s,c=ink,n=18)=>label(x,y,s,c,n);
  const row=(y,s,c=ink,n=20)=>text(255,y,s,c,n);
  const line=(x,y,u,v,c=ice,w=2)=>path('M'+x+' '+y+'L'+u+' '+v,c,w);
  const dash=(d,c=muted)=>path(d,c,1.5,'none','stroke-dasharray="5 5"');
  const circle=(x,y,r,f='none',c=ice,w=1.5)=>el(x,y,r,r,f,c,w);
  const dot=(x,y,c=warm,r=5)=>circle(x,y,r,c,dark);
  const target=(x,y)=>circle(x,y,10,'none',warm,2)+path('M'+x+' '+y+'h15h-30m15 -15v30',warm,1.6);
  const deg=q=>String(Number(q.toFixed(2))).replace('-','−')+'°';
  const mm=v=>v.toFixed(2)+' mm';
  const pair=(x,y,s,v,c=warm)=>text(x,y,s)+text(x,y+28,v,c,21);
  const point=(x,y,r,q)=>[x+r*Math.cos(q*rad),y-r*Math.sin(q*rad)];
  const arc=(x,y,r,q,span)=>'M'+point(x,y,r,q)+'A'+r+' '+r+' 0 '+(Math.abs(span)>180?1:0)+' '+(span>0?0:1)+' '+point(x,y,r,q+span);
  const rect=(x,y,w,h,fill)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',ink,1,fill);
  const hub=(x,y)=>circle(x,y,11,end,ink)+circle(x,y,7,steel,dark)+dot(x,y,dark,3);
  const tool=(x,y,q)=>group('translate('+x+' '+y+') rotate('+(-q)+')',
    rect(0,-8,11,16,steel)+path('M11 -7h12l4 4M11 7h12l4 -4',blue,3));

  // Model coordinates are in millimetres with +Y up. Convert to SVG only here.
  function arm(x,y,k,a,b,ghost=false,grip=false){
    const {elbow:[u,v],tip:[h,j]}=armPose(a,b);
    const link=(x,y,len,q,fill)=>group('translate('+x+' '+y+') rotate('+(-q)+')',
      rect(0,-7,len,14,fill)+line(2,-4,len-2,-4,ink,1));
    return group('translate('+x+' '+y+') scale('+k+')',ghost?
      dash('M0 0L'+u+' '+(-v)+'L'+h+' '+(-j))+circle(u,-v,9,'none',muted):
      link(0,0,120,a,steel)+link(u,-v,80,a+b,copper)+hub(0,0)+hub(u,-v)+
      (grip?tool(h,-j,a+b):'')+dot(h,-j,ink,6));
  }

  function types(f,stage,i){
    const title=i?t('直角坐标式','Cartesian robot'):t('关节式','Articulated robot');
    let view;
    if(i){
      const x=102+278*clamp(2*f),y=136+96*clamp(2*f-1);
      view=rect(58,69,394,17,steel)+rect(66,86,10,172,end)+rect(434,86,10,172,end)+
        dash('M102 136H380V232')+path('M102 136H'+x+'V'+y,warm,3)+
        rect(x-20,59,40,36,steel)+rect(x-7,95,14,y-95,copper)+tool(x,y,-90)+dot(x,y)+
        arrow(149,111,267,111,blue)+arrow(409,145,409,216,blue);
    }else{
      const a=35,b=-72+84*f,ex=120+1.22*120*Math.cos(a*rad),ey=215-1.22*120*Math.sin(a*rad);
      view=rect(87,239,66,13,steel)+rect(104,216,32,23,end)+
        dash(arc(ex,ey,97.6,-37,84))+path(arc(ex,ey,97.6,-37,84*f),warm,3)+
        arm(120,215,1.22,a,b,false,true)+path(arc(ex,ey,37,-37,84),blue,3);
    }
    const notes=[t('驱动器 → 电机 → 关节 → 工具','Drive → Motor → Joint → Tool'),
      i?t('先水平移动，再竖直移动','Horizontal, then vertical travel'):t('肘关节旋转 · 末端走圆弧','Elbow rotation · circular tip path'),
      i?t('示例中工具方向不变','Fixed tool direction here'):t('工具方向 ','Tool angle ')+deg(-37+84*f)];
    return row(29,title,blue)+view+row(306,notes[stage],warm);
  }

  function reach(f,stage,d){
    const {a,b,radius,gap}=radialPose(d,f);
    const x=163,y=164,k=.44,q=360*f;
    const [tx,ty]=point(x,y,k*d,q);
    const [u,v]=point(x,y,k*radius,q);
    const title=[t('全周转动 · 忽略碰撞','Full turns · No collisions'),
      t('折回极限','Folded limit')+'   120 − 80 = 40 mm',
      t('伸直极限','Straight limit')+'   120 + 80 = 200 mm'][stage];
    return row(26,title)+circle(x,y,200*k,'#1c4867')+circle(x,y,40*k,dark)+
      dash('M50 164H276M163 51V277')+
      (f===1?circle(x,y,k*radius,'none',mint,3):path(arc(x,y,k*radius,0,q),mint,3))+
      arm(x,y,k,a,b)+line(u,v,tx,ty,warm,2)+target(tx,ty)+
      pair(405,68,t('目标半径','Target radius'),d+' mm',blue)+
      pair(405,145,t('末端半径','Tip radius'),radius+' mm',mint)+
      pair(405,222,t('距离差','Shortfall'),mm(gap))+
      row(314,(gap?t('位置不可达','Out of reach'):t('位置可达','Within reach'))+'   ·   40 – 200 mm',gap?warm:mint);
  }

  function inverse(f,stage,i){
    const [x,y]=i===2?[220,0]:[120,80],solution=solvePosition(x,y,i?-1:1);
    const [a,b]=solution??[0,0],k=1.09,ox=43,oy=244;
    const [ex,ey]=point(ox,oy,120*k,a),[tx,ty]=point(ex,ey,80*k,a+b);
    // Trace the two known links without suggesting that the elbow can change
    // branches continuously at a stationary tip.
    const s=200*f,mark=s<=120?point(ox,oy,k*s,a):point(ex,ey,k*(s-120),a+b);
    const ghost=solution?arm(ox,oy,k,...solvePosition(x,y,i?1:-1),true):'';
    const direction=point(tx,ty,44,a+b);
    return row(28,t('目标 ','Target ')+'('+x+', '+y+') mm',blue)+
      dash('M20 244H306M43 264V55')+ghost+arm(ox,oy,k,a,b)+
      (solution?arrow(tx,ty,...direction,mint,3,9):line(tx,ty,ox+k*x,oy,warm,3))+
      target(ox+k*x,oy-k*y)+dot(...mark,warm,6)+
      (solution?pair(397,90,t('肩角 / 相对肘角','Shoulder / elbow'),deg(a)+' / '+deg(b),ink)+
        pair(397,174,t('工具方向','Tool angle'),deg(a+b),mint)+
        row(307,[t('虚线为另一构型','Dashed line shows the other pose'),
          t('沿连杆核对末端位置','Trace the links to check the tip'),
          deg(a)+' + ('+deg(b)+') = '+deg(a+b)][stage],warm):
        pair(399,103,t('超出臂展','Shortfall'),'20 mm')+
        pair(399,187,t('逆运动学','Inverse solution'),t('无解','None'))+
        row(307,t('超过最大臂展 200 mm','Beyond the 200 mm reach'),warm));
  }

  function motion(f,stage,percent){
    const {angles,tips,gap}=comparePaths(percent);
    const s=percent/100;
    return angles.map(([a,b],i)=>{
      const x=i?278:23,y=157,[u,v]=tips[i];
      const route=i?'M'+(x+200)+' '+y+'l-80 -80':arc(x+120,y,80,0,90);
      const trail=i?line(x+200,y,x+u,y-v,blue,3):path(arc(x+120,y,80,0,90*s),blue,3);
      return text(x+105,26,i?t('两关节协调','Both joints'):t('肩部固定','Fixed shoulder'),blue,19)+
        line(x,y,x+211,y,muted,1)+dash(route)+trail+circle(x+120,y-80,8)+
        arm(x,y,1,a,b)+dot(x+u,y-v,warm,6)+
        text(x+105,221,t('肩角 ','Shoulder ')+deg(a))+
        text(x+105,249,t('肘角 ','Elbow ')+deg(b))+
        (stage===2?text(x+105,276,t('示例用时 ','Time ')+((i?3:2)*s).toFixed(2)+' s',mint):'');
    }).join('')+dash('M255 15V275')+
      row(313,t('两末端相距 ','Tip separation ')+mm(gap),warm);
  }

  function scatter(f,stage,i){
    const {points,centre,spread,offset}=readings(i);
    const at=([x,y])=>[149+54*x,165-54*y];
    const [x,y]=at(centre),n=Math.min(4,Math.floor(f*5)),[px,py]=at(points[n]);
    const phase=5*f-n;
    return row(26,t('橙色目标 · 白色落点 · 蓝色中心','Orange target · White hits · Blue centre'),ink,19)+
      circle(149,165,117,'#123552',muted)+circle(149,165,54,'none',muted,1)+
      dash('M26 165H272M149 43V287')+target(149,165)+line(149,165,x,y,warm,2)+
      circle(x,y,54*spread,'none',blue,2)+dot(x,y,blue,5)+
      line(x,y,x+(px-x)*phase,y+(py-y)*phase,mint,3)+
      points.map(p=>dot(...at(p),ink,4.5)).join('')+circle(px,py,10-phase*3,'none',mint,2)+
      pair(388,74,t('中心偏移','Centre offset'),mm(offset))+
      pair(388,151,t('最远点到中心','Max. from centre'),mm(spread),blue)+
      pair(388,228,t('第 '+(n+1)+' 点到中心','Hit '+(n+1)+' to centre'),mm(Math.hypot(px-x,py-y)/54),mint)+
      row(316,[t('偏离目标 · 散布小','Off target · Tight group'),t('中心对准 · 散布大','Centred · Wide spread'),t('中心对准 · 散布小','Centred · Tight group')][i],warm);
  }

  // Two original sliders represent playback itself. Retain their keyboard
  // increments and store intermediate frames separately for precise returns.
  const direct=stage=>{
    const p=parameter(stage);
    return {...p,format:v=>Number(v.toFixed(2))+p.unit};
  };
  const topics={
    types:{draw:types,parameter,notes:[['观察工具怎样随关节移动','Watch the tool move with the joint'],['比较圆弧与两段直线','Compare the arc with two straight moves'],['还需检查负载和安装空间','Check payload and installation space']]},
    joints:{draw:(f,stage,v)=>base.joints(v,stage),parameter:direct,linked:true,notes:[['肩角固定为零 · 观察末端圆弧','Fixed shoulder at zero · follow the tip'],['从上臂延长线逆时针量肘角','Measure from the upper arm extension'],['肘角固定为 60° · 转动肩部','Turn the shoulder with the elbow at 60°']]},
    reach:{draw:reach,parameter,notes:[['橙色为目标 · 绿色为末端轨迹','Orange target · green tip path'],['目标半径小于 40 毫米时无法到达','Targets inside 40 mm are out of reach'],['只判断位置 · 未检查工具方向','Position only · tool direction unchecked']]},
    inverse:{draw:inverse,parameter,notes:[['橙点沿两根连杆依次移动','Orange dot traces the two links'],['切换到远目标，检查有无解','Try the far target and check the reach'],['工具沿前臂安装 · 绿色箭头为方向','Green arrow follows the forearm']]},
    motion:{draw:motion,parameter:direct,linked:true,notes:[['比较相同路程比例下的两个末端','Compare equal fractions of each path'],['右侧肘部随肩角变化而移动','Watch the right elbow move'],['匀速示例 · 左侧全程 2 秒，右侧 3 秒','Constant path speeds · totals 2 s and 3 s']]},
    scatter:{draw:scatter,parameter,notes:[['逐点观察 · 统计量取全部五个落点','Inspect each hit · totals use all five'],['灰色内圈半径为 1 毫米','Grey inner ring radius = 1 mm'],['换向后应重新测量并比较中心','Repeat from the other direction']]}
  };
  for(const spec of Object.values(topics))spec.caption=stage=>t(...spec.notes[stage]);
  const shared=timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
  return {...shared,
    initial:id=>topics[id].linked?null:shared.initial(id),
    view(id,stage,frame){
      if(!topics[id].linked)return shared.view(id,stage,frame);
      const stride=shared.limit/10;
      let phase=frame.get()??Math.round((frame.target()-10)*stride);
      const tick=()=>10+phase/stride;
      frame.setTarget(tick());
      return shared.view(id,stage,{
        get:()=>phase,target:tick,
        setTarget:value=>{phase=Math.round((value-10)*stride)},
        set:n=>{phase=n;frame.set(n);frame.setTarget(tick())}
      });
    }
  };
}
