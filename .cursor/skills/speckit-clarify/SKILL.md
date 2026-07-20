---
name: "speckit-clarify"
description: "通过提出最多 5 个高度针对性的澄清问题，识别当前功能规格中未充分规定的区域，并将答案编码回规格中。"
compatibility: "需要具备 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/clarify.md"
---


## 用户输入

```text
$ARGUMENTS
```

若用户输入非空，你 **必须** 在继续之前考虑该输入。

## 执行前检查

**检查扩展钩子（澄清之前）**：
- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_clarify` 键下的条目
- 若 YAML 无法解析或无效，静默跳过钩子检查并正常继续
- 过滤掉 `enabled` 显式为 `false` 的钩子。无 `enabled` 字段的钩子默认视为启用。
- 对每个剩余钩子，**不要**尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空 `condition`，跳过该钩子，将条件求值留给 HookExecutor 实现
- 从钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出如下内容：
  - **可选钩子**（`optional: true`）：
    ```
    ## Extension Hooks

    **可选前置钩子**: {extension}
    Command: `/{command}`
    说明: {description}

    提示: {prompt}
    执行方式: `/{command}`
    ```
  - **强制钩子**（`optional: false`）：
    ```
    ## Extension Hooks

    **自动前置钩子**: {extension}
    正在执行: `/{command}`
    EXECUTE_COMMAND: {command}

    Wait for the result of the hook command before proceeding to the Outline.
    ```
    输出上述块之后，你 MUST 真正调用该钩子并等待其完成后再继续。调用方式应与你在本 agent/会话中自行运行该命令相同（实际调用可能与上方所示字面 `{command}` id 不同，例如 skills 模式的 agent 会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
- 若未注册任何钩子或 `.specify/extensions.yml` 不存在，静默跳过

## 大纲

目标：检测并减少活动功能规格中的歧义或缺失决策点，并将澄清内容直接记录到规格文件中。

注意：本澄清工作流预期在调用 `/speckit-plan` **之前**运行（并完成）。若用户明确表示跳过澄清（例如探索性 spike），可以继续，但必须警告下游返工风险会增加。

执行步骤：

1. 从仓库根目录运行 `.specify/scripts/bash/check-prerequisites.sh --json --paths-only` **一次**（组合 `--json --paths-only` 模式 / `-Json -PathsOnly`）。解析最小 JSON 载荷字段：
   - `FEATURE_DIR`
   - `FEATURE_SPEC`
   - （可选捕获 `IMPL_PLAN`、`TASKS`，供未来链式流程使用。）
   - 若 JSON 解析失败，中止并指示用户重新运行 `/speckit-specify` 或验证功能分支环境。
   - 对于参数中的单引号（如 "I'm Groot"），使用转义语法：例如 'I'\''m Groot'（或尽可能使用双引号："I'm Groot"）。

2. **若存在**：加载 `.specify/memory/constitution.md`，获取项目原则与治理约束。

3. 加载当前规格文件。使用以下分类法进行结构化的歧义与覆盖扫描。对每个类别标记状态：Clear / Partial / Missing。生成用于优先级排序的内部覆盖图（除非将不提出任何问题，否则不要输出原始覆盖图）。

   功能范围与行为：
   - 核心用户目标与成功标准
   - 明确的范围外声明
   - 用户角色 / 人物画像区分

   领域与数据模型：
   - 实体、属性、关系
   - 身份与唯一性规则
   - 生命周期/状态转换
   - 数据量 / 规模假设

   交互与 UX 流程：
   - 关键用户旅程 / 序列
   - 错误/空/加载状态
   - 无障碍或本地化说明

   非功能质量属性：
   - 性能（延迟、吞吐量目标）
   - 可扩展性（水平/垂直、限制）
   - 可靠性与可用性（正常运行时间、恢复期望）
   - 可观测性（日志、指标、追踪信号）
   - 安全与隐私（认证/授权、数据保护、威胁假设）
   - 合规 / 监管约束（若有）

   集成与外部依赖：
   - 外部服务/API 及失败模式
   - 数据导入/导出格式
   - 协议/版本假设

   边界情况与失败处理：
   - 负面场景
   - 限流 / 节流
   - 冲突解决（例如并发编辑）

   约束与权衡：
   - 技术约束（语言、存储、托管）
   - 明确的权衡或被否决的备选方案

   术语与一致性：
   - 规范术语表条目
   - 应避免的同义词 / 已弃用术语

   完成信号：
   - 验收标准的可测试性
   - 可度量的 Definition of Done 风格指示器

   杂项 / 占位符：
   - TODO 标记 / 未解决决策
   - 缺乏量化的模糊形容词（「robust」「intuitive」）

   对每个状态为 Partial 或 Missing 的类别，添加候选问题机会，除非：
   - 澄清不会实质改变实现或验证策略
   - 信息更适合推迟到规划阶段（内部备注）

4. （内部）生成按优先级排序的候选澄清问题队列（最多 5 个）。不要一次全部输出。应用以下约束：
    - 整个会话总计最多 5 个问题。
    - 每个问题必须可用以下任一方式回答：
       - 简短多选（2–5 个互斥、互不相同的选项），或
       - 一词 / 短短语答案（明确约束："Answer in <=5 words"）。
    - 仅包含答案会实质影响架构、数据建模、任务分解、测试设计、UX 行为、运维就绪或合规验证的问题。
    - 确保类别覆盖平衡：优先覆盖影响最高的未解决类别；避免在高影响区域（例如安全态势）未解决时问两个低影响问题。
    - 排除已回答的问题、琐碎的风格偏好，或计划级执行细节（除非阻塞正确性）。
    - 优先能降低下游返工风险或防止验收测试错位的澄清。
    - 若超过 5 个类别仍未解决，按（影响 × 不确定性）启发式选择前 5 个。

5. 顺序提问循环（交互式）：
    - 每次恰好呈现 **一个** 问题。
    - 对于多选题：
       - **分析所有选项**，并基于以下确定 **最合适的选项**：
          - 该项目类型的最佳实践
          - 类似实现中的常见模式
          - 风险降低（安全、性能、可维护性）
          - 与规格中可见的任何明确项目目标或约束对齐
       - 在顶部 **突出呈现你的推荐选项**，并附清晰理由（1–2 句说明为何这是最佳选择）。
       - 格式为：`**Recommended:** Option [X] - <reasoning>`
       - 然后将所有选项渲染为 Markdown 表格：

       | Option | Description |
       |--------|-------------|
       | A | <Option A description> |
       | B | <Option B description> |
       | C | <Option C description> (add D/E as needed up to 5) |
       | Short | Provide a different short answer (<=5 words) (Include only if free-form alternative is appropriate) |

       - 表格之后添加：`You can reply with the option letter (e.g., "A"), accept the recommendation by saying "yes" or "recommended", or provide your own short answer.`
    - 对于短答风格（无有意义的离散选项）：
       - 基于最佳实践与上下文提供你的 **建议答案**。
       - 格式为：`**Suggested:** <your proposed answer> - <brief reasoning>`
       - 然后输出：`Format: Short answer (<=5 words). You can accept the suggestion by saying "yes" or "suggested", or provide your own answer.`
    - 用户回答后：
       - 若用户回复 "yes"、"recommended" 或 "suggested"，使用你先前陈述的推荐/建议作为答案。
       - 否则，验证答案映射到某个选项或符合 ≤5 词约束。
       - 若有歧义，请求快速消歧（仍计入同一问题；不要前进）。
       - 一旦满意，记入工作记忆（尚未写入磁盘）并移至队列中的下一个问题。
    - 在以下情况停止继续提问：
       - 所有关键歧义已提前解决（剩余队列项变得不必要），或
       - 用户发出完成信号（"done"、"good"、"no more"），或
       - 你已问满 5 个问题。
    - 切勿提前透露未来排队的问题。
    - 若开始时不存在有效问题，立即报告无关键歧义。

6. 每接受一个答案后集成（增量更新方法）：
    - 在内存中维护规格表示（开始时加载一次）以及原始文件内容。
    - 对于本会话中第一个集成的答案：
       - 确保存在 `## Clarifications` 章节（若缺失，按规格模板在最高层级的上下文/概述章节之后创建）。
       - 在其下创建（若不存在）今天的 `### Session YYYY-MM-DD` 子标题。
    - 接受后立即追加一行项目符号：`- Q: <question> → A: <final answer>`。
    - 然后立即将澄清应用到最合适的章节：
       - 功能歧义 → 更新或在 Functional Requirements 中添加项目符号。
       - 用户交互 / 参与者区分 → 用澄清的角色、约束或场景更新 User Stories 或 Actors 子节（若存在）。
       - 数据形态 / 实体 → 更新 Data Model（添加字段、类型、关系）并保持顺序；简洁注明新增约束。
       - 非功能约束 → 在 Success Criteria > Measurable Outcomes 中添加/修改可度量标准（将模糊形容词转为指标或明确目标）。
       - 边界情况 / 负面流程 → 在 Edge Cases / Error Handling 下添加新项目符号（或在模板提供占位时创建该子节）。
       - 术语冲突 → 在规格中规范化术语；仅在必要时保留原文，通过添加 `(formerly referred to as "X")` 一次。
    - 若澄清使先前的模糊陈述失效，替换该陈述而非重复；不留下过时矛盾文本。
    - 每次集成后保存规格文件，以最小化上下文丢失风险（原子覆盖）。
    - 保持格式：不要重排无关章节；保持标题层级完整。
    - 保持每条插入的澄清精简且可测试（避免叙事漂移）。

