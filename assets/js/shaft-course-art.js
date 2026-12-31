import {transmissionArt,mountMotion} from './transmission-labs.js?v=components-1';
// Schematic drawings share the materials map's SVG palette and view boxes.
export function shaftCourseArt({el,path,arrow,group,box,shaft,supports,ice,warm,steel,end,dark,copper,label,t}){
  const dot=(x,y,r=3,c=warm)=>el(x,y,r,r,c);
  const circle=(x,y,r,f=end,s=ice,w=1)=>el(x,y,r,r,f,s,w);
  const wheel=(x,y,r)=>circle(x,y,r,steel)+circle(x,y,r*.7,end)+circle(x,y,r*.2,dark);
  const point=(x,y)=>circle(x,y,4,dark,warm,2);
  const ground=path('M8 55H92M22 56l-7 7M38 56l-7 7M54 56l-7 7M70 56l-7 7M86 56l-7 7');
  const axle=shaft(14,36,43,19)+shaft(57,36,31,11);
  const gear=(x,y,r,n,phase=0)=>{
    const pointAt=(a,h)=>[x+h*Math.cos(a),y+h*Math.sin(a)].join(' ');
    let d='';
    for(let i=0;i<n;i++)for(const [f,h] of [[0,-1.9],[.18,-1.9],[.32,1.9],[.68,1.9],[.82,-1.9]]){
      d+=(d?'L':'M')+pointAt((i+f+phase)*2*Math.PI/n,r+h);
    }
    return path(d+'Z',ice,.55,steel)+circle(x,y,r*.62,end)+circle(x,y,Math.max(5,r*.2),dark,warm,1);
  };
  const bearing=()=>circle(50,35,29,steel)+circle(50,35,24,dark)+circle(50,35,14,steel)+circle(50,35,9,dark)+
    Array.from({length:10},(_,i)=>circle(50+19*Math.cos(i*Math.PI/5),35+19*Math.sin(i*Math.PI/5),4,copper,warm,.5)).join('');
  const spring=path('M25 35H30L33 15L40 55L47 15L54 55L61 15L68 55L71 35H75',ice,3)+box(20,13,4,44,2)+box(75,13,4,44,2)+arrow(1,35,18,35)+arrow(97,35,83,35);
  const block=box(28,31,38,20,5);
  const beam=box(11,33,76,10,4);
  const icons={
    branches:box(13,8,74,4,2)+path('M50 12V31',ice,2)+box(33,32,32,20,3)+arrow(50,40,50,15,ice)+arrow(50,40,50,69),
    models:dot(15,35,5)+arrow(22,35,39,35,ice)+wheel(68,35,24)+dot(80,19),
    'moment-arm':beam+point(17,38)+arrow(80,4,80,28)+path('M17 49v9M80 49v9M17 54H80'),
    couples:beam+arrow(20,32,20,4)+arrow(80,39,80,66)+point(50,37),
    supports:beam+path('M20 43L8 56H32ZM5 59H35M68 59H88',ice,1.6,end)+circle(78,51,7,steel)+arrow(78,42,78,10),
    'free-body':beam+arrow(18,65,18,44,ice)+arrow(82,65,82,44,ice)+arrow(50,4,50,28),
    balance:box(12,35,73,11)+supports()+arrow(51,5,51,29),
    friction:ground+block+arrow(65,39,95,39,ice)+arrow(43,52,13,52),
    rotation:wheel(47,37,26)+arrow(47,11,89,11)+arrow(47,11,47,34,ice)+dot(47,11),
    kinematics:path('M10 6V59H93')+path('M14 55Q50 -27 86 55',ice,2.5)+path('M31 14H69',warm,2)+dot(50,14),
    newton:ground+box(15,23,43,19)+wheel(24,48,6)+wheel(51,48,6)+arrow(58,30,96,30),
    'work-power':box(14,48,24,14,4)+box(14,14,24,14,4)+arrow(49,56,49,12,ice)+arrow(72,56,72,12),
    'design-checks':box(12,35,73,11)+supports()+arrow(51,5,51,29)+path('M15 46Q50 64 86 46',warm,2),
    fatigue:shaft(14,37,70,16)+path('M48 21l5 8-7 6 4 9',dark,4)+path('M48 21l5 8-7 6 4 9',warm,1.8)+arrow(69,4,52,17),
    lubrication:box(13,19,69,11)+box(13,41,69,11)+path('M13 35H82',ice,6)+arrow(33,7,69,7),
    joints:circle(50,38,27,steel)+circle(50,38,15,end)+path('M43 18H57V29H43Z',warm,1,copper)+arrow(81,5,59,18),
    'shaft-layout':axle+arrow(78,5,60,23),
    'bearing-types':bearing(),
    'bearing-loads':shaft(12,40,54,14)+arrow(39,2,39,24,ice)+arrow(96,40,71,40),
    'spur-gears':gear(27,35,16,16)+gear(67,35,24,24,.5),
    'worm-drive':gear(50,42,21,24)+shaft(14,14,71,7)+Array.from({length:8},(_,i)=>path('M'+(19+i*8)+' 7l5 14',warm,2.4)).join(''),
    'belt-chain':wheel(25,36,15)+wheel(72,36,23)+path('M22 21L68 13A23 23 0 1 1 68 59L22 51A15 15 0 0 1 22 21Z',warm,2.5),
    couplings:shaft(7,35,29,9)+shaft(36,35,9,23)+shaft(61,35,31,9)+shaft(56,35,8,23)+arrow(5,15,25,15)+arrow(95,15,75,15),
    springs:spring
  };
  // Nominal perpendicular load. The pivot stays fixed as the load moves along the bar.
  function lever(length,axial){
    const x=55+length*18;
    const beam=box(38,145,397,19,6)+point(55,155)+path('M55 169L32 202H78Z',ice,2,end)+
      path('M55 206V254M'+x+' 170V254M55 240H'+x,ice,1.7)+label((55+x)/2,229,length+' cm',ice,21);
    if(axial){
      // The line of action intersects the pivot regardless of the point of application.
      return beam+path('M18 155H470',dark,2,'none','stroke-dasharray="5 5"')+
        arrow(x,155,x-113,155,dark,5,16)+arrow(x,155,x-111,155,warm,3,12)+point(x,155)+
        label(x-55,123,'100 N',warm,22)+label(255,52,t('作用线穿过支点','Line of action through the pivot'),ice,20)+
        label(255,302,t('力臂','Lever arm')+' = 0 cm  ·  0 N·m',warm,22);
    }
    return beam+arrow(x,55,x,135,warm,5,14)+label(x,42,'100 N',warm,22)+
      label(255,302,'100 N × '+(length/100).toFixed(2)+' m = '+length+' N·m',warm,22);
  }
  // Pitch radii scale with tooth count. The center distance changes accordingly.
  const drive=transmissionArt({el,path,group,arrow,ice,warm,steel,end,dark,label,t});
  // Pin and roller, 1 m apart. Reactions in N for a single 100 N point load.
  function balance(value){
    const right=(value-10)*10,left=100-right,x=70+3.7*right;
    const reaction=(x,n)=>label(x,289,n+' N',ice,21)+
      (n?arrow(x,162+.93*n,x,162,ice,4,Math.min(10,n*.7)):'');
    return box(48,105,414,18,5)+path('M70 123L51 153H89Z M46 156H94M416 156H464',ice,2,end)+
      circle(440,139,15,steel)+arrow(x,44,x,96,warm,5,12)+label(x,32,'100 N',warm,21)+
      reaction(70,left)+reaction(440,right)+label(255,315,t('跨度 1 m · 忽略梁自重','1 m span · Beam weight neglected'),ice,18);
  }
  // Linear spring from free length, k = 2 N/mm. Compression in mm.
  function compression(mm){
    const x=406-6*mm;
    let coils='M85 151H110';
    for(let i=0;i<12;i++)coils+='L'+(110+(x-110)*(i+.5)/12)+' '+(i%2?197:105);
    return path(coils+'L'+x+' 151',ice,5)+box(69,81,15,140,4)+box(x,81,15,140,4)+
      path('M406 72V237M'+x+' 62H406',ice,1.5,'none','stroke-dasharray="5 5"')+
      label((x+406)/2,47,mm+' mm',ice,19)+arrow(x+20+4*mm,151,x+21,151,warm,6,12)+
      label(255,275,'2 N/mm × '+mm+' mm = '+(2*mm)+' N',warm,23)+
      label(255,310,t('储能','Stored energy')+' · '+(mm*mm/1000).toFixed(3)+' J',ice,19);
  }
  // Longitudinal section. The ring's chamfer leaves room for the shaft fillet.
  function shoulderDetail(stage){
    const fillet=stage>0,ring=stage!==1;
    const corner=fillet?'V144A30 30 0 0 0 234 174':'V174H234';
    return el(255,162,244,148,'url(#ma-aura)')+
      path('M37 83H204'+corner+'H473V248H37Z',ice,1.5,steel)+
      path('M18 248H492',dark,2,'none','stroke-dasharray="9 5"')+
      (ring?path('M204 54H414V174H249L204 129Z',ice,1.5,end)+
        path('M204 83V129',warm,4)+label(309,38,t('轴承内圈','Inner ring'),ice,20):'')+
      (fillet?path('M204 144A30 30 0 0 0 234 174',warm,4)+
        arrow(141,193,211,164,dark,2,8)+label(95,196,t('圆角','Fillet'),dark,19):'')+
      (stage===2?path('M204 129L249 174',ice,3)+arrow(334,191,231,157,dark,2,8)+
        label(396,196,t('倒角','Chamfer'),dark,19):'')+
      label(255,292,[t('端面靠紧轴肩','Ring seated against shoulder'),t('轴肩根部平滑过渡','Smooth change at the shoulder'),
        t('倒角避开圆角 · 间隙放大','Chamfer clears fillet · gap enlarged')][stage],ice,19);
  }
  function drawing(id,value,stage=0,termId){
    if(id==='shaft-layout')return shoulderDetail(termId==='fillet'?2:stage);
    if(id==='balance')return balance(value);
    if(id==='springs')return compression(value);
    if(id==='moment-arm')return lever(value,stage===2&&!termId);
    if(id==='spur-gears')return drive.spur(value*2);
    if(id==='belt-chain'&&(stage!==2||termId))return drive.belt((value-10)*2);
    let symbol=icons[id],caption='';
    if(id==='joints'&&(termId==='preload'||(!termId&&stage===1))){
      symbol=box(21,18,53,15,3)+box(21,36,53,15,3)+box(44,6,10,57,1)+box(34,5,30,9,2)+box(35,53,28,9,2)+
        arrow(12,4,12,29)+arrow(12,65,12,39)+arrow(89,4,89,29)+arrow(89,65,89,39);
      caption=t('螺栓受拉 · 被连接件受压','Bolt in tension · Parts in compression');
    }
    if(id==='kinematics')caption=t('横轴为时间 · 纵轴为高度','Time along the horizontal axis · Height upwards');
    if(id==='rotation'&&stage===0&&!termId){
      symbol=beam+arrow(18,28,18,5)+arrow(82,28,82,5);
      caption=t('平动 · 同一时刻的两端速度','Translation · End velocities at the same instant');
    }
    if(id==='bearing-loads'){
      caption=t('蓝色为径向 · 橙色为轴向','Blue: radial · Orange: axial');
    }
    if(id==='bearing-types'&&stage===1&&!termId){
      symbol=circle(50,34,30,steel)+circle(50,34,24,copper)+circle(50,34,19,ice)+circle(50,34,16,end);
      caption=t('滑动轴承 · 油膜厚度放大','Plain bearing · Film thickness exaggerated');
    }
    if(id==='belt-chain'&&stage===2&&!termId){
      symbol=gear(24,35,17,12)+gear(76,35,17,12)+path('M24 16H76A19 19 0 0 1 76 54H24A19 19 0 0 1 24 16',warm,4,'none','stroke-dasharray="5 3"');
      caption=t('链与链轮啮合示意','Chain engaging sprockets');
    }
    return el(255,163,239,162,'url(#ma-aura)')+circle(255,163,151,'none','#406883')+
      circle(255,163,141,'none','#35556c')+group('translate(66 31) scale(3.78)',symbol)+(caption?label(255,320,caption,ice,17):'');
  }
  return {icons,drawing,mountMotion};
}
