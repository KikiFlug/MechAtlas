import {courseIds} from './courses.js?v=9';

// Spoken versions use the original question order. Term 0 is for the main
// question. Later slots follow its children. Null keeps unrelated terms out.
const answer=(en,zh,...terms)=>({en,zh,terms});
export const oralAnswers={
  [courseIds.cnc]:[
    // 数控系统怎样使用加工程序？
    answer("The controller reads the program. It uses the workpiece origin to locate the target. A command like G01 calls for a straight move.",
      "控制器读取程序，根据工件原点确定目标位置。以 G01 为例，它指令直线运动。","axis","offset",null),
    // 插补怎样协调两轴？
    answer("Interpolation gives both axes targets at the same instant. On a straight path, each moving axis covers the same fraction of its own distance.",
      "插补同时为两轴给出目标位置。走直线时，各运动轴完成各自总位移的比例相同。","setpoint","setpoint","arc"),
    // 位置反馈怎样帮助轴运动？
    answer("A sensor measures the actual position. The controller compares it with the command and adjusts the drive to reduce the error.",
      "传感器测量实际位置。控制器把它与指令位置比较，调整驱动以减小误差。","following-error","following-error","encoder")
  ],
  [courseIds.materials]:[
    // 什么是载荷和内力？
    answer("A load acts on a part from outside. Imagine cutting the part. The two sides transfer internal forces and moments across the cut.",
      "载荷从外部作用在零件上。想象把零件切开，两侧通过截面传递内力和内力矩。","internal-force","internal-force"),
    // 应力和应变有何区别？
    answer("Stress is force per unit area at a point. Strain measures relative deformation. For a bar, average axial strain is the change in length divided by its original length.",
      "应力表示一点处单位面积上的力。应变表示相对变形。杆的平均轴向应变等于长度变化量除以原长。","strain","normal-stress"),
    // 弹性变形与塑性变形有何区别？
    answer("Elastic deformation disappears when we remove the load. Plastic deformation remains. A bent wire may spring back a little but still keep a bend.",
      "卸载后弹性变形消失，塑性变形保留。弯过的金属丝可能回弹一点，仍留有弯曲。","plastic-strain","elastic-modulus"),
    // 什么是弯曲与扭转？
    answer("A bending moment curves a beam and causes normal stress. Torque twists a shaft and causes shear stress. A drive shaft can experience both.",
      "弯矩使梁弯曲并产生正应力。扭矩使轴扭转并产生剪应力。传动轴可能同时承受两者。","bending-moment","torque"),
    // 强度、刚度和稳定性有何区别？
    answer("Strength is the ability to resist yielding or breaking. Stiffness is resistance to deformation. Stability matters when a small disturbance could make a column buckle.",
      "强度反映抵抗屈服或断裂的能力。刚度反映抵抗变形的能力。小扰动可能使压杆屈曲时，还要考虑稳定性。","yield-strength","critical-load")
  ],
  [courseIds.mechanisms]:[
    // 什么是机构？它与机器有何区别？
    answer("A mechanism uses links and joints to guide motion. A machine uses energy to do useful work. A pump can contain a slider-crank mechanism.",
      "机构通过构件和运动副引导运动。机器利用能量做有用功。泵里可以有曲柄滑块机构。","pair",null),
    // 构件怎样连接，为什么还能运动？
    answer("A kinematic pair allows certain movements and limits others. A pin joint lets two links turn relative to each other.",
      "运动副允许某些相对运动，同时限制其他运动。例如铰链允许两个构件相对转动。","pair","pair"),
    // 机构自由度说明什么？
    answer("Degrees of freedom tell us how many independent inputs set the position. In a typical crank-rocker, one crank angle is enough on a given assembly branch.",
      "自由度表示确定机构位置需要几个独立输入。对装配分支确定的典型曲柄摇杆机构，给出一个曲柄角度就够了。","dof","rocker"),
    // 旋转如何变成摆动或直线运动？
    answer("A rotating crank can swing a rocker in a four-bar linkage. In a slider-crank, a connecting rod moves the slider back and forth along a guide.",
      "在四杆机构中，旋转的曲柄可以带动摇杆摆动。在曲柄滑块机构中，连杆带动滑块沿导轨往复移动。","rocker","stroke"),
    // 如何获得另一种预定输出运动？
    answer("We can use a cam. Its shape controls the motion of a follower. The follower can rise, stay still and return.",
      "可以使用凸轮。凸轮转动时，轮廓决定从动件何时上升、停歇和返回。","follower","follower")
  ],
  [courseIds.design]:[
    // 机械设计有哪些基本要求？
    answer("A part must carry its load and stay stiff enough to work. We also check its service life, cost and ease of assembly.",
      "零件要能承受载荷，刚度也要满足功能要求。还要检查使用寿命、成本和装配是否方便。","safety-factor","wear"),
    // 什么是轴？它有何功能？
    answer("A shaft supports rotating parts. A drive shaft also transmits torque and power. A gear on the shaft can cause both bending and torsion.",
      "轴支承旋转零件。传动轴还传递转矩和功率。装在轴上的齿轮可能同时引起弯曲和扭转。","torque","torque","bending-moment"),
    // 轴承有什么作用？
    answer("A bearing supports a shaft while letting it rotate. The load can act across the shaft, along it or in both directions.",
      "轴承支承轴，并允许轴转动。载荷可能沿径向、沿轴向，或同时包含两个方向的分量。","rolling-bearing","radial-load"),
    // 齿轮如何传递运动和转矩？
    answer("The driving teeth push the driven teeth. In an external gear pair, the gears turn in opposite directions. Their tooth counts set the speed ratio.",
      "主动轮齿推动从动轮齿。外啮合齿轮转向相反，齿数决定转速比。","speed-ratio","speed-ratio"),
    // 为什么疲劳与润滑重要？
    answer("Repeated loads can make a small crack grow until a part fails. Lubrication reduces direct contact and wear between moving surfaces.",
      "反复加载会使小裂纹扩展，最终可能导致零件失效。润滑能减少运动表面的直接接触和磨损。","fatigue-crack","fillet","oil-film")
  ],
  [courseIds.control]:[
    // 反馈怎样帮助电机保持转速？
    answer("A sensor measures the motor speed. The controller compares it with the target and adjusts the drive to reduce the speed error.",
      "传感器测量电机转速。控制器把实测转速与目标比较，调节驱动以减小转速偏差。","error","drive-command","offset"),
    // 开环与闭环控制有什么区别？
    answer("Open-loop control does not use the output to correct the command. Closed-loop control measures the output and uses it to make corrections.",
      "开环控制不使用被控输出修正指令。闭环控制测量输出，并用它来修正指令。","disturbance","error"),
    // 为什么输出可能超调或振荡？
    answer("Stored energy and delays can keep the output moving past its final value. If the controller corrects too strongly, the output may swing back and forth.",
      "储能和延迟可能使输出越过最终值。控制器修正过强时，输出可能反复振荡。","tau","offset",null),
    // 怎样判断控制系统是否稳定？
    answer("For bounded-input, bounded-output stability, we start from zero initial conditions. Every bounded input must give a bounded output. One short test cannot prove this.",
      "判断有界输入有界输出稳定性时，设初始条件为零。每个有界输入都必须产生有界输出。仅凭短时间试验不能证明这一点。","disturbance","offset")
  ],
  [courseIds.mechanics]:[
    // 力与力矩有何区别？
    answer("A force can push or pull. Its moment measures the turning effect about a point. The same force gives a larger moment with a longer lever arm.",
      "力可以推或拉物体。力矩衡量力对某点的转动作用。力相同时，力臂越长，力矩越大。","moment","lever-arm"),
    // 静力学中的平衡是什么意思？
    answer("For a rigid body to stay at rest, the external forces must balance. The external moments must balance too. We include the support reactions in both checks.",
      "刚体要保持静止，外力必须平衡，外力矩也必须平衡。两项检查都要计入支座反力。","equilibrium","reaction"),
    // 运动学如何描述机器运动？
    answer("Kinematics describes how position, velocity and acceleration change. For example, we can track a slider without knowing what force drives it.",
      "运动学描述位置、速度和加速度怎样变化。例如，即使不知道驱动力，也能描述滑块的运动。","velocity","acceleration"),
    // 动力学如何把力与运动联系起来？
    answer("For a particle of constant mass in an inertial frame, net force equals mass times acceleration. Work measures energy transfer and power tells us how fast it happens.",
      "在惯性系中，质量不变的质点所受合力等于质量乘以加速度。功衡量能量传递的多少，功率表示传递的快慢。","particle","power")
  ],
  [courseIds.forming]:[
    // 如何选择工程材料？
    answer("First check the load and working conditions. A surface may need hardness to resist dents. A part under impact also needs toughness to absorb energy before it breaks.",
      "先看载荷和工作条件。表面可能需要硬度来抵抗压痕。受冲击的零件还要有韧性，能在断裂前吸收能量。",null,null,"graphite"),
    // 微观组织怎样影响性能？
    answer("A metal usually contains many small crystals called grains. Their size and the way different phases are arranged affect how the metal deforms and breaks.",
      "金属通常含有许多称为晶粒的小晶体。晶粒大小和不同相的分布会影响金属如何变形和断裂。","grain","grain"),
    // 热处理为什么能改变钢的性能？
    answer("Heating and cooling change the structure of steel. Rapid cooling after heating can make suitable steel hard but brittle. Tempering can reduce that brittleness.",
      "加热和冷却会改变钢的组织。合适的钢经加热后快速冷却，可能变得硬而脆。回火能减小这种脆性。","martensite","martensite"),
    // 铸造怎样得到零件？
    answer("Liquid metal fills a mold and turns solid. The mold gives the part its outer shape. A core can form a hollow space inside.",
      "液态金属充满铸型后凝固。铸型形成零件的外形，型芯可以形成内腔。","core",null),
    // 锻造与铸造有什么区别？
    answer("Forging presses solid metal into shape. Casting fills a mold with liquid metal and lets it solidify. Forging can be hot or cold.",
      "锻造靠压力使固态金属成形。铸造让液态金属充满铸型后凝固。锻造可以热锻，也可以冷锻。","plastic-flow","plastic-flow")
  ],
  [courseIds.manufacturing]:[
    // 机械加工怎样去除材料？
    answer("The cutting edge moves relative to the workpiece. The material in front of the edge deforms and separates as a chip.",
      "切削刃相对工件运动。刃口前方的材料发生变形，并以切屑的形式分离。","rake","rake"),
    // 车削怎样形成圆柱面？
    answer("The lathe turns the workpiece. The tool moves parallel to the axis at a fixed cutting depth. This produces an outer cylinder.",
      "车床带动工件旋转。刀具保持一定切深，沿平行于轴线的方向进给，车出外圆柱面。","feed","feed","radial-depth"),
    // 铣削与车削有什么区别？
    answer("In milling, the cutter rotates and its teeth take turns cutting. In turning, the workpiece rotates and the tool feeds along or across it.",
      "铣削时刀具旋转，刀齿依次切削。车削时工件旋转，刀具沿轴向或横向进给。","motion",null),
    // 如何检查尺寸和表面要求？
    answer("Compare the measured size with the drawing limits. Check surface roughness separately. A smooth part can still be too large.",
      "把实测尺寸与图纸上的极限尺寸比较，再单独检查表面粗糙度。零件表面很光滑，尺寸仍可能偏大。","roughness",null),
    // 什么是机械加工工艺路线？
    answer("A process plan sets the order of operations. We usually remove most of the extra material first, finish important surfaces and check the result.",
      "工艺路线规定工序顺序。通常先去掉大部分余量，再精加工重要表面并检验结果。","operation","machining-stock")
  ],
  [courseIds.electrical]:[
    // 电压、电流和电阻有什么关系？
    answer("For an ohmic resistor at a fixed temperature, current equals voltage divided by resistance. Double the voltage and the current doubles too.",
      "对温度不变的欧姆电阻，电流等于电压除以电阻。电压加倍，电流也加倍。","resistance","resistance"),
    // 串联与并联电路有什么区别？
    answer("Components in series carry the same current along one path. In parallel, branches share the same voltage. Their currents add up to the total current.",
      "串联元件共用一条通路，电流相同。并联支路电压相同，各支路电流相加得到总电流。","branch","branch"),
    // 交流电与直流电有何区别？
    answer("Direct current flows in one direction, even if its value changes. Alternating current reverses direction periodically.",
      "直流电的大小可以变化，但方向不变。交流电的方向周期性反转。","frequency","frequency"),
    // 电功率说明什么？
    answer("Power tells us how fast energy is transferred. A motor converts some electrical power into useful shaft power. Some energy leaves as heat.",
      "功率表示能量传递的快慢。电机把一部分电功率转化为有用的轴功率，部分能量以热量的形式散失。","power","power"),
    // 变压器如何改变电压？
    answer("Alternating current in the primary coil creates a changing magnetic flux. This induces a voltage in the secondary coil. The turns ratio sets the ideal voltage ratio.",
      "初级线圈中的交流电产生变化的磁通，在次级线圈中感应出电压。理想变压器的电压比由匝数比决定。","turns","flux"),
    // 电动机如何驱动机器？
    answer("Magnetic forces create torque on the rotor. The rotor turns the shaft. To lift a load, the motor must supply enough torque at the required speed.",
      "磁力在转子上产生转矩，转子带动轴旋转。提升重物时，电机需要在规定转速下提供足够的转矩。",null,"power")
  ],
  [courseIds.sensing]:[
    // 传感器怎样获取物理信息？
    answer("A sensor turns a physical quantity into a signal. An encoder gives pulses as a shaft turns. A strain gauge changes resistance when it stretches.",
      "传感器把物理量转换为信号。轴转动时，编码器输出脉冲。应变片拉伸时，电阻发生变化。","sensor","encoder",null),
    // 哪些传感器性能与误差重要？
    answer("Check the range and the smallest change the sensor can detect. Then compare repeated readings with a reference to find any fixed offset and see the scatter.",
      "先检查测量范围和能分辨的最小变化。再把多次读数与参考值比较，观察固定偏差和读数的分散程度。","resolution","bias","bias"),
    // 信号如何准备、采集和处理？
    answer("We can amplify and filter a signal before sampling it. A converter turns each sample into a digital code. We can then check for unusual changes.",
      "信号可以先放大、滤波，再采样。转换器把每个采样值转成数字编码。之后就能检查异常变化。","rate","rate","threshold")
  ],
  [courseIds.micro]:[
    // 机器中的计算机包含什么？
    answer("The processor runs instructions. Memory stores programs and data. Input and output interfaces let the controller read sensors and send commands.",
      "处理器执行指令，存储器保存程序和数据。控制器通过输入输出接口读取传感器信号并发送指令。","cpu","cpu",null),
    // 控制器怎样在合适时刻读取传感信号？
    answer("A timer can set the sampling interval. An interrupt requests the processor’s attention. A converter turns each analog sample into a digital code.",
      "定时器可以设定采样周期。中断向处理器请求服务。转换器把每个模拟采样值变成数字编码。","interval","quantization","interrupt"),
    // 输出指令怎样产生电机运动？
    answer("The controller sends a command to the motor driver. The driver supplies power to the motor. Changing the pulse width can change the average voltage.",
      "控制器向电机驱动器发送指令，驱动器给电机供电。改变脉冲宽度可以改变平均电压。","driver","driver","duty")
  ],
  [courseIds.thermal]:[
    // 压力、流量与流速有什么不同？
    answer("Pressure is normal force per unit area. Volume flow rate tells us how much fluid passes per second. Divide it by the flow area to get the mean normal velocity.",
      "压力是单位面积上的法向力。体积流量表示每秒通过的流体体积。用它除以过流面积可得截面平均法向流速。","flowrate","continuity","density"),
    // 热量、功与内能有什么区别？
    answer("Heat transfers energy because of a temperature difference. Work can transfer energy through a moving piston. Internal energy is energy stored in the system at the microscopic level.",
      "热量是因温差传递的能量。移动的活塞可以通过做功传递能量。内能是系统在微观层面储存的能量。","internal","boundary-work","internal"),
    // 温热电机怎样向环境散热？
    answer("Heat travels through the motor housing by conduction. Moving air carries heat away by convection. The warm housing also gives off thermal radiation.",
      "热量通过热传导穿过电机外壳。流动空气通过对流带走热量。温热的外壳也会发出热辐射。","convection",null,null)
  ],
  [courseIds.hydraulic]:[
    // 怎样按任务选择机械传动？
    answer("Start with the motion, load and accuracy we need. Gears transmit rotation. A screw and a guided nut can turn rotation into precise linear motion.",
      "先看需要的运动、载荷和精度。齿轮传递旋转运动。丝杠和受导向的螺母可以把旋转变成精确的直线运动。","lead","lead"),
    // 电气驱动做什么？
    answer("An electric drive controls the power supplied to a motor. For example, a variable-frequency drive changes the supply frequency and voltage to control an AC motor.",
      "电气驱动调节供给电机的电功率。例如，变频驱动器通过改变供电频率和电压来控制交流电机。","slip","coil","slip"),
    // 压力与流量怎样影响液压缸？
    answer("Each pressure acts on its own piston area. The difference in pressure forces drives the piston. With incompressible oil and no leaks, divide inlet flow by the effective piston area on that side to get speed.",
      "两腔压力分别作用在各自的有效面积上，两侧压力产生的力之差驱动活塞。油液不可压缩且无泄漏时，速度等于进油流量除以进油侧有效面积。","annulus","annulus","pascal"),
    // 泵、阀与执行元件分别做什么？
    answer("The pump supplies flow. Valves control its direction or rate and can limit pressure. An actuator turns hydraulic power into motion, like a cylinder pushing a load.",
      "泵提供流量。阀控制流向或流量，也可以限制压力。执行元件把液压能转化为机械运动，例如液压缸推动负载。","directional-valve","directional-valve")
  ],
  [courseIds.integration]:[
    // 输送系统各部分做什么？
    answer("The belt carries the part. A sensor detects it and sends a signal to the controller. The controller commands the drive, which supplies power to the motor.",
      "输送带运送零件。传感器检测到零件后向控制器发送信号。控制器向驱动器发出指令，由驱动器给电机供电。","actuator","actuator"),
    // 控制器怎样接收有用传感信号？
    answer("The controller reads the signal at suitable times. A converter turns an analog signal into numbers. We use a known scale to convert those numbers into physical units.",
      "控制器在合适的时刻读取信号。转换器把模拟信号变成数字。我们按已知换算关系把数字转换成物理量。","sensor","detection-delay",null),
    // 物体检测等于闭环速度控制吗？
    answer("No. Detecting a part can start the next step. Closed-loop speed control needs the measured speed so the controller can compare it with the target and correct the difference.",
      "不等同。检测到零件可以触发下一步动作。闭环调速还需要实测速度，控制器才能与目标比较并修正偏差。","feedbackLoop","feedbackLoop"),
    // 需求怎样引导集成与测试？
    answer("Requirements tell us what to test. We check the interfaces first. Then we test the whole conveyor, for example by checking where a part stops.",
      "需求告诉我们要测试什么。先检查接口，再测试整台输送机，例如核对零件停下的位置。","acceptance","reliability","requirement")
  ],
  [courseIds.views]:[
    // 工程师为什么需要工程图纸？
    answer("A drawing tells the maker the shape and size of a part. Several views can show details that a single picture hides.",
      "图纸向制造者说明零件的形状和尺寸。多个视图可以显示单张立体图遮住的细节。",null,"true-length"),
    // 正投影如何形成视图？
    answer("In orthographic projection, parallel lines of sight meet the drawing plane at right angles. Looking from different sides gives different views of the same part.",
      "正投影的投射线相互平行，并垂直于投影面。从不同方向观察，可以得到同一零件的不同视图。","projected-length","right-view"),
    // 第一角法与第三角法有何区别？
    answer("The views show the same part. In first-angle projection the top view goes below the front view. In third-angle projection it goes above.",
      "两种画法表达同一个零件。第一角法把俯视图放在主视图下方，第三角法把它放在主视图上方。","right-view","right-view"),
    // 图线和尺寸怎样帮助读图？
    answer("Solid lines show visible edges. Dashed lines show hidden edges. Read the dimension numbers to find the required sizes and positions.",
      "实线表示可见轮廓，虚线表示不可见轮廓。要确定所需的大小和位置，应读尺寸标注。","hidden","scale")
  ],
  [courseIds.drawing]:[
    // 为什么需要剖视图？
    answer("A sectional view shows the inside of a part by imagining a cut. Hatching marks the material we cut through. Holes stay clear.",
      "剖视图通过假想剖切显示零件内部。剖面线标出被切到的材料，孔内留白。","hatch","rib","hatch"),
    // 零件图包含什么信息？
    answer("A part drawing defines one part. It shows its shape, dimensions and material. Tolerances tell us how much variation is allowed.",
      "零件图定义一个零件，表示其形状、尺寸和材料。公差说明允许的变动量。",null,null),
    // 装配图有什么不同？
    answer("An assembly drawing shows how parts fit together. Item numbers link each part to the parts list. A part drawing gives the details for making one part.",
      "装配图表示各零件如何装在一起，序号把零件与明细表对应起来。零件图给出制造单个零件所需的细节。","seat","major-diameter"),
    // 三维模型怎样生成工程图？
    answer("CAD projects the model into drawing views. Some dimensions update when the model changes. We still need to check the views, dimensions and requirements before release.",
      "CAD 系统把模型投影为工程视图。有些尺寸会随模型改变而更新。发布前仍要检查视图、尺寸和技术要求。","revision","revision"),
    // 为什么需要技术要求？
    answer("Size alone cannot tell us how a surface will work. We may also need to specify surface roughness, material or heat treatment.",
      "只看尺寸无法判断表面的工作性能。还可能需要规定表面粗糙度、材料或热处理。",null,null)
  ],
  [courseIds.inspection]:[
    // 公差如何支持互换性？
    answer("A size tolerance sets the allowed variation between two limits. Replacement parts must meet these limits and any shape and surface requirements to work correctly.",
      "尺寸公差规定两个极限之间允许的变动量。替换件要正常工作，还须同时满足尺寸、形状和表面要求。","size-tolerance","nominal","roundness"),
    // 如何检查孔轴配合？
    answer("Subtract the largest shaft size from the smallest hole size. Then check the opposite combination. The two results show whether clearance, interference or both are possible.",
      "用最小孔径减去最大轴径，再用最大孔径减去最小轴径。两个结果说明可能有间隙、过盈，还是两者都可能出现。","clearance","clearance","uncertainty")
  ],
  [courseIds.cad]:[
    // CAD能为机械零件做什么？
    answer("CAD lets us draw a profile and turn it into a solid model. Dimensions and constraints control how the shape changes when we edit it.",
      "用 CAD 可以绘制轮廓，再建立实体模型。尺寸和约束控制编辑时形状怎样变化。","profile","constraint",null),
    // CAM需要什么信息？
    answer("CAM needs the part shape, stock, tools and setup. It uses them to plan how to remove material and where the tool should move.",
      "CAM 需要零件形状、毛坯、刀具和装夹信息。据此规划如何去除材料以及刀具怎样运动。","stock",null,"simulation"),
    // 为什么需要后置处理？
    answer("CAM plans tool motion. A post-processor turns that plan into instructions for a particular machine and controller. We check the program again after design changes.",
      "CAM 规划刀具运动。后置处理器将规划转换成适合特定机床和控制器的指令。设计变更后要重新检查程序。","post-processor","post-processor","simulation")
  ],
  [courseIds.numerical]:[
    // 数值近似解为什么有用？
    answer("Some equations are hard to solve exactly. A numerical method gives an approximate answer. We check the error to see if the answer is useful.",
      "有些方程很难精确求解。数值方法给出近似答案，我们通过检查误差判断它是否可用。","rounding","rounding","absolute-error"),
    // 迭代怎样逼近解？
    answer("Bisection starts with a continuous function and opposite signs at the two ends. Test the midpoint. If it is not a root, keep the half with opposite signs at its ends.",
      "迭代反复更新估计值。二分法要求连续函数在区间两端异号。检查中点，如果中点不是根，就保留两端异号的那一半。","bracket","error-bound","bracket"),
    // 轴设计中的优化是什么意思？
    answer("We can change a shaft’s diameter to reduce its mass. We must still meet the limits on stress and angle of twist. We compare designs that meet both limits.",
      "可以调整轴径来减轻质量，但仍须满足应力和扭转角限制。我们比较同时符合两项限制的方案。","objectiveFn","feasible","feasible")
  ],
  [courseIds.robotics]:[
    // 连杆与关节如何带动工具？
    answer("Links connect through joints. Each joint allows a motion, such as rotation or sliding. These motions combine to move the tool at the end of the arm.",
      "连杆通过关节连接。每个关节允许转动或滑动等运动。这些运动组合起来带动机械臂末端的工具。","link","dof","tool"),
    // 运动学如何联系关节与工具？
    answer("Forward kinematics uses joint positions to find the tool’s position and orientation. Inverse kinematics starts with the desired tool pose and looks for joint positions.",
      "正运动学从关节位置求工具的位置和姿态。逆运动学从期望的工具位姿出发，求相应的关节位置。","pose","relative-angle","dof"),
    // 机器人如何遵循运动并一致到达目标？
    answer("A trajectory gives a target at each time. Feedback helps the robot correct errors. Repeated moves show how closely the stopping points group together.",
      "轨迹给出各时刻的目标。反馈帮助机器人修正偏差。重复运动能显示各次停止位置有多集中。","repeatability","path-progress","centre-offset")
  ],
  [courseIds.machining]:[
    // 如何为简单阶梯轴规划加工？
    answer("Start with the drawing and choose a blank. Locate and clamp it. Rough the shaft, leave material for finishing, then finish and inspect the steps.",
      "先读图并选择毛坯，再定位和夹紧。粗加工轴时留出精加工余量，然后精加工并检验各个轴段。","setup","stock","size-deviation"),
    // 定位与夹紧有什么区别？
    answer("Locating sets the position and orientation of the workpiece. Clamping holds it against the locators and supports while we cut.",
      "定位确定工件的位置和方向。夹紧使工件在切削时保持与定位元件和支承的接触。","stop","stop","axis-offset")
  ],
  [courseIds.chemistry]:[
    // 化学结构怎样影响材料行为？
    answer("Bonding affects how a material behaves. In metals, some electrons move freely among many atoms. This helps metals conduct electricity.",
      "成键方式影响材料的性质。在金属中，一些电子能在原子之间移动，因此金属容易导电。","ion","ion",null),
    // 氧化与还原怎样关联？
    answer("Oxidation releases electrons and reduction takes them up. In a cell, oxidation occurs at the anode and reduction occurs at the cathode.",
      "氧化失去电子，还原得到电子。在电池中，阳极发生氧化，阴极发生还原。","anode","anode","electrolyte"),
    // 铁为什么会生锈，防护怎样起作用？
    answer("In moist air, iron loses electrons and oxygen takes them up. Further reactions form rust. A coating can keep water and oxygen away from the iron.",
      "在潮湿空气中，铁失去电子，氧得到电子。后续反应形成铁锈。涂层能阻隔水和氧气与铁接触。","barrier-coating",null,"galvanic")
  ]
};
