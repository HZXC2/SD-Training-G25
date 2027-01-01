# 迭代 3 · 证据

### 本轮接缝

- **验收接缝**：`createApp()` 返回的 Fastify 实例，店员通过 `POST /api/staff/appointments/:id/confirm` 与 `/reject` 操作；用 `app.inject()` 走真实 HTTP，不直接改数据库终态。
- **单元接缝**：`src/domain/queue.ts` 的 `earliestPendingForSlot()` 纯函数。抓同 `appointmentAt` 的 pending 申请按 `submissionOrder` 取最早、忽略非 pending 与其他时段；不测 SQL。
- **时间/账号夹具**：`createApp(':memory:', { now, staffAccounts })` 注入可重放的时钟与预置店员账号；不写死真实今天、不新增用户表。
- **不测试**：TypeORM 内部排序 SQL、UUID 字典序、HTTP 框架内部；顺序以持久化整数 `submissionOrder` 为准。

> 以下红、绿、变异输出按实际命令原样追加，不改写。

### AC-2.1 从最早申请处理，不得跳过 · 红

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ❯ tests/acceptance/ac-2.1.test.ts (1 test | 1 failed) 208ms
   ❯ AC-2.1 从最早申请处理，不得跳过 (1)
     × 店员先确认更晚的申请被拒，随后才能确认最早的申请 @ac AC-2.1 207ms

 Test Files  1 failed (1)
      Tests  1 failed (1)
   Start at  16:48:58
   Duration  705ms (import 56%, tests 36%, transform 8%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/acceptance/ac-2.1.test.ts > AC-2.1 从最早申请处理，不得跳过 > 店员先确认更晚的申请被拒，随后才能确认最早的申请 @ac AC-2.1
AssertionError: expected 404 to be 409 // Object.is equality

- Expected
+ Received

- 409
+ 404

 ❯ tests/acceptance/ac-2.1.test.ts:52:35
     50|         headers: { authorization: staffAuth },
     51|       });
     52|       expect(confirmB.statusCode).toBe(409);
       |                                   ^
     53|       expect(confirmB.json()).toEqual({ reason: 'earlier_pending_appli…
     54|       const bStillPending = await app.inject({
     55|         method: 'GET',
     56|         url: `/api/appointments/${bId}`,
     57|         headers: { authorization: ownerB.authorization },

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-2.1 red 2027-01-01T16:48 -->

### unit queue.test.ts · 红

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ❯ tests/unit/queue.test.ts (0 test)

 Test Files  1 failed (1)
      Tests  no tests
   Start at  16:49:28
   Duration  179ms (worker 96%, environment 4%)


⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/queue.test.ts [ tests/unit/queue.test.ts ]
Error: Cannot find module '../../src/domain/queue' imported from D:/SD-Training-G25/tests/unit/queue.test.ts
 ❯ tests/unit/queue.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { earliestPendingForSlot } from '../../src/domain/queue';
       | ^
      3|
      4| describe('待确认队列排序', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev unit queue.test.ts red 2027-01-01T16:49 -->

### unit queue.test.ts · 绿

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/unit/queue.test.ts (2 tests) 3ms

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  16:49:51
   Duration  169ms (import 44%, transform 43%, worker 7%, tests 6%)

test_exit=0
```
<!-- ev unit queue.test.ts green 2027-01-01T16:49 -->

### AC-2.1 从最早申请处理，不得跳过 · 绿

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/acceptance/ac-2.1.test.ts (1 test) 236ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  16:55:45
   Duration  717ms (import 52%, tests 39%, transform 8%, worker 1%)

test_exit=0
```
<!-- ev AC-2.1 green 2027-01-01T16:55 -->

### AC-2.2 拒绝最早待确认申请 · 红

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ❯ tests/acceptance/ac-2.2.test.ts (1 test | 1 failed) 199ms
   ❯ AC-2.2 拒绝最早待确认申请 (1)
     × 拒绝最早 A 后 A 已拒绝并释放一个名额，B 仍待确认且不自动确认 @ac AC-2.2 197ms

 Test Files  1 failed (1)
      Tests  1 failed (1)
   Start at  16:56:24
   Duration  735ms (import 59%, tests 32%, transform 8%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/acceptance/ac-2.2.test.ts > AC-2.2 拒绝最早待确认申请 > 拒绝最早 A 后 A 已拒绝并释放一个名额，B 仍待确认且不自动确认 @ac AC-2.2
AssertionError: expected 404 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 404

 ❯ tests/acceptance/ac-2.2.test.ts:53:35
     51|         headers: { authorization: staffAuth },
     52|       });
     53|       expect(rejected.statusCode).toBe(200);
       |                                   ^
     54|       expect(rejected.json()).toMatchObject({
     55|         id: aId,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-2.2 red 2027-01-01T16:56 -->

### AC-2.2 拒绝最早待确认申请 · 绿

```text
 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/acceptance/ac-2.2.test.ts (1 test) 239ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  16:56:58
   Duration  688ms (import 53%, tests 42%, transform 4%, worker 1%)

test_exit=0
```
<!-- ev AC-2.2 green 2027-01-01T16:56 -->

### 本轮全部测试 · 绿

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

 ✓ tests/unit/queue.test.ts (2 tests) 7ms
 ✓ tests/unit/pricing.test.ts (2 tests) 5ms
 ✓ tests/acceptance/ac-1.1.test.ts (1 test) 200ms
 ✓ tests/acceptance/ac-1.2.test.ts (1 test) 203ms
 ✓ tests/acceptance/ac-1.3.test.ts (1 test) 238ms
 ✓ tests/acceptance/ac-4.1.test.ts (1 test) 304ms
   ✓ AC-4.1 本人数据与角色越权被拒 (1)
     ✓ 主人不能读他人预约，店员不能代主人发起预约 @ac AC-4.1 302ms
 ✓ tests/acceptance/ac-2.2.test.ts (1 test) 317ms
   ✓ AC-2.2 拒绝最早待确认申请 (1)
     ✓ 拒绝最早 A 后 A 已拒绝并释放一个名额，B 仍待确认且不自动确认 @ac AC-2.2 316ms
 ✓ tests/acceptance/ac-2.1.test.ts (1 test) 317ms
   ✓ AC-2.1 从最早申请处理，不得跳过 (1)
     ✓ 店员先确认更晚的申请被拒，随后才能确认最早的申请 @ac AC-2.1 315ms

 Test Files  8 passed (8)
      Tests  10 passed (10)
   Start at  16:57:02
   Duration  1.02s (import 60%, tests 34%, transform 4%, worker 1%)

verify_exit=0
```
<!-- ev AC-2.1 green 2027-01-01T16:57 -->
<!-- ev AC-2.2 green 2027-01-01T16:57 -->
<!-- ev unit queue.test.ts green 2027-01-01T16:57 -->

### AC-2.1 · 变异

把 `src/domain/queue.ts` 的最早比较 `candidate.submissionOrder < earliest.submissionOrder` 故意反转成 `>`，运行 `pnpm test`，预期 AC-2.1、AC-2.2 与队列单元测试变红。

```text
> sd-training-g25@0.1.0 test D:\SD-Training-G25
> vitest run


 RUN  v5.1.2 D:/SD-Training-G25

 ✓ tests/unit/pricing.test.ts (2 tests) 6ms
 ❯ tests/unit/queue.test.ts (2 tests | 1 failed) 12ms
   ❯ 待确认队列排序 (2)
     × 同一时段只选待确认中提交顺序最小的申请 9ms
     ✓ 没有同一时段待确认申请时返回 null 1ms
 ✓ tests/acceptance/ac-1.1.test.ts (1 test) 199ms
 ✓ tests/acceptance/ac-1.2.test.ts (1 test) 220ms
 ✓ tests/acceptance/ac-1.3.test.ts (1 test) 236ms
 ❯ tests/acceptance/ac-2.2.test.ts (1 test | 1 failed) 269ms
   ❯ AC-2.2 拒绝最早待确认申请 (1)
     × 拒绝最早 A 后 A 已拒绝并释放一个名额，B 仍待确认且不自动确认 @ac AC-2.2 267ms
 ❯ tests/acceptance/ac-2.1.test.ts (1 test | 1 failed) 276ms
   ❯ AC-2.1 从最早申请处理，不得跳过 (1)
     × 店员先确认更晚的申请被拒，随后才能确认最早的申请 @ac AC-2.1 275ms
 ✓ tests/acceptance/ac-4.1.test.ts (1 test) 313ms
   ✓ AC-4.1 本人数据与角色越权被拒 (1)
     ✓ 主人不能读他人预约，店员不能代主人发起预约 @ac AC-4.1 312ms

 Test Files  3 failed | 5 passed (8)
      Tests  3 failed | 7 passed (10)
   Start at  16:57:33
   Duration  1.05s (import 64%, tests 32%, transform 3%, worker 1%)

 ELIFECYCLE  Test failed. See above for more details.
mutation_tests_exit=1

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/acceptance/ac-2.1.test.ts > AC-2.1 从最早申请处理，不得跳过 > 店员先确认更晚的申请被拒，随后才能确认最早的申请 @ac AC-2.1
AssertionError: expected 200 to be 409 // Object.is equality

- Expected
+ Received

- 409
+ 200

 ❯ tests/acceptance/ac-2.1.test.ts:52:35
     50|         headers: { authorization: staffAuth },
     51|       });
     52|       expect(confirmB.statusCode).toBe(409);
       |                                   ^
     53|       expect(confirmB.json()).toEqual({ reason: 'earlier_pending_appli…
     54|       const bStillPending = await app.inject({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/acceptance/ac-2.2.test.ts > AC-2.2 拒绝最早待确认申请 > 拒绝最早 A 后 A 已拒绝并释放一个名额，B 仍待确认且不自动确认 @ac AC-2.2
AssertionError: expected 409 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 409

 ❯ tests/acceptance/ac-2.2.test.ts:53:35
     51|         headers: { authorization: staffAuth },
     52|       });
     53|       expect(rejected.statusCode).toBe(200);
       |                                   ^
     54|       expect(rejected.json()).toMatchObject({
     55|         id: aId,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/unit/queue.test.ts > 待确认队列排序 > 同一时段只选待确认中提交顺序最小的申请
AssertionError: expected 'B' to be 'A' // Object.is equality

Expected: "A"
Received: "B"

 ❯ tests/unit/queue.test.ts:18:7
     16|         slot,
     17|       ),
     18|     ).toBe('A');
       |       ^
     19|   });
     20|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯
```
<!-- ev AC-2.1 mutation 2027-01-01T16:57 -->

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

 ✓ tests/unit/queue.test.ts (2 tests) 4ms
 ✓ tests/unit/pricing.test.ts (2 tests) 5ms
 ✓ tests/acceptance/ac-1.2.test.ts (1 test) 194ms
 ✓ tests/acceptance/ac-1.1.test.ts (1 test) 198ms
 ✓ tests/acceptance/ac-1.3.test.ts (1 test) 244ms
 ✓ tests/acceptance/ac-4.1.test.ts (1 test) 305ms
   ✓ AC-4.1 本人数据与角色越权被拒 (1)
     ✓ 主人不能读他人预约，店员不能代主人发起预约 @ac AC-4.1 303ms
 ✓ tests/acceptance/ac-2.1.test.ts (1 test) 322ms
   ✓ AC-2.1 从最早申请处理，不得跳过 (1)
     ✓ 店员先确认更晚的申请被拒，随后才能确认最早的申请 @ac AC-2.1 321ms
 ✓ tests/acceptance/ac-2.2.test.ts (1 test) 307ms
   ✓ AC-2.2 拒绝最早待确认申请 (1)
     ✓ 拒绝最早 A 后 A 已拒绝并释放一个名额，B 仍待确认且不自动确认 @ac AC-2.2 305ms

 Test Files  8 passed (8)
      Tests  10 passed (10)
   Start at  16:57:55
   Duration  996ms (import 62%, tests 35%, transform 2%, worker 1%)

verify_exit=0
```
<!-- ev AC-2.1 green 2027-01-01T16:57 -->
<!-- ev AC-2.2 green 2027-01-01T16:57 -->
<!-- ev unit queue.test.ts green 2027-01-01T16:57 -->
