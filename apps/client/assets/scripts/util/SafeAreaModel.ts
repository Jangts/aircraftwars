import { ui } from '../runtime/ui';
import * as cc from 'cc';
import Model from '../baseclasses/Model';

const consts = {
  ZERO: 0,
  STD_RATE: 375 / 667,
  STD_IPHONE_TOP: 0,
  IPHONE_X_TOP: 34,
  IPHONE_X_BOTTOM: 14,
  MIN_TABLET_WIDTH: 700,
};

const userAgent = window.navigator.userAgent;
const lowerCaseUserAgent = userAgent.toLowerCase();
const userDeviceOSVersion = getUserDeviceOSVersion();
const orientations = ['portrait', 'landscape'];
const userDeviceTypes = ['iOS', 'Android', 'UnexpectedDevice'];

let userDeviceIndex = 0;
let isTablet = 0;
let orientationCode: number = 0;
let orientationAngle: number = 0;
let designRatio: number = 2;
let size = {
  width: window.screen.availWidth,
  height: window.screen.availHeight,
};
let position = getSafeAreaPosition();

export default class SafeAreaModel extends Model {
  get deviceInfo() {
    return {
      code: userDeviceIndex,
      type: userDeviceTypes[userDeviceIndex],
      version: userDeviceOSVersion,
      isTablet: !!isTablet,
      userAgent,
    };
  }

  get orientation() {
    return {
      code: orientationCode,
      type: orientations[orientationCode],
      angle: orientationAngle,
    };
  }

  get position() {
    return {
      top: position.top * designRatio,
      right: position.right * designRatio,
      bottom: position.bottom * designRatio,
      left: position.left * designRatio,
    };
  }

  get width() {
    return size.width * designRatio - position.left - position.right;
  }

  get height() {
    return size.height * designRatio - position.top - position.bottom;
  }

  get designRatio() {
    return designRatio;
  }

  constructor() {
    super();
    // 获取设备类型信息
    if (~userAgent.indexOf('iPad')) {
      userDeviceIndex = 0;
      isTablet = 1;
    } else if (~userAgent.indexOf('iPhone')) {
      userDeviceIndex = 0;
      isTablet = 0;
    } else if (~userAgent.indexOf('Android')) {
      console.log('isSmallDevice:', isSmallDevice());
      userDeviceIndex = 1;
      isTablet = Number(!isSmallDevice());
    } else {
      userDeviceIndex = 2;
    }

    // console.log('SafeAreaModel:', this);
  }

  resize(node) {
    size = cc.view.getFrameSize();
    position = getSafeAreaPosition();

    if (orientationCode) {
      designRatio = ui(node).height / size.height;
    } else {
      designRatio = ui(node).width / size.width;
    }
  }
}

function isSmallDevice() {
  const minSideView = Math.min(screen.width, screen.height);
  // console.log(minSideView)
  return minSideView <= consts.MIN_TABLET_WIDTH;
}

function getUserDeviceOSVersion() {
  let version = null;
  if (lowerCaseUserAgent.indexOf('android') > 0) {
    var reg = /android [\d._]+/gi;
    var v_info = lowerCaseUserAgent.match(reg);
    version = (v_info + '').replace(/[^0-9|_.]/gi, '').replace(/_/gi, '.');
    version = parseInt(version.split('.')[0]);
  } else if (lowerCaseUserAgent.indexOf('like mac os x') > 0) {
    var reg = /os [\d._]+/gi;
    var v_info = lowerCaseUserAgent.match(reg);
    version = (v_info + '').replace(/[^0-9|_.]/gi, '').replace(/_/gi, '.');
    version = parseInt(version.split('.')[0]);
  }

  return version;
}

function getSafeAreaPosition() {
  if ('orientation' in window) {
    orientationCode = window.orientation ? 1 : 0;
    orientationAngle = Number(window.orientation);

    if (~userAgent.indexOf('iPhone') || ~userAgent.indexOf('iPad')) {
      let rate = size.height / size.width;

      switch (window.orientation) {
        case -90:
          if (rate >= consts.STD_RATE) {
            return {
              top: consts.ZERO,
              right: consts.ZERO,
              bottom: consts.ZERO,
              left: consts.ZERO,
            };
          } else {
            return {
              top: consts.ZERO,
              right: consts.IPHONE_X_TOP,
              bottom: consts.ZERO,
              left: consts.IPHONE_X_BOTTOM,
            };
          }
          break;

        case 90:
          if (rate >= consts.STD_RATE) {
            return {
              top: consts.ZERO,
              right: consts.ZERO,
              bottom: consts.ZERO,
              left: consts.ZERO,
            };
          } else {
            return {
              top: consts.ZERO,
              right: consts.IPHONE_X_BOTTOM,
              bottom: consts.ZERO,
              left: consts.IPHONE_X_TOP,
            };
          }
          break;

        case 0:
        default:
          rate = size.width / size.height;
          if (rate >= consts.STD_RATE) {
            return {
              top: consts.STD_IPHONE_TOP,
              right: consts.ZERO,
              bottom: consts.ZERO,
              left: consts.ZERO,
            };
          } else {
            return {
              top: consts.IPHONE_X_TOP,
              right: consts.ZERO,
              bottom: consts.IPHONE_X_BOTTOM,
              left: consts.ZERO,
            };
          }
          break;
      }
    } else {
      return {
        top: consts.IPHONE_X_TOP,
        right: consts.ZERO,
        bottom: consts.ZERO,
        left: consts.ZERO,
      };
    }
  } else {
    orientationCode = 0;
    orientationAngle = 0;
    return {
      top: consts.ZERO,
      right: consts.ZERO,
      bottom: consts.ZERO,
      left: consts.ZERO,
    };
  }
}
