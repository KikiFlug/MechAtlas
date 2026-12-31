// Quasi-static loading. The slider sets the specimen or target, never elapsed time.
import {pinStress} from './shaft-labs.js';
export {mountMotion} from './transmission-labs.js?v=components-1';

export function axialState(forceKN){
  // E in MPa, original length in mm and area in mm².
  return {stress:forceKN*1000/100,extension:forceKN*1000*200/(100*200000)};
}
export function columnState(lengthM,percent){
  // Pin-ended Euler column, EI = 1 kN m². At the critical load the
  // eigenmode has no prescribed amplitude. Reveal an illustrative shape only.
  const critical=Math.PI**2/lengthM**2;
  return {critical,force:critical*percent/100,mode:percent===100};
}
export function jointState(d,percent){
  const {shear,bearing}=pinStress(d);
  return {force:6*percent/100,shear:shear*percent/100,bearing:bearing*percent/100};
}

export function deformationLabs({el,path,arrow,group,shaft,ice,warm,steel,end,dark,copper,label,t},labs,torsion){
  const white='#e3f4ff',dash='stroke-dasharray="5 5"';
  const text=(x,y,s,c=ice,n=19)=>label(x,y,s,c,n);
  const glow=el(255,160,248,150,'url(#ma-aura)');
  const num=n=>Number(n.toFixed(2));
  function axial(target,stage,pct){
    const f=target*pct/100,sign=stage?-1:1;
    const {extension,stress}=axialState(f*sign);
    const left=136-extension*210,right=510-left;
    let art=glow+text(255,28,(!f?t('未加载','Unloaded'):stage?t('受压','Compression'):t('受拉','Tension'))+'  ·  '+num(f)+' kN',warm,22)+
      path('M136 91V61H374V91M136 53V70M374 53V70',ice,1.6)+
      text(255,89,t('原长','Original length')+'  200 mm')+
      shaft(left,154,right-left,39,steel,.31);
    for(let j=1;j<=5;j++){
      const x=left+(right-left)*j/6;
      art+=path('M'+x+' 115a12.09 39 0 0 1 0 78',dark,1.6);
    }
    art+=path('M136 94V221M374 94V221',dark,3,'none',dash)+path('M136 94V221M374 94V221',ice,1.6,'none',dash);
    if(f){
      const len=12+f*6;
      for(const [x,dir] of [[left-17,-1],[right+17,1]]){
        const outer=x+dir*len;
        art+=arrow(stage?outer:x,154,stage?x:outer,154,warm,4,11);
      }
    }
    return art+path('M'+left+' 202V232H'+right+'V202',warm,1.8)+
      text(255,265,t('长度变化','Length change')+'  '+(extension>0?'+':'')+extension.toFixed(3)+' mm',warm,22)+
      text(255,304,t('正应力','Normal stress')+'  '+num(stress)+' MPa',white);
  }

  // A dark outline keeps contact arrows legible over the polished plate.
  const contact=(x,y,to,color)=>arrow(x,y,to,y,dark,6,10)+arrow(x,y,to,y,color,2.8,7);
  function joint(d,stage,pct){
    const {force,shear,bearing}=jointState(d,pct);
    const r=d*2.5,shift=shear/6.4,top=255-shift,bottom=255+shift;
    // Magnify opposite sideways displacements. Keep the pin continuous and
    // each hole edge coincident with its side of the pin in the section.
    const cx=y=>255+shift*Math.max(-1,Math.min(1,(y-140)/50));
    let art=glow+text(255,26,t('单剪 · 板厚 6 mm','Single shear · Plate thickness 6 mm'))+
      path('M'+(91-shift)+' 90H'+(top-r)+'L'+(cx(138)-r)+' 138H'+(91-shift)+'Z M'+(top+r)+' 90H'+(358-shift)+'V138H'+(cx(138)+r)+'Z',ice,1,steel)+
      path('M'+(152+shift)+' 142H'+(cx(142)-r)+'L'+(bottom-r)+' 190H'+(152+shift)+'Z M'+(cx(142)+r)+' 142H'+(419+shift)+'V190H'+(bottom+r)+'Z',ice,1,steel)+
      group('translate('+top+' 65) rotate(90)',path('M0 '+(-r)+'H25L125 '+(-r-2*shift)+'h23v'+(2*r)+'h-23L25 '+r+'H0A'+(.22*r)+' '+r+' 0 0 1 0 '+(-r)+'Z',white,1,copper))+
      el(bottom,213,r,.22*r,end,white)+
      path('M'+top+' 65V90L'+bottom+' 190V213',dark,2,'none',dash)+
      text(46,87,num(force)+' kN',warm,18)+text(464,145,num(force)+' kN',warm,18);
    if(force)art+=arrow(85-shift,114,85-shift-12-force*7,114,warm,4,10)+
      arrow(425+shift,166,425+shift+12+force*7,166,warm,4,10);
    if(stage===2){
      if(force)for(const y of [99,113,127,153,167,181]){
        const direction=y<140?1:-1,x=cx(y)+direction*r;
        art+=contact(x,y,x+direction*(10+4*force),warm);
      }
      art+=text(255,249,t('孔壁受压 · 投影面积','Hole contact · Projected area')+' '+6*d+' mm²',warm,18);
    }else{
      art+=path('M156 140H354',dark,5)+path('M156 140H354',ice,2.8,'none',dash)+
        text(255,249,t('销的剪切面','Pin shear area')+' · '+(Math.PI*d*d/4).toFixed(1)+' mm²',ice,18);
      if(force)for(const y of [111,169]){
        const dir=y<140?1:-1,x=cx(y)+dir*(r+4);
        art+=contact(x+dir*(10+4*force),y,x,ice);
      }
    }
    return art+text(132,283,t('平均剪应力','Average shear'),ice,18)+text(378,283,t('名义挤压应力','Nominal bearing'),warm,18)+
      text(132,313,shear.toFixed(1)+' MPa',ice,22)+text(378,313,bearing.toFixed(1)+' MPa',warm,22);
  }

  const curve=Array.from({length:51},(_,j)=>(j?'L':'M')+(271+3.9*j)+' '+(207-105/(1+j/50)**2)).join('');
  function column(cm,stage,pct){
    const L=cm/100,{critical,force,mode}=columnState(L,pct);
    const a=165-L*47,b=330-a,x=116,px=271+(cm-100)*1.95,py=207-105/L**2;
    const line=Array.from({length:41},(_,i)=>(i?'L':'M')+(x+(mode?43:0)*Math.sin(Math.PI*i/40))+' '+(a+(b-a)*i/40)).join('');
    const support=y=>el(x,y,9,9,end,white,2)+el(x,y,3,3,ice);
    const length=12+pct*.32;
    return glow+path('M'+x+' '+a+'V'+b,ice,2,'none',dash)+
      path(line,white,17)+path(line,mode?warm:'#6695b7',14)+path(line,mode?'#a04d20':dark,2)+
      support(a)+support(b)+
      (pct?arrow(x,a-13-length,x,a-13,warm,3.5,10)+arrow(x,b+13+length,x,b+13,warm,3.5,10):'')+
      path('M86 '+a+'H66V'+b+'H86',ice,1.6)+
      group('translate(51 165) rotate(-90)',text(0,0,L.toFixed(1)+' m'))+
      text(368,29,t('临界载荷','Critical load'),ice)+text(368,61,critical.toFixed(2)+' kN',white,24)+
      path('M261 88V207H478',ice,1.6)+path(curve,ice,3)+
      path('M'+px+' '+py+'V207',warm,1.5,'none',dash)+el(px,py,6,6,warm,dark)+
      text(271,232,'1 m')+text(466,232,'2 m')+
      text(354,274,t('轴向压力','Axial load')+'  '+force.toFixed(2)+' kN',warm,20)+
      text(354,307,mode?t('可能的屈曲形状','Possible buckling mode'):t('理想直杆','Ideal straight column'),white);
  }

  return {
    'axial-loads':{min:1,step:1,unit:' kN',name:t('目标载荷','Target load'),initial:15,draw:axial,
      caption:t('截面 100 mm² · 弹性模量 200 GPa · 变形放大','Area 100 mm² · Modulus 200 GPa · Change enlarged')},
    'shear-bearing':{...labs['shear-bearing'],draw:joint,caption:t('剪切变形放大 · 载荷上限 6 kN','Shear enlarged · Peak load 6 kN')},
    torsion:{name:t('半径','Radius'),min:10,step:1,unit:' mm',initial:10,draw:(r,s,pct)=>torsion(r,pct),
      caption:t('实心圆轴 · 线弹性 · 变形放大','Solid shaft · Linear elastic · Twist exaggerated')},
    bending:{...labs.bending,name:t('跨中目标载荷','Target midspan load'),draw:(load,s,pct)=>labs.bending.draw(load*pct/100)},
    buckling:{min:100,step:10,initial:10,format:cm=>(cm/100).toFixed(1)+' m',name:t('杆长','Column length'),draw:column,
      caption:t('两端铰支 · 抗弯刚度不变 · 侧弯仅示意','Pinned ends · Fixed bending stiffness · Mode not to scale')}
  };
}
