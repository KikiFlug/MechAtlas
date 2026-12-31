// All three cases use a 30 mm rod under a steady 15 kN tensile load.
const step=(unit,title,prompt,hint,answer)=>({unit,title,prompt,hint,answer});
export const cases={
  mechanics:[
    step('free-body',['隔离','Isolate'],['杆水平向右拉滑台。只看水平方向，滑台受哪些力？','A rod pulls a slide to the right. Which horizontal forces act on the slide?'],
      ['隔离滑台，把阻力合并成一个力。','Isolate the slide. Combine the resisting forces.'],
      ['杆向右拉，阻力向左。滑台对杆的反作用力作用在杆上。','The rod pulls right and resistance acts left. The reaction from the slide acts on the rod.']),
    step('newton',['匀速','Balance'],['阻力为 15 kN。滑台匀速直线运动时，杆的拉力多大？','Resistance is 15 kN. What pull keeps the slide at constant velocity?'],
      ['匀速时加速度为零。','Acceleration is zero.'],
      ['水平合力为零，杆向右拉 15 kN。','The net horizontal force is zero. The rod pulls right with 15 kN.']),
    step('work-power',['功率','Power'],['滑台以 0.2 m/s 匀速向右移动。拉力做功的功率多大？','The slide moves steadily to the right at 0.2 m/s. What power does the pull supply?'],
      ['拉力与速度同向。把千牛换成牛。','Force and velocity point the same way. Convert kN to N.'],
      ['拉力功率为 15 000 × 0.2 = 3 000 W。阻力消耗同样的功率。','The pull supplies 15,000 times 0.2, or 3,000 W. Resistance takes up the same power.']),
    step('newton',['加速','Speed up'],['阻力不变，拉力增至 16 kN。质量 500 kg 的滑台怎样运动？','Resistance stays fixed. Pull rises to 16 kN. How does the 500 kg slide respond?'],
      ['先算合力，再除以质量。','Divide the net force by mass.'],
      ['合力向右，为 1 000 N。加速度向右，为 2 m/s²。','The net force is 1,000 N to the right. Acceleration is 2 m/s² to the right.'])
  ],
  forming:[
    step('selection',['伸长','Stretch'],['匀速段拉力为 15 kN。相同尺寸下，钢杆和铝杆哪根伸长更小？','At steady speed the pull is 15 kN. For equal dimensions, which rod stretches less?'],
      ['两根杆都在弹性范围内。','Both rods remain elastic.'],
      ['钢杆的弹性模量约为铝杆的三倍，伸长约为铝杆的三分之一。','The steel has about three times the elastic modulus, so it stretches about one third as much.']),
    step('selection',['选材','Choice'],['仅凭伸长小就可以确定钢材牌号吗？','Can low extension alone tell us which steel grade to use?'],
      ['还要看承载和滑动表面。','Consider load capacity and sliding contact.'],
      ['不能。还要检查强度、耐磨性和工作环境中的耐腐蚀性。','No. Check strength, wear resistance and corrosion resistance in service.']),
    step('heat',['硬化','Harden'],['选用适合表面淬火的钢。怎样提高表面硬度，保留原有心部组织？','For a suitable steel, how can we harden the surface while keeping the core structure?'],
      ['控制加热深度。','Control the heating depth.'],
      ['感应加热表层后快速冷却。心部未达到淬火所需的加热温度。','Heat the surface by induction and cool it rapidly. Keep the core below the temperature needed for hardening.']),
    step('heat',['回火','Temper'],['为什么还要安排回火，再进行精磨？','Why temper before final grinding?'],
      ['淬硬表层可能很脆。','The quenched surface can be brittle.'],
      ['适当回火能减小残余应力和脆性。之后再磨到最终尺寸。','Suitable tempering reduces residual stress and brittleness. Grind to final size afterwards.'])
  ],
  manufacturing:[
    step('route',['粗车','Turn'],['从直径 36 mm 粗车到 30.60 mm，单边共去除多少？','Rough turning reduces diameter from 36 to 30.60 mm. How much comes off radially?'],
      ['直径差对应两侧。','The diameter change covers two sides.'],
      ['直径减少 5.40 mm，每侧去掉 2.70 mm。实际可分多次切削。','Diameter falls by 5.40 mm. We remove 2.70 mm per side, possibly in several passes.']),
    step('route',['找正','Align'],['热处理后，直接按粗车时的轴线磨削可以吗？','Can we rely on the original turning axis after heat treatment?'],
      ['考虑变形和余量分布。','Consider distortion and stock distribution.'],
      ['先检查变形并重新找正，确认各处都有足够余量。','Check distortion and alignment first. Make sure enough stock remains all around.']),
    step('grinding',['磨削','Grind'],['从 30.60 mm 磨到 30 mm，原有 1.20 mm 硬化层还剩多少？','Grinding takes diameter from 30.60 to 30 mm. How much of the 1.20 mm hardened layer remains?'],
      ['假设均匀去除且没有热损伤。','Assume even removal and no heat damage.'],
      ['单边去除 0.30 mm，剩余层厚为 0.90 mm。','Radial removal is 0.30 mm. The remaining depth is 0.90 mm.']),
    step('finish',['密封','Seal'],['外径达到要求，为什么还要检查滑动表面？','Diameter is correct. Why inspect the sliding surface too?'],
      ['看密封件与表面怎样接触。','Look at how the seal touches the rod.'],
      ['深沟槽可能形成泄漏通道。还要检查表面纹理和磨削烧伤。','Deep grooves may cause leaks. Check the surface texture and look for grinding burn.'])
  ]
};
export const snapshots={
  mechanics:[0,1,2,3].map(n=>['slide',n,0]),
  forming:[['selection',100,1],['selection',100,1],['heat',100,2],['heat',100,3]],
  manufacturing:[['route',100,1],['route',100,2],['grinding',100,1],['finish',100,2]]
};
