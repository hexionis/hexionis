// Örnek Three.js sahnesi: KiCad'den dışa aktarılan LED kartı (kicad-cli pcb export glb).
import { DirectionalLight, HemisphereLight } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { defineThreeScene } from '../../../components/visual/three';
import model from '../_assets/ornek-led.glb?url';

export default defineThreeScene(async ({ scene, camera, frame }) => {
  scene.add(new HemisphereLight(0xffffff, 0x404040, 2));
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(1, 2, 1.5);
  scene.add(sun);

  const gltf = await new GLTFLoader().loadAsync(model);
  scene.add(gltf.scene);
  camera.position.set(0.6, 0.8, 1); // yukarıdan, hafif yandan
  frame(gltf.scene);
});
