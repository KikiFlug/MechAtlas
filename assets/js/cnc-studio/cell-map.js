import {materialTools} from '../material-tools.js';
import {armCourseArt} from '../arm-course-art.js?v=positioning-1';
import {rodCourseArt} from '../rod-course-art.js';
import {groupedMap} from './grouped-map.js?v=5';

const sheets={
  numerical:[['距离估算与轴径优化','Distance and shaft sizing'],
    ['approx','error','bisect','fit','objective','limits']],
  robotics:[['机械臂的运动与定位','Arm motion and positioning'],
    ['types','joints','reach','inverse','motion','scatter']],
  machining:[['活塞杆加工与检验','Rod machining and inspection'],
    ['sequence','fixture','wear','quality']],
  chemistry:[['从原子到材料防护','From atoms to surface protection'],
    ['bonding','kinetics','acidity','redox','corrosion','polymers']]
};
// Place the leaders beside small details such as the shared electron pair.
// The references use each icon's own coordinate system.
const anchors={
  approx:[39,38],error:[55,44],bisect:[39,34],fit:[66,24],objective:[36,35],limits:[74,20],
  types:[39,38],joints:[58,54],reach:[32,35],inverse:[57,28],motion:[58,54],scatter:[72,35],
  sequence:[20,34],fixture:[50,49],wear:[22,50],quality:[78,35],
  bonding:[32,35],kinetics:[70,42],acidity:[16,34],redox:[70,41],corrosion:[18,41],polymers:[78,34]
};
const plates={};
for(const [course,[title,units]] of Object.entries(sheets)){
  const k=units.length===4?2.8:2.36;
  const centres=units.map((_,i)=>[i%2?444:145,units.length===4?(i<2?113:347):72+158*Math.floor(i/2)]);
  const points=units.map((id,i)=>[centres[i][0]+(anchors[id][0]-50)*k,centres[i][1]+(anchors[id][1]-35)*k]);
  plates[course]=[[title,units,points,centres,k]];
}
function plate(key,t){
  const course=key.slice(0,-1),[,units,,centres,k]=plates[course][0];
  const art=course==='numerical'||course==='robotics'?armCourseArt:rodCourseArt;
  const tools=materialTools(t),{icons}=art({...tools,t});
  return units.map((id,i)=>{
    const [x,y]=centres[i];
    return tools.group('translate('+x+' '+y+') scale('+k+') translate(-50 -35)',icons[id]);
  }).join('');
}
export const overview=(course,lessons,id,api)=>groupedMap(plates,plate,course,lessons,id,api);
