---
name: "speckit-checklist"
description: "根据用户要求为当前功能生成自定义检查清单。"
compatibility: "需要具备 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/checklist.md"
---


## 检查清单目的：「需求文案的单元测试」

**关键概念**：检查清单是 **需求撰写的单元测试**——它们验证给定领域中需求的质量、清晰度与完整性。

**不是用于验证/测试**：

- ❌ 不是「验证按钮点击正确」
- ❌ 不是「测试错误处理是否有效」
- ❌ 不是「确认 API 返回 200」
- ❌ 不是检查代码/实现是否符合规格

**用于需求质量验证**：

- ✅ 「是否为所有卡片类型定义了视觉层级要求？」（完整性）
- ✅ 「『醒目展示』是否用具体尺寸/定位加以量化？」（清晰度）
- ✅ 「悬停状态要求在所有交互元素上是否一致？」（一致性）
- ✅ 「是否为键盘导航定义了无障碍要求？」（覆盖度）
- ✅ 「规格是否定义了 logo 图片加载失败时的行为？」（边界情况）

**隐喻**：若把规格当作用自然语言写的「代码」，检查清单就是它的单元测试套件。你在测试需求是否写得好、完整、无歧义、可进入实现——**不是**测试实现是否有效。

## 用户输入

```text
$ARGUMENTS
```

若用户输入非空，你 **必须** 在继续之前考虑该输入。

## 执行前检查

**检查扩展钩子（检查清单生成之前）**：
- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_checklist` 键下的条目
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

    Wait for the result of the hook command before proceeding to the Execution Steps.
    ```
    输出上述块之后，你 MUST 真正调用该钩子并等待其完成后再继续。调用方式应与你在本 agent/会话中自行运行该命令相同（实际调用可能与上方所示字面 `{command}` id 不同，例如 skills 模式的 agent 会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
- 若未注册任何钩子或 `.specify/extensions.yml` 不存在，静默跳过

## 执行步骤

1. **准备**：从仓库根目录运行 `.specify/scripts/bash/check-prerequisites.sh --json`，并解析 JSON 中的 FEATURE_DIR 与 AVAILABLE_DOCS 列表。
   - 所有文件路径必须为绝对路径。
   - 对于参数中的单引号（如 "I'm Groot"），使用转义语法：例如 'I'\''m Groot'（或尽可能使用双引号："I'm Groot"）。

2. **若存在**：加载 `.specify/memory/constitution.md`，获取项目原则与治理约束。

3. **澄清意图（动态）**：推导最多三个初始上下文澄清问题（无预置目录）。它们 **必须**：
   - 由用户措辞 + 从 spec/plan/tasks 提取的信号生成
   - 仅询问会实质改变检查清单内容的信息
   - 若 `$ARGUMENTS` 中已无歧义，则逐个跳过
   - 宁精勿广

   生成算法：
   1. 提取信号：功能领域关键词（例如 auth、latency、UX、API）、风险指示词（"critical"、"must"、"compliance"）、干系人提示（"QA"、"review"、"security team"），以及明确交付物（"a11y"、"rollback"、"contracts"）。
   2. 将信号聚类为候选关注区域（最多 4 个），按相关性排序。
   3. 若未明确，识别可能的受众与时机（作者、评审者、QA、发布）。
   4. 检测缺失维度：范围广度、深度/严谨度、风险侧重、排除边界、可度量验收标准。
   5. 从这些原型中拟定问题：
      - 范围细化（例如："Should this include integration touchpoints with X and Y or stay limited to local module correctness?"）
      - 风险优先级（例如："Which of these potential risk areas should receive mandatory gating checks?"）
      - 深度校准（例如："Is this a lightweight pre-commit sanity list or a formal release gate?"）
      - 受众框定（例如："Will this be used by the author only or peers during PR review?"）
      - 边界排除（例如："Should we explicitly exclude performance tuning items this round?"）
      - 场景类别缺口（例如："No recovery flows detected—are rollback / partial failure paths in scope?"）

   问题格式规则：
   - 若呈现选项，生成紧凑表格，列：Option | Candidate | Why It Matters
   - 最多 A–E 选项；若自由回答更清晰则省略表格
   - 切勿要求用户复述已说过的内容
   - 避免推测性类别（不臆造）。若不确定，明确询问："Confirm whether X belongs in scope."

   无法交互时的默认值：
   - 深度：Standard
   - 受众：与代码相关时为 Reviewer (PR)；否则为 Author
   - 焦点：相关性最高的前 2 个聚类

   输出问题（标记为 Q1/Q2/Q3）。回答后：若 ≥2 个场景类别（Alternate / Exception / Recovery / Non-Functional 领域）仍不清晰，你 **可以** 再问最多两个针对性跟进问题（Q4/Q5），各附一行理由（例如："Unresolved recovery path risk"）。总计不超过五个问题。若用户明确拒绝更多，跳过升级。

