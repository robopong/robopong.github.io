import {useEffect,useRef,useState} from 'react'
import data from './comparison.json'
import poses from './armPoses.json'
import {makeArm} from './makeArm'

const runs=data[0].runs
const colors=['#fff269','#f6b5d3','#00e58e']
const names=['Base','RL 45 min','RL 90 min']
const paths=runs.map(r=>r.held.concat(r.flight.slice(1)))
function sample(rows:number[][],u:number){
 const i=Math.min(159,Math.floor(u))
 return rows[i].map((v,j)=>v+(rows[i+1][j]-v)*(u-i))
}

export function ArmReplay(){
 const host=useRef<HTMLDivElement>(null)
 const [policy,choose]=useState(0),[playing,play]=useState(false)
 const [time,seek]=useState(0)
 const frame=useRef({time,policy})
 frame.current={time,policy}
 const [take,restart]=useState(0)
 const end=poses[policy].end
 const reset=useRef(()=>{})
 useEffect(()=>{
  if(!playing)return
  const start=performance.now()-time*2500
  let id=0
  function tick(){
   const next=Math.min(end,(performance.now()-start)/2500)
   seek(next)
   if(next<end)id=requestAnimationFrame(tick)
   else play(false)
  }
  tick()
  return ()=>cancelAnimationFrame(id)
 },[playing,end,take])
 useEffect(()=>{
  let dead=false,dispose=()=>{}
  const el=host.current!
  Promise.all([import('three'),import('three/examples/jsm/controls/OrbitControls.js')]).then(([T,{OrbitControls}])=>{
   if(dead)return
   const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
   renderer.setPixelRatio(Math.min(2,devicePixelRatio))
   el.append(renderer.domElement)
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,30)
   cam.up.set(0,0,1)
   cam.position.set(1.35,-3,1.63)
   const control=new OrbitControls(cam,renderer.domElement)
   control.target.set(.42,0,.76)
   control.enablePan=false
   control.minZoom=.65
   control.maxZoom=8
   control.maxPolarAngle=Math.PI*.5
   control.update()
   control.saveState()
   reset.current=()=>control.reset()
   const key=new T.DirectionalLight(0xfff4e6,3)
   key.position.set(-1,-2,4)
   const rim=new T.DirectionalLight(0xd7eaff,2)
   rim.position.set(2,1,2)
   scene.add(key,rim,new T.HemisphereLight(0xffffff,0xc1cbde,2))
   const {joints,jaws}=makeArm(T,scene)
   const grid=new T.GridHelper(3,30,0xa7b9ad,0xd7ddd5)
   grid.rotation.x=Math.PI/2
   scene.add(grid)
   const ring=new T.Mesh(new T.TorusGeometry(.046,.003,12,80),new T.MeshBasicMaterial({color:0x344641}))
   ring.position.set(...data[0].target as [number,number,number])
   scene.add(ring)
   const ball=new T.Mesh(new T.SphereGeometry(.02,32,24),new T.MeshStandardMaterial({color:0xffad33}))
   scene.add(ball)
   const traces=paths.map((path,k)=>{
    const points=path.map(p=>new T.Vector3(...p))
    const mesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),240,.003,8,false),new T.MeshBasicMaterial({color:colors[k],transparent:true}))
    scene.add(mesh)
    return mesh
   })
   function size(){
    const aspect=el.clientWidth/Math.max(1,el.clientHeight)
    const h=Math.max(.96,.73/aspect)
    Object.assign(cam,{left:-h*aspect,right:h*aspect,top:h,bottom:-h})
    cam.updateProjectionMatrix()
    renderer.setSize(el.clientWidth,el.clientHeight)
   }
   const resize=new ResizeObserver(size)
   resize.observe(el);size()
   let prior='',dirty=true
   control.addEventListener('change',()=>dirty=true)
   renderer.setAnimationLoop(()=>{
    const {time:t,policy:k}=frame.current
    const stamp=[t,k,el.clientWidth,el.clientHeight].join()
    if(!dirty&&prior===stamp)return
    dirty=false;prior=stamp
    const {release,end,poses:q}=poses[k]
    const u=Math.min(160,t<=release?80*t/release:80+80*(t-release)/(end-release))
    sample(q,u).forEach((v,i)=>joints[i].rotation.z=v)
    jaws.forEach((j,i)=>j.position.x=(i?1:-1)*(.029+.013*Math.max(0,Math.min(1,(t-release+.015)/.05))))
    ball.position.fromArray(sample(paths[k],u))
    traces.forEach((m,i)=>{m.material.opacity=i===k?1:.35;m.renderOrder=i===k?2:1;m.material.depthWrite=false})
    renderer.render(scene,cam)
   })
   dispose=()=>{
    renderer.setAnimationLoop(null);resize.disconnect();control.dispose()
    scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Line){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}})
    renderer.dispose();renderer.domElement.remove()
   }
  }).catch(()=>{if(!dead)el.textContent='3D unavailable on this device. Select 2D.'})
  return ()=>{dead=true;dispose()}
 },[])
 return <>
  <div className="pvKeys">{names.map((n,k)=><button key={n} style={{color:colors[k]}} aria-pressed={policy===k} onClick={()=>{choose(k);seek(0);restart(v=>v+1);play(true)}}>{n}<strong>{runs[k].miss[2].toFixed(3)} mm</strong></button>)}</div>
  <div className="pvArm" ref={host} aria-label="Orbit the UR7e and compare simulated flight paths"/>
  <div className="pvButtons pvPlayback">
   <button onClick={()=>{if(time>=end)seek(0);play(!playing)}}>{playing?'Pause':time>=end?'Replay':'Play'}</button>
   <input aria-label="Throw time" type="range" min={0} max={end} step=".001" value={time} onChange={e=>{play(false);seek(+e.target.value)}}/>
   <small>{time.toFixed(3)} s</small>
   <button onClick={()=>reset.current()}>Reset view</button>
  </div>
  <small>Reconstructed motion · 0.4× speed · radial error at target height</small>
 </>
}
