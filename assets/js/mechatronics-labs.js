import {timedFigures} from './timed-figure.js?v=drawing-1';
import {timing} from './arm-labs.js';
import {armPose} from './arm-course-art.js?v=positioning-1';

const clamp=x=>Math.max(0,Math.min(1,x));
export function reducer(ratio){
  const speed=1200/ratio,torque=2*ratio*.9;
  return {speed,torque,omega:speed*Math.PI/30,power:torque*speed*Math.PI/30};
}
// Four sampling intervals. Frequencies differing by four cycles per window
// have identical values at all five sample instants.
export const signal=(f,cycles,counts)=>counts/10+12*Math.sin(2*Math.PI*cycles*f);
export function trial(index){
  const [angle,time]=[[89,2.30],[88,1.80],[89,1.80]][index];
  const distance=armPose(0,angle).error;
  return {angle,time,distance,positionOK:distance<=2,timeOK:time<=2};
}

export function mechatronicsLabs({t,label,el,path,arrow,group,shaft,ice,warm,steel,copper,end,dark},parameter){
  const ink='#e3f4ff',muted='#85abc2',mint='#81e0c9',wash='#194463';
  const text=(x,y,s,c=ink,n=18)=>label(x,y,s,c,n);
  const row=(y,s,c=ink,n=20)=>text(255,y,s,c,n);
  const line=(x,y,u,v,c=ice,w=2)=>path('M'+x+' '+y+'L'+u+' '+v,c,w);
  const dash=(d,c=muted)=>path(d,c,1.6,'none','stroke-dasharray="5 5"');
  const rect=(x,y,w,h,fill,edge=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',edge,1,fill);
  const dot=(x,y,c=warm,r=6)=>el(x,y,r,r,c,dark,1.8);
  const ring=(x,y,r,fill=dark,c=ice)=>el(x,y,r,r,fill,c,1.8);
  const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const pair=(x,y,k,v,c=warm)=>text(x,y,k)+text(x,y+30,v,c,21);
  const rpm=v=>Number(v.toFixed(1))+t(' 转/分',' rpm');
  const deg=v=>Number(v.toFixed(2))+'°';
  const spin=(x,y,q,body)=>group('rotate('+(-q)+' '+x+' '+y+')',body);

  function dial(x,y,r,angle,color){
    return ring(x,y,r,end)+ring(x,y,r-7,dark,muted)+
      each(36,j=>spin(x,y,j*10,line(x+r-8,y,x+r-(j%3?13:18),y,j%3?muted:ice,1.5)))+
      spin(x,y,angle,arrow(x,y,x+r-18,y,color,3.5,9))+dot(x,y,steel,7);
  }
  function gripper(x,y,close,part){
    const gap=50-24*close;
    return rect(x-11,y-30,22,30,steel)+rect(x-66,y,132,22,end)+
      rect(x-gap-10,y+22,10,50,copper)+rect(x+gap,y+22,10,50,copper)+
      (part?rect(x-26,y+37,52,39,steel):'');
  }

  function architecture(f,stage,delay){
    const {control,move,limit,total,margin}=timing(delay);
    const now=f*total,progress=clamp((now-delay-control)/move);
    const at=ms=>26+ms*.198;
    const active=now<delay?0:now<delay+control?1:2;
    const parts=[[t('检测','Detect'),delay],[t('控制','Control'),control],[t('动作','Move'),move]];
    const lift=clamp((progress-.4)/.6)*18;
    return row(26,t('顺序计时','Sequential timing')+'   ·   '+Math.round(now)+' / '+total+' ms',ice)+
      rect(45,80,95,21,end)+rect(64,94,13,13,steel)+rect(107,94,13,13,steel)+
      line(70,107,70,149,active===0?warm:ice,3)+rect(45,149,94,10,steel)+
      arrow(145,101,190,101,muted)+rect(196,76,99,50,active===1?wash:dark)+
      each(4,i=>dot(211+23*i,101,active>=1?mint:muted,5))+
      arrow(301,101,342,101,muted)+gripper(407,88-lift,clamp(progress/.4),true)+
      parts.map(([name,value],j)=>text([85,245,410][j],188,name+' '+value+' ms',j===active?warm:ink)).join('')+
      rect(26,209,456,18,dark,muted)+
      (delay?rect(26,209,delay*.198,18,copper):'')+
      rect(at(delay),209,control*.198,18,steel)+rect(at(delay+control),209,move*.198,18,wash)+
      line(at(limit),200,at(limit),239,ice,2)+text(at(limit),260,limit+' ms',ice)+
      dot(at(now),218,warm,7)+row(305,(margin<0?t('超时 ','Over by '):t('时间余量 ','Time left '))+Math.abs(margin)+' ms',margin<0?warm:mint);
  }

  function matching(f,stage,ratio){
    const {speed,torque,power}=reducer(ratio);
    return row(25,t('减速比 ','Ratio ')+ratio+' : 1    ·    '+t('效率 90%','90% efficiency'),ice)+
      dial(112,123,69,720*f,ice)+dial(398,123,69,720*f/ratio,warm)+
      arrow(199,123,310,123,muted,3,10)+text(255,105,t('转速 ÷ ','Speed ÷ ')+ratio,ice,17)+text(255,155,t('转矩 × ','Torque × ')+Number((ratio*.9).toFixed(1)),warm,17)+
      pair(112,222,rpm(1200),'2 N·m',ice)+pair(398,222,rpm(speed),torque.toFixed(1)+' N·m')+
      row(305,stage===1?(2*1200*Math.PI/30).toFixed(1)+' W   →   '+power.toFixed(1)+' W':
        stage===2?t('输出转速 ','Output speed ')+rpm(speed):
        t('输入转数 ','Input turns ')+(2*f).toFixed(2)+'    ·    '+t('输出 ','Output ')+(2*f/ratio).toFixed(2),mint);
  }

  function detector(f,blocked,broken=false,waiting=false){
    const hit=blocked?131:74;
    return rect(36,132,190,17,end)+each(5,j=>ring(54+j*38,141,7,steel,muted))+
      rect(115,55,32,30,steel)+rect(122,85,18,8,copper)+
      (waiting?'':rect(hit-23,102,46,30,steel))+
      (broken?path('M120 94l22 22m0 -22l-22 22',warm,4):
        line(131,93,131,blocked?102:132,blocked?warm:mint,3))+
      dash('M147 70H205V90H228')+dot(147+58*clamp(101*f/58)+23*clamp((f*101-78)/23),70+20*clamp((101*f-58)/20),broken?warm:ice);
  }
  function devices(f,stage,blocked){
    const state=blocked?t('光束被挡','Beam blocked'):t('光束畅通','Beam clear');
    const c=blocked?warm:mint;
    let display;
    if(stage===0){
      display=rect(297,78,150,60,dark)+dot(325,108,c,10)+text(390,115,blocked?'1':'0',c,26)+
        text(372,188,t('开关量','Binary output'));
    }else if(stage===1){
      display=dial(369,122,64,f*90,ice)+text(369,218,t('编码器 ','Encoder ')+deg(90*f));
    }else{
      display=gripper(367,86,blocked?f:0,blocked)+text(367,205,blocked?t('驱动夹爪','Move jaws'):t('等待','Wait'));
    }
    return row(26,t('光电传感器','Photoelectric sensor'),ice)+detector(f,blocked)+
      text(131,188,state,c)+dash('M254 52V232')+display+
      row(292,[t('遮挡时输出 1','Blocked gives 1'),t('开关量无法给出角度','A binary signal gives no angle'),
        t('执行器把能量变成运动','The actuator turns energy into motion')][stage],warm);
  }

  function scaling(f,stage,counts){
    const n=Math.round(f*counts),angle=n/10,final=counts/10;
    const title=row(25,t('每转 3600 次计数','3,600 counts per turn')+'   ·   0.1°',ice);
    if(stage===2){
      const x=s=>40+430*s,y=(s,k)=>139-5*(signal(s,k,counts)-final);
      const curve=(k,c)=>path('M'+Array.from({length:201},(_,i)=>[x(i/200),y(i/200,k)]).join('L'),c,2.4);
      return title+dash('M40 139H470')+curve(5,ice)+curve(1,warm)+
        each(5,i=>dot(x(i/4),y(i/4,5),ink,6))+line(x(f),58,x(f),217,muted)+
        dot(x(f),y(f,5),ice)+dot(x(f),y(f,1),warm,4)+
        text(130,247,t('5 周期','5 cycles')+' · '+deg(signal(f,5,counts)),ice)+
        text(380,247,t('1 周期','1 cycle')+' · '+deg(signal(f,1,counts)),warm)+
        row(306,t('共同基准 ','Reference ')+deg(final)+'    ·    '+t('白点为采样值','White samples'));
    }
    return title+dial(141,152,103,angle,warm)+text(266,158,'0°',ice)+
      (stage===1?spin(141,152,angle+2,line(141,152,225,152,mint,2)):'')+
      pair(383,77,t('当前计数','Count'),n,ice)+pair(383,150,t('换算角','Reading'),deg(angle))+
      (stage===1?pair(383,222,t('实际角示例','Actual angle'),deg(angle+2),mint):
        text(383,229,t('逆时针为正','CCW positive'),mint))+
      row(308,t('选定计数 ','Selected ')+counts+' × 0.1° = '+deg(final),warm);
  }

  function logic(f,stage,feedback){
    const block=(x,y,name,active)=>rect(x-58,y-25,116,50,active?wash:dark,active?warm:muted)+
      text(x,y+6,name,active?warm:ink);
    if(!feedback){
      const s=clamp((f-.2)/.6),active=f<.2?0:f<.8?1:2;
      return row(27,t('到位信号触发动作','Part detection triggers motion'),ice)+
        arrow(144,86,194,86)+arrow(316,86,366,86)+
        [t('等待','Wait'),t('移动','Move'),t('停止','Stop')].map((v,i)=>block(84+171*i,86,v,active===i)).join('')+
        line(54,187,456,187,muted,7)+rect(42+378*s,162,48,49,steel)+
        dash('M444 136V226')+line(45,242,465,242,muted,1)+dot(45+420*f,242,mint)+
        row(297,stage===2?t('顺序决定何时动作','Sequence sets the active step'):t('触发动作 ≠ 调节速度','Triggering a move ≠ speed control'),warm);
    }
    const actual=Math.round(540+60*f),target=600;
    const names=[t('比较','Compare'),t('驱动','Drive'),t('测速','Measure')];
    return row(28,t('目标 ','Target ')+rpm(target)+'   ·   '+t('实测 ','Actual ')+rpm(actual),ice)+
      arrow(144,102,194,102)+arrow(316,102,366,102)+
      names.map((v,i)=>block(84+171*i,102,v,i===Math.min(2,Math.floor(f*3)))).join('')+
      path('M426 128V211H84V145',mint,2)+arrow(84,145,84,129,mint)+
      dot(426-342*f,211,mint,7)+text(255,192,t('测量值返回','Speed feedback'),mint)+
      row(268,t('偏差 ','Error ')+rpm(target-actual),warm)+
      row(310,stage===2?t('移动阶段内调速','Regulate speed during the move'):t('目标减去实测值','Target minus measured speed'),ink,18);
  }

  function interfaces(f,stage,i){
    if(!i){
      const dy=40*(1-f);
      return row(27,t('机械接口 · 同轴度','Mechanical interface · alignment'),ice)+
        shaft(37,146,167,40)+shaft(296,146+dy,167,40)+
        dash('M17 146H488')+dash('M240 '+(146+dy)+'H488',warm)+
        line(250,146,250,146+dy,warm,3)+
        row(268,dy?t('两条轴线有偏移','Shaft axes are offset'):t('轴线重合','Axes aligned'),warm)+
        row(310,t('还需检查尺寸和连接方式','Also check dimensions and coupling'),ink,18);
    }
    if(i===1){
      return row(27,t('电气接口 · 示例额定值','Electrical interface · example ratings'),ice)+
        [93,417].map((x,j)=>rect(x-60,75,120,138,end)+text(x,111,j?t('输入','Input'):t('输出','Output'))+
          text(x,150,'24 V',ink,23)+text(x,187,'+   −',ice,22)).join('')+
        dash('M165 143H345')+ring(165+180*f,143,10,wash,mint)+
        row(263,t('电压相同','Equal voltages'),mint)+row(306,t('还需核对极性和电流','Check polarity and current too'));
    }
    const {speed,omega}=reducer(4);
    return row(28,t('信息接口 · 减速比 4 : 1','Signal interface · 4 : 1 ratio'),ice)+
      dial(114,130,68,720*f,ice)+dial(396,130,68,180*f,warm)+arrow(196,130,314,130)+
      text(255,113,'÷ 4',warm,21)+pair(114,231,t('电机轴','Motor'),rpm(1200),ice)+
      pair(396,231,t('输出轴','Output'),rpm(speed))+
      row(310,rpm(speed)+' ≈ '+omega.toFixed(2)+' rad/s',mint);
  }

  function verify(f,stage,i){
    const {angle,time,distance,positionOK,timeOK}=trial(i);
    const gauge=(y,name,value,unit,ok)=>{
      const color=ok?mint:warm;
      return text(116,y,name)+text(362,y,value.toFixed(2)+' / 2 '+unit,color,20)+
        line(44,y+29,464,y+29,wash,15)+line(44,y+29,44+140*value,y+29,color,13)+
        line(324,y+13,324,y+45,ink,2)+dot(44+140*f*value,y+29,ink,5);
    };
    return row(29,t('肘角 ','Elbow ')+angle+'°   ·   '+t('目标 90°','Target 90°'),ice)+
      gauge(85,t('末端误差','Tip error'),distance,'mm',positionOK)+
      gauge(180,t('动作时间','Move time'),time,'s',timeOK)+
      row(276,!positionOK?t('位置超差','Position outside limit'):!timeOK?t('用时超限','Time over limit'):t('两项通过','Both pass'),positionOK&&timeOK?mint:warm,23)+
      row(314,t('白线为限值 · 两项都要满足','White marks are limits · both must pass'),ink,17);
  }

  function fault(f,stage,broken){
    const state=broken?t('信号中断','Signal lost'):t('光束畅通','Beam clear');
    const c=broken?warm:mint;
    return row(28,t('两种情形 · 同一输入','Two cases · same input'),ice)+
      detector(f,broken,broken,!broken)+(stage===2?dash('M98 98V40H164V98Z',mint):'')+text(131,188,state,c)+
      (broken?path('M239 83l14 14m-14 0l14 -14',warm,3):arrow(214,90,285,90,mint))+
      rect(294,56,158,84,end)+text(373,86,t('控制器输入','Controller input'))+text(373,121,'0',ink,25)+
      text(373,188,broken?t('有件 · 未检出','Part missed'):t('无件','No part'),c)+
      dash('M38 221H472')+
      row(264,[t('只看 0 无法判断有无零件','A zero alone cannot confirm absence'),
        t('可靠性和安全性要分别评估','Assess reliability and safety separately'),
        t('检修空间与意外重启风险','Access and unexpected restart risk')][stage],warm,19)+
      row(306,broken?t('示例中信号失效时读到 0','Here a failed signal reads zero'):t('示例中未遮挡时读到 0','Here a clear beam gives zero'),ink,17);
  }

  const topics={
    architecture:{draw:architecture,notes:[['时间轴按检测、控制、动作依次展开','Detection, control and motion in order'],['浅蓝竖线为两秒上限','Blue mark = two-second limit'],['时间达标后还要核对位置','Check position as well as time']]},
    matching:{draw:matching,notes:[['左侧输入 · 右侧输出 · 同向示例','Input left · output right · same sense'],['比较输入与输出轴功率','Compare shaft power on both sides'],['对比转矩与转速 · 还需核对负载','Compare torque and speed against load']]},
    devices:{draw:devices,notes:[['切换遮挡状态看输出','Block the beam and check the output'],['光束状态和角度分别测量','Beam state and angle are separate'],['示例中控制器在遮挡后发出指令','Here detection triggers a close command']]},
    scaling:{draw:scaling,notes:[['从右侧零点逆时针转动','Start at the right and turn anticlockwise'],['绿色实际角比读数多 2°','Green angle = reading plus 2°'],['两条曲线在五个采样点完全重合','Both traces match at all five samples']]},
    logic:{draw:logic,notes:[['切换动作顺序与速度反馈','Switch between sequence and speed loop'],['示例读数用于说明偏差','Example readings illustrate speed error'],['主控选步骤 · 驱动器调速度','Controller selects steps · drive regulates speed']]},
    interfaces:{draw:interfaces,notes:[['分别核对三类接口','Check all three interfaces'],['核对测量位置及单位','Compare reference points and units'],['使用已知输入核对换算','Check scaling using a known input']]},
    verify:{draw:verify,notes:[['比较三次试验 · 圆点沿读数移动','Compare trials · dots trace the readings'],['更快不代表位置更准','Faster does not mean more accurate'],['重复试验再判断稳定性','Repeat to assess consistency']]},
    fault:{draw:fault,notes:[['对比等待状态和漏检','Compare waiting with a missed part'],['此处只比较两种输入状态','Only two signal states are shown'],['虚框为检查传感器所需空间示意','Dashed box shows space for access']]}
  };
  for(const spec of Object.values(topics)){
    spec.parameter=parameter;
    spec.caption=stage=>t(...spec.notes[stage]);
  }
  return timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
}
