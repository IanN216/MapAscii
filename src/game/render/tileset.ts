import * as PIXI from 'pixi.js';

export class TilesetManager {
  public tileSize = 16;
  public baseTexture!: PIXI.Texture;
  public textures: Map<string, PIXI.Texture> = new Map();
  public charMap: string[] = ['@', '▲', '.', ',', '≈', '■', '♣', '#', '~', ' '];

  async init() {
    // Generate an offscreen canvas with ASCII characters
    const cols = 10;
    const rows = Math.ceil(this.charMap.length / cols);
    const width = cols * this.tileSize;
    const height = rows * this.tileSize;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = 'transparent';
    ctx.fillRect(0, 0, width, height);

    ctx.font = `${this.tileSize - 2}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'white';

    for (let i = 0; i < this.charMap.length; i++) {
      const char = this.charMap[i];
      const x = (i % cols) * this.tileSize;
      const y = Math.floor(i / cols) * this.tileSize;

      ctx.fillText(char, x + this.tileSize / 2, y + this.tileSize / 2 + 1);
    }

    // Convert canvas to PixiJS Texture
    this.baseTexture = PIXI.Texture.from(canvas);

    // Create individual textures for each char
    for (let i = 0; i < this.charMap.length; i++) {
      const char = this.charMap[i];
      const x = (i % cols) * this.tileSize;
      const y = Math.floor(i / cols) * this.tileSize;

      const frame = new PIXI.Rectangle(x, y, this.tileSize, this.tileSize);
      const texture = new PIXI.Texture({
        source: this.baseTexture.source,
        frame
      });
      this.textures.set(char, texture);
    }
  }

  getTexture(char: string): PIXI.Texture {
    return this.textures.get(char) || this.textures.get(' ')!;
  }
}
