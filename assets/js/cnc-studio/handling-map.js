import {materialTools} from '../material-tools.js';
import {groupedMap} from './grouped-map.js?v=5';

const plates={
  thermal:[
    [['流体与热工','Fluids and heat'],['pressure','energy','flow','transfer','throat','engine'],
      [[135,72],[422,73],[168,221],[463,218],[155,378],[423,374]]]
  ],
  hydraulic:[
    [['传动与驱动','Drive systems'],['screw','relay','frequency','cylinder'],
      [[151,119],[434,109],[166,329],[432,335]]],
    [['液压回路','Oil circuit'],['supply','actuator','valves','reverse'],
      [[125,119],[426,101],[180,304],[372,309]]]
  ],
  integration:[
    [['感知与执行','Sensing and motion'],['architecture','matching','devices','scaling'],
      [[125,85],[407,126],[152,290],[431,334]]],
    [['控制与验证','Control and tests'],['logic','interfaces','fault','verify'],
      [[157,120],[442,123],[112,344],[437,326]]]
  ]
};
function plate(key,t){
  const {el,path,shaft,box,group,arrow,steel,copper,end,dark,ice,warm}=materialTools(t);
  const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const disk=(x,y,r,fill=steel)=>el(x,y,r,r,fill,ice,1.6);
  const line=(d,c=ice,w=3)=>path(d,c,w);
  const wire=(d,c)=>line(d,dark,10)+line(d,c,5);
  const rect=(x,y,w,h,c=dark)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',ice,1.6,c);
  const water='#194968',oil='#814629';
  const flow=(x,y,a,b,c=warm)=>arrow(x,y,a,b,c,3.5,10);
  const dial=(x,y,r)=>disk(x,y,r,end)+disk(x,y,r*.82,dark)+
    row(9,i=>group('translate('+x+' '+y+') rotate('+(i*25-100)+')',line('M0 '+(-r*.7)+'v8')))+
    line('M'+x+' '+y+'l'+r*.42+' -'+r*.36,warm,4)+disk(x,y,5);
  const sensor=(x,y)=>group('translate('+x+' '+y+')',
    box(-31,-18,62,36,7)+shaft(-17,23,34,8,copper)+line('M0 32V94',warm,4));
  const cylinder=(x,y)=>group('translate('+x+' '+y+')',
    box(0,0,190,82,8)+rect(9,9,171,64,water)+rect(9,9,84,64,oil)+
    shaft(93,41,167,15)+box(84,9,18,64,3)+flow(27,40,72,40));
  const joint=(x,y,r)=>disk(x,y,r)+disk(x,y,r*.71,end)+disk(x,y,r*.38,copper);
  const arm=(a,b,x,y,w)=>group('translate('+a+' '+b+') rotate('+(Math.atan2(y-b,x-a)*180/Math.PI)+')',
    box(0,-w/2,Math.hypot(x-a,y-b),w,6));
  switch(key){
    case 'thermal0':
      return rect(70,45,111,105,water)+el(125,45,56,12,end,ice)+
        row(3,i=>flow(181,68+i*32,208+20*i,68+i*32))+
        rect(38,186,222,63,water)+
        row(3,i=>flow(67,201+i*17,221,201+i*17,i===1?warm:ice))+
        path('M38 313H75L153 341H258V411H153L75 439H38Z',ice,3,water)+
        flow(49,376,92,376)+flow(141,376,239,376)+
        rect(369,39,133,104,oil)+box(372,66,125,19,4)+box(421,13,21,53)+
        row(3,i=>flow(397+i*37,165,397+i*37,126))+
        row(5,i=>box(342+i*15,203,7,75,3))+
        disk(474,241,52,dark)+row(4,i=>group('translate(474 241) rotate('+90*i+')',
          path('M0 0Q-38 -22 0 -44Q18 -28 0 0',ice,1,steel)))+disk(474,241,9,copper)+
        path('M333 337H388Q430 337 449 318H539V353H451Q437 376 388 376H333Z',warm,2,oil)+
        path('M333 376H388Q437 376 451 399H539V433H449Q430 414 388 414H333Z',ice,2,water);
    case 'hydraulic0':
      return shaft(45,117,222,21)+row(11,i=>path('M'+(47+i*19)+' 98l14 38',dark,4))+
        box(119,76,72,80,9)+box(97,57,115,20,8)+flow(110,195,218,195)+
        rect(327,43,194,143)+row(5,i=>shaft(366,106+i*13,103,7,copper))+
        line('M348 74H390L452 51M462 74H500')+disk(390,74,6)+disk(462,74,6)+
        path('M422 66V98',warm,2,'none','stroke-dasharray="5 5"')+
        box(77,378,158,21)+shaft(84,324,112,61)+row(6,i=>shaft(92,281+i*17,97,5,end))+
        disk(196,324,59,end)+disk(196,324,44,copper)+disk(196,324,30)+shaft(196,324,60,13)+
        cylinder(298,292)+flow(323,414,323,375)+flow(459,375,459,414,ice);
    case 'hydraulic1':
      return cylinder(274,60)+dial(125,119,58)+
        wire('M125 177V390',warm)+wire('M180 268V211H302V142',warm)+
        wire('M436 142V234H244V268',ice)+rect(138,268,289,83)+line('M282 268V351')+
        flow(180,339,180,280)+flow(244,280,244,339,ice)+
        flow(313,281,395,339,ice)+flow(313,339,395,281)+
        wire('M180 351V390H117',warm)+el(125,390,5,5,warm,warm)+disk(85,390,31,dark)+path('M79 381L110 390L79 399Z',warm,1,warm)+
        wire('M244 351V394H466',ice)+line('M438 373V421H521V373')+rect(441,396,77,22,water)+
        wire('M484 408V443H42V390H54',ice);
    case 'integration0':
      return sensor(125,85)+box(83,180,88,55,10)+box(39,236,237,19,8)+
        line('M74 305H258',ice,9)+box(111,275,81,30,6)+
        box(355,383,156,26,10)+box(392,335,82,48,9)+
        arm(431,334,407,126,52)+arm(407,126,227,93,41)+
        joint(431,334,49)+joint(407,126,44)+joint(227,93,27)+
        box(204,111,45,24,5)+line('M202 129v39h10M251 129v39h-10',warm,7)+
        wire('M125 256V276',warm)+wire('M192 292H281V354H392',ice);
    case 'integration1':
      return rect(54,63,201,126)+box(76,86,53,76)+row(4,i=>shaft(148,89+22*i,84,6,i===2?copper:steel))+
        wire('M255 96H368',warm)+wire('M368 158H255',ice)+flow(290,86,333,86)+flow(333,168,290,168,ice)+
        box(368,72,139,108,9)+row(4,i=>disk(391+i*30,105,9,end))+row(4,i=>disk(391+i*30,147,9,copper))+
        sensor(112,284)+box(77,378,73,38)+line('M146 282H177L190 269M211 282H251',ice,4)+
        disk(176,282,5,copper)+disk(211,282,5,copper)+
        dial(437,326,77)+line('M437 260V279',warm,5);
  }
}
export const overview=(course,lessons,id,api)=>groupedMap(plates,plate,course,lessons,id,api);
