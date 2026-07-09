# MyShop 商城系统

## 简介

MyShop 是一个前后端分离的商城管理系统，包含 Vue 商城前端与 Node.js + Express + MySQL 后端。前端提供商品、订单、用户、权限等后台管理功能，后端基于 Express 提供 RESTful API，数据存储使用 MySQL。

## 技术栈

- 前端：Vue2 + Vue Router + Element UI + Axios
- 后端：Node.js + Express + MySQL（基于 nodejs-orm2）

## 目录结构

```
MacroProject/
├── MyShop/
│   ├── myshop/          # 前端 v1（Vue2 商城后台）
│   └── myshop-2/        # 前端 v2（界面优化版本）
└── vue_api_server/      # 后端（Node.js + Express + MySQL）
    ├── config/          # 配置文件（含数据库、JWT 配置）
    ├── db/              # 数据库脚本（mydb.sql）
    ├── routes/          # 路由
    ├── services/        # 业务逻辑层
    ├── dao/             # 数据访问层
    ├── models/          # 数据模型
    ├── modules/         # 功能模块（登录鉴权、数据库加载等）
    └── app.js           # 入口文件
```

## 快速开始

### 1. 启动后端

```bash
cd vue_api_server
npm install
```

- 配置数据库：编辑 `config/default.json`，填写自己的 MySQL 连接信息（host、database、user、password）及 JWT 密钥。
- 导入数据库：在 MySQL 中创建数据库 `mydb`，并导入 `db/mydb.sql`。
- 启动服务：

```bash
npm start
```

后端默认运行在 `http://127.0.0.1:8888`。

### 2. 启动前端

```bash
cd MyShop/myshop      # 或 cd MyShop/myshop-2
npm install
npm run serve
```

前端默认运行在 `http://localhost:8080`，登录账号：`admin` / `123456`（数据库初始账号）。

## 注意事项

- 需要本地安装并启动 MySQL 数据库。
- 后端配置文件 `config/default.json` 中的数据库密码、JWT 密钥等敏感信息请务必填写自己的信息，**切勿提交真实凭据**。
- `db/mydb.sql` 包含商城演示数据（商品、分类、测试账号等），导入后即可体验完整功能。

## License

MIT
