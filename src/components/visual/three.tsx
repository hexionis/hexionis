// Three.js sahnesi yazmak için: `export default defineThreeScene(async (ctx) => { ... })`.
// Ortak işler burada: çizici, kamera, yörünge kontrolü, boyut, tema rengi, temizlik.
// Hareket ilkesi (PLAN §2): kare yalnızca bir şey değişince çizilir; `animate` döngüleri yalnızca
// kullanıcı sahneyi etkinleştirince, sahne ekrandayken ve azaltılmış hareket kapalıyken döner.
import { useEffect, useRef } from 'preact/hooks';
import { Box3, Color, PerspectiveCamera, Scene, Vector3, WebGLRenderer, type Object3D } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import {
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

export interface ThreeContext {
  canvas: HTMLCanvasElement;
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  controls: OrbitControls;
  /** Site renkleri (rgb). Sahne zemini kendiliğinden `surface` olur. */
  theme: Theme;
  reducedMotion: boolean;
  /** Bir kare çiz. Kontroller ve boyut değişince kendiliğinden çağrılır. */
  render(): void;
  /** Her karede çağrılır (saniye cinsinden geçen süreyle), yalnızca sahne etkinken. */
  animate(fn: (dt: number) => void): void;
  /** Tema değişince çağrılır; ardından bir kare çizilir. */
  onTheme(fn: (theme: Theme) => void): void;
  /** Kamerayı ve yörünge merkezini nesneye sığdırır. */
  frame(object: Object3D): void;
}

/** Kurulum: sahneyi doldurur. Yükleme bitince (Promise) "Yükleniyor…" kalkar. İsteğe bağlı temizlik işlevi döner. */
export type ThreeSetup = (ctx: ThreeContext) => void | (() => void) | Promise<void | (() => void)>;

/** Sıkıştırılmış (.opt.glb) modelleri de açan glTF yükleyicisi; çözücü pakete gömülü, dış istek yok. */
export function gltfLoader() {
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
}

export function defineThreeScene(setup: ThreeSetup) {
  return function ThreeIsland() {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
      const canvas = ref.current!;
      const root = viewerOf(canvas)!;
      let disposed = false;
      const cleanups: Array<() => void> = [];

      let renderer: WebGLRenderer;
      try {
        renderer = new WebGLRenderer({ canvas, antialias: true });
      } catch (error) {
        markError(root, error);
        return;
      }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

      const scene = new Scene();
      const camera = new PerspectiveCamera(40, 1, 0.01, 100);
      camera.position.set(0, 0, 3);
      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = false; // ataletsiz: bırakınca durur, sürekli kare gerekmez

      let theme = readTheme(root);
      const themeFns: Array<(t: Theme) => void> = [];
      const applyTheme = () => {
        if (disposed || !root.isConnected) return; // sayfa geçişinde ada ayrılırken
        theme = readTheme(root);
        scene.background = new Color(theme.surface);
        ctx.theme = theme;
        for (const fn of themeFns) fn(theme);
        render();
      };

      let queued = false;
      const render = () => {
        if (queued || disposed) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          if (!disposed) renderer.render(scene, camera);
        });
      };

      const animations: Array<(dt: number) => void> = [];
      let active = false;
      let visible = false;
      let last = 0;
      const updateLoop = () => {
        const run = active && visible && !ctx.reducedMotion && animations.length > 0;
        last = performance.now();
        renderer.setAnimationLoop(
          run
            ? (now) => {
                const dt = Math.min((now - last) / 1000, 0.1);
                last = now;
                for (const fn of animations) fn(dt);
                renderer.render(scene, camera);
              }
            : null,
        );
      };

      const ctx: ThreeContext = {
        canvas,
        renderer,
        scene,
        camera,
        controls,
        theme,
        reducedMotion: prefersReducedMotion(),
        render,
        animate(fn) {
          animations.push(fn);
          updateLoop();
        },
        onTheme(fn) {
          themeFns.push(fn);
        },
        frame(object) {
          const box = new Box3().setFromObject(object);
          const size = box.getSize(new Vector3()).length();
          const center = box.getCenter(new Vector3());
          const distance = size / (2 * Math.tan((camera.fov * Math.PI) / 360));
          const dir = camera.position.clone().sub(controls.target).normalize();
          controls.target.copy(center);
          camera.position.copy(center).addScaledVector(dir, distance);
          camera.near = distance / 100;
          camera.far = distance * 100;
          camera.updateProjectionMatrix();
          controls.minDistance = distance / 4;
          controls.maxDistance = distance * 4;
          controls.update();
          render();
        },
      };
      scene.background = new Color(theme.surface);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = canvas;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        render();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();

      controls.addEventListener('change', render);
      cleanups.push(
        () => ro.disconnect(),
        onThemeChange(applyTheme),
        onActiveChange(root, (a) => ((active = a), updateLoop())),
        onVisibleChange(root, (v) => ((visible = v), updateLoop())),
      );

      Promise.resolve(setup(ctx)).then(
        (cleanup) => {
          if (cleanup) cleanups.push(cleanup);
          if (disposed) return;
          render();
          markReady(root);
        },
        (error) => markError(root, error),
      );

      return () => {
        disposed = true;
        for (const fn of cleanups) fn();
        renderer.setAnimationLoop(null);
        controls.dispose();
        scene.traverse((o) => {
          const mesh = o as Partial<{ geometry: { dispose(): void }; material: unknown }>;
          mesh.geometry?.dispose();
          for (const m of [mesh.material].flat()) (m as { dispose?(): void } | undefined)?.dispose?.();
        });
        renderer.dispose();
        renderer.forceContextLoss(); // tarayıcının WebGL bağlamı sınırına takılmasın
      };
    }, []);

    return <canvas ref={ref} style={{ display: 'block', width: '100%', height: '100%' }} />;
  };
}