4. **理解用户请求**：结合 `$ARGUMENTS` + 澄清答案：
   - 推导检查清单主题（例如 security、review、deploy、ux）
   - 汇总用户提及的明确必有项
   - 将焦点选择映射到类别脚手架
   - 从 spec/plan/tasks 推断任何缺失上下文（**不要**臆造）

5. **加载功能上下文**：从 FEATURE_DIR 读取：
   - spec.md：功能需求与范围
   - plan.md（若存在）：技术细节、依赖
   - tasks.md（若存在）：实现任务

   **上下文加载策略**：
   - 仅加载与活动关注区域相关的必要部分（避免整文件倾倒）
   - 优先将长章节摘要为简洁的场景/需求项目符号
   - 使用渐进披露：仅在检测到缺口时追加后续检索
   - 若源文档很大，生成临时摘要项，而非嵌入原始文本

6. **生成检查清单** - 创建「需求的单元测试」：
   - 若不存在则创建 `FEATURE_DIR/checklists/` 目录
   - 生成唯一检查清单文件名：
     - 使用基于领域的简短描述性名称（例如 `ux.md`、`api.md`、`security.md`）
     - 格式：`[domain].md`
   - 文件处理行为：
     - 若文件 **不** 存在：创建新文件，条目从 CHK001 开始编号
     - 若文件存在：将新条目追加到现有文件，从最后一个 CHK ID 继续（例如，若最后一项是 CHK015，新项从 CHK016 开始）
   - 切勿删除或替换现有检查清单内容——始终保留并追加

   **核心原则 - 测试需求，而非实现**：
   每个检查清单项 MUST 评估需求本身的：
   - **完整性**：是否存在所有必要需求？
   - **清晰度**：需求是否无歧义且具体？
   - **一致性**：需求彼此是否对齐？
   - **可度量性**：需求能否客观验证？
   - **覆盖度**：是否覆盖所有场景/边界情况？

   **类别结构** - 按需求质量维度分组：
   - **需求完整性**（是否记录了所有必要需求？）
   - **需求清晰度**（需求是否具体且无歧义？）
   - **需求一致性**（需求是否对齐且无冲突？）
   - **验收标准质量**（成功标准是否可度量？）
   - **场景覆盖**（是否覆盖所有流程/情况？）
   - **边界情况覆盖**（是否定义了边界条件？）
   - **非功能需求**（性能、安全、无障碍等——是否已规定？）
   - **依赖与假设**（是否已记录并验证？）
   - **歧义与冲突**（哪些需要澄清？）

   **如何撰写检查清单项——「英文的单元测试」**：

   ❌ **错误**（测试实现）：
   - "验证落地页显示 3 张剧集卡片"
   - "测试桌面上悬停状态是否有效"
   - "确认点击 logo 导航到首页"

   ✅ **正确**（测试需求质量）：
   - "是否指定了精选剧集的确切数量与布局？" [Completeness]
   - "『醒目展示』是否用具体尺寸/定位加以量化？" [Clarity]
   - "悬停状态要求在所有交互元素上是否一致？" [Consistency]
   - "是否为所有交互 UI 定义了键盘导航要求？" [Coverage]
   - "是否指定了 logo 图片加载失败时的回退行为？" [Edge Cases]
   - "是否为异步剧集数据定义了加载状态？" [Completeness]
   - "规格是否定义了竞争 UI 元素的视觉层级？" [Clarity]

   **条目结构**：
   每项应遵循此模式：
   - 关于需求质量的问题格式
   - 聚焦规格/计划中 **已写**（或未写）的内容
   - 在括号中包含质量维度 [Completeness/Clarity/Consistency/etc.]
   - 检查现有需求时引用规格章节 `[Spec §X.Y]`
   - 检查缺失需求时使用 `[Gap]` 标记

   **按质量维度的示例**：

   完整性：
   - "是否为所有 API 失败模式定义了错误处理要求？ [Gap]"
   - "是否为所有交互元素规定了无障碍要求？ [Completeness]"
   - "是否为响应式布局定义了移动断点要求？ [Gap]"

   清晰度：
   - "『快速加载』是否用具体时间阈值加以量化？ [Clarity, Spec §NFR-2]"
   - "『相关剧集』的选择标准是否明确定义？ [Clarity, Spec §FR-5]"
   - "『醒目』是否用可度量的视觉属性定义？ [Ambiguity, Spec §FR-4]"

   一致性：
   - "导航要求在所有页面上是否对齐？ [Consistency, Spec §FR-10]"
   - "落地页与详情页的卡片组件要求是否一致？ [Consistency]"

   覆盖度：
   - "是否为零状态场景（无剧集）定义了要求？ [Coverage, Edge Case]"
   - "是否覆盖了并发用户交互场景？ [Coverage, Gap]"
   - "是否为部分数据加载失败规定了要求？ [Coverage, Exception Flow]"

   可度量性：
   - "视觉层级要求是否可度量/可测试？ [Acceptance Criteria, Spec §FR-1]"
   - "『均衡视觉权重』能否客观验证？ [Measurability, Spec §FR-2]"

   **场景分类与覆盖**（需求质量焦点）：
   - 检查是否存在以下场景的需求：Primary、Alternate、Exception/Error、Recovery、Non-Functional
   - 对每个场景类别询问："[scenario type] 需求是否完整、清晰且一致？"
   - 若场景类别缺失："[scenario type] 需求是有意排除还是缺失？ [Gap]"
   - 发生状态变更时包含韧性/回滚："是否为迁移失败定义了回滚要求？ [Gap]"

   **可追溯性要求**：
   - 最低要求：≥80% 的项 MUST 至少包含一个可追溯性引用
   - 每项应引用：规格章节 `[Spec §X.Y]`，或使用标记：`[Gap]`、`[Ambiguity]`、`[Conflict]`、`[Assumption]`
   - 若不存在 ID 体系："是否建立了需求与验收标准的 ID 方案？ [Traceability]"

   **揭示并解决议题**（需求质量问题）：
   就需求本身提问：
   - 歧义："术语『fast』是否用具体指标量化？ [Ambiguity, Spec §NFR-1]"
   - 冲突："§FR-10 与 §FR-10a 之间的导航要求是否冲突？ [Conflict]"
   - 假设："『播客 API 始终可用』这一假设是否已验证？ [Assumption]"
   - 依赖："外部播客 API 要求是否已记录？ [Dependency, Gap]"
   - 缺失定义："『视觉层级』是否用可度量标准定义？ [Gap]"

   **内容整合**：
   - 软上限：若原始候选项 > 40，按风险/影响优先
   - 合并检查同一需求方面的近似重复项
   - 若 >5 个低影响边界情况，合并为一项："需求中是否覆盖边界情况 X、Y、Z？ [Coverage]"

   **🚫 绝对禁止** - 这些会使其变成实现测试，而非需求测试：
   - ❌ 任何以 "Verify"、"Test"、"Confirm"、"Check" + 实现行为开头的项
   - ❌ 引用代码执行、用户操作、系统行为
   - ❌ "Displays correctly"、"works properly"、"functions as expected"
   - ❌ "Click"、"navigate"、"render"、"load"、"execute"
   - ❌ 测试用例、测试计划、QA 程序
   - ❌ 实现细节（框架、API、算法）

   **✅ 必需模式** - 这些测试需求质量：
   - ✅ "Are [requirement type] defined/specified/documented for [scenario]?"
   - ✅ "Is [vague term] quantified/clarified with specific criteria?"
   - ✅ "Are requirements consistent between [section A] and [section B]?"
   - ✅ "Can [requirement] be objectively measured/verified?"
   - ✅ "Are [edge cases/scenarios] addressed in requirements?"
   - ✅ "Does the spec define [missing aspect]?"

