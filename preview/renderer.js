import {build,animate,project} from './world.js?v=35';
export function renderer(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:false});
 if(!gl)return software(canvas);
 const program=gl.createProgram();
 function compile(type,source){
  const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 }
 compile(gl.VERTEX_SHADER,`
 attribute vec3 xyz,rgb;
 uniform vec4 view;
 uniform vec2 pan;
 uniform float windTime;
 varying vec3 color,world;
 void main(){
 float x=xyz.x*view.x-xyz.z*view.y;
 if(rgb.r<.53*rgb.g && rgb.b<.84*rgb.g && rgb.b>.45*rgb.g) x+=.049*sin(windTime*2.+xyz.x+xyz.z)*sin(xyz.y*1.5);
 float z=xyz.x*view.y+xyz.z*view.x;
 gl_Position=vec4((x+pan.x)*view.z,(xyz.y*.74236-z*.67-pan.y)*view.w,-(z*.74236+xyz.y*.67)/100.,1.);
 color=rgb;world=xyz;
 }`);
 compile(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 color,world;
 uniform float time;
 void main(){
 vec3 col=color;
 if(col.r<0.){
 vec2 p=world.xz;
 float d=length(p);
 float a=atan(p.y,p.x);
 float shore=d-12.5-.48*sin(5.*a)-.43*cos(9.*a)-.29*sin(17.*a);
 float ripple=sin(p.y*10.+sin(p.x*3.+time)+time*1.5)+.55*sin(p.x*6.+p.y*13.-time);
 col=mix(vec3(.08,.65,.69),vec3(.025,.19,.32),smoothstep(0.,8.,shore+.13*ripple));
 col+=.038*ripple+.17*smoothstep(1.37,1.55,ripple);
 col+=.48*(1.-smoothstep(.025,.22,abs(shore-.23-.12*ripple)));
 }else{
 float cloud=sin(world.x*.53+time*.14)+sin(world.z*.7+time*.16);
 col*=1.-.14*smoothstep(1.,1.8,cloud);
 }
 gl_FragColor=vec4(col,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const loc=name=>gl.getUniformLocation(program,name),view=loc('view'),pan=loc('pan'),wind=loc('windTime'),clock=loc('time');
 const attrs=['xyz','rgb'].map(n=>gl.getAttribLocation(program,n));
 const fixed=gl.createBuffer(),dynamic=gl.createBuffer();
 let count=0;
 function draw(buf,n){
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)});
  gl.drawArrays(gl.TRIANGLES,0,n);
 }
 return {set(g){
 const data=build(g),all=new Float32Array(data.length+36);all.set(data);
 let i=data.length;for(const [x,z] of [[-80,-80],[80,-80],[80,80],[-80,-80],[80,80],[-80,80]]){all.set([x,0,z,-1,0,0],i);i+=6}
 gl.bindBuffer(gl.ARRAY_BUFFER,fixed);gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);count=all.length/6;
 },frame(g,t,actions,p,{a,s,x,y,w,h}){
 gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform4f(view,Math.cos(a),Math.sin(a),2*s/w,2*s/h);gl.uniform2f(pan,x,y);gl.uniform1f(clock,t);gl.uniform1f(wind,t);
 draw(fixed,count);
 const d=animate(g,t,actions,p);
 gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);draw(dynamic,d.length/6);
 }};
}
function software(canvas){
 const ctx=canvas.getContext('2d'),bg=document.createElement('canvas'),b=bg.getContext('2d');
 let data,key;
 function paint(c,d,v){
  const list=[];
  for(let i=0;i<d.length;i+=18){
   const pts=[];let depth=0;
   for(let j=i;j<i+18;j+=6){
    const q=d.subarray(j,j+3),[x,y]=project(q,v.a);
    depth+=q[0]*Math.sin(v.a)+q[2]*Math.cos(v.a)+q[1]*.9;
    pts.push([v.w/2+(x+v.x)*v.s,v.h/2+(y+v.y)*v.s]);
   }
   list.push([depth,pts,i]);
  }
  list.sort((a,b)=>a[0]-b[0]);
  for(const [,pts,i] of list){
   c.fillStyle=c.strokeStyle='rgb('+[3,4,5].map(j=>Math.round(d[i+j]*255)).join(',')+')';
   c.beginPath();for(const pt of pts)c.lineTo(...pt);c.closePath();c.fill();c.lineWidth=.5;c.stroke();
  }
 }
 return {slow:true,set(g){data=build(g);key=null},frame(g,t,m,p,v){
  if(key!==JSON.stringify(v)){
   key=JSON.stringify(v);bg.width=canvas.width;bg.height=canvas.height;
   b.setTransform(canvas.width/v.w,0,0,canvas.height/v.h,0,0);paint(b,data,v);
  }
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(bg,0,0);
  ctx.save();ctx.scale(canvas.width/v.w,canvas.height/v.h);paint(ctx,animate(g,t,m,p),v);ctx.restore();
 }};
}
