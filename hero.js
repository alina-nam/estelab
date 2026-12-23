const T=THREE, cv=document.querySelector('canvas'), loader=new T.TextureLoader()
const tx=images.map(row=>row.map(url=>loader.load(url)))
const ready=Promise.all(tx.flat().map(t=>new Promise((resolve,reject)=>{let n=0,timer=setInterval(()=>{if(t.image||++n>1500){clearInterval(timer);resolve()}},40)})))
let renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,30)
camera.position.z=6
const uniforms={tex:{value:null},grid:{value:0},clay:{value:0},scan:{value:0},mode:{value:0},flank:{value:0}}
const material=new T.ShaderMaterial({uniforms,vertexShader:`
varying vec3 N,P;varying vec2 U;void main(){N=normalMatrix*normal;P=position;U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,fragmentShader:`
varying vec3 N,P;varying vec2 U;uniform sampler2D tex;uniform float grid,clay,scan,mode,flank;
void main(){
 vec3 n=normalize(N);
 float f=pow(1.-clamp(n.z,0.,1.),2.);
 float l=clamp(dot(n,normalize(vec3(-.65,.62,.44))),0.,1.);
 vec3 ivory=mix(vec3(.205,.092,.40),vec3(.99,.97,1.),.14+.57*l+.07*n.z);
 ivory+=vec3(.145,.135,.18)*pow(max(0.,dot(n,normalize(vec3(-.38,.44,.81)))),24.)+f*.33;
 vec3 skin=texture2D(tex,U).rgb;
 vec3 c=mix(skin*(1.-mode*(.4-.44*l)),ivory,clay);
 if(flank>.0)c=mix(c,ivory,smoothstep(-.005,.005,flank-1.0-P.x));
 float v=P.y-.16*P.z-.08*P.x*P.x;
 float u=P.x*(1.15-.28*P.z);
 vec2 a=vec2(u,v)*vec2(17.,21.);
 vec2 edge=abs(fract(a-.5)-.5)/max(fwidth(a),vec2(.0001));
 float net=1.-smoothstep(.0,.85,min(edge.x,edge.y));
 float dotp=1.-smoothstep(.34,1.6,length(edge));
 float d=abs(v-scan);
 float sweep=exp(-d*11.);
 float q=smoothstep(.03,.5,abs(P.x))+.53*smoothstep(.31,.61,P.y);
 float str=grid*(.04+.57*sweep+.18*q);
 c=mix(c,vec3(.96,.93,1.),clamp(str*(net*.67+dotp*1.35),0.,1.));
 c+=grid*(.12*sweep+.58*exp(-d*285.)+f*.6)*vec3(.76,.64,1.);
 float fade=smoothstep(.57,.85,abs(P.x))*smoothstep(.0,.54,.42-P.z);
 c=mix(c,vec3(.63,.49,.82)+(.3*dotp+.16*net+.12*sweep),fade*.87);
 gl_FragColor=vec4(c,1.);
}`})
const gs=data.map(d=>{if(!d)return null;let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setIndex(d.f);g.computeVertexNormals();return g})
const face=new T.Mesh(gs[2],material);scene.add(face)
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthWrite:false,vertexShader:`varying vec2 V;void main(){V=uv;gl_Position=vec4(position.xy,.9999,1.);}`,fragmentShader:`
varying vec2 V;uniform float mode;
void main(){
 vec2 a=(V-.5)*vec2(.889,1.);
 float r=length(a);
 vec3 c=mix(vec3(.061,.041,.092),vec3(.50,.37,.69),exp(-3.9*length(a-vec2(.12,-.07))));
 c+=vec3(.26,.22,.35)*smoothstep(.21,.56,-a.y+.23*a.x);
 float alpha=0.;
 for(int i=0;i<4;i++){float R=.388+.023*float(i);alpha+=1.-smoothstep(.0001,.001,abs(r-R));}
 c+=alpha*.11*mode;
 c+=(fract(sin(dot(V,vec2(311.,119.)))*35287.1)-.5)*.015;
 gl_FragColor=vec4(c,1.);
}`}))
bg.renderOrder=-5;bg.frustumCulled=false;renderer.setClearColor(0,0)
let prev=''
function draw({i=2,j=0,yaw=-24,pitch=0,z=1,grid=1,clay=0,scan=0,mode=1,flank=0,y=0,x=0}={}){
 if(prev!==i+'-'+j){face.geometry=gs[i];face.geometry.setAttribute('uv',new T.Float32BufferAttribute(data[i].uv[j],2));uniforms.tex.value=tx[i][j];prev=i+'-'+j}
 for(const [k,v] of Object.entries({grid,clay,scan,mode,flank}))uniforms[k].value=v
 face.rotation.set(pitch*Math.PI/180,yaw*Math.PI/180,0,'YXZ')
 face.rotation.z=.057;face.position.set(x,y,0)
 let h=1.255/z,w=h*cv.width/cv.height
 Object.assign(camera,{left:-w,right:w,top:h,bottom:-h});camera.updateProjectionMatrix();renderer.render(scene,camera)
}
function film(k,t){
 const v=2*Math.PI*t
 if(k==='cover')draw({yaw:-24+12*Math.sin(v),pitch:-6+4*Math.sin(v),z:1.75+.09*Math.sin(v),y:-.08,scan:.76*Math.sin(v+.26),flank:1.13+.23*Math.sin(v),grid:1})
 if(k==='turn')draw({yaw:-29*Math.cos(v),pitch:-4*Math.sin(v),scan:.97*Math.sin(v*2+.24),z:1+.08*Math.sin(v)**2,grid:.94})
 if(k==='last')draw({clay:1,yaw:-30+12*Math.sin(v),pitch:-9,z:1.14,y:-.04,scan:Math.cos(v)*.95,grid:.75})
}
