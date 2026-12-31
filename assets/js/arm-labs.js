// A scalar distance estimate, two geometric paths and a separate timing budget.
export function bracket(step){
  let lo=140,hi=150;
  for(let k=0;k<step;k++){
    const mid=(lo+hi)/2;
    if(mid*mid>20800)hi=mid;else lo=mid;
  }
  const mid=(lo+hi)/2;
  return {lo,hi,mid,bound:(hi-lo)/2,error:Math.abs(mid-Math.sqrt(20800))};
}

// Compare equal fractions of each path, without assuming a particular time law.
export function pathAngles(percent){
  const s=percent/100,x=200-80*s,y=80*s;
  const cos=(x*x+y*y-120**2-80**2)/(2*120*80);
  const elbow=Math.acos(Math.min(1,Math.max(-1,cos)));
  const shoulder=Math.atan2(y,x)-Math.atan2(80*Math.sin(elbow),120+80*cos);
  return [[0,90*s],[shoulder*180/Math.PI,elbow*180/Math.PI]];
}

export function timing(delay){
  const control=100,move=1700,limit=2000;
  const total=delay+control+move;
  return {delay,control,move,limit,total,margin:limit-total};
}

export function armLabs({el,path,arrow,group,ice,warm,steel,end,dark,copper,label,t,armPose,architecture}){
  const text=(x,y,str,c=ice,n=19)=>label(x,y,str,c,n);
  const dot=(x,y,r,f,c=dark)=>el(x,y,r,r,f,c,1.6);
  const bar=(x,y,w,h,f)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',dark,1,f);
  const dash=(d,c=ice)=>path(d,c,1.6,'none','stroke-dasharray="5 5"');
  const num=v=>Number(v.toFixed(5));
  function bisect(step){
    const {lo,hi,mid,bound,error}=bracket(step);
    const x=v=>55+40*(v-140);
    const root=55+400*(Math.sqrt(20800)-lo)/(hi-lo);
    // Top scale is fixed. The lower scale always spans the current bracket.
    return text(255,26,t('目标距离','Target distance')+' · r² = 20 800 mm²')+
      path('M55 65H455',ice,2)+bar(x(lo),56,x(hi)-x(lo),18,copper)+
      path('M'+x(lo)+' 56V74M'+x(hi)+' 56V74',warm,1.6)+
      text(55,50,'140')+text(455,50,'150')+
      dash('M'+x(lo)+' 76L55 111M'+x(hi)+' 76L455 111')+
      bar(55,113,400,22,end)+dot(255,124,6,warm)+
      arrow(255,161,255,138,warm,2,8)+text(255,189,t('中点 ','Midpoint ')+mid+' mm',warm)+
      path('M'+root+' 105V143',ice,3)+
      text(86,164,lo+'')+text(424,164,hi+'')+
      text(255,222,t('蓝线为真值','Blue line = root')+' ≈ 144.22205 mm')+
      text(255,264,t('绝对误差 ','Absolute error ')+num(error)+' mm',warm,21)+
      text(255,301,t('误差上界 ','Error bound ')+bound+' mm');
  }

  function motion(percent){
    const angles=pathAngles(percent),poses=angles.map(pair=>armPose(...pair));
    const [a,b]=poses.map(p=>p.tip);
    const gap=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const link=(x,y,u,v,f)=>group('translate('+x+' '+y+') rotate('+Math.atan2(v-y,u-x)*180/Math.PI+')',
      bar(0,-6,Math.hypot(u-x,v-y),12,f));
    const degrees=v=>Number(v.toFixed(1))+'°';
    return poses.map(({elbow:[x,y],tip:[u,v]},j)=>{
      const [q1,q2]=angles[j];
      return group('translate('+(23+254*j)+' 0)',
        text(105,29,j?t('协调两轴','Both joints'):t('固定肩部','Fixed shoulder'))+
        path('M0 162H210',ice,1)+dash(j?'M200 162L120 82':'M200 162A80 80 0 0 0 120 82')+
        dot(120,82,9,'none',ice)+dot(200,162,7,'none',ice)+
        link(0,162,x,162-y,steel)+link(x,162-y,u,162-v,copper)+
        dot(0,162,10,end,ice)+dot(x,162-y,10,end,ice)+dot(x,162-y,4,steel)+
        dot(u,162-v,7,warm)+text(105,219,t('肩角 ','Shoulder ')+degrees(q1))+
        text(105,249,t('肘角 ','Elbow ')+degrees(q2)));
    }).join('')+dash('M255 16V258')+
      text(255,305,t('两末端相距 ','Tip separation ')+gap.toFixed(2)+' mm',warm,21);
  }

  function budget(delay){
    const {control,move,limit,total,margin}=timing(delay);
    const x=v=>25+v*.2;
    return group('translate(10 13) scale(2.14)',architecture)+
      text(363,38,t('检测 ','Detection ')+delay+' ms',warm)+
      text(363,80,t('控制 ','Control ')+control+' ms')+
      text(363,122,t('动作 ','Motion ')+move+' ms')+
      bar(x(0),191,delay*.2,30,copper)+bar(x(delay),191,control*.2,30,steel)+
      bar(x(delay+control),191,move*.2,30,end)+
      text(x(limit),171,limit+' ms')+dash('M'+x(limit)+' 178V234',warm)+
      path('M'+x(total)+' 190V225',ice,3)+
      text(255,264,t('总用时 ','Total ')+total+' ms')+
      text(255,303,(margin<0?t('超时 ','Over by '):t('时间余量 ','Time left '))+Math.abs(margin)+' ms',warm,21);
  }
  return {
    bisect:{initial:12,get name(){return t('对半次数','Halving steps')},min:0,step:1,unit:'',draw:bisect},
    motion:{initial:15,get name(){return t('路径进度','Path progress')},min:0,step:10,unit:'%',draw:motion},
    architecture:{initial:14,get name(){return t('检测延迟','Detection delay')},min:0,step:50,unit:' ms',draw:budget}
  };
}
