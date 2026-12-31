// Four independent views of the same nominal sleeve. All size comparisons use
// integer micrometres so that touching a limit never flips due to roundoff.
export const projectedLength=angle=>angle===90?0:40*Math.cos(angle*Math.PI/180);
export const endLand=leg=>(32-20)/2-leg;
export const boreReading=deviation=>({bore:20000+deviation,difference:10+deviation});
export const finishDiameter=cut=>33000-2*cut;

export function sleeveLabs({el,path,arrow,group,ice,warm,steel,end,dark,label,t}){
  const mm=u=>(u/1000).toFixed(3)+' mm';
  const signed=n=>(n>0?'+':'')+n+' μm';
  const dash=d=>path(d,ice,1.3,'none','stroke-dasharray="5 5"');
  const point=(x,y,c=warm)=>el(x,y,5,5,c,dark,1);
  const bar=(x,y,w,h,f)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',ice,1,f);
  const value=(x,y,s,c=ice)=>label(x,y,s,c,20);
  const aura=el(255,152,244,145,'url(#ma-aura)');
  function projection(angle){
    // Edge-on view of the projection plane. The axis lies in the page.
    const a=angle*Math.PI/180,length=projectedLength(angle);
    const x=137+4.6*length,y=218-184*Math.sin(a);
    return label(255,21,t('轴线实长','True length')+' · 40 mm',ice,19)+
      dash('M137 218H355M137 218V263M'+x+' '+y+'V263')+
      (angle?path('M190 218A53 53 0 0 0 '+(137+53*Math.cos(a))+' '+(218-53*Math.sin(a)),warm,2):'')+
      path('M137 218L'+x+' '+y,ice,5)+point(137,218,ice)+point(x,y,ice)+
      arrow(137,228,137,254,ice,2,6)+(angle<90?arrow(x,y+10,x,254,ice,2,6):'')+
      path('M47 263H463',ice,1.5)+path('M137 263H'+x,warm,6)+point(137,263)+point(x,263)+
      value(407,210,angle+'°',warm)+
      value(255,310,t('投影长度','Projected length')+' · '+length.toFixed(1)+' mm',warm);
  }
  function detail(leg){
    // One radial wall, enlarged from the upper right of the axial section.
    const d=leg*24,x=417-d,y=88+d;
    const section=path('M0 0H8V6H'+(40-leg)+'L40 '+(6+leg)+'V12H0Z',ice,.6,steel);
    return label(255,27,t('筒身外缘 · 轴向剖面','Body edge · axial section'),ice,19)+
      group('translate(31 79.8) scale(3.6)',section+group('translate(0 44) scale(1 -1)',section))+
      dash('M15 159H197M174 101L253 66M174 106L253 246')+el(172,105,17,17,'none',warm,2)+
      path('M251 88H'+x+'L417 '+y+'V232H251',ice,2,'url(#sl-hatch)')+
      dash('M251 88V232M'+x+' 88H417V'+y)+
      path('M'+x+' 88L417 '+y,warm,4)+point(x,88)+point(417,y)+
      path('M417 '+y+'H465M417 232H465',ice,1.2)+
      arrow(452,(y+232)/2,452,y,warm,2,7)+arrow(452,(y+232)/2,452,232,warm,2,7)+
      label(327,63,leg?leg+' × 45°':t('锐边','Sharp edge'),warm,19)+
      value(255,306,t('端面剩余宽度','Flat end width')+' · '+endLand(leg)+' mm',warm);
  }
  function gauge(deviation){
    const {bore,difference}=boreReading(deviation);
    const ticks=Array.from({length:15},(_,i)=>group('rotate('+((i-7)*20)+' 126 147)',
      path('M126 53V'+(i%2?67:61),ice,2))).join('');
    const needle=group('rotate('+(4*deviation)+' 126 147)',arrow(126,157,126,70,warm,4,8));
    return el(126,147,101,101,end,ice,2)+el(126,147,96,96,dark,ice)+ticks+needle+point(126,147)+
      value(126,37,'0')+value(20,224,'−')+value(232,224,'+')+
      value(360,66,t('基准孔','Reference bore'))+value(360,97,'20.000 mm')+
      value(360,153,t('测得孔径','Measured bore'))+value(360,184,mm(bore),warm)+
      label(360,237,t('轴','Shaft')+' · 19.990 mm',ice,18)+
      value(255,306,t('孔减轴','Bore − shaft')+' · '+signed(difference),warm);
  }
  function integration(cut){
    const diameter=finishDiameter(cut),x=u=>255+1.9*(u-32000);
    const edge=60+cut/50;
    const status=diameter<31980?t('偏小','Undersize'):diameter>32020?t('偏大','Oversize'):t('尺寸在限内','Within limits');
    return value(255,31,t('粗车后','After roughing')+' · Ø33 mm')+
      bar(60,56,67,88,steel)+bar(127,edge,300,200-2*edge,steel)+
      dash('M127 60H446M127 140H446M42 100H460')+
      arrow(416,46,416,edge,warm,2,6)+path('M127 '+edge+'H427M127 '+(200-edge)+'H427',warm,3)+
      label(255,173,t('外径极限放大图','Diameter limits · enlarged'),ice,18)+
      bar(x(31980),198,76,27,end)+path('M40 225H470',ice,1.5)+
      path('M'+x(diameter)+' 191V229',warm,3)+point(x(diameter),191)+
      label(x(31980),251,'31.980',ice,18,'end')+label(x(32020),251,'32.020',ice,18,'start')+
      value(255,305,mm(diameter)+' · '+status,warm);
  }
  const drawings={projection,detail,gauge,integration};
  function parameter(id){
    return {
      projection:{name:t('轴线与投影面夹角','Angle to plane'),min:0,step:9,unit:'°'},
      detail:{name:t('倒角直角边长','Chamfer leg'),min:0,step:.25,unit:' mm'},
      gauge:{name:t('相对基准的读数','Gauge reading'),min:-15,step:5,format:signed},
      integration:{name:t('精车径向切深','Radial depth of cut'),min:450,step:10,format:mm}
    }[id];
  }
  return {initial:{projection:15,detail:14,gauge:15,integration:15},parameter,
    draw:(id,v)=>aura+drawings[id](v)};
}
