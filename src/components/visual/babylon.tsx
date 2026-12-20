// Babylon.js sahnesi yazmak için: `export default defineBabylonScene(async (ctx) => { ... })`.
// Fizik ya da oyun benzeri ağır sahneler için (PLAN §3); sıradan sahnelerde three.tsx tercih edilir.
// Babylon kamera girdisini çizim döngüsünde işlediği için döngü yalnızca kullanıcı sahneyi
// etkinleştirince ve sahne ekrandayken döner; geri kalan zamanda sahne sabit bir karedir.
// Ada `client:activate` ile yazılır: Babylon yalnızca kullanıcı sahneye tıklayınca yüklenir.
// İçe aktarmalar derin yoldan yapılır (`@babylonjs/core/...`): kök paket bütün motoru getirir.
import { useEffect, useRef } from 'preact/hooks';
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { registerBuiltInLoaders } from '@babylonjs/loaders/dynamic';
import { MeshoptCompression } from '@babylonjs/core/Meshes/Compression/meshoptCompression';
import { meshoptDecoderUrl } from './meshopt';
import {
  isActive,
  markError,
  markReady,
  onActiveChange,
  onThemeChange,
  onVisibleChange,
  prefersReducedMotion,
  readTheme,
  viewerOf,
  type Theme,
} from './viewer';

export interface BabylonContext {
  canvas: HTMLCanvasElement;
  engine: Engine;
  scene: Scene;
  camera: ArcRotateCamera;
  /** Site renkleri (rgb). Sahne zemini kendiliğinden `surface` olur. */
  theme: Theme;
  reducedMotion: boolean;
  /** Bir kare çiz (sahne etkin değilken bir şey değiştiyse). */
  render(): void;
  /** Her karede çağrılır (saniye cinsinden geçen süreyle), yalnızca sahne etkinken. */
  animate(fn: (dt: number) => void): void;
  /** Tema değişince çağrılır; ardından bir kare çizilir. */
  onTheme(fn: (theme: Theme) => void): void;
  /** Kamerayı ve dönüş merkezini ağlara (köşe noktası olanlara) sığdırır. */
  frame(meshes: AbstractMesh[]): void;
}

export type BabylonSetup = (ctx: BabylonContext) => void | (() => void) | Promise<void | (() => void)>;

/** `rgb(r, g, b)` → Babylon rengi. */
export function color3(rgb: string): Color3 {
  const [r = 0, g = 0, b = 0] = rgb.match(/[\d.]+/g)!.map(Number);
  return new Color3(r / 255, g / 255, b / 255);
}

// Dosya yükleyicileri (glTF, OBJ, STL…) ve glTF eklentileri yalnızca bir dosya onları gerektirince
// yüklenir: `ImportMeshAsync(url, scene)` doğrudan kullanılabilir. `@babylonjs/loaders/glTF/2.0`
// içe aktarılmaz; o yol bütün eklentileri (ses, etkileşim…) peşinen getirir.
registerBuiltInLoaders();
// Sıkıştırılmış modellerin çözücüsü: varsayılan cdn.babylonjs.com yerine sitenin kopyası.
MeshoptCompression.Configuration.decoder.url = meshoptDecoderUrl();

