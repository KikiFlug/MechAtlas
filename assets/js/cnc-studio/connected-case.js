// Three views of one conveyor. The speed calculation assumes no slip.
// Torque is ideal in the mechanical comparison. Feedback is a single update.
export const cases={
  mechanisms:[
    {unit:'gear-mesh',title:['方向','Direction'],prompt:['电机带动 14 齿轮逆时针转，28 齿轮怎样转？','The 14-tooth motor gear turns anticlockwise. Which way does the 28-tooth gear turn?'],
      hint:['这是一对外齿轮。','Both gears have external teeth.'],answer:['从同一侧看，从动轮顺时针转。','Viewed from the same side, the driven gear turns clockwise.']},
    {unit:'gear-mesh',title:['减速','Ratio'],prompt:['电机每分钟转 960 圈，滚筒每分钟转几圈？','The motor runs at 960 rpm. How fast does the roller turn?'],
      hint:['滚筒与大齿轮同轴固定。','The roller is fixed to the large gear shaft.'],answer:['960 × 14 / 28 = 480。滚筒每分钟转 480 圈。','960 times 14 divided by 28 gives 480 rpm.']},
    {unit:'gear-mesh',title:['带速','Speed'],prompt:['滚筒周长 125 mm，没有打滑，皮带每秒走多远？','Roller circumference is 125 mm. Without slip, how far does the belt move in a second?'],
      hint:['先把每分钟转数换成每秒转数。','Convert rpm to turns per second.'],answer:['滚筒每秒 8 转，8 × 0.125 = 1。皮带每秒走 1 米。','Eight turns per second times 0.125 m gives one metre per second.']},
    {unit:'analysis',title:['验证','Check'],prompt:['只知道滚筒转速就能确认皮带的实际速度吗？','Can roller speed alone confirm the actual belt speed?'],
      hint:['检查滚筒与皮带的接触。','Check the roller and belt contact.'],answer:['不能。若接触处打滑，皮带速度就不同于滚筒表面速度。','No. If the belt slips, it moves at a different speed from the roller surface.']}
  ],
  design:[
    {unit:'spur-gears',title:['传矩','Torque'],prompt:['输入转矩为 5 N·m，14 齿带动 28 齿，忽略损失时输出转矩多大？','Input torque is 5 N·m. With 14 teeth driving 28, what is the ideal output torque?'],
      hint:['同一功率，转速减半。','Same power, half the speed.'],answer:['输出转矩加倍，为 10 N·m。','Output torque doubles to 10 N·m.']},
    {unit:'joints',title:['连接','Key'],prompt:['大齿轮如何通过普通平键把转矩传给滚筒轴？','How does the large gear transfer torque through a parallel key?'],
      hint:['看键的两个侧面。','Check the sides of the key.'],answer:['轮毂压住键的侧面，键再压住轴上键槽的侧面。','The hub pushes on the side of the key. The key pushes on the side of the shaft slot.']},
    {unit:'bearing-loads',title:['支承','Support'],prompt:['皮带沿垂直于滚筒轴线的方向拉轴。这是哪种载荷？','The belt pulls across the roller shaft, at right angles to its axis. What load is this?'],
      hint:['沿轴还是垂直于轴？','Along or across the axis?'],answer:['这是径向载荷。支承轴的轴承需要承受相应的径向反力。','It is a radial load. The bearings must carry the corresponding radial reactions.']},
    {unit:'fatigue',title:['疲劳','Fatigue'],prompt:['皮带拉力方向固定，为什么还要检查转轴疲劳？','The belt pull has a fixed direction. Why check the rotating shaft for fatigue?'],
      hint:['跟踪轴表面的一点。','Follow one point on the surface.'],answer:['轴转动时，表面一点交替受拉和受压。反复弯曲可能导致疲劳。','As the shaft turns, a surface point moves between tension and compression. Repeated bending can cause fatigue.']}
  ],
  control:[
    {unit:'loops',title:['扰动','Load'],prompt:['目标带速为 1 m/s。载荷突增，为什么开环带速下降？','Target speed is 1 m/s. Why does the open-loop speed drop after a load increase?'],
      hint:['驱动指令是否改变？','Does the drive command change?'],answer:['负载阻力变大，开环不根据实际带速提高指令。','Resistance increases. The open loop does not raise the command in response to the speed drop.']},
    {unit:'feedback',title:['偏差','Error'],prompt:['测速读数为 0.88 m/s，控制偏差是多少？','The sensor reads 0.88 m/s. What is the error?'],
      hint:['给定值减去测量值。','Subtract the reading from the target.'],answer:['1.00 − 0.88 = +0.12 m/s。','The error is positive, 0.12 m/s.']},
    {unit:'feedback',title:['修正','Update'],prompt:['指令等于目标加两倍偏差。下一次驱动指令是多少？','The command is the target plus twice the error. What is the next command?'],
      hint:['偏差为 +0.12 m/s。','The error is +0.12 m/s.'],answer:['指令为 1.24 m/s。这是给驱动器的指令，实际速度还要经过响应过程。','The command is 1.24 m/s. The actual speed takes time to respond.']},
    {unit:'stability',title:['检查','Check'],prompt:['带速振荡逐渐消失就表示调速准确吗？','If the oscillation dies out, is the speed accurate?'],
      hint:['比较目标和终值。','Compare target and final speed.'],answer:['不一定。还要比较稳态速度和目标，检查稳态偏差。','Not necessarily. Compare the final speed with the target to check the steady error.']}
  ]
};
