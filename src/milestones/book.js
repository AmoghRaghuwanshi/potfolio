import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const w = 3.2, h = 4.24;
const mix = THREE.MathUtils.lerp;

export function createBook(stage, art, onAvailable) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  stage.append(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 80);
  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room);
  scene.environment = env.texture;
  scene.environmentIntensity = .62;
  room.dispose();
  pmrem.dispose();
  const key = new THREE.DirectionalLight(0xfff7dd, 2);
  key.position.set(-4, 7, 6);
  scene.add(key, new THREE.HemisphereLight(0xfffcef, 0x787564, .85));
  function group(parent,x=0,y=0,z=0) {
    const child = new THREE.Group();
    parent.add(child);
    child.position.set(x,y,z);
    return child;
  }
  const material = (color, metalness=0, roughness=.76) =>
    new THREE.MeshStandardMaterial({color, metalness, roughness});
  const brass = material(0xe1b46b,.94,.23);
  const cloth = material(0x263c30);
  const binding = material(0x19281e);
  const ivory = material(0xe2d6b6);
  const ribbon = material(0xac542f);
  const black = material(0x151c19,.45,.23);
  function mesh(parent,geometry,mat,x,y,z) {
    const part = new THREE.Mesh(geometry,mat);
    part.position.set(x,y,z);
    parent.add(part);
    return part;
  }
  const box = (parent,mat,x,y,z,a,b,c,r=.012) =>
    mesh(parent,new RoundedBoxGeometry(a,b,c,2,r),mat,x,y,z);

  // Soft contact shadow under each half. It follows the book as it tilts.
  const shade = document.createElement('canvas');
  shade.width=512;
  shade.height=640;
  const ctx=shade.getContext('2d');
  ctx.shadowColor='#172011';
  ctx.shadowBlur=46;
  ctx.shadowOffsetX=600;
  ctx.fillRect(86-600,95,340,450);
  const shadow = new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(shade), transparent:true, opacity:.48, depthWrite:false,
  });
  const journal = group(scene);
  const left = group(journal);
  const right = group(journal);
  for(const side of [-1,1]) {
    const half=side===1 ? right : left;
    mesh(half,new THREE.PlaneGeometry(4.94,6.2),shadow,side*w/2+.06,-.1,-.36);
    box(half,cloth,side*w/2,0,-.23,w+.08,h+.09,.11,.05);
    box(half,ivory,side*w/2,0,-.015,w-.03,h-.03,.34,.035);
    for(let i=0;i<9;i++) {
      box(half,ivory,side*w/2,0,-.165+i*.037,w-.01,h-.016,.017,.006);
    }
  }
  box(journal,binding,0,0,-.05,.19,h+.08,.45,.07);
  const tab=box(right,ribbon,2.42,-2.14,-.07,.22,.67,.013);
  tab.rotation.z=-.1;
  for(let i=0;i<3;i++) {
    box(right,[material(0xb1934f),cloth,ribbon][i],3.22,1.48-i*.44,-.04,.34,.32,.035);
  }

  // A single double-sided leaf pivots around the spine. Its faces are swapped
  // only while flat, so reverse scrolling and jumps never queue animations.
  const leaf = group(journal,0,0,.205);
  const board = box(leaf,cloth,w/2,0,0,w+.08,h+.09,.09,.045);
  const surface = new THREE.PlaneGeometry(w,h);
  const face = (parent,x,z,angle=0) => {
    const part = mesh(parent,surface,new THREE.MeshBasicMaterial(),x,0,z);
    part.rotation.y=angle;
    return part;
  };
  const underneath = face(right,w/2,.161);
  const previous = face(left,-w/2,.161);
  const front = face(leaf,w/2,.047);
  const back = face(leaf,w/2,-.047,Math.PI);
  // Both faces follow one shallow arc. The hard cover stays rigid.
  for(const part of [front,back]) part.geometry=new THREE.PlaneGeometry(w,h,32,1);
  function curl(part,amount) {
    const vertices=part.geometry.attributes.position;
    for(let j=0;j<vertices.count;j++) {
      vertices.setZ(j,amount*Math.cos(Math.PI*vertices.getX(j)/w));
    }
    vertices.needsUpdate=true;
  }
  const spine = group(leaf);
  box(spine,binding,.09,0,.049,.113,h+.03,.031);
  for(let i=0;i<11;i++) {
    const y=-1.88+i*.376;
    mesh(journal,new THREE.TorusGeometry(.158,.023,8,36),brass,.006,y,.215).rotation.x=Math.PI/2;
    mesh(spine,new THREE.RingGeometry(.034,.052,22),brass,.165,y,.052);
  }
  const pen = group(journal,3.88,-.09,-.02);
  pen.rotation.z=-.135;
  function barrel(top,bottom,length,y,mat) {
    mesh(pen,new THREE.CylinderGeometry(top,bottom,length,32),mat,0,y,0);
  }
  barrel(.095,.083,3.19,.12,black);
  barrel(.108,.108,1.14,1.03,black);
  barrel(.106,.106,.065,1.61,brass);
  barrel(.113,.113,.064,.47,brass);
  barrel(.097,.097,.032,.36,brass);
  barrel(.083,.022,.32,-1.63,brass);
  barrel(.024,.005,.08,-1.823,black);
  box(pen,brass,0,1.2,.12,.046,.78,.034);
  mesh(pen,new THREE.PlaneGeometry(.37,5),shadow,.093,-.11,-.21);

  // Only the two visible spreads have live GPU textures.
  const textures=new Map();
  function paint(part,key) {
    const image=art(key);
    if(!textures.has(image)) {
      const map=new THREE.CanvasTexture(image);
      map.colorSpace=THREE.SRGBColorSpace;
      map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      textures.set(image,map);
    }
    part.material.map=textures.get(image);
  }
  let position=0, motion=true, lost=false, queued=0, last=0;
  const pointer=new THREE.Vector2(), goal=new THREE.Vector2();
  function draw(now) {
    queued=0;
    if(lost || document.hidden) return;
    const dt=Math.min(.08,(now-last)/1000);
    last=now;
    pointer.lerp(goal, motion ? 1-Math.exp(-9*dt) : 1);
    const i=Math.floor(position), turn=position-i;
    const opening=Math.min(1,position);
    const closed=i===0;
    const flipping=turn>0;
    left.visible=!closed || turn>.5;
    previous.visible=!closed;
    board.visible=spine.visible=closed;
    const lift=Math.sin(turn*Math.PI);
    curl(front,closed ? 0 : lift*.23);
    curl(back,closed ? 0 : -lift*.23);
    front.position.z=closed ? .047 : .002;
    back.position.z=-front.position.z;
    leaf.visible=flipping || closed;
    leaf.rotation.y=-turn*Math.PI;
    left.scale.x=closed ? Math.max(.001, Math.sin(Math.max(0,turn-.5)*Math.PI)) : 1;
    if(!closed) paint(previous,'left'+i);
    if(!closed || flipping) paint(underneath,'right'+(flipping ? i+1 : i));
    if(leaf.visible) paint(front,closed ? 'cover' : 'right'+i);
    if(flipping) paint(back,'left'+(i+1));
    back.visible=flipping;
    underneath.visible=!closed || flipping;
    const used=[front,back,previous,underneath].filter(p=>p.visible && p.parent.visible).map(p=>p.material.map);
    for(const [image,map] of textures) {
      if(!used.includes(map)) {map.dispose();textures.delete(image);}
    }
    const light=.66+.34*Math.abs(Math.cos(turn*Math.PI));
    front.material.color.setScalar(light);
    back.material.color.setScalar(light);
    pen.position.x=3.92+opening*3.8;
    pen.visible=opening<.92;
    journal.rotation.set(-.28+.17*opening+pointer.y*.075,-.33+.29*opening+pointer.x*.12,-.145+.173*opening,'ZXY');
    journal.position.set(-1.67*(1-opening),.22*(1-opening),0);
    const height=mix(Math.max(5.8,5.77/camera.aspect),Math.max(5.38,7.55/camera.aspect),opening);
    camera.position.z=height/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))+lift*(closed?2.7:1.7);
    renderer.render(scene,camera);
    onAvailable(true);
    if(pointer.distanceToSquared(goal)>.00001) invalidate();
  }
  function invalidate() {
    if(!queued && !lost && !document.hidden) queued=requestAnimationFrame(draw);
  }
  const resize=new ResizeObserver(()=>{
    const {clientWidth:width,clientHeight:height}=stage;
    if(!width || !height) return;
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    invalidate();
  });
  resize.observe(stage);
  stage.addEventListener('pointermove',e=>{
    if(!motion || e.pointerType==='touch') return;
    const rect=stage.getBoundingClientRect();
    goal.set((e.clientX-rect.left)/rect.width*2-1,(e.clientY-rect.top)/rect.height*2-1);
    invalidate();
  });
  stage.addEventListener('pointerleave',()=>{goal.set(0,0);invalidate();});
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    lost=true;
    onAvailable(false);
  });
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;invalidate();});
  document.addEventListener('visibilitychange',invalidate);
  window.addEventListener('pageshow',invalidate);
  return {
    invalidate,
    setPosition(value,enabled) {
      motion=enabled;
      if(!motion) goal.set(0,0);
      position=value;
      invalidate();
    },
  };
}
