import {useEffect,useRef,useState} from 'react'
import runs from './rollouts.json'
const labels=['Base','RL 45','RL 90']
const ends=runs.map(f=>f[f.length-1])
const miss=ends.map(f=>(1000*Math.hypot(f[7]-1.45,f[8])).toFixed(1))

export function Swing(){
 const mount=useRef<HTMLDivElement>(null), clock=useRef(200), play=useRef(false)
 const [time,set]=useState(200),[playing,toggle]=useState(false),[fail,error]=useState(false)
 const [mode,select]=useState(3), [zoom,focus]=useState(false)
 const view=useRef({mode,zoom})
 view.current={mode,zoom}
 function startRun(){clock.current=-359;play.current=true;toggle(true)}
 function pause(){play.current=false;toggle(false)}
 function seek(t:number){pause();clock.current=t;set(t)}
 useEffect(()=>{
  const el=mount.current!
  let dead=false,dispose=()=>{}
  import('three').then(T=>{
   if(dead)return
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
   renderer.setPixelRatio(Math.min(devicePixelRatio,2))
   el.appendChild(renderer.domElement)
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,20)
   cam.up.set(0,0,1)
   const light=new T.DirectionalLight(0xfff7ee,3)
   light.position.set(-1,-2,4)
   const rim=new T.DirectionalLight(0xc4ecff,2.4)
   rim.position.set(2,2,1)
   scene.add(light,rim,new T.HemisphereLight(0xffffff,0xc6cbdb,1.9))
   const V=T.Vector3, pi=Math.PI
   const steel=0xabb3bb,blue=0x63a6cd,black=0x222933
   function rod(parent:import('three').Object3D,a:number[],b:number[],r:number,color:number){
    const from=new V(...a),to=new V(...b),axis=to.clone().sub(from)
    const m=new T.Mesh(new T.CylinderGeometry(r,r,axis.length(),48),new T.MeshStandardMaterial({color,metalness:color===steel?.42:.15,roughness:.36}))
    m.position.lerpVectors(from,to,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),axis.normalize());parent.add(m)
   }
   // Nominal link origins from Universal_Robots_ROS2_Description/config/ur7e/default_kinematics.yaml.
   const root=new T.Group();scene.add(root);root.rotation.z=pi;root.position.z=.9
   let parent=root
   const joints=[[0,0,.1625,0],[0,0,0,pi/2],[-.425,0,0,0],[-.3922,0,.1333,0],[0,-.0997,0,pi/2],[0,.0996,0,pi/2]].map(([x,y,z,rx],i)=>{
    const origin=new T.Group(),j=new T.Group()
    origin.position.set(x,y,z);origin.rotation.set(rx,i===5?pi:0,i===5?pi:0,'ZYX')
    parent.add(origin);origin.add(j);parent=j;return j
   })
   rod(root,[0,0,-.9],[0,0,0],.095,black)
   rod(root,[0,0,-.018],[0,0,.018],.122,steel)
   rod(root,[0,0,.018],[0,0,.15],.075,steel)
   rod(root,[0,0,.055],[0,0,.065],.076,black)
   function motor(i:number,z:number,r:number){
    const j=joints[i]
    rod(j,[0,0,z-r],[0,0,z+r],r,steel)
    for(const s of [-1,1]){
     rod(j,[0,0,z+s*r],[0,0,z+s*(r+.012)],r*.94,blue)
     rod(j,[0,0,z+s*r*.72],[0,0,z+s*r*.82],r*1.015,black)
    }
   }
   motor(1,0,.076);motor(2,0,.065);motor(3,0,.052);motor(4,0,.047);motor(5,-.03,.044)
   rod(joints[1],[0,0,0],[-.425,0,0],.046,steel)
   rod(joints[2],[0,0,0],[0,0,.1333],.052,steel)
   rod(joints[2],[0,0,.1333],[-.3922,0,.1333],.039,steel)
   rod(joints[3],[0,0,0],[0,-.0997,0],.04,steel)
   rod(joints[4],[0,0,0],[0,.0996,0],.039,steel)
   rod(parent,[0,0,0],[0,0,.108],.041,black)

   const jaws=[-1,1].map(()=>{const j=new T.Group();parent.add(j);rod(j,[0,0,.103],[0,0,.17],.009,black);return j})
   const colors=[0x0f7666,0x6957bc,0xda460c]
   const target=new V(1.45,0,.15)
   const cup=new T.Mesh(new T.CylinderGeometry(.046,.032,.13,64,1,true),new T.MeshStandardMaterial({color:0x2b8174,transparent:true,opacity:.37,side:T.DoubleSide,depthWrite:false}))
   cup.rotation.x=pi/2;cup.position.set(1.45,0,.085);scene.add(cup)
   function ring(r:number,z:number,width:number,color:number){
    const band=new T.Mesh(new T.TorusGeometry(r,width,12,80),new T.MeshStandardMaterial({color}))
    band.position.set(1.45,0,z);scene.add(band)
   }
   ring(.046,.15,.0027,0x143e34);ring(.032,.02,.002,0x143e34)
   ring(.097,.005,.003,0x679d89);ring(.14,.005,.001,0x679d89)
   rod(scene,[1.45,0,.003],[1.45,0,.019],.034,0x143e34)
   rod(scene,[0,0,0],[0,0,.035],.18,black)
   const grid=new T.GridHelper(3.4,34,0x9caea3,0xcdd6cd)
   grid.rotation.x=pi/2;grid.position.x=.62;scene.add(grid)
   const paths=runs.map((frames,i)=>{
    const points=frames.filter(f=>f[0]>=-8).map(f=>new V(...f.slice(7)))
    const trail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),100,.0028,8,false),new T.MeshBasicMaterial({color:colors[i],transparent:true}))
    const ball=new T.Mesh(new T.SphereGeometry(.02,32,20),new T.MeshStandardMaterial({color:colors[i],roughness:.65}))
    const mark=new T.Mesh(new T.SphereGeometry(.0021,20,12),new T.MeshBasicMaterial({color:colors[i]}))
    mark.position.copy(points[points.length-1]);mark.position.z=.15
    scene.add(trail,ball,mark)
    return {trail,ball,mark}
   })
   function sample(i:number,t:number){
    const frames=runs[i]
    let k=1
    while(k<frames.length-1&&frames[k][0]<t)k++
    const a=frames[k-1],b=frames[k],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])))
    return a.map((v,j)=>v+u*(b[j]-v))
   }
   let yaw=.28,start=0,angle=0,dirty=true,visible=true
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start=e.clientX;angle=yaw}
   el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId)){yaw=angle+(e.clientX-start)*.009;dirty=true}}
   const size=new ResizeObserver(()=>{
    const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
    renderer.setSize(w,h);cam.top=Math.max(.79,1.1*h/w);cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix();dirty=true
   });size.observe(el)
   const eye=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true});eye.observe(el)
   let last=performance.now(),drawn=-999,previous=-1,close=false
   if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&clock.current===200)startRun()
   renderer.setAnimationLoop(now=>{
    const dt=Math.max(0,Math.min(now-last,60));last=now
    if(!visible)return
    const {mode,zoom}=view.current
    if(play.current){clock.current=Math.min(660,clock.current+dt*.27);set(Math.round(clock.current));if(clock.current>=660)pause()}
    if(!dirty&&drawn===clock.current&&previous===mode&&close===zoom)return
    previous=mode;close=zoom;drawn=clock.current;dirty=false
    const arm=sample(mode===3?2:mode,drawn)
    joints.forEach((j,k)=>j.rotation.z=arm[k+1])
    jaws.forEach((j,k)=>j.position.x=(k?1:-1)*(.028+.013*Math.max(0,Math.min(1,drawn/65))))
    paths.forEach(({trail,ball,mark},i)=>{
     const active=mode===3||i===mode
     trail.visible=active;trail.material.opacity=zoom?.38:.8
     ball.visible=active&&(drawn>=0||mode===i||mode===3&&i===2)
     mark.visible=active&&zoom
     const f=sample(i,drawn)
     ball.position.set(f[7],f[8],f[9])
     // After the last simulation sample, illustrate entry only. No contact model.
     const dt=Math.max(0,drawn-ends[i][0])/1000
     ball.position.z-=Math.min(.11,dt*4)
     if(zoom&&dt>.03)ball.visible=false
    })
    const centre=zoom?target:new V(.695,0,.61)
    cam.zoom=zoom?Math.min(cam.top,cam.right)/.085:1
    cam.position.set(3*Math.sin(yaw),-3*Math.cos(yaw),zoom?18:1.04).add(centre)
    cam.lookAt(centre);cam.updateProjectionMatrix()
    renderer.render(scene,cam)
   })
   dispose=()=>{renderer.setAnimationLoop(null);eye.disconnect();size.disconnect();scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.GridHelper){o.geometry.dispose();o.material.dispose()}});renderer.dispose();renderer.domElement.remove();el.onpointerdown=el.onpointermove=null}
  }).catch(()=>{if(!dead)error(true)})
  return ()=>{dead=true;dispose()}
 },[])
 if(fail)return <img src={new URL('./lab.webp',import.meta.url).href} alt="UR7e and the hexagonal target board"/>
 return <div className="viewer">
  <div className="simTabs">{[...labels,'Overlay'].map((n,i)=><button key={n} aria-pressed={mode===i} onClick={()=>{select(i);startRun()}}>{n}</button>)}</div>
  <div className="canvas" ref={mount} aria-label="MuJoCo replay at 1.45 metres. Drag to rotate."/>
  <div className="simScores">{labels.map((n,i)=><span key={n}>{n} <b>{miss[i]} mm</b></span>)}</div>
  <div className="controls"><button onClick={()=>{if(playing)return pause();if(clock.current>=660)return startRun();play.current=true;toggle(true)}}>{playing?'Pause':time>=660?'Replay':'Play'}</button>
  <input type="range" min="-359" max="660" aria-label="Milliseconds relative to simulated separation" value={time} onChange={e=>seek(+e.target.value)}/>
  <output>{time>0?'+':''}{time} ms</output></div>
  <button className="cue" onClick={()=>{focus(!zoom);seek(zoom?190:660)}}>{zoom?'See full swing':'Inspect the rim'}</button> · Drag to rotate
  <div className="simNote">MuJoCo · One throw per controller · Simulated miss at 1.45 m</div>
 </div>
}
