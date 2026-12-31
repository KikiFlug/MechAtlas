// Original prompts for the prototype. Each variation changes a condition.
export const lessons={
  cnc:{
    caption:['主轴与进给','Spindle and feed'],
    intro:['主轴带动铣刀旋转。工作台带着工件移动，也能改变刀具相对工件的位置。先看工件上的竖线，再看刀具中心。','The spindle turns the cutter. The table moves the workpiece. Watch the mark on the workpiece and the centre of the tool.'],
    tryIt:['保持主轴中心不动，观察工作台向左移动。','Keep the spindle axis fixed. Watch the table move left.'],
    hints:[['刀具 · 工件','Tool · workpiece'],['旋转 · 相对位置','Rotation · relative position'],['两轴 · 同一进度','Two axes · shared progress']],
    change:[['如果工作台向右移动，刀具中心不动，刀具相对工件向哪边走？','The table now moves right. The tool centre stays still. Which way does the tool move relative to the workpiece?'],['换到工件上观察','Imagine sitting on the workpiece'],['相对工件，刀具向左走。工件向右移，刀具中心在机床上的位置没有变。','The tool moves left relative to the workpiece. The workpiece moves right while the tool centre stays in place.']]
  },
  chain:{
    caption:['控制器与驱动器','Controller and drive'],
    intro:['控制器比较目标位置与测量位置，再向驱动器发送速度指令。这里每毫米误差对应 20 mm/s 的速度请求，指令限在 ±60 mm/s 以内。','The controller compares the target with the reading. Here each millimetre of error calls for 20 mm/s. The controller limits its speed command to ±60 mm/s.'],
    tryIt:['把测量值从 48 调到 45 mm，比较请求和指令。','Move the reading from 48 to 45 mm. Compare the request and command.'],
    hints:[['目标减测量 · 正方向','Target minus reading · positive direction'],['5 × 20 · 限幅','5 × 20 · limit'],['加速 · 测量延迟','Acceleration · measurement delay']],
    change:[['目标仍为 50 mm，读数变成 54 mm。速度指令会怎样变？','The target stays at 50 mm. What speed command do we get if the reading rises to 54 mm?'],['先看符号，再看限幅','Check the sign, then the limit'],['误差为 −4 mm，请求为 −80 mm/s。限幅后，发给驱动器的指令是 −60 mm/s。','The error is −4 mm. The request is −80 mm/s. The limit brings the command to −60 mm/s.']]
  },
  origin:{
    caption:['机床原点与工件原点','Machine and work origins'],
    intro:['同一点 P 可以从机床原点 M 或工件原点 W 量起。这里两套轴方向一致，只有原点平移，没有其他补偿。','We can measure point P from the machine origin M or the work origin W. The axes are aligned. Only the origin shifts. There are no other offsets.'],
    tryIt:['切换 W 的位置，观察固定点 P 的工件坐标。','Move W and read the work coordinates of the fixed point P.'],
    hints:[['同一个点 · 两个原点','One point · two origins'],['机床坐标 · 减去偏置','Machine coordinates · subtract the offset'],['路径形状 · 路径位置','Path shape · path position']],
    change:[['工件原点向右移 20 mm，点 P 不动。它的工件 X 坐标会怎样变？','The work origin moves 20 mm to the right. P stays still. What happens to its work X coordinate?'],['从新原点量起','Measure from the new origin'],['工件 X 坐标减小 20 mm，从 40 变成 20 mm。P 的机床坐标没有变。','The work X coordinate drops by 20 mm, from 40 to 20 mm. The machine coordinates of P stay the same.']]
  },
  mode:{
    caption:['绝对与增量','Absolute and incremental'],
    intro:['在同一工件坐标系里，绝对模式给出目标坐标，增量模式给出从当前点出发的位移。图中只比较距离模式，运动类型需另行指定。','In the same work frame, absolute mode gives a target coordinate. Incremental mode gives travel from the current point. The motion type is set separately.'],
    tryIt:['从 10 mm 出发，切换模式，比较 X20 对应的终点。','Start at 10 mm. Switch modes and compare the endpoints for X20.'],
    hints:[['原点 · 当前点','Origin · current point'],['G90 · G91','G90 · G91'],['同一终点 · 不同路线','Same endpoint · different paths']],
    change:[['如果从 X = 0 出发，X20 在两种模式下的终点还会不同吗？','What if we start at X = 0? Does X20 still give different endpoints?'],['从零开始的位移','Travel from zero'],['这次终点相同。绝对目标是 20 mm，从零增加 20 mm 也到达 20 mm。','Both end at 20 mm. The absolute target is 20 mm. Moving 20 mm from zero gives the same result.']]
  },
  path:{
    caption:['直线与圆弧','Lines and arcs'],
    intro:['插补根据路径形状和运动进度，算出各轴此刻应到达的位置。图中从 A (30, 0) 到 B (0, 30)，坐标单位为毫米。圆弧以 O 为圆心。','Interpolation uses the path and progress to find a target for each axis. Both paths run from A (30, 0) to B (0, 30) in millimetres. The arc is centred at O.'],
    tryIt:['停在一半，切换直线和圆弧，比较 X 与 Y 的读数。','Stop halfway. Switch between the line and the arc. Compare X and Y.'],
    hints:[['路径形状 · 进度','Path shape · progress'],['两轴 · 相同比例','Two axes · same fraction'],['参考点 · 连续运动','Reference points · continuous motion']],
    change:[['起点和终点不变，换成四分之一圆弧。走到各自路径的一半时，位置相同吗？','Keep both endpoints. Replace the line with a quarter circle. Are the halfway positions the same?'],['比较两个中点到 O 的距离','Compare the distances from O'],['不同。直线中点是 (15, 15) mm。圆弧中点离 O 仍有 30 mm，坐标约为 (21.2, 21.2) mm。这里比较的是路径进度。','No. The line midpoint is (15, 15) mm. The arc stays 30 mm from O. Its midpoint is about (21.2, 21.2) mm. We compare the same fraction of each path.']]
  },
  feedback:{
    caption:['指令与测量','Command and reading'],
    intro:['控制器用同一时刻的指令位置减去测量位置。差值叫随动误差，也称跟随误差。误差符号表示两个坐标的大小关系，判断是否落后还要看运动方向。','Subtract the measured position from the command at the same instant. This gives the following error. To tell if the table is behind, we also need its direction of motion.'],
    tryIt:['把终点读数从 48 调到 52 mm，观察误差的符号。','Change the final reading from 48 to 52 mm. Watch the sign of the error.'],
    hints:[['同一时刻 · 指令减测量','Same instant · command minus reading'],['测量坐标与目标的大小','Which coordinate is larger?'],['驱动能力 · 延迟','Drive limits · delay']],
    change:[['工作台向左走。指令是 50 mm，测量是 48 mm。正误差一定说明工作台落后吗？','The table moves left. The command is 50 mm and the reading is 48 mm. Does a positive error mean the table is behind?'],['向左时坐标变小','X decreases to the left'],['不一定。这时误差是 +2 mm。工作台在目标左边，沿向左的运动方向反而在前面。','No. The error is +2 mm. The table is left of the target. It is ahead in the direction of motion.']]
  }
};