7. 验证（每次写入后执行，加上最终一遍）：
   - Clarifications 会话中每个已接受答案恰好一条项目符号（无重复）。
   - 总计已问（已接受）问题 ≤ 5。
   - 更新后的章节中不残留本应由新答案解决的模糊占位符。
   - 不残留矛盾的先前陈述（扫描现已无效的备选选择是否已移除）。
   - Markdown 结构有效；仅允许的新标题：`## Clarifications`、`### Session YYYY-MM-DD`。
   - 术语一致性：所有更新章节使用同一规范术语。

8. 将更新后的规格写回 `FEATURE_SPEC`。

9. **重新验证规格质量检查清单**（若存在）：
   - 检查 `FEATURE_DIR/checklists/requirements.md` 是否存在。
   - 若不存在，静默跳过本步。
   - 若存在：
     1. 读取检查清单文件。
     2. 识别所有 GitHub 任务列表复选框行——匹配 `- [ ]`、`- [x]` 或 `- [X]` 的行（不区分大小写，容忍嵌套项的前导空白），且不在代码围栏内。忽略所有其他内容（标题、备注、非复选框项目符号、元数据）。
     3. 对每个复选框行，将其当前标记状态（已勾选或未勾选）与项文本记录到 before-snapshot 列表。
     4. 对照 **已更新** 的规格（步骤 7 刚保存的版本）重新评估每个复选框项。
     5. 对每个复选框项，仅在勾选/未勾选状态实际变化时更新：
        - 若该项现在通过且原先未勾选：将 `[ ]` 改为 `[x]`。
        - 若该项现在失败且原先已勾选：将 `[x]`/`[X]` 改为 `[ ]`。
        - 若状态未变：保持标记原样（保留现有大小写以避免仅外观差异）。
     6. 保存更新后的检查清单文件。**仅切换状态已变化的复选框行的 `[ ]`/`[x]` 标记部分。** 文件的所有其他内容——标题、元数据、备注、行序、空白——必须保持不变，以避免嘈杂差异。
     7. 比较 before-snapshot 与当前状态，为「完成报告」计算三个列表：
        - **新通过**：从未勾选变为已勾选的项。
        - **回退**：从已勾选变为未勾选的项。
        - **仍未勾选**：保持未勾选的项。
     8. 记录前后通过计数为已勾选/总复选框项（例如："12/16 → 15/16 items passing"）。

