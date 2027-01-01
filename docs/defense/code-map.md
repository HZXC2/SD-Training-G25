# 代码导览图

> 第 25 组｜2027-01-01｜覆盖已签字的第 2、3 轮（整体计划迭代 1、2／开发半天 2、3）

## 1 当前目录树

```text
SD-Training-G25/
├─ package.json                 # 四个课程脚本与依赖
├─ pnpm-lock.yaml
├─ tsconfig.json
├─ vitest.config.ts
├─ src/
│  ├─ entities/
│  │  ├─ Member.ts             # 会员：唯一手机号、密码盐与哈希
│  │  └─ Appointment.ts        # 预约与项目/报价快照
│  ├─ domain/
│  │  └─ pricing.ts            # 体重分档与项目/附加护理报价纯函数
│  │  └─ queue.ts              # 同时段 pending 按提交顺序取最早
│  ├─ use-cases/               # 本轮较小，用例逻辑经 app.ts 路由编排；后续可拆出
│  ├─ infra/
│  │  ├─ data-source.ts        # DataSource 组装
│  │  └─ auth.ts               # PBKDF2 密码与 Basic 凭据解析
│  └─ app.ts                   # Fastify 应用：注册、本人信息、预约提交与读取
├─ tests/
│  ├─ acceptance/
│  │  ├─ ac-1.1.test.ts
│  │  ├─ ac-1.2.test.ts
│  │  ├─ ac-1.3.test.ts
│  │  └─ ac-4.1.test.ts
│  │  ├─ ac-2.1.test.ts        # 先确认更晚申请被拒，按序确认
│  │  └─ ac-2.2.test.ts        # 拒绝最早申请释放名额
│  └─ unit/
│     ├─ pricing.test.ts
│     └─ queue.test.ts
├─ docs/
│  ├─ iter-02/                 # gate、evidence、本轮的验收/复盘/抽验
│  ├─ trace/iter-02.jsonl      # DSH 手工补记轨迹
│  ├─ defense/code-map.md      # 本文件
│  ├─ grill/
│  ├─ 需求文档.md              # v0.3
│  ├─ 整体迭代计划.md          # v0.3
│  └─ 选题说明.md
├─ tools/                      # 课程工具链
└─ templates/
```

## 2 工具链与脚本

| 项 | 当前配置 |
|---|---|
| 形态 | Fastify Web API；本轮验收全部通过 `app.inject()` 走真实路由，最小页面留待后续迭代 |
| 语言 / 运行时 | TypeScript / Node（本机 v24.24.0，满足课程 ≥22.19） |
| 脚本 | `check`、`lint`、`test`、`verify` |
| 测试 | Vitest；已有真实测试，已从配置中移除 `passWithNoTests` |
| 数据访问 | TypeORM + better-sqlite3，SQLite 文件或 `:memory:` |
| 输入校验 | Zod（登记和预约 HTTP 入参） |

## 3 DataSource 与实体

`src/infra/data-source.ts`：`better-sqlite3`、`database` 默认 `:memory:`、`entities: [Member, Appointment]`、`synchronize: true`、`dropSchema: false`。

| 实体 / 字段 | 被哪条已签字 AC 逼出来 | 唯一约束 / 权限 | 说明 |
|---|---|---|---|
| `Member.id`、`phone`、`passwordSalt`、`passwordHash` | AC-1.1 新手机号注册发会员 ID；AC-1.2 同号固定 ID | `phone` 唯一；会员只能读写自己的预约；密码不存明文 | 会员 ID 由应用生成 UUID |
| `Appointment.id`、`memberId`、`appointmentAt`、`status`、`submissionOrder` | AC-1.3 预约进入待确认；AC-2.1/2.2 同档按提交先后处理；AC-4.1 只能读本人预约 | 归属按 `memberId` 校验；越权 403；`submissionOrder` 唯一且单调递增，不靠 UUID 时间猜顺序 | `pending→confirmed/rejected`；占用只计 pending/confirmed；不预建后续超时/完成逻辑 |
| `serviceCode`、`species`、`weightKg`、`addonCodes`、`basePriceCents`、`addonsPriceCents`、`totalCents`、`discountApplied` | AC-1.3 按项目/种类/体重档/附加护理计算并锁价 | 单价与总额以整数分快照；后续改价不得改历史 | 本轮不写折扣逻辑，全新会员 `discountApplied=false` |
| `contraindications`、`declaration` | AC-1.3 保存病史与责任声明快照 | 仅本次预约保存 | 不提供医疗判断 |

未新增用户、角色、审计等第三核心实体；店员预置账号只在本轮 `createApp` 的内存测试配置中验证权限，后续迭代再按已签 AC 决定是否需要持久化配置。不预建后续轮次实体、不手写 DDL、不做 migration。

## 4 路由与代码入口

| 路由 | 行为 | 依据 |
|---|---|---|
| `POST /api/owners/register` | 新手机号注册为 `owner`，返回唯一 `memberId`；重复手机号 409 `phone_already_registered` | AC-1.1、AC-1.2 |
| `GET /api/me` | Basic 认证读取本人 `memberId/owner` 或预置店员的 `staffName/role=staff`；失败 401 | AC-1.1、AC-4.1 |
| `POST /api/appointments` | 仅主人可调用；校验项目、种类、体重、病史/声明；计算 100.00 元锁价，写 `pending`，返回 `slotRemaining` | AC-1.3、AC-4.1 |
| `GET /api/appointments/:id` | 仅所属会员可读，返回状态与报价快照；他人 403、本人缺失 404 | AC-4.1 |
| `POST /api/staff/appointments/:id/confirm` | 店员确认同档 pending 中最早一条；不是最早 409 `earlier_pending_application`，保留占用 | AC-2.1 |
| `POST /api/staff/appointments/:id/reject` | 店员拒绝同档 pending 中最早一条；变 rejected 并释放 1 个名额，后续不自动确认 | AC-2.2 |

密码哈希由 `src/infra/auth.ts` 用 WebCrypto PBKDF2-SHA256（10 万次、随机盐）生成；这是本机演示实现，不代表完整生产认证方案。`src/domain/pricing.ts` 提供 `classifyWeight()` 与 `calculateQuote()`，当前支持 PRD 暂定的 3 个项目/3 个附加及猫/犬三体重档；AC-1.3 只验收猫 5.0 kg 基础洗护＋两附加，边界另有单元测试。

## 5 后续增补规则

- 新实体/字段必须由下一轮已签 AC 逼出；不提前实现店员维护价目、折扣计次、排队审核或隐藏并发功能。
- 每个实体/字段变更后在此追加依据、唯一约束、权属和删除策略。
