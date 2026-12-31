// Diameters come from the workshop. The inspection exercise compares integer µm.
import {measures} from './workshop-model.js';
const diameter=stage=>Math.round(measures('process',{stage}).diameter*1000);
const blank=diameter(0),rough=diameter(1),target=diameter(2);
const tolerance=10;
// Signed micrometre readings shared by the static and animated examples.
export const partDeviations=Object.freeze([1,0,2,3,2,4,5,7,6,9,10]);
export const sectionDeviations=Object.freeze([-11,0,10]);
export function inspectRod(deviation){
  return {diameter:target+deviation,within:Math.abs(deviation)<=tolerance};
}
export function turningPass(stage,value){
  const rpm=stage===0?value:600, feed=stage===1?value:15, cut=stage===2?value:27;
  const m=measures('turning',{rpm,feed,cut});
  return {...m,rpm,feed,cut,stock:(Math.round(m.diameter*1000)-target)/2};
}

export function machiningLabs({t,el,path,arrow,shaft,steel,dark,copper,ice,warm,label}){
  const mm=(u,places=2)=>(u/1000).toFixed(places)+' mm';
  const title=text=>label(255,29,text,ice,20);
  const note=text=>label(255,308,text,warm,21);
  const muted='#7eabc4';
  const dash=(d,c=muted)=>path(d,c,1.6,'none','stroke-dasharray="6 6"');
  const rect=(x,y,w,h,f,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.3,f);
  const pin=(x,y,c=warm)=>el(x,y,5,5,c,dark,1.2);
  const size=(x,right,y,text,c=ice)=>path('M'+x+' '+(y-7)+'v14M'+right+' '+(y-7)+'v14',c,1.7)+
    arrow((x+right)/2,y,x,y,c,1.6,6)+arrow((x+right)/2,y,right,y,c,1.6,6)+label((x+right)/2,y-12,text,c,18);
  function route(i){
    const d=[blank,rough,rough,target][i],r=d/480;
    const layer=i===2?5:3.75;
    return title([t('圆棒毛坯','Round stock'),t('粗车后','After rough turning'),
      t('表面硬化后','After surface hardening'),t('磨削后','After grinding')][i])+
      shaft(80,151,222,r)+dash('M39 151H328')+
      el(403,151,r,r,i>=2?copper:steel,ice,2)+
      (i>=2?el(403,151,r-layer,r-layer,steel,dark,1.2):'')+
      (d>target?el(403,151,target/480,target/480,'none',warm,2).replace('<ellipse ','<ellipse stroke-dasharray="5 4" '):'')+
      label(181,259,'Ø'+mm(d),ice,20)+label(403,259,t('截面','Section'),ice,18)+
      note(t('单边余量','Radial stock')+' · '+mm((d-target)/2));
  }
  function turning(i,stage,quiz){
    const m=turningPass(stage,[300+50*i,5+2*i,20+i][stage]);
    const r=m.diameter*2,edge=224,y=157-r;
    const rpm=m.rpm+t(' 转/分',' rpm'),f=(m.feed/100).toFixed(2)+t(' mm/转',' mm/rev');
    const rate=m.travel.toFixed(1)+' mm/min',speed=m.speed.toFixed(1)+' m/min';
    // The left portion has not yet passed the cutting edge. Feed is towards the left.
    const pitch=.79*m.feed;
    const tracks=Array.from({length:Math.floor(176/pitch)},(_,j)=>{
      const x=edge+pitch*(j+1);
      return path('M'+x+' '+y+'q13 '+r+' 0 '+(2*r),'#28516e',1.4);
    }).join('');
    const work=shaft(77,157,147,72)+shaft(edge,157,188,r)+tracks+dash('M35 157H461')+
      path('M224 '+y+'l-8 -37 31 8 17 29Z',warm,2,copper)+pin(edge,y)+
      arrow(202,62,202-m.travel*.86,62,warm,3,9)+
      label(353,66,t('切深 ','Depth ')+(m.cut/10).toFixed(1)+' mm',ice,18)+
      path('M67 99C21 109 21 204 67 215',ice,2.6)+arrow(52,208,67,215,ice,2.6,8);
    if(quiz)return title('Ø36 mm · '+rpm)+work+note(f);
    return title('Ø36 mm · '+rpm+' · '+f)+work+
      (stage===2?label(255,264,t('车后直径','Turned diameter')+' · '+m.diameter.toFixed(2)+' mm',ice,19)+
        note(t('单边余量','Radial stock')+' · '+mm(m.stock)):
        label(255,264,t('切削速度','Cutting speed')+' · '+speed,ice,19)+note(t('轴向进给','Axial feed')+' · '+rate));
  }
  function planning(i){
    // Hold the right-hand length at 70 mm. Enlarge length differences in the sketch.
    const left=62-(i-5)*7,x=205,right=456;
    const L=100000+(i-5)*100;
    return title(t('从右端面定位 · 变化放大','Right datum · Changes enlarged'))+
      size(left,right,76,mm(L))+shaft(left,162,x-left,50)+shaft(x,162,267,30)+
      dash('M7 162H496M'+left+' 86V272M'+x+' 112V271M'+right+' 86V271')+
      path('M'+right+' 105v112',warm,3)+size(left,x,265,mm(L-70000),warm)+size(x,right,265,'70.00 mm')+
      note(t('左段变化','Left length change')+' · '+(i>5?'+':'')+mm((i-5)*100));
  }
  function finish(i){
    const height=i?6:20;
    const profile=Array.from({length:15},(_,j)=>'l12 '+(-height)+' 12 '+height).join('');
    return title(t('同一外径 · 表面局部放大','Same diameter · Surface detail'))+
      shaft(85,104,340,41)+el(250,68,29,29,'none',warm,2)+
      dash('M227 85L75 193M273 85L435 193')+
      rect(55,184,400,78,dark,muted)+path('M75 239'+profile,warm,3)+
      dash('M75 '+(239-height/2)+'H435')+
      note(i?t('较浅的刀痕','Shallower tool marks'):t('较深的刀痕','Deeper tool marks'));
  }
  const trend=partDeviations;
  function wear(i){
    const points=trend.slice(0,i+1).map((d,j)=>[65+38*j,245-d*15]);
    return label(55,27,t('直径偏差','Diameter deviation')+' (μm)',ice,18,'start')+
      rect(65,95,380,150,'#183e55',muted)+dash('M65 95H445',warm)+
      label(445,79,t('上限 +10','Upper limit +10'),warm,17,'end')+
      [0,5,10].map(n=>label(48,251-n*15,String(n),ice,16,'end')).join('')+
      (i?path('M'+points.join('L'),ice,2.5):'')+
      points.map(([x,y],j)=>pin(x,y,j===i?warm:ice)).join('')+
      [1,3,5,7,9,11].map(n=>label(65+(n-1)*38,270,String(n),ice,16)).join('')+
      note(t('第 '+(i+1)+' 件','Part '+(i+1))+' · +'+trend[i]+' μm · '+mm(target+trend[i],3));
  }
  function quality(i,stage,quiz){
    if(i===0||quiz){
      return title(t('粗车后 · 单边余量放大','Rough turn · Stock enlarged'))+
        shaft(75,144,219,70)+el(394,144,70,70,copper,ice,2)+el(394,144,57,57,steel,ice,1.5)+
        label(255,255,'Ø'+mm(rough)+' → Ø'+mm(target),ice,20)+
        note(quiz?t('求单边余量','Find the radial stock'):t('单边余量','Radial stock')+' · '+mm((rough-target)/2));
    }
    const d=sectionDeviations[i-1],m=inspectRod(d),x=255+d*13,at=[0,130,255,380][i];
    return title(t('磨后外径 · 三个截面','Ground diameter · Three sections'))+
      shaft(70,111,370,35)+[130,255,380].map((a,j)=>{
        const c=i===j+1?warm:muted;
        return label(a,60,'ABC'[j],c,18)+path('M'+a+' 71v81',c,i===j+1?3:1.5);
      }).join('')+pin(at,147)+
      label(255,186,'Ø'+mm(m.diameter,3),warm,22)+
      path('M60 222H450',muted,3)+rect(125,215,260,14,'#39788e')+
      path('M'+x+' 201v39',warm,3)+pin(x,201)+
      [125,255,385].map((a,j)=>label(a,262,((target+(j-1)*tolerance)/1000).toFixed(3),ice,18)).join('')+
      note(!m.within?t('低于下限','Below lower limit'):d===tolerance?t('恰在上限','At upper limit'):t('在范围内','Within limits'));
  }
  function parameter(id,stage=0){
    switch(id){
      case 'route':return {name:t('工序','Stage'),options:[t('毛坯','Blank'),t('粗车','Turn'),t('硬化','Harden'),t('磨削','Grind')]};
      case 'quality':return {name:t('测量位置','Check'),options:[t('粗车后','Rough'),t('磨后 A','A'),t('磨后 B','B'),t('磨后 C','C')]};
      case 'finish':return {name:t('表面轮廓','Profile'),options:[t('较深刀痕','Deep marks'),t('较浅刀痕','Shallow marks')]};
      case 'planning':return {name:t('总长','Overall length'),min:995,step:1,format:n=>mm(n*100)};
      case 'wear':return {name:t('测量件序号','Part number'),min:1,step:1,unit:''};
      case 'turning':return [
        {name:t('主轴转速','Spindle speed'),min:300,step:50,unit:t(' 转/分',' rpm')},
        {name:t('每转进给量','Feed per turn'),min:5,step:2,format:n=>(n/100).toFixed(2)+t(' mm/转',' mm/rev')},
        {name:t('径向切深','Radial depth'),min:20,step:1,format:n=>(n/10).toFixed(1)+' mm'}
      ][stage];
    }
  }
  const diagrams={route,quality,turning,wear,planning,finish};
  return {initial:{route:10,turning:16,wear:10,quality:10,planning:15,finish:10},parameter,
    draw:(id,i,stage,quiz)=>diagrams[id](i,stage,quiz)};
}
