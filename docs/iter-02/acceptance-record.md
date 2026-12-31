# 验收记录 · 第 2 轮

> 日期：2026-12-31｜开发自测证据已齐，**尚未经过另一组验收员互验和签字**。下表的“开发自测”只表示自动化命令的真实结果，不是正式互验结论。

| 验收标准 | 判定条件（闸门 A1 摘要） | 负责人 | 证据（测试文件 / 命令输出） | 开发自测 | 验收员 |
|---|---|---|---|---|---|
| AC-1.1 | 新手机号注册返回唯一会员 ID、owner 角色，Basic 重新认证读取同一 ID | HZXC2 / lqi12（待本人确认分工） | `tests/acceptance/ac-1.1.test.ts:5`；`docs/iter-02/evidence.md` AC-1.1 红/green | 自动化通过 | 待另一组互验 |
| AC-1.2 | 同手机号再次注册 409 `phone_already_registered`，原密码仍只能读到原 memberId | HZXC2 / lqi12（待本人确认分工） | `tests/acceptance/ac-1.2.test.ts:5`；evidence 红/green | 自动化通过 | 待另一组互验 |
| AC-1.3 | 猫 5.0 kg、基础洗护 60＋剪指甲 20＋脚底毛 20＝100 元，pending、锁价、占 1 名额并可读回 | HZXC2 / lqi12（待本人确认分工） | `tests/acceptance/ac-1.3.test.ts:5`；`tests/unit/pricing.test.ts`；evidence 红/green/mutation | 自动化通过 | 待另一组互验 |
| AC-4.1 | 主人 A 读 B 预约 403、店员代预约 403，B 可读回且数据不变 | HZXC2 / lqi12（待本人确认分工） | `tests/acceptance/ac-4.1.test.ts:5`；evidence 红/green | 自动化通过 | 待另一组互验 |

## 未通过 / 阻断项

| 验收标准 | 为什么未通过 | 属阻断吗 | 处置 |
|---|---|---|---|
| 暂无自动化自测未通过项 | 正式互验尚未进行，不能当作全员正式通过 | 否（流程待办） | 约另一组跑 `pnpm verify` 与 `node tools/ac-coverage.mjs --iter 2` 后填写 [peer-review.md](peer-review.md) |

## 本轮覆盖自检

- [x] 闸门 A 区四条 AC 全部在本表，无遗漏。
- [x] 每条证据指向真实测试文件与 `evidence.md` 的红/green（AC-1.3 另有 mutation）。
- [x] `node tools/ac-coverage.mjs --iter 2` 退出码 0：4 条 AC 全覆盖、红绿证据齐、有变异记录；只有 W2 提示 unit 不替代验收。
- [ ] 负责人具体分工和另一组验收员签字：由学生本人确认、互验时填写，AI 不代签。
