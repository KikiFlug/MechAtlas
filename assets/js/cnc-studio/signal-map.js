import {materialTools} from '../material-tools.js';
import {groupedMap} from './grouped-map.js?v=5';

const plates={
  electrical:[
    [['电路基础','Circuits'],['circuit','ohm','branches','kirchhoff','storage','ac'],
      [[155,71],[421,70],[166,230],[502,230],[142,384],[431,390]]],
    [['能量与驱动','Power and drives'],['energy','transformer','induction','phases','motor','relay'],
      [[158,105],[439,84],[148,258],[428,210],[205,348],[461,364]]]
  ],
  sensing:[
    [['输送机检测','Conveyor sensing'],['detection','monitoring','principles','sampling','sensitivity','calibration'],
      [[178,99],[440,86],[106,249],[460,234],[157,365],[443,352]]]
  ],
  micro:[
    [['微机控制','Microcomputer control'],['io','timer','chip','signal','sampling','pwm'],
      [[131,79],[458,81],[222,223],[455,220],[140,382],[456,379]]]
  ]
};
function plate(key,t){
  const {el,path,shaft,box,group,steel,copper,end,dark,ice,warm}=materialTools(t);
  const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const disk=(x,y,r,fill=steel)=>el(x,y,r,r,fill,ice,1.6);
  const trace=(d,c=ice)=>path(d,c,3);
  const screen=(x,y,w,h)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',ice,1.6,dark);
  const wave=(x,y,w,h,phase=0,color=warm)=>trace('M'+Array.from({length:90},(_,i)=>
    [x+i*w/89,y-h*Math.sin(i/89*4*Math.PI+phase)].join(' ')).join('L'),color);
  const coil=(x,y,n)=>row(n,i=>shaft(x,y+i*10,54,5,copper));
  const meter=(x,y)=>disk(x,y,52,end)+disk(x,y,43,dark)+row(9,i=>group('translate('+x+' '+y+') rotate('+(i*24-96)+')',trace('M0 -33v7')))+
    trace('M'+x+' '+y+'l21 -20',warm)+disk(x,y,5);
  switch(key){
    case 'electrical0':
      return trace('M104 98V70H192M253 70H502V230H104V122M104 150H502')+
        trace('M78 98h52M92 122h24',warm)+trace('M58 70h20m-10 -10v20M58 146h20')+
        trace('M192 70l51 -29',warm)+disk(192,70,7)+disk(253,70,7)+
        box(324,57,100,26,5)+row(4,j=>path('M'+(337+j*22)+' 58v24',dark,7))+
        row(2,i=>group('translate(166 '+(150+i*80)+')',disk(0,0,25,end)+trace('M-17 -17L17 17M-17 17L17 -17',warm)))+
        [104,502].map(x=>disk(x,150,7,copper)+disk(x,230,7,copper)).join('')+
        trace('M104 230V310H48V411H104M502 230V310H258V411H200')+
        shaft(104,411,24,38)+shaft(183,411,17,38)+
        trace('M128 411h13m28 0h14M141 374v74M169 374v74',warm)+
        screen(313,334,211,100)+trace('M325 385H511')+wave(328,385,182,33);
    case 'electrical1':
      return meter(158,100)+trace('M210 100H303V48H357M303 100V139H357')+
        box(340,36,156,112,8)+screen(368,57,99,67)+coil(328,63,6)+coil(456,73,4)+
        screen(344,172,179,81)+[ice,warm,'#f0f9ff'].map((c,i)=>wave(356,213,155,28,2*Math.PI*i/3,c)).join('')+
        trace('M432 149V172M434 253V290H278V308')+
        box(76,379,212,31,12)+shaft(102,304,147,84)+row(8,i=>shaft(113,241+i*18,105,5,i===1?copper:end))+
        disk(243,304,81,end)+disk(243,304,67,copper)+disk(243,304,52)+shaft(243,304,91,23)+
        screen(383,309,144,109)+coil(398,370,4)+trace('M398 333H430L479 315M484 333H511')+
        disk(430,333,5,copper)+disk(484,333,5,copper)+path('M446 358V327',warm,2,'none','stroke-dasharray="4 4"');
    case 'sensing0':
      return box(138,51,78,45,9)+box(161,96,32,15)+path('M177 111V187',warm,6)+
        screen(342,37,178,93)+trace('M356 89l17 -11 14 14 18 -27 18 37 18 -58 19 66 14 -43 17 18 17 -8',warm)+
        box(221,137,78,58,17)+box(346,137,78,58,17)+
        path('M109 198H486a52 52 0 0 1 0 104H109a52 52 0 0 1 0 -104Z',ice,4,end)+
        row(19,i=>path('M'+(123+19*i)+' 199v18m0 67v17',dark,6))+
        disk(106,250,49)+row(12,i=>group('translate(106 250) rotate('+30*i+')',path('M0 -39v11',dark,7)))+
        screen(299,221,208,57)+trace('M311 264'+row(4,()=> 'h21v-31h23v31'),warm)+
        box(131,306,51,53)+shaft(130,367,51,11,copper)+trace('M156 378V412H345V383')+
        screen(332,326,179,104)+trace('M348 340V414H495')+trace('M353 401L493 343',warm)+
        row(5,i=>disk(368+i*26,391-11*i,5,copper));
    case 'micro0':{
      const pins=row(9,i=>shaft(151,156+17*i,38,5)+shaft(336,156+17*i,38,5));
      return trace('M117 79H195V114M263 114V46H424M229 331V382H139M314 331V379H400M393 224H367')+
        screen(59,37,95,79)+trace('M70 92h15V54h20v38h15V54h21',warm)+
        disk(457,80,48,end)+disk(457,80,38,dark)+trace('M457 48V80l18 12',warm)+
        pins+group('rotate(90 263 224)',pins)+box(181,144,163,160,9)+screen(194,156,137,136)+
        box(209,170,62,70,4)+row(4,i=>shaft(282,177+i*17,34,6,copper))+
        row(7,i=>box(208+i*16,257,9,20,3))+
        screen(392,164,132,113)+trace('M404 258h21v-22h26v-21h26v-21h34',warm)+
        screen(57,341,144,82)+wave(65,382,128,25)+row(9,i=>disk(65+16*i,382-25*Math.sin(i*Math.PI/2),4))+
        screen(395,335,134,86)+trace('M406 404'+row(3,()=> 'v-51h13v51h24'),warm);
    }
  }
}
export const overview=(course,lessons,id,api)=>groupedMap(plates,plate,course,lessons,id,api);
