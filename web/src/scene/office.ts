import * as THREE from "three";
import { buildLayout, type RoomDef } from "../../../src/shared/layout.js";
import { addCharacters, type Character } from "./characters.js";

export interface Office { scene: THREE.Scene; dispose(): void }

export function mountOffice(el: HTMLElement, rooms: RoomDef[], onSelect: (agentId: string) => void): Office {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b2330);
  const w = () => el.clientWidth, h = () => el.clientHeight;
  const view = 12;
  const aspect = w() / h();
  const cam = new THREE.OrthographicCamera(-view * aspect, view * aspect, view, -view, 0.1, 200);
  cam.position.set(20, 20, 20); // isométrico
  cam.lookAt(5, 0, 2);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(w(), h());
  el.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 0.8);
  sun.position.set(10, 20, 5);
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x2c3a2f }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(5, -0.01, 2);
  scene.add(ground);

  const chars: Character[] = [];
  for (const p of buildLayout(rooms)) {
    const color = p.locked ? 0x59606b : 0x2f6fb5;
    const box = new THREE.Mesh(new THREE.BoxGeometry(6, 2.6, 3), new THREE.MeshStandardMaterial({ color, transparent: !p.locked, opacity: p.locked ? 1 : 0.55 }));
    box.position.set(p.x, 1.3, p.z);
    scene.add(box);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.1, 2.8), new THREE.MeshStandardMaterial({ color: p.locked ? 0x3a3f47 : 0xcdb98a }));
    floor.position.set(p.x, 0.05, p.z);
    scene.add(floor);
    if (!p.locked && p.id === "infra") chars.push(...addCharacters(scene, p.x, p.z));
  }

  const ray = new THREE.Raycaster();
  const click = (e: MouseEvent) => {
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam);
    const hit = ray.intersectObjects(chars.map((c) => c.mesh))[0];
    if (hit) onSelect(chars.find((c) => c.mesh === hit.object)!.agentId);
  };
  renderer.domElement.addEventListener("click", click);

  let raf = 0;
  const loop = (t: number) => {
    chars.forEach((c, i) => (c.mesh.position.y = c.baseY + Math.sin(t / 400 + i) * 0.05));
    renderer.render(scene, cam);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return { scene, dispose: () => { cancelAnimationFrame(raf); renderer.dispose(); } };
}
