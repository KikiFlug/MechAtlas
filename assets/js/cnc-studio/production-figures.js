import {materialTools} from '../material-tools.js';
import {formingLabs} from '../forming-labs.js';
import {manufacturingLabs} from '../manufacturing-labs.js';
import {shaftLabs} from '../shaft-labs.js';

// Entries are [label in each language, drawing stage, physical setting].
// Settings use the units of the existing rod and machining labs.
const presets={
  branches:[['静止','At rest',0],['匀速','Steady',1],['加速','Speed up',2]],
  models:[['质点','Point',0],['刚体','Rigid',1]],
  'moment-arm':[['垂直','Normal',0],['沿杆','Axial',2]],
  supports:[['滚轮','Roller',0],['铰支','Pin',1],['固定端','Fixed',2]],
  'free-body':[['支座','Supports',0],['隔离','Isolate',1]],
  rotation:[['平动','Translation',0],['转动','Rotation',1]],
  newton:[['静止起步','From rest',0],['初速向左','Start left',2]],
  'work-power':[['4 s','4 s',0],['2 s','2 s',1]],
  families:[['密度','Density',0],['类别','Families',1],['处理状态','Treatment',2]],
  ferrous:[['片状','Flakes',0,0],['球状','Nodules',0,1]],
  selection:[5,15,25].map(v=>[v+' kN',v+' kN',0,v]),
  heat:[['初始','Start',0,0],['加热','Heat',0,1],['淬火','Quench',1,2],['回火','Temper',2,3]],
  casting:[['铸造','Casting',0,0],['锻造','Forging',0,1]],
  rolling:[['轧制','Rolling',0,0],['挤压','Extrusion',2,1]],
  powder:[['冲压','Stamp',0,0],['压制','Press',0,1],['烧结','Sinter',1,1],['孔隙','Pores',2,1]],
  welding:[['热影响区','Heat zone',0],['冷却','Cooling',1],['螺栓','Bolts',2]],
  route:[['毛坯','Blank',0,0],['粗车','Turn',1,1],['硬化','Harden',2,2],['磨削','Grind',0,3]],
  chip:[['切屑','Chip',0],['热源','Heat',1],['钝刃','Dull edge',2]],
  turning:[['300 转/分','300 rpm',0,300],['600 转/分','600 rpm',0,600],['切深','Depth',2,27]],
  motions:[['车削','Turning',0,0],['铣削','Milling',2,1]],
  holes:[['钻孔','Drill',0],['镗孔','Bore',1],['铰孔','Ream',2]],
  grinding:[150,300,450].map(v=>[(v/1000).toFixed(2)+' mm',(v/1000).toFixed(2)+' mm',1,v]),
  finish:[['深刀痕','Deep',0,0],['浅刀痕','Shallow',0,1],['接触','Seal',1,1],['储油','Oil',2,1]],
  planning:[['100 mm','100 mm',0,1000],['100.2 mm','100.2 mm',1,1002],['左端定位','Left datum',2,995]]
};
// A question starts on the illustrated condition even in mixed practice.
const examples={
  branches:[0,1,2],models:[0,1,1,1],supports:[0,1,2],'free-body':[0,1,1],rotation:[0,1,1,1],
  'moment-arm':[0,0,1],newton:[0,0,1],'work-power':[0,1,0],
  families:[0,1,2],ferrous:[0,1,0],selection:[1,1,1],heat:[1,2,3,3],casting:[0,0,1],
  rolling:[0,0,1],powder:[0,2,3,3],welding:[0,1,2,2],route:[0,1,2],chip:[0,1,2,1],
  turning:[1,1,2],motions:[0,0,1],holes:[0,1,2,2],grinding:[1,1,1,2],finish:[0,2,3,2],planning:[0,1,2,2]
};
const positions={'moment-arm':[0,100,100,50],couples:[50,100,0],'free-body':[0,50,50,50],supports:[25,50,85],balance:[50,50,75,25],friction:[60,60,100,0],kinematics:[35,50,50,76],
  'work-power':[100,100,100],selection:[100,100,100],grinding:[100,100,100],newton:[40,70,15]};
