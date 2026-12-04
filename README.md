# Learn Git 零基础入职实战演练场

欢迎来到你的 Git 实战项目！这里不是背诵命令的教材，而是一个零依赖、随时可改可试的模拟团队项目（`TeamTaskMini`）。你可以像真实入职一样，在终端敲命令、改代码、开分支、制造冲突并修复它们。

## 目录结构

```text
learn-git/
├── README.md                           # 本文件：总览与闯关进度
├── src/                                # 模拟业务代码区（练习改动用，无需安装运行环境）
│   ├── config.json                     # 项目配置（练 diff 与分支冲突）
│   ├── app.js                          # 极简任务看板逻辑（带中文注释）
│   └── changelog.md                    # 版本变更记录（练多人协作同步）
└── guide/                              # 5 关实战手册 + 速查表
    ├── 01-basics.md                    # 第 1 关：四区域模型与日常提交流程
    ├── 02-branches-and-conflicts.md    # 第 2 关：分支开发、合并冲突与 Stash
    ├── 03-remote-and-pr.md             # 第 3 关：远程协作与 PR / MR 工作流
    ├── 04-history-and-rebase.md        # 第 4 关：整理提交历史与精准同步
    ├── 05-undo-and-rescue.md           # 第 5 关：撤销、救命与入职综合大考
    └── cheatsheet.md                   # 入职随身高频命令速查表
```

## 闯关进度表（建议 7～10 天，每天 1 小时）

| 进度    | 关卡    | 核心目标                                          | 预计耗时     | 手册                                                                 |
| ----- | ----- | --------------------------------------------- | -------- | ------------------------------------------------------------------ |
| \[x\] | 第 1 关 | 理解四区域模型，熟练 `add / commit / diff / .gitignore` | 第 1～2 天  | [01-basics.md](guide/01-basics.md)                                 |
| \[x\] | 第 2 关 | 分支切换、解决合并冲突、`stash` 临时插队                      | 第 3～4 天  | [02-branches-and-conflicts.md](guide/02-branches-and-conflicts.md) |
| \[ \] | 第 3 关 | 模拟同事抢先 push、`fetch/pull`、完整 GitHub PR 流程      | 第 5～6 天  | [03-remote-and-pr.md](guide/03-remote-and-pr.md)                   |
| \[ \] | 第 4 关 | `amend`、`rebase -i` 合并碎提交、`cherry-pick`       | 第 7 天    | [04-history-and-rebase.md](guide/04-history-and-rebase.md)         |
| \[ \] | 第 5 关 | `restore / reset / revert` 区分、`reflog` 救命与大考  | 第 8～10 天 | [05-undo-and-rescue.md](guide/05-undo-and-rescue.md)               |
| —     | 随身查   | 工作中随时查阅的高频命令与 Commit 规范                       | 长期使用     | [cheatsheet.md](guide/cheatsheet.md)                               |

## 怎么配合学习最有效？

1. **打开终端（PowerShell）进入本项目目录**，按 `guide/` 里的步骤亲手敲每条命令，尽量不要只看或复制粘贴完就过。
2. **实时验收与答疑**：每做完一关（或卡在某一步报错），直接在对话里说：**“检查第 1 关”** 或把报错贴过来，我会查看你仓库里的真实状态与提交记录，帮你确认是否通关或指出问题。
3. **随手打勾**：完成一关后，可以把上面表格里的 `[ ]` 改成 `[x]`，顺便练习一次提交流程。

## 出发前两个小贴士（Windows + PowerShell 必看）

1. **关于 `master` 和 `main`**：当前仓库默认主分支叫 `master`；很多公司或 GitHub 新建仓库默认叫 `main`。两者**仅仅是名字不同**，所有操作和概念完全一致。
2. **避免被默认编辑器 Vim 卡住**：当你执行 `git commit`（不带 `-m`）或 `git rebase -i` 时，Git 会自动打开编辑器。如果还没设置编辑器，Git 默认会打开新手最容易迷路的 Vim。建议先运行下面其中一条配置（二选一）：
   ```powershell
   # 如果你安装了 VS Code（最推荐）
   git config --global core.editor "code --wait"

   # 或者使用 Windows 自带记事本
   git config --global core.editor "notepad"
   ```
   > 万一不小心进入了 Vim（屏幕底部出现 `-- INSERT --` 或一堆波浪号）：
   > - 保存并退出：先按 `Esc` 键，再输入 `:wq`，按回车。
   > - 放弃操作直接退出：先按 `Esc` 键，再输入 `:q!`，按回车。
