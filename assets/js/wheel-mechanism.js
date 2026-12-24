(function buildMechanism(){
  'use strict';
  const K=window.WheelKit;
  const {mesh,ring,add,sub,mul,mv,rz,rx,mm,I,tau}=K;
  const {sin,cos,PI}=Math;
  const blue=0x307fe0, cobalt=0x2159ab, bright=0x529bf6, steel=0xc5d0db,black=0x1a2637,gun=0x455972;
  // Local Z is the shaft axis. The frame and the sensor rotate together about
  // the lower pivot. Only the rotor and its hub turn about the motor axis.
  const pivot=[0,-93,0];
  const anchors=[[77,0],[0,77],[-77,0],[0,-77]];
  const plate=mesh(({at,band,lathe})=>{
    const segment=(offset)=>{
      const outer=[[0,0],[14,0],[55,0],[97.7-offset,0],[97.55-offset,1],[96.75-offset,2.8],[95-offset,5]];
      const inner=[[9.5-offset*.6,9.5-offset*.6],[13,5-offset],[55,5-offset],[58,5.5-offset],[60+offset,6.8-offset],[61+offset,8.8],[61+offset,10.6]];
      for(let i=0;i<=14;i++){
        const a=.178+(PI/4-.178)*i/14;
        const sum=(100-1.42*offset)/(cos(a)+sin(a));
        outer.push([sum*cos(a),sum*sin(a)]);
        inner.push([(62+offset)*cos(a),(62+offset)*sin(a)]);
      }
      const reflect=arr=>arr.concat(arr.slice(0,-1).reverse().map(([x,y])=>[y,x]));
      return [reflect(outer),reflect(inner)];
    };
    const [outer,inner]=segment(0),[edge,lip]=segment(.82);
    const plane=(p,z)=>p.map(v=>[...v,z]);
    for(let i=0;i<4;i++)at([0,0,0],rz(i*PI/2),()=>{
      for(const side of [-1,1]){
        const h=3.25*side;
        band(plane(edge,h),plane(lip,h),blue,.14,false);
        band(plane(inner,2.43*side),plane(lip,h),bright,.18,false);
        band(plane(outer.slice(3,-3),side*2.43),plane(edge.slice(3,-3),h),bright,.2,false);
      }
      band(plane(inner,-2.43),plane(inner,2.43),cobalt,.12,false);
      band(plane(outer.slice(3,-3),-2.43),plane(outer.slice(3,-3),2.43),0x225fb1,.16,false);
      lathe(77,0,[[3,3.28],[4.7,3.28],[5.3,3.26]],0x163d7f,.15,24);
    });
    lathe(0,0,[[0,3.26],[8.5,3.26],[7.7,4.3],[0,4.3]],0x215ba5,.25,40);
    lathe(0,0,[[0,4.34],[4,4.34],[4.8,4.32]],0x194a91,.16,36);
  });
  const rim=mesh(({at,band,lathe,prism,cyl})=>{
    const n=28,count=n*4;
    const A=0x0d2950,B=0x143967,C=0x5687bb;
    lathe(0,0,[[65.4,-4],[66.2,-4],[67,-3.2],[67,3.2],[66.2,4,C],[65.4,4]],B,.32,count);
    lathe(0,0,[[54.9,-4],[54.1,-4],[53.4,-3.3],[53.4,3.3],[54.1,4],[54.9,4]],B,.28,count);
    // Each perforation has a front chamfer, a cylindrical bore and a rear edge.
    for(let j=0;j<n;j++)at([0,0,0],rz(tau*j/n),()=>{
      const border=[];
      for(const [r,indices] of [[65.4,[-2,-1,0,1,2]],[60.15,[2]],[54.9,[2,1,0,-1,-2]],[60.15,[-2]]]){
        for(const k of indices)border.push([r*cos(k*tau/count),r*sin(k*tau/count)]);
      }
      const loop=(r,z)=>ring(12,r,-PI/3).map(([x,y])=>[60.15+x,y,z]);
      band(loop(2.75,-3.65),loop(2.75,3.65),0x102845,.25);
      for(const s of [-1,1]){
        band(loop(2.75,3.65*s),loop(3.12,4*s),C,.35);
        band(loop(3.12,4*s),border.map(p=>[...p,4*s]),B,.23);
      }
    });
    for(let k=0;k<6;k++)at([0,0,0],rz(k*tau/6),()=>{
      prism([[10,-6],[54,-3.3],[54,3.3],[10,6]],0,5.3,B,.23,.038);
    });
    lathe(0,0,[[4.4,-5.8],[14,-5.8],[16,-4],[16,4],[14.5,5.5,C],[4.4,5.5],[4.4,-5.8,A]],B,.28,60);
    lathe(0,0,[[3.3,5.53],[8.6,5.53],[7.8,6.8],[3.3,6.8],[3.3,5.53]],steel,.8,44);
    for(const [x,y] of ring(4,11.7,PI/4))cyl(x,y,5.86,1.75,1.3,black,.38,10);
    for(const s of [-1,1])at([0,0,0],rz(PI/n),()=>prism([[55,-1.3],[65,-1.3],[65,1.3],[55,1.3]],4*s,.12,0xffb343,.16));
  });
  const motor=mesh(({lathe,box,cyl,at})=>{
    lathe(0,0,[[0,-19.25],[17.1,-19.25],[17.7,-20],[17.7,-22.5],[16.6,-23],[16.6,-48],[16,-49],[0,-49]],0xb9c4d0,.86,60);
    lathe(0,0,[[0,-48.6],[16.5,-48.6],[16.5,-52],[14.7,-54],[7,-54],[6.6,-55.2],[0,-55.2]],gun,.58);
    lathe(0,0,[[0,-54],[5.2,-54],[4.3,-56],[0,-56]],steel,.72,32);
    for(const [x,y] of ring(6,11.1))cyl(x,y,-54.2,1.7,.62,black,.05,10);
    for(const x of [-1,1])box(x*9,0,-57.2,2.6,3.5,6.6,0xc4984c,.78);
    for(let j=0;j<12;j++)at([0,0,0],rz(j*tau/12),()=>{
      box(16.54,0,-42.5,.4,3.3,6.8,0x24313e,.4);
    });
    for(const [x,y] of ring(4,12.8,PI/4))cyl(x,y,-18.8,2.4,1.3,black,.5,12);
    lathe(0,0,[[0,-19.8],[3.2,-19.8],[3.2,8.1],[2.5,8.8],[0,8.8]],steel,.92,36);
    lathe(0,0,[[0,-19.25],[6,-19.25],[5.4,-9.7],[0,-9.7]],gun,.76,40);
  });
  const pillar=mesh(({lathe})=>{
    lathe(0,0,[[2.2,-12.75],[4.4,-12.75],[4.4,-11.9],[3.85,-11.5],[3.85,11.5],[4.4,11.9],[4.4,12.75],[2.2,12.75],[2.2,-12.75,0x39475a]],0x98acc4,.76,20);
  });
  const screw=mesh(({lathe,cyl})=>{
    lathe(0,0,[[0,-.1],[5.5,-.1],[5.5,.3],[4.8,.8],[0,.8]],gun,.8,28);
    lathe(0,0,[[0,.8],[4.55,.8],[4.55,1.8],[4,2.6],[3,3],[0,3]],black,.48,24);
    cyl(0,0,3.06,2.1,.16,0x080e19,.24,6);
  });
  const bolt=mesh(({cyl,lathe})=>{
    cyl(0,0,-21.9,1.91,43.8,steel,.9,18);
    for(let i=0;i<12;i++)lathe(0,0,[[1.91,-43.8+i*.69],[2.12,-43.5+i*.69],[1.91,-43.16+i*.69]],0x78869a,.65,12);
  });
  const nut=mesh(({lathe})=>{
    lathe(0,0,[[2,-.25],[5,-.25],[5,.6],[2,.6]],gun,.7,24);
    lathe(0,0,[[2.04,.6],[4,.6],[4.55,1.08],[4.55,3],[4.05,3.5],[2.04,3.5],[2.04,.6]],steel,.79,6,.52);
  });
  const stand=mesh(({at,prism,box,lathe,cyl})=>{
    at([0,-118,0],rx(-PI/2),()=>{
      lathe(0,0,[[0,-18],[58.4,-18],[60,-16.4],[60,-2],[58,0],[0,0]],0xc8d3df,.32,88);
      lathe(0,0,[[0,-19],[55,-19],[55,-18],[0,-18]],gun,.38,64);
    });
    for(let s of [-1,1])at([0,-93,23*s],s>0?I:rx(PI),()=>{
      const post=p=>p.map(([x,y])=>[x,s*y]);
      prism(post([[-54,-25],[54,-25],[54,-21],[-54,-21]]),0,7,blue,.18,.04);
      for(const side of [-1,1])prism(post([[0,5],[side*9,1],[side*54,-21],[side*41,-21],[0,-3]]),0,6,blue,.14,.025);
      prism(post([[-6,-22],[6,-22],[6,2],[0,6],[-6,2]]),0,6,blue,.12,.035);
      lathe(0,0,[[0,3],[5.3,3],[4.8,4.2],[0,4.2]],gun,.65,28);
      cyl(0,0,4.56,3.95,1.6,black,.48,16);
      cyl(0,0,5.44,1.98,.2,0x040916,.15,6);
    });
    cyl(0,-93,0,2.25,53,steel,.64,24);
  });
  function pose(tilt,spin,open){
    const axis=rz(tilt);
    const move=p=>add(pivot,mv(axis,sub(p,pivot)));
    const offset=t=>move([0,0,t*open]);
    const out=[];
    const put=(id,geo,pos,rot=axis)=>out.push({id,geo,pos,rot});
    put('pivot',stand,[0,0,0],I);
    put('frame',plate,move([0,0,-16]),mm(axis,rx(PI)));
    put('motor',motor,offset(0));
    put('wheel',rim,offset(145),rz(tilt+spin));
    put('frame',plate,move([0,0,16+290*open]));
    for(const [x,y] of anchors){
      const id='bolts';
      put(id,pillar,move([x,y,0]));
      const face=move([x,y,19.25+open*300]);
      put(id,screw,face);
      put(id,bolt,face);
      put(id,nut,move([x,y,-19.25-open*10]),mm(axis,rx(PI)));
    }
    return out;
  }
  K.mechanical={pose,motor,pivot,anchors};
})();