7. **结构参考**：按照 `.specify/templates/checklist-template.md` 中的规范模板生成检查清单的标题、元信息节、类别标题与 ID 格式。若模板不可用，使用：H1 标题、purpose/created 元信息行、包含 `- [ ] CHK### <requirement item>` 行的 `##` 类别章节，ID 从 CHK001 起全局递增。

8. **报告**：输出检查清单文件的完整路径、条目数量，并摘要本次运行是创建了新文件还是追加到现有文件。摘要：
   - 所选关注区域
   - 深度级别
   - 角色/时机
   - 任何已纳入的用户明确必有项

**重要**：每次 `/speckit-checklist` 命令调用使用简短、描述性的检查清单文件名，并创建新文件或追加到现有文件。这使得：

- 可有多种不同类型的检查清单（例如 `ux.md`、`test.md`、`security.md`）
- 文件名简单易记，表明检查清单用途
- 在 `checklists/` 文件夹中易于识别与导航

为避免杂乱，使用描述性类型，并在完成后清理过时的检查清单。

## 检查清单类型示例与样例项

**UX 需求质量：** `ux.md`

样例项（测试需求，**不是**实现）：

- "视觉层级要求是否用可度量标准定义？ [Clarity, Spec §FR-1]"
- "UI 元素的数量与定位是否明确指定？ [Completeness, Spec §FR-1]"
- "交互状态要求（hover、focus、active）是否一致定义？ [Consistency]"
- "是否为所有交互元素规定了无障碍要求？ [Coverage, Gap]"
- "是否定义了图片加载失败时的回退行为？ [Edge Case, Gap]"
- "『醒目展示』能否客观度量？ [Measurability, Spec §FR-4]"

