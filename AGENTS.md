# AGENTS.md — SD-Training-G25

> Pi 在该项目下自动加载，无需 trust。只写 Pi 自己读文档查不到的约定。

## 项目一句话

（待定，选题由 /topic 收敛后填写：做什么、给谁用）

## 命令

- 安装依赖：`pnpm install`
- 运行测试：`pnpm test`
- 类型检查：`pnpm check`
- 代码检查 / 构建 / 启动：（待骨架阶段补齐）

## 约定

- 包管理器：只允许使用 pnpm
- 测试框架：Vitest，新测试放在 `tests/`（验收测试）与 `tests/unit/`（单元测试）
- 技术栈：TypeScript + TypeORM（Code First）+ better-sqlite3 + Zod
- 分支与提交：禁止直接 push `main`，改动走分支并开 PR；提交信息用 conventional commits
- 禁止事项：不要提交 `.env`、`*.key`；不要把密钥写进代码文件；不要修改已签字判据

## 文档位置

- 选题 / 需求 / 决策记录：`docs/`
- 轮次判据与证据：`docs/iter-NN/`
- 盘问记录：`docs/grill/`

## 环境

- Node 版本：>= 22.19
- 需要的环境变量（只写名字，不写值）：`API_KEY`、`API_BASE_URL`
