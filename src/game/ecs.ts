import { createWorld, addEntity, addComponent, query } from 'bitecs';

export const MAX_ENTITIES = 10000;

export const world = createWorld();

export const Position = {
  x: new Int32Array(MAX_ENTITIES),
  y: new Int32Array(MAX_ENTITIES),
  z: new Int32Array(MAX_ENTITIES),
};

export const Appearance = {
  charIndex: new Uint8Array(MAX_ENTITIES),
  colorR: new Uint8Array(MAX_ENTITIES),
  colorG: new Uint8Array(MAX_ENTITIES),
  colorB: new Uint8Array(MAX_ENTITIES),
};

export const Player = {};

// We use a singleton or explicit properties for input rather than a component 
// because turn-based input usually just waits for the player entity.

export { addEntity, addComponent, query };
