import {courseIds as ids,driveCourses,productionCourses,signalCourses,handlingCourses,drawingCourses,cellCourses} from './courses.js?v=9';

// A setting belongs to its source diagram. Do not share physical values
// between examples, even where their topic IDs happen to match.
const step=(key,unit,frame,value,title,prompt,hint,answer)=>({
  key,course:ids[key],unit,frame,value,title,prompt,hint,answer
});

export const series={
  position:{title:["从位置偏差到闭环调速","From position error to speed control"],steps:[
    step('cnc','feedback',100,48,["偏差","Error"],
      ["工作台指令是 50 mm，读数是 48 mm。跟随误差是多少？","The table target is 50 mm. The reading is 48 mm. What is the following error?"],
      ["比较同一时刻的指令和读数。","Compare the two values at the same instant."],
      ["指令减去读数，得到 +2 mm。按这个读数，工作台还没到目标位置。","I subtract the reading from the target. The error is +2 mm. The reading shows the table is short of the target."]),
    step('sensing','calibration',100,0,["校准","Bias"],
      ["读数也可能有偏差。换看这只带速传感器，它把 1.00 m/s 读成了多少？","A sensor can also have a bias. What does this belt sensor read at a reference speed of 1.00 m/s?"],
      ["沿参考值向上找到读数。","Follow the reference value up to the reading."],
      ["它显示 1.10 m/s，比参考值高 0.10 m/s。这种固定偏差会影响控制器算出的误差。","It reads 1.10 m/s. That is 0.10 m/s too high. This fixed bias changes the error the controller sees."]),
    step('micro','timer',100,0,["时序","Timing"],
      ["读数校准后还要核对时间。处理总是晚 1 ms 开始，间隔会变长吗？","We also need to check timing. If every start is 1 ms late, do the intervals get longer?"],
      ["比较 11、21 和 31 ms。","Compare 11, 21 and 31 ms."],
      ["不会。每次都晚相同的时间，间隔仍是 10 ms。延迟大小变化才会使这些间隔波动。","No. Each start shifts by the same amount. The interval stays at 10 ms. A changing delay would make the intervals vary."]),
    step('control','loops',100,1,["反馈","Feedback"],
      ["带速目标为 1.00 m/s。负载变化后，闭环消除了全部稳态误差吗？","The speed target is 1.00 m/s. After the load changes, does feedback remove all steady error?"],
      ["比较两条曲线最后稳定的数值。","Compare the final levels of the two curves."],
      ["没有。开环稳定在 0.75 m/s，闭环稳定在 0.95 m/s。反馈把误差从 0.25 降到 0.05 m/s。","No. The open loop settles at 0.75 m/s and the closed loop at 0.95 m/s. Feedback cuts the error from 0.25 to 0.05 m/s."])
  ]},
  gear:{title:["从齿轮啮合到轴的弯扭","From gear mesh to shaft loading"],steps:[
    step('mechanisms','gear-mesh',65,0,["啮合","Mesh"],
      ["14 齿轮以 960 转/分逆时针转动。28 齿从动轮怎样转？","A 14-tooth gear turns anticlockwise at 960 rpm. How does its 28-tooth mate turn?"],
      ["看齿数比和接触位置。","Check the tooth ratio and the point of contact."],
      ["这对外啮合齿轮转向相反。从动轮齿数是两倍，所以顺时针转，转速为 480 转/分。","The external gears turn in opposite directions. The driven gear has twice as many teeth. It turns clockwise at 480 rpm."]),
    step('mechanics','moment-arm',100,0,["力矩","Moment"],
      ["传递转矩要看力臂。图中 100 N 的力垂直作用在 20 cm 处，力矩多大？","Torque depends on the lever arm. What moment does this perpendicular 100 N force produce at 20 cm?"],
      ["将厘米换成米。","Convert centimetres to metres."],
      ["力臂为 0.20 m。用力乘以垂直距离，力矩大小为 20 N·m。","The lever arm is 0.20 m. I multiply the force by the perpendicular distance. The moment is 20 N·m."]),
    step('design','bearing-loads',100,0,["支承","Support"],
      ["轴还要靠轴承支承。这张图中 1 000 N 的力沿轴向还是径向？","Bearings support the shaft. Is the 1,000 N force in this diagram axial or radial?"],
      ["看力与轴线的夹角。","Check the angle to the shaft axis."],
      ["它垂直于轴线，径向分量是 1 000 N，轴向分量为零。","It acts at right angles to the shaft axis. The radial component is 1,000 N. The axial component is zero."]),
    step('materials','combined',100,0,["弯扭","Loading"],
      ["换看悬臂轴。它承受图中的力和转矩，只检查扭转够吗？","Now look at the cantilever shaft. With this force and torque, is a torsion check enough?"],
      ["分别看横向箭头和弯箭头。","Look at the straight and curved arrows."],
      ["不够。500 N 横向力使轴弯曲，100 N·m 转矩使轴扭转。要在同一点考虑弯曲正应力和扭转剪应力。","No. The 500 N force bends the shaft. The 100 N·m torque twists it. I check bending stress and torsional shear at the same point."])
  ]},
  sleeve:{title:["从轴套图纸判断孔轴配合","From a sleeve drawing to the fit"],steps:[
    step('views','views',100,2,["端视","End view"],
      ["从右侧看轴套，内圆告诉我们什么？","What does the inner circle tell us in the right view of the sleeve?"],
      ["沿孔的轴线观察。","Look along the bore axis."],
      ["内圆表示孔口，直径为 20 mm。只看这个方向还不能确定孔是否贯通。","It shows the opening of a 20 mm bore. This view alone does not tell me if the hole goes all the way through."]),
    step('drawing','sections',0,0,["剖视","Section"],
      ["换成沿轴线的剖视图，怎样确认这是通孔？","How does the section along the axis show a through hole?"],
      ["跟踪两段剖面线之间的空白。","Follow the space between the hatched walls."],
      ["剖面线表示切到的材料。中间空白从一端通到另一端，所以这是通孔。","Hatching shows cut material. The open space runs from one end to the other. It is a through hole."]),
    step('manufacturing','holes',100,1,["镗孔","Boring"],
      ["如果预孔偏心，为什么镗孔前要检查两侧的余量？","If the pilot hole is off centre, why check the stock on both sides before boring?"],
      ["比较蓝色目标轴线和橙色预孔轴线。","Compare the blue target axis and the orange pilot axis."],
      ["镗孔按目标轴线加工。偏心会使一侧余量减少。如果那里缺料，就无法加工出完整孔壁。","We bore along the target axis. An offset leaves less stock on one side. Without enough stock, the tool cannot cut the full bore surface."]),
    step('inspection','fit',40,1,["配合","Fit"],
      ["如果孔径减轴径的范围是 −20 到 +20 μm，每次装配都有间隙吗？","The bore minus shaft size ranges from −20 to +20 μm. Will every pair have clearance?"],
      ["比较差值的正负。","Check both signs."],
      ["不会。正值表示间隙，负值表示过盈。这是过渡配合，实际结果取决于这一对零件的尺寸。","No. A positive difference means clearance. A negative one means interference. This is a transition fit. The result depends on the actual pair."])
  ]},
  rod:{title:["从粗车到活塞杆防护","A piston rod from turning to service"],steps:[
    step('manufacturing','route',100,1,["粗车","Turning"],
      ["目标直径 30.00 mm，粗车到 30.60 mm。同心时单边留了多少？","The target is 30.00 mm. Turning leaves a 30.60 mm diameter. With the same axis, how much stock is on each side?"],
      ["先求直径差。","Find the diameter difference first."],
      ["直径相差 0.60 mm，单边余量是它的一半，即 0.30 mm。","The diameters differ by 0.60 mm. Each side has half of that, or 0.30 mm."]),
    step('forming','heat',100,2,["硬化","Hardening"],
      ["接下来对合适的钢做表面淬火。为什么只快速加热表层再冷却？","For a suitable steel, why heat just the surface quickly and then quench it?"],
      ["看表层和心部经历的温度。","Compare the surface and core temperatures."],
      ["表层加热到合适温度后快速冷却，可以形成硬的马氏体。心部没有经历同样的加热，能保留原有组织。","Rapid cooling after suitable heating can form hard martensite at the surface. The core stays cooler and keeps its original structure."]),
    step('machining','sequence',100,1,["找正","Alignment"],
      ["磨削前重新装夹，目标轴线右移 0.25 mm。最薄处还有多少余量？","After remounting, the target axis is 0.25 mm to the right. How much stock remains on the thin side?"],
      ["从原来的单边余量扣除偏心距。","Subtract the offset from the original radial stock."],
      ["右侧只剩 0.30 减 0.25，即 0.05 mm。磨削前要检查这一侧的余量是否足够。","On the right, 0.30 minus 0.25 leaves only 0.05 mm. I check that side before grinding."]),
    step('chemistry','corrosion',100,2,["防护","Protection"],
      ["尺寸合格后，钢杆表面的屏障涂层被划破。为什么仍要检查划痕？","The rod is within size limits. Why inspect a scratch through its barrier coating?"],
      ["找水能接触钢的位置。","Find where water can reach the steel."],
      ["划痕暴露了钢面。在含氧水膜下，局部铁可能失去电子并溶出。尺寸合格不能保证防腐层完好。","The scratch exposes steel. Under a film of water with oxygen, iron can lose electrons and dissolve. A size check cannot confirm that the coating is intact."])
  ]},
  pick:{title:["机械臂定位与工件检测","Arm positioning and part detection"],steps:[
    step('numerical','approx',100,0,["距离","Distance"],
      ["工件在基座右侧 120 mm、上方 80 mm。末端需要伸多远？","A part is 120 mm to the right and 80 mm up. How far must the tip reach?"],
      ["两段位移互相垂直。","The two moves are at right angles."],
      ["把 120 和 80 分别平方后相加，再开平方。基座到工件的直线距离约为 144.22 mm。","I square 120 and 80, add the results and take the square root. The straight distance is about 144.22 mm."]),
    step('robotics','inverse',100,0,["姿态","Pose"],
      ["要让工具向上，图里的两根杆怎样摆才能到这个点？","How can these links reach that point with the tool pointing up?"],
      ["工具顺着前臂。","The tool follows the forearm."],
      ["上臂水平向右，前臂竖直向上。肩角是 0°，相对肘角是 90°。另一种姿态也能到达，但工具方向不同。","The upper arm points right and the forearm points up. The shoulder is at 0° and the elbow at 90°. The other pose reaches the point with a different tool angle."]),
    step('integration','devices',100,2,["检测","Detection"],
      ["光束被工件挡住，控制器就能知道关节转了 90° 吗？","The part blocks the beam. Does that tell the controller that a joint has turned 90°?"],
      ["看两种传感器各自输出什么。","What does each sensor report?"],
      ["不能。光电开关只报告光束是否被遮挡。这里用编码器测量关节角度。","No. The switch only tells us if the beam is blocked. An encoder measures the joint angle here."]),
    step('micro','sampling',100,2,["计数","Counting"],
      ["一个工件产生一个脉冲。每 2 ms 采样一次，读到两次高电平，要算几件？","One part gives one pulse. We sample every 2 ms and get two high readings. How many parts do we count?"],
      ["看信号从低变高几次。","Count changes from low to high."],
      ["一件。两次读数来自同一个脉冲。可以在信号从低变高时计数一次。","One part. Both readings come from the same pulse. We can count once when the signal goes from low to high."])
  ]},
  heat:{title:["从电机转速到温升监测","From motor speed to temperature monitoring"],steps:[
    step('electrical','motor',100,1,["转差","Slip"],
      ["六极异步电机接 50 Hz 电源，磁场每分钟转 1 000 圈。转子为什么只有 960 转/分？","At 50 Hz the field of this six-pole motor turns at 1,000 rpm. Why does the rotor run at 960 rpm?"],
      ["看转子与磁场的相对运动。","Compare the rotor with the field."],
      ["电动运行时，转子落后于磁场，才能感应出电流并产生转矩。转速差为 40 转/分，转差率为 4%。","The rotor lags behind the field. This allows current to be induced and torque to develop. The difference is 40 rpm, or 4% slip."]),
    step('hydraulic','frequency',100,2,["极数","Poles"],
      ["换成四极电机，频率仍为 50 Hz。转差率也为 4% 时，转速相同吗？","Now use a four-pole motor at 50 Hz. With the same 4% slip, is the speed the same?"],
      ["先比较磁场转速。","Compare the field speeds first."],
      ["不同。极数减少，磁场转速升到 1 500 转/分。转子转速为它的 96%，即 1 440 转/分。","No. With fewer poles the field turns at 1,500 rpm. The rotor runs at 96% of that speed, or 1,440 rpm."]),
    step('thermal','transfer',100,2,["散热","Cooling"],
      ["电机有能量损耗，机壳比周围空气热。风扇怎样帮助散热？","Motor losses heat the housing above the air temperature. How does a fan help?"],
      ["看热表面附近的气流。","Look at the air near the hot surface."],
      ["风扇让空气流过机壳，带走热量。空气流动通常能增强这种对流换热。","The fan moves air over the housing. The air carries heat away. Faster flow usually improves this heat transfer by convection."]),
    step('sensing','monitoring',100,2,["监测","Monitoring"],
      ["监测图显示连续五次越限。能据此判断电机温度过高吗？","The monitor shows five readings above a limit. Does that prove the motor is too hot?"],
      ["先辨认阈值对应哪条曲线。","Which curve uses that limit?"],
      ["不能。连续越限的是振动指标。温度读数是 41 °C，还要与适用的温度限值比较。","No. Five vibration readings in a row were over the limit. The temperature is 41 °C. We need the correct temperature limit to judge it."])
  ]},
  cutting:{title:["从编程刀路到成品检验","From toolpath to inspection"],steps:[
    step('cad','toolpath',50,1,["留量","Stock"],
      ["轴套外圆粗车到 33 mm，目标直径 32 mm。精车时径向要去掉多少？","The sleeve is 33 mm across after rough turning. The target is 32 mm. What radial cut remains?"],
      ["比较半径。","Compare the radii."],
      ["直径还要减小 1 mm，所以径向要切去 0.5 mm。","The diameter must fall by 1 mm. The radial cut is 0.5 mm."]),
    step('cnc','path',100,0,["插补","Path"],
      ["控制器怎样沿直线走刀？看这个独立的平面例子，X 增大时 Y 怎么变？","How does the controller follow a line? In this separate plane example, what happens to Y if X increases?"],
      ["看 X 和 Y 的和。","Check the sum of X and Y."],
      ["这条线上 X 与 Y 之和为 30 mm。X 每增加 1 mm，Y 就减少 1 mm。控制器按这条线计算中间位置。","On this line X plus Y is 30 mm. If X rises by 1 mm, Y falls by 1 mm. The controller calculates points along the line."]),
    step('manufacturing','turning',100,0,["进给","Feed"],
      ["再看车削算例。主轴每分钟转 300 圈，每转进给 0.15 mm。刀具每分钟走多远？","Now consider turning at 300 rpm with a feed of 0.15 mm per turn. How far does the tool feed in one minute?"],
      ["每转进给量乘以转数。","Multiply feed per turn by the number of turns."],
      ["每分钟走 45 mm。这个量描述刀具沿进给方向移动的速度。","It moves 45 mm in one minute. This is the speed along the feed direction."]),
    step('machining','quality',100,1,["检验","Check"],
      ["最后看一根磨好的杆。C 处读数 30.010 mm，恰好等于上限。这一处合格吗？","On a ground rod, C measures 30.010 mm, exactly the upper limit. Does this section pass?"],
      ["本例忽略测量不确定度。","Ignore measurement uncertainty here."],
      ["这一处合格，因为上限包含在允许范围内。其他测点仍要分别检查。","Yes. The upper limit is included in the allowed range. We still need to check each of the other sections."])
  ]}
};

export function forCourse(id){
  return Object.entries(series).filter(([,group])=>group.steps.some(row=>row.course===id));
}

// Only import the figure family in view. The same preset is used for
// both the still illustration and its link to the interactive model.
const families=[
  [driveCourses,()=>import('./connected-figures.js')],
  [productionCourses,()=>import('./production-figures.js?v=2')],
  [signalCourses,()=>import('./signal-figures.js')],
  [handlingCourses,()=>import('./handling-figures.js')],
  [drawingCourses,()=>import('./drawing-figures.js')],
  [cellCourses,()=>import('./cell-figures.js')]
];
export async function illustration({key,unit,frame,value},t){
  if(key==='cnc')return (await import('./figures.js')).buildFigures(t)[unit].draw(frame/100,1,value);
  if(key==='materials')return (await import('./material-figures.js')).draw(unit,frame,value,t);
  const [,load]=families.find(([courses])=>Object.hasOwn(courses,key));
  const {diagrams}=await load();
  return diagrams(key).draw(unit,frame,value,t);
}
