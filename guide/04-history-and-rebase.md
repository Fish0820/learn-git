# 第 4 关：整理提交历史与精准同步

**目标**：从“能用 Git”进阶到“让同事爱看你的提交记录”。学会修补刚刚的提交、合并零碎草稿提交、变基同步主分支，以及精准摘取单个修复提交。

---

## 动手前再确认一次：默认编辑器

本关的 `git commit --amend` 和 `git rebase -i` 会打开文本编辑器。确认已设置好你熟悉的编辑器（如已设置可跳过）：
```powershell
git config --global core.editor "code --wait"
# 没装 VS Code 可改用：git config --global core.editor "notepad"
```
> 若意外打开了 Vim：按 `Esc` 后输入 `:wq` 回车保存退出；输入 `:q!` 回车直接放弃退出。

---

## 任务 4.1：`git commit --amend` —— 刚提交完就发现漏了东西

**场景**：刚敲完 `git commit`，发现 commit 标题写错字了，或者漏了一个文件没放进暂存区。

- **操作步骤**：
  1. 先切出一个练习分支：
     ```powershell
     git switch -c feat/amend-demo
     ```
  2. 修改 `src/changelog.md`，随便加上一行 `- 练习 amend 修补提交`，故意把提交信息写错：
     ```powershell
     git add src/changelog.md
     git commit -m "feat: 修补提交（写错了标题"
     ```
  3. 再修改一下 `src/config.json`（比如把 `"debug": false` 改成 `"debug": true`），然后把它**并入刚才那一次提交里，同时改正标题**：
     ```powershell
     git add src/config.json
     git commit --amend -m "chore: 演示使用 amend 补漏文件并修正提交说明"
     git log --oneline -n 3
     ```
- **应该看到什么**：`git log` 里**没有多出新提交**，而是直接更新了最新那一条提交的内容和标题（注意它的 commit hash 变了，所以 `--amend` 只适合**还没推送到公共分支**的提交）。

---

## 任务 4.2：`git rebase -i HEAD~3` —— 把 3 条碎提交压成 1 条干净记录

**场景**：开发一个功能时，本地经常会提交诸如 `wip`、`修个拼写`、`再试一下` 等零碎提交。提 PR 前用交互式变基（Interactive Rebase）合并整理，团队评审体验极佳。

- **操作步骤**：
  1. 先在 `feat/amend-demo` 上连续故意制造 3 次零碎提交（每次改一点 `src/app.js` 的注释或空行，或加一个小字段）：
     ```powershell
     # 第 1 次碎提交：在 src/app.js 末尾加一行注释 // step 1
     git add src/app.js
     git commit -m "wip: 开发第一步"

     # 第 2 次碎提交：在 src/app.js 末尾再加一行 // step 2
     git add src/app.js
     git commit -m "fix typo: 顺手改个注释"

     # 第 3 次碎提交：在 src/app.js 末尾再加一行 // step 3
     git add src/app.js
     git commit -m "test: 补充验证注释"
     ```
  2. 运行 `git log --oneline -n 5` 记下刚才这 3 条碎提交。
  3. 对最近 3 条提交执行交互式变基：
     ```powershell
     git rebase -i HEAD~3
     ```
  4. 编辑器会打开类似下面的列表（注意：**从上到下是由旧到新**）：
     ```text
     pick a1b2c3d wip: 开发第一步
     pick e4f5g6h fix typo: 顺手改个注释
     pick i7j8k9l test: 补充验证注释
     ```
  5. 把第 2 行和第 3 行开头的 `pick` 改成 `squash`（简写 `s`，会合并进上一条并让你重新写一条好标题；或者改成 `fixup` / `f`，直接合并且丢弃碎提交的标题）：
     ```text
     pick a1b2c3d wip: 开发第一步
     squash e4f5g6h fix typo: 顺手改个注释
     squash i7j8k9l test: 补充验证注释
     ```
  6. **保存并关闭编辑器**。随后会再次打开编辑器让你写最终整合后的提交信息，删掉旧文字，改成一条规范标题（例如 `feat: 完成演示模块并整理历史`），保存并关闭。
  7. 运行 `git log --oneline -n 5`：原本的 3 条碎提交已经变成 1 条了！

