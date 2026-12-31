// Key each self-contained oral prompt by its P6 series and source diagram.
// Keep the givens even on a single-question retry. Figures appear on review.
const ask=(en,zh,answerEn,answerZh)=>({q:{en,zh},a:{en:answerEn,zh:answerZh}});
export const scenarios={
  position:{
    feedback:ask(
      'A table should be at 50 mm. Its sensor reads 48 mm. Can we be sure the table is 2 mm short?',
      '工作台的指令位置是 50 mm，传感器读数是 48 mm。能断定工作台实际少走了 2 mm 吗？',
      'The controller sees a following error of +2 mm. That is the target minus the reading. I need to check the sensor before I can be sure of the actual position.',
      '控制器看到的跟随误差是 +2 mm，即指令位置减去读数。要确认实际位置，还得核对传感器。'),
    calibration:ask(
      'On a belt, a sensor reads 1.10 m/s at a known speed of 1.00 m/s. What would a controller with a 1.00 m/s target see?',
      '换看输送带。已知实际带速为 1.00 m/s，传感器显示 1.10 m/s。目标也是 1.00 m/s，控制器会看到什么？',
      'It sees an error of −0.10 m/s and thinks the belt is too fast. The actual speed is on target. The reading is too high.',
      '控制器算出 −0.10 m/s 的误差，认为带速过快。实际带速正好达到目标，是读数偏高了。'),
    timer:ask(
      'After calibration, we check timing. The controller starts at 11, 21 and 31 ms instead of 10, 20 and 30 ms. What changed?',
      '校准后检查定时。控制器原定在 10、20、30 ms 开始处理，实际在 11、21、31 ms 开始。什么变了？',
      'Each start is 1 ms late. The gap between starts is still 10 ms. A fixed delay shifts all three starts by the same amount.',
      '每次开始都晚了 1 ms，间隔仍为 10 ms。固定延迟让三次开始时刻整体后移了相同的时间。'),
    loops:ask(
      'After a load change, belt speed settles at 0.75 m/s without feedback and 0.95 m/s with it. The target is 1.00 m/s. What did feedback achieve?',
      '负载变化后，无反馈时带速稳定在 0.75 m/s，有反馈时为 0.95 m/s。目标为 1.00 m/s，反馈起了什么作用？',
      'Feedback uses the measured speed to adjust the drive. Here it cuts the steady error from 0.25 to 0.05 m/s. Some error remains.',
      '反馈利用测得的带速调节驱动。本例中稳态误差从 0.25 降至 0.05 m/s，仍有偏差。')
  },
  gear:{
    'gear-mesh':ask(
      'A 14-tooth gear drives a 28-tooth gear through external contact. Why does the second gear turn more slowly and in the opposite direction?',
      '一对外啮合齿轮，主动轮 14 齿，从动轮 28 齿。为什么从动轮反向转动，转速也更低？',
      'The teeth push each other at the contact point. The gears turn in opposite directions. When 14 teeth pass, the first gear makes one turn and the second makes half a turn.',
      '两轮的齿在接触处相互推压，外啮合使两轮反向转动。通过 14 个齿时，主动轮转一圈，从动轮只转半圈。'),
    'moment-arm':ask(
      'Now consider torque. A 100 N force acts perpendicular to a 20 cm arm. What happens to the moment if the same force points along the arm?',
      '再看转矩。100 N 的力垂直作用在 20 cm 长的杆端。如果改为沿杆指向支点，力矩怎样变化？',
      'At first the moment is 20 N·m. Along the arm, the line of force passes through the pivot. The perpendicular distance is zero, so the moment is zero.',
      '起初力矩大小为 20 N·m。沿杆指向支点时，力的作用线通过支点，垂直距离为零，力矩也为零。'),
    'bearing-loads':ask(
      'A gear pushes sideways on a shaft. If the force is perpendicular to the shaft axis, what kind of load must the bearings carry?',
      '齿轮给轴施加侧向力。如果力垂直于轴线，轴承需要承受哪种载荷？',
      'The bearings carry a radial load. The force acts across the shaft. This force has no component along the shaft axis.',
      '轴承需要承受径向载荷。这个力横向作用在轴上，没有沿轴线的分量。'),
    combined:ask(
      'A shaft carries torque and a transverse force. Why could a check based only on torque miss a problem?',
      '轴同时承受转矩和横向力。只按转矩校核，可能漏掉什么问题？',
      'Torque twists the shaft and causes shear stress. The transverse force can also bend the shaft and cause normal stress. I check both stresses at the same point.',
      '转矩使轴扭转，产生剪应力。横向力还可能使轴弯曲，产生正应力。校核时要在同一点考虑两种应力。')
  },
  sleeve:{
    views:ask(
      'The end view of a sleeve shows two circles with the same centre. Does the inner circle prove that the bore goes all the way through?',
      '轴套端视图上有两个同心圆。内圆能证明孔是贯通的吗？',
      'No. It shows the opening. A blind hole stops inside the part, but its opening can look the same from this end.',
      '不能。它表示孔口。盲孔终止在零件内部，从这一端看，孔口可能完全相同。'),
    sections:ask(
      'Which section would you use to check the depth of the sleeve bore? What would you look for?',
      '要确认轴套孔的深度，你会选怎样的剖视图？看什么地方？',
      'I would cut through the axis in the drawing. The hatched areas show material. For a through hole, the empty space between the walls runs from end to end.',
      '我会在图上沿轴线剖开。剖面线表示被切到的材料。若是通孔，两侧孔壁之间的空白应从一端通到另一端。'),
    holes:ask(
      'The sleeve needs a through bore. The pilot hole is off centre. Why might boring along the correct axis still leave a defect?',
      '轴套要加工通孔，但预孔偏心。为什么沿正确轴线镗孔仍可能留下缺陷？',
      'One side may have too little material left to cut. If the pilot hole already extends outside the final bore, the tool cannot put that material back.',
      '一侧的加工余量可能不足。若预孔已超出成品孔的边界，刀具无法补回那里缺少的材料。'),
    fit:ask(
      'The bore size minus the shaft size can range from −20 to +20 μm. One pair fits with clearance. Can we expect clearance for every pair?',
      '孔径减轴径的范围是 −20 到 +20 μm。试装一对有间隙，能保证每对都有间隙吗？',
      'No. A positive difference gives clearance. A negative one gives interference. Both are possible in this transition fit.',
      '不能。差值为正时有间隙，为负时有过盈。这种过渡配合两种情况都可能出现。')
  },
  rod:{
    route:ask(
      'A piston rod is rough turned to 30.60 mm for a final diameter of 30.00 mm. Why is the stock on each side only 0.30 mm?',
      '活塞杆粗车直径为 30.60 mm，成品直径为 30.00 mm。为什么同心时单边余量只有 0.30 mm？',
      'The diameter includes both sides. With the same axis, the radial stock is half the diameter difference. Half of 0.60 mm is 0.30 mm.',
      '直径跨过两侧。同心时径向余量等于直径差的一半。0.60 mm 的一半是 0.30 mm。'),
    heat:ask(
      'The surface of a steel rod should resist wear. How can we harden the surface without hardening the whole core?',
      '钢杆表面需要耐磨。怎样硬化表层，同时让心部保留原有组织？',
      'For a suitable steel, we heat the surface quickly and then cool it rapidly. A hard structure called martensite can form there. The core stays cooler.',
      '对适合淬火的钢，快速加热表层至合适温度后迅速冷却。表层可形成硬的马氏体组织，心部温度较低，没有经历同样的变化。'),
    sequence:ask(
      'Before grinding, the rod has 0.30 mm of radial stock. The target axis shifts 0.25 mm to the right. Which side should we check first, and why?',
      '磨削前钢杆径向余量为 0.30 mm，目标轴线向右偏移 0.25 mm。应该先检查哪一侧？为什么？',
      'I check the right side. The shift leaves only 0.05 mm there. I need enough stock to finish the whole surface.',
      '先查右侧。偏移后那里只剩 0.05 mm，要确认这点余量足以加工出完整表面。'),
    corrosion:ask(
      'The finished steel rod is within size limits. Why does a scratch through its barrier coating still matter?',
      '钢杆成品尺寸合格，为什么仍要关注划穿屏障涂层的划痕？',
      'The scratch exposes steel to water and oxygen. Iron can lose electrons and dissolve at the exposed surface. A size check alone cannot show that the coating is intact.',
      '划痕使钢面接触水和氧气，铁可能在裸露表面失去电子并溶出。单靠尺寸检查无法确认涂层完好。')
  },
  pick:{
    approx:ask(
      'A part is 120 mm to the right and 80 mm above the robot base. Why is the straight distance less than 200 mm?',
      '工件在机械臂基座右侧 120 mm、上方 80 mm。为什么直线距离小于 200 mm？',
      'Adding the two lengths gives a path with a turn. The straight line is the long side of a right triangle. The square root of 120 squared plus 80 squared is about 144.22 mm.',
      '两段长度相加得到的是拐弯的路程。直线是直角三角形的斜边。把 120 和 80 的平方相加再开方，约为 144.22 mm。'),
    inverse:ask(
      'Two arm poses reach the same point. The tool follows the forearm and must point up. How would you choose a pose?',
      '机械臂有两种姿态都能到达同一点。工具沿前臂方向安装，且必须朝上。你会怎样选？',
      'I check the tool direction as well as the position. I choose the pose with the forearm pointing up. Reaching the point alone does not set the tool angle.',
      '除了位置，还要看工具方向。我会选前臂竖直朝上的姿态。仅仅到达目标点，不能确定工具角度。'),
    devices:ask(
      'A part breaks a light beam at the pick station. Can the controller use this signal to confirm the arm angle?',
      '抓取工位的工件挡住了光束。控制器能用这个信号确认机械臂的关节角度吗？',
      'No. The photoelectric switch reports whether the beam is blocked. A joint encoder measures rotation and gives the controller angle information.',
      '不能。光电开关报告光束是否被遮挡。关节编码器测量转动，为控制器提供角度信息。'),
    sampling:ask(
      'Each part gives one pulse. The controller reads low, high, high, low during one pulse. How can it avoid counting the same part twice?',
      '一个工件产生一个脉冲。控制器在一次脉冲前后依次读到低、高、高、低。怎样避免重复计数？',
      'I count a change from low to high. This change is called a rising edge. There is only one rising edge here, so I count one part.',
      '只在信号从低变高时计数，这个变化叫上升沿。这里上升沿只有一次，因此计一件。')
  },
  heat:{
    motor:ask(
      'The rotating field of an induction motor runs at 1,000 rpm. The rotor runs at 960 rpm. Why does it need this speed difference when driving a load?',
      '异步电机的旋转磁场转速为 1 000 转/分，转子为 960 转/分。带负载运行时为什么需要这个转速差？',
      'The field moves relative to the rotor. This induces current in the rotor and allows it to produce torque. The difference is 40 rpm, or 4% of the field speed.',
      '磁场相对转子运动，转子中才能感应出电流并产生转矩。两者相差 40 转/分，占磁场转速的 4%。'),
    frequency:ask(
      'At 50 Hz we change from six poles to four. If slip stays at 4%, will the rotor still run at 960 rpm?',
      '频率保持 50 Hz，电机由六极换为四极。若转差率仍为 4%，转子还会以 960 转/分运行吗？',
      'No. With fewer poles, the field turns faster. Its speed rises from 1,000 to 1,500 rpm. The rotor runs at 96% of that speed, or 1,440 rpm.',
      '不会。极数减少，磁场转速从 1 000 升到 1 500 转/分。转子转速是磁场转速的 96%，即 1 440 转/分。'),
    transfer:ask(
      'Motor losses heat the housing above room temperature. How can a fan cool the housing if it only blows room air?',
      '电机损耗使机壳温度高于室温。风扇吹来的仍是室温空气，为什么能帮助散热？',
      'Air takes heat from the hotter surface. The fan moves warm air away and brings cooler air to the surface. This improves heat transfer by convection.',
      '空气从较热的表面吸热。风扇带走已升温的空气，让温度较低的空气接触机壳，从而增强对流换热。'),
    monitoring:ask(
      'The vibration signal crosses its limit five times. The temperature is 41 °C. Can we conclude that the motor is too hot?',
      '振动指标连续五次超过限值，温度读数为 41 °C。能据此断定电机过热吗？',
      'No. The limit belongs to the vibration signal. I need the temperature limit for this measurement point before I can judge the temperature.',
      '不能。超限的是振动指标。要判断温度是否过高，还需知道这个测点适用的温度限值。')
  },
  cutting:{
    toolpath:ask(
      'A sleeve should finish at 32 mm in diameter. Why would a programmer leave the outside diameter at 33 mm after rough turning?',
      '轴套成品外径是 32 mm。编程时，为什么粗车后还要让外径保留在 33 mm？',
      'The extra material is for the finishing cut. With the same axis, the 1 mm difference in diameter leaves 0.5 mm on each side.',
      '多留的材料用于精车。同心时，直径相差 1 mm，单边就有 0.5 mm 的精车余量。'),
    path:ask(
      'In a separate toolpath example, the line follows X + Y = 30 mm. As X increases by 1 mm, what must the controller do with Y?',
      '另看一个平面刀路例子，直线满足 X + Y = 30 mm。X 每增加 1 mm，控制器要怎样协调 Y？',
      'Y must decrease by 1 mm. The controller calculates intermediate positions for both axes so their sum stays at 30 mm. This is linear interpolation.',
      'Y 要减少 1 mm。控制器为两轴计算中间位置，使坐标之和保持 30 mm，这就是直线插补。'),
    turning:ask(
      'In turning, the feed is 0.15 mm per turn at 300 rpm. If the spindle speed doubles and the feed per turn stays the same, what happens to feed per minute?',
      '车削时主轴转速为 300 转/分，每转进给 0.15 mm。若转速加倍、每转进给量不变，每分钟进给量怎样变化？',
      'At first the tool feeds 45 mm per minute. Twice as many turns give twice the travel in one minute. The new feed rate is 90 mm per minute.',
      '起初刀具每分钟进给 45 mm。每分钟转数加倍，进给距离也加倍，因此新进给速度为 90 mm/min。'),
    quality:ask(
      'On a finished rod, one reading equals the upper size limit. Ignoring measurement uncertainty, does this prove the whole rod is within limits?',
      '成品杆有一处读数恰好等于尺寸上限。忽略测量不确定度，能据此判定整根杆的尺寸都合格吗？',
      'That reading is acceptable because the limit is included. It tells me about one location only. I still need to check the other positions.',
      '上限包含在允许范围内，所以该读数合格。它只反映一处的情况，还要检查其他位置。')
  }
};
