# 第 3 关：远程协作与 PR / MR 标准工作流

**目标**：彻底打通公司里每天都在跑的标准协作流程——**拉取最新代码 → 开分支 → 推远端 → 提 PR / MR → 应对别人先 push 导致的推送被拒 → 合并与清理**。

---

## 核心概念先搞懂

- **`origin` 是什么？** 它是你本地仓库对“远程仓库地址”起的默认别名（通常指向 GitHub / GitLab 上的仓库）。
- **`git fetch` vs `git pull`**：
  - `git fetch`：**只下载远端最新历史到你本地的 `origin/*` 跟踪分支，绝不会改你当前正在写的代码**，非常安全。
  - `git pull`：相当于 `git fetch` + 自动合并到本地当前分支（默认 `merge`，推荐用 `git pull --rebase` 避免多余合并提交）。
- **PR（Pull Request） / MR（Merge Request）**：GitHub 叫 PR，GitLab 叫 MR，意思是“我写完了一个分支，请团队审查（Code Review）后批准合并进主分支”。

---

## Part A：本地无网双人协作实验室（模拟同事抢先 push）

不需要注册或联网，我们直接在**本项目外层目录**建一个“本地模拟远端仓库”和“同事的工作目录”，亲手制造一次入职后最常遇到的报错：`[rejected] master -> master (fetch first)`。

> ⚠️ **重要路径约定**：模拟远端和同事目录必须建在项目**外面**的 `..\learn-git-lab`，千万不要建在 `learn-git` 文件夹里面。

### 1. 搭建模拟远端与“同事”目录

在 PowerShell（当前位于 `C:\Users\Fish\orca\projects\learn-git`）中执行：

```powershell
# 1) 在上一级目录创建实验区，并初始化一个裸仓库（相当于公司服务器）
mkdir ..\learn-git-lab
git init --bare ..\learn-git-lab\remote.git

# 2) 为当前项目绑定远端地址，并首次推送 master
git remote add origin ..\learn-git-lab\remote.git
git remote -v
git push -u origin master

# 3) 模拟“同事”把代码克隆到另一个目录
git clone ..\learn-git-lab\remote.git ..\learn-git-lab\teammate
```

### 2. 让“同事”先改代码并抢先推上去

```powershell
# 进入同事目录并切过去操作（注意后面要 cd 回来）
Push-Location ..\learn-git-lab\teammate
git status
```

用编辑器打开 `..\learn-git-lab\teammate\src\changelog.md`，在末尾加一行：
```markdown
- [同事] 优化任务列表展示文案
```
保存后，在同事目录提交并推送到远端，然后返回自己的目录：
```powershell
git add src/changelog.md
git commit -m "docs: 同事补充更新日志"
git push origin master
Pop-Location
```
确认你现在已经回到 `learn-git` 目录（可以运行 `pwd` 确认）。

### 3. 在你自己这边改同一个文件，体验被服务器拒绝

现在假设你不知道同事已经推过代码了。打开你自己目录里的 `src/changelog.md`，也在末尾加一行：
```markdown
- [自己] 新增搜索功能说明
```
提交并尝试推送：
```powershell
git add src/changelog.md
git commit -m "docs: 补充搜索功能变更记录"
git push
```

- **应该看到什么**：Git 直接报错拒绝你：
  `! [rejected] master -> master (fetch first)`
  `error: failed to push some refs`
- **为什么？** 因为远端比你新，直接推会把同事的提交冲掉！新手此时千万不要乱用 `git push -f`。

### 4. 正确的处理姿势：`fetch` 看差异 → `pull --rebase` 整合 → 再 `push`

```powershell
# 1) 先把远端最新记录拉回来观察（不动你的代码）
git fetch origin
git log --oneline --graph --all -n 8

# 2) 使用 rebase 方式把远端同事的提交拉下来，再把你的提交叠到最上面
git pull --rebase origin master
```
此时大概率会在 `src/changelog.md` 发生冲突：
1. 打开 `src/changelog.md`，去掉 `<<<<<<<`、`=======`、`>>>>>>>` 标记，**把同事和你写的那两行都保留下来**并保存。
2. 继续完成 rebase 并再次推送：
   ```powershell
   git add src/changelog.md
   git rebase --continue
   git push
   ```
- **应该看到什么**：推送成功！再运行 `git log --oneline --graph --all -n 8`，历史是一条干干净净的直线。

### 5. 实验结束清理（为 Part B 接真实 GitHub 腾位置）

如果接下来你打算连接真实 GitHub，做完上面实验后先清理本地模拟远端：
```powershell
git remote remove origin
Remove-Item -Recurse -Force ..\learn-git-lab
```

---

## Part B：真实 GitHub PR 实战流程（强烈推荐走一遍）

如果你有 GitHub（或 Gitee / 公司 GitLab）账号，按下面步骤真实跑一圈，就和入职第一天一模一样了：

1. **创建远端空仓库并推送主分支**：
   - 在 GitHub 新建一个空白仓库（不要勾选自动创建 README 或 .gitignore，避免历史冲突），命名为 `learn-git`。
   - 绑定地址并推送（把 `<你的仓库URL>` 替换为你的 HTTPS 或 SSH 地址）：
     ```powershell
     git remote add origin <你的仓库URL>
     git push -u origin master
     ```
2. **开功能分支开发并推送到远端**：
   ```powershell
   git switch -c feat/pr-practice
   ```
   去修改 `src/changelog.md` 新增一条自己的练习记录，然后提交并推送这个分支：
   ```powershell
   git add src/changelog.md
   git commit -m "docs: 练习标准 PR 工作流"
   git push -u origin feat/pr-practice
   ```
3. **在网页端发起 PR 并完成合并**：
   - 打开 GitHub 仓库页面，点击提示条里的 **Compare & pull request**。
   - 填写标题和简要说明，点 **Create pull request**。
   - 点开 **Files changed** 标签页自己 Review 一遍代码。
   - 在网页端点击 **Squash and merge**（或 **Merge pull request**）完成合并，然后顺手点击 **Delete branch** 删掉远端已合并的分支。
4. **本地同步与大扫除（每天合并 PR 后的标准动作）**：
   ```powershell
   git switch master
   git pull origin master
   git fetch --prune
   git branch -d feat/pr-practice
   ```
   > `git fetch --prune`（或 `git fetch -p`）会自动清理本地缓存里那些“远端已经删掉、但本地还显示着 `origin/feat/...`”的僵尸分支。

---

## 关底验收清单

- [ ] 完整跑通 Part A：亲眼见过 `push` 被拒的报错，并用 `git fetch` + `git pull --rebase`（含解冲突）成功推送
- [ ] 清楚说出 `git fetch` 与 `git pull` 的区别
- [ ] （若做了 Part B）已经在 GitHub 完成至少 1 次从开分支推远端 → 提 PR → 合并 → 本地 `pull` + `fetch --prune` 清理的全流程

👉 做完后，发送 **“检查第 3 关”** 让我检查；接着进入第 4 关：[04-history-and-rebase.md](04-history-and-rebase.md)。
