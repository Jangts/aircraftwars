import * as cc from 'cc';
import Aircraft from './Aircraft';

const { ccclass, property } = cc._decorator;

@ccclass('Shield')
export default class Shield extends Aircraft {}
