import * as cc from 'cc';
import * as $ from '../../../util/global';
import RankList from './RankList';
import RankItem from './RankItem';

const { ccclass, property } = cc._decorator;

@ccclass('RankPanel')
export default class RankPanel extends cc.Component {
  @property(RankList)
  rankList: RankList = null;

  @property(cc.Prefab)
  rankItemPrefab: cc.Prefab = null;

  @property(cc.Label)
  userPosition: cc.Label = null;

  rankListItems: RankItem[] = [];
  rankListItemNodes: cc.Node[] = [];

  onLoad() {
    // console.log('Rank Panel Loaded');
    // this.rankList.node.height = 0;
    for (let index = 0; index < 10; index++) {
      const node = cc.instantiate(this.rankItemPrefab);
      const item = node.getComponent(RankItem);

      item.setProps({
        position: index,
        nickName: '',
        score: '0',
      });
      // node.y -= 60 * index;
      // item.no.string = String(index + 1);

      this.rankListItems.push(item);
      this.rankListItemNodes.push(node);
      this.rankList.node.addChild(node);
    }
    this.updateRankdata();
  }

  onEnable() {
    $.state.panelStates.rank = true;
    void this.updateRankdata();
  }

  async updateRankdata() {
    if ($.user.logined) {
      try {
        const resp: any = await $.http.post($.configs.server[$.configs.testevn] + 'api/rank', {});
        // console.log('响应信息:', resp);
        if (resp.code === 200) {
          const { tops, user } = resp.data;
          // this.rankList.node.height = 60 * tops.length;
          this.rankListItems.forEach((item, index) => {
            if (tops[index] && tops[index].score > 0) {
              item.nickName.string = item.cutString(tops[index].nickname, 9);
              // item.nickName.string = item.cutString('就刻录机 奥克兰时间啦', 9);
              item.userScore.string = String(tops[index].score);
              this.rankListItemNodes[index].active = true;
              // console.log(this.rankListItemNodes[index]);
            } else {
              this.rankListItemNodes[index].active = false;
            }
          });

          if (user) {
            this.userPosition.string = user.posi;
          } else {
            this.userPosition.string = '-';
          }
        } else if (resp.code === 401) {
          $.user.logined = false;
          $.msg('c016');
          $.ctx.hall.login();
        }
      } catch (error) {
        // console.log('排行请求错误:', error);
        $.user.logined = false;
        $.helper.mask();
      }
    }
  }
}
