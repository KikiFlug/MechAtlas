// Short checks for the diagram's context. Keep terminology in the active reading language.
const contrasts={
  'load-deformation':[
    'A support reaction acts on the whole beam. At an imaginary cut, draw the force and moment that the removed part exerted on the part you kept.',
    '支座反力是整根梁受到的外力。假想截开梁后，要在切口画出被移走那段梁对保留部分施加的力和力矩。'],
  'stress-strain':[
    'Compare two bars under the same axial force. The thinner bar has higher average normal stress. To find its average axial strain, divide its change in length by its original length.',
    '两根杆承受相同轴力，截面积小的那根平均正应力更大。要算平均轴向应变，还要用长度变化量除以原长。'],
  'strength-stiffness-stability':[
    'A shelf may bend too far without breaking. That is a stiffness problem. A slender column that suddenly bends sideways under compression can lose stability.',
    '搁板没断却弯得太多，要检查刚度。细长柱受压后突然向侧面弯曲，要检查稳定性。'],
  'sectional-views':[
    'Here a section view shows only the cut shape. A sectional view can also show edges behind it. Other references may use “section view” for both. Check what is drawn.',
    '本站的断面图只画剖切面处的形状，剖视图还可以画出后方可见轮廓。英文资料有时对两者使用同一名称，要看图上实际画了什么。'],
  'assembly-drawings-fasteners':[
    'A through hole goes all the way through the part. A clearance hole leaves room around the bolt. A hole can be both.',
    '通孔说明孔贯穿零件，间隙孔说明孔壁与螺栓之间留有间隙。图中的孔同时满足这两个条件。'],
  'drilling-grinding':[
    'On this twist drill, the cutting edge removes material. The spiral groove, or flute, gives chips a way out.',
    '图中麻花钻的切削刃负责切下材料，螺旋槽给切屑留出排出通道。'],
  'turning-milling':[
    'In straight turning, feed per revolution tells you how far the tool travels in one turn. Radial depth of cut tells you how much the radius decreases.',
    '车削外圆时，每转进给量描述工件转一圈刀具沿轴向走多远。切削深度描述半径减小多少。'],
  'control-feedback':[
    'A sensor alone does not close a loop. Trace the measured output back to the controller. Does it use that value to adjust the input?',
    '看到传感器还不能判定是闭环。沿测量信号找回控制器，检查它是否用输出的测量值来调整输入。'],
  'hydraulic-components':[
    'For the same piston area, more inlet flow means faster motion if leakage is negligible and the oil is treated as incompressible. To find the net hydraulic force, check pressure and area on both sides.',
    '忽略泄漏、把油液视为不可压缩时，同一腔的进油流量越大，活塞运动越快。求液压力合力则要看两腔的压力和有效面积。'],
  'cnc-servo-control':[
    'Compare the commanded and measured positions at the same instant. A following error during motion can change before the axis stops.',
    '随动误差要比较同一时刻的指令位置和测量位置。运动中出现的偏差在停下之前还可能变化。'],
  'workpiece-locating-clamping':[
    'A stop sets where a part sits. A clamp holds it against the stop. More clamping force cannot correct a misplaced stop.',
    '挡块决定工件靠在哪里，夹紧元件让工件保持贴靠。挡块位置错了，加大夹紧力也无法修正定位。']
};
export function contextNotes(id,article,guides,lang){
  const contrast=contrasts[id];
  const notes=contrast?[contrast[lang==='en'?0:1]]:[];
  for(const term of article.terms){
    const key=term.en.trim().toLowerCase();
    const guide=guides[key];
    if(!guide)continue;
    const text=lang==='zh'&&key==='link'?'机构中的构件通过运动副相连。在机械臂上，可以沿各个关节找出相连的刚性连杆。':guide[lang];
    if(!notes.includes(text))notes.push(text);
  }
  return notes;
}
