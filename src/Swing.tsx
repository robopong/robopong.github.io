import {useEffect,useRef,useState} from 'react'
import {frames} from './run'

export function Swing(){
 const mount=useRef<HTMLDivElement>(null), clock=useRef(295), play=useRef(false)
 const [time,set]=useState(295),[playing,toggle]=useState(false),[fail,error]=useState(false)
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
   const root=new T.Group();scene.add(root);root.rotation.z=pi
   let parent=root
   const joints=[[0,0,.1625,0],[0,0,0,pi/2],[-.425,0,0,0],[-.3922,0,.1333,0],[0,-.0997,0,pi/2],[0,.0996,0,pi/2]].map(([x,y,z,rx],i)=>{
    const origin=new T.Group(),j=new T.Group()
    origin.position.set(x,y,z);origin.rotation.set(rx,i===5?pi:0,i===5?pi:0,'ZYX')
    parent.add(origin);origin.add(j);parent=j;return j
   })
   rod(root,[0,0,-.38],[0,0,0],.095,black)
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
   const tip=new T.Object3D();tip.position.z=.16;parent.add(tip)
   const jaws=[-1,1].map(()=>{const j=new T.Group();parent.add(j);rod(j,[0,0,.103],[0,0,.17],.009,black);return j})
   function pose(t:number){
    let i=1;while(i<frames.length-1&&frames[i][0]<t)i++
    const a=frames[i-1],b=frames[i],u=(t-a[0])/(b[0]-a[0])
    joints.forEach((j,k)=>j.rotation.z=a[k+1]+u*(b[k+1]-a[k+1]))
    jaws.forEach((j,k)=>j.position.x=(k?1:-1)*(.027+.012*Math.max(0,Math.min(1,t/75))))
    return tip.getWorldPosition(new V())
   }
   for(let t=-400;t<=800;t+=40){
    const dot=new T.Mesh(new T.SphereGeometry(t===0?.021:.006,20,16),new T.MeshBasicMaterial({color:t===0?0xf04b14:0x859090}))
    dot.position.copy(pose(t));scene.add(dot)
   }
   const grid=new T.GridHelper(2.6,26,0xc7c9c3,0xd8dad4);grid.rotation.x=pi/2;grid.position.z=-.38;scene.add(grid)
   let yaw=.46,start=0,angle=0,dirty=true,visible=true
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start=e.clientX;angle=yaw}
   el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId)){yaw=angle+(e.clientX-start)*.009;dirty=true}}
   const size=new ResizeObserver(()=>{
    const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
    renderer.setSize(w,h);cam.top=Math.max(.81,.65*h/w);cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix();dirty=true
   });size.observe(el)
   const eye=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true});eye.observe(el)
   let last=performance.now(),drawn=-999
   renderer.setAnimationLoop(now=>{
    const dt=Math.max(0,Math.min(now-last,60));last=now
    if(!visible)return
    if(play.current){clock.current=Math.min(940,clock.current+dt*.33);set(Math.round(clock.current));if(clock.current>=940)pause()}
    if(!dirty&&drawn===clock.current)return
    drawn=clock.current;dirty=false;pose(drawn)
    cam.position.set(.43+3*Math.sin(yaw),-3*Math.cos(yaw),1.01);cam.lookAt(.43,0,.35)
    renderer.render(scene,cam)
   })
   dispose=()=>{renderer.setAnimationLoop(null);eye.disconnect();size.disconnect();scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.GridHelper){o.geometry.dispose();o.material.dispose()}});renderer.dispose();renderer.domElement.remove();el.onpointerdown=el.onpointermove=null}
  }).catch(()=>{if(!dead)error(true)})
  return ()=>{dead=true;dispose()}
 },[])
 if(fail)return <img src={new URL('./lab.webp',import.meta.url).href} alt="UR7e and the hexagonal target board"/>
 return <div className="viewer">
  <div className="canvas" ref={mount} aria-label="UR7e swing. Drag horizontally to rotate the view."/>
  <div className="controls"><button onClick={()=>{if(playing)return pause();if(clock.current>=940||clock.current===295)clock.current=-480;play.current=true;toggle(true)}}>{playing?'Pause':time>=940?'Replay':'Play swing'}</button>
  <input type="range" min="-480" max="940" aria-label="Time from gripper command in milliseconds" value={time} onChange={e=>seek(+e.target.value)}/>
  <output>{time>0?'+':''}{time} ms</output></div>
  <button className="cue" onClick={()=>seek(0)}>Jump to opening command</button> · Drag to rotate
 </div>
}
