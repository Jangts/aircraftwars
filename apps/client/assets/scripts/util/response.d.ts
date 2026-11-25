type actions = {
  actions: { [action: string]: number };
};

type coinAmount = {
  token: number;
  gold: number;
};

type gameScore = {
  uid: number;
  score: number;
  resources: string;
};

type loginResp = {
  actions?: actions;
  coinAmount: coinAmount;
  logined: boolean;
  nickname: string;
  prices?: actions;
  priceconfigs?: actions;
  uid: number;
  userAircraftLevel: number;
  userSingedState: userSignedStatus;
};

type rankInfo = {
  tops?: rankInfoPosition[];
  user?: rankInfoPosition;
};

type rankInfoPosition = {
  uid?: number;
  nickname?: string;
  posi?: string;
  score: number;
};

type userSingedState = 0 | 1 | 2;

type userSignedStatus = {
  continuous: number;
  signed: boolean;
  last_date: string;
  today: string;
  sharedState: boolean;
  amount?: number;
};

interface IServerResponse {
  code: number;
  msg: string;
  data: any;
}

interface ILoginResponse extends IServerResponse {
  data: loginResp;
}
