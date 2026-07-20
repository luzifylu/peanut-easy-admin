---
name: "speckit-specify"
description: "根据自然语言功能描述创建或更新功能规格说明。"
compatibility: "需要具备 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/specify.md"
---


## 用户输入

```text
$ARGUMENTS
```

若用户输入非空，你 **必须** 在继续之前考虑该输入。

## 执行前检查

**检查扩展钩子（规格说明之前）**：
- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_specify` 键下的条目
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

触发消息中用户在 `/speckit-specify` 之后输入的文本 **就是** 功能描述。即使下方字面出现 `$ARGUMENTS`，也假定本会话中始终可用。除非用户提供了空命令，否则不要要求用户重复。

给定该功能描述，执行以下操作：

1. **生成简洁短名称**（2–4 个词）用于该功能：
   - 分析功能描述并提取最有意义的关键词
   - 创建能抓住功能本质的 2–4 词短名称
   - 尽可能使用「动作-名词」格式（例如："add-user-auth"、"fix-payment-bug"）
   - 保留技术术语与缩写（OAuth2、API、JWT 等）
   - 保持简洁，但足以一眼理解该功能
   - 示例：
     - "I want to add user authentication" → "user-auth"
     - "Implement OAuth2 integration for the API" → "oauth2-api-integration"
     - "Create a dashboard for analytics" → "analytics-dashboard"
     - "Fix payment processing timeout bug" → "fix-payment-timeout"

2. **分支创建**（可选，通过钩子）：

   若上方「执行前检查」中的 `before_specify` 钩子成功运行，它将已创建/切换到 git 分支，并输出包含 `BRANCH_NAME` 与 `FEATURE_NUM` 的 JSON。记下这些值供参考，但分支名 **并不** 决定规格目录名。

   若用户显式提供了 `GIT_BRANCH_NAME`，将其传给钩子，以便分支脚本使用该精确值作为分支名（绕过所有前缀/后缀生成）。

3. **创建规格功能目录**：

   规格默认位于 `specs/` 目录下，除非用户显式提供 `SPECIFY_FEATURE_DIRECTORY`。

   **`SPECIFY_FEATURE_DIRECTORY` 的解析顺序**：
   1. 若用户显式提供了 `SPECIFY_FEATURE_DIRECTORY`（例如通过环境变量、参数或配置），原样使用
   2. 否则，在 `specs/` 下自动生成：
      - 检查 `.specify/init-options.json` 中的 `feature_numbering`（优先）或 `branch_numbering`（已弃用，仅用于迁移——将在未来版本中移除）
      - 若为 `"timestamp"`：前缀为 `YYYYMMDD-HHMMSS`（当前时间戳）
      - 若为 `"sequential"` 或不存在：前缀为 `NNN`（扫描 `specs/` 中已有目录后的下一个可用 3 位数字）
      - 构造目录名：`<prefix>-<short-name>`（例如：`003-user-auth` 或 `20260319-143022-user-auth`）
      - 将 `SPECIFY_FEATURE_DIRECTORY` 设为 `specs/<directory-name>`
      - 若使用了 `branch_numbering`（且不存在 `feature_numbering`），发出一行警告："⚠️ `branch_numbering` in init-options.json is deprecated. Rename to `feature_numbering`."

   **创建目录与规格文件**：
   - `mkdir -p SPECIFY_FEATURE_DIRECTORY`
   - 通过 Spec Kit 预设/模板解析栈解析活动的 `spec-template`（等价于 `specify preset resolve spec-template`）
   - 将解析得到的 `spec-template` 文件复制到 `SPECIFY_FEATURE_DIRECTORY/spec.md` 作为起点
   - 将 `SPEC_FILE` 设为 `SPECIFY_FEATURE_DIRECTORY/spec.md`
   - 将解析路径持久化到 `.specify/feature.json`：
     ```json
     {
       "feature_directory": "<resolved feature dir>"
     }
     ```
     写入实际解析的目录路径值（例如 `specs/003-user-auth`），而不是字面字符串 `SPECIFY_FEATURE_DIRECTORY`。
     这使下游命令（`/speckit-plan`、`/speckit-tasks` 等）能够定位功能目录，而无需依赖 git 分支命名约定。

   **重要**：
   - 每次 `/speckit-specify` 调用只能创建一个功能
   - 规格目录名与 git 分支名相互独立——它们可以相同，但这是用户的选择
   - 规格目录与文件始终由本命令创建，绝不由钩子创建

4. 加载已解析的活动 `spec-template` 文件，以了解所需章节。

5. **若存在**：加载 `.specify/memory/constitution.md`，获取项目原则与治理约束。

6. 遵循以下执行流程：
    1. 从参数解析用户描述
       若为空：ERROR "No feature description provided"
    2. 从描述中提取关键概念
       识别：参与者、动作、数据、约束
    3. 对于不明确之处：
       - 基于上下文与行业标准做出合理推断
       - 仅在以下情况用 [NEEDS CLARIFICATION: specific question] 标记：
         - 该选择会显著影响功能范围或用户体验
         - 存在多种合理解释且含义不同
         - 不存在合理默认值
       - **限制：总计最多 3 个 [NEEDS CLARIFICATION] 标记**
       - 按影响优先澄清：范围 > 安全/隐私 > 用户体验 > 技术细节
    4. 填写「用户场景与测试」章节
       若无清晰用户流程：ERROR "Cannot determine user scenarios"
    5. 生成功能需求
       每条需求必须可测试
       对未指定细节使用合理默认值（在「假设」章节记录假设）
    6. 定义成功标准
       创建可度量、与技术无关的结果
       同时包含定量指标（时间、性能、体量）与定性度量（用户满意度、任务完成）
       每条标准必须可在不依赖实现细节的情况下验证
    7. 识别关键实体（若涉及数据）
    8. 返回：SUCCESS（规格已可进入规划）

6. 使用模板结构将规格写入 SPEC_FILE，用从功能描述（参数）得出的具体细节替换占位符，同时保持章节顺序与标题。

7. **规格质量验证**：写入初始规格后，对照质量标准进行验证：

   a. **创建规格质量检查清单**：在 `SPECIFY_FEATURE_DIRECTORY/checklists/requirements.md` 生成检查清单文件，使用检查清单模板结构及以下验证项：

      ```markdown
      # 规格质量检查清单：[功能名称]

      **目的**：在进入规划之前验证规格的完整性与质量
      **创建日期**：[DATE]
      **功能**：[指向 spec.md 的链接]

      ## 内容质量

      - [ ] 无实现细节（语言、框架、API）
      - [ ] 聚焦用户价值与业务需求
      - [ ] 面向非技术干系人撰写
      - [ ] 所有必填章节已完成

      ## 需求完整性

      - [ ] 无残留的 [NEEDS CLARIFICATION] 标记
      - [ ] 需求可测试且无歧义
      - [ ] 成功标准可度量
      - [ ] 成功标准与技术无关（无实现细节）
      - [ ] 所有验收场景已定义
      - [ ] 边界情况已识别
      - [ ] 范围边界清晰
      - [ ] 依赖与假设已识别

      ## 功能就绪度

      - [ ] 所有功能需求都有清晰的验收标准
      - [ ] 用户场景覆盖主要流程
      - [ ] 功能满足成功标准中定义的可度量结果
      - [ ] 规格中无实现细节泄露

      ## 备注

      - 标记为未完成的项需在 `/speckit-clarify` 或 `/speckit-plan` 之前更新规格
      ```

   b. **运行验证检查**：对照每个检查清单项审查规格：
      - 对每一项判定通过或失败
      - 记录发现的具体问题（引用相关规格章节）

   c. **处理验证结果**：

      - **若全部通过**：将检查清单标为完成，并进入「强制执行后钩子」章节

      - **若有项失败（排除 [NEEDS CLARIFICATION]）**：
        1. 列出失败项与具体问题
        2. 更新规格以解决每个问题
        3. 重新验证直至全部通过（最多 3 轮迭代）
        4. 若 3 轮后仍失败，在检查清单备注中记录剩余问题并警告用户

      - **若仍有 [NEEDS CLARIFICATION] 标记**：
        1. 从规格中提取所有 [NEEDS CLARIFICATION: ...] 标记
        2. **数量检查**：若超过 3 个标记，仅保留影响最大的 3 个（按范围/安全/UX 影响），对其余做出合理推断
        3. 对每个需澄清项（最多 3 个），按以下格式向用户呈现选项：

           ```markdown
           ## 问题 [N]：[主题]

           **上下文**：[引用相关规格章节]

           **需要了解的内容**：[来自 NEEDS CLARIFICATION 标记的具体问题]

           **建议答案**：

           | 选项 | 答案 | 影响 |
           |--------|--------|--------------|
           | A      | [第一个建议答案] | [这对功能意味着什么] |
           | B      | [第二个建议答案] | [这对功能意味着什么] |
           | C      | [第三个建议答案] | [这对功能意味着什么] |
           | Custom | 提供你自己的答案 | [说明如何提供自定义输入] |

           **你的选择**：_[等待用户回复]_
           ```

        4. **关键 - 表格格式**：确保 markdown 表格格式正确：
           - 使用一致间距并对齐竖线
           - 每个单元格内容两侧应有空格：`| Content |` 而非 `|Content|`
           - 表头分隔符至少 3 个短横线：`|--------|`
           - 测试表格在 markdown 预览中正确渲染
        5. 按序编号问题（Q1、Q2、Q3——总计最多 3 个）
        6. 在等待回复前一并呈现所有问题
        7. 等待用户对所有问题回复其选择（例如："Q1: A, Q2: Custom - [details], Q3: B"）
        8. 用用户选定或提供的答案替换每个 [NEEDS CLARIFICATION] 标记以更新规格
        9. 所有澄清解决后重新运行验证

   d. **更新检查清单**：每轮验证迭代后，用当前通过/失败状态更新检查清单文件

## 强制执行后钩子

**在向用户报告完成之前，你 MUST 完成本节。**

检查项目根目录是否存在 `.specify/extensions.yml`。
- 若不存在，或 `hooks.after_specify` 下未注册钩子，跳到「完成报告」。
- 若存在，读取该文件并查找 `hooks.after_specify` 键下的条目。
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

向用户报告完成情况，包含：
- `SPECIFY_FEATURE_DIRECTORY` — 功能目录路径
- `SPEC_FILE` — 规格文件路径
- 检查清单结果摘要
- 下一阶段就绪情况（`/speckit-clarify` 或 `/speckit-plan`）

**注意：** 分支创建由 `before_specify` 钩子（git 扩展）处理。规格目录与文件创建始终由本核心命令处理。

## 快速指南

- 聚焦用户需要 **什么（WHAT）** 以及 **为什么（WHY）**。
- 避免如何实现（HOW）（不要写技术栈、API、代码结构）。
- 面向业务干系人撰写，而非开发者。
- 不要在规格中嵌入任何检查清单。那将由单独命令处理。

### 章节要求

- **必填章节**：每个功能都必须完成
- **可选章节**：仅在与功能相关时包含
- 当某章节不适用时，整段删除（不要留作「N/A」）

### 面向 AI 生成

根据用户提示创建本规格时：

1. **做出合理推断**：利用上下文、行业标准与常见模式填补空白
2. **记录假设**：在「假设」章节记录合理默认值
3. **限制澄清**：最多 3 个 [NEEDS CLARIFICATION] 标记——仅用于关键决策，且：
   - 显著影响功能范围或用户体验
   - 有多种合理解释且含义不同
   - 缺少任何合理默认值
4. **澄清优先级**：范围 > 安全/隐私 > 用户体验 > 技术细节
5. **像测试者一样思考**：每条含糊需求都应使「可测试且无歧义」检查项失败
6. **常见需澄清领域**（仅当不存在合理默认值时）：
   - 功能范围与边界（包含/排除特定用例）
   - 用户类型与权限（若可能存在多种冲突解释）
   - 安全/合规要求（在法律/财务上重要时）

**合理默认值示例**（不要询问这些）：

- 数据保留：该领域的行业标准做法
- 性能目标：标准 Web/移动应用期望（除非另有说明）
- 错误处理：用户友好消息与适当回退
- 认证方式：Web 应用的标准基于会话或 OAuth2
- 集成模式：使用适合项目的模式（Web 服务用 REST/GraphQL，库用函数调用，工具用 CLI 参数等）

### 成功标准指南

成功标准必须：

1. **可度量**：包含具体指标（时间、百分比、数量、速率）
2. **与技术无关**：不提及框架、语言、数据库或工具
3. **以用户为中心**：从用户/业务视角描述结果，而非系统内部
4. **可验证**：无需了解实现细节即可测试/验证

**好的示例**：

- "用户可在 3 分钟内完成结账"
- "系统支持 10,000 名并发用户"
- "95% 的搜索在 1 秒内返回结果"
- "任务完成率提升 40%"

**不好的示例**（偏实现）：

- "API 响应时间低于 200ms"（过于技术化，应使用「用户即时看到结果」）
- "数据库可处理 1000 TPS"（实现细节，应使用面向用户的指标）
- "React 组件高效渲染"（特定于框架）
- "Redis 缓存命中率高于 80%"（特定于技术）

## 完成条件

- [ ] 规格已写入 `SPEC_FILE` 并对照质量检查清单完成验证
- [ ] 扩展钩子已按上方「强制执行后钩子」规则派发或跳过
- [ ] 已向用户报告完成情况，包含功能目录、规格文件路径与检查清单结果
