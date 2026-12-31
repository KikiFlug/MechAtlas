import {sleeveLabs} from './sleeve-labs.js';
// Nominal teaching part, in mm: length 40, flange Ø44 x 8, body Ø32, bore Ø20.
// The profile uses one unit per mm, scaled uniformly into the common icon box.
export function sleeveCourseArt({el,path,arrow,group,box,shaft,ice,warm,steel,end,dark,copper,label,t}){
  const labs=sleeveLabs({el,path,arrow,group,ice,warm,steel,end,dark,label,t});
  function positions(n){
    const cols=n/2;
    return Array.from({length:n},(_,i)=>[
      500+(i%cols-(cols-1)/2)*({2:414,3:315,4:244})[cols]+(i<cols?25:-25),
      (i<cols?130:370)+(i%2?15:-15)
    ]);
  }
  const dash=(d,c=ice,p='4 3')=>path(d,c,1,'none','stroke-dasharray="'+p+'"');
  const centre=d=>dash(d,ice,'8 2 1 2');
  const ring=(x,y,r,c=ice,f=dark,w=1.25)=>el(x,y,r,r,f,c,w);
  const dot=(x,y,r=2)=>ring(x,y,r,warm,warm);
  const trans=(x,y,k,body)=>group('translate('+x+' '+y+') scale('+k+')',body);
  const rect=(x,y,w,h,f=end,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1,f);
  const dim=(x,y,u,v)=>arrow((x+u)/2,(y+v)/2,x,y,warm,1.1,3.3)+arrow((x+u)/2,(y+v)/2,u,v,warm,1.1,3.3);
  const hatch='<defs><pattern id="sl-hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="'+ice+'" stroke-width=".8"/></pattern></defs>';
  const cutFill='url(#sl-hatch)';
  const axis=centre('M12 35H88');
  const face=(bore=10,cut=false,flange=true)=>ring(50,35,flange?27:20,ice,cut?cutFill:steel)
    +(!cut&&flange?ring(50,35,20,ice,end):'')+ring(50,35,bore*1.25,warm)+centre('M14 35H86M50 3V67');
  const outline='M0 -22H8V-16H40V16H8V22H0Z';
  function profile(mode='outside',bore=10,hiddenColor=warm){
    const wall=path('M0 -22H8V-16H40V-'+bore+'H0Z',ice,1,cutFill);
    const top=path('M0 0V-22H8V-16H40V0M8 -16V0',ice,1.3);
    const body=mode==='full'?wall+group('scale(1 -1)',wall):
      mode==='half'?top+group('scale(1 -1)',wall):
      path(outline,ice,1.4)+path('M8 -16V16',ice,1)+dash('M0 -'+bore+'H40M0 '+bore+'H40',hiddenColor);
    return axis+trans(25,35,1.25,body);
  }
  const sleeve=shaft(23,35,13,27)+shaft(36,35,41,20)+el(77,35,4.6,12.5,dark,warm,1.2);
  const project=path('M12 56H90',ice,3)+path('M22 21L72 8',warm,3)+
    [22,47,72].map((x,i)=>arrow(x,24-i*6.5,x,54,ice,1.2,4)+dot(x,56)).join('');
  const width=path('M25 4V12M75 4V12',ice,1)+dim(25,6,75,6);
  function layout(first){
    const y=first?1:35;
    return trans(first?42:1,y,.48,profile())+trans(first?42:1,36-y,.48,profile())+
      trans(first?5:38,y,.48,face())+arrow(first?64:25,first?34:36,first?64:25,first?38:32,warm,1.3,3);
  }
  // Oblique illustration of an open cylinder, used to compare surface and solid.
  const open=el(25,35,8,19,'none',ice)+path('M25 16H75M25 54H75',ice,1.5)+el(75,35,8,19,'none',warm,1.8)
    +[22,29,36,43,50].map(y=>path('M25 '+y+'H75',ice,.7)).join('');
  const paper=rect(10,6,80,58,dark)+trans(11,8,.62,profile())+rect(48,51,42,13,end)+path('M60 51V64M48 57H90M76 51V64',ice,1);
  const check=path('M57 30l8 8 17 -20',warm,3.5);
  const tip=(x,y)=>path('M'+x+' '+y+'l-4 -10h12Z',warm,1,copper);
  const tool=shaft(23,36,12,26)+shaft(35,36,42,19)+el(77,36,4,12,dark,ice)+arrow(79,13,42,13,warm,1.6,4)+tip(61,16);
  const sections=profile('full');
  const gauge=face(10,false,false)+path('M37.5 35H62.5M50 35V16',warm,2)+ring(50,13,9,ice,end)+path('M50 13L54 8',warm,1.4);
  const bands=(lo=-10)=>centre('M8 44H92')+rect(21,28,23,16,end)+rect(57,44-(lo+20)*.8,23,16,copper,warm);
  const uneven=Array.from({length:121},(_,i)=>{
    const a=i*Math.PI/60,r=22+2.4*Math.cos(3*a)+.6*Math.sin(36*a);
    return [50+r*Math.cos(a),35+r*Math.sin(a)];
  });
  const geometry=ring(50,35,25,ice,'none',.7)+ring(50,35,19,ice,'none',.7)+path('M'+uneven.join('L')+'Z',warm,1.4);
  const icons={
    projection:project,views:trans(1,12,.59,profile())+trans(49,12,.59,face()),angles:layout(true),
    solids:shaft(17,35,11,24)+shaft(49,35,32,17)+el(81,35,4,11,dark,warm)+arrow(44,35,35,35,warm,1.5,4),
    axon:group('rotate(-23 50 35)',sleeve),lines:profile(),dimensions:profile()+width,sheet:paper,
    sections,cut:face(10,true,false),detail:path('M17 55V16H64L80 32V55',ice,2)+path('M64 16L80 32',warm,3)+ring(71,24,17,warm,'none'),
    thread:path('M12 19H83L89 25V45L83 51H12Z',ice,2)+path('M32 24H88M32 46H88M32 19V51',warm,1)+axis,
    part:sections+width,assembly:sections+shaft(10,35,80,10,copper),
    requirements:face()+path('M65 20L78 7H96',warm,1.6)+dot(65,20),
    release:paper+check,
    limits:rect(18,19,64,28,end)+centre('M6 47H94')+dim(50,19,50,47),fit:bands(),geometry,gauge,
    digital:trans(-2,4,.68,sleeve)+tip(80,30)+path('M35 58H80V31',warm),
    features:trans(25,38,1.25,path('M0 -22H8V-16H40V-10H0Z',ice,1,cutFill))+centre('M10 38H91')+path('M56 24C67 4 68 66 56 49',warm,2)+arrow(58,51,55,47,warm,1.5,4),
    parameters:face()+dim(37.5,35,62.5,35),surface:open,toolpath:tool,
    integration:trans(-2,10,.72,face())+check
  };
  function parameter(id){
    if(Object.hasOwn(labs.initial,id))return labs.parameter(id);
    const discrete={
      views:[t('观察方向','View'),t('主视','Front'),t('俯视','Top'),t('右视','Right')],
      angles:[t('投影方法','Projection'),t('第一角法','First angle'),t('第三角法','Third angle')],
      lines:[t('图线','Lines'),t('轮廓','Outline'),t('虚线','Hidden'),t('中心线','Centre')],
      sections:[t('剖切方式','Section'),t('全剖','Full'),t('半剖','Half'),t('外形','Outside')],
      cut:[t('截面位置','Cut at'),t('筒身','Body'),t('法兰','Flange')],
      surface:[t('模型','Model'),t('开放曲面','Surface'),t('封闭实体','Solid')],
      toolpath:[t('工序','Pass'),t('毛坯','Stock'),t('粗车','Rough'),t('精车','Finish')]
    }[id];
    if(discrete)return {name:discrete[0],options:discrete.slice(1)};
    const spec={
      dimensions:[t('法兰厚度','Flange thickness'),4,1,' mm'],
      part:[t('筒身外径','Body diameter'),28,1,' mm'],
      limits:[t('孔的实测偏差','Bore deviation'),-15,5,' μm'],
      fit:[t('轴的下偏差','Lower shaft deviation'),-40,10,' μm'],
      parameters:[t('孔径','Bore diameter'),14,1,' mm']
    }[id];
    if(spec)return {name:spec[0],min:spec[1],step:spec[2],unit:spec[3]};
  }
  const full=body=>trans(72,6,3.66,body);
  function drawing(id,position,stage=0,term,quiz=false){
    const i=position-10,p=parameter(id),v=p&&!p.options?p.min+i*p.step:0;
    if(Object.hasOwn(labs.initial,id))return labs.draw(id,v);
    const names={
      solids:['同轴组合 · 再去掉中心材料','Join on one axis · remove the core'],
      axon:['轴测示意 · 圆面投影为椭圆','Pictorial view · elliptical ends'],
      sheet:['图形缩放，标注数值不变','Scale changes · stated size stays fixed'],
      thread:['外螺纹 · 粗线为大径','External thread · thick major outline'],
      assembly:['纵剖 · 铜色为配合轴','Axial cut · shaft in copper'],
      requirements:['尺寸、形状和表面分别核对','Check size, form and finish separately'],
      release:['核对尺寸与修订版','Check dimensions and revision'],
      geometry:['放大示意 · 轮廓与两个同心圆','Magnified profile and circular limits'],
      digital:['几何模型 → 加工规划','Geometry → machining plan'],
      features:['绕中心线旋转封闭轮廓','Revolve a closed profile about the axis'],
    }[id];
    let body=full(icons[id]),text=names?t(...names):'';
    switch(id){
      case 'views':{
        const pointer=[arrow(82,89,115,69),arrow(111,12,111,42),arrow(224,78,189,78)][i];
        body=trans(20,49,1.78,sleeve)+pointer+trans(205,32,2.88,i===2?face():profile());
        text=[t('主视 · 轴向长度 40 mm','Front · length 40 mm'),t('俯视 · 回转对称，轮廓相同','Top · same outline by symmetry'),t('右视 · 孔径 20 mm','Right · bore Ø20 mm')][i];break;
      }
      case 'angles':{
        const x=i?32:244,y=i?152:10;
        body=trans(x,y,1.81,profile())+trans(x,162-y,1.81,profile())+trans(i?268:8,y,1.81,face())
          +label(x+91,y+133,t('主视','Front'),ice,17)+label(x+91,295-y,t('俯视','Top'),warm,17)
          +label(i?358:98,y+133,t('右视','Right'),ice,17);
        text=i?t('第三角法 · 俯视在上','Third angle · top view above'):t('第一角法 · 俯视在下','First angle · top view below');break;
      }
      case 'lines':
        body=full(profile('outside',10,ice)+[trans(25,35,1.25,path(outline,warm,1.8)),dash('M25 22.5H75M25 47.5H75',warm),path('M12 35H88',warm,1.4,'none','stroke-dasharray="8 2 1 2"')][i]);
        text=[t('可见外形','Visible edges'),t('内孔轮廓','Hidden bore edges'),t('回转轴线','Axis of rotation')][i];break;
      case 'dimensions':
      case 'part':{
        const b=id==='part'?v/2:16,l=id==='dimensions'?v:8;
        const wall=path('M0 -22H'+l+'V-'+b+'H40V-10H0Z',ice,1,cutFill);
        body=full(axis+trans(25,35,1.25,wall+group('scale(1 -1)',wall))+width+
          (id==='dimensions'?dim(25,65,25+1.25*l,65):dim(83,35-1.25*b,83,35+1.25*b)));
        text=id==='dimensions'?t('总长 40 · 筒身长 ','Length 40 · body ')+(40-l)+' mm':
          t('孔径 20 mm · 壁厚 ','Bore 20 mm · wall ')+(b-10)+' mm';break;
      }
      case 'sections':
        body=full(profile(['full','half','outside'][i]));
        text=[t('斜线为材料，孔内留白','Hatched wall · open bore'),t('上半外形 · 下半剖视','Exterior above · cut below'),t('虚线表示孔壁','Hidden bore shown dashed')][i];break;
      case 'cut':{
        const x=i?29:54;
        body=trans(0,49,2.38,profile()+path('M'+x+' 3V67',warm,1.6))+trans(240,47,2.42,face(10,true,!!i));
        text=t('外径 ','Outside Ø')+(i?44:32)+t(' mm · 孔径 20 mm',' mm · bore Ø20 mm');break;
      }
      case 'limits':{
        const x=n=>255+8*(n-10);
        const low=v===0,high=v===20,inside=v>=0&&v<=20;
        const state=low?t('恰在下限','At lower limit'):high?t('恰在上限','At upper limit'):
          inside?t('在尺寸极限内','Within limits'):v<0?t('低于下限','Below lower limit'):t('高于上限','Above upper limit');
        body=rect(x(0),108,160,66,end)+path('M32 174H478',ice,2)+
          [0,20].map(n=>path('M'+x(n)+' 93V183',n===v?warm:ice,2)+
            label(x(n),210,n+'',n===v?warm:ice,20)).join('')+
          label(255,148,'20 μm',ice,20)+
          arrow(x(v),56,x(v),96,warm,3,10)+label(x(v),41,(v>0?'+':'')+v,warm,22)+
          label(255,253,t('相对 20 mm 的偏差','Deviation from 20 mm')+' (μm)',ice,18);
        text=(20+v/1000).toFixed(3)+' mm · '+state;break;
      }
      case 'fit':{
        // The two size zones are closed intervals. Contact at one limit
        // does not imply that both positive and negative fits are possible.
        const min=-v-20,max=20-v,y=n=>173-1.7*n;
        const zone=(x,a,name,f)=>rect(x,y(a+20),105,y(a)-y(a+20),f)+label(x+52,y(a+20)-7,a+20+'',ice,17)
          +label(x+52,y(a)+19,a+'',ice,17)+label(x+52,286,name,ice,19);
        const touch=min===0||max===0;
        body=dash('M42 173H472')+label(23,179,'0',ice,17)+zone(95,0,t('孔','Bore'),end)+zone(312,v,t('轴','Shaft'),copper)
          +label(132,36,t('偏差','Deviation')+' (μm)',ice,18);
        if(touch&&!quiz){
          const at=y(min===0?0:20);
          body+=path('M200 '+at+'H312',warm,2)+dot(200,at,4)+dot(312,at,4)+
            label(255,75,min===0?t('最小差值为零','Minimum difference = 0'):t('最大差值为零','Maximum difference = 0'),warm,18);
        }
        text=(min>=0?t('间隙配合','Clearance'):max<=0?t('过盈配合','Interference'):t('过渡配合','Transition'))+
          t(' · 孔减轴 ',' · bore − shaft ')+min+' … '+max+' μm';break;
      }
      case 'parameters':
        body=full(face(v/2,false,false)+dim(50-v*.625,35,50+v*.625,35));
        text=t('外径 32 mm · 壁厚 ','Outside Ø32 mm · wall ')+((32-v)/2)+' mm';break;
      case 'surface':
        body=full(i?sleeve:open);text=i?t('内外壁与端面封闭材料','Closed material boundary'):t('仅有外壁 · 两端开放','Outer skin only · open ends');break;
      case 'toolpath':{
        const d=[36,33,32][i],top=35-d*.625;
        body=full(axis+rect(25,7.5,10,55,steel)+rect(35,top,40,d*1.25,steel)+dash('M25 22.5H75M25 47.5H75')
          +dash('M35 15H81M35 55H81',warm)+(i?arrow(88,top,40,top,warm,1.3,4)+tip(60,top):''));
        text='Ø'+d+' mm · '+t('单边余量 ','radial stock ')+((d-32)/2)+' mm';break;
      }
    }
    if(term==='pitch'){
      body=path('M55 189l50 -88 50 88 50 -88 50 88 50 -88 50 88 50 -88 50 88',ice,3)
        +path('M105 53V95M205 53V95',ice,1)+dim(105,64,205,64);
      text=t('相邻牙顶之间的轴向距离','Axial spacing of adjacent crests');
    }else if(term==='rib'){
      body=rect(65,215,365,32,steel)+rect(65,50,35,165,steel)+path('M100 80L264 215H100Z',warm,2,end)
        +arrow(325,87,208,170);
      text=t('纵向剖过肋板 · 肋板不画剖面线','Lengthwise cut · rib left unhatched');
    }else if(term==='isometric'){
      body=[0,120,240].map(a=>group('rotate('+a+' 255 153)',arrow(255,153,255,41,ice,3,10))).join('')+label(326,126,'120°',warm,22);
      text=t('正等轴测 · 三个轴向比例相同','Equal scale on the three axes');
    }else if(term==='clearance'){
      body=ring(255,145,121,ice,steel)+ring(255,145,96,ice,dark)+ring(255,stage===2?162:145,79,warm,copper);
      text=t('孔与轴 · 间隙放大示意','Bore and shaft · gap exaggerated');
    }
    if(quiz&&id==='fit')text=t('以 20 mm 为公称尺寸','Nominal size 20 mm');
    if(quiz&&id==='toolpath')text=t('外径','Outside diameter')+' · 36 mm → 32 mm';
    return body+label(255,318,text,ice,19);
  }
  return {positions,icons,drawing,parameter,hatch,initial:labs.initial};
}

