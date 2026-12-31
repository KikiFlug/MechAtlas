import {materialTools} from '../material-tools.js';
import {thermalLabs} from '../thermal-labs.js';
import {electrohydraulicLabs} from '../electrohydraulic-labs.js';
import {hydraulicLabs,hydraulicState} from '../hydraulic-labs.js?v=handling-1';
import {mechatronicsLabs} from '../mechatronics-labs.js';

// Private URL indices select physical settings in the original course models.
// Each choice gives both labels, a drawing stage and the model input.
const values=(ns,unit,stage=0)=>ns.map(n=>[n+unit,n+unit,stage,n]);
const presets={
  pressure:[['水深','Depth',0],['水与油','Water vs oil',1],['黏度','Viscosity',2]],
  flow:[['6 L/min','6 L/min',0,6],['5 → 10','5 → 10',1,10],['流态','Patterns',2,6]],
  throat:[['流速','Speed',0,6],['理想','Ideal',1,6],['有损失','Losses',2,6]],
  energy:[['做功 40 J','Work 40 J',0,40],['做功 60 J','Work 60 J',1,60],['固定','Locked',2,0]],
  transfer:[['传导','Conduction',0,0],['自然对流','Natural',0,1],['风扇','Fan',1,1],['辐射','Radiation',2,2]],
  engine:values([20,40,50],' J'),
  screw:[['正转','Forward',1],['反转','Reverse',2]],
  relay:[['接通','On',0,1],['断开','Off',2,0]],
  frequency:[['25 Hz','25 Hz',0,25],['50 Hz','50 Hz',1,50],['带载','Loaded',2,50]],
  cylinder:[...values([2,4],' MPa'),...values([3,6],' L/min',1),['背压 1 MPa','Back 1 MPa',2,10]],
  supply:values([3,6,9],' L/min'),
  actuator:[['液压缸','Cylinder',0,1],['马达','Motor',1,0],['双倍流量','2× flow',2,0]],
  valves:[['换向','Direction',0,0],['溢流','Relief',1,1],['节流','Throttle',2,2]],
  reverse:[['伸出','Extend',0,0],['缩回','Retract',0,1]],
  architecture:values([150,200,250],' ms'),
  matching:values([2,4,6],' : 1',1),
  devices:[['透光','Clear',0,0],['遮挡','Blocked',0,1],['关节角','Angle',1,1],['抓取','Grip',2,1]],
  scaling:[['900','900',0,900],['零偏','Offset',1,900],['混叠','Aliasing',2,900]],
  logic:[['顺序','Sequence',0,0],['反馈','Feedback',1,1],['协同','Combined',2,1]],
  interfaces:[['机械','Mechanical',0,0],['电气','Electrical',1,1],['信息','Signal',2,2]],
  verify:[0,1,2].map(i=>['试验 '+(i+1),'Trial '+(i+1),i,i]),
  fault:[['等待','Waiting',0,0],['漏检','Missed',1,1],['检修','Access',2,1]]
};
const conditions={
  pressure:[0,1,2,1],flow:[0,1,2,0],throat:[0,1,2,2],energy:[0,1,2,1],transfer:[0,2,3,1],engine:[1,1,1,2],
  screw:[0,0,1,1],relay:[0,0,1,1],frequency:[0,1,2,2],cylinder:[1,3,4,0],supply:[1,2,1,0],
  actuator:[0,1,2,1],valves:[0,1,2,2],reverse:[0,1,1,1],
  architecture:[0,0,1,2],matching:[1,1,2,0],devices:[1,2,3,0],scaling:[0,1,2,0],
  logic:[0,1,2,1],interfaces:[0,2,2,1],verify:[0,1,2,2],fault:[1,0,2,1]
};
const models={thermal:thermalLabs,hydraulic:electrohydraulicLabs,integration:mechatronicsLabs};
const isStroke=id=>id==='supply'||id==='reverse';
const flowRate=(id,value)=>id==='supply'?presets.supply[value][3]:6;
const retracting=(id,value)=>id==='reverse'&&value===1;
const travel=(id,frame,value)=>retracting(id,value)?100-frame:frame;
export function diagrams(course){
  function initial(id,q){
    const frame=({pressure:100,energy:100,flow:100,screw:100,architecture:100,scaling:100,verify:100,devices:85})[id]??60;
    return {frame,value:conditions[id][q]};
  }
  function options(id,value,t,btn,view,q){
    if(view==='speak'&&q===3)return '';
    return presets[id].map(([zh,en],i)=>btn('variant-'+i,t(zh,en),'','aria-pressed="'+(value===i)+'"')).join('');
  }
  function draw(id,frame,value,t){
    const tools={...materialTools(t),t};
    if(isStroke(id)){
      return hydraulicLabs(tools).circuit(retracting(id,value),flowRate(id,value),false,travel(id,frame,value));
    }
    const [,,stage,param]=presets[id][value];
    return models[course](tools).topics[id].draw(frame/100,stage,param);
  }
  function progress(id,frame,t,value){
    if(isStroke(id))return travel(id,frame,value)+' mm';
    if(id==='pressure'&&value!==2)return (.5+.015*frame).toFixed(2)+' m';
    if(id==='cylinder')return (frame/100).toFixed(2)+' s';
    return frame+'%';
  }
  function msPerStep(id,value){
    if(!isStroke(id))return;
    // One percent of the 100 mm stroke is 1 mm. Play at half real speed.
    return 2000/hydraulicState({flow:flowRate(id,value),reverse:retracting(id,value)}).speed;
  }
  function variantFrame(id,frame,previous,next){
    // Reversing the valve changes the remaining travel, never piston position.
    return id==='reverse'&&previous!==next?100-frame:frame;
  }
  return {initial,draw,options,progress,msPerStep,variantFrame,
    reading:(id,n,fallback,integer)=>integer(n,0,presets[id].length-1,fallback)};
}
