import {materialTools} from '../material-tools.js';
import {numericalLabs} from '../numerical-labs.js';
import {roboticsLabs} from '../robotics-labs.js';
import {cncLabs} from '../cnc-labs.js';
import {chemistryLabs} from '../chemistry-labs.js';

const models={numerical:numericalLabs,robotics:roboticsLabs,machining:cncLabs,chemistry:chemistryLabs};
// Each preset selects a stage and input in the existing course model.
// Settings map the three prompts and the fixed variation to preset indices.
const values=(ns,unit)=>ns.map((n,i)=>[n+unit,n+unit,i,n]);
const presets={
  approx:[['距离','Distance',0,2],['平方和','Squares',1,1],['两位小数','2 decimals',2,2],['取整','Whole mm',2,0]],
  error:values([1,2,10],'°'),
  bisect:[['两轮','2 steps',0,2],['首轮','First step',1,1],['六轮','6 steps',2,6]],
  fit:[['插值','Interpolate',0,0],['拟合','Fit',1,1],['中间值','Between points',2,0]],
  objective:values([22,24,18],' mm'),
  limits:values([22,24,25],' mm'),
  types:[['关节式','Articulated',0,0],['直角坐标','Cartesian',1,1]],
  joints:[['转肘','Elbow',0],['抬臂转肘','Raised arm',1],['转肩','Shoulder',2]],
  reach:[...values([175,0,200],' mm'),['144 mm','144 mm',0,144]],
  inverse:[['姿态一','Pose 1',0,0],['姿态二','Pose 2',2,1],['远目标','Far target',1,2]],
  motion:[['路径','Paths',0],['用时','Times',2]],
  scatter:[['偏移','Offset',0,0],['分散','Spread',1,1],['居中','Centred',2,2]],
  sequence:values([200,250,300],' μm'),
  fixture:[['支承','Support',0,0],['转动','Rotation',1,0],['压弯','Bending',2,1],['夹紧','Clamp',0,1]],
  wear:[1,9,11].map((n,i)=>['第 '+n+' 件','Part '+n,i,n]),
  quality:[['粗车','Turned',0,0],['C','C',1,3],['A','A',2,1],['B','B',1,2]],
  bonding:[['共享','Sharing',0,0],['电子','Electrons',1,0],['金属','Metal',2],['离子','Ions',0,1]],
  kinetics:[['能垒','Barrier',0,1],['速率','Rate',1,1],['平衡','Equilibrium',2,1],['无催化','No catalyst',1,0]],
  acidity:[['pH 5','pH 5',0,5],['pH 6','pH 6',1,6],['溶解氧','Oxygen',2,7]],
  redox:[['阳极','Anode',0,0],['传导','Transport',1,1],['阴极','Cathode',2,2]],
  corrosion:[['裸钢','Bare steel',0,2],['完整','Intact',1,0],['划痕','Scratch',2,1]],
  polymers:[['分子链','Chains',0,0],['交联','Links',1,1],['溶胀','Swelling',2]]
};
const settings={
  approx:[0,1,2,3],error:[0,1,2,1],bisect:[0,1,2,0],fit:[0,1,2,1],objective:[0,1,2,0],limits:[0,1,2,1],
  types:[0,1,0,1],joints:[0,1,2,1],reach:[0,1,2,2],inverse:[0,1,1,2],motion:[0,0,1,1],scatter:[0,1,2,0],
  sequence:[0,1,2,0],fixture:[0,1,2,3],wear:[2,1,2,1],quality:[0,1,2,3],
  bonding:[0,1,2,3],kinetics:[0,1,2,3],acidity:[0,1,2,0],redox:[0,1,2,2],corrosion:[0,1,2,1],polymers:[0,1,2,1]
};
const frames={
  motion:[50,30,50,50],joints:[60,40,50,20],bisect:[100,0,100,100],
  fit:[50,50,50,50],fixture:[55,55,48,100],kinetics:[50,65,100,65]
};
const angle=(frame,value)=>frame*(value===2?6:15)/10;
export function diagrams(course){
  function initial(id,q){
    return {frame:frames[id]?.[q]??100,value:settings[id][q]};
  }
  function options(id,value,t,btn,view,q){
    if(view==='speak'&&q===3)return '';
    return presets[id].map(([zh,en],i)=>btn('variant-'+i,t(zh,en),'','aria-pressed="'+(value===i)+'"')).join('');
  }
  function draw(id,frame,value,t){
    const [,,stage,param]=presets[id][value];
    const input=id==='motion'?frame:id==='joints'?angle(frame,value):param;
    return models[course]({...materialTools(t),t}).topics[id].draw(frame/100,stage,input);
  }
  return {initial,options,draw,
    progress:(id,frame,t,value)=>id==='joints'?angle(frame,value)+'°':frame+'%',
    reading:(id,n,fallback,integer)=>integer(n,0,presets[id].length-1,fallback)};
}
