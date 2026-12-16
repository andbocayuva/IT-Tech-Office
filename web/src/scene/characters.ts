import * as THREE from "three";

export interface Character { agentId: string; mesh: THREE.Mesh; baseY: number }

const CAST = [
  { agentId: "infra-specialist", color: 0xf2c14e, dx: 0, dz: 0, s: 1.2 },
  { agentId: "price-researcher", color: 0x6fcf97, dx: -1.8, dz: 0.8, s: 0.9 },
  { agentId: "infra-designer", color: 0xeb5757, dx: 1.8, dz: 0.8, s: 0.9 },
];

export function addCharacters(scene: THREE.Scene, x: number, z: number): Character[] {
  return CAST.map((c) => {
    const mat = new THREE.MeshStandardMaterial({ color: c.color });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3 * c.s, 0.7 * c.s, 4, 8), mat);
    const baseY = 0.1 + 0.65 * c.s;
    body.position.set(x + c.dx, baseY, z + c.dz);
    scene.add(body);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 0.7), new THREE.MeshStandardMaterial({ color: 0x7a5c3a }));
    desk.position.set(x + c.dx, 0.35, z + c.dz - 0.9);
    scene.add(desk);
    return { agentId: c.agentId, mesh: body, baseY };
  });
}