---

## 任务 4.3：`git rebase master` —— 同步主分支最新进展

**场景**：你在分支开发期间，主分支 `master` 又向前走了一步。用 `rebase` 可以把你的分支整体“搬家”到最新的 `master` 顶端，不产生多余的 Merge 线条。

- **操作步骤**：
  1. 切回 `master`，模拟主分支有新进展（改一下 `src/changelog.md` 新增一行并提交）：
     ```powershell
     git switch master
     # 修改 src/changelog.md 后执行：
     git add src/changelog.md
     git commit -m "docs: 主分支常规更新"
     ```
  2. 切回 `feat/amend-demo` 执行变基：
     ```powershell
     git switch feat/amend-demo
     git rebase master
     ```
  3. 查看历史图：
     ```powershell
     git log --oneline --graph --all -n 8
     ```
     你会看到 `feat/amend-demo` 的提交整齐地接在了最新 `master` 的正前方。
  4. 合回 `master` 并清理分支：
     ```powershell
     git switch master
     git merge feat/amend-demo
     git branch -d feat/amend-demo
     ```

---

## 任务 4.4：`git cherry-pick` —— 精准摘取单个救命提交

**场景**：某个实验分支上写了 5 个功能还没做好，但其中**第 2 个提交顺手修了一个关键 bug**，现在主分支急需这 1 个修复。绝不能整个分支 merge 过来，这时用 `cherry-pick`。

- **操作步骤**：
  1. 新建 `feat/big-feature` 分支，做两个无关的提交：
     ```powershell
     git switch -c feat/big-feature
     # 修改 src/app.js（例如加一句注释 // 功能A未完成）
     git add src/app.js
     git commit -m "feat: 正在开发大型功能（暂不发布）"

     # 再修改 src/config.json（把 "debug": true 改回 false）
     git add src/config.json
     git commit -m "fix: 关闭线上意外开启的 debug 开关"
     ```
  2. 运行 `git log --oneline -n 3`，复制 `"fix: 关闭线上意外开启的 debug 开关"` 前面那 7 位提交编号（例如 `c8a91d2`）。
  3. 切回 `master`，只把这 1 条修复摘过来：
     ```powershell
     git switch master
     git cherry-pick <这里换成你查到的7位编号>
     ```
  4. 检查 `git log --oneline -n 4`：只有那个 `fix:` 提交来到了 `master`，而那个未完成的大型功能还在 `feat/big-feature` 里，互不干扰！
  5. 最后用强删参数 `-D` 清理这个未合并的实验分支：
     ```powershell
     git branch -D feat/big-feature
     ```

---

## ⚠️ 必须刻在脑子里的两条铁律

1. **Rebase 黄金法则**：
   **绝对不要对已经推送到远端、且别人也在上面工作的公共分支（如 `master` / `main` / `develop`）执行 `rebase` 或 `--amend`！** 因为它们会改写提交编号（Hash），会导致同事的历史彻底分裂。只对自己私人的功能分支使用！
2. **用 `--force-with-lease` 代替 `-f`**：
   如果你在**自己的远程功能分支**上做完 `rebase -i` 需要重新推送，必须覆盖远端旧历史时，请使用：
   ```powershell
   git push --force-with-lease
   ```
   千万不要习惯性敲 `git push -f`！`--force-with-lease` 会在覆盖前先检查远端有没有别人新推上去的代码，如果有就会拒绝覆盖，防止误杀他人代码。

---

## 关底验收清单

- [ ] 学会用 `git commit --amend` 补漏或改标题
- [ ] 用 `git rebase -i HEAD~3` 成功合并过至少 3 条碎提交
- [ ] 用 `git cherry-pick <hash>` 精准摘取过单个提交到 `master`
- [ ] 牢记 Rebase 黄金法则与 `--force-with-lease`

👉 做完后，发送 **“检查第 4 关”**；接着进入最后一关：[05-undo-and-rescue.md](05-undo-and-rescue.md)。
