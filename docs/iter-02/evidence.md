# 迭代 2 · 证据

### 本轮接缝

- **验收接缝**：`createApp()` 返回的 Fastify 实例，全部通过 `app.inject()` 走真实 HTTP 路由；抓注册、认证、预约创建/读取与越权拒绝的端到端行为，不直接调用实体管理器造终态。
- **单元接缝**：`src/domain/pricing.ts` 导出的项目报价纯函数；抓体重档边界（5.0 kg 属小型）与项目/附加题价合计，不测数据库。
- **时间接缝**：`createApp(':memory:', { now: () => Date })` 只注入系统当前时间，用于可重放的提前量与待确认判断；不把业务日期写死成今天。
- **不测试**：TypeORM 内部生成 SQL、Fastify 内部对象、密码哈希具体算法；测试只观察 HTTP 结果、读回的业务字段和越权不改变数据。

> 以下红、绿、变异输出按实际命令原样追加，不改写。

### AC-1.1 新手机号注册并取得会员 ID · 红

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ❯ tests/acceptance/ac-1.1.test.ts (1 test | 1 failed) 2081ms
   ❯ AC-1.1 新手机号自助注册并发放会员 ID (1)
     × 新手机号注册得到主人身份，重新认证读取同一会员 ID @ac AC-1.1 2079ms

 Test Files  1 failed (1)
      Tests  1 failed (1)
   Start at  13:41:31
   Duration  9.00s (import 74%, tests 24%, transform 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/acceptance/ac-1.1.test.ts > AC-1.1 新手机号自助注册并发放会员 ID > 新手机号注册得到主人身份，重新认证读取同一会员 ID @ac AC-1.1
AssertionError: expected 404 to be 201 // Object.is equality

- Expected
+ Received

- 201
+ 404

 ❯ tests/acceptance/ac-1.1.test.ts:13:37
     11|         payload: { phone: '13800000001', password: 'secret123', role: …
     12|       });
     13|       expect(registered.statusCode).toBe(201);
       |                                     ^
     14|       const created = registered.json<{ memberId: string; role: string…
     15|       expect(created.role).toBe('owner');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-1.1 red 2026-12-31T13:41 -->

### AC-1.1 新手机号注册并取得会员 ID · 绿

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/acceptance/ac-1.1.test.ts (1 test) 144ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  13:42:19
   Duration  1.87s (import 88%, tests 8%, transform 3%)

test_exit=0
```
<!-- ev AC-1.1 green 2026-12-31T13:42 -->

### AC-1.2 同一手机号固定同一会员 ID · 红

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ❯ tests/acceptance/ac-1.2.test.ts (1 test | 1 failed) 156ms
   ❯ AC-1.2 同一手机号固定同一会员 ID (1)
     × 同一手机号再次注册被拒且不产生第二个 ID，原密码仍能读到原会员 @ac AC-1.2 155ms

 Test Files  1 failed (1)
      Tests  1 failed (1)
   Start at  13:42:46
   Duration  638ms (import 61%, tests 30%, transform 8%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/acceptance/ac-1.2.test.ts > AC-1.2 同一手机号固定同一会员 ID > 同一手机号再次注册被拒且不产生第二个 ID，原密码仍能读到原会员 @ac AC-1.2
AssertionError: expected 500 to be 409 // Object.is equality

- Expected
+ Received

- 409
+ 500

 ❯ tests/acceptance/ac-1.2.test.ts:21:36
     19|         payload: { phone: '13800000002', password: 'another-pass' },
     20|       });
     21|       expect(duplicate.statusCode).toBe(409);
       |                                    ^
     22|       expect(duplicate.json()).toEqual({ reason: 'phone_already_regist…
     23|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-1.2 red 2026-12-31T13:42 -->

### AC-1.2 同一手机号固定同一会员 ID · 绿

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/acceptance/ac-1.2.test.ts (1 test) 147ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  13:42:56
   Duration  577ms (import 63%, tests 32%, transform 4%, worker 1%)

test_exit=0
```
<!-- ev AC-1.2 green 2026-12-31T13:42 -->

### unit pricing.test.ts · 红

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ❯ tests/unit/pricing.test.ts (0 test)

 Test Files  1 failed (1)
      Tests  no tests
   Start at  13:43:14
   Duration  190ms (worker 97%, environment 3%)


⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/pricing.test.ts [ tests/unit/pricing.test.ts ]
Error: Cannot find module '../../src/domain/pricing' imported from D:/SD-Training-G25/tests/unit/pricing.test.ts
 ❯ tests/unit/pricing.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { calculateQuote } from '../../src/domain/pricing';
       | ^
      3|
      4| describe('洗护报价规则', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev unit pricing.test.ts red 2026-12-31T13:43 -->

### unit pricing.test.ts · 绿

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/unit/pricing.test.ts (2 tests) 3ms

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  13:43:34
   Duration  182ms (import 49%, transform 38%, worker 7%, tests 5%)

test_exit=0
```
<!-- ev unit pricing.test.ts green 2026-12-31T13:43 -->

### AC-1.3 合规预约计价、锁定并进入待确认 · 红

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ❯ tests/acceptance/ac-1.3.test.ts (1 test | 1 failed) 133ms
   ❯ AC-1.3 合规预约计价、锁定并进入待确认 (1)
     × 猫 5.0 kg 基础洗护加两个附加项锁价 100 元，成为待确认并剩 1 个名额 @ac AC-1.3 132ms

 Test Files  1 failed (1)
      Tests  1 failed (1)
   Start at  13:43:52
   Duration  598ms (import 64%, tests 28%, transform 7%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/acceptance/ac-1.3.test.ts > AC-1.3 合规预约计价、锁定并进入待确认 > 猫 5.0 kg 基础洗护加两个附加项锁价 100 元，成为待确认并剩 1 个名额 @ac AC-1.3
AssertionError: expected 404 to be 201 // Object.is equality

- Expected
+ Received

- 201
+ 404

 ❯ tests/acceptance/ac-1.3.test.ts:30:42
     28|         },
     29|       });
     30|       expect(createdResponse.statusCode).toBe(201);
       |                                          ^
     31|       const created = createdResponse.json();
     32|       expect(created).toMatchObject({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-1.3 red 2026-12-31T13:43 -->

### AC-1.3 合规预约计价、锁定并进入待确认 · 绿

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/acceptance/ac-1.3.test.ts (1 test) 171ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  13:44:27
   Duration  637ms (import 58%, tests 33%, transform 9%, worker 1%)

test_exit=0
```
<!-- ev AC-1.3 green 2026-12-31T13:44 -->

### AC-4.1 本人数据与角色越权被拒 · 红

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ❯ tests/acceptance/ac-4.1.test.ts (1 test | 1 failed) 223ms
   ❯ AC-4.1 本人数据与角色越权被拒 (1)
     × 主人不能读他人预约，店员不能代主人发起预约 @ac AC-4.1 222ms

 Test Files  1 failed (1)
      Tests  1 failed (1)
   Start at  13:44:47
   Duration  692ms (import 53%, tests 39%, transform 7%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/acceptance/ac-4.1.test.ts > AC-4.1 本人数据与角色越权被拒 > 主人不能读他人预约，店员不能代主人发起预约 @ac AC-4.1
AssertionError: expected 401 to be 403 // Object.is equality

- Expected
+ Received

- 403
+ 401

 ❯ tests/acceptance/ac-4.1.test.ts:68:38
     66|         },
     67|       });
     68|       expect(staffCreate.statusCode).toBe(403);
       |                                      ^
     69|       expect(staffCreate.json()).toEqual({ reason: 'forbidden' });
     70|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-4.1 red 2026-12-31T13:44 -->

