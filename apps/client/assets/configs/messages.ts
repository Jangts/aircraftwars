const dict = {
  r400: '請求失敗',
  r401: '授權失敗',
  r1000(type) {
    if (type === 'gold') {
      return '金幣餘額不足';
    }
    return '代幣餘額不足';
  },
  r1001: '登錄失敗',
  r1002: '簽到失敗',
  r1003: '提交分享失敗',
  r1004: '復活失敗',
  // r1005: '',
  // r1006: '',
  r1007(type) {
    if (type === 'score') {
      return '提交得分失敗';
    }

    if (type === 'rank') {
      return '獲取排行失敗';
    }
  },
  r1008: '參數錯誤',
  // r1009: '',
  r1010: '創建訂單失敗',
  r1011: '未查詢到支付狀態，請在下次登錄時查看金額',
  r1012: '訂單不存在',
  // r1013: '',
  // r1014: '',
  // r1015: '',
  // r1016: '',
  r1017: '提交得分失敗',
  r1018: '獲取飛機屬性失敗',
  r1019: '升級飛機屬性失敗',
  r1020(type) {
    if (type === 'glod') {
      return '升級火力失敗，金幣餘額不足';
    } else {
      return '升級戰力失敗，代幣餘額不足';
    }
  },
  r1021: '已達到最強火力，無法繼續升級',
  r1022: '已達到最高戰力，無法繼續升級',
  r1023: '獲取用戶信息失敗',
  r1024: '',
  r1025: '網絡錯誤',

  c001(award) {
    return '獲得隨機獎勵：代幣 +' + award + ', 通過此關後到帳';
  },
  c002: '請勿重複提交',
  c003: '復活成功，請繼續您的遊戲',
  c004(award) {
    return '獲取隨機獎勵：金幣 +' + award;
  },
  c005: '獲取餘額失敗',
  c006: '獲取簽到信息失敗！',
  c007: '付款失敗!',
  c008(diff, coin) {
    return '金幣 +' + diff + ',' + '代幣 +' + coin;
  },
  c009: '分享出錯',
  c010: '登錄成功',
  c011(award) {
    return '簽到成功，金幣 +' + award;
  },
  c012(award) {
    return '簽到並分享成功，共獎勵金幣 +' + award;
  },
  c013(award) {
    return '分享成功，獎勵金幣 +' + award;
  },
  c014: '您已經簽到，重複簽到沒有獎勵',
  c015: '您已經簽到，重複簽到沒有獎勵',
  c016: '您的授權已經失效，正在為您重新授權',
  c017: '無法鏈接到空軍指揮部，請確保您的通訊正常',
  c018: '升級成功',
  c019(level, attack) {
    return `火力（lv ${level}/21）    ${attack}`;
  },
  c020(level, blood) {
    return `戰力（lv ${level}/11）    ${blood}`;
  },
};

export default function message(code, ...values): string {
  switch (typeof dict[code]) {
    case 'string':
      return dict[code];

    case 'function':
      return dict[code](...values);

    case 'object':
    default:
      console.error(code, values);
      return 'Hello, world!';
  }
}
