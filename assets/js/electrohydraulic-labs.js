import {timedFigures} from './timed-figure.js?v=drawing-1';
import {hydraulicLabs,hydraulicState,mountMotion} from './hydraulic-labs.js?v=electrohydraulic-1';

// One turn, 5 mm lead. On reversal the first fifth of a turn takes up
// an exaggerated 1 mm clearance. Positive travel is to the right.
export function feed(f,reverse){
  const turns=reverse?-f:f;
  const travel=reverse?Math.min(0,5*turns+1):5*turns;
  return {turns,travel};
}
export function rotation(hz,slip){
  const synchronous=30*hz;
  return {synchronous,rotor:synchronous*(1-slip)};
}

export function electrohydraulicLabs(tools,parameter){
  const {t,label,el,path,arrow,group,ice,warm,steel,copper,end,dark}=tools;
  const hydro=hydraulicLabs(tools);
  const blue='#8ddeff',water='#194968',muted='#86aec5';
  const title=s=>label(255,28,s,ice,20);
  const note=s=>label(255,309,s,warm,19);
  const text=(x,y,s,c=ice)=>label(x,y,s,c,18);
  const rect=(x,y,w,h,fill,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.6,fill);
  const dot=(x,y,c=warm,r=5)=>el(x,y,r,r,c,dark,1.4);
  const dash=d=>path(d,muted,1.6,'none','stroke-dasharray="5 6"');
  const stream=(d,f,c=blue,w=3)=>path(d,c,w,'none','stroke-dasharray="8 16" stroke-dashoffset="'+(-f)+'"');
  const many=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
  const turn=(x,y,r,a,c)=>group('rotate('+a+' '+x+' '+y+')',
    path('M'+x+' '+y+'v-'+r,c,4)+dot(x,y-r,c,6));
  function screw(f,stage){
    const reverse=stage===2,{turns,travel}=feed(f,reverse);
    const origin=reverse?335:175,x=origin+travel*32;
    // Axially fixed, single-start helix. Show the near half of each turn.
    const thread=many(4,i=>{
      const center=95+160*(i+turns-(reverse?0:1));
      const pts=[];
      for(let j=0;j<=80;j++){
        const u=center+j-40;
        if(u>=95&&u<=455)pts.push(u+','+(160-17*Math.sin((j-40)*Math.PI/80)));
      }
      return pts.length?path('M'+pts.join('L'),dark,4):'';
    });
    return title(reverse?t('反转 · 间隙放大示意','Reverse · exaggerated backlash'):t('丝杠 · 导程 5 mm','Lead screw · 5 mm per turn'))+
      dash('M'+origin+' 62V225')+rect(95,143,360,34,steel)+thread+
      rect(86,128,12,64,end)+rect(452,128,12,64,end)+
      el(51,160,32,32,dark,blue,2)+turn(51,160,23,turns*360,warm)+
      rect(x-11,102,22,45,steel)+rect(x-61,82,122,22,steel)+
      rect(x-25,130,50,60,copper,warm)+rect(x-8,130,16,60,end)+
      path('M'+x+' 191v23',warm,2)+
      (travel?arrow(origin,213,x,213,warm,3,Math.min(9,Math.abs(travel)*16)):'')+
      text(123,259,Math.abs(turns).toFixed(2)+t(' 转',' turns'))+
      text(367,259,t('位移 ','Travel ')+travel.toFixed(2)+' mm',warm)+
      note(reverse?(f<=.2?t('先消除间隙 · 工作台静止','Take up clearance · table still'):t('接触另一侧 · 工作台左移','Opposite flank engaged · table moves left')):
        t('螺母不能旋转 · 工作台右移','Nut cannot rotate · table moves right'));
  }

  function relay(f,stage,on){
    // Time sequence of a normally open contactor, with independent sources.
    const close=Math.min(1,f/.35),fraction=on?close:1-close;
    const live=fraction===1,coil=on?warm:muted,power=live?warm:muted;
    const source=(x,c)=>el(x,165,22,22,dark,c,2)+path('M'+(x-13)+' 165q6 -16 13 0t13 0',c,2);
    const coilPath=on?'M50 143V95H197V133':'M50 143V95H100L135 73M141 95H197V133',motorPath='M308 143V95H350';
    const angle=on?Math.max(0,f-.35)*540:180*f*(2-f);
    return title(t('接触器 · 两个独立电源','Contactor · two separate supplies'))+
      text(125,65,t('控制回路','Control circuit'),blue)+text(386,65,t('功率回路','Power circuit'),warm)+
      path(coilPath,coil,3)+path('M197 198V235H50V187',coil,3)+source(50,coil)+
      (on?stream(coilPath,f*125,ice):'')+
      rect(179,133,36,65,end,coil)+many(6,i=>el(197,138+i*11,21,6,'none',coil,3))+
      dash('M217 165H372V'+(95-17*(1-fraction)))+
      path(motorPath,power,3)+path('M402 95H460V198H417M355 198H308V187',power,3)+source(308,power)+
      path('M350 95L'+(350+52*Math.cos((1-fraction)*.77))+' '+(95-52*Math.sin((1-fraction)*.77)),power,4)+
      dot(350,95,power)+dot(402,95,power)+
      (live?stream('M308 143V95H460V198H417',f*135,ice):'')+
      el(386,198,31,31,dark,power,3)+turn(386,198,21,angle,live?warm:ice)+
      text(125,270,on?t('线圈通电','Coil on'):t('线圈断电','Coil off'),coil)+
      text(386,270,live?t('触点闭合','Contacts closed'):t('触点断开','Contacts open'),power)+
      note(close<1?(on?t('磁力吸合中 · 电机尚未通电','Closing · motor power still off'):
        t('线圈断电 · 主触点开始释放','Coil off · contacts releasing')):
        stage===2?t('接触器切换电机电源','The contactor switches motor power'):
        t('虚线表示机械联动','Dashed line · mechanical link'));
  }

  function frequency(f,stage,hz){
    const {synchronous,rotor}=rotation(hz,.04),a=synchronous*360*f/1500;
    return title(t('四极旋转磁场','Four-pole rotating field')+' · '+hz+' Hz')+
      el(147,164,107,107,dark,muted,2)+
      group('rotate('+a+' 147 164)',many(4,i=>group('rotate('+i*90+' 147 164)',
        path('M104 91Q147 64 190 91',i%2?warm:blue,17)))+dot(147,64,ice))+
      el(147,164,64,64,end,ice,2)+
      (stage===2?turn(147,164,50,a*rotor/synchronous,warm):turn(147,164,50,a,blue))+
      dot(147,164,ice,8)+text(379,100,t('同步转速','Field speed'),blue)+
      label(379,133,synchronous+' rpm',ice,23)+
      text(379,196,stage===2?t('转子转速','Rotor speed'):t('磁极对数','Pole pairs'),warm)+
      label(379,229,stage===2?rotor+' rpm':'2',ice,23)+
      note(stage===2?t('带载示例 · 转差率 4%','Under load · example slip of 4%'):
        t('频率加倍 · 同步转速加倍','Double frequency · double field speed'));
  }

  function cylinder(f,stage,v){
    const m=hydraulicState(stage===2?{back:v/10}:stage===1?{flow:v}:{pressure:v});
    const x=151+1.3*m.speed*f;
    const force=n=>n.toFixed(2)+' kN';
    const bar=(y,name,n,c)=>text(105,y,name,c)+label(457,y,force(n),c,19,'end')+
      path('M45 '+(y+13)+'H460','#335570',8)+(n?path('M45 '+(y+13)+'h'+n*34,c,8):'');
    return title(t('伸出 · 缸径 50 mm · 杆径 30 mm','Extension · 50 mm bore · 30 mm rod'))+
      text(94,60,m.pressure+' MPa',warm)+text(379,60,m.back.toFixed(1)+' MPa',blue)+
      rect(36,74,x-36,83,'#814629',warm)+rect(x,74,357-x,83,water,blue)+
      rect(x,91,225,49,steel)+rect(x-10,71,20,89,end)+rect(x-4,71,8,89,copper,warm)+
      arrow(x-13-m.force*8,115,x-13,115,warm,4,9)+
      (m.resistance?arrow(x+12+m.resistance*8,82,x+12,82,blue,3,Math.min(7,m.resistance*6)):'')+
      bar(188,t('进油侧推力','Inlet force'),m.force,warm)+bar(232,t('回油侧反力','Opposing force'),m.resistance,blue)+
      text(255,276,m.flow+' L/min · '+m.speed.toFixed(1)+' mm/s · '+(m.speed*f).toFixed(1)+' mm')+
      note(t('净推力','Net thrust')+' · '+force(m.net));
  }

  function actuator(f,stage,linear){
    const fast=stage===2,flow=fast?2:1;
    const rotor=(x,y,rot,c)=>el(x,y,48,48,end,c,2)+turn(x,y,36,rot,c)+dot(x,y,ice,9);
    const line=(d,c)=>path(d,dark,11)+path(d,c,5)+stream(d,flow*f*120,ice,2);
    const x=330+25*f*flow;
    return title(linear?t('液压缸 · 直线输出','Cylinder · linear output'):t('液压马达 · 旋转输出','Hydraulic motor · rotary output'))+
      text(89,69,t('泵','Pump'))+text(377,69,linear?t('活塞杆','Piston rod'):t('输出轴','Output shaft'))+
      line('M89 122V96H'+(linear?269:377)+'V127',warm)+
      arrow(166,96,208,96,warm,3,11)+
      line('M'+(linear?431:377)+' 208V241H272',blue)+
      path('M220 226V254H290V226',blue,2)+rect(223,235,64,16,water,water)+
      line('M238 241H89V210',blue)+path('M289 241H272',blue,4)+
      arrow(208,241,166,241,blue,3,11)+rotor(89,166,f*360*flow,blue)+
      (linear?rect(247,126,201,82,water)+rect(247,126,x-247,82,'#814629',warm)+
        rect(x,148,138,38,steel)+rect(x-9,126,18,82,end)+arrow(264,166,x-11,166,warm,3,9):
        rotor(377,166,f*360*flow,warm))+
      text(89,274,t('轴功率输入','Shaft input'),blue)+
      text(377,274,linear?t('力和位移','Force and travel'):t('转矩和转动','Torque and rotation'),warm)+
      note(fast?(linear?t('流量加倍 · 杆速加倍','Double flow · double rod speed'):
        t('排量不变 · 流量加倍，转速加倍','Fixed displacement · twice the speed')):
        t('橙色供油 · 蓝色回油','Orange supply · blue return'));
  }

  function valves(f,stage,i){
    if(i===0){
      const reverse=f>=.5,a=reverse?warm:blue,b=reverse?blue:warm;
      const inlet=reverse?'M176 235L334 94':'M176 235V94';
      const outlet=reverse?'M176 94L334 235':'M334 94V235';
      return title(t('换向阀 · 切换通路','Directional valve · switch paths'))+
        rect(117,80,276,170,dark,muted)+text(176,65,'A',b)+text(334,65,'B',a)+
        text(176,274,'P',warm)+text(334,274,'T',blue)+
        arrow(reverse?176:334,94,334,235,blue,5,14)+stream(outlet,220*f,ice,2)+
        path(inlet,dark,15)+arrow(176,235,reverse?334:176,94,warm,5,14)+stream(inlet,220*f,ice,2)+
        note(reverse?t('缩回 · P → B · A → T','Retract · P → B · A → T'):t('伸出 · P → A · B → T','Extend · P → A · B → T'));
    }
    if(i===1){
      const gap=Math.max(0,f-.5)*56;
      return title(t('溢流阀 · 限制压力','Relief valve · limit pressure'))+
        path('M49 94H456',warm,6)+arrow(376,94,451,94,warm,4,12)+
        path('M255 94V145',warm,5)+dot(255,94)+
        rect(219,145,97,60,dark,muted)+path('M255 205V251',gap?blue:muted,5)+
        path('M213 233V259H297V233',blue,3)+
        (gap?path('M255 145L'+(256+gap/2)+' 175L255 205',blue,3)+arrow(255,205,255,252,blue,4,11)+stream('M255 205V250',gap*3,ice,2):'')+
        rect(256+gap,166,30,14,copper,warm)+
        rect(224,166,32,14,end)+
        el(109,193,46,46,dark,ice,2)+turn(109,193,35,-110+Math.min(1,f*2)*136,warm)+
        text(109,270,t('压力','Pressure'))+text(389,188,t('旁路','Bypass'),blue)+
        note(gap?t('支路开启 · 油流回油箱','Bypass open · oil flows to tank'):t('未到开启压力 · 支路关闭','Bypass closed · below opening pressure'));
    }
    const gap=7+24*f;
    return title(t('节流阀 · 改变开口','Throttle · changing the opening'))+
      rect(48,101,414,120,water)+[-1,1].map(k=>
        path('M198 '+(161+k*60)+'L255 '+(161+k*gap)+'L312 '+(161+k*60)+'Z',ice,2,steel)).join('')+
      arrow(67,161,444,161,warm,gap*.7,14)+stream('M69 161H427',75*f+130*f*f,ice)+
      text(255,265,t('开口逐渐增大','Increasing opening'),blue)+
      note(t('相同压差 · 流量增大','Same pressure drop · more flow'));
  }

  const topics={
    screw:{draw:screw,notes:[['端面标记随丝杠旋转','The dot turns with the screw'],['一转对应一个导程','One turn moves the nut by one lead'],['前 0.2 转只消除间隙','First 0.2 turns take up the gap']]},
    relay:{draw:relay,parameter,notes:[['线圈控制主触点','The coil operates the contacts'],['电机由功率回路供电','The power circuit feeds the motor'],['继电器常用于信号切换','Relays often switch signals']]},
    frequency:{draw:frequency,parameter,notes:[['观察磁场标记 · 慢放','Follow the field marker in slow motion'],['每两个电周期转一圈','One turn per two electrical cycles'],['橙色转子标记落后于磁场','The orange rotor marker falls behind']]},
    cylinder:{draw:cylinder,parameter,notes:[['固定流量 · 比较推力','Compare thrust at constant flow'],['一秒内的位移 · 慢放','One second of travel in slow motion'],['净推力要扣除回油反力','Subtract the opposing force']]},
    actuator:{draw:actuator,parameter,notes:[['切换执行元件比较输出','Switch actuators to compare outputs'],['泵把轴功率转为液压功率','Pump converts shaft power to fluid power'],['对比上一问 · 忽略泄漏','Compare with step two · no leakage']]},
    valves:{draw:valves,parameter,notes:[['观察两条通路同时改变','Watch both paths switch together'],['观察旁路何时开启','Watch when the bypass opens'],['比较相同压差下的流量','Compare flow at a fixed pressure drop']]},
    supply:{draw:(f,stage,v)=>hydro.draw('supply',v-1,stage),parameter,initial:-1,
      notes:[['橙色进油 · 蓝色回油','Orange supply · blue return'],['压力不变 · 观察速度','Watch speed at constant pressure'],['忽略损失 · 比较功率','Compare power without losses']]},
    reverse:{draw:(f,stage,v)=>hydro.draw('reverse',v,stage),parameter,initial:-1,
      notes:[['行程中途换向 · 观察油路','Switch direction during the stroke'],['有杆侧有效面积为另一侧的 64%','Rod side · 64% of the full area'],['比较进油和回油流量','Compare inlet and return flow']]}
  };
  for(const spec of Object.values(topics))spec.caption=level=>t(...spec.notes[level]);
  const glow=el(255,159,244,157,'url(#ma-aura)');
  const figures=timedFigures(topics,t,glow);
  // Reuse the existing flow-driven clock. Store absolute extension in thirds
  // of a millimetre, leaving a fresh retraction at the far end of the stroke.
  function view(id,stage,frame){
    const base=figures.view(id,stage,frame);
    if(id!=='reverse'&&id!=='supply')return base;
    function mount(figure,commit){
      const svg=figure.querySelector('.shaft-view'),range=figure.querySelector('input');
      const reverse=()=>id==='reverse'&&frame.target()===11;
      const saved=frame.get()<0?null:{position:frame.get()/3,reverse:reverse()};
      const motion=mountMotion(figure,t,saved,position=>{frame.set(Math.round(position*3));commit()});
      function describe(){
        const labels=[...svg.querySelectorAll('text')].map(n=>n.textContent).join(' · ');
        if(range){
          const value=range.value+parameter(stage).unit;
          figure.querySelector('output').textContent=value;
          range.setAttribute('aria-valuetext',value+' · '+labels);
        }else{
          svg.setAttribute('role','img');
          svg.setAttribute('aria-label',parameter(stage).options[frame.target()-10]+' · '+labels);
        }
      }
      function refresh(){
        motion.stop();
        svg.innerHTML=glow+hydro.draw(id,frame.target()-10,stage);
        describe();
      }
      if(range)range.oninput=()=>{
        frame.setTarget(9+range.valueAsNumber);
        refresh();motion.reset();
      };
      describe();
      return {stop:motion.stop,dispose:motion.dispose,switchPath(){refresh();motion.switchPath()}};
    }
    return {html:base.html,mount};
  }
  return {...figures,view};
}
