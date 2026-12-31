export function controls(canvas) {
  const hud = document.querySelector('.machine-hud');
  const guide = hud.querySelector('#mouse-guide');
  const button = hud.querySelector('#guide-toggle');
  const labels = guide.querySelectorAll('span > span');
  const tip = hud.querySelector('#part-tip');
  const status = document.getElementById('machine-status');
  const chineseControls = canvas.getAttribute('aria-label');
  const englishControls = '3D machining line. Hover for part details. Left-click to disassemble or reassemble. Right-click to open a module. Drag with the middle button to rotate. Scroll to zoom. Use arrow keys to rotate, 1–9 or 0 to select, Enter to disassemble, Shift+Enter to read, Space to pause and Esc to reset.';
  let current, point, width, height, topic;
  let open = false;
  let touch = matchMedia('(pointer:coarse)').matches;
  // The touch hints retain the movement and colour cues of the mouse guide.
  const icons = [...guide.querySelectorAll('svg')];
  const mouseIcons = icons.map(icon=>icon.innerHTML);
  const touchIcons = [
    '<circle cx="12" cy="16" r="10"/><circle class="press" cx="12" cy="16" r="4"/>',
    '<circle cx="12" cy="16" r="10"/><path d="M12 9v7l4 2"/><circle class="press" cx="12" cy="16" r="2"/>',
    '<path d="M1 16h22M5 12l-4 4 4 4m14-8 4 4-4 4M12 5v22m-4-18 4-4 4 4m-8 14 4 4 4-4"/>'
  ];
  function input(e){
    const value=e.pointerType==='touch';
    if(touch===value)return;
    touch=value;
    translate();
  }
  let zh = false;
  function setTopic(value) {
    topic = value;
    status.textContent = topic ? (zh ? topic.zh : topic.en) : '';
  }
  function translate() {
    const locale = zh ? 'zh-CN' : 'en';
    document.documentElement.lang = hud.lang = tip.lang = locale;
    document.title = zh ? '三维整机 · MechAtlas' : '3D Machine · MechAtlas';
    canvas.setAttribute('aria-label', zh ? chineseControls : englishControls);
    button.setAttribute('aria-label', zh ? '鼠标操作指南' : 'Mouse controls');
    labels[1].textContent = zh ? '右键进入对应模块' : 'Right-click to open the module';
    labels[2].textContent = zh ? '按住中键拖动，旋转视角' : 'Drag with the middle button to rotate';
    if(touch){
      canvas.setAttribute('aria-label',zh?'三维加工线。轻点拆装，长按进入模块，拖动旋转。':'3D machining line. Tap to disassemble or reassemble, hold to open the module, and drag to rotate.');
      button.setAttribute('aria-label',zh?'触摸操作指南':'Touch controls');
      labels[1].textContent=zh?'长按进入对应模块':'Hold to open the module';
      labels[2].textContent=zh?'拖动旋转视角':'Drag to rotate';
    }
    icons.forEach((icon,i)=>{icon.innerHTML=touch?touchIcons[i]:mouseIcons[i]});
    setOpen(open);
    setTopic(topic);
    if (current) describe(current, point, true);
  }
  function setOpen(value) {
    open = value;
    if(touch){
      labels[0].textContent=zh?(open?'轻点合拢零件':'轻点拆解零件'):(open?'Tap to reassemble':'Tap to disassemble');
      return;
    }
    labels[0].textContent = zh ? (open ? '左键合拢零件' : '左键拆解零件')
      : (open ? 'Left-click to reassemble' : 'Left-click to disassemble');
  }
  function showGuide(show) {
    guide.classList.toggle('visible', show);
    button.setAttribute('aria-expanded', String(show));
  }
  function describe(part, position, refresh = false) {
    if (!part) {
      tip.classList.remove('visible');
      canvas.removeAttribute('aria-describedby');
      current = null;
      return;
    }
    point = position;
    if (part !== current || refresh) {
      current = part;
      tip.firstElementChild.textContent = zh ? part.zhName : part.name;
      tip.lastElementChild.textContent = zh ? part.zhDetail : part.detail;
      width = tip.offsetWidth;
      height = tip.offsetHeight;
      tip.classList.add('visible');
      canvas.setAttribute('aria-describedby', tip.id);
    }
    const left = point.x > width + 32 && (point.x < innerWidth / 2 || point.x + width + 32 > innerWidth);
    const x = left ? point.x - width - 19 : point.x + 19;
    const y = point.y > height + 28 ? point.y - height - 14 : point.y + 20;
    tip.style.transform = 'translate(' + Math.max(12, Math.min(innerWidth-width-12, Math.round(x))) + 'px,' +
      Math.max(12, Math.min(innerHeight - height - 12, Math.round(y))) + 'px)';
  }
  hud.hidden = false;
  window.MechNav.onLanguage(lang => {
    zh = lang === 'zh-CN';
    translate();
  });
  for(const target of [button,canvas])target.addEventListener('pointerdown',input);
  button.addEventListener('pointerenter', e => {
    if (e.pointerType === 'touch') return;
    input(e);
    showGuide(true);
  });
  button.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'touch') showGuide(false);
  });
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) showGuide(true);
  });
  button.addEventListener('blur', () => showGuide(false));
  button.addEventListener('click', e => {
    // A mouse click during hover must not pin or toggle the guide.
    if (touch || !e.detail) showGuide(!guide.classList.contains('visible'));
  });
  button.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      showGuide(false);
      canvas.focus();
    }
  });
  return {describe, setOpen, setTopic, dismiss: () => showGuide(false)};
}
