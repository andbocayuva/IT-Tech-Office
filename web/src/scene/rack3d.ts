import * as THREE from "three";

export interface RackPlan { units: { model: string }[] }

export function renderRack(scene: THREE.Scene, plan: RackPlan, origin = new THREE.Vector3(14, 0, -4)): THREE.Group {
  const g = new THREE.Group();
  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.2, plan.units.length * 0.5 + 0.4, 1.2), new THREE.MeshStandardMaterial({ color: 0x20242b, transparent: true, opacity: 0.6 }));
  rack.position.y = (plan.units.length * 0.5 + 0.4) / 2;
  g.add(rack);
  plan.units.forEach((_, i) => {
    const u = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 1.1), new THREE.MeshStandardMaterial({ color: 0x4fa3e0, emissive: 0x0a2a44 }));
    u.position.y = 0.4 + i * 0.5;
    g.add(u);
  });
  g.position.copy(origin);
  scene.add(g);
  return g;
}