### AC-4.1 本人数据与角色越权被拒 · 绿

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/acceptance/ac-4.1.test.ts (1 test) 236ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  13:45:18
   Duration  726ms (import 52%, tests 39%, transform 8%, worker 1%)

test_exit=0
```
<!-- ev AC-4.1 green 2026-12-31T13:45 -->

### 本轮全部测试 · 绿

```text
> sd-training-g25@0.1.0 test D:\SD-Training-G25
> vitest run

 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/unit/pricing.test.ts (2 tests) 5ms
 ✓ tests/acceptance/ac-1.1.test.ts (1 test) 175ms
 ✓ tests/acceptance/ac-1.2.test.ts (1 test) 173ms
 ✓ tests/acceptance/ac-1.3.test.ts (1 test) 201ms
 ✓ tests/acceptance/ac-4.1.test.ts (1 test) 266ms

 Test Files  5 passed (5)
      Tests  6 passed (6)
   Start at  13:45:19
   Duration  810ms (import 61%, tests 34%, transform 3%, worker 1%)

tests_exit=0
```
<!-- ev all green 2026-12-31T13:45 -->

### AC-1.3 · 变异

把 `src/domain/pricing.ts` 的 `weightKg <= 5` 故意改为 `weightKg < 5`，运行 `pnpm test`，预期 AC-1.3 与报价单元测试变红。

```text
> sd-training-g25@0.1.0 test D:\SD-Training-G25
> vitest run


 RUN  v5.1.2 D:/SD-Training-G25

 ❯ tests/unit/pricing.test.ts (2 tests | 1 failed) 10ms
   ❯ 洗护报价规则 (2)
     × 猫 5.0 kg 属小型，基础洗护 60 元加两个附加项共 100 元 8ms
     ✓ 猫 5.1 kg 进入中型档，基础洗护为 80 元 0ms
 ❯ tests/acceptance/ac-1.3.test.ts (1 test | 1 failed) 179ms
   ❯ AC-1.3 合规预约计价、锁定并进入待确认 (1)
     × 猫 5.0 kg 基础洗护加两个附加项锁价 100 元，成为待确认并剩 1 个名额 @ac AC-1.3 178ms
 ✓ tests/acceptance/ac-1.2.test.ts (1 test) 182ms
 ✓ tests/acceptance/ac-1.1.test.ts (1 test) 185ms
 ✓ tests/acceptance/ac-4.1.test.ts (1 test) 263ms

 Test Files  2 failed | 3 passed (5)
      Tests  2 failed | 4 passed (6)
   Start at  13:46:10
   Duration  808ms (import 61%, tests 34%, transform 5%, worker 1%)

 ELIFECYCLE  Test failed. See above for more details.
