# Git 入职随身速查表

入职后忘掉参数时随时回来查，这一页覆盖工作 95% 的日常操作。

---

## 1. 每日开工与同步

```powershell
git status                          # 看当前所在分支和改动状态（最常用）
git switch master                   # 切回主分支（也可能是 main）
git pull --rebase origin master     # 拉取远端最新代码并整理为线性提交
git fetch --prune                   # 同步远端状态并清理远端已删除的旧分支缓存
```

## 2. 日常修改与提交

```powershell
git diff                            # 查看工作区未暂存的修改
git diff --staged                   # 查看已暂存（准备提交）的修改
git add <文件>                      # 把指定文件放入暂存区
git add -p <文件>                   # 按代码块交互式选择部分修改暂存
git commit -m "feat: 描述做了什么"  # 生成提交
git commit --amend                  # 修改刚刚的最后一次提交（未 push 前用）
```

## 3. 分支开发与暂存现场

```powershell
git branch -a                       # 查看本地和远端所有分支
git switch -c feat/my-task          # 从当前位置新建并切换到功能分支
git switch <分支名>                 # 切换分支
git merge <分支名>                  # 把指定分支合并到当前分支
git merge --abort                   # 合并冲突改乱了，立刻退出合并回到原样
git branch -d <分支名>              # 删除已合并的分支（安全）
git branch -D <分支名>              # 强制删除未合并的分支

git stash push -m "备注"            # 临时把没写完的改动存起来
git stash list                      # 查看暂存列表
git stash pop                       # 恢复最近一次暂存的改动并从列表移除
```

## 4. 远端推送与整理历史

```powershell
git push -u origin <分支名>         # 首次推送本地分支到远端并建立关联
git push                            # 后续直接推送
git push --force-with-lease         # rebase 自己分支后安全覆盖远端（禁止用 -f）

git rebase master                   # 把当前功能分支搬到最新 master 顶端
git rebase -i HEAD~3                # 交互式整理最近 3 次提交（squash / fixup）
git cherry-pick <hash>              # 把别的分支上的某一次提交精准摘过来
```

## 5. 撤销、救命与排错

```powershell
git restore <文件>                  # 丢弃工作区未暂存的修改（危险，不可恢复）
git restore --staged <文件>         # 取消 git add，保留文件里的修改
git reset --soft HEAD~1             # 撤回最后一次提交，代码留在暂存区
git reset --mixed HEAD~1            # 撤回最后一次提交，代码留在工作区
git reset --hard HEAD~1             # 撤回提交并清空全部修改（慎用）
git revert <hash>                   # 用一条新提交安全抵消公共分支上的旧提交

git reflog -n 20                    # 后悔药：查看 HEAD 移动记录，找回误删提交
git log --oneline --graph --all     # 查看图形化分支提交历史
git blame <文件>                    # 查看文件每一行是谁在哪次提交改的
git log -S "关键词" --oneline       # 查找某段代码何时被引入或删除
```

---

## Conventional Commits 常用前缀规范

| 前缀 | 含义 | 示例 |
| --- | --- | --- |
| `feat:` | 新增功能 | `feat: 新增任务关键词搜索` |
| `fix:` | 修复 Bug | `fix: 修复最大任务数为负数的问题` |
| `docs:` | 修改文档或注释 | `docs: 更新变更日志与使用说明` |
| `refactor:` | 重构代码（不改功能逻辑） | `refactor: 拆分任务统计辅助函数` |
| `chore:` | 构建、配置、依赖等杂项 | `chore: 添加 .gitignore 忽略日志` |
| `test:` | 新增或调整测试 | `test: 补充空任务列表边界验证` |

---

## 职场 Git 5 条铁律

1. **不动公共历史**：绝不对 `master` / `main` / `develop` 执行 `rebase`、`--amend` 或强推。
2. **敏感信息绝不入库**：API Key、密码、`.env`、本地配置第一时间放进 `.gitignore`。
3. **小步提交、先拉再推**：每天开工先同步最新主分支，一个提交只做一件清晰的小事。
4. **强推只用 `--force-with-lease`**：永远不用无保护的 `git push -f`。
5. **命令行 + IDE 结合**：命令行用来掌控原理与分支历史；日常看大片 diff 和手工解复杂冲突可以配合 VS Code / JetBrains 的可视界面提效。
