# 提示词模板库 · Prompt Vault

一个为 DeepSeek Harness Web 输入框打造的本地提示词模板插件。它不依赖任何第三方插件，直接使用当前 DSH `0.3.0-rc.2` 的输入框标准动作接口 `inputActions.captureInsertion()` / `inputActions.insertText()`，把模板作为**可继续编辑、未发送的草稿文本**插入当前输入框。

![Prompt Vault icon](assets/icon-512.png)

## 安装

从 npm 安装到 DSH 的 `web` profile（其他 profile 将 `web` 替换为实际名称）：

```powershell
dsh plugin --profile web add dsh-prompt-vault-plugin
```

安装后重启对应的 DSH profile 或刷新页面。插件要求 DeepSeek Harness `>=0.3.0-rc.2 <0.4.0-0`，会在输入框工具栏显示「模板」按钮。

也可以从源码安装：

```powershell
git clone https://github.com/JianxiangChan/dsh-prompt-vault.git
cd dsh-prompt-vault
dsh plugin --profile web add .
```

源码仓库：[JianxiangChan/dsh-prompt-vault](https://github.com/JianxiangChan/dsh-prompt-vault) · npm 包名：`dsh-prompt-vault-plugin`

## 功能

- **开箱即用的预定义模板**：首次打开包含 22 条中文模板，覆盖编程开发、写作表达、分析研究、学习成长、工作效率、创意策划、通用助手 7 个分类。
- **分类与查找**：按分类或收藏筛选，实时搜索标题、描述、标签和正文；可新建自定义分类，模板可归入任意分类。空的自定义分类可以删除，删除空分类不会丢失模板。
- **完整预览与选择**：左侧选择模板，右侧显示分类、标签、字符数和完整提示词；支持收藏。
- **插入当前输入框**：点击「插入到输入框」，模板插入到输入框当前光标或选区处，已有草稿、引用和附件保留，不自动发送。插入为一次独立撤销步骤，可继续编辑；插入后键盘焦点回到输入框，光标停在刚插入的文字之后，可以直接继续输入。
- **本地管理**：新建、编辑、复制、删除模板；编辑内置模板或删除内置模板的结果同样会持久化。所有写操作带修订号校验，另一个窗口先修改时会提示冲突并载入最新版本，不会静默覆盖。若冲突涉及你正在编辑的同一条模板，或它已在另一窗口被删除，插件会把你的修改保留为一条**新建草稿**而不是覆盖远端；再次保存即可另存为新模板。
- **本地持久化**：数据原子写入 `$DSH_HOME/data/prompt-vault/library.json`（未设置 `DSH_HOME` 时为 `~/.dsh/data/prompt-vault/library.json`），跨会话、重启保留，不上传。
- **无额外网络或模型调用**：只有浏览器与 DSH 本机宿主之间的读写请求，不调用模型，不向外部服务发送模板内容。
- **中英文界面**：界面文字跟随 DSH 语言设置；内置模板正文属于用户内容，不随界面语言变化。
- **主题适配**：样式只使用 DSH 主题变量，自动适配明暗主题；窄屏下切换为上下布局。

## 使用

1. 打开任意对话，在输入框中先输入已有草稿（可选）。
2. 点击输入框工具栏左侧的「模板」按钮，打开提示词模板库。
3. 在左侧选择分类，在中间搜索或点选模板，在右侧预览完整内容。
4. 点击「插入到输入框」。模板会插入到输入框光标或选区处，焦点回到输入框且光标位于插入内容之后；内容仍可继续编辑，尚未发送。
5. 按需修改后自行发送。

需要管理模板时：

- 「新建模板」或预览底部的「编辑」会在右侧打开表单；标题和正文为必填。
- 星形按钮用于收藏或取消收藏。
- 「复制」会生成一条不属于内置模板的副本，便于在保留原模板的同时改写。
- 删除需要连续点击两次确认。
- 分类栏底部的「新建分类」可添加最多 20 字的分类；自定义分类为空时可点击旁边的删除按钮。

## 结构

| 文件 | 作用 |
|---|---|
| `index.js` | Host 插件：校验数据、修订号并发控制、原子写文件，并通过仅所有者可访问的 WebServer 路由提供读写。 |
| `seed.js` | 内置预定义分类与模板。 |
| `client.js` | Client 插件：注册语言词典与输入框工具栏按钮，渲染模板库、预览、编辑表单，并调用输入框标准动作。 |
| `cordis.patch.yml` | Bundle patch，向 profile 插入 `prompt-vault` Host 行。 |
| `locale/en.json`、`locale/zh.json` | 插件管理器的显示标题和描述。 |
| `icon.svg`、`assets/icon-512.png` | 原创插件矢量图标与供插件目录使用的 512px 透明位图。 |
| `test/host.test.mjs`、`test/client-logic.test.mjs` | Host 数据校验、持久化、冲突与并发测试，以及 Client 冲突处理策略测试。 |

## 数据与限制

- 路由为 `GET/POST /prompt-vault/api/library`，需要 DSH 已验证连接且调用者为主人（owner）身份；其他身份收到 403。
- 修订号按 Host 进程保存；不同窗口共享同一 Host 数据。若模板库文件在磁盘上被手工改坏，插件会报读取失败并保留原文件，不会悄悄覆盖。
- 上限：500 条模板、50 个分类、单条正文 20,000 字符、标题 80 字符、描述 240 字符、12 个标签，每个标签 30 字符；整个请求不超过 4 MiB。
- 停用插件会隐藏「模板」按钮并停止路由，数据文件仍保留。卸载 bundle 不会删除数据文件。
- 模板不做 `{{变量}}` 自动替换；占位符会原样插入，供你在输入框中改写。

## 开发验证

```powershell
node --test test/*.test.mjs
node --check client.js
node --check index.js
```

兼容性在 `package.json` 的 `engines.dsh` 中声明为 `>=0.3.0-rc.2 <0.4.0-0`。

## 社区收录授权

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。
