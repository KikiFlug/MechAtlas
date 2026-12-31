// A hydraulic feed stroke precedes a separate, timed electric-arm pick.
const step=(unit,title,prompt,hint,answer)=>({unit,title,prompt,hint,answer});
export const cases={
  thermal:[
    step('flow',['供油','Supply'],['每分钟 6 升油，怎样换算成每秒的体积？','How much oil passes each second at 6 L/min?'],
      ['先把升换成立方厘米。','First convert litres to cubic centimetres.'],
      ['每分钟 6000 立方厘米，除以 60，每秒就是 100 立方厘米。','Six litres is 6,000 cubic centimetres. Divide by 60 to get 100 cubic centimetres per second.']),
    step('throat',['缩口','Throat'],['流量不变，截面从 1 cm² 减至 0.5 cm²，平均流速怎样变？','At fixed flow, the area falls from 1 to 0.5 cm². How does mean speed change?'],
      ['平均流速等于体积流量除以面积。','Divide volume flow by area.'],
      ['每秒通过 100 立方厘米，平均流速从每秒 1 米增至 2 米。','At 100 cubic centimetres per second, mean speed rises from 1 to 2 metres per second.']),
    step('throat',['压力','Pressure'],['管道恢复原直径后，静压会完全恢复吗？','Does pressure fully recover when the pipe widens again?'],
      ['比较等高、等径的两端，途中没有泵。','Compare equal ends at the same height with no pump in between.'],
      ['理想无损时可以。实际流动有摩擦和混合损失，通常只能恢复一部分。','It can in ideal flow without losses. Friction and mixing usually prevent full recovery.']),
    step('flow',['进油口','Inlet'],['缩口处速度加倍，缸每秒收到的油量也加倍吗？','Speed doubles at the throat. Does the cylinder receive twice the oil per second?'],
      ['假设稳定流动，无泄漏、分支或压缩。','Assume steady flow without leaks, branches or compression.'],
      ['没有。较小的面积抵消了较高的速度，仍有每秒 100 立方厘米进入液压缸。','No. The smaller area offsets the higher speed. The cylinder still gets 100 cubic centimetres per second.'])
  ],
  hydraulic:[
    step('cylinder',['推力','Thrust'],['缸径 50 mm，进油表压 4 MPa，理想伸出推力是多少？','With a 50 mm bore and 4 MPa gauge pressure, what is the ideal push force?'],
      ['忽略摩擦和背压，使用完整活塞面积。','Use the full piston area. Ignore friction and back pressure.'],
      ['面积约 1963 mm²，压力相当于每平方毫米 4 牛，推力约 7.85 kN。','The area is about 1,963 mm². At 4 newtons per square millimetre the push is about 7.85 kN.']),
    step('supply',['推送','Feed'],['每分钟进油 6 升，伸出 100 mm 要多久？','At 6 L/min, how long does a 100 mm extension take?'],
      ['匀速运动，忽略泄漏和压缩。','Assume steady motion without leaks or compression.'],
      ['每秒 100 立方厘米除以活塞面积，得到约 50.9 mm/s。走完 100 mm 约需 1.96 秒。','Divide 100 cubic centimetres per second by the piston area. At about 50.9 mm/s the stroke takes about 1.96 seconds.']),
    step('reverse',['回程','Return'],['杆径 30 mm，进油流量不变，缩回同样距离要多久？','With a 30 mm rod and the same inlet flow, how long does retraction take?'],
      ['从活塞面积中扣除杆的截面积。','Subtract the rod area from the piston area.'],
      ['有杆腔面积为完整面积的 64%。缩回速度约为 79.6 mm/s，回程约需 1.26 秒。','The ring area is 64% of the full area. At about 79.6 mm/s the return takes about 1.26 seconds.']),
    step('reverse',['回油','Drain'],['为什么回程时回油量超过每分钟 6 升？','Why does return flow exceed 6 L/min during retraction?'],
      ['活塞两面同时移动相同距离。','Both faces travel the same distance.'],
      ['无杆腔排出的体积更大。用 6 除以 0.64，得到每分钟约 9.38 升。','The cap end displaces more oil. Divide 6 by 0.64 to get about 9.38 L/min.'])
  ],
  integration:[
    step('devices',['到位','Arrival'],['液压缸推送工件后，机械臂能直接用到位信号确定关节角吗？','After the cylinder feeds the part, can the arm use the arrival signal as a joint angle?'],
      ['区分光束遮挡和轴转动。','Separate beam interruption from rotation.'],
      ['不能。到位信号可以触发抓取，关节角还要通过编码器等装置测量。','No. The arrival signal can trigger the pick. An encoder can measure joint rotation.']),
    step('architecture',['计时','Timing'],['从工件到位起计时，两秒内完成抓取，还剩多少时间？','The two-second limit starts at arrival. How much time is left after the pick?'],
      ['推送时间不计入本段，三步依次执行。','Exclude feeding. Add the three steps in order.'],
      ['检测 150 ms、控制 100 ms、动作 1700 ms，共 1950 ms，还剩 50 ms。','Detection takes 150 ms, control 100 ms and motion 1,700 ms. The total is 1,950 ms, leaving 50 ms.']),
    step('verify',['误差','Error'],['第二次试验 1.80 秒完成，为何没有通过？','Trial two finishes in 1.80 seconds. Why does it fail?'],
      ['还要检查末端到目标的距离。','Check the distance to the target.'],
      ['肘角少了 2°，末端偏差约 2.79 mm，超过 2 mm 的上限。','The elbow is 2° short. The end error is about 2.79 mm, above the 2 mm limit.']),
    step('verify',['复测','Retest'],['第三次结果能证明每次都能准确抓取吗？','Does trial three prove that every pick will be accurate?'],
      ['区分一次通过与重复表现。','Separate one pass from repeated performance.'],
      ['这次用时 1.80 秒、偏差约 1.40 mm，两项达标。还要重复测试，看结果是否稳定。','This pick takes 1.80 seconds with about 1.40 mm of error. Both pass. Repeat the test to check consistency.'])
  ]
};
export const snapshots={
  thermal:[['flow',100,0],['throat',80,0],['throat',100,2],['flow',100,0]],
  hydraulic:[['cylinder',100,1],['supply',100,1],['reverse',100,1],['reverse',60,1]],
  integration:[['devices',90,1],['architecture',100,0],['verify',100,1],['verify',100,2]]
};
