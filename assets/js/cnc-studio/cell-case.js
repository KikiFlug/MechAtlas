const step=(unit,title,prompt,hint,answer)=>({unit,title,prompt,hint,answer});
export const cases={
  numerical:[
    step('approx',['建模','Model'],['目标在右侧 120 mm、上方 80 mm，为什么不直接把它们相加？','The target is 120 mm right and 80 mm up. Why not simply add them?'],
      ['要的是直线距离。','We need the straight distance.'],
      ['两段互相垂直。直线距离的平方等于两段长度的平方和，即 20 800 mm²。','The moves are perpendicular. The squared distance is the sum of their squares, or 20,800 mm².']),
    step('bisect',['缩小范围','Narrow it'],['从 140 到 150 mm 开始，第一轮去掉哪半边？','Starting with 140 to 150 mm, which half can we drop first?'],
      ['把中点平方。','Square the midpoint.'],
      ['145 的平方是 21 025，大于 20 800。正根小于 145，所以保留 140 到 145 mm。','145 squared is 21,025, above 20,800. The positive root is smaller than 145. Keep 140 to 145 mm.']),
    step('bisect',['停止条件','Stop rule'],['取中点时，如何保证误差不超过 0.1 mm？','How can we keep the midpoint error within 0.1 mm?'],
      ['检查区间宽度的一半。','Check half the interval width.'],
      ['区间宽度不超过 0.2 mm 就够了。从 10 mm 开始对半六次，宽度为 0.15625 mm。','A width of 0.2 mm or less is enough. Halving 10 mm six times gives 0.15625 mm.']),
    step('error',['实测','Reality check'],['求根达到精度要求，实际落点也一定在 0.1 mm 内吗？','If the root is precise enough, will the tip always be within 0.1 mm?'],
      ['检查一个关节误差。','Check one joint error.'],
      ['不一定。即使肩角准确，肘角偏小 1° 就会使末端偏约 1.40 mm。还要测量实际落点。','No. Even with the correct shoulder angle, a 1° elbow error shifts the tip about 1.40 mm. We must measure the actual tip.'])
  ],
  robotics:[
    step('reach',['范围','Reach'],['目标离基座约 144 mm，这两根杆够得到吗？','Can the links reach a target about 144 mm from the base?'],
      ['比较完全伸直和折叠的半径。','Compare full extension and folding.'],
      ['自由转动且无障碍时，可以。两杆长 120 和 80 mm，可达半径为 40 到 200 mm。','Yes, with free joints and no obstacles. The 120 and 80 mm links give a reach of 40 to 200 mm.']),
    step('inverse',['姿态','Pose'],['目标为 (120, 80) mm，工具要竖直向上，图中姿态合适吗？','For (120, 80) mm, the tool must point up. Does this pose work?'],
      ['工具沿前臂安装。','The tool follows the forearm.'],
      ['合适。上臂向右伸 120 mm，前臂向上伸 80 mm，工具向上。','Yes. The first link goes 120 mm right. The forearm goes 80 mm up, so the tool points up.']),
    step('motion',['途中','In transit'],['两条路线都能到目标，为什么还要检查途中位置？','Both routes reach the target. Why check positions along the way?'],
      ['比较两条路线的中点。','Compare the two midpoints.'],
      ['圆弧和直线的中点相距约 23.43 mm。经过夹具附近时，一条路线可能发生碰撞。','The arc and line midpoints are about 23.43 mm apart. One path may hit a nearby fixture.']),
    step('scatter',['重复抓取','Repeat picks'],['重复五次，怎样判断问题出在偏移还是散布？','After five tries, how can we tell bias from spread?'],
      ['分别以目标和落点中心为基准。','Use the target and group centre separately.'],
      ['中心偏离目标 1.50 mm，最远点到中心约 0.45 mm。落点相对集中，先检查系统偏移。','The centre misses by 1.50 mm. The farthest hit is about 0.45 mm from it. The group is tight. Check the bias first.'])
  ],
  machining:[
    step('quality',['留料','Stock'],['从直径 30.60 mm 磨到 30.00 mm，同心时单边去多少？','Grinding from 30.60 to 30.00 mm on the same axis, how much comes off each side?'],
      ['直径变化是半径变化的两倍。','The diameter change is twice the radial change.'],
      ['直径减少 0.60 mm，半径减少 0.30 mm。','The diameter drops by 0.60 mm. The radius drops by 0.30 mm.']),
    step('sequence',['找正','Alignment'],['如果目标轴线向右偏 250 μm，哪边最危险？','If the target axis shifts 250 μm right, which side has less stock?'],
      ['从单边余量减去偏心距。','Subtract the offset from the radial stock.'],
      ['右侧只剩 0.05 mm。要复核找正，确认整圈都有足够余量。','Only 0.05 mm remains on the right. Check alignment and stock around the whole rod.']),
    step('fixture',['装夹','Clamping'],['为什么不在两个支承中间用力压紧细杆？','Why avoid heavy pressure midway between supports?'],
      ['对照虚线。','Compare the dashed axis.'],
      ['杆会弯曲。若在弯曲状态下加工，松开后回弹会造成形状误差。','The rod bends. If we cut it while bent, springback can leave a shape error.']),
    step('quality',['判定','Decision'],['磨后 A 处为 29.989 mm，同一工序再磨一次可以吗？','A measures 29.989 mm after grinding. Can another pass correct it?'],
      ['下限是 29.990 mm。','The lower limit is 29.990 mm.'],
      ['不可以。A 已小了 1 μm，再磨只会更小。先复测并查找原因。','No. A is already 1 μm too small. More grinding makes it smaller. Check the reading and find the cause.'])
  ],
  chemistry:[
    step('corrosion',['暴露','Exposure'],['钢杆涂层有一道划痕，水膜在哪里能接触钢？','A coated steel rod has a scratch. Where can water touch the steel?'],
      ['找涂层不连续的地方。','Find the break in the coating.'],
      ['水可以从划痕处接触裸钢。这里的屏障保护已被破坏。','Water can reach bare steel at the scratch. The barrier is broken there.']),
    step('redox',['阳极','Anode'],['在有氧中性水膜下，阳极的铁发生什么变化？','Under neutral water with oxygen, what happens to iron at the anode?'],
      ['看电子数。','Count the electrons.'],
      ['一个铁原子失去两个电子，变成一个二价铁离子进入水膜。这是氧化。','An iron atom loses two electrons. It enters the film as an Fe²⁺ ion. This is oxidation.']),
    step('redox',['传导','Transport'],['同一时刻，钢和水膜分别怎样传递电荷？','At the same time, how do steel and water carry charge?'],
      ['区分电子和离子。','Distinguish electrons from ions.'],
      ['电子通过钢到达阴极，水膜中的离子迁移，形成完整的电流回路。','Electrons move through steel to the cathode. Ions move in the film to complete the circuit.']),
    step('redox',['阴极','Cathode'],['阴极反应怎样与两个铁原子的氧化相配？','How does the cathode reaction match the oxidation of two iron atoms?'],
      ['共转移四个电子。','Four electrons are transferred.'],
      ['一个氧分子与两个水分子在阴极接受四个电子，生成四个氢氧根离子。','At the cathode, one oxygen molecule and two water molecules take four electrons and form four hydroxide ions.'])
  ]
};
export const snapshots={
  numerical:[['approx',100,0],['bisect',0,1],['bisect',100,2],['error',100,0]],
  robotics:[['reach',100,3],['inverse',100,0],['motion',50,0],['scatter',100,0]],
  machining:[['quality',100,0],['sequence',100,1],['fixture',48,2],['quality',100,2]],
  chemistry:[['corrosion',100,2],['redox',100,0],['redox',100,1],['redox',100,2]]
};
