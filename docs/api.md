# 接口与数据

游戏对外入口与浏览器 Web Mobile 文件使用同一来源。除官网授权服务外，客户端不向站外发送游戏凭据。所有下列 POST 请求使用 JSON；这与游戏服务端向官网发送的 OAuth 标准表单是两个不同边界。

## 身份与响应

`/api/*` 使用 `Authorization: Bearer <游戏 JWT>`。服务端从验证后的会话确定本地 uid，请求体 uid 不决定操作账号。官网登录 JWT 和官网 OAuth access token 不能直接用于游戏 API。

业务成功响应为 `{"code":200,"data":...}`。`POST /api/logout` 返回 `{"code":200}`。异常响应使用 HTTP 状态和 `{"code":状态码,"message":"玩家提示"}`，不返回技术堆栈。

| 状态 | 含义                                                                     |
| ---- | ------------------------------------------------------------------------ |
| 400  | 参数、授权交换、战斗或其他业务校验未通过                                 |
| 401  | 游戏会话或官网授权无效，需要重新登录                                     |
| 403  | 写请求的 Origin 与配置的游戏回调来源不一致                               |
| 404  | 路由或静态资源不存在                                                     |
| 405  | 方法不允许，由路由中间件处理                                             |
| 409  | 余额不足，事务不提交                                                     |
| 429  | 同一来源 IP 一分钟内超过 300 次请求                                      |
| 503  | 官网资料服务不可用；回调缺少客户端构建文件时也返回 503，但此时是文本响应 |

JSON 请求体上限 32 KB。路由中间件、解析器和静态文件的缺省响应不全部采用业务 envelope，调用方应先检查 HTTP 状态及响应类型。

## 授权入口

| 方法与路径            | 输入                  | 返回                                               |
| --------------------- | --------------------- | -------------------------------------------------- |
| `GET /health`         | 无                    | `{"ok":true}`                                      |
| `POST /auth/start`    | `{}`                  | `{url,state,issuer}`；生成五分钟有效的登录事务     |
| `POST /auth/exchange` | `{code,state,issuer}` | `{accessToken,expiresIn}`，字段不使用业务 envelope |
| `GET /auth/callback`  | 官网回调查询参数      | 返回游戏 Web 入口，由浏览器校验并消费回调          |
| `POST /api/logout`    | `{}`                  | 删除当前游戏会话，并尝试撤销对应官网授权           |

浏览器保存一次性 state 和可信 issuer，回调的 `iss` 必须与之相同；向游戏交换入口发送的字段名为 `issuer`。游戏只允许 `profile`，向官网 `/api/oauth/token` 发送表单 `grant_type=authorization_code`、`client_id`、精确 `redirect_uri`、`code`、`code_verifier`，不发送 client secret。

官网 issuer 为配置来源加 `/api/oauth`，基础资料来自 `/api/oauth/userinfo` 的 `{sub,name,picture}`。`picture` 是头像标识或资源引用，不保证是图片 URL。授权有效期来自官网，游戏 JWT 不超过该次授权期限且最多一小时；没有 refresh token。客户端登记和官网授权页面由官网维护，游戏不提供账号密码登录表单。

## 游戏接口

以下成功结果均指业务 envelope 中的 `data`。

