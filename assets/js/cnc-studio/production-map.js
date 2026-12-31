import {materialTools} from '../material-tools.js';
import {groupedMap} from './grouped-map.js';

const plates={
  mechanics:[
    [['力与模型','Forces & models'],['branches','models','moment-arm','couples'],[[141,150],[415,136],[180,307],[438,338]]],
    [['约束与平衡','Equilibrium'],['supports','free-body','balance','friction'],[[107,189],[363,152],[224,328],[455,361]]],
    [['运动与动力','Motion & energy'],['rotation','kinematics','newton','work-power'],[[139,131],[413,128],[158,326],[459,329]]]
  ],
  forming:[
    [['性能与组织','Properties'],['families','ferrous','selection','heat'],[[128,116],[420,132],[173,332],[431,335]]],
    [['成形与连接','Shaping & joining'],['casting','rolling','powder','welding'],[[152,126],[423,128],[166,343],[434,320]]]
  ],
  manufacturing:[
    [['毛坯与切削','Machining'],['route','chip','turning','motions'],[[141,128],[394,151],[191,274],[415,320]]],
    [['精加工与检验','Finishing'],['holes','grinding','planning','finish'],[[190,133],[427,137],[178,328],[421,334]]]
  ]
};
function plate(key,t){
  const {el,path,shaft,arrow,box,group,steel,copper,end,dark,ice,warm}=materialTools(t);
  const ring=(x,y,r,fill=steel)=>el(x,y,r,r,fill,ice,1.5);
  const wheel=(x,y,r)=>ring(x,y,r)+ring(x,y,r*.74,end)+ring(x,y,r*.25,dark);
  const load=(x,y,X,Y,c=warm)=>arrow(x,y,X,Y,c,5,14);
  const dash=d=>path(d,ice,2,'none','stroke-dasharray="6 6"');
  const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const pin=(x,y)=>group('translate('+x+' '+y+')',path('M-29 39L0 0L29 39Z',ice,2,end)+box(-37,39,74,9)+ring(0,0,9,dark));
  const cart=(x,y)=>group('translate('+x+' '+y+')',box(-78,-31,156,57,12)+wheel(-50,36,21)+wheel(50,36,21));
  const surface=d=>path(d+'V393H324Z',ice,1.7,end)+path(d,warm,3);
  switch(key){
    case 'mechanics0':
      return box(64,44,150,12)+path('M141 56V109L69 151M141 109L209 151',ice,3)+box(68,151,143,50,13)+
        wheel(418,137,88)+ring(461,90,9,copper)+path('M418 137L461 90',warm,4)+
        box(62,300,184,16)+pin(83,316)+load(231,233,231,290)+dash('M83 364V390H231V320')+
        box(352,329,169,18)+load(365,319,365,252)+load(506,356,506,419);
    case 'mechanics1':
      return box(71,140,457,22,11)+pin(107,163)+wheel(493,186,23)+box(453,210,80,9)+
        load(249,43,249,130)+load(108,302,108,224,ice)+load(492,300,492,229,ice)+
        dash('M107 237V328H249V176')+path('M107 315V342M249 315V342',ice,3)+
        box(326,361,209,21)+box(392,308,81,53)+load(415,336,330,336,ice)+load(477,332,553,332);
    case 'mechanics2':
      return wheel(142,134,78)+path('M142 134L188 86',warm,4)+load(188,86,249,145)+
        path('M324 45V208H543',ice,2)+path('M324 193Q426 -31 532 193',warm,4)+dash('M367 91H488')+
        cart(159,329)+load(127,275,242,275)+path('M49 387H281',ice,2)+
        path('M380 258H526M454 261V316',ice,3)+box(391,316,126,68,13)+load(546,379,546,279);
    case 'forming0':
      return shaft(63,90,187,30)+shaft(63,169,187,30,copper)+
        ring(423,132,93,end)+row(13,i=>ring(423+Math.cos(i*2.4)*Math.sqrt(i)*21,132+Math.sin(i*2.4)*Math.sqrt(i)*21,10,dark))+
        shaft(79,332,157,29)+load(71,332,16,332)+load(258,332,312,332)+
        shaft(352,335,119,60,copper,.55)+el(471,335,31,55,steel,ice,1.5)+row(3,i=>path('M'+(370+22*i)+' 275a30 60 0 0 1 0 120',warm,5));
    case 'forming1':
      return box(65,77,187,129,13)+path('M85 77H127V113H225V175H90V114H102V77Z',warm,2,copper)+
        path('M313 103H383L450 118H548V139H450L383 154H313Z',ice,2,steel)+wheel(425,73,45)+wheel(425,184,45)+
        box(66,300,26,96)+box(237,300,26,96)+box(89,373,149,23)+box(103,244,121,34)+
        row(5,j=>row(10,i=>ring(101+14*i,305+14*j,6,copper)))+
        box(330,330,97,44)+box(443,330,97,44)+path('M423 333Q435 290 450 333L441 375H428Z',warm,2,copper)+
        group('translate(437 298) rotate(30)',box(-10,-89,20,86,4))+path('M417 311l-17 -20m62 19 21 -17',warm,3);
    case 'manufacturing0':
      return shaft(65,128,174,53)+shaft(65,128,65,83)+shaft(239,128,217,39)+
        path('M340 43H440L421 87L392 94Z',ice,2,end)+path('M392 92Q451 82 455 52T487 60',warm,7)+
        dash('M30 128H551')+load(409,226,260,226)+
        shaft(79,314,169,39)+el(248,314,16,40,end,ice,1)+
        path('M176 266C211 260 218 365 176 365',warm,4)+load(201,352,176,365)+
        box(349,357,167,23)+box(406,248,51,85)+row(4,i=>path('M407 '+(263+i*19)+'l49 12',dark,5))+load(381,407,511,407);
    case 'manufacturing1':
      return shaft(62,134,128,64)+el(190,134,12,31,dark,ice,2)+shaft(190,134,97,14,copper)+
        row(4,i=>path('M'+(200+i*21)+' 121l15 26',dark,4))+
        wheel(427,90,58)+shaft(341,174,175,25)+dash('M309 145H542')+
        shaft(65,328,113,42)+shaft(178,328,89,24)+dash('M65 378V407M178 378V407M267 358V407')+
        path('M65 398H267M65 389V406M178 389V406M267 389V406',ice,2)+
        surface('M324 337l21 -14 18 19 19 -13 13 7 17 -26 21 26 21 -10 19 19 12 -18 14 12 22 -13')+dash('M320 331H542');
  }
}
export const overview=(course,lessons,id,api)=>groupedMap(plates,plate,course,lessons,id,api);
