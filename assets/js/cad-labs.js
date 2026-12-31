import {timedFigures} from './timed-figure.js?v=drawing-1';
import {finishDiameter} from './sleeve-labs.js';

// Nominal sleeve in mm. The inspection comparison stays in integer micrometres.
export function sleeveSize(bore,keepWall){
  const outside=keepWall?bore+12:32;
  return {outside,wall:(outside-bore)/2,land:(44-outside)/2};
}
export function passSize(pass){
  const before=[36,36,33][pass],after=[36,33,32][pass];
  return {before,after,depth:(before-after)/2,stock:(after-32)/2};
}
export function inspection(cut){
  const d=finishDiameter(cut);
  return {d,side:d<31980?-1:d>32020?1:0};
}
export function cadLabs({t,label,path,el,arrow,group,ice,warm,dark,steel,copper,end},parameter){
  const txt=(x,y,s,c=ice,n=18)=>label(x,y,s,c,n);
  const dash=(d,c=ice)=>path(d,c,1.4,'none','stroke-dasharray="6 5"');
  const dot=(x,y,r=5,c=warm)=>el(x,y,r,r,c,dark,1.4);
  const block=(x,y,w,h,fill=steel,c=ice)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,1.5,fill);
  const axis=d=>dash(d,'#81b4ce');
  const mm=n=>(n/1000).toFixed(3)+' mm';
  function annulus(x,y,R,r,ratio=.4){
    const ring=v=>"M"+x+" "+(y-v)+"a"+ratio*v+" "+v+" 0 1 1 0 "+(2*v)+"a"+ratio*v+" "+v+" 0 1 1 0 "+(-2*v)+"Z";
    return path(ring(R)+ring(r),ice,1.6,end,'fill-rule="evenodd"');
  }
  const hatch='url(#sl-hatch)';
  const profile=[[0,10],[0,22],[8,22],[8,16],[40,16],[40,10]];
  const closed=(points,fill,stroke=ice)=>path('M'+points.join('L')+'Z',stroke,1.6,fill);
  const section=(x,y,k)=>[1,-1].map(sign=>closed(profile.map(([u,v])=>[x+k*u,y-sign*k*v]),hatch)).join('');
  // Oblique view from the right. Sweep behind the axis first, then in front.
  // The inner wall is visible from the back half and the outer walls from the front.
  function revolve(f){
    const a=f*360;
    const point=(u,r,deg)=>[5.8*u+2.5*r*Math.sin(deg*Math.PI/180),-5.8*r*Math.cos(deg*Math.PI/180)];
    const arc=(u,r,start,stop)=>'A'+2.5*r+' '+5.8*r+' 0 '+(Math.abs(stop-start)>180?1:0)+' '+(stop>start?1:0)+' '+point(u,r,stop);
    function face(u,r,inside){
      if(a===360)return annulus(5.8*u,0,5.8*r,5.8*inside,2.5/5.8);
      const b=Math.min(a,180);
      // Two arcs also handle a full circle, where both endpoints coincide.
      return path('M'+point(u,r,0)+arc(u,r,0,b)+arc(u,r,b,a)+'L'+point(u,inside,a)+
        arc(u,inside,a,b)+arc(u,inside,b,0)+'Z',ice,1.4,end);
    }
    const side=(u,v,r,b,c,color)=>path('M'+point(u,r,b)+arc(u,r,b,c)+'L'+point(v,r,c)+arc(v,r,c,b)+'Z',ice,1.5,color);
    const cut=deg=>closed(profile.map(([u,v])=>point(u,v,deg)),copper,warm);
    let s=axis('M-70 0H308');
    if(a>0)s+=side(0,40,10,0,Math.min(a,180),end);
    s+=cut(0);
    if(a>90&&a<270)s+=cut(a);
    if(a>180)s+=side(0,8,22,180,a,steel);
    if(a>0)s+=face(8,22,16);
    if(a>180)s+=side(8,40,16,180,a,steel);
    if(a>0)s+=face(40,16,10);
    return group('translate(147 164)',s);
  }
  function features(f,stage){
    if(stage===2){
      const y=159-80+160*f,r=Math.abs(y-159);
      return section(37,159,4)+axis('M18 159H220M253 159H471M362 47V271')+
        el(362,159,88,88,'none',ice,1.6)+el(362,159,64,64,end,ice,2)+el(362,159,40,40,dark,ice,2)+
        dash('M17 '+y+'H468',warm)+(r<40?'':dot(37+(r>64?32:160),y))+dot(362+Math.sqrt(88**2-r**2),y)+
        txt(117,36,t('轴向剖面','Axial section'))+txt(362,36,t('右端视图','Right end'))+
        txt(255,303,t('通孔 Ø20 · 筒身 Ø32 · 法兰 Ø44','Bore Ø20 · Body Ø32 · Flange Ø44')+' mm',warm);
    }
    const angle=+(360*f).toFixed(1);
    return revolve(f)+txt(55,36,angle+'°',warm,22)+
      (stage===1?path('M379 106H461M379 164H461',ice,1.3)+arrow(449,162,449,107)+
        txt(458,193,'10 mm',warm):'')+
      txt(255,319,stage?t('孔径 20 mm','Bore Ø20 mm'):t('封闭轮廓绕轴旋转','Revolve the closed profile'),ice,17);
  }
  function parameters(f,stage,bore){
    const {outside,wall,land}=sleeveSize(bore,stage===2);
    const R=outside*3.1,r=bore*3.1,a=-Math.PI*f*2;
    const radial=(v)=>[143+v*Math.cos(a),159+v*Math.sin(a)];
    const [x,y]=radial(r),[X,Y]=radial(R);
    const row=(i,name,val)=>txt(392,62+i*86,name)+txt(392,94+i*86,val+' mm',warm,23);
    return el(143,159,R,R,steel,ice,2)+el(143,159,r,r,dark,ice,2)+
      axis('M18 159H269M143 34V284')+dot(143,159,4,ice)+
      (f===1?el(143,159,r,r,'none',warm,2):f?path('M'+(143+r)+' 159A'+r+' '+r+' 0 '+(f>.5?1:0)+' 0 '+x+' '+y,warm,2):'')+
      path('M'+x+' '+y+'L'+X+' '+Y,warm,5)+dot(x,y)+dot(X,Y)+
      row(0,t('孔径','Bore'),'Ø'+bore)+row(1,t('外径','Outside'),'Ø'+outside)+row(2,t('单侧壁厚','Wall'),wall)+
      txt(250,313,stage===2?t('法兰单侧余宽','Flange land')+' · '+land+' mm':
        stage?t('共用圆心','Shared centre'):t('孔径增加 2 mm → 壁厚减少 1 mm','Bore +2 mm → wall −1 mm'),ice,17);
  }
  function surface(f,stage,solid){
    const x=109,y=160,L=240,R=96,r=60;
    // An axial cut through the model. The four edges in each section meet only on the solid.
    const faces=[[[x,y-R],[x+L,y-R]],[[x+L,y-R],[x+L,y-r]],[[x+L,y-r],[x,y-r]],[[x,y-r],[x,y-R]]];
    const parts=solid?faces:[faces[0]];
    const length=solid?2*(L+R-r):L;
    let s=axis('M54 160H380');
    for(const sign of [1,-1]){
      if(solid)s+=block(x,y+sign*r,L,sign*(R-r),hatch);
      let distance=f*length;
      for(const [[u,v],[w,z]] of parts){
        const len=Math.hypot(w-u,z-v),p=Math.max(0,Math.min(1,distance/len));
        const V=y+sign*(v-y),Z=y+sign*(z-y);
        s+=path('M'+u+' '+V+'L'+w+' '+Z,ice,3);
        if(p>0)s+=path('M'+u+' '+V+'L'+(u+(w-u)*p)+' '+(V+(Z-V)*p),warm,4);
        if(distance>=0&&distance<=len)s+=dot(u+(w-u)*p,V+(Z-V)*p,6);
        distance-=len;
      }
    }
    const name=solid?t('封闭的材料边界','Closed material boundary'):t('仅外壁 · 两端开放','Outer wall · open ends');
    const body=path('M56 80H176A32 80 0 0 1 176 240H56A32 80 0 0 1 56 80Z',ice,2,steel)+
      el(176,160,32,80,dark,ice,2)+(solid?annulus(176,160,80,50)+el(176,160,20,50,dark,ice,1.5):
        el(176,160,32,80,'none',warm,3)+path('M56 80A32 80 0 0 0 56 240',warm,3));
    s+=solid?arrow(62,160,376,160,ice,2,9)+txt(229,144,t('贯通孔','Through bore'),ice,23):
        [x,x+L].map(u=>[y-R,y+R].map(v=>el(u,v,10,10,'none',warm,2)).join('')).join('');
    return body+group('translate(192 29) scale(.82)',s)+txt(255,32,name,warm,20)+
      txt(255,304,stage===2&&solid?t('沿边界追踪一周','Trace the boundary'):t('轴向剖面','Axial section'));
  }
  // Axial view of an ideal parallel pass. The two silhouettes change together.
  function turning(f,before,after,stock=false){
    const a=before*2,b=after*2,at=419-295*f;
    const jaws=block(42,61,36,70,end)+block(42,193,36,70,end);
    const outline=[[78,-88],[124,-88],[124,-a],[at,-a],[at,-b],[419,-b],[419,b],[at,b],[at,a],[124,a],[124,88],[78,88]];
    const tool=group('translate('+at+' '+(162-b)+')',path('M0 0L4 -34L38 -45L44 -26Z',ice,1.6,end)+
      path('M0 0L2 -20L20 -10Z',warm,2,copper)+dot(8,-10,2.7,ice));
    return jaws+closed(outline.map(([u,v])=>[u,162+v]),steel)+
      axis('M23 162H468M78 122H419M78 202H419')+dash('M124 98H448M124 226H448',warm)+
      (stock?path('M'+at+' 80V245',warm,2)+dot(at,90)+dot(at,234):
        dash('M124 '+(162-b)+'H448',warm)+tool);
  }
  function digital(f,stage){
    if(stage===0){
      const x=135+240*f;
      return section(135,161,6)+axis('M78 161H431')+path('M'+x+' 22V299',warm,2)+
        dot(x,101)+dot(x,221)+dot(x,f<.2?29:65)+dot(x,f<.2?293:257)+
        block(201,143,108,35,dark,dark)+txt(255,167,'Ø20 mm',warm,20)+txt(255,320,t('几何模型 · 长 40 mm','Geometry · length 40 mm'));
    }
    if(stage===1){
      const u=381-14*f;
      return block(90,44,22,232,hatch)+block(112,55,42,210,steel)+block(154,84,u-154,152,steel)+
        axis('M70 160H451M112 113H'+u+'M112 207H'+u)+dash('M381 70V251',warm)+
        [95,221].map(y=>arrow(u+32+45*f,y,u+2,y,warm,3,10)).join('')+
        txt(106,299,t('固定支承','Fixed support'))+txt(391,299,t('轴向载荷','Axial load'))+
        txt(255,28,t('钢 · 轴向缩短放大','Steel · shortening exaggerated'),warm);
    }
    return turning(f,36,33)+txt(255,29,t('装夹 → 粗车 → 精车','Clamp → rough → finish'),warm,20)+
      txt(255,297,t('筒身毛坯 Ø36 → 粗车 Ø33 mm','Stock Ø36 → rough turn Ø33 mm'));
  }
  function toolpath(f,stage,pass){
    const {before,after,depth,stock}=passSize(pass);
    const names=[t('毛坯','Stock'),t('粗车','Rough'),t('精车','Finish')];
    const footer=stage===1?t('刀路 → 后置处理 → 机床指令','Toolpath → post processor → NC code'):
      stage===2?t('核对坐标、退刀与装夹','Check coordinates, exit and fixtures'):
      t('单边余量','Radial stock')+' · '+stock+' mm';
    return turning(f,before,after,pass===0)+
      txt(255,29,names[pass]+' · Ø'+before+(pass?' → Ø'+after:'')+' mm',warm,21)+
      txt(255,275,t('径向切深','Radial depth')+' · '+depth+' mm')+txt(255,311,footer,ice,17);
  }
  function integration(f,stage,cut){
    const {d,side}=inspection(cut),x=255+(d-32000)*1.9;
    const status=side<0?t('偏小','Undersize'):side>0?t('偏大','Oversize'):t('尺寸在限内','Within limits');
    return group('translate(36 -9) scale(.83 .72)',turning(f,33,d/1000))+
      txt(255,24,'Ø33 mm − 2 × '+mm(cut),ice,19)+
      block(217,209,76,20,end)+path('M49 229H461',ice,1.5)+path('M'+x+' 205V233',warm,3)+dot(x,205)+
      txt(162,251,'31.980')+txt(348,251,'32.020')+
      txt(255,296,mm(d)+' · '+status,warm,22);
  }
  const specs={
    digital:{draw:digital,notes:[['设计定义形状','Design defines shape'],['分析需要材料、约束和载荷','Analysis needs material, restraints and loads'],['制造规划还要确定装夹和刀具','Plan the setup and tools']]},
    features:{draw:features,notes:[['半侧轮廓旋转一周','Turn the profile through 360°'],['内边到轴线的距离决定孔半径','The inner edge sets the bore radius'],['检查贯通孔和法兰位置','Check the through bore and flange']]},
    parameters:{draw:parameters,parameter,notes:[['外径固定 · 沿圆周观察壁厚','Fixed outside diameter · trace the wall'],['同心约束 · 圆心不动','Concentric circles share a centre'],['固定壁厚 · 外径随孔径改变','Fixed wall · outside follows bore']]},
    surface:{draw:surface,parameter,notes:[['观察两端的自由边','Find the open edges'],['对比外壁、孔壁和环形端面','Compare both walls and the annular ends'],['通孔内壁也属于边界','The bore wall is part of the boundary']]},
    toolpath:{draw:toolpath,parameter,notes:[['虚线标出目标外径','Dashed lines mark the target diameter'],['后置处理要匹配机床与控制器','Match the post to the machine and control'],['仅演示轴向进给段','Axial feed segment only']]},
    integration:{draw:integration,parameter,notes:[['理想精车 · 下方放大显示最终尺寸','Ideal cut · final size on enlarged scale'],['外径变化量是径向切深的两倍','Diameter change is twice the radial depth'],['预测值需用实际测量验证','Check the prediction by measurement']]}
  };
  for(const spec of Object.values(specs))spec.caption=stage=>t(...spec.notes[stage]);
  return timedFigures(specs,t,el(255,159,244,157,'url(#ma-aura)'));
}

