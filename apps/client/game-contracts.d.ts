/**
 * 0: 待签
 * 1: 已签
 * 2: 不可签
 */
type signedStateValue = 0 | 1 | 2;

type singInType = 'SignOnly' | 'ShareOnly' | 'SignWithShare';

declare const a;

interface IUserSignedState {
    continuous: number;
    signed: boolean;
    last_date: string;
    today: string;
    sharedState: boolean;
}

type gameMode = 'integral' | 'pass';

interface IPanelAndPopupStates {
    /**
     * 签到面板开闭状态
     */
    signinPanelActiveState: boolean;
    /**
     * 排行面板开闭状态
     */
    rankPanelActiveState: boolean;
}

interface IGameStatus {
    // aircraftCode: string;
    hp: number;
    // isSave: boolean;
    score: number;
    bombCount: number;
    shieldCount: number;
    // additions: IAddition[];
}

/**
 * 
 */
type bullet = 'Normal' | 'Shots' | 'LaserBullet';

type bulletStatus = {
    code: number;
    type: bullet;
}

type addtion = 'Acceleration' | 'Shots' | 'LaserBullet' | 'Shield';

interface IAddition {
    type: addtion;
    timeout: number;
}

type resource = 'Bomb' | 'Shield' | 'Acceleration' | 'Shots' | 'LaserBullet' | 'MedicalPackage';


interface CloudLikeModel {
    freq: number;
    poolAmount: number;
    delayMax: number;
    delayMin: number;
    speedMax: number;
    speedMin: number;
}

interface IParachuteModel extends CloudLikeModel {
    name: resource;
}

type enemytype = 'SmallAir' | 'MediumAir' | 'LargeAir';

interface IEnemyModel {
    name: enemytype;
    freq: number;
    poolAmount: number;
    score: number;
    hpBase: number;
    hpIncrement?: number;
    speedMax: number;
    speedMin: number;
    bulletPositions: number[];
    bulletType: string;
    bulletGroup: bulletGroup;
}

interface IAdditionConfig {
    life: number;
}

type bulletGroup = 'player' | 'enemy' | 'boss';

interface IBulletConfig {
    name: string;
    belongs: bulletGroup
    poolAmount: number;
    speed?: number;
}

interface IConfigs {
    testevn: number;

    server: string[];



    frameRate: number;
    msgTimeout: number;
    cocosConst: any;


    aircrafts: {
        [code: number]: IAircraftConfig;
    }

    parachuteModels: IParachuteModel[];
    bullets: enum;
    bulletModels: IBulletConfig[];
    additions: {
        [type: addtion]: IAdditionConfig;
    }

    cloud: CloudLikeModel
    fog: CloudLikeModel

    enemyModels: IEnemyModel[];
    enemyBullet: {
        rate: {
            enemy: number;
            boss: number;
        };
        // poolAmount: number;
        speedMax: number;
        speedMin: number;
    }

    play: {
        passAward: {
            hp: number
        },
        medicationRecovery: {
            hp: number
        },
        shieldLift?: number
    }
}

interface IAircraftConfig {
    code: number;
    muzzles: number[];
    mainMuzzle: number;
    // acceMuzzles: number[];
    bulletRate: number;
    hp?: number;
    oncollide: number[];
    onshot: number[];
}