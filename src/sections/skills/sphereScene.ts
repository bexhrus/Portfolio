import {
  ACESFilmicToneMapping, AmbientLight, Color, CylinderGeometry, DirectionalLight,
  ExtrudeGeometry, Group, IcosahedronGeometry, LineBasicMaterial, LineSegments,
  Mesh, MeshStandardMaterial, PerspectiveCamera, Quaternion, Raycaster, Scene,
  SphereGeometry, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, WireframeGeometry,
} from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import {
  siCss, siFigma, siGithub, siHtml5, siJavascript, siNetlify, siNextdotjs,
  siNodedotjs, siPostgresql, siPrisma, siReact, siSupabase, siTailwindcss,
  siTypescript, siVercel, siVite,
} from "simple-icons";
import { skills } from "./skillsData";

const marks = {
  react: siReact,
  html: siHtml5,
  css: siCss,
  javascript: siJavascript,
  typescript: siTypescript,
  next: siNextdotjs,
  vite: siVite,
  tailwind: siTailwindcss,
  node: siNodedotjs,
  github: siGithub,
  figma: siFigma,
  vercel: siVercel,
  netlify: siNetlify,
  postgres: siPostgresql,
  prisma: siPrisma,
  supabase: siSupabase,
};

const radius = 2.06;
const north = new Vector3(0, 0, 1);
const vertical = new Vector3(0, 1, 0);
const horizontal = new Vector3(1, 0, 0);
const radians = Math.PI * (3 - Math.sqrt(5));

function logoGeometry(path: string, loader: SVGLoader) {
  const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${path}" /></svg>`);
  const geometry = new ExtrudeGeometry(paths.flatMap((shape) => shape.toShapes()), {
    depth: 3.5, bevelEnabled: true, bevelThickness: .25, bevelSize: .22, bevelSegments: 1, curveSegments: 7,
  });
  geometry.computeBoundingBox();
  const center = geometry.boundingBox.getCenter(new Vector3());
  const bounds = geometry.boundingBox.getSize(new Vector3());
  const scale = .59 / Math.max(bounds.x, bounds.y);
  geometry.translate(-center.x, -center.y, 0);
  geometry.rotateX(Math.PI);
  geometry.scale(scale, scale, scale);
  return geometry;
}

export function createSkillSphere(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return null;

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new Scene();
  const orbit = new Group();
  scene.add(orbit);
  const camera = new PerspectiveCamera(32, 1, .1, 30);
  camera.position.z = 9.6;
  scene.add(new AmbientLight(0xdcc3ff, 1.55));
  const light = new DirectionalLight(0xffe9df, 2.7);
  light.position.set(-3, 5, 7);
  scene.add(light);
  const rim = new DirectionalLight(0xbb89ff, 1.5);
  rim.position.set(4, -3, -2);
  scene.add(rim);

  const globe = new Mesh(
    new SphereGeometry(radius - .11, 40, 24),
    new MeshStandardMaterial({ color: 0x241334, roughness: .92, metalness: .12 }),
  );
  orbit.add(globe);
  const facets = new IcosahedronGeometry(radius - .045, 2);
  const grid = new LineSegments(
    new WireframeGeometry(facets),
    new LineBasicMaterial({ color: 0x9068b7, transparent: true, opacity: .32, depthWrite: false }),
  );
  facets.dispose();
  orbit.add(grid);

  const base = new CylinderGeometry(.44, .43, .16, 28);
  base.rotateX(Math.PI / 2);
  const loader = new SVGLoader();
  const logos = skills.map(({ id }, index) => {
    const mark = marks[id];
    const y = 1 - (index + .5) * 2 / skills.length;
    const ring = Math.sqrt(1 - y * y);
    const angle = radians * index;
    const normal = new Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring);
    const puck = new Group();
    puck.position.copy(normal).multiplyScalar(radius);
    puck.quaternion.setFromUnitVectors(north, normal);
    orbit.add(puck);

    const plate = new Mesh(base, new MeshStandardMaterial({ color: 0x3d2458, metalness: .22, roughness: .55 }));
    plate.userData.id = id;
    puck.add(plate);

    const color = new Color(`#${mark.hex}`);
    if (color.getHSL({ h: 0, s: 0, l: 0 }).l < .3) color.lerp(new Color(0xf3e4ff), .84);
    const emblem = new Mesh(logoGeometry(mark.path, loader), [
      new MeshStandardMaterial({ color, roughness: .38, metalness: .15 }),
      new MeshStandardMaterial({ color: color.clone().multiplyScalar(.57), roughness: .5, metalness: .22 }),
    ]);
    emblem.position.z = .185;
    puck.add(emblem);
    return { id, normal, plate, puck, emblem };
  });

  const pickable = [globe, ...logos.map(({ plate }) => plate)];
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const yaw = new Quaternion();
  const pitch = new Quaternion();
  const currentNormal = new Vector3();
  let active = "";
  let frame = 0;
  let selectionFrame = 0;

  function draw() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      renderer.render(scene, camera);
    });
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.z = 9.6 * Math.max(1, 1 / camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  });
  resize.observe(canvas);

  function select(id: string, animate: boolean) {
    const chosen = logos.find((logo) => logo.id === id);
    if (!chosen) return;
    if (active !== id) {
      for (const { plate, puck, id: key } of logos) {
        const selected = id === key;
        plate.material.color.setHex(selected ? 0x8054aa : 0x3d2458);
        plate.material.emissive.setHex(selected ? 0x442461 : 0x000000);
        puck.scale.setScalar(selected ? 1.13 : 1);
      }
      active = id;
    }
    cancelAnimationFrame(selectionFrame);
    const destination = new Quaternion().setFromUnitVectors(chosen.normal, north);
    if (!animate || orbit.quaternion.angleTo(destination) < .02) {
      orbit.quaternion.copy(destination);
      draw();
      return;
    }
    const start = performance.now();
    const original = orbit.quaternion.clone();
    function center(now: number) {
      const progress = Math.min(1, (now - start) / 240);
      orbit.quaternion.slerpQuaternions(original, destination, 1 - (1 - progress) ** 3);
      draw();
      if (progress < 1) selectionFrame = requestAnimationFrame(center);
    }
    selectionFrame = requestAnimationFrame(center);
  }

  function turn(x: number, y: number) {
    cancelAnimationFrame(selectionFrame);
    yaw.setFromAxisAngle(vertical, x);
    pitch.setFromAxisAngle(horizontal, y);
    orbit.quaternion.premultiply(yaw).premultiply(pitch).normalize();
    draw();
  }

  function pick(x: number, y: number) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((x - rect.left) / rect.width) * 2 - 1, 1 - ((y - rect.top) / rect.height) * 2);
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(pickable, false)[0]?.object.userData.id as string | undefined;
  }

  function nearest() {
    let nearestId = "";
    let depth = -Infinity;
    for (const { id, normal } of logos) {
      const z = currentNormal.copy(normal).applyQuaternion(orbit.quaternion).z;
      if (z > depth) {
        nearestId = id;
        depth = z;
      }
    }
    return nearestId;
  }

  function dispose() {
    resize.disconnect();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(selectionFrame);
    globe.geometry.dispose();
    globe.material.dispose();
    grid.geometry.dispose();
    grid.material.dispose();
    base.dispose();
    for (const { plate, emblem } of logos) {
      plate.material.dispose();
      emblem.geometry.dispose();
      emblem.material.forEach((material) => material.dispose());
    }
    renderer.dispose();
  }

  return { dispose, nearest, pick, select, turn };
}

export type SphereScene = ReturnType<typeof createSkillSphere>;
