import {timedFigures} from './timed-figure.js?v=drawing-1';
import {axisCommand} from './drive-labs.js';

// Millimetres in a right-handed XY plane, viewed from +Z. Convert Y only
// when drawing. The two paths share endpoints, not lengths or speeds.
export function reference(f,arc){
  const angle=f*Math.PI/2;
  return arc?{x:30*Math.cos(angle),y:30*Math.sin(angle)}:{x:30*(1-f),y:30*f};
}
export function coordinates(second){
  const offset=second?30:10;
  return {offset,x:50-offset,y:25-10};
}
export function travel(f,incremental){
  const end=incremental?30:20;
  return {end,position:10+(end-10)*f};
}
// Two illustrative traces sampled at the same time. The slider sets the
// final reading. No assumption about the drive's actual dynamics is needed.
export function trace(f,reading,reverse){
  const delta=(reverse?4:-4)*(1-f);
  return {target:50+delta,measured:reading+delta,error:50-reading};
}

export function ncSystemLabs({t,label,el,path,arrow,group,box,ice,warm,steel,end,dark},parameter){
  const blue='#8ddeff',muted='#8eb4c9',water='#194968',ink='#e3f4ff';
  const title=s=>label(255,28,s,ink,20);
  const text=(x,y,s,c=ice)=>label(x,y,s,c,18);
  const note=s=>label(255,310,s,warm,19);
  const many=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
  const rect=(x,y,w,h,f,c=muted)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.4,f);
  const dot=(x,y,c=warm,r=6)=>el(x,y,r,r,c,dark,1.5);
  const dash=(d,c=muted)=>path(d,c,1.6,'none','stroke-dasharray="5 5"');
  const signed=n=>(n>0?'+':'')+n;
  const cross=(x,y)=>el(x,y,12,12,dark,warm,2)+path('M'+(x-17)+' '+y+'h34M'+x+' '+(y-17)+'v34',warm,1.8)+dot(x,y,ink,3);

  function mill(f,stage){
    if(stage===2){
      const x=105+300*f,y=243-156*f;
      return title(t('俯视 · 两轴协调进给','Top view · coordinated feed'))+
        rect(71,57,368,211,water)+many(5,i=>dash('M'+(105+75*i)+' 87V243')+dash('M105 '+(87+39*i)+'H405'))+
        arrow(105,243,469,243,blue)+arrow(105,243,105,43,blue)+
        text(484,249,'X')+text(85,54,'Y')+
        dash('M105 243L405 87',ink)+path('M105 243L'+x+' '+y,warm,4)+
        dash('M105 '+y+'H'+x+'V243',warm)+cross(x,y)+
        note('X '+(25*f).toFixed(1)+' mm  ·  Y '+(13*f).toFixed(1)+' mm');
    }
    const left=176-136*f;
    return title(t('立铣 · 主轴中心固定','Vertical mill · fixed spindle axis'))+
      box(22,237,449,21,6)+box(left,203,295,30,6)+
      rect(left+16,168,258,33,steel)+path('M'+(left+56)+' 168H232',warm,5)+
      path('M'+(left+56)+' 173v22',dark,3)+
      rect(191,56,82,47,end)+rect(208,103,48,26,steel)+rect(216,129,32,48,steel)+
      many(3,i=>path('M216 '+(143+i*16)+'l32 -13',dark,3))+
      el(383,98,44,44,dark,muted,2)+
      group('rotate('+(f*720)+' 383 98)',many(4,j=>group('rotate('+(90*j)+' 383 98)',path('M383 98v-34l12 9',j?blue:warm,5)))+dot(383,64,warm,5))+
      dot(383,98,ink,7)+text(383,159,t('刀具旋转','Rotation'))+
      arrow(166,141,59,141,blue,3,10)+text(105,120,t('工作台','Table'))+
      arrow(226,278,334,278,warm,3,10)+
      note(stage===0?t('工作台左移 · 刀具相对工件右移','Table left · tool moves right relative to work'):
        t('旋转与进给是两种运动','Rotation and feed are distinct motions'));
  }

  function chain(f,stage,position){
    const {error,request,speed}=axisCommand(position),limited=request!==speed;
    const node=(x,name,on)=>rect(x,63,116,43,on?'#613c31':water,on?warm:blue)+label(x+58,91,name,on?warm:ink,name.length>11?15:18);
    const phase=Math.min(2,Math.floor(f*3)),u=3*f-phase;
    // A single measurement is held while its signal travels round the loop.
    const returnX=425-340*Math.min(1,Math.max(0,(u-.12)/.76));
    const returnY=106+41*Math.min(1,u/.12,(1-u)/.12);
    return title(t('目标 50 mm · 测量 ','Target 50 mm · reading ')+position+' mm')+
      node(27,t('控制器','Controller'),phase===0)+node(197,stage===2?t('驱动与电机','Drive + motor'):t('驱动器','Drive'),phase===1)+
      node(367,t('工作台','Table'),phase===2)+
      arrow(143,84,197,84,blue)+arrow(313,84,367,84,blue)+
      path('M425 106V147H85',blue,2)+arrow(85,147,85,107,blue)+
      text(255,136,stage===1?t('编码器读数','Encoder reading'):t('编码器反馈','Encoder feedback'))+
      (phase===2?dot(returnX,returnY):dot(143+phase*170+54*u,84))+
      text(255,190,t('误差 ','Error ')+signed(error)+' mm  ·  '+t('请求 ','Request ')+signed(request)+' mm/s',ink)+
      path('M75 233H435',muted,2)+rect(165,219,180,28,water,blue)+
      many(3,i=>path('M'+(165+90*i)+' 214v38',ice,1.5)+text(165+90*i,272,['−60','0','+60'][i]))+
      path('M255 233h'+speed*1.5,warm,6)+dot(255+speed*1.5,233,warm,6)+
      (limited?el(255+request*1.5,233,6,6,dark,ice,2):'')+
      note((limited?t('限幅后 ','Limited to '):t('速度指令 ','Command '))+signed(speed)+' mm/s');
  }

  function origin(f,stage,second){
    const {offset,x,y}=coordinates(second),ox=55+offset*7;
    const frame=(x,y,c,name)=>arrow(x,y,x+57,y,c,2.6,8)+arrow(x,y,x,y-55,c,2.6,8)+
      dot(x,y,c,5)+text(x-16,y+19,name,c);
    const base=rect(87,48,366,187,water)+
      frame(55,257,blue,'M')+frame(ox,187,warm,'W')+text(468,268,'+X')+
      path('M55 257H438',blue,1.2)+text(54,187,'+Y');
    if(stage===2){
      const start=ox+42;
      return title(t('同一程序 · 切换工件原点','Same program · change the work origin'))+base+
        dash('M167 152V82H293V152Z',ink)+
        path('M'+start+' 152v-70h126v70Z',warm,3,'none','stroke-dasharray="392" stroke-dashoffset="'+392*(1-f)+'"')+
        cross(start+Math.max(0,Math.min(126,392*f-70,392*(1-f))),152-Math.max(0,Math.min(70,392*f,266-392*f)))+
        note(t('路径向右偏移 ','Path shifted right ')+(offset-10)+' mm');
    }
    const distance=(x+y)*7*f;
    return title(t('固定点 P · 机床坐标 (50, 25) mm','Fixed P · machine (50, 25) mm'))+base+
      dash('M55 82H405V257')+dash('M'+ox+' 187H405V82',warm)+
      path('M'+ox+' 187h'+Math.min(x*7,distance)+'v-'+Math.max(0,distance-x*7),warm,3)+
      dot(405,82,ink,7)+text(428,79,'P',ink)+
      text(272,227,stage===1?'(50, 25) − ('+offset+', 10)':'W = ('+offset+', 10) mm',warm)+
      note(t('P 的工件坐标','P in work coordinates')+'  ('+x+', '+y+') mm');
  }

  function mode(f,stage,incremental){
    const {position,end:target}=travel(f,incremental),px=n=>60+n*13;
    const start=px(10),stop=px(target),radius=(stop-start)/2;
    const axis=path('M60 222H464',blue,2)+many(7,j=>path('M'+px(j*5)+' 216v12',ice,2))+
      many(4,j=>text(px(j*10),253,j*10+' mm',j===target/10?warm:ice));
    return title(t('起点 10 mm · 输入 X20','Start 10 mm · input X20'))+axis+
      (stage===2?dash('M'+start+' 194a'+radius+' '+radius+' 0 0 1 '+radius*2+' 0',blue)+
        dot(start+radius*(1-Math.cos(Math.PI*f)),194-radius*Math.sin(Math.PI*f),blue):
        arrow(incremental?start:60,102,stop,102,warm,3,10)+
        text((stop+(incremental?start:60))/2,82,incremental?t('位移 20 mm','Move 20 mm'):t('坐标 20 mm','Target 20 mm'),warm)+
        dash('M'+(incremental?start:60)+' 112V216')+dash('M'+stop+' 112V216'))+
      dash('M190 194H'+stop,ice)+path('M190 194H'+px(position),warm,4)+
      dot(start,194,ice,5)+cross(px(position),194)+
      note((incremental?'G91':'G90')+' → '+target+' mm');
  }

  function route(f,stage,arc){
    const {x,y}=reference(f,arc),px=370-6*(30-x),py=247-6*y;
    const trail=(arc?'A180 180 0 0 0 ':'L')+px+' '+py;
    return title(arc?t('从 A 逆时针到 B · 半径 30 mm','A to B · counterclockwise · R 30 mm'):
      t('从 A 到 B · 直线插补','A to B · linear interpolation'))+
      arrow(190,247,421,247,blue,2,9)+arrow(190,247,190,45,blue,2,9)+
      text(438,253,'X')+text(153,56,'Y')+text(175,268,'O')+
      text(370,277,'A',ink)+text(157,83,'B',ink)+
      dash('M370 247'+(arc?'A180 180 0 0 0 190 67':'L190 67'),ink)+
      (arc?dash('M190 247L'+px+' '+py,warm):dash('M190 '+py+'H'+px+'V247',warm))+
      path('M370 247'+trail,warm,3)+
      many(11,j=>{
        const p=reference(j/10,arc);
        return dot(190+6*p.x,247-6*p.y,f>=j/10?warm:muted,4);
      })+cross(px,py)+
      text(91,132,t('路径进度','Progress'))+label(91,166,Math.round(f*100)+'%',warm,24)+
      (stage===1?text(91,204,arc?'R = 30':'X + Y = 30',ink):'')+
      note('X '+x.toFixed(1)+' mm   ·   Y '+y.toFixed(1)+' mm');
  }

  function feedback(f,stage,reading){
    const reverse=stage===2,{target,measured,error}=trace(f,reading,reverse);
    const px=n=>255+(n-50)*20,at=px(measured),cmd=px(target);
    return title(t('终点测量值 ','Final reading ')+reading+' mm  ·  '+t('终点指令 ','Final target ')+'50 mm')+
      text(127,74,t('指令 ','Target ')+target.toFixed(1)+' mm',warm)+
      text(377,74,t('测量 ','Reading ')+measured.toFixed(1)+' mm',blue)+
      rect(48,173,414,27,steel)+many(21,j=>path('M'+(55+j*20)+' 174v'+(j%5?8:16),dark,1.6))+
      many(5,j=>text(55+j*100,224,40+j*5,j===2?ink:muted))+
      box(at-20,143,40,28,4)+dot(at,174,blue)+
      dash('M'+cmd+' 93V204',warm)+dot(cmd,104,warm)+
      path('M'+at+' 105V143',blue,2)+
      (error?arrow(at,122,cmd,122,warm,3,8):dot(at,122,warm))+
      text(255,269,t('同一时刻','At the same instant')+'  ·  '+target.toFixed(1)+' − '+measured.toFixed(1),ink)+
      note(t('跟随误差 ','Following error ')+signed(error)+' mm');
  }

  const topics={
    cnc:{draw:mill,notes:[['观察工件上的标记向左移动','Follow the mark on the workpiece'],['右上角为刀具端面示意','Inset shows the cutter end face'],['两轴同时到达终点','Both axes finish together']]},
    chain:{draw:chain,parameter,notes:[['向右为正 · 观察信号传递','Right is positive · trace the signal'],['空心为超限请求 · 实心为指令','Hollow request · solid command'],['速度指令与实测速度有别','Commanded speed can differ from actual speed']]},
    origin:{draw:origin,parameter,notes:[['M 为机床原点 · W 为工件原点','M machine origin · W work origin'],['两轴平行 · 从 P 的坐标减去偏置','Aligned axes · subtract the offset'],['虚线为原路径 · 橙线为当前路径','Dashed original · orange current path']]},
    mode:{draw:mode,parameter,notes:[['切换模式 · 比较终点','Switch modes and compare endpoints'],['从原点读坐标 · 从起点读增量','Position from zero · travel from start'],['相同终点 · 两种路径','Same endpoint · two different paths']]},
    path:{draw:route,parameter,notes:[['从正 Z 方向俯视','Viewed from positive Z'],['切换直线和圆弧 · 比较中点','Compare midpoints on both paths'],['参考点无需逐个停留','The tool need not stop at each point']]},
    feedback:{draw:feedback,parameter,notes:[['橙色指令 · 蓝色测量','Orange target · blue reading'],['测量坐标较大时误差为负','A higher reading gives a negative error'],['坐标递减 · 误差符号仍按指令减测量','Moving left · still target minus reading']]}
  };
  for(const spec of Object.values(topics))spec.caption=stage=>t(...spec.notes[stage]);
  return timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
}
