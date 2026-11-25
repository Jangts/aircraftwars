# 飞机大战系统设计

## 所有者和调用方向

客户端负责画面、输入、碰撞、关卡与单机战斗状态。服务端负责官网身份映射、游戏账号、余额、签到、升级、存档与结算事务；客户端 uid 不能选择操作目标。`apps/server/src/app.ts` 中的声明式路由清单连接传输层和 `GameStore`。

客户端资源通过 Cocos 的 UUID 和原生序列化图引用，Node 的尺寸和透明度分别由 UITransform、UIOpacity 管理。碰撞组由 `runtime/collision-groups.ts` 定义，`runtime/collisions.ts` 消费该清单装配物理矩阵与接触事件。UI 渲染图层与战斗碰撞组独立。

## 账号授权

官网拥有登录和明确同意页面。游戏以授权码和 S256 PKCE 申请 `profile`，同时校验一次性 state 与回调 iss。`token` 交换使用标准表单且不发送 client_secret。官网返回的稳定 sub 与可信 issuer 一起构成账号键；昵称和头像只更新展示信息，不作为身份依据。

游戏服务端只在 SQLite 中加密保存官网 OAuth access token，并签发独立的 HS256 JWT，固定游戏 issuer、audience 和有效期。浏览器在当前标签页的 sessionStorage 保存游戏 JWT，以 `Authorization: Bearer` 调用 API，fetch 不携带 Cookie。官网 JWT、游戏 JWT 和 OAuth access token 不互换。

每个受保护请求先验证游戏 JWT 和本地会话，再在线请求官网 userinfo，验证期限及撤销状态。因此官网登出、改密、会话失效和撤权后，游戏请求也会拒绝；官网临时不可用时返回服务不可用，不把网络故障当成身份失效。调用游戏退出接口时立即删除本地会话并尝试撤销官网授权。没有刷新令牌，到期后重新授权。

官网端点为 `/api/oauth/authorize`、`/api/oauth/token`、`/api/oauth/userinfo`、`/api/oauth/revoke`。对应 issuer 为官网来源加 `/api/oauth`。游戏侧请求与响应见[接口与数据](api.md)，登记及运行见[配置与运行](operations.md)。官网授权服务合同由官网项目维护，游戏不借用 MCP 维护授权。

## SQLite 与事务

`GameStore` 拥有唯一连接。打开时启用 WAL、外键和 5 秒 busy timeout，使用参数化 SQL。签到由账号和上海时区日期共同唯一约束；补领分享奖励只能执行一次。升级的余额扣减、等级更新和流水在同一事务内执行，余额不足时不留下部分更新。存档与保存费用也在同一事务内执行。

一次战斗由服务端分配 runId 并绑定账号。结算以 runId 和 checkpoint 幂等去重；验证单调分数、奖励边界和游戏时间边界后，在事务中追加余额与流水，不接受客户端账号余额覆盖。退出上报分数后关闭该战斗。客户端仍计算单机战斗结果，这些边界检查不是竞技级防作弊，也没有宣称服务器重放全部战斗。

旧玩家数据接入必须先明确其与官网稳定身份的映射，不能通过昵称推断或将外部平台 uid 当作官网 UUID。表结构与事务合同见[接口与数据](api.md)。

## 服务边界

服务端同时提供 Web Mobile 构建文件和 `/auth/callback`，回调返回同一游戏入口，由客户端消费授权码并清理 URL。数据库、密钥和原始资料均不在静态服务目录内。

游戏没有充值和好友排行接口或客户端模式。`POST /api/rank` 只接收空对象，返回全站最高分排行与当前玩家名次；分类筛选字段会被拒绝，避免把其他排行范围静默解释为全站排行。
