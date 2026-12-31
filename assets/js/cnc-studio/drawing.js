import {linkedStudio} from './linked-studio.js?v=19';
import {drawingCourses as courses} from './courses.js?v=9';
import * as lessons from './drawing-lessons.js';
import {cases,snapshots} from './drawing-case.js';
import {diagrams} from './drawing-figures.js';
import {overview} from './drawing-map.js';

const courseInfo={
  views:{
    headline:['从哪个方向，能看清轴套里的孔？','Which view shows the bore of the sleeve?'],
    caseTitle:['从实物到三视图','From part to views'],
    paths:{shape:['projection','views','angles'],model:['solids','axon'],bore:['lines'],size:['dimensions'],revision:['sheet']}
  },
  drawing:{
    headline:['怎样让车间看清孔、台阶和配合面？','How can a drawing show the bore, shoulder and mating surfaces?'],
    caseTitle:['读懂轴套图纸','Reading the sleeve drawing'],
    paths:{shape:['cut'],model:['sections'],bore:['assembly'],size:['part','detail'],revision:['release'],finish:['requirements','thread']}
  },
  inspection:{
    headline:['孔和轴各有尺寸范围，装在一起会怎样？','How do the size limits of the bore and shaft affect the fit?'],
    caseTitle:['从读数到配合','From reading to fit'],
    paths:{shape:['geometry'],bore:['fit'],size:['limits'],revision:['gauge']}
  },
  cad:{
    headline:['从一条轮廓到一件轴套，哪些尺寸要反复核对？','Which sizes need checking from sketch to finished sleeve?'],
    caseTitle:['从模型到实测','From model to inspection'],
    paths:{shape:['surface'],model:['features'],bore:['parameters'],size:['integration'],revision:['digital'],finish:['toolpath']}
  }
};
// Each route has one destination per course, in drawingCourses order.
const paths={
  shape:[['圆孔在不同视图里怎样表示，怎样检验？','How do we show and check a round bore?'],'views','cut','geometry','surface'],
  model:[['怎样从轮廓恢复轴套的形状？','How does a profile define the sleeve?'],'solids','sections','geometry','features'],
  bore:[['孔径变化会影响哪些配合面和尺寸？','What changes when the bore diameter changes?'],'lines','assembly','fit','parameters'],
  size:[['从标注到成品，怎样核对直径？','How do we check diameter from drawing to part?'],'dimensions','part','limits','integration'],
  revision:[['改版后，怎样保证车间和检验使用同一份要求？','How do machining and inspection stay in step after a revision?'],'sheet','release','gauge','digital'],
  finish:[['加工前怎样读清局部要求？','Which details must be clear before machining?'],'dimensions','requirements','geometry','toolpath']
};
const questions={
  views:['哪个视图直接显示圆孔？','Which view shows the bore as a circle?'],
  solids:['法兰和筒身怎样组合？','How do the flange and body join?'],
  lines:['怎样在外形图上认出内孔？','Which lines represent the hidden bore?'],
  dimensions:['直径和长度分别标在哪里？','Where do we show diameter and length?'],
  sheet:['缩放视图后，标注会改变吗？','Does scaling a view change its stated sizes?'],
  cut:['从两个位置横切，圆环有何区别？','How do the two cross sections differ?'],
  sections:['剖视图中哪里有材料？','Where is the material in a section view?'],
  assembly:['轴的外圆和哪个面配合？','Which surface mates with the shaft?'],
  part:['哪些尺寸决定筒身壁厚？','Which sizes set the wall thickness?'],
  release:['哪些图纸和文件需要重新核对？','Which drawings and files need review?'],
  requirements:['尺寸合格，为什么仍可能卡住？','Why can parts within size limits still bind?'],
  geometry:['两点直径能说明圆度吗？','Does a two-point size tell us roundness?'],
  fit:['怎样判断最紧和最松的配合？','What are the tightest and loosest fits?'],
  limits:['给定尺寸是否在极限内？','Is the size within limits?'],
  gauge:['怎样把量表读数换算为孔径？','How does the gauge reading give bore size?'],
  surface:['贯通的孔怎样形成封闭的实体边界？','How can a solid with a through hole have a closed boundary?'],
  features:['半侧轮廓怎样形成通孔？','How does a revolved profile leave a bore?'],
  parameters:['孔径增大时，壁厚怎样变？','How does a larger bore affect wall thickness?'],
  integration:['精车切深怎样影响外径？','How does cut depth affect outside diameter?'],
  digital:['新版模型如何传到制造环节？','How does a revised model reach production?'],
  toolpath:['粗车之后还要留多少余量？','How much stock remains after roughing?']
};
const practiceFor=(k,id,site,t)=>[site.courseUrl(courses[k])+'&amp;sleeve=practice',t('轴套练习','Sleeve practice')];
export const {accepts,mount}=linkedStudio({
  courses,courseInfo,lessons,paths,questions,cases,diagrams,overview,snapshots,practiceFor
});
