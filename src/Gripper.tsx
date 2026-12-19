import {useEffect,useRef,useState} from 'react'
export const cad = new URL('./assets/assembly.stl',import.meta.url).href
const names=['All parts','Wrist plate','Servo cradles','Upper bars','Lower bars','Fingers']
const colors=[0,0x345d58,0x739994,0xd2923d,0xcc6e42,0xf05524]
export function Gripper(){
 const host=useRef<HTMLDivElement>(null)
 const [spread,set]=useState(0),[part,pick]=useState(0),[fail,error]=useState(false)
 const update=useRef((s:number,p:number)=>{}),reset=useRef(()=>{})
 useEffect(()=>update.current(spread,part),[spread,part])
 useEffect(()=>{
  const el=host.current!
  let gone=false,dispose=()=>{}
  Promise.all([import('three'),import('three/examples/jsm/loaders/STLLoader.js'),import('three/examples/jsm/controls/OrbitControls.js'),fetch(cad).then(r=>r.arrayBuffer())]).then(([T,{STLLoader},{OrbitControls},bytes])=>{
   if(gone)return
   const geo=new STLLoader().parse(bytes)
   // The reference STL stores one plate and three repetitions of the four module meshes.
   const counts=[10984,...Array(3).fill([6304,1284,1300,7178]).flat()]
   if(geo.attributes.position.count!==59182*3)throw Error('Unexpected assembly revision')
   const r=new T.WebGLRenderer({antialias:true,alpha:true})
   r.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(r.domElement)
   const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,1,2000)
   cam.up.set(0,0,1);cam.position.set(246,-395,-206)
   const orbit=new OrbitControls(cam,r.domElement)
   orbit.minDistance=110;orbit.maxDistance=950;orbit.enablePan=false
   orbit.target.set(0,0,-18);orbit.update();orbit.saveState()
   const sun=new T.DirectionalLight(0xfffaf2,2.3);sun.position.set(2,-4,4)
   const fill=new T.DirectionalLight(0xffffff,1.6);fill.position.set(-2,1,-3)
   scene.add(sun,fill,new T.HemisphereLight(0xffffff,0xe0e8ee,1.65))
   let start=0
   const pieces=counts.map((count,i)=>{
    const kind=i?2+(i-1)%4:1, angle=Math.floor((i-1)/4)*2*Math.PI/3
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(geo.attributes.position.array.slice(start,start+count*9),3))
    start+=count*9;g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:colors[kind],roughness:.57,side:T.DoubleSide}))
    scene.add(mesh)
    const delta=new T.Vector3(...([[0,0,0],[0,0,54],[24,31,-8],[65,31,-41],[65,31,16],[-9,46,-59]][kind] as [number,number,number])).applyAxisAngle(cam.up,angle)
    return {mesh,delta,kind}
   })
   geo.dispose()
   const draw=()=>r.render(scene,cam)
   orbit.addEventListener('change',draw)
   const size=new ResizeObserver(()=>{
    cam.aspect=el.clientWidth/el.clientHeight
    cam.zoom=Math.min(1,cam.aspect);cam.updateProjectionMatrix()
    r.setSize(el.clientWidth,el.clientHeight);draw()
   });size.observe(el)
   reset.current=()=>orbit.reset()
   update.current=(s,p)=>{
    for(const {mesh,delta,kind} of pieces){
     mesh.position.copy(delta).multiplyScalar(s/100)
     mesh.visible=!p||kind===p
    }
    draw()
   }
   update.current(+el.dataset.spread!,+el.dataset.part!)
   dispose=()=>{size.disconnect();orbit.dispose();pieces.forEach(({mesh})=>{mesh.geometry.dispose();mesh.material.dispose()});r.dispose();r.domElement.remove()}
  }).catch(()=>{if(!gone)error(true)})
  return ()=>{gone=true;dispose()}
 },[])
 return <div className="cad">
 {fail?<img src={new URL('./assets/implementation/exploded-gripper.webp',import.meta.url).href} alt="Exploded gripper"/>:<>
 <div ref={host} data-part={part} data-spread={spread} className="model" aria-label="Three-finger gripper, printed parts only"/>
 <label>Assembled<input type="range" min="0" max="100" aria-label="Separate gripper parts" value={spread} onChange={e=>set(+e.target.value)}/>Exploded</label>
 <div>{names.map((name,i)=><button key={name} aria-pressed={part===i} onClick={()=>pick(i)}>{name}</button>)}<button onClick={()=>{reset.current();pick(0);set(0)}}>Reset view</button></div>
 <small>Drag to rotate · Pinch or scroll to zoom · Choose a part to isolate it</small></>}
 </div>
}
