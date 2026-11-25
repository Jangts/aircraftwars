import * as cc from 'cc';
import Model from '../baseclasses/Model';
import BackgroundManager from '../game/background/BackgroundManager';
import FormationAirSpace from '../game/aircrafts/FormationAirSpace';
import GameCanvas from '../game/GameCanvas';
import HeroBulletsController from '../game/bullets/HeroBulletsController';
import PauseAndExit from '../game/PauseAndExit';
import PrefabsMap from '../common/PrefabsMap';
import SpriteFramesMap from '../common/SpriteFramesMap';
import EnemyBulletsController from '../game/bullets/EnemyBulletsController';
import EnemiesController from '../game/enemies/EnemiesController';
import PanelsController from '../game/panels/PanelsController';
import AdditionsDisplayer from '../game/resources/AdditionsDisplayer';
import ResourcesController from '../game/resources/ResourcesController';
import TopInfosDisplayer from '../common/TopInfosDisplayer';
import HallCanvas from '../hall/HallCanvas';
import ParachutesController from '../game/parachutes/ParachutesController';
import Boss from '../game/enemies/Boss';

export default class Contexts extends Model {
  prefabs: PrefabsMap;
  bm: BackgroundManager;
  formation: FormationAirSpace;
  pauseAndExit: PauseAndExit;
  hall: HallCanvas;
  game: GameCanvas;
  tops: TopInfosDisplayer;
  panels: PanelsController;
  parachutes: ParachutesController;
  additions: AdditionsDisplayer;
  resources: ResourcesController;
  enemies: EnemiesController;
  boss: Boss;
  bullets: {
    player: HeroBulletsController;
    enemy: EnemyBulletsController;
    boss: EnemyBulletsController;
  } = { player: null, enemy: null, boss: null };
  spriteFrames: SpriteFramesMap;

  pools: { [namespace: string]: { [poolname: string]: cc.NodePool } } = {};
}