export function defineBabylonScene(setup: BabylonSetup) {
  return function BabylonIsland() {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
      const canvas = ref.current!;
      const root = viewerOf(canvas)!;
      root.removeAttribute('data-deferred');
      let disposed = false;
      const cleanups: Array<() => void> = [];

      let engine: Engine;
      try {
        engine = new Engine(canvas, true, { adaptToDeviceRatio: true, stencil: false }, true);
      } catch (error) {
        markError(root, error);
        return;
      }

      const scene = new Scene(engine);
      scene.useRightHandedSystem = true; // glTF ve Three.js ile aynı eksenler; yazılar aynalanmaz
      // Kamera +Z'de (glTF'nin önü), hafif yukarıdan bakar.
      const camera = new ArcRotateCamera('camera', Math.PI / 2, Math.PI / 3, 3, Vector3.Zero(), scene);
      camera.attachControl(); // varsayılan sayfa kaydırmasını engeller (katman kalkınca)
      canvas.tabIndex = -1; // Babylon tabindex=1 koyar; odak sırası sayfanın doğal sırasında kalsın
      camera.inertia = 0; // ataletsiz: bırakınca durur
      camera.wheelDeltaPercentage = 0.01;

      let theme = readTheme(root);
      const themeFns: Array<(t: Theme) => void> = [];
      const applyTheme = () => {
        if (disposed || !root.isConnected) return; // sayfa geçişinde ada ayrılırken
        theme = readTheme(root);
        scene.clearColor = Color4.FromColor3(color3(theme.surface));
        ctx.theme = theme;
        for (const fn of themeFns) fn(theme);
        render();
      };
      scene.clearColor = Color4.FromColor3(color3(theme.surface));

      let running = false;
      let queued = false;
      const render = () => {
        if (queued || disposed || running) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          if (!disposed && !running) scene.render();
        });
      };

      const animations: Array<(dt: number) => void> = [];
      scene.onBeforeRenderObservable.add(() => {
        if (ctx.reducedMotion) return;
        const dt = Math.min(engine.getDeltaTime() / 1000, 0.1);
        for (const fn of animations) fn(dt);
      });

      let active = isActive(root); // client:activate ile ada, etkinleşince çalışır
      let visible = false;
      const updateLoop = () => {
        const run = active && visible;
        if (run === running) return;
        running = run;
        if (run) engine.runRenderLoop(() => scene.render());
        else {
          engine.stopRenderLoop();
          render();
        }
      };

      const ctx: BabylonContext = {
        canvas,
        engine,
        scene,
        camera,
        theme,
        reducedMotion: prefersReducedMotion(),
        render,
        animate(fn) {
          animations.push(fn);
        },
        onTheme(fn) {
          themeFns.push(fn);
        },
        frame(meshes) {
          let min = new Vector3(Infinity, Infinity, Infinity);
          let max = new Vector3(-Infinity, -Infinity, -Infinity);
          // Geometrisi olmayan düğümler (glTF'nin __root__'u gibi) kutuyu orijine kadar uzatmasın.
          for (const m of meshes.filter((m) => m.getTotalVertices() > 0)) {
            m.computeWorldMatrix(true);
            const b = m.getBoundingInfo().boundingBox;
            min = Vector3.Minimize(min, b.minimumWorld);
            max = Vector3.Maximize(max, b.maximumWorld);
          }
          const size = max.subtract(min).length();
          const distance = size / (2 * Math.tan(camera.fov / 2));
          camera.setTarget(min.add(max).scale(0.5));
          camera.radius = distance;
          camera.lowerRadiusLimit = distance / 4;
          camera.upperRadiusLimit = distance * 4;
          camera.minZ = distance / 100;
          camera.maxZ = distance * 100;
          render();
        },
      };

      const ro = new ResizeObserver(() => {
        engine.resize();
        render();
      });
      ro.observe(canvas);

      cleanups.push(
        () => ro.disconnect(),
        onThemeChange(applyTheme),
        onActiveChange(root, (a) => ((active = a), updateLoop())),
        onVisibleChange(root, (v) => ((visible = v), updateLoop())),
      );

      Promise.resolve(setup(ctx)).then(
        async (cleanup) => {
          if (cleanup) cleanups.push(cleanup);
          if (disposed) return;
          await scene.whenReadyAsync();
          render();
          markReady(root);
        },
        (error) => markError(root, error),
      );

      return () => {
        disposed = true;
        for (const fn of cleanups) fn();
        engine.stopRenderLoop();
        scene.dispose();
        const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
        engine.dispose();
        gl?.getExtension('WEBGL_lose_context')?.loseContext(); // WebGL bağlamı sınırına takılmasın
      };
    }, []);

    return <canvas ref={ref} style={{ display: 'block', width: '100%', height: '100%', outline: 'none' }} />;
  };
}
