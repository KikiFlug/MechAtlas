import {timedFigures} from './timed-figure.js?v=drawing-1';
import {afterGrinding,radialStock} from './rod-labs.js';
import {inspectRod,partDeviations,sectionDeviations} from './machining-labs.js?v=cnc-1';

// Scan from left to right on the upper semicircle about the target centre.
// Use true radii for readings, and enlarged stock and offset for the illustration.
const roughRadius=afterGrinding(0).diameter/2,targetRadius=inspectRod(0).diameter/2;
export function scanStock(f,offset){
  const angle=(1-f)*Math.PI;
  const stock=Math.sqrt(roughRadius**2-(offset*Math.sin(angle))**2)-offset*Math.cos(angle)-targetRadius;
  // Map the ray to the enlarged section by its stock, keeping both tips on
  // their circles even at tangency and where the target extends past the blank.
  const edge=76+.08*stock,e=.08*offset;
  const dx=e?Math.max(-1,Math.min(1,(100**2-e*e-edge*edge)/(2*e*edge))):Math.cos(angle);
  return {dx,dy:-Math.sqrt(1-dx*dx),stock,edge};
}
export function clampCycle(f){
  // The centre shoe closes the gap, bends the rod, unloads, then retracts.
  const u=Math.min(f,1-f);
  return {gap:Math.max(0,40-200*u),sag:Math.max(0,(u-.2)*120)};
}

