import { WorldMap } from './map/world';
import { LocalMap, LocalCellType } from './map/local';
import { GameRenderer } from './render/renderer';
import { world, addEntity, addComponent, Position, Appearance, Player } from './ecs';

export class GameEngine {
  public worldMap!: WorldMap;
  public localMap!: LocalMap;
  public renderer!: GameRenderer;
  
  public seed: number;
  public globalX = 50;
  public globalY = 50;
  public isGlobalView = false;
  
  public playerEid: number = -1;

  constructor(seed: number) {
    this.seed = seed;
  }

  async init(container: HTMLElement) {
    this.renderer = new GameRenderer();
    await this.renderer.init(container);
    
    this.renderer.onGlobalClick = (x: number, y: number) => {
      if (this.isGlobalView) {
        this.enterLocalMap(x, y);
        this.isGlobalView = false;
        this.renderer.renderLocalMap(this.localMap);
        this.update();
      }
    };

    this.generateWorld();
    this.enterLocalMap(this.globalX, this.globalY);

    window.addEventListener('keydown', (e) => this.handleInput(e));
  }

  generateWorld() {
    this.worldMap = new WorldMap();
    this.worldMap.generate(this.seed);
  }

  enterLocalMap(gx: number, gy: number) {
    this.globalX = gx;
    this.globalY = gy;
    const globalCell = this.worldMap.getCell(gx, gy);
    if (!globalCell) return;

    this.localMap = new LocalMap();
    // Unique seed per local map based on global seed and coords
    this.localMap.generate(globalCell, this.seed + gx * 1000 + gy);
    
    // Setup player
    if (this.playerEid === -1) {
      this.playerEid = addEntity(world);
      addComponent(world, this.playerEid, Position);
      addComponent(world, this.playerEid, Appearance);
      addComponent(world, this.playerEid, Player);
      
      Appearance.charIndex[this.playerEid] = 0; // '@'
      Appearance.colorR[this.playerEid] = 255;
      Appearance.colorG[this.playerEid] = 0;
      Appearance.colorB[this.playerEid] = 0;
    }
    
    // Find free spot
    let px = 30, py = 30;
    while (this.localMap.cells[py][px].type !== LocalCellType.FLOOR) {
      px++;
      if (px >= 60) { px = 0; py++; }
    }
    Position.x[this.playerEid] = px;
    Position.y[this.playerEid] = py;
    Position.z[this.playerEid] = this.localMap.cells[py][px].z;

    this.renderer.renderLocalMap(this.localMap);
    this.update();
  }

  toggleGlobalMap() {
    this.isGlobalView = !this.isGlobalView;
    if (this.isGlobalView) {
      this.renderer.renderGlobalMap(this.worldMap);
    } else {
      this.renderer.renderLocalMap(this.localMap);
    }
  }

  handleInput(e: KeyboardEvent) {
    if (e.key === 'm' || e.key === 'M') {
      this.toggleGlobalMap();
      return;
    }

    if (this.isGlobalView) return;

    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowUp' || e.key === 'w') dy = -1;
    if (e.key === 'ArrowDown' || e.key === 's') dy = 1;
    if (e.key === 'ArrowLeft' || e.key === 'a') dx = -1;
    if (e.key === 'ArrowRight' || e.key === 'd') dx = 1;

    if (dx !== 0 || dy !== 0) {
      this.movePlayer(dx, dy);
      this.update();
    }
  }

  movePlayer(dx: number, dy: number) {
    const nx = Position.x[this.playerEid] + dx;
    const ny = Position.y[this.playerEid] + dy;

    if (nx >= 0 && nx < 60 && ny >= 0 && ny < 60) {
      const cell = this.localMap.cells[ny][nx];
      // Check if walkabe: Floor
      if (cell.type === LocalCellType.FLOOR) {
        Position.x[this.playerEid] = nx;
        Position.y[this.playerEid] = ny;
        Position.z[this.playerEid] = cell.z;
      }
    } else {
      // Transition to next map
      if (nx < 0) this.enterLocalMap(this.globalX - 1, this.globalY);
      if (nx >= 60) this.enterLocalMap(this.globalX + 1, this.globalY);
      if (ny < 0) this.enterLocalMap(this.globalX, this.globalY - 1);
      if (ny >= 60) this.enterLocalMap(this.globalX, this.globalY + 1);
      
      // Update player position to opposite side
      if (nx < 0) Position.x[this.playerEid] = 59;
      if (nx >= 60) Position.x[this.playerEid] = 0;
      if (ny < 0) Position.y[this.playerEid] = 59;
      if (ny >= 60) Position.y[this.playerEid] = 0;
    }
  }

  update() {
    this.renderer.updateCamera(Position.x[this.playerEid], Position.y[this.playerEid]);
    this.renderer.renderEntities();
  }

  regenerate(seed: number) {
    this.seed = seed;
    this.generateWorld();
    this.enterLocalMap(this.globalX, this.globalY);
  }
}
