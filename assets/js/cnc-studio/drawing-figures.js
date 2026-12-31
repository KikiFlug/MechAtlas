import {materialTools} from '../material-tools.js';
import {sleeveCourseArt} from '../sleeve-course-art.js?v=sections-1';

// The original labs use eleven exact settings (positions 10–20). The named
// stops below use that same scale, including integer micrometres at limits.
const stops={
  projection:[0,5,10],dimensions:[0,4,10],detail:[0,4,8],part:[0,4,8],
  limits:[3,5,7],fit:[2,4,6],gauge:[3,5,7],parameters:[4,6,8],integration:[3,5,7]
};
const stages={
  solids:[['法兰','Flange'],['筒身','Body'],['通孔','Bore']],
  axon:[['正对','Face on'],['倾斜','Oblique'],['侧向','Edge on']],
  sheet:[['原图','Original'],['改长','Lengthen'],['缩印','Scale down']],
  thread:[['外螺纹','External'],['内螺纹','Internal'],['螺距','Pitch']],
  assembly:[['分离','Apart'],['装入','Insert'],['配合','Mated']],
  requirements:[['尺寸','Size'],['形状','Form'],['表面','Finish']],
  release:[['初版','Initial'],['修改','Revise'],['核对','Check']],
  geometry:[['轮廓','Profile'],['形状','Form'],['纹理','Texture']],
  digital:[['建模','CAD'],['分析','CAE'],['制造','CAM']],
  features:[['轮廓','Profile'],['轴线','Axis'],['旋转体','Solid']]
};
// Frames chosen for the original three oral prompts and a changed condition.
const frames={
  projection:[50,80,100,0],views:[100,0,50,100],angles:[0,100,100,0],solids:[100,50,100,50],
  axon:[50,50,50,0],lines:[0,100,50,50],dimensions:[40,40,40,60],sheet:[50,100,100,100],
  sections:[0,50,0,100],cut:[0,0,100,100],detail:[40,40,40,80],thread:[0,0,50,100],
  part:[0,40,40,40],assembly:[100,50,100,100],requirements:[0,50,100,50],release:[50,50,100,50],
  limits:[50,30,70,80],fit:[20,60,40,40],geometry:[0,50,50,100],gauge:[50,50,50,30],
  digital:[0,50,100,100],features:[100,0,50,0],parameters:[80,80,80,80],
  surface:[0,100,100,100],toolpath:[50,100,100,50],integration:[50,70,50,40]
};
// Artwork is immutable. Retain one set of shapes per translation function.
const drawings=new WeakMap();
function make(t){
  if(!drawings.has(t))drawings.set(t,sleeveCourseArt({...materialTools(t),t}));
  return drawings.get(t);
}
const spec=make((a,b)=>a).parameter;
const optionsFor=(id,t)=>stages[id]?.map(pair=>t(...pair))||make(t).parameter(id).options;
const count=id=>stops[id]?10:(stages[id]||spec(id).options).length-1;
const indexAt=(id,f)=>id==='toolpath'?Math.ceil(f/50):Math.round(count(id)*f/100);
const optionAt=(id,f)=>stops[id]?stops[id].indexOf(indexAt(id,f)):indexAt(id,f);
function format(id,i){
  const {format,min,step,unit}=spec(id),v=min+i*step;
  return format?format(v):v+unit;
}

export function diagrams(){
  function initial(id,q){
    const frame=frames[id][q];
    return {frame,value:Math.max(0,optionAt(id,frame))};
  }
  function options(id,value,t,btn,view,q){
    if(view==='speak'&&q===3)return '';
    const labels=stops[id]?.map(i=>format(id,i))||optionsFor(id,t);
    return labels.map((text,i)=>btn('variant-'+i,text,'','aria-pressed="'+(value===i)+'"')).join('');
  }
  function draw(id,frame,value,t){
    const art=make(t),i=indexAt(id,frame);
    const body=(stages[id]||id==='toolpath')?extra(id,i,frame,t,art):art.drawing(id,10+i);
    return art.hatch+body;
  }
  function progress(id,frame,t){
    if(stops[id])return format(id,indexAt(id,frame));
    if(id==='axon')return Math.round(frame*.9)+'°';
    if(id==='toolpath'||id==='assembly')return frame+'%';
    return (indexAt(id,frame)+1)+' / '+optionsFor(id,t).length;
  }
  function variantFrame(id,frame,old,i){
    return stops[id]?stops[id][i]*10:100*i/((stages[id]||spec(id).options).length-1);
  }
  // Arrow keys advance one measurable setting or one view, even when
  // playback is disabled. The end-face tilt is continuously adjustable.
  function nextFrame(id,f,dir){
    if(['axon','assembly','toolpath'].includes(id))return Math.max(0,Math.min(100,f+dir));
    const index=Math.max(0,Math.min(count(id),indexAt(id,f)+dir));
    return 100*index/count(id);
  }
  return {initial,options,draw,progress,variantFrame,nextFrame,frameOption:optionAt,
    reading:(id,n,fallback,integer)=>integer(n,0,(stops[id]||stages[id]||spec(id).options).length-1,fallback)};
}