export function diagrams(course){
  function initial(id,q){
    return {value:examples[id]?.[q]??examples[id]?.[0]??0,frame:positions[id]?.[q]??positions[id]?.[0]??60};
  }
  function options(id,value,t,btn,view,q){
    if(view==='speak'&&!(q===0&&['turning','powder','motions','casting','route'].includes(id)))return '';
    return (presets[id]||[]).map(([zh,en],i)=>btn('variant-'+i,t(zh,en),'','aria-pressed="'+(value===i)+'"')).join('');
  }
  function draw(id,frame,value,t,view,q){
    const tools={...materialTools(t),t},f=frame/100;
    const [,,stage=0,setting]=presets[id]?.[value]||[];
    const step=view==='speak'&&q<3?q:stage;
    if(course==='mechanics')return mechanics(id,frame,stage,tools,view==='speak'?q:-1);
    const lab=course==='forming'?formingLabs(tools):manufacturingLabs(tools);
    if(id==='turning'&&view==='speak'&&q===1)return lab.topics.turning.draw(f,1,15);
    const followPreset=['heat','powder','rolling','route','motions','turning','casting'].includes(id);
    return lab.topics[id].draw(f,followPreset?stage:step,setting);
  }
  function progress(id,f){
    if(id==='moment-arm')return (10+f/10).toFixed(1)+' cm';
    if(id==='couples')return (f/5).toFixed(1)+' cm';
    if(id==='balance')return f+' cm';
    return f+'%';
  }
  return {initial,draw,options,progress,reading:(id,n,fallback,integer)=>integer(n,0,(presets[id]?.length||1)-1,fallback)};
}

