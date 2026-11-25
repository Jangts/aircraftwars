import * as cc from 'cc';
import * as $ from '../../../util/global';

const { ccclass, property } = cc._decorator;

@ccclass('RankItem')
export default class RankItem extends cc.Component {
  @property(cc.Sprite)
  no: cc.Sprite = null;

  @property(cc.Label)
  nickName: cc.Label = null;

  @property(cc.Label)
  userScore: cc.Label = null;

  setProps({ position, nickName, score }) {
    this.no.spriteFrame = $.ctx.spriteFrames.rankNumbersSpriteFrames[position];
    this.nickName.string = nickName;
    this.userScore.string = score;
    this.node.y = -63 * position - 41;
  }

  // 字符串截取替换,str 需要截断的字符串;maxChars,保留的汉字长度
  cutString(str: string, maxChars: number, suffix: string = '...') {
    // console.log('cutString str:', str)
    str = decodeURIComponent(str.replace(/\+/g, '%20'));

    maxChars *= 2;

    var codeArr = toCodePoint(str);
    var numChar = 0;
    var index = 0;
    for (var i = 0; i < codeArr.length; ++i) {
      var code = codeArr[i].v;
      var add = 1;
      if (code >= 128) {
        add = 2;
      }

      //如果超过了限制，则按上一个为准
      if (numChar + add > maxChars) {
        break;
      }

      index = i;

      //累加
      numChar += add;
    }

    if (codeArr.length - 1 <= index) {
      return str;
    }

    var more = suffix ? 1 : 0;

    // console.log('cutString return:', codeArr, index, more);
    return str.substring(0, codeArr[index - more].pos + 1) + suffix;
  }
}

function toCodePoint(unicodeSurrogates: string) {
  let r = [],
    c = 0,
    p = 0,
    i = 0;

  while (i < unicodeSurrogates.length) {
    let pos = i;
    c = unicodeSurrogates.charCodeAt(i++); //返回位置的字符的 Unicode 编码

    if (c == 0xfe0f) {
      continue;
    }
    if (p) {
      let v = 0x10000 + ((p - 0xd800) << 10) + (c - 0xdc00);

      r.push({ v, pos }); //计算4字节的unicode
      p = 0;
    } else if (0xd800 <= c && c <= 0xdbff) {
      p = c; //如果unicode编码在oxD800-0xDBff之间，则需要与后一个字符放在一起
    } else {
      r.push({ v: c, pos }); //如果是2字节，直接将码点转为对应的十六进制形式
    }
  }
  return r;
}
