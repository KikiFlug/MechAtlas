// The same nominal part is read, specified, inspected and machined.
// Limit examples are local to this exercise, not general fit designations.
const step=(unit,title,prompt,hint,answer)=>({unit,title,prompt,hint,answer});
export const cases={
  views:[
    step('views',['方向','View'],['要看清轴套的圆孔，先看哪个方向？','Which direction shows the circular bore?'],
      ['沿孔的中心线看。','Look along the bore axis.'],
      ['从右侧沿轴线看，内外圆同心。这里孔径为 20 mm。','From the right, the circles share a centre. The bore is 20 mm across.']),
    step('lines',['孔壁','Edges'],['在主视图中，哪两条线对应刚才的圆孔？','Which lines in the front view represent that bore?'],
      ['孔壁被挡住了。','The wall hides the bore.'],
      ['两条平行虚线是孔壁的投影。中间的细点画线表示轴线。','Two dashed lines show the bore edges. The thin chain line marks the axis.']),
    step('dimensions',['台阶','Step'],['总长 40 mm，法兰厚 8 mm，台阶以外的筒身多长？','The sleeve is 40 mm long with an 8 mm flange. How long is the remaining body?'],
      ['两个长度沿同一方向。','Both lengths run along the axis.'],
      ['从总长扣除法兰厚度，筒身长 32 mm。','Subtract flange thickness from the total. The body is 32 mm long.']),
    step('solids',['形体','Shape'],['筒身长度和外径都是 32 mm，怎样区分？','Body length and diameter are both 32 mm. How do they differ?'],
      ['看方向和直径符号。','Check direction and the diameter symbol.'],
      ['长度沿轴线量。Ø32 表示横截面的外径，沿垂直于轴线的方向量。','Length runs along the axis. Ø32 is the outside diameter measured across it.'])
  ],
  drawing:[
    step('sections',['贯通','Bore'],['怎样从剖视图判断中心孔贯通？','How does the section show a through bore?'],
      ['沿轴线检查空白区域。','Follow the open space along the axis.'],
      ['两侧剖面线之间的空白一直通到两个端面。','The clear strip between the hatched walls reaches both ends.']),
    step('part',['壁厚','Wall'],['筒身外径 32 mm，孔径 20 mm，单边壁厚是多少？','The body is 32 mm across with a 20 mm bore. How thick is each wall?'],
      ['直径差包括两侧。','The difference includes both sides.'],
      ['内外同轴，直径相差 12 mm，单边壁厚为 6 mm。','The diameters share an axis. Half the 12 mm difference gives a 6 mm wall.']),
    step('detail',['倒角','Edge'],['筒身外缘倒角 1 × 45° 后，平端面还剩多宽？','What flat width remains after a 1 mm outer chamfer at 45°?'],
      ['斜面在径向占多少？','Find the radial leg.'],
      ['径向切去 1 mm。原壁厚 6 mm，还剩 5 mm 的平端面。','The chamfer takes 1 mm radially. This leaves a flat width of 5 mm.']),
    step('assembly',['配合','Mating'],['能用这段 5 mm 的宽度判断轴能否穿入吗？','Does this 5 mm width tell us whether the shaft fits?'],
      ['找实际相配的两个圆柱面。','Find the mating cylinders.'],
      ['不能。要比较轴的外径和孔径，还要检查相关的形状和位置要求。','No. Compare shaft and bore sizes. Check the specified form and location too.'])
  ],
  inspection:[
    step('limits',['范围','Limits'],['孔径范围 20.000 至 20.020 mm，尺寸公差是多少？','The bore ranges from 20.000 to 20.020 mm. What is its tolerance?'],
      ['最大值减最小值。','Subtract the lower limit from the upper.'],
      ['差为 0.020 mm，也就是 20 μm。','The difference is 0.020 mm or 20 μm.']),
    step('gauge',['读数','Gauge'],['用 20.000 mm 环规对零，读数 +10 μm，孔径是多少？','The gauge is zeroed at 20.000 mm and reads +10 μm. What is the bore size?'],
      ['本例正值表示孔更大。','Here positive means a larger bore.'],
      ['加上 0.010 mm，孔径读数为 20.010 mm。','Add 0.010 mm. The bore reading is 20.010 mm.']),
    step('gauge',['试配','Pair'],['配上 19.990 mm 的轴，这对零件的直径差是多少？','What is the diameter difference with a 19.990 mm shaft?'],
      ['用孔径读数减轴径。','Subtract the shaft size from the bore reading.'],
      ['差为正 0.020 mm，即直径间隙 20 μm。这里只比较测得的尺寸。','The difference is positive, giving 20 μm of diametral clearance at these readings.']),
    step('fit',['极限','Fit type'],['若轴径范围是 19.980 至 20.000 mm，所有组合的差值范围是多少？','If shafts range from 19.980 to 20.000 mm, what differences are possible?'],
      ['分别配对最紧和最松的极限尺寸。','Pair opposite size limits.'],
      ['最小差值是零，最大是 40 μm。按尺寸极限判断是间隙配合，最紧时刚好接触。','The range is 0 to 40 μm. This is a clearance fit by size limits. The tightest pair just touches.'])
  ],
  cad:[
    step('features',['轮廓','Profile'],['如何用旋转特征保留直径 20 mm 的孔？','How does a revolve leave a 20 mm bore?'],
      ['直径的一半是半径。','Halve the diameter.'],
      ['内边与轴线相距 10 mm，封闭材料轮廓绕轴转一周。','Keep the inner edge 10 mm from the axis. Revolve the closed profile one full turn.']),
    step('parameters',['参数','Size'],['外径固定为 32 mm，孔径临时调到 22 mm，壁厚是多少？','With a fixed 32 mm outside diameter, what wall remains for a trial 22 mm bore?'],
      ['比较同轴的两个半径。','Compare the two radii.'],
      ['单边壁厚是 5 mm。基准件孔径为 20 mm，对应 6 mm 壁厚。','The wall is 5 mm. The reference bore is 20 mm and gives a 6 mm wall.']),
    step('toolpath',['余量','Stock'],['回到基准件，粗车后筒身外径 33 mm，精车需要切多少？','Back on the reference part, roughing leaves a 33 mm body. What radial cut is needed?'],
      ['目标外径为 32 mm。','The target outside diameter is 32 mm.'],
      ['直径还要减小 1 mm，理想径向切深是 0.500 mm。','Remove 1 mm from the diameter. The ideal radial cut is 0.500 mm.']),
    step('integration',['检验','Check'],['若改用 0.520 mm 的径向切深，外径能满足图纸吗？','Will a 0.520 mm radial cut meet the outside diameter limits?'],
      ['图纸下限为 31.980 mm。','The lower limit is 31.980 mm.'],
      ['理论外径为 31.960 mm，比下限小 0.020 mm。实际零件还需测量。','The ideal result is 31.960 mm, 0.020 mm below the lower limit. Measure the actual part as well.'])
  ]
};
export const snapshots=Object.fromEntries(Object.entries(cases).map(([course,items])=>{
  const frames={views:[100,50,40,100],drawing:[0,40,40,100],inspection:[50,50,50,20],cad:[0,80,50,70]};
  return [course,items.map(({unit},i)=>[unit,frames[course][i],0])];
}));