**API 需求质量：** `api.md`

样例项：

- "是否为所有失败场景规定了错误响应格式？ [Completeness]"
- "限流要求是否用具体阈值加以量化？ [Clarity]"
- "认证要求在所有端点上是否一致？ [Consistency]"
- "是否为外部依赖定义了重试/超时要求？ [Coverage, Gap]"
- "版本策略是否已记录在需求中？ [Gap]"

**性能需求质量：** `performance.md`

样例项：

- "性能要求是否用具体指标加以量化？ [Clarity]"
- "是否为所有关键用户旅程定义了性能目标？ [Coverage]"
- "是否规定了不同负载条件下的性能要求？ [Completeness]"
- "性能要求能否客观度量？ [Measurability]"
- "是否为高负载场景定义了降级要求？ [Edge Case, Gap]"

**安全需求质量：** `security.md`

样例项：

- "是否为所有受保护资源规定了认证要求？ [Coverage]"
- "是否为敏感信息定义了数据保护要求？ [Completeness]"
- "威胁模型是否已记录且需求与之对齐？ [Traceability]"
- "安全要求是否与合规义务一致？ [Consistency]"
- "是否定义了安全失败/泄露响应要求？ [Gap, Exception Flow]"

## 反例：不要这样做

**❌ 错误 - 这些测试实现，而非需求：**

```markdown
- [ ] CHK001 - 验证落地页显示 3 张剧集卡片 [Spec §FR-001]
- [ ] CHK002 - 测试桌面上悬停状态是否正确工作 [Spec §FR-003]
- [ ] CHK003 - 确认点击 logo 导航到首页 [Spec §FR-010]
- [ ] CHK004 - 检查相关剧集区域显示 3–5 项 [Spec §FR-005]
```

**✅ 正确 - 这些测试需求质量：**

```markdown
- [ ] CHK001 - 是否明确指定了精选剧集的数量与布局？ [Completeness, Spec §FR-001]
- [ ] CHK002 - 是否为所有交互元素一致定义了悬停状态要求？ [Consistency, Spec §FR-003]
- [ ] CHK003 - 是否为所有可点击品牌元素明确了导航要求？ [Clarity, Spec §FR-010]
- [ ] CHK004 - 是否记录了相关剧集的选择标准？ [Gap, Spec §FR-005]
- [ ] CHK005 - 是否为异步剧集数据定义了加载状态要求？ [Gap]
- [ ] CHK006 - 「视觉层级」要求能否客观度量？ [Measurability, Spec §FR-001]
```

**关键差异：**

- 错误：测试系统是否正确工作
- 正确：测试需求是否正确撰写
- 错误：行为验证
- 正确：需求质量验证
- 错误："Does it do X?"
- 正确："Is X clearly specified?"

## 执行后检查

**检查扩展钩子（检查清单生成之后）**：
检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.after_checklist` 键下的条目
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

    **可选钩子**: {extension}
    Command: `/{command}`
    说明: {description}

    提示: {prompt}
    执行方式: `/{command}`
    ```
  - **强制钩子**（`optional: false`）：
    ```
    ## Extension Hooks

    **自动钩子**: {extension}
    正在执行: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    输出上述块之后，你 MUST 真正调用该钩子并等待其完成后再继续。调用方式应与你在本 agent/会话中自行运行该命令相同（实际调用可能与上方所示字面 `{command}` id 不同，例如 skills 模式的 agent 会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
- 若未注册任何钩子或 `.specify/extensions.yml` 不存在，静默跳过
