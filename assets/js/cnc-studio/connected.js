import {linkedStudio} from './linked-studio.js?v=19';
import {driveCourses} from './courses.js?v=9';
import * as lessons from './connected-lessons.js';
import {cases} from './connected-case.js';
import {diagrams} from './connected-figures.js';
import {overview} from './connected-map.js?v=4';

const courseInfo={
  mechanisms:{
    headline:['电机转一圈，机构怎样把运动传到输出端？','How does one motor turn move the output?'],
    caseTitle:['从电机转速到输送带速度','From motor speed to belt speed'],
    paths:{support:['links','joints','mobility'],cycle:['four-bar','cam','slider-crank'],start:['dead-center'],gears:['gear-mesh','gear-trains'],check:['analysis']}
  },
  design:{
    headline:['从齿轮到滚筒，哪些零件让传动可靠？','Which parts keep the drive running reliably?'],
    caseTitle:['从减速齿轮到滚筒轴承','From reduction gears to roller bearings'],
    paths:{support:['joints','shaft-layout','bearing-types','bearing-loads','lubrication'],cycle:['springs','fatigue'],start:['couplings'],gears:['spur-gears','worm-drive'],check:['design-checks'],slip:['belt-chain']}
  },
  control:{
    headline:['负载突然增大，输送带如何稳住速度？','How can the belt hold its speed when the load increases?'],
    caseTitle:['从带速下降到反馈修正','From speed loss to feedback correction'],
    paths:{start:['model','transfer'],cycle:['frequency-response','response'],check:['stability','pid'],slip:['feedback'],gears:['loops']}
  }
};
// Each row links specific lessons through one engineering question.
const paths={
  support:[['哪些约束让轴只绕固定轴线转动？','What keeps the rotation axis fixed?'],'joints','bearing-types','model'],
  cycle:[['往复运动带来周期载荷，系统能跟上吗？','Can the system follow repeated motion and loads?'],'slider-crank','fatigue','frequency-response'],
  start:[['起动时，转矩怎样传到负载并产生加速度？','How does starting torque reach and accelerate the load?'],'dead-center','couplings','model'],
  gears:[['齿数决定了理想速比，负载变了怎样稳住带速？','The teeth set the ratio. What keeps belt speed steady under load?'],'gear-mesh','spur-gears','loops'],
  check:[['到达目标位置后，变形或偏差还会影响精度吗？','Can deflection or error affect final position?'],'analysis','design-checks','stability'],
  slip:[['滚筒转速正常，皮带为什么还可能偏慢？','Why might the belt run slowly at the right roller speed?'],'gear-mesh','belt-chain','feedback']
};
const questions={
  joints:['销轴允许哪种相对运动？','What motion does a pin allow?'],
  'bearing-types':['轴承如何支承旋转的轴？','How does a bearing support a rotating shaft?'],
  model:['哪些力矩决定滚筒的加速度？','Which torques set the acceleration?'],
  'slider-crank':['滑块何时换向？','When does the slider reverse?'],
  fatigue:['反复载荷为何会引起裂纹？','How can cycling cause a crack?'],
  'frequency-response':['输出为什么跟不上快速变化？','Why does the output lag at high frequency?'],
  'dead-center':['有推力，为什么转不起来？','Why might a push fail to start rotation?'],
  couplings:['离合器如何接通转矩？','How does a clutch transmit torque?'],
  'gear-mesh':['怎样由齿数推算带速？','How do tooth counts set belt speed?'],
  'spur-gears':['转速减半，输出转矩怎样变化？','What happens to torque when speed halves?'],
  loops:['负载增大时反馈有什么用？','How does feedback help under load?'],
  analysis:['轨迹能说明哪些问题？','What can the path tell us?'],
  'design-checks':['强度足够，为什么还要检查刚度？','Why check stiffness as well as strength?'],
  stability:['稳定后还会有误差吗？','Can error remain after settling?'],
  'belt-chain':['打滑如何改变速度？','How does slip change speed?'],
  feedback:['传感器读数等于真实带速吗？','Does the reading give the true belt speed?']
};

const snapshots={
  mechanisms:[['gear-mesh',40,0],['gear-mesh',70,0],['gear-mesh',100,0],['belt-chain',60,1,'design']],
  design:[['gear-mesh',45,0,'mechanisms'],['joints',90,0],['bearing-loads',100,0],['fatigue',80,0]],
  control:[['loops',100,1],['feedback',45,0],['feedback',85,0],['stability',100,1]]
};
function practiceFor(k,id,site,t){
  if(k==='design')return [site.courseUrl(driveCourses.design)+'&amp;view=bubbles&amp;shaft='+
    (['fatigue','shaft-layout'].includes(id)?'shoulder':'force'),t('传动轴练习','Shaft practice')];
  return [site.courseUrl(driveCourses.control)+'&amp;conveyor='+
    (k==='mechanisms'?'gears&amp;drill=oral':'control&amp;drill=gain'),t('输送机练习','Conveyor practice')];
}
export const {accepts,mount}=linkedStudio({
  courses:driveCourses,courseInfo,lessons,paths,questions,cases,diagrams,overview,snapshots,practiceFor
});
