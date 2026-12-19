import {useEffect,useRef,useState} from 'react'
import bank from './cups.json'
import {trials} from './ThrowLab'
const cups=['H23','H47','H113','H31'].map(h=>trials.find(t=>t[1]===2&&t[2]===h)!)

const labels=['Base','RL 45','RL 90']

export function Swing({inspect}:{inspect?:(h:string)=>void}={}){
 const [which,pick]=useState(0)
 const [mode,select]=useState(3), [zoom,focus]=useState(false)
 const trial=cups[which]
 const [board,compare]=useState(true),[attempt,cycle]=useState(0)
 const originals=[bank[which],bank[which+4],bank[which+8]]
 const errors=[4,2,3].map(exp=>trials.filter(t=>t[1]===exp&&t[2]===trial[2]))
 const selected=errors.map(rows=>rows[attempt%rows.length])
 // Shared release isolates endpoint differences. These curves are illustrations.
 const runs=board?selected.map(row=>{
  const base=originals[0],last=base[base.length-1]
  return base.map(f=>{
   const t=Math.max(0,f[0]/last[0]),weight=t*t
   const point=f.slice()
   point[7]+=weight*((trial[13]+row[16])/1000-last[7])
   point[8]+=weight*((trial[14]+row[17])/1000-last[8])
   point[9]+=weight*(.9+trial[15]/1000-last[9])
   return point
  })
 }):originals
 const ends=runs.map(f=>f[f.length-1])
 const miss=ends.map((f,i)=>board?selected[i][9]:Math.hypot(f[7]*1000-trial[13],f[8]*1000-trial[14]))
 const first=Math.min(...originals.map(r=>r[0][0])),lastTime=Math.max(...ends.map(r=>r[0]))
 const mount=useRef<HTMLDivElement>(null), clock=useRef(200), play=useRef(false)
 const [time,set]=useState(200),[playing,toggle]=useState(false),[fail,error]=useState(false)
 const view=useRef({mode,zoom})
 view.current={mode,zoom}
 function startRun(){focus(false);clock.current=first;play.current=true;toggle(true)}
 function place(i:number){
  pick(i);cycle(0);focus(false);clock.current=board?bank[i][0][0]:Math.min(...[0,4,8].map(k=>bank[k+i][0][0]));set(clock.current);toggle(true);play.current=true
 }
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
   const colors=[0x1d594c,0x605487,0xba471e]
   const target=new V(trial[13]/1000,trial[14]/1000,.9+trial[15]/1000)
   const vessels=cups.map((c,i)=>{
    const group=new T.Group()
    group.position.set(c[13]/1000,c[14]/1000,.9+c[15]/1000)
    scene.add(group)
    const cup=new T.Mesh(new T.CylinderGeometry(.046,.032,.13,64,1,true),new T.MeshStandardMaterial({color:i===which?0x47786c:0x959e95,transparent:true,opacity:i===which?.42:.2,side:T.DoubleSide,depthWrite:false}))
    cup.rotation.x=pi/2;cup.position.z=-.065;group.add(cup)
    for(const [r,z] of [[.046,0],[.032,-.13]]){
     const band=new T.Mesh(new T.TorusGeometry(r,.0024,12,80),new T.MeshStandardMaterial({color:i===which?0x143e34:0x89948b}))
     band.position.z=z;group.add(band)
    }
    rod(group,[0,0,-.135],[0,0,-.13],.033,i===which?0x143e34:0x859188)
    return group
   })
   const limit=new T.Mesh(new T.TorusGeometry(.026,.00065,10,80),new T.MeshBasicMaterial({color:0xb58342}))
   limit.position.copy(target);scene.add(limit)
   const dots=errors.map((rows,i)=>rows.map(row=>{
    const dot=new T.Mesh(new T.SphereGeometry(.0029,16,12),new T.MeshStandardMaterial({color:colors[i]}))
    dot.position.copy(target).add(new V(row[16]/1000,row[17]/1000,.003));scene.add(dot)
    return dot
   }))
   rod(scene,[0,0,-.16],[0,0,.035],.18,black)
   const grid=new T.GridHelper(3.4,34,0xb0b6ac,0xdce0d7)
   grid.rotation.x=pi/2;grid.position.set(.62,0,-.165);scene.add(grid)
   const floor=new T.Mesh(new T.PlaneGeometry(3.4,3.4),new T.ShadowMaterial({opacity:.15}))
   floor.position.set(.62,0,-.166);floor.receiveShadow=true;scene.add(floor)
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
   light.castShadow=true;light.shadow.mapSize.set(1024,1024)
   Object.assign(light.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:10})
   light.shadow.camera.updateProjectionMatrix()
   root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true})
   vessels.forEach(v=>v.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true}))
   const paths=runs.map((frames,i)=>{
    const points=frames.filter(f=>f[0]>=-8).map(f=>new V(...f.slice(7)))
    const trail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),100,.0028,8,false),new T.MeshBasicMaterial({color:colors[i],transparent:true}))
    const ball=new T.Mesh(new T.SphereGeometry(.02,32,20),new T.MeshStandardMaterial({color:colors[i],roughness:.65}))
    const mark=new T.Mesh(new T.TorusGeometry(.004,.0009,10,32),new T.MeshBasicMaterial({color:colors[i]}))
    mark.position.copy(points[points.length-1]);mark.position.z=target.z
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
   let yaw=-.41,start=0,angle=0,dirty=true,visible=true
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start=e.clientX;angle=yaw}
   el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId)){yaw=angle+(e.clientX-start)*.009;dirty=true}}
   el.onpointerup=e=>{
    if(Math.abs(e.clientX-start)>5||view.current.zoom)return
    const rect=el.getBoundingClientRect(),ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),cam)
    const hit=ray.intersectObjects(vessels,true)[0]
    if(hit){const idx=vessels.findIndex(v=>v===hit.object.parent);if(idx>=0)place(idx)}
   }
   const size=new ResizeObserver(()=>{
    const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
    renderer.setSize(w,h);cam.top=Math.max(.96,1.12*h/w);cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix();dirty=true
   });size.observe(el)
   const eye=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true});eye.observe(el)
   let last=performance.now(),drawn=-999,previous=-1,close=false
   if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&clock.current===200)startRun()
   renderer.setAnimationLoop(now=>{
    const dt=Math.max(0,Math.min(now-last,60));last=now
    if(!visible)return
    const {mode,zoom}=view.current
    if(play.current){clock.current=Math.min(lastTime,clock.current+dt*.27);set(Math.round(clock.current));if(clock.current>=lastTime){pause();focus(true)}}
    if(!dirty&&drawn===clock.current&&previous===mode&&close===zoom)return
    previous=mode;close=zoom;drawn=clock.current;dirty=false
    vessels.forEach((v,i)=>v.visible=!zoom||i===which)
    limit.visible=zoom
    dots.forEach((list,i)=>list.forEach(dot=>dot.visible=board&&zoom&&(mode===3||mode===i)))
    const arm=sample(mode===3?2:mode,drawn)
    joints.forEach((j,k)=>j.rotation.z=arm[k+1])
    jaws.forEach((j,k)=>j.position.x=(k?1:-1)*(.028+.013*Math.max(0,Math.min(1,drawn/65))))
    paths.forEach(({trail,ball,mark},i)=>{
     const active=mode===3||i===mode
     trail.visible=active&&!zoom;trail.material.opacity=zoom?.38:.8
     ball.visible=active&&!zoom&&(drawn>=0||mode===i||mode===3&&i===2)
     mark.visible=active&&(zoom||drawn>=ends[i][0])
     const f=sample(i,drawn)
     ball.position.set(f[7],f[8],f[9])
     if(drawn>=ends[i][0])ball.position.z=target.z
    })
    const centre=zoom?target:new V(.58,0,.59)
    cam.zoom=zoom?Math.min(cam.top,cam.right)/.085:1
    cam.position.set(3*Math.sin(yaw),-3*Math.cos(yaw),zoom?18:1.87).add(centre)
    cam.lookAt(centre);cam.updateProjectionMatrix()
    renderer.render(scene,cam)
   })
   dispose=()=>{renderer.setAnimationLoop(null);eye.disconnect();size.disconnect();scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.GridHelper){o.geometry.dispose();o.material.dispose()}});light.shadow.dispose();renderer.dispose();renderer.domElement.remove();el.onpointerup=el.onpointerdown=el.onpointermove=null}
  }).catch(()=>{if(!dead)error(true)})
  return ()=>{dead=true;dispose()}
 },[which,board,attempt])
 if(fail)return <img src={new URL('./lab.webp',import.meta.url).href} alt="UR7e and the hexagonal target board"/>
 return <div className="viewer">
  <div className="cupRow">{cups.map((c,i)=><button key={i} aria-pressed={which===i} onClick={()=>place(i)}>{c[2]}</button>)}<button onClick={()=>place((which+1+Math.floor(Math.random()*3))%4)}>Random cup</button></div>
  <div className="replayChoice">{['Board replay','MuJoCo'].map((name,i)=><button key={name} aria-pressed={board===(i===0)} onClick={()=>{compare(i===0);cycle(0);startRun()}}>{name}</button>)}
  {board&&<button onClick={()=>{cycle(attempt+1);startRun()}}>Next trials →</button>}</div>
  <div className="simTabs">{[...labels,'Overlay'].map((n,i)=><button key={n} aria-pressed={mode===i} onClick={()=>{select(i);startRun()}}>{n}</button>)}</div>
  <div className="canvas" ref={mount} aria-label={(board?"Board replay at ":"MuJoCo replay at ")+trial[2]+". Drag to rotate."}/>
  <div className="cupData">{trial[2]} · {board?'Recorded endpoints · illustrative flight':'Simulated crossings'} · 26 mm allowance</div>
  <div className="simScores" aria-live="polite">{labels.map((n,i)=><span key={n}>{n}{board?' #'+selected[i][0]:''} <b>{Math.abs(26-miss[i]).toFixed(1)} mm {miss[i]<=26?'inside':'outside'}</b></span>)}</div>
  <div className="controls"><button onClick={()=>{if(zoom)focus(false);if(playing)return pause();if(clock.current>=lastTime)return startRun();play.current=true;toggle(true)}}>{playing?'Pause':time>=lastTime?'Replay':'Play'}</button>
  <input type="range" min={first} max={lastTime} aria-label="Milliseconds relative to simulated separation" value={time} onChange={e=>{focus(false);seek(+e.target.value)}}/>
  <output>{time>0?'+':''}{time} ms</output></div>
  <button className="cue" onClick={()=>{focus(!zoom);seek(zoom?190:lastTime)}}>{zoom?'See full swing':'Inspect landing'}</button> · Drag to rotate
  {inspect&&<button className="cue" onClick={()=>{pause();inspect(trial[2])}}>View {trial[2]} footage ↓</button>}
  <div className="simNote">{zoom?(board?'Rings mark selected trials. Dots show all trials. Gold is the clearance boundary.':'Rings mark simulated crossings. Gold is the clearance boundary.'):'Separation at 0 ms · Replay stops at the target plane.'}</div>
 </div>
}
