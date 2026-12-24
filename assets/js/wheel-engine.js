(function wheelEngine(){
  'use strict';
  // Orthographic bench viewer. All parts are solid triangle meshes. A local
  // depth-buffer renderer is also provided for browsers with WebGL disabled.
  const {sin,cos,sqrt,PI}=Math, tau=2*PI;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const mix=(a,b,k)=>a+(b-a)*k;
  const lerp=(a,b,k)=>add(mul(a,1-k),mul(b,k));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>mul(a,1/(sqrt(dot(a,a))||1));
  const I=[1,0,0,0,1,0,0,0,1];
  const rz=a=>[cos(a),-sin(a),0,sin(a),cos(a),0,0,0,1];
  const ry=a=>[cos(a),0,sin(a),0,1,0,-sin(a),0,cos(a)];
  const rx=a=>[1,0,0,0,cos(a),-sin(a),0,sin(a),cos(a)];
  const mv=(m,[x,y,z])=>[m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z];
  const mm=(a,b)=>a.map((_,i)=>{const j=i-i%3,k=i%3;return a[j]*b[k]+a[j+1]*b[k+3]+a[j+2]*b[k+6];});
  const zero=[0,0,0];
  const ring=(n,r,phase=0)=>Array.from({length:n},(_,i)=>[r*cos(tau*i/n+phase),r*sin(tau*i/n+phase)]);
  const rgb=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255];
  function mesh(build){
    const buffer=[];
    let center=zero,basis=I;
    function at(origin,m,action){
      const saved=center,old=basis;
      center=add(center,mv(basis,origin));basis=mm(basis,m);
      action();center=saved;basis=old;
    }
    function face(a,b,c,tint,metal=.05){
      a=add(center,mv(basis,a));b=add(center,mv(basis,b));c=add(center,mv(basis,c));
      const n=unit(cross(sub(b,a),sub(c,a)));
      buffer.push(...a,...b,...c,...n,...rgb(tint),metal);
    }
    function quad(a,b,c,d,...color){face(a,b,c,...color);face(c,d,a,...color);}
    function band(A,B,color,metal=.04,closed=true){
      for(let i=0;i<A.length-(closed?0:1);i++){
        const j=(i+1)%A.length;
        quad(A[i],A[j],B[j],B[i],color,metal);
      }
    }
    function box(x,y,z,w,h,d,color,metal){
      const q=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
      const a=q.map(p=>[...p,z-d/2]), b=q.map(p=>[...p,z+d/2]);
      band(a,b,color,metal);quad(...a,color,metal);quad(...b,color,metal);
    }
    // Convex profile with optional small chamfer.
    function prism(points,z,d,c,m=.05,bevel=0){
      const mid=mul(points.reduce((s,p)=>add(s,[...p,0]),zero),1/points.length);
      const row=(t,r=0)=>points.map(p=>[mix(p[0],mid[0],r),mix(p[1],mid[1],r),t]);
      const u=z+d/2,v=z-d/2;
      const f=row(u,bevel), b=row(v,bevel);
      const dz=Math.min(.25*d,bevel*12);
      if(bevel){band(f,row(u-dz),c,m);band(b,row(v+dz),c,m);}
      band(row(u-dz),row(v+dz),c,m);
      for(let i=2;i<points.length;i++){
        face(f[0],f[i-1],f[i],c,m);face(b[0],b[i],b[i-1],c,m);
      }
    }
    function lathe(x,y,profile,c,m=.15,n=48,phase=0){
      const circ=ring(n,1,phase);
      let prev;
      for(const [r,z,color=c] of profile){
        const row=circ.map(([a,b])=>[x+a*r,y+b*r,z]);
        if(prev) band(prev,row,color,m);
        prev=row;
      }
    }
    function cyl(x,y,z,r,d,c,m=.15,n=28){
      lathe(x,y,[[0,z-d/2],[r,z-d/2],[r,z+d/2],[0,z+d/2]],c,m,n);
    }
    function tube(points,r,color,m=.1,n=8){
      let prev,axis;
      const unitRing=ring(n,r);
      for(let i=0;i<points.length;i++){
        const dir=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]));
        if(!axis) axis=Math.abs(dir[2])<.86?[0,0,1]:[0,1,0];
        const other=unit(cross(dir,axis));axis=cross(other,dir);
        const section=unitRing.map(([a,b])=>add(points[i],add(mul(axis,a),mul(other,b))));
        if(prev) band(prev,section,color,m);
        prev=section;
      }
    }
    build({at,face,quad,band,box,prism,cyl,lathe,tube});
    return new Float32Array(buffer);
  }
  function gpu(canvas){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
    if(!gl)return null;
    const program=gl.createProgram();
    function shader(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 p,normal;
      attribute vec4 material;
      uniform mat3 rot;
      uniform vec3 pos,scale;
      uniform float fade;
      varying mediump vec3 color;
      void main(){
        vec3 pt=rot*p+pos;
        gl_Position=vec4(pt*scale,1.);
        vec3 n=normalize(rot*normal);
        if(n.z<0.)n=-n;
        vec3 key=normalize(vec3(-.44,.68,.57));
        float diffuse=max(0.,dot(n,key));
        float side=dot(n,vec3(.81,.35,.25));
        float M=material.w;
        float fill=.46+.18*n.y+.11*n.z;
        float spec=pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),24.);
        float rim=pow(1.-abs(n.z),3.);
        float strip=smoothstep(.84,1.,side);
        float polish=.5+.5*cos(15.0*(n.x*.65+n.y*.83));
        vec3 lit=material.rgb*(fill+.7*diffuse+.2*max(0.,side)+M*(polish*.32-.19));
        lit+=vec3(.92,.95,1.)*(spec*(.13+.68*M)+strip*(.2+.38*M)+rim*(.045+.13*M));
        color=mix(lit,vec3(.83,.88,.94),fade);
      }`);
    shader(gl.FRAGMENT_SHADER,`precision mediump float;
      varying mediump vec3 color;
      void main(){gl_FragColor=vec4(color,1.);}`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Could not link wheel shader');
    gl.useProgram(program);
    const attributes=['p','normal','material'].map(k=>gl.getAttribLocation(program,k));
    for(const a of attributes)gl.enableVertexAttribArray(a);
    const loc=k=>gl.getUniformLocation(program,k);
    const S=loc('scale'),P=loc('pos'),R=loc('rot'),F=loc('fade');
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    const buffers=new Map();
    return (items,scale)=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(S,scale*2/canvas.width,scale*2/canvas.height,-1/1200);
      const used=new Set();
      for(const {geo,xyz,rot:m,fade} of items){
        used.add(geo);
        let buf=buffers.get(geo);
        if(!buf){
          buf=gl.createBuffer(); buffers.set(geo,buf);
          const array=new Float32Array(geo.length/16*30);
          for(let i=0,j=0;i<geo.length;i+=16){
            for(let v=0;v<9;v+=3){
              for(let k=0;k<3;k++)array[j++]=geo[i+v+k];
              for(let k=9;k<16;k++)array[j++]=geo[i+k];
            }
          }
          gl.bindBuffer(gl.ARRAY_BUFFER,buf);
          gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW);
        }else gl.bindBuffer(gl.ARRAY_BUFFER,buf);
        attributes.forEach((id,i)=>gl.vertexAttribPointer(id,i===2?4:3,gl.FLOAT,false,40,i*12));
        gl.uniform3fv(P,xyz);
        gl.uniformMatrix3fv(R,false,[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]]);
        gl.uniform1f(F,fade);
        gl.drawArrays(gl.TRIANGLES,0,geo.length/16*3);
      }
      buffers.forEach((buf,geo)=>{if(!used.has(geo)){gl.deleteBuffer(buf);buffers.delete(geo);}});
    };
  }
  // The same projected triangles support precise picking, including through
  // holes in the plates, and depth-tested drawing on a 2D canvas.
  function raster(items,w,h,s,pixels,depth,X,Y){
    const picking=!pixels;
    let key='',best=-Infinity;
    for(const item of items){
      const {geo:g,rot:m,xyz,fade}=item;
      const u=w/2+xyz[0]*s, v=h/2-xyz[1]*s;
      const a=m[0]*s,b=m[1]*s,c=m[2]*s,d=-m[3]*s,e=-m[4]*s,f=-m[5]*s;
      for(let i=0;i<g.length;i+=16){
        const x=u+g[i]*a+g[i+1]*b+g[i+2]*c,y=v+g[i]*d+g[i+1]*e+g[i+2]*f;
        const x1=u+g[i+3]*a+g[i+4]*b+g[i+5]*c,y1=v+g[i+3]*d+g[i+4]*e+g[i+5]*f;
        const x2=u+g[i+6]*a+g[i+7]*b+g[i+8]*c,y2=v+g[i+6]*d+g[i+7]*e+g[i+8]*f;
        const l=Math.min(x,x1,x2),r=Math.max(x,x1,x2),t=Math.min(y,y1,y2),bot=Math.max(y,y1,y2);
        if(picking?(X<l||X>r||Y<t||Y>bot):(r<0||l>=w||bot<0||t>=h))continue;
        const dx=x1-x,dy=y1-y,du=x2-x,dv=y2-y,det=dx*dv-dy*du;
        if(Math.abs(det)<1e-6)continue;
        const z=xyz[2]+m[6]*g[i]+m[7]*g[i+1]+m[8]*g[i+2];
        const dz=xyz[2]+m[6]*g[i+3]+m[7]*g[i+4]+m[8]*g[i+5]-z;
        const dw=xyz[2]+m[6]*g[i+6]+m[7]*g[i+7]+m[8]*g[i+8]-z;
        const xx=dv/det,xy=-du/det,yx=-dy/det,yy=dx/det;
        if(picking){
          const A=xx*(X-x)+xy*(Y-y),B=yx*(X-x)+yy*(Y-y);
          const D=z+A*dz+B*dw;
          if(A>=0&&B>=0&&A+B<=1&&D>=best){key=item.id;best=D;}
          continue;
        }
        const start=Math.max(0,Math.ceil(l)),end=Math.min(w-1,Math.floor(r));
        const first=Math.max(0,Math.ceil(t)),last=Math.min(h-1,Math.floor(bot));
        if(end<start||last<first)continue;
        const nx=m[0]*g[i+9]+m[1]*g[i+10]+m[2]*g[i+11],ny=m[3]*g[i+9]+m[4]*g[i+10]+m[5]*g[i+11];
        const nz=m[6]*g[i+9]+m[7]*g[i+10]+m[8]*g[i+11],side=nz<0?-1:1;
        const light=side*(-.44*nx+.68*ny+.57*nz),M=g[i+15];
        const ref=Math.max(0,side*(.81*nx+.35*ny+.25*nz));
        const tint=(.46+.18*ny*side+.11*Math.abs(nz)+.7*Math.max(0,light)+.2*ref+M*(.16*Math.cos(9.75*nx+12.45*ny)-.03))*(1-fade);
        const shine=(Math.pow(Math.max(0,(light+Math.abs(nz))*.566),24)*(.13+.68*M)+Math.max(0,ref-.84)*2+(1-Math.abs(nz))**3*(.045+.13*M))*(1-fade);
        const R=Math.min(255,(g[i+12]*tint+shine*.92+fade*.83)*255);
        const G=Math.min(255,(g[i+13]*tint+shine*.95+fade*.88)*255);
        const B=Math.min(255,(g[i+14]*tint+shine+fade*.94)*255);
        const rgba=0xff000000|(B<<16)|(G<<8)|R;
        for(let row=first;row<=last;row++){
          let A=xx*(start-x)+xy*(row-y),J=yx*(start-x)+yy*(row-y);
          for(let col=start,k=row*w+col;col<=end;col++,k++,A+=xx,J+=yx){
            if(A<-.00001||J<-.00001||A+J>1.00001)continue;
            const q=z+A*dz+J*dw;
            if(q>=depth[k]){depth[k]=q;pixels[k]=rgba;}
          }
        }
      }
    }
    return key;
  }
  function viewer(canvas){
    const draw=gpu(canvas);
    let ctx,img,pix,depth;
    if(!draw)ctx=canvas.getContext('2d');
    let width,height,scale,view,center,items;
    function project(p){
      const [x,y]=mv(view,sub(p,center));
      return [width/2+x*scale,height/2-y*scale];
    }
    function pick(x,y){return items ? raster(items,width,height,scale,null,null,x,y) : "";}
    function render(objects,camera,moving=false){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!(w&&h))return;
      width=w;height=h;
      const ratio=draw?Math.min(2.2,Math.max(1.6,devicePixelRatio)):moving?Math.min(1,620/w):Math.min(2,1640/w);
      const W=Math.round(w*ratio),H=Math.round(h*ratio);
      if(W!==canvas.width||H!==canvas.height){canvas.width=W;canvas.height=H;}
      view=mm(rx(camera.pitch),ry(camera.yaw));center=camera.target;
      scale=Math.min(w/camera.width,h/camera.height)*(camera.zoom||1);
      items=objects.map(({id,geo,pos=zero,rot=I,fade=0})=>({id,geo,fade,xyz:mv(view,sub(pos,center)),rot:mm(view,rot)}));
      if(draw)draw(items,scale*ratio);
      else{
        if(!img||img.width!==W||img.height!==H){
          img=ctx.createImageData(W,H);pix=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H);
        }
        depth.fill(-1e6);pix.fill(0);
        raster(items,W,H,scale*ratio,pix,depth);
        ctx.putImageData(img,0,0);
      }
    }
    return {render,pick,project,get scale(){return scale;},get gpu(){return !!draw;}};
  }
  window.WheelKit={mesh,viewer,add,sub,mul,dot,cross,unit,lerp,mix,I,rx,ry,rz,mv,mm,tau,ring};
})();