export function cncLabs({t,label,el,arrow,shaft,path,ice,warm,steel,copper,end,dark},parameter){
  const blue='#8cddfb',muted='#8db1c8';
  const title=s=>label(255,28,s,ice,20);
  const note=s=>label(255,311,s,warm,19);
  const mm=(n,d=2)=>(n/1000).toFixed(d)+' mm';
  const sign=n=>(n>0?'+':'')+n;
  const dot=(x,y,c=warm,r=5)=>el(x,y,r,r,c,dark,1.5);
  const dash=(d,c=muted)=>path(d,c,1.7,'none','stroke-dasharray="6 5"');
  const rect=(x,y,w,h,fill,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.4,fill);

  function sequence(f,stage,v){
    const {min,max}=radialStock(v),{dx,dy,stock,edge}=scanStock(f,v);
    const x=138+.08*v,y=146;
    const ray=d=>'L'+(x+dx*d)+' '+(y+dy*d);
    const row=(y,name,value,places=2)=>label(389,y,name,ice,17)+
      label(389,y+26,(value>0?'+':'')+mm(value,places),value<=0?warm:blue,21);
    return title(t('找正 · 偏心与余量放大','Alignment · offset and stock enlarged'))+
      el(138,y,100,100,end,ice,2)+el(x,y,76,76,'none',warm,2.6)+
      dash('M16 146H272')+dot(138,y,blue,4)+path('M'+x+' 133v26',warm,2)+
      path('M'+x+' '+y+ray(76),ice,2)+
      path('M'+(x+dx*76)+' '+(y+dy*76)+ray(edge),edge<76?warm:blue,6)+
      dot(x+dx*edge,y+dy*edge,blue,5)+dot(x+dx*76,y+dy*76,warm,4)+
      label(138,274,t('橙圈为目标外圆','Orange ring · target'),warm,18)+
      row(69,t('左侧余量','Left stock'),max)+row(150,t('扫描处余量','Stock at probe'),Math.round(stock),3)+
      row(231,t('右侧余量','Right stock'),min)+
      note(min<0?t('右侧缺料，先重新找正','Not enough stock on the right · realign'):
        min===0?t('右侧相切，余量为零','Right edges touch · zero stock'):
        stage===0?t('粗车 → 硬化 → 找正 → 磨削 → 检验','Turn → Harden → Align → Grind → Check'):
        t('目标圆向右移，右侧余量减少','A shift to the right reduces right stock'));
  }

  function fixture(f,stage,i){
    if(i&&stage===2){
      const {gap,sag}=clampCycle(f),y=144+sag-gap;
      // The supported ends stay at the same height. The dashed line marks the unloaded axis.
      const curve=y=>'M68 '+y+'C161 '+(y+sag)+' 184 '+(y+sag)+' 255 '+(y+sag)+
        'S349 '+(y+sag)+' 442 '+y;
      return title(t('两端支承 · 中间压紧','End supports · centre clamp'))+
        path('M68 144C161 '+(144+sag)+' 184 '+(144+sag)+' 255 '+(144+sag)+
          'S349 '+(144+sag)+' 442 144v34C349 '+(178+sag)+' 326 '+(178+sag)+' 255 '+(178+sag)+
          'S161 '+(178+sag)+' 68 178Z',ice,1.6,steel)+
        [68,442].map(x=>path('M'+x+' 178l-25 46h50Z',blue,2,end)+path('M'+(x-32)+' 230h64',ice,2)).join('')+
        dash('M36 161H474',blue)+path(curve(161),dark,2)+dot(255,161+sag)+
        rect(236,y-54,38,34,end)+rect(218,y-20,74,20,copper,warm)+
        (sag>0?arrow(255,49,255,y-59,warm,3,9):'')+
        label(255,265,t('虚线为未受力轴线','Dashed line · unloaded axis'),ice,18)+
        note(f<.2?t('压紧件靠近','Clamp approaches'):f<=.5?t('受力弯曲 · 变形放大','Bending · deflection enlarged'):
          f<.8?t('卸载后弹性恢复','Elastic recovery on unloading'):t('压紧件松开','Clamp released'));
    }
    const spin=stage===1&&!i,angle=spin?1.7*Math.PI*f:0;
    const r=54,cx=132,cy=143,contact=r/Math.SQRT2,base=cy+r*Math.SQRT2;
    const gap=i?38*(1-f):0,shift=spin?46*f:23;
    const point=(x,y)=>dot(x,y,warm,5);
    const locators=[-1,1].map(side=>{
      const x=cx+side*contact,y=cy+contact;
      return point(x,y)+(spin||i?'':arrow(x+side*(50-27*f),y+50-27*f,x+side*7,y+7,blue,3,8));
    }).join('');
    return title(i?t('夹紧 · 保持接触','Clamp · maintain contact'):
      spin?t('只靠槽面 · 仍可转动和滑动','V-block alone · turn and slide'):t('定位 · 两侧槽面支承','Locate · two supporting faces'))+
      path('M26 246V'+(base-106)+'L132 '+base+'L238 '+(base-106)+'V246Z',ice,2,end)+
      el(cx,cy,r,r,steel,ice,2)+locators+
      path('M132 143L'+(cx+40*Math.cos(angle))+' '+(cy+40*Math.sin(angle)),dark,3)+
      point(cx+40*Math.cos(angle),cy+40*Math.sin(angle))+
      rect(321,197,29,49,end)+rect(398,197,29,49,end)+
      shaft(275+shift,159,152,38)+dash('M256 159H499',dark)+
      (i?rect(97,cy-r-gap-15,70,15,copper,warm)+rect(321,106-gap,106,15,copper,warm)+
          arrow(370,46,370,101-gap,warm,3,9):
        spin?arrow(295,89,448,89,warm,3,9)+path('M65 104A77 77 0 0 1 194 96',warm,3)+arrow(193,95,201,107,warm,3):
          [335,412].map(x=>arrow(x,92-28*f,x,114,blue,3,8)).join(''))+
      label(132,273,t('端视图','End view'),ice,17)+label(371,273,t('侧视图','Side view'),ice,17)+
      note(i?t('压紧件将杆压向支承','The clamp holds the rod on the supports'):
        spin?t('绕轴转动与沿轴移动','Rotation and axial travel'):t('两侧接触点确定圆心位置','The two contacts locate the centre'));
  }

  function wear(f,stage,n){
    // Keep the selected reading on screen. Highlight only measured samples.
    const d=partDeviations[n-1],index=Math.min(n-1,Math.floor(n*f));
    const pts=partDeviations.slice(0,n).map((v,j)=>[62+j*38,221-14*v]);
    const [x,y]=pts[index];
    const sweep=2*Math.PI*12*(n*f-index);
    const current=sign(partDeviations[index])+' μm';
    return title(t('加工顺序 · 外径偏差','Production order · diameter deviation'))+
      label(61,62,'μm',ice,16,'start')+label(210,62,t('第 '+(index+1)+' 件','Part '+(index+1))+' · '+current,blue,18)+label(444,62,t('上限 +10','Upper limit +10'),warm,17,'end')+
      [0,5,10].map(v=>label(41,227-14*v,String(v),ice,16,'end')+
        dash('M55 '+(221-14*v)+'H449',v===10?warm:muted)).join('')+
      (n>1?path('M'+pts.join('L'),muted,2):'')+
      (index?path('M'+pts.slice(0,index+1).join('L'),blue,3):'')+
      path('M'+x+' '+y+'V227',warm,1.7)+
      pts.map(([px,py],j)=>dot(px,py,j===index?warm:j<index?blue:muted,j===index?7:5)).join('')+
      Array.from({length:11},(_,j)=>label(62+38*j,246,String(j+1),j===index?warm:ice,16)).join('')+
      path('M55 259H449',muted,1.5)+el(x,y,12,12,'none',warm,2.4).replace('<ellipse ','<ellipse stroke-dasharray="'+sweep+' 76" ')+
      label(255,284,t('选中第 '+n+' 件','Selected part '+n)+' · '+sign(d)+' μm · Ø'+mm(inspectRod(d).diameter,3),ice,18)+
      note(stage===2?t('先复核量具、温度和装夹','Check the gauge, temperature and setup'):
        stage===1&&n>=9?t('第 8 件至第 9 件 · +7 → +6 μm','Parts 8 to 9 · +7 → +6 μm'):
        t('同一测点 · 每件一个读数','Same location · one reading per part'));
  }
  function quality(f,stage,i){
    if(i===0){
      const removed=radialStock(0).min,now=afterGrinding(f*removed);
      const r=59+21*(1-f);
      return title(t('粗车到磨削 · 单边余量放大','Turning to grinding · stock enlarged'))+
        shaft(62,151,210,now.diameter*.0022)+dash('M20 151H306',dark)+
        el(395,151,r,r,copper,ice,2)+el(395,151,59,59,end,blue,2)+
        path('M395 151V'+(151-r),blue,2)+dot(395,151-r)+
        label(164,260,'Ø'+mm(now.diameter),ice,20)+
        label(395,260,t('剩余 ','Left ')+mm((1-f)*removed),ice,18)+
        note(t('初始单边余量 ','Initial radial stock ')+mm(removed));
    }
    const d=sectionDeviations[i-1],reading=inspectRod(d),at=126+129*(i-1);
    const x=255+d*14,gap=22*(1-f);
    return title(t('磨后外径 · 截面 ','Ground diameter · section ')+'ABC'[i-1])+
      shaft(68,110,370,30)+
      [126,255,384].map((a,j)=>path('M'+a+' 80v60',i===j+1?warm:dark,2)+
        label(a+20,117,'ABC'[j],dark,19)).join('')+
      rect(at-23,68-gap,46,12,copper,warm)+rect(at-23,140+gap,46,12,copper,warm)+
      label(255,205,'Ø'+mm(reading.diameter,3)+' · '+sign(d)+' μm',ice,21)+
      path('M50 236H460',muted,2)+rect(115,229,280,14,end,blue)+
      path('M'+x+' 217v34',warm,3)+dot(x,219)+
      [-10,0,10].map(v=>label(255+14*v,275,mm(inspectRod(v).diameter,3),ice,16)).join('')+
      note(!reading.within?t('低于下限 1 μm · 不再磨削','1 μm below limit · do not grind again'):
        d===10?t('恰在上限 · 本例合格','At the upper limit · within range'):t('在范围内 · 继续检查其他截面','In range · check the other sections'));
  }
  const topics={
    sequence:{draw:sequence,parameter,notes:[
      ['从左向右扫描上半圈','Scan the upper half from left to right'],
      ['比较两侧余量','Compare left and right stock'],
      ['试把偏心距调到 0.30 mm','Try an offset of 0.30 mm']]},
    fixture:{draw:fixture,parameter,notes:[
      ['切换定位与夹紧','Compare locating and clamping'],
      ['选择定位，观察两个自由度','Select Locate to see two free motions'],
      ['选择夹紧，观察弯曲和回弹','Select Clamp to see bending and recovery']]},
    wear:{draw:wear,parameter,notes:[
      ['以 30.000 mm 为基准','Reference diameter · 30.000 mm'],
      ['追踪第 8 件到第 9 件的变化','Compare parts 8 and 9'],
      ['尺寸变化不能单独证明磨损','Size alone cannot prove wear']]},
    quality:{draw:quality,parameter,notes:[
      ['切换粗车和磨后三个测点','Compare turning with three ground sections'],
      ['本例忽略测量不确定度','Measurement uncertainty ignored here'],
      ['逐处判断，不能取平均值','Check each section separately']]}
  };
  for(const spec of Object.values(topics))spec.caption=level=>t(...spec.notes[level]);
  return timedFigures(topics,t,el(255,159,244,157,'url(#ma-aura)'));
}
