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
  // Orthographic projection of a simplified, separable assembly.
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i*360/n,i)).join('');
  const radial = (n,shape) => repeat(n,a=>`<g transform="rotate(${a})">${shape}</g>`);
  const extrude = (id,depth,fill,side) =>
    `<g fill="${side}">${Array.from({length:depth},(_,i)=>`<use href="#${id}" x="${i-depth}" y="${(i-depth)*.46}"/>`).join('')}</g>
     <use href="#${id}" fill="${fill}" stroke="#9ecfff" stroke-width="1.1" stroke-linejoin="round"/>`;
  const cutout = 'M11 -88 Q11 -96 18 -94 Q70 -85 93 -21 Q95 -12 87 -12 L32 -12 Q14 -12 11 -33Z';
  const frame = 'M-10 -145 Q0 -155 10 -145 L145 -10 Q155 0 145 10 L10 145 Q0 155 -10 145 L-145 10 Q-155 0 -145 -10Z';
  const cornerCuts = [0,1,2,3].map((n)=>{
    const nums = cutout.split(/(-?\d+)\s+(-?\d+)/g);
    for(let j=1;j<nums.length;j+=3){
      const x = Number(nums[j]), y = Number(nums[j+1]);
      const [u,v] = [[x,y],[-y,x],[-x,-y],[y,-x]][n];
      nums[j] = `${u} `;nums[j+1] = v;
    }
    return nums.join('');
  }).join(' ');
  const bolt = '<use href="#axle-nut" y="-119"/>';
  const rotor = `<circle r="104" fill="none" stroke-width="23"/>
    <circle r="22"/>${radial(8,'<path d="M-11 -14 -6 -85 -12 -98H12L6 -85 11 -14Z"/>')}`;
  stage.innerHTML = `<svg viewBox="0 0 670 465" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="anodized" x2="90%" y2="94%"><stop stop-color="#78c7ff"/><stop offset=".42" stop-color="#207fe1"/><stop offset=".8" stop-color="#0753ad"/><stop offset="1" stop-color="#073d86"/></linearGradient>
      <linearGradient id="steel" x2=".12" y2="1"><stop stop-color="#587797"/><stop offset=".23" stop-color="#c4d7e5"/><stop offset=".49" stop-color="#fcfeff"/><stop offset=".75" stop-color="#92adc9"/><stop offset="1" stop-color="#506a84"/></linearGradient>
      <linearGradient id="midnight" x2="1" y2="1"><stop stop-color="#395d89"/><stop offset=".65" stop-color="#0b2b52"/><stop offset="1" stop-color="#021736"/></linearGradient>
      <radialGradient id="shade"><stop stop-color="#00244b" stop-opacity=".25"/><stop offset="1" stop-color="#00244b" stop-opacity="0"/></radialGradient>
      <g id="axle-nut"><circle r="9" fill="#05244c" stroke="#80b8eb"/><circle r="6.2" fill="url(#steel)"/><path d="M-3.5 0-1.75-3h3.5L3.5 0 1.75 3h-3.5Z" fill="#06244c"/></g>
      <path id="plate" fill-rule="evenodd" d="${frame} ${cornerCuts}"/>
      <g id="side-frame">${extrude('plate',11,'url(#anodized)','#06326b')}${radial(4,bolt)}
        <circle r="19" fill="#0b3c83" stroke="#6cb0ee"/><circle r="14" fill="url(#steel)"/><use href="#axle-nut"/>
      </g>
      <g id="disk">${rotor}</g>
    </defs>
    <g fill="none" stroke="#91afd0" opacity=".67">
      <circle cx="335" cy="203" r="171" stroke-dasharray="2 6"/>
      <circle cx="335" cy="203" r="184" stroke-dasharray="45 30 1 11 1 11"/>
      <path d="M32 122 638 284M335 7V406" stroke-dasharray="9 6 2 6"/>
      <g transform="translate(335,203)">${repeat(60,(a,i)=>`<path transform="rotate(${a})" d="M0 -179v${i%5===0?11:5}"/>`)}</g>
    </g>
    <g id="wheel-support">
      <ellipse rx="168" ry="25" cy="230" fill="url(#shade)"/>
      <path d="M-97 196V213A97 22 0 1 0 97 213V196" fill="url(#steel)" stroke="#728bad"/>
      <ellipse rx="97" ry="22" cy="196" stroke="#7f9ab4" fill="#d7e5f1"/>
      <path d="M-66 188L-14 149Q0 133 14 149L74 192V203L-66 198Z" fill="#082e60"/>
      <path d="M-66 188L-14 149Q0 133 14 149L68 191Z" fill="url(#anodized)" stroke="#83baf1"/>
      <path d="M-40 183 -9 162 -10 183Z M12 163 42 185 12 184Z" fill="#b6d1ed"/>
      <use href="#axle-nut" y="154"/>
    </g>
    <g id="rear">
      <use href="#side-frame"/>
      <path d="M-30 -34H30L38 24 24 34H-25L-38 18Z" fill="url(#midnight)" stroke="#b4dbff"/>
      <circle r="25" fill="url(#steel)"/><circle r="19" fill="#123963"/>
      ${radial(4,'<use href="#axle-nut" y="-29" transform="scale(.69)"/>')}
    </g>
    <g id="axis">
      <path stroke="#759cc5" stroke-dasharray="6 6" stroke-width="1.4" fill="none"/>
      <path d="M0 -6H48V6H0Z" fill="url(#steel)" stroke="#47678b"/>
      <ellipse rx="4" ry="6" cx="48" fill="#b4cbdf" stroke="#47678b"/>
    </g>
    <g transform="matrix(.79 -.18 0 .97 335 203)">
      <g id="spin">
        <use href="#disk" x="-9" y="-4" fill="#011630" stroke="#011630"/>
        <use href="#disk" x="-5" y="-2" fill="#0e2f5b" stroke="#0e2f5b"/>
        <use href="#disk" fill="url(#midnight)" stroke="url(#midnight)"/>
        <circle r="115" fill="none" stroke="#629cd3" stroke-width="1.6"/>
        <circle r="92" fill="none" stroke="#608abb" stroke-width="1.4"/>
        ${radial(32,'<circle cy="-104" r="5.6" fill="#b9d5ed" stroke="#02172c" stroke-width="2"/><path d="M-4 -105q2-6 8-1" stroke="#719bc9" stroke-width="2" fill="none"/>')}
        <circle r="20" fill="url(#steel)"/><circle r="12" fill="#001e44"/><use href="#axle-nut"/>
        <circle cy="-104" r="6.2" fill="#ffac35" stroke="#fece84" stroke-width="1.6"/>
        <path d="M-7 -86H7L0 -74Z" fill="#ffb536"/>
      </g>
    </g>
    <use id="front" href="#side-frame"/>
    <g id="callouts" font-family="monospace" font-size="13" fill="#244e76">
      <path d="M347 99L390 34H469M160 158L111 88H27M539 314L572 367H635" fill="none" stroke="#5b87b5" stroke-width="1.35"/>
      <g fill="#fff" stroke="#005eb8" stroke-width="2"><circle cx="347" cy="99" r="4"/><circle cx="160" cy="158" r="4"/><circle cx="539" cy="314" r="4"/></g>
    </g>
  </svg>`;
  const rear = $('#rear'), front = $('#front'), foot = $('#wheel-support');
  const axis = $('#axis'), rotorGroup = $('#spin'), labels = $('#callouts');
  const parts=$('.part-labels'), note=$('#part-note');
  const triggers=[...parts.querySelectorAll('[data-part]')];
  const details={
    motor:['Motor and driver','The Arduino reads the tilt sensor and tells the motor driver which way to accelerate the wheel.','Trace the wiring','reaction-wheel-docs.html#wiring'],
    wheel:['Flywheel','Mass near the rim increases rotational inertia. When the wheel speeds up, the frame feels a torque in the opposite direction.','See how it balances','reaction-wheel.html'],
    frame:['Pivoting frame','The frame holds the motor and wheel above the pivot. Its angle is the quantity I’m trying to control.','Rotate the frame in 3D','reaction-wheel-docs.html#cad']
  };
  let activePart;
  function closeNote(returnFocus=false){
    note.hidden=true;
    if(!activePart) return;
    activePart.setAttribute('aria-expanded','false');
    if(returnFocus) activePart.focus({preventScroll:true});
    activePart=null;
    delete stage.dataset.inspect;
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
      if(key==='wheel') coast(.9);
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
  function separate(t){
    parts.hidden=t<.95;
    if(parts.hidden) closeNote();
    const dx=30+145*t, dy=dx*.267;
    const rx=335-dx, ry=203-dy;
    rear.setAttribute('transform',`matrix(.79 -.18 0 .97 ${rx} ${ry})`);
    front.setAttribute('transform',`matrix(.79 -.18 0 .97 ${335+dx} ${203+dy})`);
    foot.setAttribute('transform',`translate(${rx} ${ry})`);
    axis.setAttribute('transform',`translate(${rx} ${ry}) rotate(14.95)`);
    axis.querySelector('path').setAttribute('d',`M0 0H${dx*2.071}`);
    labels.style.opacity = Math.max(0,(t-.72)/.28);
    spread.value = Math.round(t*100);
    spread.style.setProperty('--fill', spread.value+'%');
  }
  let angle=0, spinFrame, separationFrame, drag;
  function spin(a){
    angle=(a+360*10)%360;
    rotorGroup.setAttribute('transform',`rotate(${angle})`);
    stage.setAttribute('aria-valuenow',Math.floor(angle));
  }
  function moveTo(amount, intro=false) {
    cancelAnimationFrame(separationFrame);
    const from=Number(spread.value)/100;
    if (motion.matches) return separate(amount);
    const start=performance.now();
    function frame(now){
      const t=Math.max(0, Math.min(1,(now-start)/(intro ? 1250 : 620)));
      separate(from+(amount-from)*(1-(1-t)**3));
      if (intro && !drag) spin(150*(1-(1-t)**3));
      if (t<1) separationFrame=requestAnimationFrame(frame);
    }
    separationFrame=requestAnimationFrame(frame);
  }
  function coast(speed){
    let t=performance.now();
    function tick(now){
      const dt=Math.max(1,Math.min(35, now-t));
      t=now;
      speed*=Math.exp(-dt/380);
      spin(angle+speed*dt);
      if (Math.abs(speed)>.005) spinFrame=requestAnimationFrame(tick);
    }
    cancelAnimationFrame(spinFrame);
    if (!motion.matches) spinFrame=requestAnimationFrame(tick);
  }
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    cancelAnimationFrame(separationFrame);
    cancelAnimationFrame(spinFrame);
    stage.setPointerCapture(e.pointerId);
    drag={x:e.clientX,at:e.timeStamp,v:0,moved:false};
  });
  stage.addEventListener('pointermove',e=>{
    if(!drag || !stage.hasPointerCapture(e.pointerId)) return;
    const delta=(e.clientX-drag.x)*.96;
    drag.v=Math.max(-1.5,Math.min(1.5,delta/Math.max(10,e.timeStamp-drag.at)));
    drag.at=e.timeStamp;drag.x=e.clientX;
    if(Math.abs(delta)>.5) drag.moved=true;
    spin(angle+delta);
  });
  stage.addEventListener('pointerup',e=>{
    if(!drag) return;
    if(!drag.moved){spin(angle+15); coast(.65);}
    else if(e.timeStamp-drag.at<90) coast(drag.v);
    drag=null;
  });
  stage.addEventListener('lostpointercapture',()=>{drag=null;});
  stage.addEventListener('keydown', e=>{
    const d = {ArrowLeft:-15,ArrowRight:15,ArrowDown:-15,ArrowUp:15,Home:-angle,End:359-angle}[e.key];
    if(d===undefined) return;
    e.preventDefault();
    cancelAnimationFrame(spinFrame);
    cancelAnimationFrame(separationFrame);
    spin(angle+d);
  });
  spread.addEventListener('input',()=>{cancelAnimationFrame(separationFrame);separate(Number(spread.value)/100);});
  document.querySelectorAll('[data-amount]').forEach(b=>b.addEventListener('click',()=>moveTo(Number(b.dataset.amount)/100)));
  const how=$('.model-detail');
  $('.model-info').addEventListener('click',()=>how.showModal());
  how.querySelector('.close').addEventListener('click',()=>how.close());
  how.addEventListener('click',e=>{if(e.target===how)how.close();});
  window.addEventListener('pagehide',()=>{if(how.open)how.close();});
  model.hidden=false;
  photos.hidden=true;
  switcher('.feature-switch', i=>{
    closeNote();
    model.hidden=i!==0;
    photos.hidden=i===0;
    if(!motion.matches) (i?photos:model).animate([{opacity:.1,scale:.98},{opacity:1,scale:1}],{duration:300});
  });
  separate(0);
  moveTo(1,true);
})();
