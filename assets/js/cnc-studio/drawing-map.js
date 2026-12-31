import {materialTools} from '../material-tools.js';
import {sleeveCourseArt} from '../sleeve-course-art.js?v=sections-1';
import {groupedMap} from './grouped-map.js?v=5';

// Each sheet pairs physical features and their representations. Labels are
// HTML buttons, so the drawing keeps its scale when a translation wraps.
const plates={
  views:[
    [['观察与投影','Viewing the part'],['projection','views','angles','axon'],
      [[141,115],[437,106],[171,334],[438,344]]],
    [['形体与标注','Shape and size'],['solids','lines','dimensions','sheet'],
      [[138,110],[436,110],[142,338],[446,334]]]
  ],
  drawing:[
    [['剖切与细节','Sections and details'],['sections','cut','detail','thread'],
      [[147,90],[448,90],[161,350],[451,341]]],
    [['图纸与装配','Parts and assembly'],['part','assembly','requirements','release'],
      [[146,93],[432,110],[153,348],[458,350]]]
  ],
  inspection:[
    [['轴套检验','Inspection'],['limits','fit','geometry','gauge'],
      [[140,117],[440,111],[147,335],[448,335]]]
  ],
  cad:[
    [['设计到制造','Design to production'],['digital','features','parameters','surface','toolpath','integration'],
      [[135,74],[434,59],[146,230],[451,231],[148,368],[438,381]]]
  ]
};
function plate(key,t){
  const tools=materialTools(t);
  const {group,path,shaft,el,ice,warm,end,dark,steel,copper,arrow}=tools;
  const {icons,hatch}=sleeveCourseArt({...tools,t});
  const panel=(id,x,y,k=2.8)=>group('translate('+x+' '+y+') scale('+k+') translate(-50 -35)',icons[id]);
  const axis=(x,y,w)=>path('M'+x+' '+y+'h'+w,ice,1.4,'none','stroke-dasharray="17 5 3 5"');
  const part=(x,y,k=1)=>group('translate('+x+' '+y+') scale('+k+')',
    shaft(-86,0,34,94)+shaft(-52,0,138,68)+el(86,0,16,42,dark,ice,2)+
    path('M86 -42C99 -42 99 42 86 42',warm,2.7));
  const ring=(x,y,r,cut=false)=>el(x,y,r,r,cut?'url(#sl-hatch)':steel,ice,2)+
    el(x,y,r*.625,r*.625,dark,warm,2)+axis(x-r-12,y,2*r+24);
  const dial=el(445,308,65,65,end,ice,2)+el(445,308,57,57,dark,ice,2)+
    Array.from({length:17},(_,j)=>group('rotate('+((j-8)*16)+' 445 308)',path('M445 256v'+(j%2?6:12),ice,2))).join('')+
    arrow(445,308,471,280,warm,4,8)+shaft(438,390,14,18)+path('M445 402V423H379M445 423H511',ice,5);
  const sheet=panel('sheet',445,336,3);
  const drawings={
    views0:()=>panel('projection',143,98,3)+ring(439,105,78)+
      path('M439 15V195',ice,1.4,'none','stroke-dasharray="17 5 3 5"')+
      panel('angles',150,334,3.15)+group('rotate(-22 442 337)',part(442,337,.95)),
    views1:()=>part(153,111)+panel('lines',445,110,3.35)+panel('dimensions',148,339,3.05)+sheet,
    drawing0:()=>panel('sections',146,107,3.15)+ring(445,109,80,true)+
      path('M50 418V280H149L224 355V418Z',ice,2,'url(#sl-hatch)')+
      path('M149 280L224 355',warm,5)+path('M149 280H224V355',ice,1.6,'none','stroke-dasharray="6 6"')+
      panel('thread',446,347,2.95),
    drawing1:()=>panel('part',146,119,3.14)+panel('assembly',443,110,3.08)+panel('requirements',137,337,3)+
      sheet+path('M457 329l18 18 40 -48',warm,7),
    inspection0:()=>panel('limits',141,115,2.9)+panel('fit',446,97,3.1)+panel('geometry',142,342,3.6)+dial,
    cad0:()=>part(142,80,.74)+panel('features',445,93,2.67)+panel('parameters',144,232,2.35)+
      panel('surface',444,229,2.9)+panel('toolpath',138,381,2.55)+panel('integration',444,381,2.55)
  };
  return hatch+drawings[key]();
}
export const overview=(course,lessons,id,api)=>groupedMap(plates,plate,course,lessons,id,api);
