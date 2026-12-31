import {timedFigures} from './timed-figure.js?v=drawing-1';
import {turningPass} from './machining-labs.js';
import {afterGrinding} from './rod-labs.js';
import {measures} from './workshop-model.js';

// Slow motion over 0.30 s. Axial distance has its own enlarged scale.
export function passAt(f,stage,value){
  const m=turningPass(stage,value),turns=m.rpm*f/200;
  return {...m,turns,advance:turns*m.feed/100};
}
export function datumAt(total){
  return {left:total-700,right:700,direct:300,remainder:total-300};
}
export function manufacturingLabs({t,label,el,arrow,shaft,path,group,ice,warm,steel,copper,end,dark},parameter){
  const title=s=>label(255,28,s,ice,20);
  const note=s=>label(255,309,s,warm,20);
  const muted='#89b9d3',blue='#79dcff';
  const dash=(d,c=muted)=>path(d,c,1.6,'none','stroke-dasharray="6 5"');
  const rect=(x,y,w,h,fill,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.4,fill);
  const dot=(x,y,c=warm,r=5)=>el(x,y,r,r,c,dark,1.4);
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const rot=(angle,x,y,body)=>group('rotate('+angle+' '+x+' '+y+')',body);
  const mm=n=>n.toFixed(2)+' mm';
  const size=(x,b,y,s,c=ice)=>path('M'+x+' '+(y-8)+'v16M'+b+' '+(y-8)+'v16',c,2)+
    arrow((x+b)/2,y,x,y,c,2,6)+arrow((x+b)/2,y,b,y,c,2,6)+label((x+b)/2,y-11,s,c,18);
  function route(f,stage,i){
    const {diameter,allowance}=measures('process',{stage:[0,1,1,2][i]});
    const r=diameter*2.35,layer=i>=2?afterGrinding(i===3?300:0).depth*.0047:0;
    // Left is a nominal section. Right is a magnified radial comparison.
    const a=f*1.85*Math.PI,x=132+r*Math.cos(a),y=149+r*Math.sin(a);
    const offset=stage===2&&i===2?9:0;
    const outside=i===0?86:i===3?58:76;
    const distance=Math.sqrt(outside**2-(offset*Math.sin(a))**2)+offset*Math.cos(a);
    const mark=(d,c)=>dot(379+d*Math.cos(a),149+d*Math.sin(a),c,4);
    return title([t('圆棒毛坯','Round blank'),t('粗车后','After turning'),t('表面硬化后','After hardening'),t('磨削后','After grinding')][i])+
      el(132,149,r,r,layer?copper:steel,ice,2)+(layer?el(132,149,r-layer,r-layer,steel,dark):'')+
      path('M132 149L'+x+' '+y,dark,2)+dot(x,y)+dot(132,149,ice,3)+
      el(379+offset,149,outside,outside,copper,ice,2)+el(379,149,58,58,end,blue,2)+
      dash('M270 149H486M379 50V246')+rot(333*f,379,149,path('M379 149h'+distance,warm,3))+
      mark(58,blue)+mark(distance,warm)+label(132,263,'Ø'+mm(diameter),ice,19)+
      label(379,263,offset?t('偏心示意','Offset example'):t('余量放大','Stock enlarged'),ice,18)+
      note(t('名义单边余量','Nominal radial stock')+' · '+mm(allowance));
  }

  function chip(f,stage){
    // Stationary tool. Material enters from the left and flows up the rake face.
    const dull=stage===2,heat=stage>0;
    const tool=dull?'M281 102H454V185L280 201Q236 206 258 167Z':'M281 102H454V185L246 201Z';
    const stream='M44 163H184Q222 163 234 135L260 77Q270 49 233 53Q204 56 204 84';
    return title([t('切屑沿前刀面流出','Chip flow along the rake face'),t('塑性变形与摩擦','Plastic deformation and friction'),t('钝刃挤压材料','A blunt edge pushes on the surface')][stage])+
      path('M27 136H197L246 201H483V254H27Z',ice,1.5,steel)+
      path('M169 136H190Q206 136 220 102L237 70Q243 55 225 71L216 98L188 90Q192 39 238 41Q298 41 278 109L246 201Z',warm,2,copper)+
      path(tool,ice,2,end)+label(364,150,t('刀具','Tool'),ice,19)+
      (heat?el(223,164,42,37,'#ff63338a')+el(267,140,20,31,'#ff63338a'):'')+
      dash('M169 136L246 201',dark)+path(stream,dark,6,'none','stroke-dasharray="1 30" stroke-dashoffset="'+(-146*f)+'"')+
      arrow(55,224,156,224,dark,3,9)+label(109,112,t('切削层','Uncut layer'),ice,17)+
      path('M331 73H304L275 117',warm,2)+label(339,79,t('前刀面','Rake face'),warm,17,'start')+
      (dull?el(264,185,32,32,'none',warm,2)+arrow(273,210,273,244,dark,3):'')+
      note([t('虚线处发生剪切变形','Shear along the dashed line'),t('阴影区表示主要热源','Shaded areas · main heat sources'),t('摩擦与切削力可能增大','Friction and cutting force may rise')][stage]);
  }

  function lathe(edge,r,turns){
    const angle=2*Math.PI*turns,y=158-r;
    return shaft(70,158,edge-70,72)+shaft(edge,158,438-edge,r)+
      dash('M25 158H485','#41647c')+dot(438+0.27*r*Math.cos(angle),158+0.73*r*Math.sin(angle))+
      path('M'+edge+' '+y+'l2 -41h46l-12 33Z',warm,2,copper)+dot(edge,y)+
      arrow(edge-10,68,edge-84,68,warm,3,9)+
      path('M437 79C478 79 495 188 458 222',blue,2.5)+arrow(467,211,458,222,blue,2,8);
  }
  function turning(f,stage,v){
    const m=passAt(f,stage,v);
    return title('Ø36 mm · '+m.rpm+t(' 转/分',' rpm')+' · '+(m.feed/100).toFixed(2)+t(' mm/转',' mm/rev'))+
      lathe(361-286*m.advance,m.diameter*2,m.turns)+
      label(255,261,stage===2?t('车后直径 ','Turned diameter ')+mm(m.diameter):t('切削速度 ','Cutting speed ')+m.speed.toFixed(1)+' m/min',ice,19)+
      note(stage===2?t('单边余量 ','Radial stock ')+mm(m.stock/1000):
        m.travel.toFixed(1)+' mm/min · '+t('已进给 ','Travel ')+m.advance.toFixed(3)+' mm');
  }
  function motions(f,stage,i){
    if(!i)return title(t('车削 · 工件旋转','Turning · The workpiece rotates'))+
      lathe(360-236*f,53,2.75*f)+note(t('刀具沿轴向进给','The tool feeds along the axis'));
    const x=119+270*f;
    return title(t('铣削 · 铣刀旋转','Milling · The cutter rotates'))+
      rect(44,86,422,154,steel)+path('M119 163H'+x,dark,66)+
      el(x,163,33,33,end,ice,2)+rot(630*f,x,163,repeat(4,j=>rot(90*j,x,163,
        path('M'+x+' 131l17 13 -17 19Z',warm,1.6,copper)))+dot(x+11,163,ice))+
      arrow(x-43,62,x+43,62,warm,3,9)+
      path('M'+x+' 115a48 48 0 0 1 48 48',dark,3)+arrow(x+48,163,x+46,176,dark,3,9)+
      note(t('俯视 · 沿槽长进给','Top view · Feed along the slot'));
  }

  function holes(f,stage){
    const drill=stage===0,bore=stage===1;
    const x=171+239*f,y=stage===2?171:156,r=drill?29:bore?51:36;
    const start=135;
    const tool=drill?
      path('M24 127H'+x+'l18 29 -18 29H24Z',ice,1.6,end)+
      repeat(12,j=>{
        const a=x-36*(j+(f*3.25)%1);
        return a<54?'':path('M'+a+' 127q-23 27 -28 58',blue,4);
      }):
      bore?rect(24,144,x-30,24,end)+path('M'+(x-23)+' 148v-37l23 -6v43Z',warm,2,copper):
        rect(25,y-18,x-77,36,end)+rect(x-85,y-r,85,r*2,steel)+
        repeat(5,j=>path('M'+(x-84)+' '+(y+r*Math.cos(2*Math.PI*(j/5+1.34*f)))+'h83',dark,2));
    return title([t('钻削 · 从实心材料开始','Drilling · Start in solid material'),t('镗削 · 沿机床轴线扩大孔','Boring · Enlarge on the machine axis'),t('铰削 · 顺着原孔精修','Reaming · Follow the pilot hole')][stage])+
      rect(start,66,330,182,steel)+
      (drill?'':rect(start,140,330,62,dark,muted))+
      path('M135 '+(y-r)+'H'+x+(drill?'l18 29 -18 29':'v'+(2*r))+'H135Z',warm,1.6,dark)+
      tool+dash('M14 156H487',blue)+(drill?'':dash('M130 171H484',warm))+
      arrow(x-73,49,x+16,49,warm,3,9)+
      (drill?path('M62 115C103 115 103 197 62 197',warm,3)+arrow(76,194,62,197,warm,2,7):
        label(255,275,t('蓝线为目标轴线，橙线为原孔轴线','Blue · target axis / Orange · pilot axis'),ice,17))+
      note([t('相对旋转与轴向进给','Rotation and axial feed'),t('两侧都要留足余量','Allow stock on both sides'),t('原孔偏移仍可能保留','The offset may remain')][stage]);
  }

  function grinding(f,stage,v){
    const goal=afterGrinding(v),now=afterGrinding(v*f);
    const y=229-now.depth/10,x=156;
    const wheel=el(x,y-51,50,50,end,ice,2)+el(x,y-51,17,17,dark,ice,2)+
      rot(847*f,x,y-51,repeat(24,j=>rot(15*j,x,y-51,dot(x,y-4,j===0?ice:warm,j===0?4:3)))+
        path('M156 '+(y-70)+'v-22',ice,3));
    return rect(36,229,251,43,steel)+rect(36,y,251,229-y,copper,warm)+
      dash('M36 109H290')+wheel+path('M288 '+y+'H320M288 229H320')+
      arrow(308,(229+y)/2,308,y,ice,2,6)+arrow(308,(229+y)/2,308,229,ice,2,6)+
      label(401,45,t('当前外径','Diameter now'),ice,18)+label(401,74,mm(now.diameter/1000),warm,22)+
      label(401,125,t('当前硬化层','Layer now'),ice,18)+label(401,154,mm(now.depth/1000),warm,22)+
      label(401,205,t('磨完后','After grinding'),ice,18)+label(401,232,'Ø'+mm(goal.diameter/1000),ice,19)+
      label(401,259,t('层厚 ','Layer ')+mm(goal.depth/1000),ice,18)+
      note([t('外径减少量是单边磨除量的两倍','Diameter loss = 2 × radial removal'),
        t('假设表层组织不变','Assume no change in structure'),
        t('尺寸合格仍需检查表层','Check the surface even if size is correct')][stage]);
  }

  function finish(f,stage,i){
    const h=i?12:28,x=55+400*f;
    const height=a=>204-h*Math.abs((a/40)%1*2-1);
    const points=repeat(10,j=>'L'+(75+40*j)+' 204L'+(95+40*j)+' '+(204-h));
    return title(t('同一外径 · 表面局部放大','Same diameter · Enlarged profile'))+
      shaft(58,95,394,36)+el(x,66,20,20,'none',warm,2)+
      dash('M'+(x-14)+' 81L55 170M'+(x+14)+' 81L455 170')+
      path('M55 '+(204-h)+points+'V257H55Z',ice,2,steel)+
      (stage===0?path('M'+x+' 146V'+height(x-55),warm,3)+dot(x,height(x-55)):
       stage===1?rect(x-32,167-h,64,37,copper,warm)+arrow(x-27,154-h,x+27,154-h,warm):
       repeat(10,j=>x>=55+j*40?path('M'+(62+j*40)+' '+(204-h*.65)+'l13 '+(h*.65)+' 13 '+(-h*.65)+'Z','#046c9e',1.4,'#27c7ff'):''))+
      note(stage===0?i?t('较浅的刀痕','Shallower tool marks'):t('较深的刀痕','Deeper tool marks'):
        stage===1?t('凸峰与密封件接触','Peaks touch the seal'):t('凹谷可以储存润滑剂','Valleys can hold lubricant'));
  }

  function planning(f,stage,v){
    const m=datumAt(v),delta=6*(v-1000),left=60-delta,right=450,x=200;
    const row=(l,b,y,step,fromLeft)=>{
      const face=fromLeft?l:b,stop=fromLeft?l-9:b;
      const scan=face+(step-face)*f;
      return rect(l,y,step-l,50,steel)+rect(step,y+10,b-step,30,steel)+
        rect(stop,y-6,9,62,copper,warm)+dash('M'+step+' '+(y-15)+'v95')+
        arrow(face,y+25,scan,y+25,dark,2,6)+dot(scan,y+25)+
        size(l,step,y+75,mm((fromLeft?m.direct:m.left)/10),warm)+
        size(step,b,y+75,mm((fromLeft?m.remainder:m.right)/10));
    };
    return title(t('总长 ','Overall ')+mm(v/10)+t(' · 变化放大',' · Change enlarged'))+
      label(255,58,t('右端面定位','Right datum'),ice,18)+row(left,right,73,x,false)+
      (stage===2?label(255,182,t('左端面定位','Left datum'),ice,18)+row(60,right+delta,195,x,true):
        size(left,right,232,mm(v/10))+dash('M'+left+' 125V246M450 125V246'))+
      note(stage===2?t('左端定位直接控制左段','Set the left length directly'):
        t('左段变化 ','Left length change ')+(delta>0?'+':'')+mm((v-1000)/10));
  }

  const topics={
    route:{draw:route,parameter,notes:[
      ['对照各工序的名义外径','Compare diameters at each stage'],
      ['蓝圈表示磨削目标','Blue circle · final diameter'],
      ['切到硬化，观察偏心时的余量','Select Harden to see uneven stock']]},
    chip:{draw:chip,notes:[
      ['跟踪材料从左侧流向刀面','Follow material from the left'],
      ['观察剪切区和刀面接触区','Find the shear and contact zones'],
      ['对比刀尖附近的挤压','Compare pressure near the edge']]},
    turning:{draw:turning,parameter,notes:[
      ['慢放 0.30 秒，轴向位移放大','0.30 s in slow motion · travel enlarged'],
      ['转速固定，改变每转进给量','Vary feed per turn at fixed speed'],
      ['一刀粗车，观察剩余材料','One rough cut · check the stock']]},
    motions:{draw:motions,parameter,notes:[
      ['切换工艺，找出旋转的部件','Which part rotates in each process?'],
      ['车削时看端面上的标记','In turning, watch the end face'],
      ['铣削时看刀具走过的区域','In milling, follow the cutter path']]},
    holes:{draw:holes,notes:[
      ['轴向剖面，观察钻尖','Section view · watch the drill tip'],
      ['比较原孔两侧的切除量','Compare removal on the two sides'],
      ['孔位偏差和余量均放大','Offset and stock enlarged']]},
    grinding:{draw:grinding,parameter,notes:[
      ['放大表层，单边进给分步演示','Surface detail · step through removal'],
      ['比较当前和最终的层厚','Compare current and final depths'],
      ['图中未模拟磨削烧伤','Grinding burn is not modelled']]},
    finish:{draw:finish,parameter,notes:[
      ['轮廓高度放大','Profile height enlarged'],
      ['观察滑动接触位置','Follow the sliding contact'],
      ['蓝色为润滑剂，示意储油位置','Blue marks pockets of lubricant']]},
    planning:{draw:planning,parameter,notes:[
      ['从右端量到台阶面','Measure from the right to the step'],
      ['改变总长，右段固定为 70 mm','Vary total length · hold 70 mm'],
      ['比较两种定位下变化的是哪段','Which length changes with each datum?']]}
  };
  for(const spec of Object.values(topics))spec.caption=level=>t(...spec.notes[level]);
  return timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
}
