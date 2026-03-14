import * as ROT from 'rot-js';

export enum Biome {
  FOREST = 'f',
  SNOW = 's',
  DESERT = 'd',
  MOUNTAIN = 'm'
}

export interface GlobalCell {
  biome: Biome;
  elevation: number;
}

export class WorldMap {
  public width = 100;
  public height = 100;
  public cells: GlobalCell[][] = [];

  generate(seed: number) {
    ROT.RNG.setSeed(seed);
    const noiseE = new ROT.Noise.Simplex();
    const noiseM = new ROT.Noise.Simplex(); // Moisture

    this.cells = Array.from({ length: this.height }, () => 
      Array(this.width).fill(null)
    );

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        // ROT Simplex takes x, y. Scale it.
        const nx = x / 20;
        const ny = y / 20;
        
        let e = noiseE.get(nx, ny) + 0.5 * noiseE.get(nx * 2, ny * 2);
        let m = noiseM.get(nx + 100, ny + 100) + 0.5 * noiseM.get(nx * 2 + 100, ny * 2 + 100);

        // Normalize roughly between 0 and 1
        e = (e + 1) / 2; 
        m = (m + 1) / 2;

        let biome = Biome.FOREST;

        if (e > 0.7) {
          biome = Biome.MOUNTAIN;
          if (m > 0.5) biome = Biome.SNOW;
        } else if (e < 0.3) {
          biome = Biome.DESERT;
        } else {
          if (m < 0.4) {
            biome = Biome.DESERT;
          } else if (m > 0.8) {
            biome = Biome.SNOW;
          } else {
            biome = Biome.FOREST;
          }
        }

        this.cells[y][x] = {
          biome,
          elevation: Math.floor(e * 10) // Elevation levels 0 to 10
        };
      }
    }
  }

  getCell(x: number, y: number): GlobalCell | null {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      return this.cells[y][x];
    }
    return null;
  }
}
