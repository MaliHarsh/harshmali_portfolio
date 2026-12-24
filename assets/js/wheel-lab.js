(function lab(){
  'use strict';
  const el=document.querySelector('.rw');
  if(!el||!window.WheelKit?.electrics)return;
  const $=q=>el.querySelector(q), all=q=>[...el.querySelectorAll(q)];
  const {mesh,mechanical,electrics,viewer,mix,lerp,add,mv,rz,rx,ry,I}=WheelKit;
  const {descriptions,palette}=electrics;
  const canvas=$('canvas'),view=viewer(canvas),marks=$('.rw-callouts');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const popup=document.querySelector('.rw-dialog'),host=el.parentNode;
  const inDocs=host.id==='wiring';
  const range=$('input'),play=$('.rw-run'),back=$('.rw-return');
  const specs={
    assembly:['01 / System','One axis of balance','The sensor measures tilt. The Arduino commands the motor to accelerate the wheel, and the frame reacts in the opposite direction. Try a disturbance or inspect a part.'],
    exploded:['02 / Mechanics','Inside the frame','Drag the slider to separate the plates along the shaft. The outer fasteners hold the plates apart so the wheel has room to spin.'],
    wiring:['03 / Electronics','Trace a connection','Choose a colored lead or a board. The sensor, controller, driver, and supply are spread out for a clear view of the pin connections.'],
    wheel:['01 / Rotor','Flywheel & hub','The motor turns the hub and the rim together. Moving mass toward the rim raises its rotational inertia. The amber mark makes the speed change easier to see.'],
    frame:['02 / Structure','Frame plates','Two plates surround the spinning wheel. Spacers keep the faces parallel, and the bottom corners share one pivot axis.'],
    motor:['03 / Actuation','DC motor','The housing stays with the frame. The shaft drives the flywheel. As the motor changes the wheel’s angular momentum, its housing applies the opposite torque to the frame.'],
    bolts:['04 / Hardware','Bolt, spacer & nut','The through-bolt clamps both plates against a spacer. The spacer sets the gap and the nut holds the joint together. This close-up separates the pieces along the bolt axis.'],
    pivot:['05 / Support','Lower pivot','The base stays still while the frame tilts about the lower pin. The wheel shaft and the pivot are parallel, so both rotations act in the same plane.'],
    imu:['01 / Sense','MPU6050','The accelerometer and gyroscope provide tilt and angular-rate information. In the working system this sensor moves with the frame. Here it sits beside the controller.'],
    uno:['02 / Control','Arduino Uno R3','The controller reads the IMU over I²C. My wiring example uses D9 for speed control and D7 and D8 for direction.'],
    driver:['03 / Drive','L298N driver','One bridge drives the DC motor. ENA receives the PWM command. IN1 and IN2 select direction. OUT1 and OUT2 connect to the motor terminals.'],
    supply:['04 / Power','Switched supply','The switched supply feeds the motor driver. The Uno uses USB power. The two circuits share a ground reference.']
  };
  const guide={
    data:'SDA carries measurements and configuration data between the sensor and controller. The animation follows one sensor reading.',
    clock:'The controller sends clock pulses on SCL to time each bit on the I²C bus.',
    pwm:'The pulse width on D9 controls the enable input for the motor bridge in this example.',
    in1:'The driver interprets IN1 together with IN2 to set the direction of the motor voltage.',
    in2:'The second direction signal works with IN1. Changing the pair changes the motor command.',
    out1:'One of two driver outputs connected to the DC motor. The voltage across both leads controls the motor.',
    out2:'The other motor terminal connects to OUT2. Both output voltages can change when the driver reverses direction.',
    imuGnd:'This return connects the sensor ground to the Uno, giving SDA and SCL a common voltage reference.',
    vcc:'The Uno supplies the sensor in this example. The VCC rating depends on the MPU6050 breakout board.',
    logicGnd:'The Uno and the L298N share a voltage reference for the PWM and direction signals. The Uno receives power over USB.',
    ground:'The negative supply lead returns to the driver ground terminal. The Uno ground connects to that same terminal.',
    power:'The switched motor supply connects to VM on the L298N. The driver switches this voltage across the motor terminals.'
  };
  const mech=['wheel','frame','motor','bolts','pivot'],boards=['imu','uno','driver','supply'];
  const pathKeys=Object.keys(descriptions);
  const labels={wheel:'Flywheel',frame:'Frame',motor:'Motor',bolts:'Fasteners',pivot:'Pivot',imu:'MPU6050',uno:'Uno R3',driver:'L298N',supply:'Supply'};
  const map={imu:['data','clock','vcc','imuGnd'],uno:['data','clock','vcc','imuGnd','pwm','in1','in2','logicGnd'],driver:['pwm','in1','in2','logicGnd','out1','out2','power','ground'],supply:['power','ground']};
  const colors=id=>'#'+palette[id].toString(16).padStart(6,'0');
  const keyNames={data:'SDA · A4',clock:'SCL · A5',pwm:'D9 · ENA',in1:'D7 · IN1',in2:'D8 · IN2',out1:'OUT1 · A',out2:'OUT2 · B',power:'VM · DC +',ground:'GND · DC −',vcc:'IMU VCC',imuGnd:'IMU GND',logicGnd:'Uno GND'};
  let mode=inDocs?'wiring':'assembly',part='',open=0,source='',frame=0,fly=null,visible=true,run=null;
  let spin=.22,tilt=0,phase=0,activeWire='',gesture=null;
  const sphere=mesh(({lathe})=>lathe(0,0,[[0,-2.3],[1.55,-1.7],[2.3,0],[1.55,1.7],[0,2.3]],0xffd05a,.2,12));
  const cam=(yaw,pitch,target,width,height)=>({yaw,pitch,target,width,height,zoom:1});
  function preset(){
    if(part==='wheel')return cam(.42,.19,[0,0,145*open],190,166);
    if(part==='bolts')return cam(1.96,.34,[77,0,16],126,71);
    if(part==='frame')return cam(.5,.2,[0,-5,0],275,237);
    if(part==='motor')return cam(-1.09,.4,[0,0,-25],92,66);
    if(part==='pivot')return cam(-.5,.31,[0,-109,0],163,103);
    if(part==='uno')return cam(-.14,.36,[213,38,6],123,95);
    if(part==='imu')return cam(.27,.4,[122,46,6],49,39);
    if(part==='driver')return cam(-.36,.39,[157,-62,9],110,101);
    if(part==='supply')return cam(.32,.23,[248,-70,8],90,68);
    if(mode==='wiring'){
      if(['data','clock','vcc','imuGnd'].includes(part))return cam(-.04,.27,[175,27,7],228,134);
      if(part==='logicGnd')return cam(-.12,.32,[184,-46,6],170,164);
      if(['power','ground'].includes(part))return cam(-.1,.24,[196,-82,6],207,125);
      if(['out1','out2'].includes(part))return cam(-.13,.34,[108,-64,0],201,104);
      if(['pwm','in1','in2'].includes(part))return cam(-.09,.19,[212,-13,0],230,265);
      return cam(-.14,.26,[165,-16,0],325,270);
    }
    if(mode==='exploded')return cam(mix(.42,.8,open),.2,[0,mix(-17,-4,open),145*open],mix(308,432,open),288);
    return cam(-.34,.19,[98,-17,0],459,285);
  }
  let camera=preset();
  function refresh(){if(visible&&!frame)frame=requestAnimationFrame(tick);}
  function transition(next,fromOpen){
    if(reduce.matches){camera=next;fly=null;}
    else {
      const delta=(next.yaw-camera.yaw);
      fly={start:performance.now(),a:{...camera,yaw:next.yaw-Math.atan2(Math.sin(delta),Math.cos(delta))},b:next,from:fromOpen,to:open};
    }
    refresh();
  }
  function drawPanel(){
    const wire=!!descriptions[part];
    const [tag,title,note]=wire?['03 / Wiring',descriptions[part][0],guide[part]]:specs[part||mode];
    $('.rw-copy .meta').textContent=tag;
    $('.rw-copy h2').textContent=title;
    $('.rw-copy p').textContent=note;
    const set=$('.rw-selections');
    const itemButton=id=>`<button data-piece="${id}" aria-pressed="${id===part}">${labels[id]}<span aria-hidden="true">↗</span></button>`;
    const lineButton=id=>`<button data-piece="${id}" aria-pressed="${id===part}"><i style="background:${colors(id)}"></i>${keyNames[id]}</button>`;
    const section=(caption,arr,fn)=>`<div class="rw-group"><strong>${caption}</strong><div>${arr.map(fn).join('')}</div></div>`;
    const split=mode==='wiring';
    let body='';
    if(!split){
      body+=section('Mechanism',mech,itemButton);
      if(mode==='assembly')body+=section('Electronics',boards,itemButton);
      if(part==='motor')body+='<button class="rw-bridge" data-piece="out1">Trace the motor leads ↗</button>';
    }else{
      if(wire){
        const [,a,b]=descriptions[part];
        body+=`<div class="rw-route"><i style="background:${colors(part)}"></i>${a}<span>↔</span>${b}</div>`;
      }
      if(!part)body+=section('Boards & supply',boards,itemButton);
      body+=section('Trace a wire',map[part]||pathKeys,lineButton);
    }
    const focusKey=set.contains(document.activeElement)?document.activeElement.dataset.piece:'';
    set.innerHTML=body;
    if(focusKey){
      const next=set.querySelector('[data-piece="'+focusKey+'"]')||(part?back:$('.rw-modes [aria-pressed=true]'));
      next.hidden=false;next.focus({preventScroll:true});
    }
    all('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===mode)));
    $('.rw-separate').hidden=!!part||split;
    $('.rw-print').hidden=!split||!!part;
    back.hidden=!part;
    back.textContent=split?'← All wiring':'← All parts';
    range.value=open*100;
    play.hidden=!!part&&!wire&&!['wheel','motor','pivot','frame'].includes(part)&&!split;
    const name=wire?'Trace lead':split?(part?'Follow a lead':'Trace signals'):part==='motor'?'View leads':part==='frame'?'Rotate frame':open>0||part==='wheel'?'Spin wheel':'Test balance';
    play.querySelector('span').textContent=name;
    play.dataset.title=name;
    $('.rw-caption').textContent=part?'Drag to rotate · Zoom for detail':'Drag to rotate · Select a part';
    if(!reduce.matches) $('.rw-copy').animate?.([{opacity:.2,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:300});
  }
  function stop(){
    run=null;tilt=0;activeWire='';
    play.classList.remove('playing');
    if(play.dataset.title)play.querySelector('span').textContent=play.dataset.title;
  }
  function select(id,animate=true){
    const prev=open;
    stop();
    if(['assembly','exploded','wiring'].includes(id)){
      mode=id;part='';source='';
      open=id==='exploded'?1:0;
    }else if(specs[id]||descriptions[id]){
      if(!part || mode==='wiring'&&mech.includes(id))source=mode;
      part=id;
      if(mech.includes(id))mode='exploded';
      else mode='wiring';
      open=part==='wheel'?1:0;
    }else return;
    if(animate)transition(preset(),prev);
    else {fly=null;camera=preset();refresh();}
    drawPanel();
  }
  function highlight(){
    return descriptions[part]?part:activeWire;
  }
  // The callouts are screen-size labels, anchored to actual model coordinates.
  let oldKey='';
  function annotations(pins){
    const key=pins.map(p=>p.slice(0,2).join('|')).join(';');
    if(key!==oldKey){
      marks.innerHTML='';
      for(const [id,name] of pins){
        const node=document.createElement(id?'button':'span');
        if(id){node.dataset.piece=id;node.setAttribute('aria-label','Inspect '+name);}
        node.className='rw-pin';
        node.textContent=name;
        node.innerHTML+='<i></i><b></b>';
        marks.append(node);
      }
      oldKey=key;
    }
    marks.hidden=!!(gesture||fly);
    if(marks.hidden)return;
    const W=canvas.clientWidth,H=canvas.clientHeight;
    const small=W<520;
    const placed=[];
    pins.forEach(([,name,p,dx,dy],i)=>{
      const node=marks.children[i];
      const [x,y]=view.project(p);
      node.hidden=x<0||y<0||x>W||y>H;
      if(node.hidden)return;
      const w=node.offsetWidth,h=node.offsetHeight,k=small?.66:1;
      let u=Math.max(w/2+6,Math.min(W-w/2-6,x+dx*k)),v=Math.max(h/2+6,Math.min(H-h/2-8,y+dy*k));
      if(u>W-80&&v<104)v=109;
      if(small&&u<w/2+95&&v>H-34)v=H-49;
      const overlaps=y=>placed.some(q=>Math.abs(u-q[0])<(w+q[2])/2+3&&Math.abs(y-q[1])<h+4);
      for(let n=1;n<=6&&overlaps(v);n++){
        const next=v+(v>H/2?-1:1)*(h+5);
        if(next<=h/2||next>=H-h/2)break;
        v=next;
      }
      placed.push([u,v,w]);
      node.style.cssText=`left:${u}px;top:${v}px;--dx:${x-u}px;--dy:${y-v}px;--length:${Math.hypot(y-v,x-u)}px;--angle:${Math.atan2(y-v,x-u)}rad`;
    });
  }
  function draw(busy){
    if(!canvas.clientWidth)return;
    const bench=mode==='wiring';
    const separation=fly?fly.sep:open;
    const wire=highlight();
    let items=bench?[]:mechanical.pose(tilt,spin,separation);
    const pins=[];
    const pin=(id,p,dx,dy,name=labels[id])=>pins.push([id,name,p,dx,dy]);
    if(bench||mode==='assembly'){
      const electric=electrics.scene(bench,tilt);
      for(const c of electric){
        const faded=c.path&&wire&&wire!==c.id;
        const focused=boards.includes(part);
        const dim=focused?c.id!==part&&!map[part].includes(c.id):false;
        items.push({...c,fade:faded ? .83 : dim ? .71 : wire&&!c.path ? .28 : 0});
        if(c.path&&c.id===wire&&run){
          items.push({id:wire,geo:sphere,pos:c.sample(phase)});
        }
      }
      if(bench){
        if(wire){
          const route=electric.filter(c=>c.path&&c.id===wire).at(-1);
          const [,a,b]=descriptions[wire];
          const out=wire.startsWith('out');
          const power=['power','ground','logicGnd'].includes(wire);
          const A=route.path[0],B=route.path.at(-1);
          pin('',A,out?68:power?10:A[0]<B[0]?-64:-42,out?34:power?39:-56,a);
          pin('',B,out?-59:-46,out?-42:48,b);
        }else if(!part){
          pin('imu',[122,46,3],-60,-54);
          pin('uno',[213,38,5],-53,-56);
          pin('driver',[157,-63,3],-78,60);
          pin('supply',[248,-70,12],35,64);
          pin('motor',[78,-62,10],-41,-57);
        }else{
          const calls={
            uno:[['D9 · D8 · D7','D8',0,-57],['A4 · A5','A4',-3,52],['VCC · GND','G1',-22,52]],
            imu:[['VCC · GND','GND',-32,48],['SCL · SDA','SDA',57,54]],
            driver:[['OUT1 · OUT2','OUT1',-24,-60],['ENA · IN1 · IN2','IN1',34,49],['VM · GND','VM',-26,49]],
            supply:[['DC +','pos',-38,46],['DC −','neg',38,46]]
          }[part];
          for(const [name,key,x,y] of calls)pin('',add(electrics.boards[part],electrics.pins[part][key]),x,y,name);
        }
      }else{
        pin('wheel',[26,49,4],-121,-52);
        pin('pivot',[0,-93,28],-87,3);
        pin('imu',[122,46,5],-30,-72);
        pin('uno',[213,38,4],-40,-78);
        pin('driver',[157,-62,5],-67,57);
      }
    }else if(part==='bolts'){
      items=items.filter(o=>o.id==='bolts'&&o.pos[0]===77);
      items[0].pos[2]=-7;items[1].pos[2]=62;items[2].pos[2]=62;
      items[3].pos[2]=-31;
      pin('',[77,0,-33],-8,-55,'Hex nut');
      pin('',[77,0,-7],0,60,'Spacer');
      pin('',[77,0,39],10,-57,'Through-bolt');
    }else if(part==='wheel'){
      items=items.filter(o=>o.id==='wheel');
      pin('',[0,0,145],68,-47,'Hub');pin('',[-51,32,145],-54,-49,'Rim');
    }else if(part==='motor'){
      items=items.filter(o=>o.id==='motor');
      pin('',[0,0,7],-10,-56,'Shaft');
      pin('',[9,0,-58],12,59,'Leads');
    }else if(part==='pivot'){
      items=items.filter(o=>['frame','pivot','bolts'].includes(o.id));
      pin('',[0,-93,27],-35,-54,'Pivot pin');pin('',[39,-123,40],61,48,'Fixed base');
    }else if(part==='frame'){
      items=items.filter(o=>['frame','bolts'].includes(o.id));
      pin('bolts',[77,0,22],1,55);
    }else{
      pin('motor',[-11,8,-45],-27,-65);
      pin('wheel',[22,50,145*separation],45,-50);
      pin('frame',[44,-46,19+290*separation],33,41);
      if(canvas.clientWidth>500)pin('bolts',[-77,0,22+300*separation],-37,54);
    }
    view.render(items,camera,busy);
    const shadow=$('.rw-shadow');
    shadow.hidden=!items.some(o=>o.id==='pivot')||camera.pitch<0;
    if(!shadow.hidden){
      const [x,y]=view.project([0,-137,0]);
      shadow.style.cssText=`left:${x}px;top:${y}px;width:${165*view.scale}px;height:${34*view.scale}px`;
    }
    annotations(pins);
  }
  // Illustrative linearized inverted-pendulum response. Paired opposite
  // disturbances cancel the net wheel momentum over the demonstration.
  function pulse(t){
    if(t<=0)return [0,0];
    const k=3.8,a=1.12,b=5.2,e=Math.exp(-k*t);
    const lean=a*t*e,integral=a*(t*(1+e)-2*(1-e)/k)/(k*k);
    return [lean,10*(b*integral-lean+a*t)];
  }
  function tick(now){
    frame=0;
    if(!visible)return;
    if(fly){
      const f=Math.min(1,Math.max(0,(now-fly.start)/680));
      const t=f*f*(3-2*f),{a,b}=fly;
      fly.sep=mix(fly.from,fly.to,t);
      camera={target:lerp(a.target,b.target,t)};
      for(const key of ['yaw','pitch','width','height','zoom'])camera[key]=mix(a[key],b[key],t);
      if(f>=1)fly=null;
    }
    if(run){
      const t=Math.max(0,(now-run.start)/1000);
      if(run.type==='trace'){
        const list=run.list;
        const i=Math.floor(t/1.4);
        if(i>=list.length){stop();$('.rw-caption').textContent='Drag to rotate · Select a part';}
        else{
          activeWire=list[i];phase=(t%1.4)/1.4;
          const [,a,b]=descriptions[activeWire];
          $('.rw-caption').textContent=a+' ↔ '+b;
        }
      }else if(run.type==='turn'){
        camera.yaw=run.origin+Math.min(t/4,1)*Math.PI*2;
        if(t>=4)stop();
      }else if(run.type==='spin'){
        spin=run.origin+12*(1-Math.exp(-1.45*t));if(t>=4)stop();
      }else{
        const [a,b]=pulse(t),[c,d]=pulse(t-2.25);
        tilt=a-c;spin=run.origin+b-d;
        $('.rw-caption').textContent='Illustrative tilt   '+(tilt*180/Math.PI).toFixed(1)+'°';
        if(t>=5.3){stop();$('.rw-caption').textContent='Upright · 0.0°';}
      }
    }
    draw(!!(fly||run||gesture));
    if(fly||run)refresh();
  }
  play.addEventListener('click',()=>{
    if(run){stop();$('.rw-caption').textContent='Drag to rotate · Select a part';refresh();return;}
    if(part==='motor'){select('out1');return;}
    const trace=mode==='wiring';
    if(trace&&boards.includes(part)){
      const first=map[part][0];select(first);
    }
    const type=trace?'trace':part==='frame'?'turn':open||part==='wheel'?'spin':'balance';
    const list=descriptions[part]?[part,part]:map[part]||pathKeys;
    run={start:performance.now(),type,origin:type==='turn'?camera.yaw:spin,list};
    play.querySelector('span').textContent='Stop';
    play.classList.add('playing');
    refresh();
  });
  all('[data-scene]').forEach(b=>b.addEventListener('click',()=>select(b.dataset.scene)));
  el.addEventListener('click',e=>{
    const b=e.target.closest('[data-piece]');
    if(!b)return;
    const id=b.dataset.piece;
    if(id===part)select(mode);else select(id);
    if(canvas.getBoundingClientRect().top<65){
      const behavior=reduce.matches?'instant':'smooth';
      if(popup.open)popup.scrollTo({top:0,behavior});
      else el.scrollIntoView({block:'start',behavior});
    }
  });
  back.addEventListener('click',()=>select(mode==='wiring'?'wiring':source||'exploded'));
  function reset(){select(inDocs?'wiring':'assembly');}
  $('.rw-reset').addEventListener('click',reset);
  range.addEventListener('input',()=>{
    const newOpen=range.valueAsNumber/100;
    if(run)stop();
    const changed=!!open!==!!newOpen;
    fly=null;open=newOpen;
    if(mode==='assembly'&&open>0)mode='exploded';
    if(changed)drawPanel();
    camera=preset();refresh();
  });
  function interrupt(){
    if(fly){fly=null;camera=preset();}
    if(run?.type==='turn')stop();
  }
  function zoom(factor){
    interrupt();camera.zoom=Math.max(.55,Math.min(3.5,camera.zoom*factor));refresh();
  }
  all('.rw-zoom button').forEach((b,i)=>b.addEventListener('click',()=>zoom(i?1/1.22:1.22)));
  const pointers=new Map();
  const distance=()=>{
    const a=[...pointers.values()];
    return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);
  };
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    interrupt();
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if(pointers.size===1)gesture={x:e.clientX,y:e.clientY,yaw:camera.yaw,pitch:camera.pitch,moved:false};
    if(pointers.size===2){gesture.moved=true;gesture.pinch=distance();gesture.zoom=camera.zoom;}
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)||!gesture)return;
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if(pointers.size===2){camera.zoom=Math.min(3.5,Math.max(.55,gesture.zoom*distance()/Math.max(1,gesture.pinch)));}
    else if(!gesture.pinch){
      const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
      if(Math.hypot(dx,dy)<4&&!gesture.moved)return;
      gesture.moved=true;
      camera.yaw=gesture.yaw+dx*.009;
      camera.pitch=Math.max(-1.4,Math.min(1.4,gesture.pitch+dy*.008));
    }
    refresh();
  });
  function finish(e){
    pointers.delete(e.pointerId);
    if(!gesture||pointers.size)return;
    if(e.type==='pointerup'&&!gesture.moved){
      const rect=canvas.getBoundingClientRect();
      const id=view.pick(e.clientX-rect.left,e.clientY-rect.top);
      if(id&&id!==part)select(id);
    }
    gesture=null;refresh();
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,finish);
  canvas.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&document.activeElement!==canvas&&!popup.open)return;
    e.preventDefault();zoom(Math.exp(-e.deltaY*.0018));
  },{passive:false});
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','+','=','-','Home','Escape'].includes(e.key))return;
    e.preventDefault();interrupt();
    if(e.key==='Home')reset();
    if(e.key==='Escape')popup.open?popup.close():select(mode);
    if(e.key==='+'||e.key==='=')zoom(1.2);
    if(e.key==='-')zoom(1/1.2);
    if(e.key==='ArrowRight')camera.yaw+=.15;
    if(e.key==='ArrowLeft')camera.yaw-=.15;
    if(e.key==='ArrowUp')camera.pitch=Math.max(-1.4,camera.pitch-.13);
    if(e.key==='ArrowDown')camera.pitch=Math.min(1.4,camera.pitch+.13);
    refresh();
  });
  const bigger=$('.rw-larger');
  function expand(on){
    const label=on?'Close expanded viewer':'Expand viewer';
    bigger.setAttribute('aria-label',label);bigger.title=label;
    if(on){popup.append(el);popup.showModal();}
    else host.insertBefore(el,popup);
    bigger.focus({preventScroll:true});refresh();
  }
  bigger.addEventListener('click',()=>popup.open?popup.close():expand(true));
  popup.addEventListener('close',()=>expand(false));
  popup.addEventListener('click',e=>{if(e.target===popup)popup.close();});
  el.hidden=false;
  const deepLink=()=>{
    const id=location.hash.slice(1);
    if(!inDocs&&(Object.hasOwn(specs,id)||Object.hasOwn(descriptions,id))){
      select(id,false);
      el.scrollIntoView({block:'start',behavior:'instant'});
    }else select(mode,false);
  };
  deepLink();
  window.addEventListener('hashchange',deepLink);
  new ResizeObserver(refresh).observe(canvas);
  if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)refresh();
    else if(run){stop();$('.rw-caption').textContent='Drag to rotate · Select a part';}
  }).observe(canvas);
  window.addEventListener('pagehide',()=>{if(popup.open)popup.close();stop();});
})();
