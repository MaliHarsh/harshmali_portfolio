(function home(){
  'use strict';
  const $ = q => document.querySelector(q);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function switcher(selector, apply){
    const group = $(selector);
    const buttons = [...group.querySelectorAll('button')];
    group.hidden = false;
    buttons.forEach((btn,i) => btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-pressed') === 'true') return;
      buttons.forEach((b,j) => b.setAttribute('aria-pressed', String(i===j)));
      apply(i);
    }));
  }
  switcher('.work-switch', index => {
    const gallery = $('.work-gallery');
    gallery.classList.toggle('list-view', index===1);
    if (!motion.matches) {
      [...gallery.children].forEach((el,i) => el.animate(
        [{opacity:.35, translate:'0 12px'}, {opacity:1, translate:'0 0'}],
        {duration:300, delay:40*i, easing:'ease-out',fill:'backwards'}
      ));
    }
  });

  const model = $('.mechanism');
  const stage = $('.assembly');
  const photos = $('.showcase');
  const spread = $('#spread');
  if (!window.WheelKit?.mechanical) return;
  const {viewer,mechanical,mix}=WheelKit;
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  stage.append(canvas);
  const render=viewer(canvas);
  const drawing=document.createElementNS('http://www.w3.org/2000/svg','svg');
  drawing.setAttribute('aria-hidden','true');
  drawing.setAttribute('viewBox','0 0 670 465');
  drawing.innerHTML=['motor','wheel','frame'].map(part=>
    '<g id="lead-'+part+'"><path fill="none" stroke="#6286ab" stroke-width="1.2"/><circle r="4" fill="#fff" stroke="#14568d" stroke-width="2"/></g>').join('');
  stage.append(drawing);
  const shadow=document.createElement('div');
  shadow.className='wheel-shadow';
  stage.prepend(shadow);
  let angle=0, velocity=0, open=0, lean=0, rate=0, easing=null, frame=0, drag=null, last=0;
  let visible=true;
  function draw(moving){
    if(!canvas.clientWidth || model.hidden)return;
    const focus=stage.dataset.inspect;
    const camera={yaw:mix(.31,.79,open),pitch:.212,target:[0,mix(-18,-4,open),145*open],width:mix(306,402,open),height:mix(277,284,open)};
    const scene=mechanical.pose(lean*(1-open),angle,open);
    for(const obj of scene){
      if(focus && obj.id!==focus) obj.fade=focus==='motor'?.47:.34;
    }
    render.render(scene,camera,moving);
    const w=canvas.clientWidth, h=canvas.clientHeight;
    const [sx,sy]=render.project([0,-137,0]);
    shadow.style.cssText='left:'+sx+'px;top:'+sy+'px;width:'+render.scale*166+'px;height:'+render.scale*31+'px';
    const point=(key,p,x,y)=>{
      let [u,v]=render.project(p);
      u=u*670/w;v=v*465/h;
      const node=drawing.querySelector('#lead-'+key);
      node.firstChild.setAttribute('d','M'+x+' '+y+' H'+(x+(u-x)*.45)+' L'+u+' '+v);
      node.lastChild.setAttribute('cx',u);
      node.lastChild.setAttribute('cy',v);
    };
    point('motor',[-12,9,-43],67,79);
    point('wheel',[36,48,4+145*open],429,28);
    point('frame',[51,-42,19.25+290*open],603,363);
    stage.setAttribute('aria-valuenow',Math.floor(((angle*180/Math.PI)%360+360)%360));
  }
  function refresh(){
    if(visible && !model.hidden && !frame)frame=requestAnimationFrame(update);
  }
  function separate(t){
    open=Math.max(0,Math.min(1,t));
    spread.value=Math.round(100*open);
    spread.style.setProperty('--fill',spread.value+'%');
    refresh();
  }
  function moveTo(target){
    if(motion.matches){separate(target);return;}
    easing={from:open,to:target,t:performance.now()};
    refresh();
  }
  function coast(speed){
    if(motion.matches)return;
    velocity=speed;refresh();
  }
  function update(now){
    frame=0;
    const dt=Math.max(0,Math.min(.045,(now-last)/1000));last=now;
    if(easing){
      const f=Math.min(1,Math.max(0,(now-easing.t)/840));
      separate(easing.from+(easing.to-easing.from)*f*f*(3-2*f));
      if(f===1)easing=null;
    }
    if(!drag && velocity!==0){
      const damp=Math.exp(-dt*1.64);
      angle+=velocity*(1-damp)/1.64;
      velocity*=damp;
      if(Math.abs(velocity)<.028)velocity=0;
    }
    // Only the frame reacts to a starting impulse. Its pivot stays fixed.
    if(rate||lean){
      const n=Math.max(1,Math.ceil(dt/.007));
      for(let i=0;i<n;i++){
        rate+=(-100*lean-15*rate)*dt/n;
        lean+=rate*dt/n;
      }
      if(Math.abs(lean)+Math.abs(rate)<.0008)lean=rate=0;
    }
    const moving=!!(velocity||easing||rate||drag);
    draw(moving);
    if(moving&&!drag)refresh();
  }
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    velocity=0;
    stage.setPointerCapture(e.pointerId);
    drag={x:e.clientX,t:e.timeStamp,v:0,moved:false};
  });
  stage.addEventListener('pointermove',e=>{
    if(!drag||!stage.hasPointerCapture(e.pointerId))return;
    const delta=(e.clientX-drag.x)/(render.scale*56);
    if(!delta)return;
    drag.v=Math.max(-16,Math.min(16,delta*1000/Math.max(9,e.timeStamp-drag.t)));
    drag.t=e.timeStamp;drag.x=e.clientX;
    if(Math.abs(delta)>.005)drag.moved=true;
    angle+=delta;refresh();
  });
  stage.addEventListener('pointerup',e=>{
    if(!drag)return;
    if(!drag.moved){angle+=.12;coast(9);}
    else if(e.timeStamp-drag.t<95)coast(drag.v);
    rate=-velocity*.085;
    drag=null;refresh();
  });
  stage.addEventListener('lostpointercapture',()=>{drag=null;refresh();});
  stage.addEventListener('keydown',e=>{
    const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,Home:0,End:0}[e.key];
    if(d===undefined)return;
    e.preventDefault();
    velocity=0;
    angle=d?angle+d*Math.PI/12:e.key==='End'?359*Math.PI/180:0;
    refresh();
  });
  spread.addEventListener('input',()=>{easing=null;separate(Number(spread.value)/100);});
  document.querySelectorAll('[data-amount]').forEach(b=>b.addEventListener('click',()=>moveTo(Number(b.dataset.amount)/100)));
  new ResizeObserver(refresh).observe(stage);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)refresh();
    else {cancelAnimationFrame(frame);frame=0;velocity=0;lean=rate=0;}
  }).observe(stage);
  const parts=$('.part-labels'), note=$('#part-note');
  const triggers=[...parts.querySelectorAll('[data-part]')];
  const details={
    motor:['Motor and driver','The Arduino reads the tilt sensor and tells the motor driver which way to accelerate the wheel.','Trace the wiring','reaction-wheel.html#driver'],
    wheel:['Flywheel','Mass near the rim increases rotational inertia. When the wheel speeds up, the frame feels a torque in the opposite direction.','See how it balances','reaction-wheel.html#wheel'],
    frame:['Pivoting frame','The frame holds the motor and wheel above the pivot. Its angle is the quantity I’m trying to control.','Rotate the frame in 3D','reaction-wheel.html#frame']
  };
  let activePart;
  function closeNote(returnFocus=false){
    note.hidden=true;
    if(!activePart) return;
    activePart.setAttribute('aria-expanded','false');
    if(returnFocus) activePart.focus({preventScroll:true});
    activePart=null;
    delete stage.dataset.inspect;refresh();
  }
  for(const btn of triggers){
    btn.addEventListener('click',()=>{
      const same=btn===activePart;
      closeNote();
      if(same) return;
      activePart=btn;
      const key=btn.dataset.part;
      const [name,copy,label,url]=details[key];
      $('#part-title').textContent=name;
      note.querySelector('p').textContent=copy;
      note.querySelector('a').textContent=label+' ↗';
      note.querySelector('a').href=url;
      btn.setAttribute('aria-expanded','true');
      stage.dataset.inspect=key;
      note.hidden=false;
      if(key==='wheel') coast(7);
      if(key!=='frame' && open<.65) moveTo(1);
      refresh();
      if(btn.matches(':focus-visible')) note.querySelector('button').focus({preventScroll:true});
    });
  }
  note.querySelector('button').addEventListener('click',()=>closeNote(true));
  document.addEventListener('pointerdown',e=>{
    if(activePart && !parts.contains(e.target)) closeNote();
  });
  parts.addEventListener('focusout',e=>{
    if(e.relatedTarget && !parts.contains(e.relatedTarget)) closeNote();
  });
  parts.addEventListener('keydown',e=>{
    if(e.key==='Escape' && activePart) {e.preventDefault();closeNote(true);}
  });
  const how=$('.model-detail');
  $('.model-info').addEventListener('click',()=>how.showModal());
  how.querySelector('.close').addEventListener('click',()=>how.close());
  how.addEventListener('click',e=>{if(e.target===how)how.close();});
  window.addEventListener('pagehide',()=>{if(how.open)how.close();});
  model.hidden=false;parts.hidden=false;
  photos.hidden=true;
  switcher('.feature-switch', i=>{
    closeNote();
    model.hidden=i!==0;
    photos.hidden=i===0;
    if(!motion.matches) (i?photos:model).animate([{opacity:.1,scale:.98},{opacity:1,scale:1}],{duration:300});
  });
  separate(0);
  if(!motion.matches){rate=-.81;coast(7.6);}
})();
