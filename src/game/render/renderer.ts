import * as PIXI from 'pixi.js';
import { TilesetManager } from './tileset';
import { LocalMap } from '../map/local';
import { WorldMap } from '../map/world';
import { world, Position, Appearance, query } from '../ecs';

export class GameRenderer {
  public app!: PIXI.Application;
  public tileset!: TilesetManager;
  public container!: HTMLElement;
  
  public mainStage!: PIXI.Container;
  public terrainLayer!: PIXI.Container;
  public entityLayer!: PIXI.Container;
  public uiLayer!: PIXI.Container;

  // Cache terrain sprites to avoid recreating
  private terrainSprites: PIXI.Sprite[][] = [];
  private entitySprites: Map<number, PIXI.Sprite> = new Map();

  // Camera handling
  public cameraX = 0;
  public cameraY = 0;
  public tileSize = 16;
  
  public isGlobalView = false;
  private globalMapSprite?: PIXI.Sprite;
  
  public onGlobalClick?: (x: number, y: number) => void;
  
  async init(container: HTMLElement) {
    this.container = container;
    
    this.app = new PIXI.Application();
    await this.app.init({
      width: container.clientWidth,
      height: container.clientHeight,
      backgroundColor: 0x000000,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });
    container.appendChild(this.app.canvas);

    this.tileset = new TilesetManager();
    await this.tileset.init();

    this.mainStage = new PIXI.Container();
    this.terrainLayer = new PIXI.Container();
    this.entityLayer = new PIXI.Container();
    this.uiLayer = new PIXI.Container();

    this.mainStage.addChild(this.terrainLayer);
    this.mainStage.addChild(this.entityLayer);
    this.app.stage.addChild(this.mainStage);
    this.app.stage.addChild(this.uiLayer);

    // Initial fill terrain sprites
    for (let y = 0; y < 60; y++) {
      this.terrainSprites[y] = [];
      for (let x = 0; x < 60; x++) {
        const sprite = new PIXI.Sprite();
        sprite.x = x * this.tileSize;
        sprite.y = y * this.tileSize;
        sprite.visible = false;
        this.terrainSprites[y][x] = sprite;
        this.terrainLayer.addChild(sprite);
      }
    }
    
    // Resize handler
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.app.renderer.resize(this.container.clientWidth, this.container.clientHeight);
  }

  renderLocalMap(localMap: LocalMap) {
    this.isGlobalView = false;
    this.terrainLayer.visible = true;
    this.entityLayer.visible = true;
    if (this.globalMapSprite) this.globalMapSprite.visible = false;

    // Fast loop to update textures and colors
    for (let y = 0; y < localMap.height; y++) {
      for (let x = 0; x < localMap.width; x++) {
        const cell = localMap.cells[y][x];
        const sprite = this.terrainSprites[y][x];
        if (cell) {
          sprite.texture = this.tileset.getTexture(cell.char);
          sprite.tint = cell.color;
          sprite.visible = true;
        } else {
          sprite.visible = false;
        }
      }
    }
  }

  renderGlobalMap(worldMap: WorldMap) {
    this.isGlobalView = true;
    this.terrainLayer.visible = false;
    this.entityLayer.visible = false;

    if (!this.globalMapSprite) {
      // Create a single canvas/texture for the global map
      const canvas = document.createElement('canvas');
      canvas.width = worldMap.width * 4; // 4px per cell
      canvas.height = worldMap.height * 4;
      const ctx = canvas.getContext('2d')!;

      for (let y = 0; y < worldMap.height; y++) {
        for (let x = 0; x < worldMap.width; x++) {
          const cell = worldMap.cells[y][x];
          ctx.fillStyle = this.getGlobalBiomeColor(cell.biome);
          ctx.fillRect(x * 4, y * 4, 4, 4);
        }
      }

      const texture = PIXI.Texture.from(canvas);
      this.globalMapSprite = new PIXI.Sprite(texture);
      this.globalMapSprite.eventMode = 'static';
      this.globalMapSprite.cursor = 'pointer';
      
      this.globalMapSprite.on('pointerdown', (e) => {
        // Calculate global cell coordinates
        const localX = e.data.getLocalPosition(this.globalMapSprite!).x;
        const localY = e.data.getLocalPosition(this.globalMapSprite!).y;
        const gx = Math.floor(localX / 4);
        const gy = Math.floor(localY / 4);
        if (this.onGlobalClick) {
          this.onGlobalClick(gx, gy);
        }
      });

      this.mainStage.addChild(this.globalMapSprite);
    } else {
      this.globalMapSprite.visible = true;
    }

    // Center the global map
    const vw = this.app.screen.width;
    const vh = this.app.screen.height;
    this.globalMapSprite.x = vw / 2 - (worldMap.width * 4) / 2;
    this.globalMapSprite.y = vh / 2 - (worldMap.height * 4) / 2;
    this.mainStage.x = 0;
    this.mainStage.y = 0;
  }

  getGlobalBiomeColor(biome: string): string {
    switch (biome) {
      case 'm': return '#888888';
      case 'f': return '#228B22';
      case 's': return '#FFFFFF';
      case 'd': return '#F4A460';
      default: return '#000000';
    }
  }

  updateCamera(px: number, py: number) {
    if (this.isGlobalView) return;
    
    // Center camera on player pixel coords
    const vw = this.app.screen.width;
    const vh = this.app.screen.height;
    
    // Target position
    const targetX = vw / 2 - px * this.tileSize;
    const targetY = vh / 2 - py * this.tileSize;
    
    // Smooth follow or direct set
    this.mainStage.x = targetX;
    this.mainStage.y = targetY;
  }

  renderEntities() {
    if (this.isGlobalView) return;

    // Get all entities with Appearance and Position
    const ents = query(world, [Position, Appearance]);
    
    const currentEids = new Set(ents);

    // Remove sprites for entities that no longer exist or don't have these components
    for (const [eid, sprite] of this.entitySprites) {
      if (!currentEids.has(eid)) {
        this.entityLayer.removeChild(sprite);
        sprite.destroy();
        this.entitySprites.delete(eid);
      }
    }

    // Update or add sprites
    for (const eid of ents) {
      let sprite = this.entitySprites.get(eid);
      if (!sprite) {
        sprite = new PIXI.Sprite();
        this.entitySprites.set(eid, sprite);
        this.entityLayer.addChild(sprite);
      }

      const charIdx = Appearance.charIndex[eid];
      const char = this.tileset.charMap[charIdx] || ' ';
      sprite.texture = this.tileset.getTexture(char);

      const r = Appearance.colorR[eid];
      const g = Appearance.colorG[eid];
      const b = Appearance.colorB[eid];
      sprite.tint = (r << 16) + (g << 8) + b;

      sprite.x = Position.x[eid] * this.tileSize;
      sprite.y = Position.y[eid] * this.tileSize;
    }
  }
}
