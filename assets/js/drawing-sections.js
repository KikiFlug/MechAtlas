import {timedFigures} from './timed-figure.js?v=drawing-1';
import {sleeveLabs,endLand} from './sleeve-labs.js';

// Axial distances and radii in mm. The flange is at the left end.
const length=40, flange=8, outer=22, body=16, bore=10;
export const wallThickness=d=>d/2-bore;
export function probe(f,slot){
  const y=30*f-15;
  return {y,empty:y>(slot?-13:-bore)&&y<bore};
}
export function station(index){
  return index?{x:4,r:outer}:{x:24,r:body};
}
export function insertion(f){
  const gap=46*(1-f);
  return {gap,tip:44-gap,overlap:Math.min(length,Math.max(0,44-gap))};
}

export function drawingSections(tools,parameter){
  const {el,path,group,arrow,label,ice,warm,dark,steel,copper,t}=tools;
  const lab=sleeveLabs(tools);
  const hatch='url(#sl-hatch)';
  const at=(x,y,s,body)=>group('translate('+x+' '+y+') scale('+s+')',body);
  const txt=(x,y,s,c=ice,n=18)=>label(x,y,s,c,n);
  const dash=(d,c=ice,w=.45,p='3 2')=>path(d,c,w,'none','stroke-dasharray="'+p+'"');
  const axis=d=>dash(d,ice,.4,'7 1 1 1');
  const point=(x,y,c=warm,r=4.5)=>el(x,y,r,r,c,dark,r*.3);
  const mirror=shape=>group('scale(1 -1)',shape);
  // Reflect geometry only. Mirroring the pattern would change the hatch direction on one part.
  const wall=(r=body,inside=bore,sign=-1)=>path('M0 '+sign*outer+'H8V'+sign*r+'H40V'+sign*inside+'H0Z',ice,.55,hatch);
  const bottom=wall(body,bore,1);
  const outside=path('M0 0V-22H8V-16H40V0',ice,.55,steel)+path('M8 -16V0',ice,.55);
  function profile(mode=0,slot=false){
    const hidden=mode===2?dash('M0 '+(slot?-13:-10)+'H40M0 10H40'):'';
    return (mode?outside:wall(body,slot?13:10))+(mode===2?mirror(outside):bottom)+
      hidden+(slot&&!mode?path('M0 -9.539H40',ice,.45):'')+axis('M-4 0H44');
  }
  function sections(f,stage,mode){
    // A longitudinal groove on the upper side only makes the bore asymmetric.
    const slot=stage===2,{y,empty}=probe(f,slot);
    const opening=slot?path('M-3 -9.539V-13H3V-9.539A10 10 0 1 1 -3 -9.539Z',warm,.6,dark):
      el(0,0,10,10,dark,warm,.6);
    const end=el(0,0,22,22,dark,ice,.6)+el(0,0,16,16,steel,ice,.6)+opening+
      axis('M-24 0H24')+dash('M0 -24V24',ice,.4);
    const read=empty?t('空腔','Void'):t('实体材料','Solid material');
    const state=[t('全剖','Full section'),t('半剖','Half section'),t('外形','Exterior')][mode];
    const py=158+y*4.6;
    return txt(126,28,state)+txt(383,28,slot?t('上侧开槽','Groove at top'):t('右端视图','Right end view'))+
      at(34,158,4.6,profile(mode,slot))+at(383,158,4.6,end)+
      dash('M144.4 '+py+'H383',warm,1.4,'4 5')+point(144.4,py)+point(383,py)+txt(255,307,read,warm,21);
  }

  function cut(f,stage,index){
    const {x,r}=station(index),rib=stage===2;
    // Looking towards the flange. A removed profile omits all material behind the plane.
    const axial=profile()+(rib?path('M8 -16V-22L40 -16Z',warm,.7,dark):'');
    const height=outer-(x-flange)*(outer-body)/(length-flange);
    const crest=rib&&!index?'M-2 -15.875V-'+height+'H2V-15.875A16 16 0 1 1 -2 -15.875Z':'';
    const ring=(crest?path(crest,ice,.65,hatch):el(0,0,r,r,hatch,ice,.65))+
      el(0,0,10,10,dark,ice,.6)+axis('M-24 0H24M0 -24V24');
    const a=Math.PI*(1.5*f-.25);
    const trace=point(r*Math.cos(a),r*Math.sin(a),warm,1);
    const behind=index?'':el(0,0,outer,outer,dark,warm,.65);
    const plane=path('M'+x+' -26V26',warm,.65)+arrow(x+6,-25,x,-25,warm,.6,1.8);
    if(stage===1){
      return txt(130,32,t('断面','Cut profile'))+txt(380,32,t('剖视图','Sectional view'))+
        at(130,157,4.65,ring+trace)+at(380,157,4.65,behind+ring+trace)+
        txt(255,302,index?t('切在法兰处 · 轮廓重合','At the flange · same outline'):
          t('朝左看 · 后方可见法兰','Look left · flange visible behind'),warm);
    }
    const ribTrace=rib?point(8+32*f,-22+6*f,warm,1):'';
    return txt(130,29,rib?t('沿肋板纵剖','Along the rib'):t('剖切位置','Cutting plane'))+
      txt(380,29,t('移出断面','Removed section'))+
      at(40,159,4.5,axial+plane+ribTrace)+at(380,159,4.5,ring+trace)+
      txt(255,306,rib?(index?t('剖切位置在法兰内','Plane through the flange'):t('横切肋板 · 画剖面线','Across the rib · hatch the cut')):
        t('外径 ','Outside Ø')+2*r+' mm   ·   '+t('孔径 ','Bore Ø')+'20 mm',warm);
  }

  function detail(f,stage,leg){
    // Preserve the existing callout and both real dimensions. Trace its enlarged edges.
    const d=leg*24,x=417-d,y=88+d;
    const outline=lab.draw('detail',leg);
    if(stage===1&&leg){
      const p=2*f;
      return outline+path('M'+x+' 88H417V'+y,warm,1.6)+point(p<1?x+p*d:417,p<1?88:88+(p-1)*d)+
        txt(333,264,leg+' mm × '+leg+' mm',ice,17);
    }
    if(stage===2||!leg){
      return outline+path('M417 '+y+'V232',warm,3)+point(417,y+24*endLand(leg)*f);
    }
    const p=Math.min(1,f*2);
    return outline+(f<=.5?point(172+(x-172)*p,105-17*p):point(x+(2*f-1)*d,88+(2*f-1)*d));
  }

  function thread(f,stage){
    // Enlarged spacing between conventional lines. The thin end arc spans 270°.
    const diagram=internal=>{
      const crest=internal?34:44,root=internal?44:34;
      const focus=stage===0||internal===(stage===2),accent=focus?warm:ice;
      const endView=el(0,0,crest,crest,dark,accent,3.6)+
        path('M'+root+' 0A'+root+' '+root+' 0 1 1 0 -'+root,ice,1.35);
      const material=internal?path('M-87 -62H87V-34H-87Z M-87 62H87V34H-87Z',ice,1.3,hatch):'';
      const half=path('M-87 -'+root+'H87',ice,1.35)+path('M-87 -'+crest+'H87',accent,3.6);
      const line=path('M-87 0V-'+crest+'M87 0V-'+crest,ice,2);
      const a=2*Math.PI*f;
      return at(0,86,1,endView+dash('M-54 0H54M0 -54V54',ice,.85,'10 3 2 3')+point(crest*Math.cos(a),crest*Math.sin(a),accent))+
        at(0,212,1,material+half+mirror(half)+(!internal?line+mirror(line):'')+
          dash('M-100 0H100',ice,1,'13 3 2 3')+point(-87+174*f,-crest,accent))+
        txt(0,309,internal?t('牙顶 · 小径','Crest · minor diameter'):t('牙顶 · 大径','Crest · major diameter'),accent,17);
    };
    return txt(130,25,t('外螺纹','External thread'))+txt(380,25,t('内螺纹','Internal thread'))+
      at(130,0,1,diagram(false))+at(380,0,1,diagram(true));
  }

  function part(f,stage,diameter){
    const r=diameter/2,s=4.65,cx=383;
    const section=wall(r)+wall(r,bore,1)+axis('M-4 0H44');
    const hole=stage===2,trace=hole?bore:r;
    const face=el(0,0,22,22,dark,ice,.65)+el(0,0,r,r,dark,hole?ice:warm,.7)+
      el(0,0,10,10,dark,hole?warm:ice,.7)+axis('M-24 0H24M0 -24V24');
    const x=8+32*f,a=-Math.PI/2+Math.PI*2*f;
    return txt(129,27,t('长 40 · 法兰 Ø44 × 8','L 40 · flange Ø44 × 8'),ice,17)+
      txt(cx,27,t('外径 ','Outside Ø')+diameter+' mm',warm)+
      at(36,156,s,section+path('M'+x+' -'+r+'V-10',warm,.8)+point(x,-trace,warm,1))+
      at(cx,156,s,face+point(trace*Math.cos(a),trace*Math.sin(a),warm,1))+
      txt(255,307,t('孔径 20 mm · 单边壁厚 ','Bore Ø20 mm · wall ')+wallThickness(diameter)+' mm',warm,20);
  }

  function assembly(f,stage){
    const {gap,tip,overlap}=insertion(f),s=3.12,left=286;
    const shell=wall()+bottom;
    const shaft=path('M-14 -15H0V-9.995H44V9.995H0V15H-14Z',warm,.55,copper);
    const fitted=overlap?path('M0 -10H'+overlap+'M0 10H'+overlap,warm,1.05):'';
    const indicator=gap>1?arrow(left-s*gap,76,left,76,warm,2,Math.min(7,gap*s*.5)):point(left,76);
    const lower=stage===2?t('直径间隙','Diametral clearance')+' · 0.010 mm':
      t('配合长度','Engaged length')+' · '+overlap.toFixed(1)+' mm';
    return txt(255,28,gap?t('轴肩距法兰','Shoulder gap')+' · '+gap.toFixed(1)+' mm':t('轴肩已贴合','Shoulder seated'),warm,20)+
      indicator+at(left,161,s,shell+at(tip-44,0,1,shaft)+fitted+axis('M-69 0H55'))+
      txt(135,266,t('轴','Shaft')+' Ø19.990 mm',warm)+txt(377,266,t('孔','Bore')+' Ø20.000 mm')+
      txt(255,309,lower,ice,19);
  }

  const captions={
    sections:[['沿虚线对照孔与材料','Follow the guide across the wall and bore'],['上半看外形，下半看内部','Outside above, section below'],['对照上侧槽，比较全剖与半剖','Compare full and half views of the groove']],
    cut:[['垂直于轴线剖切','Cut across the axis'],['比较切面后方的轮廓','Compare outlines behind the cut'],['沿肋板纵剖时不画剖面线','Leave the rib unhatched along its length']],
    detail:[['从圈出的外棱看放大图','Follow the circled edge'],['从原尖角沿两条直边量取','Measure both legs from the old corner'],['壁厚减去径向退让量','Wall thickness minus the radial cut']],
    thread:[['线距放大 · 规格示例 M20','Line spacing enlarged · example M20'],['外螺纹粗线在外','External thread · thick line outside'],['内螺纹粗线在内','Internal thread · thick line inside']],
    part:[['对照内外径与壁厚','Compare diameters and wall thickness'],['尺寸之外还要核对形状和表面','Also check geometry and surface finish'],['单独检查孔径','Check the bore separately']],
    assembly:[['观察配合面逐渐重叠','Watch the mating surfaces overlap'],['比较装配位置与单件尺寸','Compare position and part dimensions'],['间隙按直径差计算，图中未放大','Clearance is the difference in diameters']]
  };
  const topics={sections:{draw:sections,parameter},cut:{draw:cut,parameter},detail:{draw:detail,parameter},
    thread:{draw:thread},part:{draw:part,parameter},assembly:{draw:assembly}};
  for(const [id,spec] of Object.entries(topics))spec.caption=stage=>t(...captions[id][stage]);
  return timedFigures(topics,t,'');
}
