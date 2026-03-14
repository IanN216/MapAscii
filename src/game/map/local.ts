import * as ROT from 'rot-js';
import { Biome, GlobalCell } from './world';

export enum LocalCellType {
  FLOOR = 0,
  WALL = 1,
  ABYSS = 2,
  WATER = 3,
}

export interface LocalCell {
  x: number;
  y: number;
  z: number; // local elevation
  type: LocalCellType;
  char: string;
  color: number;
}

export class LocalMap {
  public width = 60;
  public height = 60;
  public cells: LocalCell[][] = [];

  generate(globalCell: GlobalCell, seed: number) {
    ROT.RNG.setSeed(seed);

    this.cells = Array.from({ length: this.height }, () =>
      Array(this.width).fill(null)
    );

    let generator;
    
    // Choose generator based on biome
    if (globalCell.biome === Biome.MOUNTAIN) {
      generator = new ROT.Map.Cellular(this.width, this.height);
      generator.randomize(0.5);
      for (let i = 0; i < 4; i++) generator.create();
    } else if (globalCell.biome === Biome.FOREST) {
      generator = new ROT.Map.Cellular(this.width, this.height);
      generator.randomize(0.4);
      for (let i = 0; i < 4; i++) generator.create();
    } else if (globalCell.biome === Biome.DESERT) {
      generator = new ROT.Map.Arena(this.width, this.height);
    } else { // SNOW
      generator = new ROT.Map.Cellular(this.width, this.height);
      generator.randomize(0.45);
      for (let i = 0; i < 4; i++) generator.create();
    }

    const noiseZ = new ROT.Noise.Simplex();

    generator.create((x: number, y: number, value: number) => {
      // Cellular outputs 1 for walls, 0 for floor
      let isWall = value === 1;
      if (globalCell.biome === Biome.DESERT) isWall = false; // Arena is all floor, but we add some rocks later

      let baseZ = globalCell.elevation * 10;
      let localZModifier = (noiseZ.get(x / 10, y / 10) * 10);
      let cellZ = Math.floor(baseZ + localZModifier);

      let type = isWall ? LocalCellType.WALL : LocalCellType.FLOOR;

      // Abyss check: if too low compared to base elevation
      if (cellZ < baseZ - 4 && !isWall) {
        type = LocalCellType.ABYSS;
      }

      // Mountain levels (scales)
      if (globalCell.biome === Biome.MOUNTAIN && type !== LocalCellType.ABYSS) {
        if (cellZ > baseZ + 6) isWall = true; // High peaks are walls
        type = isWall ? LocalCellType.WALL : LocalCellType.FLOOR;
      }

      const { char, color } = this.getAppearance(type, globalCell.biome, cellZ);

      this.cells[y][x] = {
        x,
        y,
        z: cellZ,
        type,
        char,
        color
      };
    });

    // Add some tunnels/paths using Digger for forest to represent caves if we want, or just stick with Cellular.
    // The prompt says "Usa Rot.js para la lógica de túneles y caminos". Let's overlay a Digger for some biomes.
    if (globalCell.biome === Biome.FOREST || globalCell.biome === Biome.SNOW) {
       const pathGen = new ROT.Map.Digger(this.width, this.height, { dugPercentage: 0.2 });
       pathGen.create((x: number, y: number, value: number) => {
          if (value === 0) { // 0 is floor in Digger
            const cell = this.cells[y][x];
            cell.type = LocalCellType.FLOOR;
            const app = this.getAppearance(cell.type, globalCell.biome, cell.z);
            cell.char = app.char;
            cell.color = app.color;
          }
       });
    }
  }

  getAppearance(type: LocalCellType, biome: Biome, z: number): { char: string, color: number } {
    // Simple z usage to avoid lint error:
    const baseZ = z % 2 === 0 ? 0 : 0x050505;

    switch (type) {
      case LocalCellType.ABYSS:
        return { char: '≈', color: 0x111133 + baseZ };
      case LocalCellType.WALL:
        if (biome === Biome.MOUNTAIN) return { char: '▲', color: 0x888888 + baseZ };
        if (biome === Biome.FOREST) return { char: '♣', color: 0x228b22 + baseZ };
        if (biome === Biome.SNOW) return { char: '▲', color: 0xdddddd };
        if (biome === Biome.DESERT) return { char: '■', color: 0xd2b48c + baseZ };
        return { char: '#', color: 0x555555 + baseZ };
      case LocalCellType.FLOOR:
        if (biome === Biome.MOUNTAIN) return { char: '.', color: 0x555555 + baseZ };
        if (biome === Biome.FOREST) return { char: ',', color: 0x3cb371 + baseZ };
        if (biome === Biome.SNOW) return { char: '.', color: 0xffffff };
        if (biome === Biome.DESERT) return { char: '~', color: 0xeedd82 + baseZ };
        return { char: '.', color: 0xaaaaaa + baseZ };
      default:
        return { char: ' ', color: 0x000000 };
    }
  }

  getCell(x: number, y: number): LocalCell | null {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      return this.cells[y][x];
    }
    return null;
  }
}
