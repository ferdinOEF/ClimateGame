(()=>{const m=window.__mock;const {scene,renderer,sun,THREE}=m;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const c=sun.shadow.camera;c.left=-40;c.right=40;c.top=40;c.bottom=-40;c.near=0.5;c.far=120;sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.02;
const t=sun.target; scene.add(t);
let n=0;scene.traverse(o=>{if(o.isMesh){const nm=(o.name||'');const terr=nm.startsWith('terrain-');o.castShadow=!terr;o.receiveShadow=true;n++; if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(mm=>mm.needsUpdate=true)}}});
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
return n})()
