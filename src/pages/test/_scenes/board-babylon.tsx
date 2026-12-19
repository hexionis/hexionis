// Örnek Babylon.js sahnesi: aynı LED kartı. Etkinken kamera kartın çevresinde çok yavaş döner (animate örneği).
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { ImportMeshAsync } from '@babylonjs/core/Loading/sceneLoader';
import { defineBabylonScene } from '../../../components/visual/babylon';
import model from '../_assets/ornek-led.opt.glb?url';

export default defineBabylonScene(async ({ scene, camera, frame, animate }) => {
  new HemisphericLight('sky', new Vector3(0, 1, 0), scene).intensity = 1.2;
  new DirectionalLight('sun', new Vector3(-1, -2, -1.5), scene).intensity = 1.5;

  const { meshes } = await ImportMeshAsync(model, scene, { pluginExtension: '.glb' });
  frame(meshes);
  animate((dt) => (camera.alpha += dt * 0.2)); // kart çevresinde yavaş tur
});
