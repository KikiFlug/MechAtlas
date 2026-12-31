import {linkedStudio} from './linked-studio.js?v=19';
import {handlingCourses as courses} from './courses.js?v=9';
import * as lessons from './handling-lessons.js';
import {cases,snapshots} from './handling-case.js';
import {diagrams} from './handling-figures.js';
import {overview} from './handling-map.js';

const courseInfo={
  thermal:{
    headline:['同一股油流过缩口，速度和压力怎样变？','What happens to speed and pressure in a narrow passage?'],
    caseTitle:['从管道到进油口','From pipe to inlet'],
    paths:{load:['pressure'],speed:['flow'],loss:['throat'],power:['energy'],efficiency:['engine'],heat:['transfer']}
  },
  hydraulic:{
    headline:['同一只液压缸，为什么伸出有力，缩回更快？','Why does a cylinder push harder but retract faster?'],
    caseTitle:['推送工件与回程','Feeding a part and returning'],
    paths:{load:['cylinder'],speed:['reverse'],loss:['valves'],power:['supply'],heat:['frequency'],
      motion:['screw'],switching:['relay'],efficiency:['actuator']}
  },
  integration:{
    headline:['工件到位后，机械臂怎样既抓得准，又来得及？','After a part arrives, can the arm pick it accurately and on time?'],
    caseTitle:['抓取的时间和位置','Pick time and accuracy'],
    paths:{load:['matching'],speed:['architecture'],loss:['interfaces'],power:['verify'],heat:['fault'],
      motion:['scaling'],switching:['devices'],regulation:['logic']}
  }
};
// Follow a part from the hydraulic feed axis to a separately driven robot.
const paths={
  load:[['推力和转矩分别取决于什么？','What sets the push force and the joint torque?'],'pressure','cylinder','matching'],
  speed:[['工件推到位后，什么时候可以开始抓取？','When can the arm start the pick after feeding?'],'flow','reverse','architecture'],
  loss:[['局部读数能代表整个系统吗？','Can a local reading describe the whole system?'],'throat','valves','interfaces'],
  power:[['能量怎样传到执行元件，怎样验证结果？','How does power reach the actuator and how do we check its task?'],'energy','supply','verify'],
  motion:[['怎样把流量、转数和计数换算成运动量？','How do flow, turns and counts relate to motion?'],'flow','screw','scaling'],
  switching:[['怎样估计推送时间，再用到位信号触发动作？','How can we estimate feed time and trigger motion on arrival?'],'flow','relay','devices'],
  efficiency:[['输出功率为什么小于输入功率？','Why is output power lower than input power?'],'engine','actuator','matching'],
  regulation:[['设定流量或频率后，怎样核实实际速度？','How can we check speed after setting flow or frequency?'],'flow','frequency','logic'],
  heat:[['电机持续运行时，怎样考虑发热和维护？','How do we plan for motor heat and maintenance?'],'transfer','frequency','fault']
};
const questions={
  screw:['每转的导程怎样换成工作台位移？','How does screw lead give table travel?'],
  relay:['小信号怎样接通电机主回路？','How can a small signal switch motor power?'],
  actuator:['泵和液压马达各把能量转成什么形式？','What energy conversions occur in a pump and a hydraulic motor?'],
  pressure:['同一深度，油和水产生的压差相同吗？','Do oil and water give the same pressure rise at equal depth?'],
  flow:['每秒有多少油通过管道截面？','How much oil crosses the pipe section each second?'],
  throat:['缩口处的压降都会变成损失吗？','Is the whole pressure drop at a throat a loss?'],
  energy:['热量、功和内能变化怎样区分？','How do heat, work and stored energy differ?'],
  transfer:['怎样把电机的热量传给空气？','How can the motor release heat to air?'],
  cylinder:['回油背压怎样改变净推力？','How does back pressure change net thrust?'],
  reverse:['相同流量下，两段行程用时相同吗？','At equal flow, do the two strokes take the same time?'],
  valves:['怎样区分换向、限压和调速？','Which valve changes direction, limits pressure or sets flow?'],
  supply:['流量增加，为什么需要更多功率？','Why does more flow require more power?'],
  frequency:['改变供电频率后，转速怎样变？','How does supply frequency affect speed?'],
  scaling:['怎样把编码器计数换算成关节角？','How do we get joint angle from encoder counts?'],
  devices:['什么信号表明工件已到位？','Which signal tells us the part has arrived?'],
  logic:['如何用反馈检查转速？','How can we check speed using feedback?'],
  engine:['热机每个循环有多少热量转化为净功？','How much heat becomes net work in each cycle?'],
  matching:['增大减速比会牺牲什么？','What do we trade for a larger reduction ratio?'],
  architecture:['检测和控制占用了多少抓取时间？','How much pick time goes to detection and control?'],
  interfaces:['电机轴读数怎样换成输出轴速度？','How do we convert motor speed to output speed?'],
  verify:['动作更快就能通过验收吗？','Is a faster pick enough to pass the test?'],
  fault:['没有到位信号时，应核对哪些环节？','What should we check when the arrival signal is missing?']
};
function practiceFor(k,id,site,t){
  const link=site.courseUrl(courses[k]);
  if(k==='integration')return [link+'&amp;arm=practice',t('机械臂练习','Arm practice')];
  return [link+'&amp;drive=practice',t('驱动练习','Drive practice')];
}
export const {accepts,mount}=linkedStudio({
  courses,courseInfo,lessons,paths,questions,cases,diagrams,overview,snapshots,practiceFor
});
