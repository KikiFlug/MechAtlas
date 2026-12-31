// Simply supported 1 m beam. Neglect self-weight. Keep the left segment,
// taking the cut immediately BEFORE the point force at midspan.
export function cutForces(cm) {
  const included=cm>50?500:0;
  return {included,down:250-included,moment:250*cm/100-included*(cm-50)/100};
}

// Uniaxial tension. Angle from horizontal to the outward normal.
// Report magnitudes, with the tangential component drawn along the cut.
export function planeStress(degrees) {
  const a=degrees*Math.PI/180, c=degrees===90?0:Math.cos(a),s=Math.sin(a);
  return {c,s,normal:100*c*c,shear:100*s*c};
}

// Linear elasticity, uniform rectangular section. N and mm throughout.
export function beam(load,height) {
  const inertia=20*height**3/12;
  return {moment:load/4,deflection:load*1000**3/(48*200000*inertia)};
}

export function sectionLabs({el,path,arrow,group,ice,warm,steel,end,dark,label,t}){
  const dashed=(d,c=ice)=>path(d,c,1.6,'none','stroke-dasharray="6 5"');
  const text=(x,y,v,c=ice,n=19)=>label(x,y,v,c,n);
  const pin=y=>path('M55 '+y+'l-17 24h34Z M32 '+(y+28)+'h46',ice,2,end);
  const roller=y=>el(455,y+12,12,12,end,ice,2)+path('M432 '+(y+28)+'h46',ice,2);
  const beamBar=(y,x)=>path('M55 '+y+'H'+x+'v18H55Z',ice,1,steel);

  function cut(cm){
    const {included,down,moment}=cutForces(cm),x=55+4*cm;
    const mid=cm===50;
    // Offset only the cut marker at the load to distinguish the one-sided limit.
    const mark=mid?x-4:x;
    const shear=down>0?arrow(x,225,x,264,warm,3,9):arrow(x,264,x,225,warm,3,9);
    return text(255,23,'500 N',warm)+arrow(255,34,255,68,warm,4,10)+
      beamBar(72,455)+pin(90)+roller(90)+
      dashed('M'+mark+' 55V197',warm)+
      text(115,30,t('跨度 1 m','Span 1 m'))+
      text(410,148,mid?t('载荷左侧','Just left of load'):t('左段受力','Left segment'))+
      beamBar(200,x)+(included?arrow(255,148,255,195,warm,4,10):'')+
      arrow(55,264,55,221,ice,3,9)+text(55,288,'250 N')+
      path('M'+x+' 199v20',warm,4)+shear+text(x,288,'250 N',warm)+
      group('translate('+x+' 209)',path('M16 28A32 32 0 0 0 16 -28',ice,3)+path('M10 -31l12 -1 -4 10Z',ice,1,ice))+
      text(x+81,216,moment+' N·m',ice,18)+
      text(255,320,t('截面剪力','Shear at cut')+(down>0?' ↓  ·  ':' ↑  ·  ')+t('弯矩','Bending moment')+' ↺',ice,18);
  }

  function plane(deg){
    const {c,s,normal,shear}=planeStress(deg);
    const vector=(x,y,color)=>{
      const len=Math.hypot(x,y);
      return len<.01?'':arrow(0,0,x,y,color,Math.min(4,len/3),Math.min(10,len*.5));
    };
    return text(255,29,t('单向拉伸','Uniaxial tension')+' · 100 MPa')+
      group('translate(158 163)',
        el(0,0,108,108,dark,ice,1.5)+
        group('rotate('+(-deg)+')',path('M0 -108A108 108 0 0 0 0 108Z',ice,1,end)+
          path('M0 -108V108',ice,2.2)+dashed('M0 0H110'))+
        dashed('M0 0H119')+
        (deg?path('M55 0A55 55 0 0 0 '+55*c+' '+(-55*s),warm,1.6):'')+
        vector(normal*c,-normal*s,warm)+vector(shear*s,shear*c,ice)+el(0,0,3,3,ice))+
      text(391,90,t('正应力','Normal stress'),warm)+text(391,121,normal.toFixed(1)+' MPa',warm,24)+
      text(391,193,t('剪应力大小','Shear magnitude'))+text(391,224,shear.toFixed(1)+' MPa',ice,24)+
      text(255,313,!shear?t('主平面 · 剪应力为零','Principal plane · zero shear'):
        deg===45?t('此时剪应力最大','Maximum shear magnitude'):t('沿截面与垂直截面的分量','Along and across the cut'),ice,18);
  }

  function flex(load,h,measure){
    const {moment,deflection}=beam(load,h);
    const sag=deflection*48,half=h*.42,base=126,mid=base+sag;
    // Exact cubic on each half span, with horizontal tangent at the centre.
    const curve=y=>'M55 '+y+'C121.667 '+(y+sag/2)+' 188.333 '+(y+sag)+' 255 '+(y+sag)+
      'S388.333 '+(y+sag/2)+' 455 '+y;
    const lower=base+half;
    const body=curve(base-half)+'V'+lower+'C388.333 '+(lower+sag/2)+' 321.667 '+(lower+sag)+
      ' 255 '+(lower+sag)+'S121.667 '+(lower+sag/2)+' 55 '+lower+'Z';
    const top=mid-half;
    const reference=path('M55 126H455',dark,3,'none','stroke-dasharray="6 5"')+dashed('M55 126H455');
    const dimension='M248 '+base+'h14M255 '+base+'V'+mid+'M248 '+mid+'h14';
    return text(255,24,load+' N',warm,21)+
      (load?arrow(255,measure?36:top-21-.057*load,255,measure?Math.min(base-9,top-5):top-5,warm,4,10):'')+
      pin(lower)+roller(lower)+path(body,ice,1.4,steel)+
      (measure?reference+path(curve(base),dark,2)+
        path(dimension,dark,5)+path(dimension,warm,2.5)+
        text(255,236,t('跨中下挠','Midspan drop')+'  '+deflection.toFixed(3)+' mm',warm,22)+
        text(255,273,t('宽 20 mm · 弹性模量 200 GPa','Width 20 mm · Modulus 200 GPa'),ice,18):
        dashed(curve(base),dark)+(load?
          path(curve(base-half),warm,3)+path(curve(lower),ice,3)+
          text(129,82,t('上侧受压','Compression'),warm)+text(255,236,t('下侧受拉','Tension')):'')+
        text(255,273,t('跨中弯矩','Midspan moment')+'  '+moment+' N·m',warm,21))+
      text(255,313,t('简支梁 · 跨度 1 m · 变形放大','Simple supports · 1 m span · Sag enlarged'),ice,18);
  }
  return {
    'internal-loads':{name:t('距左支座','Cut from left support'),min:25,step:5,unit:' cm',initial:13,draw:cut},
    'stress-state':{name:t('截面法线与拉伸方向夹角','Angle from pull to normal'),min:0,step:9,unit:'°',initial:15,draw:plane},
    bending:{name:t('跨中载荷','Midspan load'),min:0,step:100,unit:' N',initial:15,draw:f=>flex(f,40,false)},
    deflection:{name:t('矩形截面高度','Section height'),min:30,step:3,unit:' mm',initial:15,draw:h=>flex(500,h,true)}
  };
}
