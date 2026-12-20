import * as T from 'three'
import {setThree} from './lib/blocky/core.js'
import {Classic} from './lib/blocky/classic.js'
import {loadHairs,attachHair} from './lib/blocky/rbxhair.js'
import {renderCaptions} from './lib/blocky/captions.js'
import {shortsTravel,shortsLook} from './lib/blocky/shorts.js'
import {GradeShader} from './lib/blocky/grade-shader.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
export async function createPlatformSeven(){
 setThree(T)
 const W=1080,H=1920, sc=new T.Scene(), cam=new T.PerspectiveCamera(42,W/H,.08,155)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false})
 renderer.setSize(W,H);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const profile=shortsLook('cinematic','night','platform')
 const target=new T.WebGLRenderTarget(W,H,{samples:4})
 const grade=new T.ShaderMaterial(GradeShader)
 const u=grade.uniforms
 u.tDiffuse.value=target.texture;u.wb.value=new T.Vector3(...profile.wb);u.shadowTint.value=new T.Vector3(...profile.shadow)
 for(const key of ['lift','sat','contrast'])u[key].value=profile[key]
 grade.fragmentShader=grade.fragmentShader.replace('vec3 x = pow','c.rgb = sRGBTransferOETF(c).rgb; vec3 x = pow')
 const screen=new FullScreenQuad(grade)
 const out=document.createElement('canvas');out.width=W;out.height=H;const ctx=out.getContext('2d')
 const pack=await fetch('/faces/pack.json').then(r=>r.json()),img={}
 const hair=['10644617308','12254154663']
 await Promise.all([loadHairs(hair),document.fonts.load('700 100px Montserrat'),...[...new Set(['worried','neutral','shock','scared','oh','determined','confused','smile'].flatMap(n=>pack.faces[n]).filter(Boolean))].map(async name=>{const i=new Image();i.src='/faces/'+name;await i.decode();img[name]=i})])
 globalThis.FK_FACEPACK={pack,img}
 const group=()=>{const g=new T.Group();sc.add(g);return g}
 const unit=new T.BoxGeometry(1,1,1),mats=new Map()
 function box(x,y,z,w,h,d,c,g=sc,lit=false){
  if(typeof c==='string'){const k=c+lit;if(!mats.has(k))mats.set(k,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.8}));c=mats.get(k)}
  const o=new T.Mesh(unit,c);o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;g.add(o);return o
 }
 function texture(w,h,fn){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');fn(c,w,h)
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return tx
 }
 let seed=2241
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const panel=texture(512,1024,(c,w,h)=>{
  c.fillStyle='#242a43';c.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){c.fillStyle=['#232d49','#475875','#617698','#283859','#2b3954','#374364','#e1aa78'][Math.floor(rand()*7)];c.fillRect(x+5,y+6,51,46);c.fillStyle='#17233c';c.fillRect(x+29,y+6,3,46);c.fillRect(x+3,y+37,55,5)}
 })
 const city=new T.MeshBasicMaterial({map:panel}), city2=new T.MeshBasicMaterial({map:panel,color:'#baa8ce'})
 sc.background=new T.Color('#5d6499');sc.fog=new T.FogExp2('#54588a',.0108)
 for(let j=0;j<2;j++)for(let i=-4;i<4;i++){const h=30+rand()*51;box(i*18+6,h/2-18,-63-j*22,17,h,12,rand()>.4?city:city2)}
 for(let j=0;j<6;j++){box(-24,6,-j*16+9,10,43,15,j%2?city:city2);box(22,9,-j*16,10,53,15,city)}
 const tile=texture(512,512,(c,w,h)=>{
   c.fillStyle='#797584';c.fillRect(0,0,w,h)
   for(let i=0;i<32000;i++){c.fillStyle=rand()>.5?'#ffffff17':'#100a2219';c.fillRect(rand()*w,rand()*h,1+rand()*3,1+rand()*3)}
   c.strokeStyle='#474757';c.lineWidth=4;c.strokeRect(0,0,w,h)
 })
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(5,18)
 box(5,-.32,-18,20,.64,72,new T.MeshStandardMaterial({map:tile,roughness:.79}))
 box(-4.25,.013,-18,.49,.026,72,'#ffbc3f')
 box(-3.8,.014,-18,.065,.02,72,'#fff3cc')
 box(-9,-1.56,-17,8,.3,78,'#171a26')
 for(const x of [-10.8,-7.2])box(x,-1.14,-17,.16,.22,78,'#9291a3')
 for(let i=0;i<37;i++)box(-9,-1.32,11-i*1.6,5.5,.14,.36,'#363140')
 const glow=texture(128,128,c=>{const grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#ffffffff');grad.addColorStop(.22,'#ffffff70');grad.addColorStop(.6,'#ffffff18');grad.addColorStop(1,'#ffffff00');c.fillStyle=grad;c.fillRect(0,0,128,128)})
 function light(x,y,z,w,h,col,g=sc,opacity=.65){
   const b=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,color:col,opacity,blending:T.AdditiveBlending,depthWrite:false}))
   b.position.set(x,y,z);b.scale.set(w,h,1);g.add(b);return b
 }
 for(const x of [8,-4.65]){
  for(let i=0;i<7;i++){
   const z=-5-i*6;box(x,4.45,z,.24,8.9,.24,'#25304c');box(x,1.1,z,.42,2.2,.42,'#344060')
   box(x,8.52,z,1.15,.17,.7,'#ffdaa3',sc,true);light(x,8.41,z+.15,4,2.6,'#ffbb6d')
  }
 }
 box(1.7,9,-21,14,.4,40,'#1b2538');box(1.7,8.74,-1.1,14,.2,.3,'#1c273a')
 for(const x of [-3.5,6.5])box(x,8.7,-21,.23,.1,39,'#93fffa',sc,true)
 for(let i=0;i<13;i++){
  const z=-i*3;box(8.5,1.75,z,.2,3.5,2.99,'#344468');box(8.3,3.4,z,.11,.065,3,'#43dedc',sc,true)
 }
 const sign=texture(1536,384,(c,w,h)=>{
  c.fillStyle='#0c1023';c.fillRect(0,0,w,h);c.fillStyle='#ffbc3a';c.fillRect(0,0,328,h)
  c.font='700 212px Montserrat';c.fillStyle='#15142b';c.textAlign='center';c.fillText('07',164,266)
  c.textAlign='left';c.fillStyle='#93fff1';c.font='700 61px Montserrat';c.fillText('NORTH LINE     /     00:01',390,113)
  c.fillStyle='#ffbc62';c.font='700 132px Montserrat';c.fillText('DEPARTED',385,288)
 })
 box(.45,6.92,-5.1,8.8,2.35,.32,'#121927')
 for(const x of [-2.35,3.25])box(x,8.33,-5.1,.095,1.15,.095,'#111522')
 const signPlane=new T.Mesh(new T.PlaneGeometry(8.55,2.14),new T.MeshBasicMaterial({map:sign}));signPlane.position.set(.45,6.92,-4.926);sc.add(signPlane)
 const train=group()
 box(0,2.7,0,6.4,7.4,16,'#227780',train);box(0,2.75,8.02,6.33,7.15,.21,'#d3dedf',train)
 box(0,3.9,8.15,6.05,4.25,.08,'#131b2c',train);box(0,3.65,8.22,5.5,2.35,.065,'#1f4058',train)
 box(0,3.65,8.26,.15,2.35,.035,'#1d293c',train);box(0,1.76,8.25,6.3,.19,.06,'#ef7846',train)
 const front=texture(1024,192,(c,w,h)=>{
  c.fillStyle='#071326';c.fillRect(0,0,w,h);c.fillStyle='#ffbd5a';c.font='700 142px Montserrat';c.textAlign='center';c.fillText('07   NORTH',512,146)
 })
 const route=new T.Mesh(new T.PlaneGeometry(4.25,.78),new T.MeshBasicMaterial({map:front}));route.position.set(0,5.46,8.32);train.add(route)
 for(const x of [-2.15,2.15]){box(x,4.64,8.29,1.07,.05,.01,'#a5ccde',train,true)}
 box(0,-.22,8.15,5.8,.58,.33,'#0f1826',train)
 for(let j=0;j<3;j++)box(0,.58+.21*j,8.21,2.4,.095,.02,'#101429',train)
 box(0,6.51,0,3.5,.32,10,'#213449',train)
 for(const x of [-2.25,2.25]){box(x,.95,8.2,.95,.44,.15,'#ffffdb',train,true);light(x,.95,8.4,5,4,'#fff2b8',train,1)}
 const headlight=new T.PointLight('#ffdfa7',0,20);headlight.position.set(1.8,1.5,10);train.add(headlight)
 const hemi=new T.HemisphereLight('#c3d6ff','#e3acc6',1.1);sc.add(hemi)
 const key=new T.DirectionalLight('#ffdebb',1.47);key.position.set(-4,9,6);sc.add(key);key.castShadow=true
 Object.assign(key.shadow.camera,{left:-8,right:8,bottom:-9,top:9,near:.1,far:32});key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.018
 const back=new T.DirectionalLight('#70dcff',1.75);back.position.set(4,6,-5);sc.add(back)
 const warm=new T.PointLight('#ffac60',14,12);warm.position.set(-3,6,1);sc.add(warm)
 const side=new T.PointLight('#7cf8ff',33,14);side.position.set(4,5,-3);sc.add(side)
 function person(name,id,color,kind){
   const ch=Classic({name,seed:42,body:'normal',face:'neutral',hair:{style:'none'},skinKeep:true,skin:'#ffcfaa',top:{kind,color,inner:'#f6efd9'},pants:{kind:'cargo',color:'#22263b'}})
   ch.identity='sample';attachHair(ch,id);ch.root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});sc.add(ch.root);return ch
 }
 const a=person('Ravi',hair[0],'#d85322','jacket'),b=person('Sam',hair[1],'#206372','hoodie')
 const words=['The','last','train','left.','So','what','was','coming','back?'].map((word,i)=>({word,start:[0,.26,.58,1.12,1.94,2.26,2.74,3.1,3.79][i],end:[.26,.58,1.12,1.67,2.26,2.74,3.1,3.79,4.34][i]}))
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 function frame(t){
   const shot=t<1.12?0:t<1.94?1:t<3.1?2:3, u=t-[0,1.12,1.94,3.1][shot]
   const turn=ease((t-2.17)/.46), hand=ease((t-.07)/.44)-ease((t-1.24)/.4)
   a.root.position.set(-1.87,0,0);a.root.rotation.y=.25-turn*.75
   b.root.position.set(2.52,0,-1.5);b.root.rotation.y=-.49-ease((t-2.46)/.42)*.94
   a.pose({head:[-2+Math.sin(t*6)*3,4-turn*10,-3+turn*4],armL:[hand*57+3,hand*3+4],armR:[7+turn*12,6],torso:[1,-5*turn,0]})
   b.pose({head:[-4,-14+Math.sin(t*3)*8,-6],armR:[-2,7],armL:[8+Math.sin(t*4)*3,7]})
   a.setFace(t<1.95?'worried':t<2.33?'confused':'shock');b.setFace(t<2.56?'neutral':'scared')
   train.position.set(-9,0,-50+32*ease((t-2.60)/2.05));headlight.intensity=6*turn
   const [p,q,fov,frameType]=[
    [[-.7,3.05,16.7],[.3,3.8,-.3],50,'wide'],
    [[.45,6.92,-1.65],[.45,6.92,-4.93],141,'medium'],
    [[-2.45,4.2,5.3],[-1.89,4.2,0],47,'close'],
    [[-5.1,3.15,4.7],[-7.2,2.45,-8.6],45,'wide']
   ][shot]
   cam.position.set(...p); const look=new T.Vector3(...q)
   if(shot===3)look.x=-5.1+(-3.9)*(4.7+8.6)/(4.7-train.position.z-8.2); const d=cam.position.distanceTo(look);cam.position.lerp(look,shortsTravel(u,d,frameType,.11*d)/d)
   cam.fov=fov;cam.lookAt(look);cam.updateProjectionMatrix()
   renderer.setRenderTarget(target);renderer.render(sc,cam);renderer.setRenderTarget(null);screen.render(renderer)
   ctx.drawImage(renderer.domElement,0,0)
   renderCaptions({ctx,W,H,words,raw:t,story:{caption:'shorts'}})
 }
 return { canvas:out, frame, duration:4.4, fps:60 }
}
