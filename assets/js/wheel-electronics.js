(function wheelElectronics(){
  'use strict';
  const K=window.WheelKit;
  const {mesh,mechanical,add,sub,mul,mix,lerp,mm,mv,I,ry,rz,ring}=K;
  const ink=0x202c3b,jet=0x131d29,alu=0xc3cfda,gold=0xf2c163,white=0xedf6fa;
  const boards={uno:[213,38,0],imu:[122,46,0],driver:[157,-62,0],supply:[248,-70,0]};
  const pins={
    uno:{D9:[9,29,11],D8:[12.25,29,11],D7:[17.75,29,11],A4:[35,-29,11],A5:[38.25,-29,11],VCC:[-4,-29,11],G1:[-.75,-29,11],G2:[2.5,-29,11]},
    imu:{VCC:[-10.5,-8,10],GND:[-7.5,-8,10],SCL:[-4.5,-8,10],SDA:[-1.5,-8,10]},
    driver:{ENA:[8,-27,10],IN1:[11.4,-27,10],IN2:[14.8,-27,10],VM:[-23,-32,5],GND:[-15,-32,5],OUT1:[-34,6,5],OUT2:[-34,-2,5]},
    supply:{pos:[-6,-18,7],neg:[6,-18,7]}
  };
  // Parts of the reference display have been spaced apart to expose the leads.
  function board(id,draw){
    return mesh(g=>{
      const {box,cyl,prism,lathe,at,quad}=g;
      function pcb(w,h,c){
        const x=w/2,y=h/2,r=2;
        prism([[-x,-y+r],[-x+r,-y],[x-r,-y],[x,-y+r],[x,y-r],[x-r,y],[-x+r,y],[-x,y-r]],0,2,c,.04);
        for(const a of [-x+3.4,x-3.4])for(const b of [-y+3.4,y-3.4]){
          cyl(a,b,1.12,1.84,.3,alu,.71,12);
          cyl(a,b,1.28,1.15,.13,ink,.05,12);
        }
      }
      function chip(x,y,w,h,n){
        for(let i=0;i<n;i++)for(const s of [-1,1]){
          const a=x-w*.43+i*w*.86/(n-1);
          box(a,y+s*(h/2+.65),1.58,.92,2.6,.8,alu,.7);
        }
        box(x,y,2.69,w,h,3.2,jet,.2);
        cyl(x-w*.38,y+h*.25,4.31,.8,.08,0x868d9a,.21,8);
      }
      function cap(x,y,r,h){
        lathe(x,y,[[0,1],[r,1],[r,h+1],[r-.4,h+1.6,alu],[0,h+1.6,alu]],ink,.4,18);
        box(x,y,h+1.68,r*1.4,.22,.15,gun);
        box(x,y,h+1.68,.22,r*1.4,.15,gun);
      }
      const gun=0x455364;
      function header(x,y,n,step){
        box(x+(n-1)*step/2,y,5.76,n*step,3.45,9.5,ink,.12);
        for(let i=0;i<n;i++){
          box(x+i*step,y,10.54,1.95,2.15,.18,0x080d13);
          box(x+i*step,y,10.65,1.18,1.15,.1,0x967632,.25);
        }
      }
      function terminal(x,y,n,rot){
        at([x,y,0],rz(rot),()=>{
          for(let i=0;i<n;i++){
            box(i*8,0,6.5,7.94,11,11,0x1875c9);
            box(i*8,-5.53,5,5.3,.3,4.75,ink);
            cyl(i*8,0,12.1,2.83,.25,0x154677,.08,14);
            cyl(i*8,0,12.3,2.25,.45,alu,.7,14);
            at([i*8,0,12.6],rz(.5),()=>box(0,0,0,3.8,.6,.2,gun));
          }
        });
      }
      function smd(x,y,c=0xdbc69a){
        box(x,y,1.4,3.2,1.5,.64,alu,.52);
        box(x,y,1.56,2.16,1.51,.95,c);
      }
      const font={A:[2,5,7,5,5],D:[6,5,5,5,6],U:[5,5,5,5,7],N:[17,25,21,19,17],O:[7,5,5,5,7],R:[6,5,6,5,5],3:[7,1,7,1,7],M:[17,27,21,17,17],W:[17,17,21,27,17],P:[7,5,7,4,4],0:[7,5,5,5,7],5:[7,4,7,1,7],6:[7,4,7,5,7],2:[7,1,7,4,7],L:[4,4,4,4,7],9:[7,5,7,1,7],8:[7,5,7,5,7],C:[7,4,4,4,7],V:[5,5,5,5,2],S:[7,4,7,1,7],I:[7,2,2,2,7],G:[7,4,5,5,7],T:[7,2,2,2,2],7:[7,1,1,2,2],E:[7,4,7,4,7]};
      function print(x,y,string,size,z=1.12){
        for(const letter of string){
          const pat=font[letter]||[],width='WNM'.includes(letter)?5:3;
          pat.forEach((bits,i)=>{
            for(let j=0;j<width;j++)if(bits&(1<<(width-1-j))){
              const a=x+j*size,b=y-i*size;
              quad([a,b,z],[a+size,b,z],[a+size,b-size,z],[a,b-size,z],white);
            }
          });
          x+=(width+1)*size;
        }
      }
      draw({pcb,chip,cap,header,terminal,smd,print,...g});
      for(const [name,[x,y,z]] of Object.entries(pins[id])){
        if(id==='supply'||(id==='driver'&&z<10))continue;
        box(x,y,z+1.25,2.48,2.56,5.5,0x232734);
        box(x,y,z+3.8,1.82,1.84,.7,0x4a5765);
      }
    });
  }
  const uno=board('uno',({pcb,chip,cap,header,box,cyl,at,print,smd,prism})=>{
    pcb(90,68,0x00899a);
    header(9-26,29,10,3.25);header(17.75,29,8,3.25);
    header(35-13,-29,6,3.25);header(-17,-29,8,3.25);
    chip(12,-12,38,10,14);
    chip(-17.5,11.7,10,9,5);
    for(let k=0;k<10;k++)box(-5+k*3.54,-20.2,1.1,.45,5.2,.08,0x4fb8b0);
    for(let k=0;k<4;k++)smd(-27,1+k*3.2,k===0?0x80dd77:0xe1be6b);
    for(let k=0;k<4;k++)smd(-8,7+k*3.4,ink);
    box(-38,14,8.5,20,17.8,15,alu,.7);
    box(-48.1,14,8.5,.3,13,11,ink);
    box(-48.35,14,8.5,.24,7.8,4,white);
    box(-37,-18,6.5,19,12,11,jet,.25);
    at([-43,-18,7],ry(-Math.PI/2),()=>{
      cyl(0,0,2.5,6.1,7,jet,.28);
      cyl(0,0,6.15,4.15,.4,alu,.8);
      cyl(0,0,6.4,3.65,.4,jet);
      cyl(0,0,6.6,1,.45,alu,.4);
    });
    cap(-21,-14,4.05,8.9);cap(-12,-14,4,8.85);
    box(-26,27,2.5,7,7,3,alu,.74);cyl(-26,27,5,2.45,3,0xb31a32,.25,15);
    box(-17,-1,2.4,8.7,4.5,2.8,alu,.76);
    for(let i=0;i<3;i++)for(const j of [0,1]){
      box(37+i*2.35,4+j*2.35,2,2.3,2.3,2.3,ink);
      box(37+i*2.35,4+j*2.35,5,.84,.84,5,gold,.6);
    }
    print(1,13,'UNO R3',1.02);
    print(32,23,'DIG',.47);
    print(22,-22,'ANALOG',.49);
    print(-17,-22,'POWER',.48);
    for(let i=0;i<5;i++)smd(35,-6-i*3,i%2?ink:alu);
  });
  const imu=board('imu',({pcb,chip,print,smd,box,cyl})=>{
    pcb(31,24,0x165ab0);
    chip(-2,.4,7.5,6.8,4);
    print(-8.7,10,'MPU6050',.54);
    for(let i=0;i<4;i++)smd(7,5-i*2.8,i===0?0x9acf58:0xdcb75d);
    box(-11,.4,2.4,4,7,2.7,jet);
    for(let i=0;i<8;i++){
      box(-10.5+i*3,-8,2,2.98,2.9,2,ink);
      box(-10.5+i*3,-8,5.5,1.05,1.05,7,gold,.56);
    }
    cyl(11,0,1.28,1.1,.57,0xcfe7ff,.65,10);
  });
  const driver=board('driver',({pcb,chip,cap,terminal,box,cyl,print,smd})=>{
    pcb(68,65,0xca2942);
    terminal(-28.5,6,2,-Math.PI/2);terminal(28.5,-2,2,Math.PI/2);
    terminal(-23,-26.5,3,0);
    cap(-23,19.4,5.35,12);cap(23,19.4,5.35,12);
    box(0,17,9.5,29,5,17,jet,.28);
    for(let i=0;i<10;i++)box(-13.5+i*3,22,12.5,1.56,10,23,0x25313f,.42);
    box(0,13.15,8,24,3.7,14,0x1c2835);
    cyl(0,13,15.35,1.9,1,alu,.63,14);
    for(let i=0;i<15;i++)box(-10.5+i*1.5,10.6,4,.69,2,6,alu,.5);
    chip(-11,-10,12,6,5);
    for(let i=0;i<4;i++)for(const x of [-1,1])smd(15*x,5-3*i,ink);
    for(let i=0;i<6;i++){
      box(8+i*3.4,-27,2.6,3.36,3.2,3.2,ink);
      box(8+i*3.4,-27,6.5,.92,.92,7,gold,.73);
    }
    box(26,-15,2.1,5,3.2,2,0xf17154);
    print(-10,5,'L298N',.93);
    print(5,-20,'ENA',.49);
    print(-30,-12,'OUT',.5);
  });
  const supply=board('supply',({box,prism,print})=>{
    prism([[-25,-14],[-21,-18],[21,-18],[25,-14],[25,14],[21,18],[-21,18],[-25,14]],6,15,0x354460,.24,.06);
    box(-11,0,14.3,13,19,2,jet);
    box(-11,0,16.6,10,16,3.7,0xed542c);
    box(-11,4,18.6,1.2,4,.38,white);
    print(.6,7,'DC',1,13.65);
    print(.6,-2,'IN',1,13.65);
    for(const i of [-1,1])box(i*6,-18,7,6,3,6,jet);
  });
  const boardsShown=Object.entries({uno,driver,imu,supply}).map(([id,geo])=>({id,geo,pos:boards[id]}));
  const palette={data:0x00a39c,clock:0x216ede,pwm:0xe68912,in1:0x8648ce,in2:0xc143a2,out1:0x0475b3,out2:0x19abb3,power:0xe23632,ground:0x354156,vcc:0xe23632,imuGnd:0x354156,logicGnd:0x354156};
  const descriptions={
    data:['SDA','MPU6050 SDA','Uno A4'],clock:['SCL','Uno A5','MPU6050 SCL'],
    vcc:['Sensor power','Uno supply','MPU6050 VCC'],imuGnd:['Sensor ground','MPU6050 GND','Uno GND'],
    pwm:['PWM','Uno D9','L298N ENA'],in1:['Direction 1','Uno D7','L298N IN1'],in2:['Direction 2','Uno D8','L298N IN2'],
    logicGnd:['Shared ground','Uno GND','Driver GND'],
    out1:['Motor A','L298N OUT1','Motor lead A'],out2:['Motor B','L298N OUT2','Motor lead B'],
    power:['Supply','Switched +','L298N VM'],ground:['Supply return','Supply −','Driver GND']
  };
  function pin(id,name){
    const p=add(boards[id],pins[id][name]);
    if(p[2]>=10)p[2]+=4;
    return p;
  }
  const U=n=>pin('uno',n),D=n=>pin('driver',n),M=n=>pin('imu',n);
  function curve(points){
    const dst=[points[0]];
    for(let j=1;j<points.length-1;j++){
      const a=points[j-1],b=points[j],c=points[j+1];
      const ends=[a,c].map(p=>lerp(b,p,Math.min(.45,9/(Math.hypot(...sub(b,p))||1))));
      for(let i=0;i<=5;i++){
        const t=i/5;
        dst.push(lerp(lerp(ends[0],b,t),lerp(b,ends[1],t),t));
      }
    }
    dst.push(points[points.length-1]);return dst;
  }
  function lead(id,list,r=.93){
    const path=curve(list),dist=[0];
    for(let j=1;j<path.length;j++)dist.push(dist[j-1]+Math.hypot(...sub(path[j],path[j-1])));
    const geo=mesh(({tube})=>tube(path,r,palette[id],.12,8));
    return {id,path,geo,sample(t){
      const d=dist[dist.length-1]*t;
      const k=Math.max(1,dist.findIndex(v=>v>=d));
      return lerp(path[k-1],path[k],(d-dist[k-1])/(dist[k]-dist[k-1]||1));
    }};
  }
  const wires=[];
  for(const [i,id,imuName,unoName] of [[0,'vcc','VCC','VCC'],[1,'imuGnd','GND','G1'],[2,'clock','SCL','A5'],[3,'data','SDA','A4']]){
    const a=M(imuName),b=U(unoName),y=-7+i*3.9,z=17+i*3;
    const points=[a,[a[0],a[1],z],[a[0],y,z],[b[0],y,z],[b[0],b[1],z],b];
    wires.push(lead(id,id==='clock'||id==='vcc'?points.reverse():points));
  }
  for(const [k,id,u,d] of [[0,'pwm','D9','ENA'],[1,'in2','D8','IN2'],[2,'in1','D7','IN1']]){
    const p=U(u),q=D(d),x=297-5*k,y=91-k*5,z=19+3*k;
    wires.push(lead(id,[p,[p[0],p[1],z],[p[0],y,z],[x,y,z],[x,-122+k*5,z],[q[0],-122+k*5,z],[q[0],q[1],z],q],1.13));
  }
  wires.push(lead('logicGnd',[U('G2'),[215.5,9,21],[215.5,-13,21],[212,-20,8],[212,-100,6],[142,-100,6],D('GND')],1.02));
  wires.push(lead('power',[pin('supply','pos'),[242,-108,7],[134,-108,7],D('VM')],1.45));
  wires.push(lead('ground',[pin('supply','neg'),[254,-103,6],[142,-103,6],D('GND')],1.42));
  const motorRot=mm(ry(-Math.PI/2),rz(Math.PI/2));
  const end=[43,-62,0];
  const motorView={id:'motor',geo:mechanical.motor,pos:end,rot:motorRot};
  function motorWires(wiring,tilt=0){
    const ends=[9,-9].map(x=>wiring?add(end,mv(motorRot,[x,0,-60])):add(mechanical.pivot,mv(rz(tilt),[x,93,-60])));
    return ends.map((p,i)=>{
      const q=D(i?'OUT2':'OUT1'),id=i?'out2':'out1';
      return lead(id,wiring?[q,[113,q[1],5],[110,p[1],0],p]:
        [q,[103,q[1],5],[93,q[1]+7,-39],[79,q[1]+9,-70],[p[0],q[1]+15,-74],add(p,[0,0,-12]),p],1.43);
    });
  }
  const pathBench=motorWires(true),pathFull=motorWires(false);
  function scene(bench,tilt){
    return [...boardsShown,...wires,...(bench?[motorView,...pathBench]:tilt?motorWires(false,tilt):pathFull)];
  }
  K.electrics={scene,descriptions,palette,boards,pins};
})();