function mechanics(id,frame,stage,tools,q){
  const {el,path,shaft,arrow,box,group,steel,end,dark,ice,warm,label,t}=tools;
  const f=frame/100;
  const title=str=>label(255,29,str,ice,20);
  const foot=str=>label(255,310,str,warm,20);
  const dash=d=>path(d,ice,1.5,'none','stroke-dasharray="5 6"');
  const load=(x,y,X,Y,c=warm)=>arrow(x,y,X,Y,c,4,11);
  const roller=(x,y,r)=>el(x,y,r,r,steel,ice,2)+el(x,y,r*.73,r*.73,end,ice)+el(x,y,r*.15,r*.15,dark,ice);
  const pin=x=>path('M'+x+' 146l-23 35h46Z',ice,2,end)+box(x-28,181,56,7,4);
  const wheels=pin(87)+roller(423,164,18)+box(396,183,54,7,4);
  const fade=(opacity,body)=>'<g opacity="'+opacity+'">'+body+'</g>';
  const vertical=(x,n)=>n?arrow(x,153+n,x,153,ice,4,Math.min(n,11)):'';
  switch(id){
    case 'slide':{
      const force=frame===3?'16 kN':frame===2?'15 kN':'F';
      return title(frame===3?t('滑台质量 500 kg','Slide mass 500 kg'):t('水平滑台','Horizontal slide'))+
        box(35,222,440,18)+box(155,130,200,54)+roller(188,203,19)+roller(322,203,19)+
        shaft(355,157,113,15)+load(145,157,40,157,ice)+load(357,157,frame===3?469:462,157,dark)+
        label(92,136,frame?'15 kN':t('阻力','Resistance'),ice,20)+label(409,136,force,warm,20)+
        (frame===2?load(196,90,310,90,ice)+label(253,70,'0.2 m/s',ice,20):'');
    }
    case 'moment-arm':{
      const d=10+f*10,x=61+18*d,axial=stage===2;
      return title(axial?t('沿杆施力','Axial force'):t('垂直施力','Perpendicular force'))+
        box(38,128,413,18)+pin(61)+dash('M61 193V255M'+x+' 151V255M61 244H'+x)+
        label((61+x)/2,228,d.toFixed(1)+' cm',ice,21)+
        (axial?path('M34 137H477',dark,2)+load(x,137,x-112,137,dark):load(x,68,x,120))+
        label(axial?x-55:x,axial?111:58,'100 N',warm,20)+
        foot(axial?t('力臂为零 · 0 N·m','Zero moment arm · 0 N·m'):'100 N × '+(d/100).toFixed(3)+' m = '+d.toFixed(1)+' N·m');
    }
    case 'couples':return shaftLabs(tools).couples.draw(frame/5);
    case 'supports':{
      const x=210;
      return title(t('约束与反力分量','Constraints and reactions'))+box(x,128,179,18)+
        fade(1-f,stage===0?roller(x,164,18)+box(x-27,183,54,7):stage===1?pin(x):box(x-26,76,26,126))+
        fade(f,vertical(x,87)+(stage?load(87,137,201,137,ice):'')+
          (stage===2?path('M278 111A70 70 0 0 0 217 66',warm,4)+load(232,68,214,65):''))+
        foot([t('法向反力','Normal reaction'),t('两个反力分量','Two reaction components'),t('反力与反力矩','Force and moment')][stage]);
    }
    case 'free-body':case 'balance':{
      const free=id==='free-body',right=free&&!stage?50:frame,x=87+3.36*right;
      return title(t('轻梁 · 跨度 1 m','Light beam · 1 m span'))+box(60,129,390,17)+
        label(x,60,'100 N',warm,20)+load(x,70,x,118)+
        (free&&!stage?fade(1-f,wheels):'')+
        fade(free&&!stage?f:1,vertical(87,100-right)+vertical(423,right)+
          label(87,282,(100-right)+' N',ice,20)+label(423,282,right+' N',ice,20))+
        (free?foot(stage?t('支座用反力代替','Replace supports with forces'):t('隔离研究对象','Isolate the beam')):
          foot(t('距左支座 ','From left ')+right+' cm'));
    }
    case 'friction':{
      const n=Math.round(f*50);
      return title(t('静止 · 最大静摩擦力 50 N','At rest · Static limit 50 N'))+box(48,218,410,18)+box(178,120,147,98,12)+
        (n?arrow(333,162,333+2*n,162,warm,4,Math.min(11,2*n))+arrow(175,211,175-2*n,211,ice,4,Math.min(11,2*n)):'')+
        label(399,132,n+' N',warm,20)+label(105,180,n+' N',ice,20)+foot(t('水平方向合力为零','Zero net horizontal force'));
    }
    case 'models':case 'rotation':{
      const wheel=id==='models',x=stage?255:120+260*f;
      const body=wheel?roller(x,159,87):box(x-83,149,166,20);
      return title(stage?t('绕固定轴转动','Fixed-axis rotation'):t('平动','Translation'))+
        (stage?group('translate(255 159) rotate('+360*f+')',wheel?roller(0,0,87):box(-86,-10,172,20))+
          group('translate(255 159) rotate('+360*f+')',el(72,0,7,7,warm)+load(72,0,72,58)+load(36,0,36,29,ice))+
          el(255,159,6,6,ice)+foot('v = ωr'):
          body+(wheel?el(x,159,8,8,warm):load(x-79,131,x-11,131,ice))+load(x+11,131,x+79,131)+
          foot(wheel?t('跟踪轮心','Track the centre'):t('各点速度相同','Equal velocities')));
    }
    case 'kinematics':{
      const x=76+360*f,y=226-640*f*(1-f),slope=640*(2*f-1)/360;
      return title(t('竖直位置与时间','Vertical position vs time'))+path('M76 44V226H462',ice,2)+
        path('M76 226Q256 -94 436 226',ice,3)+dash('M'+x+' 226V'+y)+
        path('M'+(x-32)+' '+(y-32*slope)+'l64 '+64*slope,warm,4)+el(x,y,6,6,warm)+
        label(52,59,'y',ice,20)+label(467,250,'t',ice,20)+foot(f===.5?'v = 0':f<.5?'v > 0':'v < 0');
    }
    case 'newton':{
      const time=2*f,u=stage?-2:0,mass=q===3?10:5,a=10/mass;
      const x=(stage?266:89)+65*(u*time+a*time*time/2),v=u+a*time;
      return title(t('质量 '+mass+' kg · 合力 10 N','Mass '+mass+' kg · Net force 10 N'))+path('M29 219H480',ice,3)+
        box(x-51,136,102,49)+roller(x-31,201,16)+roller(x+31,201,16)+load(x+60,161,x+128,161)+
        (v?arrow(x,94,x+30*v,94,ice,4,Math.min(11,Math.abs(v*30))):'')+
        label(x,74,'v = '+v.toFixed(2)+' m/s',ice,19)+foot('t = '+time.toFixed(2)+' s      a = '+a+' m/s²');
    }
    default:{
      const work=id==='work-power',time=stage===1?2:4,accelerating=!work&&stage===2;
      if(work&&q===2)return title(t('轴被锁定','Locked shaft'))+shaft(97,164,287,57)+box(67,72,25,184)+
        fade(.4+.6*f,path('M348 75C462 75 462 250 348 250',warm,4)+load(379,247,349,250))+foot('ω = 0     P = 0 W');
      // A load held at rest, or lifted at constant speed over 2 m.
      const descending=!work&&q===3;
      const h=descending?1-f:work||stage?accelerating?f*f:f:0,y=186-77*h;
      const length=work||stage||descending?41:14+27*f;
      return title(work?t('匀速提升 2 m','Lift 2 m at constant speed'):t('吊箱受力','Suspended load'))+
        box(172,y,166,49,9)+load(255,y-11,255,y-(accelerating?70:11+length),ice)+load(255,y+55,255,y+55+length)+
        label(305,y-28,accelerating?'T > W':'T = W',ice,19,'start')+
        (work?foot('100 N × '+(2*h).toFixed(2)+' m     P = '+200/time+' W'):
          foot(descending?t('匀速下降','Steady descent'):accelerating?t('向上加速','Accelerating upwards'):stage?t('匀速上升','Constant speed'):t('拉力与重力平衡','Tension balances weight')));
    }
  }
}
