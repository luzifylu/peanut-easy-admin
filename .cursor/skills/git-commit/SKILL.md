---
name: git-commit
description: >-
  按本仓库 Conventional Commits 规范分析变更并创建 Git 提交。
  在用户要求提交代码、commit、写提交说明、按规范提交，或提到 git-commit 时使用。
---

# Git 提交（项目规范）

仅在用户**明确要求提交**时执行。不要擅自 push；不要修改 git config。

权威规范：先阅读 [`docs/development/git-commit-conventions.md`](../../../docs/development/git-commit-conventions.md)，消息格式必须与之一致。

## 提交流程

按顺序执行（可并行收集信息）：

1. **并行采集**
   - `git status`
   - `git diff` 与 `git diff --cached`（未暂存 + 已暂存）
   - `git log -8 --oneline`（无提交历史则跳过，按规范起草首条）

2. **分析并起草消息**
   - 归纳变更性质：`feat` / `fix` / `docs` / `style` / `refactor` / `perf` / `test` / `build` / `ci` / `chore` / `revert`
   - `subject` 优先中文，≤约 50 字，句末无句号；需要时加 `(scope)`
   - 关注「为什么」；多关注点拆成多次提交（用户未要求拆分时可一次提交当前相关改动）
   - 同时含功能与文档时：主 type 用 `feat`/`fix`，文档写入 body

3. **安全检查（暂存前）**
   - 不提交密钥：`.env`、`credentials.json`、密钥、本地 `application-local.*` 等
   - 不提交生成物：`node_modules/`、`target/`、`dist/`、日志等（以 `.gitignore` 为准）
   - 若用户点名要提交疑似密钥文件：先警告并等待确认

4. **暂存**
   - 只 `git add` 与本次提交相关的文件
   - 避免 `git add .`，除非用户明确要求纳入全部未跟踪改动且已核对无敏感文件

5. **提交**
   - Windows PowerShell 使用 here-string：

```powershell
git commit -m @"
<type>(<scope>): <subject>

<body 可选>

<footer 可选>
"@
```

   - 其他 shell 可用等价 HEREDOC。消息经 `-m` 传入，勿用 `-i`。
   - **禁止**：`--no-verify`、`--no-gpg-sign`、修改 config、除非用户明确要求否则不 `push`、不 `commit --amend`（amend 仅当用户明确要求且满足安全条件：为本会话创建、未推送、钩子未拒绝）

6. **钩子失败**
   - 修复问题后创建**新提交**，不要 amend 被拒绝的提交

7. **收尾**
   - `git status` 确认干净或仅剩有意未提交项
   - 向用户回报：短 hash、完整提交说明、是否已推送（默认否）

## 消息速查

```text
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

常用 type：`feat` `fix` `docs` `refactor` `chore` `test` `build` `ci` `perf` `style` `revert`  
常用 scope：`backend` `frontend` `db`/`flyway` `docs` `specify` `auth`/`user`/`role` 等

**好：**
- `feat(user): 新增用户分页查询接口`
- `docs: 补充项目 README`
- `chore: 初始化项目骨架与治理文档`

**坏：**
- `update`、`fix bug`、`改一下`

## 用户参数

```text
$ARGUMENTS
```

若不为空：将其视为范围提示（例如只提交 docs、指定 type/scope、拆分策略），在步骤 2–4 中遵守。

## 完成条件

- [ ] 已读项目提交规范（或确认上下文已加载）
- [ ] 已审查 status/diff，排除敏感与无关文件
- [ ] 提交说明符合 `<type>(<scope>): <subject>` 与中文 subject 约定
- [ ] 提交成功且已用 `git status` 验证
- [ ] 未在未请求时 push / amend / 跳过钩子
