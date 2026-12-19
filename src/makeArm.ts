export function makeArm(T:typeof import('three'),scene:import('three').Scene){
   const V=T.Vector3,pi=Math.PI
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
   return {joints,jaws,root,rod,black}
}
