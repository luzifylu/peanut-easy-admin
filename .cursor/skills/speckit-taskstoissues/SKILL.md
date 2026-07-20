---
name: "speckit-taskstoissues"
description: "基于可用的设计产物，将既有任务转换为按依赖排序、可执行的 GitHub issues。"
compatibility: "需要带有 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/taskstoissues.md"
---


## 用户输入

```text
$ARGUMENTS
```

在继续之前，你 **必须** 考虑用户输入（若非空）。

## 执行前检查

**检查扩展钩子（任务转 issue 前）**：
- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_taskstoissues` 键下的条目
- 若 YAML 无法解析或无效，静默跳过钩子检查并正常继续
- 过滤掉 `enabled` 显式为 `false` 的钩子。将没有 `enabled` 字段的钩子默认视为已启用。
- 对每个剩余钩子，**不要**尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空 `condition`，跳过该钩子，将条件求值留给 HookExecutor 实现
- 从钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出以下内容：
  - **可选钩子**（`optional: true`）：
    ```
    ## 扩展钩子

    **可选前置钩子**：{extension}
    Command: `/{command}`
    说明：{description}

    提示：{prompt}
    执行方式：`/{command}`
    ```
  - **强制钩子**（`optional: false`）：
    ```
    ## 扩展钩子

    **自动前置钩子**：{extension}
    正在执行：`/{command}`
    EXECUTE_COMMAND: {command}

    在继续到大纲之前，等待钩子命令的结果。
    ```
    输出上述块之后，你 MUST 实际调用该钩子并等待其完成后再继续。调用方式应与你在本代理/会话中亲自运行该命令相同（实际调用形式可能与上方字面 `{command}` id 不同，例如 skills 模式代理会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
- 若未注册任何钩子或不存在 `.specify/extensions.yml`，静默跳过

## 大纲

1. 从仓库根目录运行 `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks`，并解析 FEATURE_DIR 与 AVAILABLE_DOCS 列表。所有路径 **必须** 为绝对路径。对于参数中的单引号（如 "I'm Groot"），使用转义语法：例如 'I'\''m Groot'（或尽可能使用双引号："I'm Groot"）。
1. **若存在**：加载 `.specify/memory/constitution.md` 以获取项目原则与治理约束。
1. 从已执行的脚本中提取 **tasks** 的路径。
1. 通过运行以下命令获取 Git remote：

```bash
git config --get remote.origin.url
```

> [!CAUTION]
> 仅当 remote 为 GitHub URL 时才继续后续步骤

1. **获取既有 issue 以去重**：在创建任何内容之前，从 `tasks.md` 构建即将处理的任务 ID 集合（每个为 `T` 后跟三位数字，例如 `T001`）。然后使用 GitHub MCP 服务器的 `list_issues` 工具查找已覆盖这些 ID 的 issue。不要传入 `state` 值，因为省略时该工具会返回开放与已关闭的 issue。请求 `perPage: 100` 以减少调用次数；由于该工具使用基于游标的分页，使用 `after` 参数请求后续页（使用上一响应中的 `endCursor`）。对每个 issue 标题，用任务 ID 模式 `\bT\d{3}\b` 匹配（词边界，避免误匹配如 `ST001` 或 `T0010`；这也识别写成 `T001 ...`、`T001: ...` 或 `[T001] ...` 的标题），当匹配到你的某个任务 ID 时，将该 ID 标记为已有 issue。一旦每个任务 ID 都已匹配，或没有更多页时，立即停止分页，这样在任务 ID 全部核对完毕后就不会继续拉取整个仓库的 issue 历史。这限制了有大量 issue 历史的仓库上的调用次数，并在 `tasks.md` 重新生成或技能再次调用后仍能防止重复。
1. 对列表中的每个任务，使用 GitHub MCP 服务器在代表该 Git remote 的仓库中创建新 issue。`tasks.md` 中的任务行以 markdown 复选框开头，因此先去掉前导的 `- [ ]`（以及任何 `[P]` / `[US#]` 标记）以恢复任务 ID 及其描述。以规范标题形式 `T001: <description>` 创建 issue，ID 只写一次，后跟任务描述（例如，行 `- [ ] T001 Create project structure` 变为标题 `T001: Create project structure`）。
   - **跳过** 其 ID 已出现在上一步既有 issue 集合中的任何任务，并报告（例如，`T001 already has an issue, skipping`）。
   - 仅为尚未有匹配 issue 的任务创建 issue。

> [!CAUTION]
> 在任何情况下都绝不要在与 remote URL 不匹配的仓库中创建 issue

## 执行后检查

**检查扩展钩子（任务转 issue 后）**：
检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.after_taskstoissues` 键下的条目
- 若 YAML 无法解析或无效，静默跳过钩子检查并正常继续
- 过滤掉 `enabled` 显式为 `false` 的钩子。将没有 `enabled` 字段的钩子默认视为已启用。
- 对每个剩余钩子，**不要**尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空 `condition`，跳过该钩子，将条件求值留给 HookExecutor 实现
- 从钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出以下内容：
  - **可选钩子**（`optional: true`）：
    ```
    ## 扩展钩子

    **可选钩子**：{extension}
    Command: `/{command}`
    说明：{description}

    提示：{prompt}
    执行方式：`/{command}`
    ```
  - **强制钩子**（`optional: false`）：
    ```
    ## 扩展钩子

    **自动钩子**：{extension}
    正在执行：`/{command}`
    EXECUTE_COMMAND: {command}
    ```
    输出上述块之后，你 MUST 实际调用该钩子并等待其完成后再继续。调用方式应与你在本代理/会话中亲自运行该命令相同（实际调用形式可能与上方字面 `{command}` id 不同，例如 skills 模式代理会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
- 若未注册任何钩子或不存在 `.specify/extensions.yml`，静默跳过
