# AIOK 网站

这是一个网站项目。

## 项目介绍

精选小游戏门户（参考 4399 的核心能力，做精简版）。

## 技术栈

前端：纯静态 HTML/CSS/JS
后端：Node.js + Express
数据库：MySQL

## 如何运行

1. 后端 API
   - 复制 `.env.example` 为 `.env` 并填写数据库信息
   - 安装依赖并启动：
     ```bash
     cd backend
     npm install
     npm start
     ```
   - 健康检查：`http://localhost:3001/api/health`

2. 前端（静态文件）
   - 使用 VS Code Live Server 或任意静态服务器打开 `frontend/index.html`
   - 页面将从 `http://localhost:3001/api` 拉取数据

3. 数据库迁移
   - 执行 `database/migrations/001_init.sql`
   - 或使用 MCP-MySQL 在对话中执行相同 SQL

## 目录结构

```
backend/          # 后端API
frontend/         # 前端静态站点
database/         # 数据库迁移与种子
docs/             # 需求文档
```

