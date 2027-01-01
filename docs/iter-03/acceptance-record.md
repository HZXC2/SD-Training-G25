# 验收记录 · 迭代 3

> 日期：2027-01-01｜开发自测证据已齐，**尚未经另一组验收员互验签字**；本表是自动化自测事实记录，不是正式互验结论。

| 验收标准 | 判定条件（闸门 A1 摘要） | 负责人 | 证据 | 开发自测 | 验收员 |
|---|---|---|---|---|---|
| AC-2.1 | 店员先确认 B 被拒 409 `earlier_pending_application`，B 仍 pending；随后确认 A 成功，B 不连带确认 | HZXC2 / lqi12（待本人确认分工） | `tests/acceptance/ac-2.1.test.ts:5`、`tests/unit/queue.test.ts`；evidence 红/green/mutation | 自动化通过 | 待另一组互验 |
| AC-2.2 | 拒绝最早 A 得 200/rejected、名额从 0 恢复为 1；A 读回 rejected，B 仍 pending 不自动确认 | HZXC2 / lqi12（待本人确认分工） | `tests/acceptance/ac-2.2.test.ts:5`；evidence 红/green/mutation | 自动化通过 | 待另一组互验 |

## 未通过 / 阻断项

| 验收标准 | 为什么未通过 | 属阻断吗 | 处置 |
|---|---|---|---|
| 暂无自动化自测未通过项 | 正式互验尚未进行 | 否（流程待办） | 约另一组跑 `pnpm verify`、`ac-coverage --iter 3` 后填写 [peer-review.md](peer-review.md) |

## 本轮覆盖自检

- [x] 闸门 A1 的 AC-2.1、AC-2.2 均在本表。
- [x] 每条指向真实测试与证据；AC-2.1 有变异红，AC-2.2 的拒绝也随排序反转变红，已恢复绿。
- [x] `node tools/ac-coverage.mjs --iter 3` 退出码 0：2 条 AC 全覆盖、红绿证据齐、有变异记录；W2/W3 只提示历史 unit 证据分流，不替代 AC。
- [ ] 负责人具体分工与另一组验收员签字：由本人/互验组填写，AI 不代签。
- [ ] AC-2.2 的“不计爽约”：自动爽约计数尚未在本轮实现，待第 4 轮引入计数时补回归；当前只验证拒绝、释名额、不自动确认。
