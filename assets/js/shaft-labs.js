// Inputs are peak strain in microstrain, pin diameter in mm, spacing in cm and load angle in degrees.
export function unload(micro){
  const elastic=Math.min(micro,1000);
  return {stress:elastic*.2,residual:micro-elastic};
}
export function pinStress(d){
  return {shear:6000/(Math.PI*d*d/4),bearing:6000/(6*d)};
}
export const coupleMoment=cm=>100*cm/100;
export function loadComponents(angle){
  const a=angle*Math.PI/180;
  return {axial:1000*Math.cos(a),radial:1000*Math.sin(a)};
}
export function shaftLabs({el,path,arrow,group,box,shaft,ice,warm,steel,end,dark,copper,label,t}){
  const dash='stroke-dasharray="6 5"',glow=()=>el(255,160,245,152,'url(#ma-aura)');
  function curve(micro){
    // Elastic, perfectly plastic material. Each input is a fresh loading cycle.
    const {stress,residual}=unload(micro);
    const x=76+.18*micro,y=244-.8*stress,u=76+.18*residual;
    return glow()+arrow(76,244,76,40,ice,2,9)+arrow(76,244,485,244,ice,2,9)+
      label(76,26,t('应力','Stress')+' (MPa)',ice,17)+
      label(419,270,t('应变','Strain')+' (%)',ice,17,'end')+
      path('M76 84H256V244M436 84V244','#6194af',1.4,'none',dash)+
      label(65,90,'200',ice,17,'end')+label(76,267,'0',ice,16)+label(256,267,'0.1',ice,16)+
      label(445,268,'0.2',ice,16)+path('M76 244L256 84H436','#668fa9',3)+
      path('M76 244L'+Math.min(x,256)+' '+y+'H'+x,warm,4)+
      (micro?path('M'+x+' '+y+'L'+u+' 244',ice,2.5,'none',dash):'')+
      el(x,y,6,6,warm,dark,1.5)+el(u,244,5,5,ice,dark,1)+
      label(353,31,t('加载至 ','Load to ')+stress+' MPa',warm,19)+
      label(255,311,t('卸载后残留应变','Residual strain')+' · '+(residual/10000).toFixed(2)+'%',ice,21);
  }
  function pin(d,stage){
    const {shear,bearing}=pinStress(d),r=d*2.5,l=255-r,h=255+r;
    // Plate forces on the pin (blue) and the pin's opposite forces on the hole walls (orange).
    let art=glow()+label(255,27,t('单剪 · 每块板厚 6 mm','Single shear · Each plate 6 mm thick'),ice,18)+
      box(91,90,l-91,48,3)+box(h,90,358-h,48,3)+box(152,143,l-152,48,3)+box(h,143,419-h,48,3)+
      group('translate(255 65) rotate(90)',shaft(0,0,153,r,copper,.22))+
      arrow(85,114,18,114,warm,4,12)+arrow(425,167,492,167,warm,4,12)+
      label(51,97,'6 kN',warm,18)+label(461,149,'6 kN',warm,18);
    if(stage===2){
      for(const j of [0,14,28])art+=arrow(h,99+j,h+36,99+j,warm,3)+arrow(l,153+j,l-36,153+j,warm,3);
      art+=path('M'+h+' 90v48M'+l+' 143v48',warm,4)+
        label(255,251,t('孔壁受压 · 投影面积','Hole contact · Projected area')+' '+6*d+' mm²',warm,18);
    }else{
      art+=path('M156 140H354',dark,5)+path('M156 140H354',ice,2.8,'none',dash)+
        arrow(h+42,111,h+4,111,ice,3)+arrow(l-42,168,l-4,168,ice,3)+
        label(255,251,t('销的剪切面','Pin shear area')+' · '+(Math.PI*d*d/4).toFixed(1)+' mm²',ice,18);
    }
    return art+label(132,286,t('平均剪应力','Average shear'),ice,18)+label(378,286,t('名义挤压应力','Nominal bearing'),warm,18)+
      label(132,315,shear.toFixed(1)+' MPa',ice,22)+label(378,315,bearing.toFixed(1)+' MPa',warm,22);
  }
  function couple(cm){
    const a=255-8*cm,b=255+8*cm;
    return glow()+box(58,137,394,29,6)+
      path('M'+a+' 48V231M'+b+' 48V231','#719cb5',1.5,'none',dash)+
      arrow(a,129,a,48,warm,5,14)+arrow(b,172,b,253,warm,5,14)+
      label(a,33,'100 N',warm,20)+label(b,277,'100 N',warm,20)+
      (cm?path('M'+a+' 150H'+b+'M'+a+' 141v18M'+b+' 141v18',dark,2.5):'')+
      label(255,316,(cm?t('顺时针','Clockwise'):t('作用线重合','Same line'))+' · '+coupleMoment(cm)+' N·m',warm,23);
  }
  function bearing(angle){
    const {axial,radial}=loadComponents(angle);
    const x=242+.165*axial,y=100+.165*radial;
    const axes=path('M28 100H468M242 28V273','#729fb9',1.5,'none',dash);
    const tip=(x1,y1,x2,y2,col)=>arrow(x1,y1,x2,y2,col,4,11);
    return glow()+shaft(58,100,184,33)+shaft(121,100,43,63,steel,.40)+
      el(164,100,21,52,dark,ice)+shaft(164,100,78,33)+axes+
      label(378,35,'1 000 N · '+angle+'°',warm,22)+
      label(458,84,t('轴线','Axis'),ice,17)+
      (angle>0&&angle<90?path('M'+x+' 100V'+y+'H242',ice,1.7,'none',dash)+
        tip(242,100,x,100,ice)+tip(242,100,242,y,ice)+
        path('M282 100A40 40 0 0 1 '+(242+.04*axial)+' '+(100+.04*radial),warm,2):'')+
      tip(242,100,x,y,warm)+el(242,100,5,5,warm,dark)+
      label(130,306,t('轴向','Axial')+' · '+Math.round(axial)+' N',ice,21)+
      label(380,306,t('径向','Radial')+' · '+Math.round(radial)+' N',ice,21);
  }
  return {
    properties:{name:t('峰值应变','Peak strain'),min:0,step:200,format:micro=>(micro/10000).toFixed(2)+'%',initial:18,draw:curve,
      caption:t('理想弹塑性模型 · 斜虚线为卸载路径','Ideal plasticity · Sloped dashes show unloading')},
    'shear-bearing':{name:t('销径','Pin diameter'),min:10,step:1,unit:' mm',initial:10,draw:pin},
    couples:{name:t('垂直间距','Spacing'),min:0,step:2,unit:' cm',initial:15,draw:couple},
    'bearing-loads':{name:t('与轴线夹角','Load angle'),min:0,step:9,unit:'°',initial:15,draw:bearing}
  };
}
