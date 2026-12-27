import * as T from './three.module.js';

export function createWalker(scene) {
  const body = new T.Group();
  scene.add(body);
  const material = color => new T.MeshStandardMaterial({color,roughness:.85});
  const skin=material(0x81472e), denim=material(0x20344b), shirt=material(0x116967),
    cream=material(0xffecc8), gold=material(0xf29f32), dark=material(0x172024);
  const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(1,12,9);
  function part(parent,mat,x,y,z,w,h,d,shape=cube) {
    const m=new T.Mesh(shape,mat);
    m.position.set(x,y,z);
    m.scale.set(w,h,d);
    parent.add(m);
    return m;
  }
  function joint(parent,x,y,z) {
    const j=new T.Group();
    j.position.set(x,y,z);
    parent.add(j);
    return j;
  }
  const torso=joint(body,0,.94,0);
  part(torso,shirt,0,.23,0,.398,.52,.246);
  part(torso,shirt,0,.47,0,.218,.088,.13,ball);
  part(torso,gold,0,.042,0,.402,.022,.25);
  const head=joint(torso,0,.53,0);
  part(head,skin,0,.03,0,.14,.16,.135);
  part(head,skin,0,.17,-.02,.113,.147,.119,ball);
  part(head,dark,0,.228,0,.12,.114,.122,ball);
  part(head,gold,0,.26,-.01,.127,.11,.137,ball);
  part(head,gold,0,.247,-.132,.125,.016,.108,ball);
  const limbs=[-1,1].map(side=>{
    const arm=joint(torso,side*.25,.435,0);
    part(arm,shirt,0,-.06,0,.145,.235,.171);
    part(arm,cream,0,-.165,0,.147,.023,.173);
    part(arm,skin,0,-.23,0,.097,.19,.112);
    const elbow=joint(arm,0,-.30,0);
    part(elbow,skin,0,-.12,0,.092,.295,.098);
    part(elbow,skin,0,-.321,0,.047,.092,.061,ball);
    part(elbow,skin,-side*.04,-.30,-.035,.022,.052,.025,ball);
    if(side<0) {
      part(elbow,dark,0,-.222,0,.10,.041,.11);
      part(elbow,gold,.051,-.222,0,.014,.046,.046);
    }
    const thigh=part(body,denim,0,0,0,.165,1,.17);
    const calf=part(body,denim,0,0,0,.137,1,.146);
    const shoe=joint(body,0,0,0);
    part(shoe,cream,0,-.057,-.063,.146,.04,.285);
    part(shoe,shirt,0,-.008,-.06,.14,.082,.268);
    part(shoe,cream,0,-.006,-.151,.142,.076,.087);
    for(let i=0;i<3;i++)part(shoe,cream,0,.036,-.036-i*.027,.092,.009,.012);
    part(shoe,gold,0,0,.075,.08,.046,.009);
    return {side,arm,elbow,thigh,calf,shoe};
  });
  const shadow=part(body,new T.MeshBasicMaterial({color:0x161013,transparent:true,opacity:.32,depthWrite:false}),0,.003,0,.32,.47,1,new T.CircleGeometry(1,24));
  shadow.rotation.x=-Math.PI/2;
  const up=new T.Vector3(0,1,0), delta=new T.Vector3();
  function segment(mesh,a,b){
    delta.subVectors(b,a);
    mesh.position.lerpVectors(a,b,.5);
    mesh.scale.y=delta.length()+.045;
    mesh.quaternion.setFromUnitVectors(up,delta.normalize());
  }
  let phase=0,forward=0,right=0,run=0;
  const hip=new T.Vector3(), knee=new T.Vector3(), ankle=new T.Vector3();
  return function pose(player,yaw,dx,dz,dt,ground,external){
    const dist=Math.hypot(dx,dz), speed=dist/Math.max(dt,.001);
    const blend=1-Math.exp(-16*dt), scale=Math.max(dist,dt*1.35,.00001);
    const c=Math.cos(yaw),s=Math.sin(yaw);
    forward+=((-s*dx-c*dz)/scale-forward)*blend;
    right+=((c*dx-s*dz)/scale-right)*blend;
    run+=(T.MathUtils.clamp((speed-1.9)/2.5,0,1)-run)*blend;
    phase=(phase+dist*Math.PI/(.78+.68*run))%(2*Math.PI);
    const weight=Math.hypot(forward,right), sway=Math.cos(phase)*weight;
    const bob=-Math.cos(2*phase)*weight*(.019+.017*run);
    body.position.set(player.x,ground,player.z);
    body.rotation.y=yaw;
    torso.position.set(.021*sway,.94+bob,0);
    torso.rotation.y=.09*sway;
    head.visible=external;
    for(const {side,arm,elbow,thigh,calf,shoe} of limbs){
      const t=phase+(side<0?Math.PI:0);
      const swing=Math.cos(t), lift=Math.max(0,-Math.sin(t));
      const reach=swing*(.32+.12*run);
      hip.set(side*.103+torso.position.x,torso.position.y,0);
      ankle.set(side*.107+reach*right,.08+lift*weight*(.13+.18*run),-reach*forward);
      // Bend toward the toes, keeping the sole level through stance.
      delta.subVectors(ankle,hip).normalize();
      const bend=Math.sqrt(Math.max(0,.46**2-hip.distanceToSquared(ankle)/4));
      knee.set(0,0,-1).addScaledVector(delta,delta.z).normalize().multiplyScalar(bend);
      knee.addScaledVector(hip,.5).addScaledVector(ankle,.5);
      segment(thigh,hip,knee);
      segment(calf,knee,ankle);
      shoe.position.copy(ankle);
      arm.rotation.x=-.08-swing*forward*(.53+.23*run);
      arm.rotation.z=side*.09-swing*right*.19;
      elbow.rotation.x=.29+.23*weight+.68*run;
    }
    return {bob,sway};
  };
}
