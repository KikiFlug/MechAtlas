// The encoder measures rotation. A separate optical gate counts parts.
const step=(unit,title,prompt,hint,answer)=>({unit,title,prompt,hint,answer});
export const cases={
  electrical:[
    step('phases',['磁场','Field'],['输送机电机的定子怎样产生旋转磁场？','How does the conveyor motor produce a rotating field?'],
      ['从绕组位置和三相电流解释。','Consider winding positions and phase currents.'],
      ['定子绕组在空间错开，三相电流在时间上错开。各绕组的磁场合成一个旋转磁场。','The windings are spaced apart. Their currents peak at different times. The fields combine into a rotating field.']),
    step('motor',['转速','Speed'],['六极电机的磁场每分钟转 1000 圈。转差率为 4%，转子转多快？','The six-pole field runs at 1000 rpm. With 4% slip, how fast is the rotor?'],
      ['转速差是磁场转速的 4%。','The speed difference is 4% of field speed.'],
      ['每分钟相差 40 圈，转子每分钟转 960 圈。','The difference is 40 rpm. Rotor speed is 960 rpm.']),
    step('motor',['减速','Reduction'],['电机每分钟转 960 圈。电机转两圈，滚筒转一圈。滚筒转多快？','The motor runs at 960 rpm. Two motor turns give one roller turn. What is roller speed?'],
      ['只比较转速大小。','Compare speed magnitudes.'],
      ['每分钟转 480 圈。可以用滚筒编码器核对。','The roller runs at 480 rpm. We can check it with a roller encoder.']),
    step('motor',['核对','Check'],['编码器显示滚筒转速正常，皮带仍然偏慢，先核对什么？','The encoder shows normal roller speed but the belt is slow. What would you check?'],
      ['区分电机转差和皮带打滑。','Separate motor slip from belt slip.'],
      ['另测带速并与滚筒表面速度比较。两者不同可能是皮带在滚筒上打滑。','Measure belt speed separately and compare it with roller surface speed. A difference may indicate belt slip.'])
  ],
  sensing:[
    step('principles',['计数','Count'],['滚筒每分钟转 480 圈，每转 12 个脉冲。0.25 秒应数到多少？','The roller runs at 480 rpm with 12 pulses per turn. How many pulses in 0.25 seconds?'],
      ['换算为每秒圈数。','Convert to turns per second.'],
      ['每秒 8 圈，四分之一秒转两圈，共 24 个脉冲。','Eight turns per second gives two turns in a quarter second, or 24 pulses.']),
    step('principles',['表面速度','Surface'],['滚筒周长 125 mm，每秒转 8 圈。表面速度多大？','Roller circumference is 125 mm. What is its surface speed at eight turns per second?'],
      ['每转一圈，表面走过一个周长。','One turn covers one circumference.'],
      ['每秒走过 1000 mm，即 1.00 m/s。','It travels 1000 mm per second, or 1.00 m/s.']),
    step('principles',['打滑','Slip'],['若皮带比滚筒表面慢 10%，0.25 秒后相差多远？','If the belt is 10% slower, how far behind is it after 0.25 seconds?'],
      ['速度差为 0.10 m/s。','The speed gap is 0.10 m/s.'],
      ['路程差为 0.025 m，也就是 25 mm。','The distance gap is 0.025 m, or 25 mm.']),
    step('detection',['工件','Parts'],['带速已知，为什么还要单独检测工件？','Why detect parts separately if we know belt speed?'],
      ['工件间距可能变化。','Part spacing can change.'],
      ['带速不能直接给出件数。光电传感器能检测遮挡，控制器还要及时读到各次变化。','Belt speed alone cannot tell us the count. A light sensor detects blockages. The controller must catch the changes.'])
  ],
  micro:[
    step('io',['漏读','Miss'],['挡光信号仅在 13 到 18 ms 为高。从零开始每 10 ms 读一次，为什么漏件？','The gate signal is high from 13 to 18 ms. Why can a 10 ms poll starting at zero miss the part?'],
      ['比较 10 和 20 ms 两次读数。','Check readings at 10 and 20 ms.'],
      ['脉冲在两次读取之间开始又结束，两次都读到低电平。','The pulse starts and ends between readings. Both readings are low.']),
    step('sampling',['采样','Sample'],['改为从零开始每 2 ms 读一次，一个脉冲有两个高电平读数，要数两件吗？','At 2 ms intervals from zero, two samples are high. Does that mean two parts?'],
      ['数低到高的变化。','Count transitions from low to high.'],
      ['只数一件。14 和 16 ms 的读数属于同一脉冲，只有一个上升沿。','One part. The readings at 14 and 16 ms belong to one pulse with one rising edge.']),
    step('timer',['定时','Timing'],['若由中断程序读取输入，定时请求等间隔就足够吗？','If an interrupt routine reads the input, are regular timer requests enough?'],
      ['看处理程序实际开始的时刻。','Look at the actual start times.'],
      ['还要检查响应延迟的变化。两次实际读取之间的间隔可能比设定值长。','Check how response delay varies. The gap between actual readings can exceed the set interval.']),
    step('pwm',['输出','Output'],['控制器输出 50% 占空比的指令，能断定输送带以一半速度运行吗？','The command has a 50% duty cycle. Does that prove the belt runs at half speed?'],
      ['区分控制信号、滚筒和皮带。','Distinguish the command, roller and belt.'],
      ['不能。信号平均电压为 2.5 V。还要看驱动器与负载，测滚筒转速并核对实际带速。','No. The signal averages 2.5 V. Check the drive and load, measure roller speed and verify belt speed.'])
  ]
};
export const snapshots={
  electrical:[['phases',36,0],['motor',100,1],['reduction',100,0],['principles',100,2,'sensing']],
  sensing:[['principles',100,1],['principles',100,1],['principles',100,2],['detection',100,1]],
  micro:[['io',100,0],['sampling',100,2],['timer',100,1],['pwm',75,1]]
};