mutation_tests_exit=1

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/pricing.test.ts > 洗护报价规则 > 猫 5.0 kg 属小型，基础洗护 60 元加两个附加项共 100 元
AssertionError: expected { basePriceCents: 8000, …(2) } to deeply equal { basePriceCents: 6000, …(2) }

- Expected
+ Received

  {
    "addonsPriceCents": 4000,
-   "basePriceCents": 6000,
-   "totalCents": 10000,
+   "basePriceCents": 8000,
+   "totalCents": 12000,
  }

 ❯ tests/unit/pricing.test.ts:13:7
     11|         addonCodes: ['nail', 'paw'],
     12|       }),
     13|     ).toEqual({ basePriceCents: 6000, addonsPriceCents: 4000, totalCen…
       |       ^
     14|   });
     15|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/acceptance/ac-1.3.test.ts > AC-1.3 合规预约计价、锁定并进入待确认 > 猫 5.0 kg 基础洗护加两个附加项锁价 100 元，成为待确认并剩 1 个名额 @ac AC-1.3
AssertionError: expected { …(4) } to match object { status: 'pending', …(2) }
(1 matching property omitted from actual)

- Expected
+ Received

  {
    "quote": {
      "addonsPriceCents": 4000,
-     "basePriceCents": 6000,
+     "basePriceCents": 8000,
      "discountApplied": false,
-     "totalCents": 10000,
+     "totalCents": 12000,
    },
    "slotRemaining": 1,
    "status": "pending",
  }

 ❯ tests/acceptance/ac-1.3.test.ts:32:23
     30|       expect(createdResponse.statusCode).toBe(201);
     31|       const created = createdResponse.json();
     32|       expect(created).toMatchObject({
       |                       ^
     33|         status: 'pending',
     34|         slotRemaining: 1,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
```
<!-- ev AC-1.3 mutation 2026-12-31T13:46 -->

### 变异还原后 · 完整门禁绿

```text
> sd-training-g25@0.1.0 verify D:\SD-Training-G25
> pnpm check && pnpm lint && pnpm test


> sd-training-g25@0.1.0 check D:\SD-Training-G25
> tsc --noEmit


> sd-training-g25@0.1.0 lint D:\SD-Training-G25
> tsc --noEmit --noUnusedLocals --noUnusedParameters


> sd-training-g25@0.1.0 test D:\SD-Training-G25
> vitest run


 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/unit/pricing.test.ts (2 tests) 4ms
 ✓ tests/acceptance/ac-1.2.test.ts (1 test) 178ms
 ✓ tests/acceptance/ac-1.1.test.ts (1 test) 178ms
 ✓ tests/acceptance/ac-1.3.test.ts (1 test) 209ms
 ✓ tests/acceptance/ac-4.1.test.ts (1 test) 271ms

 Test Files  5 passed (5)
      Tests  6 passed (6)
   Start at  13:46:19
   Duration  820ms (import 61%, tests 35%, transform 3%, worker 1%)

verify_exit=0
```
<!-- ev AC-1.1 green 2026-12-31T13:46 -->
<!-- ev AC-1.2 green 2026-12-31T13:46 -->
<!-- ev AC-1.3 green 2026-12-31T13:46 -->
<!-- ev AC-4.1 green 2026-12-31T13:46 -->
<!-- ev unit pricing.test.ts green 2026-12-31T13:46 -->
