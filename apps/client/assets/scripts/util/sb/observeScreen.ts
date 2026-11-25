import * as cc from 'cc';
import * as $ from '../global';

export default function observeScreen(sb) {
  window.document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      // console.log('visible');
      if ($.state.mask === true) {
        $.ctx.hall.login();
      } else {
        $.user.login();
      }
    } else {
      const sense = cc && cc.director && cc.director.getScene();
      if (sense && sense.name === 'Game') {
        sb.exec('pause');
      }
    }
  });
}
