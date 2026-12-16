export interface RoomDef { id: string; name: string; locked: boolean }
export interface ContainerPlacement extends RoomDef { x: number; z: number }

const COLS = 2;
const STEP_X = 7; // container 6 + corredor 1
const STEP_Z = 4;

export function buildLayout(rooms: RoomDef[]): ContainerPlacement[] {
  return rooms.map((r, i) => ({
    ...r,
    x: (i % COLS) * STEP_X,
    z: Math.floor(i / COLS) * STEP_Z,
  }));
}
