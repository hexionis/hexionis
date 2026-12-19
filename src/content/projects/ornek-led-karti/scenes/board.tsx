// Örnek LED kartının Three.js sahnesi: KiCad'den dışa aktarılan model (kicad-cli pcb export glb).
import { DirectionalLight, HemisphereLight } from 'three';
import { defineThreeScene, gltfLoader } from '../../../../components/visual/three';
import model from '../assets/ornek-led.opt.glb?url';

export default defineThreeScene(async ({ scene, camera, frame }) => {
  scene.add(new HemisphereLight(0xffffff, 0x404040, 2));
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(1, 2, 1.5);
  scene.add(sun);

  const gltf = await gltfLoader().loadAsync(model);
  scene.add(gltf.scene);
  camera.position.set(0.6, 0.8, 1); // yukarıdan, hafif yandan
  frame(gltf.scene);
});