| 方法与路径                   | 请求                                                   | 成功结果及行为                                                                                                          |
| ---------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `POST /api/login`            | `{}`                                                   | 当前玩家 uid、nickname、avatar、coinAmount、userSingedState、userAircraftLevel、actions；恢复已授权玩家资料，不交换密码 |
| `POST /api/balance`          | `{}`                                                   | `{coinAmount:{gold,token}}`                                                                                             |
| `POST /api/getaccountinfo`   | `{}`                                                   | `{gold,token,score}`                                                                                                    |
| `GET /api/sign`              | 无                                                     | `{userSingedState}`，包含 continuous、signed、today、last_date、sharedState 等签到状态                                  |
| `POST /api/sign`             | `{type}`                                               | 签到状态及奖励；客户端使用 `SignOnly`、`SignWithShare` 或 `ShareOnly`                                                   |
| `POST /api/aircraft_info`    | `{}`                                                   | 单项飞机信息数组                                                                                                        |
| `POST /api/upgrade_aircraft` | `{attribute_type:"attack"或"blood",aircraft_type:1}`   | 更新后的单项飞机信息对象；`aircraft_type` 是客户端发送的字段，服务端实际维护当前账号的一条飞机升级记录                  |
| `POST /api/run/start`        | `{}`                                                   | `{runId}`；关闭该账号原有活动战斗并建立新战斗                                                                           |
| `POST /api/setaccountinfo`   | `{runId,checkpoint,score,gold,token}`                  | `{coinAmount,award:{gold,token}}`，执行本次战斗奖励结算                                                                 |
| `GET /api/score`             | 无                                                     | 当前账号最高分数值                                                                                                      |
| `POST /api/score`            | `{runId,score}`                                        | `{}`；更新最高分并关闭该战斗                                                                                            |
| `POST /api/rank`             | 严格为空对象 `{}`                                      | `{tops,user}`；全站排行和当前玩家名次                                                                                   |
| `POST /api/store`            | `{data:{hp,aircraftCode,score,bombCount,shieldCount}}` | `{coinAmount}`；扣除 5 gold 后写存档                                                                                    |
| `POST /api/restore`          | `{}`                                                   | 存档的 JSON 字符串；调用方解析后得到保存的数据                                                                          |
| `POST /api/continue`         | `{}`                                                   | `{coinAmount}`；扣除 10 token，重复请求会分别扣费，不提供幂等键                                                         |

`gold` 为游戏金币，`token` 为游戏代币，不是认证令牌。飞机信息包括 aircraft_type、aircraft_level、attack_level、attack、upgrade_attack_coin、blood_level、blood、upgrade_blood_coin。登录返回的动作配置保留字段 `actions.actions.stroe_game_state` 的现有拼写，调用方不得自行纠正为另一字段。

全站排行只包含最高分大于零的玩家，按 score 降序、uid 升序稳定排序，返回最多 100 项。`tops` 项为 `{uid,nickname,avatar,score}`；`user` 为 `{uid,score,posi}` 或 `null`，其中 posi 是名次字符串。客户端显示前 10 项和当前玩家名次。请求中包含任何分类或筛选字段都会被拒绝。

签到以 Asia/Shanghai 日期去重。七日奖励序列为 10000、20000、30000、40000、60000、100000、200000 gold；分享加领奖励受同日状态限制。分享状态是单机应用提交的业务动作，不是第三方分享平台提供的证明。

## 结算与存档边界

runId 必须属于当前账号且仍处于活动状态。checkpoint 为 1—10000 的整数；同一 runId/checkpoint 返回已保存的结果，不再次追加奖励。第一次结算要求 score、gold、token 为非负安全整数，score 相对于已结算分数严格增加，且满足服务端时间和金额边界。这些校验不构成完整战斗重放或竞技防作弊。

存档字段均为非负安全整数：hp 最大 100000、aircraftCode 最大 5、score 最大 1000000000、bombCount 与 shieldCount 最大 100；hp 与 aircraftCode 还必须大于零。写存档与扣费在同一事务内执行，账号只有一个存档槽。界面是否提供读写存档入口应单独验证，不能从 API 存在推断。

## SQLite 数据

| 表            | 内容与约束                                                                |
| ------------- | ------------------------------------------------------------------------- |
| `users`       | 本地 uid、唯一 subject、展示名和头像；subject 编码 `(issuer,sub)`         |
| `accounts`    | 每账号唯一的 gold、token、最高分、攻击和血量等级；余额和分数非负          |
| `attendance`  | 账号/日期联合唯一，保存连续签到与分享领奖状态                             |
| `ledger`      | 游戏币增减、原因和时间；与对应业务状态同事务写入                          |
| `saves`       | 每账号唯一的序列化存档                                                    |
| `runs`        | 战斗 ID、所属账号、开始时间、已结算分数和关闭状态；每账号最多一个活动战斗 |
| `settlements` | runId/checkpoint 联合唯一，保存结算响应供幂等返回                         |
| `sessions`    | 游戏会话、账号、加密的官网 access token 和有效期                          |

游戏库独立于官网库；不持有官网密码。`GameStore` 建立表及索引并启用 WAL、外键和 busy timeout。结构变更需要单独设计升级路径，现有建表入口不是通用数据库迁移器。
