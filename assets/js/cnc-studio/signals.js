import {pathUrl} from '../conveyor-route.js';
import {linkedStudio} from './linked-studio.js?v=19';
import {signalCourses as courses} from './courses.js?v=9';
import * as lessons from './signal-lessons.js';
import {cases,snapshots} from './signal-case.js';
import {diagrams} from './signal-figures.js';
import {overview} from './signal-map.js';

const courseInfo={
  electrical:{
    headline:['从电源到滚筒，电能怎样变成运动？','How does electrical power turn a conveyor roller?'],
    caseTitle:['电机怎样带动滚筒？','Driving the roller'],
    paths:{load:['circuit','ohm','branches','kirchhoff'],pulse:['relay'],power:['energy','transformer'],
      drive:['motor','phases'],time:['ac'],voltage:['storage','induction']}
  },
  sensing:{
    headline:['滚筒在转，怎样知道输送带实际走了多快？','How fast is the belt really moving?'],
    caseTitle:['滚筒测速能代表带速吗？','From roller speed to belt speed'],
    paths:{load:['sensitivity'],pulse:['detection'],power:['monitoring'],drive:['principles'],time:['sampling'],voltage:['calibration']}
  },
  micro:{
    headline:['传感器发出了脉冲，控制器为什么会漏读？','Why might the controller miss a sensor pulse?'],
    caseTitle:['捕捉工件经过的瞬间','Catching a passing part'],
    paths:{load:['signal'],pulse:['io'],power:['chip'],drive:['pwm'],time:['timer','sampling']}
  }
};
// Each row follows the same device from the electrical circuit to a physical
// measurement and a controller operation. Both courses have a "sampling" unit.
const paths={
  load:[['传感器的电压变化，控制器能分辨吗？','Can the controller resolve a change in sensor voltage?'],'ohm','sensitivity','signal'],
  pulse:[['检测到工件后，开关信号怎样传递？','How does a switching signal indicate a passing part?'],'relay','detection','io'],
  power:[['负载变化时，应该检查哪些信号？','What should we check when the load changes?'],'energy','monitoring','chip'],
  drive:[['电机指令改变后，怎样验证实际带速？','How can we check belt speed after changing a motor command?'],'motor','principles','pwm'],
  time:[['采样时刻怎样影响看到的波形？','How does sample timing affect the waveform we see?'],'ac','sampling','timer'],
  voltage:[['怎样把变化的电压变成可信的读数？','How can a varying voltage give a reliable reading?'],'induction','calibration','signal']
};
const questions={
  ohm:['电流通过已知电阻时产生多大压降？','What voltage drop does a current produce across a resistor?'],
  relay:['控制回路怎样切换负载？','How does the control circuit switch a load?'],
  energy:['输入功率都用来做功了吗？','Does all input power become useful work?'],
  motor:['转子为什么落后于旋转磁场？','Why does the rotor trail the magnetic field?'],
  ac:['如何从波形判断周期？','How can we read the period from a waveform?'],
  induction:['线圈两端的电压为什么会变？','Why does the coil voltage change?'],
  sensitivity:['位移增加 1 mm，输出变化多少？','How much does the output change per millimetre?'],
  detection:['两个工件会产生几个脉冲？','How many pulses do two parts produce?'],
  monitoring:['振动越过阈值意味着什么？','What does a high vibration reading tell us?'],
  principles:['滚筒编码器能发现皮带打滑吗？','Can a roller encoder alone detect belt slip?'],
  sampling:['两次读取之间会漏掉什么？','What can we miss between samples?'],
  calibration:['怎样发现并修正固定偏差？','How can we find and correct a fixed bias?'],
  signal:['两个输入电压为什么可能同码？','Why can two voltages give the same code?'],
  io:['读取时刻会错过脉冲吗？','Can the controller miss a pulse?'],
  chip:['哪一部分负责判断，哪一部分提供功率？','Which part makes decisions and which supplies power?'],
  pwm:['占空比能直接决定转速吗？','Does duty cycle alone determine speed?'],
  timer:['定时请求与实际采样有何差别？','How does a timer request differ from actual sampling?']
};
function practiceFor(k,id,site,t){
  if(k==='micro')return [site.courseUrl(courses[k])+'&amp;drive=practice',t('驱动练习','Drive practice')];
  const motor=k==='electrical';
  return [site.esc(pathUrl(site,motor?'motor':'sensor')),motor?t('输送机 · 电机','Conveyor · Motor'):t('输送机 · 测速','Conveyor · Encoder')];
}
export const {accepts,mount}=linkedStudio({
  courses,courseInfo,lessons,paths,questions,cases,diagrams,overview,snapshots,practiceFor
});
