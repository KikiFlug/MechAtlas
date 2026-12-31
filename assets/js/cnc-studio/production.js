import {linkedStudio} from './linked-studio.js?v=19';
import {productionCourses as courses} from './courses.js?v=9';
import * as lessons from './production-lessons.js';
import {cases,snapshots} from './production-case.js';
import {diagrams} from './production-figures.js?v=2';
import {overview} from './production-map.js';

const courseInfo={
  mechanics:{
    headline:['怎样从一张受力图，判断零件会不会动？','How can a force diagram help predict motion?'],
    caseTitle:['活塞杆拉动滑台','A piston rod pulls a slide'],
    paths:{load:['branches','models','free-body','newton'],hold:['moment-arm','couples','supports','balance'],
      surface:['friction'],motion:['rotation','kinematics','work-power']}
  },
  forming:{
    headline:['活塞杆既要承受拉力，又要耐磨，怎样选材？','How can a piston rod carry tension and resist wear?'],
    caseTitle:['从拉伸变形到表面硬化','From extension to surface hardening'],
    paths:{load:['families','selection','ferrous'],surface:['heat'],blank:['casting','rolling','powder'],hold:['welding']}
  },
  manufacturing:{
    headline:['从一根圆棒到精密活塞杆，尺寸怎样一步步接近目标？','How does a round bar become a precision piston rod?'],
    caseTitle:['从圆棒毛坯到磨削检验','From round stock to final inspection'],
    paths:{blank:['route'],motion:['chip','turning','motions'],hold:['holes','planning'],surface:['grinding','finish']}
  }
};
const paths={
  load:[['同样的拉力下，怎样控制杆的伸长？','How can we limit extension under the same pull?'],'free-body','selection','route'],
  hold:[['零件怎样支承、连接和定位？','How is a part supported, joined and located?'],'supports','welding','planning'],
  surface:[['杆与密封件滑动时，表面要满足什么要求？','What does the sliding seal need from the rod surface?'],'friction','heat','finish'],
  motion:[['工具和材料怎样相对运动，才能改变形状？','How does relative motion help shape a part?'],'rotation','rolling','motions'],
  blank:[['从成形到切削，毛坯受到哪些外力？','What external forces act on the blank during forming and cutting?'],'free-body','casting','chip']
};
const questions={
  'free-body':['隔离一个零件后，要画哪些力？','Which forces act on the isolated part?'],
  supports:['支座限制了哪些运动？','Which motions does a support prevent?'],
  friction:['接触面怎样阻碍相对滑动？','How does contact resist sliding?'],
  rotation:['转动时各点的速度有什么不同？','How does speed vary across a rotating part?'],
  selection:['钢杆和铝杆，哪根变形更小？','Which stretches less, steel or aluminium?'],
  welding:['连接处受热后为什么会变形？','Why can a welded joint distort?'],
  heat:['怎样让表层变硬而保留心部组织？','How can we harden just the surface?'],
  rolling:['旋转的轧辊怎样压薄金属？','How do turning rolls thin metal?'],
  casting:['铸造与锻造如何改变毛坯形状？','How do casting and forging shape the blank?'],
  route:['哪些工序改变了杆的截面？','Which operations change the rod section?'],
  planning:['定位基准怎样影响加工尺寸？','How does the datum affect a dimension?'],
  finish:['外径相同，表面就一样吗？','Can equal diameters have different finishes?'],
  motions:['车削和铣削分别由谁旋转？','What rotates in turning and in milling?'],
  chip:['刀具怎样使金属变成切屑？','How does a tool form a chip?']
};
function practiceFor(key,id,site,t){
  const url=site.courseUrl(courses[key]);
  if(key==='mechanics')return [url+'&amp;view=bubbles&amp;shaft='+(id==='work-power'?'speak':'force'),t('传动轴练习','Shaft practice')];
  return [url+'&amp;rod=practice',t('活塞杆练习','Rod practice')];
}
export const {accepts,mount}=linkedStudio({
  courses,courseInfo,lessons,paths,questions,cases,diagrams,overview,snapshots,practiceFor
});