function extra(id,i,frame,t,art){
  const {group,path,arrow,label,el,ice,warm,steel,end,dark,copper,shaft}=materialTools(t);
  const title=s=>label(255,26,s,ice,20);
  const note=s=>label(255,310,s,warm,19);
  const axis=d=>path(d,ice,1.4,'none','stroke-dasharray="15 4 3 4"');
  const icon=(id,x,y,s)=>group('translate('+x+' '+y+') scale('+s+') translate(-50 -35)',art.icons[id]);
  const rect=(x,y,w,h,fill=dark,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.7,fill);
  const pair=(x,y,a,b)=>label(x,y,a,ice,18)+label(x,y+31,b,warm,21);
  const sleeve=(x,y)=>group('translate('+x+' '+y+')',shaft(-90,0,36,99)+shaft(-54,0,144,72)+el(90,0,17,45,dark,warm,2));
  switch(id){
    case 'solids':
      return title(t('同轴组合','Coaxial solids'))+shaft(153,159,39,106)+
        (i?shaft(192,159,154,77):'')+(i===2?el(346,159,18,48,dark,warm,2):'')+axis('M53 159H446')+
        note(['Ø44 × 8 mm','Ø32 × 32 mm',t('去除 Ø20 mm 的芯部','Remove the Ø20 mm core')][i]);
    case 'axon':{
      // Orthographic projection of the circular end only. The ellipse's
      // short axis vanishes as the end turns edge-on.
      const k=Math.cos(frame*Math.PI/200);
      return title(t('端面法线与视线的夹角','Angle between view and face normal'))+
        (frame===100?path('M245 55V265',warm,3):
          el(245,160,105*k,105,steel,ice,2)+el(245,160,105*k*20/44,105*20/44,dark,warm,2))+
        axis('M95 160H395M245 41V277')+note(t('端面 · 外径不变','End face · diameter unchanged')+' · Ø44 mm');
    }
    case 'sheet':
    case 'release':{
      const edit=id==='release',length=i?48:40,scale=!edit&&i===2 ? .5 : 1;
      const profile=group('translate(166 163) scale('+scale+') translate('+(-length*2.2)+' 0)',
        path('M0 -96.8H35.2V-70.4H'+length*4.4+'V70.4H35.2V96.8H0Z',ice,2,end)+
        path('M35.2 -70.4V70.4',ice,2)+axis('M-18 0H'+(length*4.4+18))+
        path('M0 -44H'+length*4.4+' M0 44H'+length*4.4,ice,2,'none','stroke-dasharray="7 5"'));
      const rev=i?'B':'A';
      return title(edit?t('修订记录','Revision record'):t('同一张图纸上的关联视图','Linked drawing view'))+
        profile+pair(395,82,t('模型长度','Model length'),length+' mm')+
        pair(395,156,edit?t('模型 / 图纸','Model / sheet'):t('视图比例','Drawing scale'),edit?rev+' / '+(i===2?'B':'A'):'1 : '+1/scale)+
        pair(395,229,t('标注长度','Stated length'),(edit&&i===1?40:length)+' mm')+
        note(edit?[t('初版','Initial release'),t('图纸尚未更新','Drawing still at revision A'),t('继续核对加工文件','Check manufacturing files next')][i]:
          t('标注给出实际长度','Dimensions give actual size'));
    }
    case 'thread':{
      if(i===2)return art.drawing('thread',10,0,'pitch');
      const inner=i===1,thick=inner?48:72,thin=inner?72:48;
      const edge=(r,c,w)=>path('M86 '+(158-r)+'H424M86 '+(158+r)+'H424',c,w);
      return title(inner?t('内螺纹 · 轴向剖视','Internal thread · section'):t('外螺纹 · 侧视','External thread · side view'))+
        (inner?rect(86,52,338,58,'url(#sl-hatch)')+rect(86,206,338,58,'url(#sl-hatch)'):
          rect(86,86,338,144,end))+edge(thin,ice,1.8)+edge(thick,warm,5)+axis('M47 158H466')+
        note(inner?t('粗线 · 牙顶小径','Thick lines · minor diameter'):t('粗线 · 牙顶大径','Thick lines · major diameter'));
    }
    case 'assembly':{
      const x=12+frame*2;
      return title(t('轴与套 · 纵向剖视','Shaft and sleeve · axial section'))+
        icon('sections',340,154,3.9)+rect(x,106,222,96,copper,warm)+axis('M12 154H483')+
        note(t('铜色为轴 · 间隙未按比例显示','Copper shaft · gap not to scale'));
    }
    case 'geometry':
    case 'requirements':{
      const size=id==='requirements'&&!i;
      const profile=Array.from({length:361},(_,j)=>{
        const a=j*Math.PI/180,r=92+(i===2?0:8*Math.cos(3*a))+(i===1?0:3*Math.sin(36*a));
        return [165+r*Math.cos(a),160+r*Math.sin(a)];
      });
      return title(t('内孔横截面 · 偏差放大','Bore section · enlarged deviations'))+
        el(165,160,91,91,'none',ice,1.8)+path('M'+profile.join('L')+'Z',warm,2.2)+
        (size?arrow(165,160,81,160)+arrow(165,160,265,160):'')+
        pair(389,128,size?t('尺寸范围','Size range'):t('观察对象','Inspect'),
          size?'20.000–20.020':[t('轮廓','Profile'),t('形状','Form'),t('纹理','Texture')][i])+
        note(size?t('孔径 · 单位 mm','Bore size in mm'):t('形状与表面纹理分开检查','Check form and texture separately'));
    }
    case 'digital':
      return title(['CAD','CAE','CAM'][i])+(i===0?sleeve(245,157):i===1?
        sleeve(239,161)+arrow(262,47,262,87,warm,4,9)+path('M104 267H214M114 267l-15 15M154 267l-15 15M194 267l-15 15',ice,3):
        icon('toolpath',255,156,3.9))+
        note([t('定义几何形状','Define geometry'),t('给定材料、载荷与约束','Specify material, loads and supports'),t('规划刀具运动','Plan tool motion')][i]);
    case 'toolpath':{
      // Two axial passes from the free end to the shoulder. Only the
      // cylindrical land is cut. Radial changes are enlarged for clarity.
      const before=i===2?33:36,after=[36,33,32][i];
      const r=d=>58+(d-32)*7;
      const x=424-288*(frame>50?frame-50:frame)/50;
      const top=165-r(after);
      const edge='M136 '+(165-r(before))+'H'+x+'V'+top+'H424';
      const lower=group('translate(0 330) scale(1 -1)',path(edge,warm,2));
      const body=edge+'V'+(330-top)+'H'+x+'V'+(165+r(before))+'H136Z';
      return title(t('自由端 → 台阶 · 径向变化放大','End to shoulder · radial change enlarged'))+
        rect(64,56,72,218,steel)+path(body,ice,2,steel)+
        path('M47 107H454M47 223H454',ice,1.5,'none','stroke-dasharray="6 5"')+
        path('M64 129H424M64 201H424',dark,1.6,'none','stroke-dasharray="7 5"')+
        axis('M42 165H459')+path(edge,warm,2)+lower+
        (i?path('M'+x+' '+top+'v-27h36Z',warm,2,copper)+arrow(330,47,240,47,warm,2.7,8):'')+
        label(288,280,t('右端直径','End diameter')+' · Ø'+after+' mm',ice,19)+
        note(t('右端单边余量','Radial stock at right end')+' · '+(after-32)/2+' mm');
    }
    case 'features':
      return title(t('筒身半径 16 mm · 孔半径 10 mm','Body radius 16 mm · bore radius 10 mm'))+
        (i===2?sleeve(247,157):path('M113 75H169V117H393V159H113Z',ice,2,'url(#sl-hatch)')+
          axis('M60 229H454')+arrow(326,229,326,159,warm,3,8)+label(375,200,'10 mm',warm,18)+
          (i?path('M216 177C246 100 275 290 218 271',warm,3)+arrow(220,271,211,261):''))+
        note([t('封闭材料轮廓','Closed material profile'),t('轮廓与旋转轴之间留出孔半径','Leave a gap equal to the bore radius'),t('绕轴旋转 360°','Revolve through 360°')][i]);
  }
}