行为规则：

- 若未发现有意义的歧义（或所有潜在问题影响都很低），回复："No critical ambiguities detected worth formal clarification." 并建议继续。
- 若规格文件缺失，指示用户先运行 `/speckit-specify`（不要在此创建新规格）。
- 切勿超过总计 5 个已问问题（同一问题的澄清重试不计入新问题）。
- 避免推测性技术栈问题，除非缺失会阻塞功能清晰度。
- 尊重用户提前终止信号（"stop"、"done"、"proceed"）。
- 若因覆盖完整而未提问，输出紧凑的覆盖摘要（所有类别 Clear），然后建议推进。
- 若额度用尽且仍有未解决的高影响类别，在 Deferred 下明确标出并附理由。

优先级上下文：$ARGUMENTS

## 强制执行后钩子

**在向用户报告完成之前，你 MUST 完成本节。**

检查项目根目录是否存在 `.specify/extensions.yml`。
- 若不存在，或 `hooks.after_clarify` 下未注册钩子，跳到「完成报告」。
- 若存在，读取该文件并查找 `hooks.after_clarify` 键下的条目。
- 若 YAML 无法解析或无效，静默跳过钩子检查并继续到「完成报告」。
- 过滤掉 `enabled` 显式为 `false` 的钩子。无 `enabled` 字段的钩子默认视为启用。
- 对每个剩余钩子，**不要**尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空 `condition`，跳过该钩子，将条件求值留给 HookExecutor 实现
- 从钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出如下内容：
  - **强制钩子**（`optional: false`）— **你 MUST 为每个强制钩子输出 `EXECUTE_COMMAND:`**：
    ```
    ## Extension Hooks

    **自动钩子**: {extension}
    正在执行: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    输出上述块之后，你 MUST 真正调用该钩子并等待其完成后再继续。调用方式应与你在本 agent/会话中自行运行该命令相同（实际调用可能与上方所示字面 `{command}` id 不同，例如 skills 模式的 agent 会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
  - **可选钩子**（`optional: true`）：
    ```
    ## Extension Hooks

    **可选钩子**: {extension}
    Command: `/{command}`
    说明: {description}

    提示: {prompt}
    执行方式: `/{command}`
    ```

## 完成报告

在提问循环结束或提前终止后报告完成情况：
- 已问与已答问题数量。
- 更新后规格的路径。
- 触及的章节（列出名称）。
- 规格质量检查清单状态（若已重新验证 `FEATURE_DIR/checklists/requirements.md`）：显示前后通过计数（例如："Spec Quality Checklist: 12/16 → 15/16 items passing"），并列出去状态变化的项——包括新勾选（未勾选 → 已勾选）与任何回退（已勾选 → 未勾选）。若仍有未勾选项，将其列为需关注区域。
- 覆盖摘要表，列出每个分类法类别及状态：Resolved（原为 Partial/Missing 且已处理）、Deferred（超出问题额度或更适合规划）、Clear（已足够）、Outstanding（仍为 Partial/Missing 但影响低）。
- 若仍有 Outstanding 或 Deferred，建议是继续 `/speckit-plan` 还是在规划后再次运行 `/speckit-clarify`。
- 建议的下一命令。

## 完成条件

- [ ] 已识别规格歧义并将澄清集成到规格文件
- [ ] 已对照更新后的规格重新验证规格质量检查清单（若 `FEATURE_DIR/checklists/requirements.md` 存在）
- [ ] 扩展钩子已按上方「强制执行后钩子」规则派发或跳过
- [ ] 已向用户报告完成情况，包含已答问题、触及章节、检查清单状态与覆盖摘要
