import {linkedStudio} from './linked-studio.js?v=19';
import {cellCourses as courses} from './courses.js?v=9';
import * as lessons from './cell-lessons.js';
import {cases,snapshots} from './cell-case.js';
import {diagrams} from './cell-figures.js';
import {overview} from './cell-map.js';

const courseInfo={
  numerical:{
    headline:['机械臂要伸多远，算到哪一位才够？','How far must the arm reach, and how precise must the result be?'],
    caseTitle:['核对目标距离','Checking the target distance'],
    paths:{check:['approx','bisect'],offset:['error'],trend:['fit'],choice:['objective','limits']}
  },
  robotics:{
    headline:['机械臂够得到目标，每次都能抓准吗？','If the arm can reach the target, can it hit it every time?'],
    caseTitle:['从目标到落点','From target to tip'],
    paths:{choice:['types','joints'],check:['reach','inverse'],trend:['motion'],offset:['scatter']}
  },
  machining:{
    headline:['要磨出合格的活塞杆，粗车后该留多少材料？','How much stock should turning leave for grinding the rod?'],
    caseTitle:['检查一根活塞杆','Checking a piston rod'],
    paths:{offset:['sequence'],choice:['fixture'],trend:['wear'],check:['quality']}
  },
  chemistry:{
    headline:['水膜下的钢杆为什么会锈，怎样保护它？','Why does steel rust under a film of water, and how can we protect it?'],
    caseTitle:['追踪划痕处的腐蚀','Corrosion at a scratch'],
    paths:{choice:['bonding','polymers'],trend:['kinetics'],check:['acidity'],offset:['redox','corrosion']}
  }
};
// Compare how each discipline handles the same question with its own example.
const paths={
  check:[['一个读数足够作判断吗？','What can a single reading tell us?'],'approx','reach','quality','acidity'],
  offset:[['实际结果为什么偏离预期？','Why might the result differ from the target?'],'error','scatter','sequence','corrosion'],
  trend:[['怎样从一组数据看出变化？','How can we track changes in a set of readings?'],'fit','motion','wear','kinetics'],
  choice:[['哪些条件会限制设计选择？','What limits a design choice?'],'limits','types','fixture','polymers']
};
const questions={
  approx:['目标距离要保留几位小数？','How many digits do we need for the reach?'],
  reach:['能到这个点，工具方向也对吗？','Can we reach the point with the right tool angle?'],
  quality:['平均值能代表每一段直径吗？','Can an average stand for every diameter?'],
  acidity:['只看 pH 能判断腐蚀速率吗？','Does pH alone tell us the corrosion rate?'],
  error:['肘角误差会放大成多大偏移？','How far does an elbow error shift the tip?'],
  scatter:['落点很集中，为什么仍偏离目标？','Why can a tight group miss the target?'],
  sequence:['两根轴线错开时，哪一侧余量减少？','Which side loses stock if the axes shift apart?'],
  corrosion:['局部划痕怎样破坏防护？','How does a scratch break the barrier?'],
  fit:['怎样用直线表示读数的趋势？','How can a line show a trend?'],
  motion:['相同进度对应相同时间吗？','Does equal progress mean equal time?'],
  wear:['单件回落会改变整体趋势吗？','Does one smaller part reverse the trend?'],
  kinetics:['怎样比较相同时间内的产物量？','How much product forms in the same time?'],
  limits:['最轻的轴能通过两项检查吗？','Does the lightest shaft pass both checks?'],
  types:['安装空间怎样影响构型选择？','How does space affect robot choice?'],
  fixture:['怎样夹住细杆又不过度压弯它？','How can we hold a slender rod without bending it too far?'],
  polymers:['密封材料接触液体后还能回弹吗？','Will a seal spring back after exposure to liquid?']
};
function practiceFor(k,id,site,t){
  const url=site.courseUrl(courses[k]);
  return k==='numerical'||k==='robotics'?[url+'&amp;arm=practice',t('机械臂练习','Arm practice')]:
    [url+'&amp;rod=practice',t('活塞杆练习','Rod practice')];
}
export const {accepts,mount}=linkedStudio({
  courses,courseInfo,lessons,paths,questions,cases,diagrams,overview,snapshots,practiceFor
});
