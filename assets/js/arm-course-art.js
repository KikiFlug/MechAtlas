import {positioningLabs,mountMotion} from './positioning-labs.js';
import {armLabs} from './arm-labs.js';
export {bracket} from './arm-labs.js';

// Rigid planar arm. Joint 1 is measured from +X, joint 2 from link 1.
const rad=Math.PI/180;
export function armPose(q1,q2){
  const elbow=[120*Math.cos(q1*rad),120*Math.sin(q1*rad)];
  const tip=[elbow[0]+80*Math.cos((q1+q2)*rad),elbow[1]+80*Math.sin((q1+q2)*rad)];
  return {elbow,tip,error:Math.hypot(tip[0]-120,tip[1]-80)};
}
export function shaftChecks(d){
  // N, mm and MPa. The fixed length, torque and material follow the notes.
  const mass=7850*Math.PI*(d/1000)**2*.5/4;
  const stress=16*100000/(Math.PI*d**3);
  const twist=32*100000*500/(Math.PI*80000*d**4)/rad;
  return {mass,stress,twist,allowed:stress<=60&&twist<=1};
}
export function armCourseArt({el,path,arrow,group,box,shaft,ice,warm,steel,end,dark,copper,label,t}){
  const positions=n=>Array.from({length:n},(_,i)=>{
    const r=Math.floor(i/(n/2));
    return [500+(i%(n/2)-(n/2-1)/2)*(n===6?310:236)+(r?-19:19),r*234+132+(i%2?11:-11)];
  });
  const ink='#deefff',blue='#20557a',highlight='#79e3d5';
  const grid=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const move=(x,y,k,body)=>group('translate('+x+' '+y+') scale('+k+')',body);
  const rect=(x,y,w,h,f=end,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,.7,f);
  const circle=(x,y,r,f='none',c=ice,w=.8)=>el(x,y,r,r,f,c,w);
  const dot=(x,y,c=warm,r=1.65)=>circle(x,y,r,c,dark,.45);
  const vec=(x,y,u,v,c=warm)=>arrow(x,y,u,v,c,1.35,3.6);
  const tag=(x,y,s,c=ink,n=4.7)=>label(x,y,s,c,n);
  const dashed=(d,c=ice)=>path(d,c,.65,'none','stroke-dasharray="2 1.8"');
  const target=(x,y,r=5)=>circle(x,y,r,'none',warm,.8)+path('M'+(x-r-2)+' '+y+'h'+(2*r+4)+'M'+x+' '+(y-r-2)+'v'+(2*r+4),warm,.65);
  const link=(x,y,u,v,f)=>group('translate('+x+' '+y+') rotate('+Math.atan2(v-y,u-x)/rad+')',
    rect(0,-3.5,Math.hypot(u-x,v-y),7,f,ink)+path('M1 -2.6H'+(Math.hypot(u-x,v-y)-1),ink,.5));
  const hub=(x,y)=>circle(x,y,5.2,end,ink)+circle(x,y,3.6,steel,dark)+circle(x,y,1.7,dark,warm,.5);
  const altShoulder=2*Math.atan2(80,120)/rad;
  function arm(a,b,mark=true){
    const pose=armPose(a,b);
    const [u,v]=pose.elbow,[x,y]=pose.tip;
    const ex=14+u*.36,ey=54-v*.36,tx=14+x*.36,ty=54-y*.36;
    return box(4,60,20,4,2)+rect(10,52,8,8,steel)+link(14,54,ex,ey,steel)+link(ex,ey,tx,ty,copper)+
      hub(14,54)+hub(ex,ey)+circle(tx,ty,3.2,steel,ink)+dot(tx,ty,dark,1.3)+(mark?target(57.2,25.2):'');
  }
  function deviation(angle,zoom=.8){
    const inset=armPose(0,angle);
    return arm(0,angle)+dashed('M62 21L74 13M62 29L74 36')+
      circle(83,24,14,dark,ice)+target(83,24,6)+dot(83+(inset.tip[0]-120)*zoom,24-(inset.tip[1]-80)*zoom,ice,2.2);
  }
  const triangle=path('M13 55H79V11Z',ice,1.2,'#133752')+path('M72 55V48H79',ice,.8)+
    path('M13 55L79 11',warm,2)+dot(13,55)+target(79,11);
  const halfInterval=path('M10 40H90',ice,.9)+grid(11,j=>path('M'+(10+8*j)+' 40v3',ice,.6))+
    rect(10,28,40,8,blue,ice)+vec(30,11,30,26)+dashed('M'+(10+8*(Math.sqrt(20800)-140))+' 28V54',warm)+dot(30,32);
  const axes=path('M11 8V56H94',ice,.9);
  const pts=[[16,44],[34,28],[52,32],[70,12],[88,14]];
  // Equally spaced x coordinates. Regress the ordinate, never the horizontal deviation.
  const mean=pts.reduce((s,p)=>s+p[1],0)/pts.length;
  const slope=pts.reduce((s,[x,y])=>s+(x-52)*(y-mean),0)/pts.reduce((s,[x])=>s+(x-52)**2,0);
  const line=x=>mean+slope*(x-52);
  const fit=i=>axes+(i?path('M16 '+line(16)+'L88 '+line(88),ice,1.4)+
    pts.map(([x,y])=>path('M'+x+' '+y+'V'+line(x),warm,.95)).join(''):path('M'+pts.join('L'),ice,1.4))+
    pts.map(([x,y])=>dot(x,y,warm,2.1)).join('');
  const diameter=d=>shaft(15,35,59,d*.61)+path('M76 '+(35-d*.61)+'h17M76 '+(35+d*.61)+'h17',ice,.7)+
    vec(88,35,88,36-d*.61)+vec(88,35,88,34+d*.61);
  function checks(d,full=false){
    const {stress,twist}=shaftChecks(d);
    return [[stress,60,'MPa'],[twist,1,'°']].map(([v,max,unit],j)=>{
      const y=18+j*30;
      return rect(6,y,88,7,dark)+rect(6,y,25*v/max,7,v>max?copper:blue)+
        path('M31 '+(y-2)+'v11',ink,.8)+(full?tag(50,y-4,(j?t('扭角 ','Twist '):t('剪应力 ','Shear '))+v.toFixed(j?2:1)+' / '+max+' '+unit,ink,4.8)+
        tag(50,y+14,v>max?t('超限','Over limit'):t('通过','Pass'),v>max?warm:highlight,4):'');
    }).join('');
  }
  const rail=box(12,13,72,7,3)+rect(50,13,12,12,steel)+rect(53,24,6,22,copper)+
    path('M51 56V46H61V56',ice,2)+vec(20,28,44,28)+vec(69,26,69,49);
  const reach=r=>circle(43,35,29,'#1c4867')+circle(43,35,5.8,dark)+path('M43 35H'+(43+r*.145),ink,.8)+
    dot(43,35,ink,1)+target(43+r*.145,35,3.4);
  const joints=q=>dashed('M57.2 54H90M86 54A28.8 28.8 0 0 0 32.26 39.6')+arm(0,q,false);
  const inverse=i=>i===2?arm(0,0,false)+target(93.2,54):arm(i?altShoulder:0,i?-90:90);
  function motion(i){
    const points=Array.from({length:7},(_,j)=>i?[86-28.8*j/6,54-28.8*j/6]:[57.2+28.8*Math.cos(j*Math.PI/12),54-28.8*Math.sin(j*Math.PI/12)]);
    return arm(0,90,false)+path('M'+points.join('L'),ice,.9)+points.map(([x,y])=>dot(x,y)).join('');
  }
  const scatter=i=>circle(50,34,26,'#123552')+circle(50,34,17,'none',ice,.5)+target(50,34,7)+
    [[-2,-1],[1,3],[2,-2],[-1,1],[0,-1]].map(([x,y])=>dot(50+(i===0?14:0)+x*(i===1?6:1.6),34+y*(i===1?6:1.6),ink,1.35)).join('');
  const belt=path('M16 45H84A8 8 0 0 1 84 61H16A8 8 0 0 1 16 45Z',ink,1.3,blue)+
    [16,84].map(x=>circle(x,53,6,steel)+dot(x,53,dark)).join('')+vec(34,53,62,53);
  const packageAt=x=>box(x,31,16,13,3);
  const detector=rect(41,5,12,11,steel)+rect(44,16,6,3,copper);
  const devices=i=>belt+detector+path('M47 19V'+(i?29:44),warm,1.6)+packageAt(i?39:16);
  const architecture=belt+packageAt(45)+move(12,-3,.64,arm(0,90,false))+rect(74,9,16,12,end)+
    rect(66,25,8,6,steel)+path('M70 31V44',warm,1)+dashed('M74 15H54M70 25V18H74')+vec(93,32,93,45);
  const gears=n=>shaft(6,32,86,4)+rect(27,11,45,40,end)+
    circle(35,19,2,steel)+circle(64,43,2,steel)+tag(50,34,n+' : 1',warm,7)+
    vec(8,19,22,19)+vec(78,19,92,19)+rect(9,56,82,4,dark)+rect(9,56,82*n/12,4,copper,warm);
  const encoder=v=>circle(49,34,27,end)+grid(36,j=>group('rotate('+j*10+' 49 34)',path('M49 8v'+(j%3?3:6),ice,1)))+
    group('rotate('+(-v)+' 49 34)',vec(49,34,72,34))+hub(49,34)+path('M78 34h10',warm,1.4);
  const block=x=>rect(x,25,18,16,end);
  const logic=i=>block(6)+block(41)+block(76)+vec(25,33,39,33)+vec(60,33,74,33)+
    (i?path('M85 41V57H15V48',ice,1.1)+vec(15,52,15,42,ice):'');
  function interfaces(i){
    if(!i)return shaft(7,30,34,9)+shaft(55,40,34,9)+dashed('M3 30H96M3 40H96');
    if(i===1)return rect(7,20,24,30,steel)+rect(70,20,24,30,steel)+path('M31 28H69M31 42H69',ice,1.3)+[19,82].map(x=>tag(x,30,'+',dark,7)+tag(x,45,'−',dark,7)).join('');
    return rect(5,20,33,28,end)+tag(21,37,'rpm')+vec(39,34,59,34)+rect(61,20,34,28,end)+tag(78,37,'rad/s');
  }
  const cases=[[89,2.3],[88,1.8],[89,1.8]];
  const verify=i=>deviation(cases[i][0],3)+rect(65,46,32,10,end)+tag(81,53,cases[i][1].toFixed(1)+' s');
  const fault=i=>belt+packageAt(65)+detector+(i?path('M42 24l10 10m0 -10l-10 10',warm,2):path('M47 19V44',warm,1.5));
  const icons={approx:triangle,error:deviation(80),bisect:halfInterval,fit:fit(0),objective:diameter(22),limits:checks(22),
    types:arm(32,24,false),joints:joints(45),reach:reach(144),inverse:inverse(1),motion:motion(0),scatter:scatter(0),
    architecture,matching:gears(3),devices:devices(1),scaling:encoder(50),logic:logic(1),interfaces:interfaces(0),verify:verify(0),fault:fault(1)};
  const labs=armLabs({el,path,arrow,group,ice,warm,steel,end,dark,copper,label,t,armPose,architecture});
  const views=positioningLabs({el,path,arrow,group,ice,warm,steel,end,dark,copper,label,t,armPose,cases});
  const initial={approx:12,error:11,objective:14,limits:14,joints:16,reach:17,matching:12,scaling:15};
  for(const [key,lab] of Object.entries(labs))initial[key]=lab.initial;
  function parameter(id,stage=0){
    if(labs[id])return labs[id];
    const options={
      approx:[t('整数','Whole'),t('一位小数','1 decimal'),t('两位小数','2 decimals')],
      fit:[t('插值','Interpolate'),t('拟合','Fit')],
      types:[t('关节式','Articulated'),t('直角坐标式','Cartesian')],
      inverse:[t('构型一','Pose 1'),t('构型二','Pose 2'),t('移远目标','Far target')],
      scatter:[t('紧密偏移','Offset'),t('分散','Scattered'),t('紧密居中','Centred')],
      devices:[t('未遮挡','Clear'),t('遮挡','Blocked')],
      logic:[t('动作顺序','Sequence'),t('速度反馈','Speed loop')],
      interfaces:[t('机械','Mechanical'),t('电气','Electrical'),t('信息','Data')],
      verify:[t('试验一','Test 1'),t('试验二','Test 2'),t('试验三','Test 3')],
      fault:[t('正常等待','Waiting'),t('检测故障','Sensor fault')]
    }[id];
    if(options)return {name:t('比较图示','Compare views'),options};
    const slider={
      error:[t('肘角偏差','Elbow angle error'),0,1,'°'],
      objective:[t('实心轴直径','Shaft diameter'),18,1,' mm'],
      limits:[t('实心轴直径','Shaft diameter'),18,1,' mm'],
      joints:stage===2?[t('肩关节角','Shoulder angle'),0,6,'°']:[t('肘关节角','Elbow angle'),0,15,'°'],
      reach:[t('目标距离','Target distance'),stage===2?150:0,[25,8,10][stage],' mm'],
      matching:[t('减速比','Reduction ratio'),2,1,' : 1'],
      scaling:[t('关节计数','Joint counts'),0,180,'']
    }[id];
    if(slider)return {name:slider[0],min:slider[1],step:slider[2],unit:slider[3]};
  }
  function drawing(id,position,stage=0,term,quiz=false){
    if(term&&Object.hasOwn(views,id)){
      stage=0;
      position=initial[id]??10;
    }
    const i=position-10,p=parameter(id,stage),v=p&&!p.options?p.min+i*p.step:0;
    const steps=body=>'<g data-arm-steps="">'+body+'</g>';
    if(id==='motion')return steps(labs.motion.draw(v));
    if(labs[id])return labs[id].draw(v);
    if(id==='joints')return steps(views.joints(v,stage));
    if(Object.hasOwn(views,id))return views[id](p.options?i:v,stage,quiz);
    let body=icons[id],top='',caption='';
    switch(id){
      case 'approx':{
        const d=Math.hypot(120,80),r=d.toFixed(i);
        body+=tag(45,63,'120 mm')+tag(91,34,'80 mm')+tag(33,23,r+' mm',warm);
        caption=t('绝对误差 ','Absolute error ')+Math.abs(d-Number(r)).toFixed(4)+' mm';break;
      }
      case 'fit':
        body=fit(i)+tag(20,6,t('读数','Reading'))+tag(86,64,t('输入','Input'));
        top=t('五个示例读数','Five sample readings');
        caption=i?t('竖线表示拟合残差','Vertical gaps show residuals'):t('折线经过全部节点','The line joins all data points');break;
      case 'objective':
        body=diameter(v);top=t('长 500 mm · 密度 7850 kg/m³','Length 500 mm · density 7850 kg/m³');
        caption='Ø'+v+' mm · '+t('质量 ','Mass ')+shaftChecks(v).mass.toFixed(3)+' kg';break;
      case 'limits':
        body=checks(v,true);top=t('纯扭转 · 转矩 100 N·m','Pure torsion · torque 100 N·m');
        caption='Ø'+v+' mm · '+(shaftChecks(v).allowed?t('两项通过','Both limits met'):t('不满足约束','Outside limits'));break;
      case 'types':
        body=i?rail:arm(28,14,false);
        caption=i?t('直线轴沿导轨移动','Linear axes follow guides'):t('转动关节带动连杆','Rotary joints move links');break;
      case 'matching':
        body=gears(v)+tag(50,66,t('输出转矩','Output torque'),ink,4);top=t('输入 1200 rpm · 2 N·m · 效率 90%','Input 1200 rpm · 2 N·m · efficiency 90%');
        caption=t('输出 ','Output ')+(1200/v).toFixed(1)+' rpm · '+(1.8*v).toFixed(1)+' N·m';break;
      case 'devices':
        body=devices(i);caption=i?t('工件挡住光束','Part blocks the beam'):t('光束畅通','Beam clear');break;
      case 'scaling':
        body=encoder(v/10);top=t('每转 3600 次 · 从右向逆时针计','3600 counts/turn · CCW from right');
        caption=v+t(' 次计数',' counts')+' → '+v/10+'°';break;
      case 'logic':
        body=logic(i)+(i?[t('比较','Error'),t('驱动','Drive'),t('测量','Read')]:[t('等待','Wait'),t('移动','Move'),t('停止','Stop')])
          .map((a,j)=>tag(15+35*j,34.5,a,ink,4.3)).join('');
        caption=i?t('测量值返回比较环节','Measured speed returns for comparison'):t('事件触发下一步','An event triggers the next step');break;
      case 'interfaces':
        body=interfaces(i);
        caption=[t('检查两轴中心线','Check shaft alignment'),t('核对电压和极性','Check voltage and polarity'),t('换算单位后再比较','Convert units before comparing')][i];break;
      case 'fault':
        body=fault(i);caption=i?t('信号异常 · 状态待核查','Signal fault · state unknown'):t('光束未被遮挡','Beam clear');break;
    }
    return (top?label(255,21,top,ink,18):'')+move(55,24,4,body)+label(255,317,caption,ice,19);
  }
  return {positions,icons,parameter,initial,drawing,mountMotion};
}

