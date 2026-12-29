export function buildSceneHtml(plan:any) {
  const safe=JSON.stringify(plan).replace(/</g,"\\u003c");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#8ec5ff}
  canvas{display:block;width:720px;height:1280px}
  </style>
  <script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"}}</script>
  </head><body><script type="module">
  import * as THREE from "three";
  const PLAN=${safe};
  const W=720,H=1280;
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(W,H);renderer.setPixelRatio(1);renderer.shadowMap.enabled=true;
  renderer.outputColorSpace=THREE.SRGBColorSpace;document.body.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x87bff0);scene.fog=new THREE.Fog(0x87bff0,35,100);
  const camera=new THREE.PerspectiveCamera(38,W/H,0.1,200);camera.position.set(0,8,26);
  scene.add(new THREE.HemisphereLight(0xffffff,0x526078,2.0));
  const sun=new THREE.DirectionalLight(0xfff0d5,3);sun.position.set(-10,20,12);sun.castShadow=true;scene.add(sun);
  const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:0.86});
  const ground=new THREE.Mesh(new THREE.BoxGeometry(90,1,90),mat(0x526c48));ground.position.y=-1;ground.receiveShadow=true;scene.add(ground);
  function cube(parent,x,y,z,sx,sy,sz,color){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  // A compact city backdrop with blocky buildings.
  for(let i=0;i<18;i++){const x=(i%6-2.5)*8,z=-16-Math.floor(i/6)*9,h=5+(i*7%11);cube(scene,x,h/2-0.5,z,5,h,5,[0x6b7f9a,0x9ba8b8,0xd0a66e,0x687e86][i%4]);}
  // A large enclosing wall, with a visible central crack.
  const wall=cube(scene,0,5,-4,34,10,1.6,0x9b9b91);
  for(let i=0;i<14;i++)cube(scene,-16+i*2.45,10.2,-4,0.12,0.5,1.8,0x77786f);
  // Blocky main character.
  const hero=new THREE.Group();scene.add(hero);hero.position.set(-2,0,7);
  const body=cube(hero,0,2.2,0,1.5,1.8,0.8,0x2677c9);
  cube(hero,0,3.55,0,1.35,1.35,1.2,0xf0c59a);
  cube(hero,-0.34,3.65,0.62,0.16,0.16,0.08,0x202020);cube(hero,0.34,3.65,0.62,0.16,0.16,0.08,0x202020);
  cube(hero,0,4.25,0,1.45,0.3,1.3,0x3a2b22);
  const legs=[cube(hero,-0.42,0.75,0,0.55,1.3,0.6,0x27364a),cube(hero,0.42,0.75,0,0.55,1.3,0.6,0x27364a)];
  // Road props and debris.
  for(let i=0;i<9;i++)cube(scene,-10+i*2.5,-0.25,12,0.18,0.08,18,0xe5d7a1);
  const crack=cube(scene,0,5.1,-3.08,0.18,7,0.1,0x262421);
  const titleCanvas=document.createElement("canvas");titleCanvas.width=700;titleCanvas.height=120;
  const ctx=titleCanvas.getContext("2d");ctx.font="bold 38px Arial";ctx.textAlign="center";ctx.fillStyle="white";ctx.strokeStyle="#18212b";ctx.lineWidth=6;ctx.strokeText(PLAN.title||"KOTA DI BALIK TEMBOK",350,65);ctx.fillText(PLAN.title||"KOTA DI BALIK TEMBOK",350,65);
  const tex=new THREE.CanvasTexture(titleCanvas);const title=new THREE.Mesh(new THREE.PlaneGeometry(17,2.9),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false}));title.position.set(0,9,5);scene.add(title);
  window.renderAt=(t)=>{
    const total=PLAN.duration_seconds||35;
    const p=Math.max(0,Math.min(1,t/total));
    hero.position.x=-3+Math.sin(t*0.8)*1.6;
    hero.position.z=7-Math.min(5,t*0.15);
    hero.rotation.y=Math.sin(t*0.5)*0.16;
    legs[0].rotation.x=Math.sin(t*5)*0.35;legs[1].rotation.x=-Math.sin(t*5)*0.35;
    const shake=t>total*0.58?Math.sin(t*24)*0.13:0;
    camera.position.x=Math.sin(t*0.23)*1.5+shake;
    camera.position.y=8+Math.sin(t*0.4)*0.35+shake;
    camera.lookAt(0,4,-3);
    const crackScale=Math.max(0,Math.min(1,(p-0.45)*3));
    crack.scale.x=0.2+crackScale*1.5;
    wall.rotation.z=crackScale*0.015;
    renderer.render(scene,camera);
  };
  window.renderAt(0);window.__READY=true;
  </script></body></html>`;
}
