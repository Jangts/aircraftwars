# Aircraft Wars

本目录是独立仓库，前后端使用根 npm workspaces 与唯一 package-lock.json。原始工程只读保留，不能清理。构建与测试使用 Node.js 24+。

应用登录使用普通 JWT，API 通过 Authorization: Bearer；禁止 URL 登录 JWT 与 Cookie 登录。OAuth 端点以 Jangts 官网正式合同为准，不能借用 owner/MCP 权限。

SQLite 账号以官网稳定 sub 映射，所有扣款、奖励和升级使用事务，不能信任客户端 uid、余额或领奖结果。保留已有玩法及素材。未经用户选择不更换引擎；未经发布指令不部署。
