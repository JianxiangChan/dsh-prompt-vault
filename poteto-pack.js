/**
 * 土豆姐（Lauren Tan，@poteto）提示词合集。
 *
 * 这是 Prompt Vault 的可选内置内容包，只包含普通可编辑文本，不执行任何指令。
 * 英文正文保留原作者措辞；仅把原帖的列表拆成可单独插入的模板。标为 pstack
 * 官方技能的条目取自 MIT 许可的 cursor/plugins 仓库 pstack/skills。
 *
 * 来源：
 * - https://x.com/poteto
 * - https://poteto.fyi/en/prompts/（公开帖逐字收录，2026-12-06 快照）
 * - https://github.com/cursor/plugins/tree/main/pstack
 */

export const POTETO_CATEGORY = { id: 'poteto', name: '土豆姐提示词', builtin: true }

export function createPotetoTemplates() {
  return [
    {
      id: 'builtin-poteto-restate-goal',
      title: '先复述目标，再动手',
      description: '土豆姐最常用的提示词：动手前让 AI 用自己的话复述你的目标和要解决的问题，尽早暴露理解偏差。她常先用语音随口讲十分钟，再补上这句。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '意图对齐', '复述目标', '通用'],
      favorite: false,
      builtin: true,
      content: "restate in your own words what you think my goals are and what the problem i'm trying to solve is",
    },
    {
      id: 'builtin-poteto-bro-plain',
      title: '/bro 说人话',
      description: '嫌 AI 黑话太多、回复太绕时用这句。它来自土豆姐 pstack 的官方 /bro 技能：不翻译，只把上一条消息重说得更简单、连贯、像人话。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', 'pstack', '/bro', '说人话', '表达'],
      favorite: false,
      builtin: true,
      content: 'Restate your last message. Stop using jargon and speak coherently. State it more simply and concisely, like one human talking to another.',
    },
    {
      id: 'builtin-poteto-bro-catch-up',
      title: '多线程追进度（/bro 展开版）',
      description: '原帖是 /bro catch me up…；这里把 pstack 的 /bro“说人话”指令一并展开，便于在 DSH 中直接插入。它让 AI 同步上次消息后的全部进展，并把待你拍板的事项压成执行摘要。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '/bro', '进度同步', '多任务', '决策'],
      favorite: false,
      builtin: true,
      content: 'Catch me up on everything since my last message, and if there are any action items for me give me enough context (exec summary) to make a call. Speak like one human talking to another: stop using jargon, speak coherently, and keep it simple and concise.',
    },
    {
      id: 'builtin-poteto-delusional-100x',
      title: '妄想式目标 · 提速 100 倍',
      description: '土豆姐的“妄想式提示词”之一：别只敢要小修小补，把性能目标夸张到 100 倍，逼 AI 跳出局部最优，寻找结构性解法。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '目标放大', '提示词技巧', '性能'],
      favorite: false,
      builtin: true,
      content: 'make this 100x faster',
    },
    {
      id: 'builtin-poteto-delusional-delete-half',
      title: '妄想式目标 · 不破功能删一半代码',
      description: '土豆姐的“妄想式提示词”之一：要求在不破坏任何功能的前提下删掉一半代码，用“删除”逼出真正的简化与架构重整。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '目标放大', '提示词技巧', '重构'],
      favorite: false,
      builtin: true,
      content: 'delete half the codebase without breaking anything',
    },
    {
      id: 'builtin-poteto-delusional-property-tests',
      title: '妄想式目标 · 修过的 Bug 变性质测试',
      description: '土豆姐的“妄想式提示词”之一：把修过的每个 bug 都变成可执行的性质测试（property test），让同类错误不再复发。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '目标放大', '提示词技巧', '测试'],
      favorite: false,
      builtin: true,
      content: "turn every bug we've ever fixed into a property test",
    },
    {
      id: 'builtin-poteto-delusional-invariants',
      title: '妄想式目标 · 找不变量并证明或反驳',
      description: '土豆姐的“妄想式提示词”之一：让 AI 找出所有隐式不变量，能形式化证明的就证明，否则给出反例。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '目标放大', '提示词技巧', '形式化验证'],
      favorite: false,
      builtin: true,
      content: 'find all implicit invariants, formally prove them or find counterexamples',
    },
    {
      id: 'builtin-poteto-lack-vocabulary',
      title: '说不清时，先向 AI 要词汇',
      description: '知道自己想要什么效果，却说不出专业名称时发这句。让 AI 先教你行业术语，再用准确的词把你的模糊需求重写清楚。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '词汇', '需求表达', '对齐'],
      favorite: false,
      builtin: true,
      content: 'i lack the vocabulary to describe what i want',
    },
    {
      id: 'builtin-poteto-vocabulary-list',
      title: '专业词汇清单：能想象才要得到',
      description: '土豆姐分享的 12 个高价值专业词汇，覆盖游戏手感、前端体验与并发验证。学新词，因为“你只能要求自己想象得到的东西”。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '词汇', '游戏手感', '前端体验', '形式化验证'],
      favorite: false,
      builtin: true,
      content: `learn new words. you can only ask for what you can imagine

• coyote time
• hitstop
• impact frame
• perceived latency
• optimistic UI
• graceful degradation
• progressive disclosure
• information scent
• liveness
• deadlock freedom
• linearizability
• vacuously true`,
    },
    {
      id: 'builtin-poteto-reframe',
      title: '/reframe 学会术语并重写需求',
      description: '土豆姐 pstack 官方技能：从你的文件与描述出发，给出 8–12 个按影响力排序的专业术语、真实案例与跨领域类比，再用新词重写需求。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', 'pstack', '官方技能', '/reframe', '词汇', '需求表达'],
      favorite: false,
      builtin: true,
      content: `Teach the operator the expert words for what they are building. Start from their own files, code and description, not a summary.

If their description could name more than one problem, first list the two or three problems it could be, each with the one term that names it and the sign that would tell it apart from the others. Then teach the words for the most likely one and say why you picked it.

1. Give 8 to 12 terms, ranked by how much each would change what gets built. For each, give the word and its meaning in one plain sentence, the part of their description it names, one real project, paper or system that uses it that way, with a link, and what it lets them ask an agent for.
2. Pick 2 or 3 neighboring fields that solved the same shape of problem under other names. For each, say what carries over, where the analogy breaks, and which terms come back.
3. Name what they didn't mention but should care about.
4. Rewrite their description with the new words.

Open every link and confirm it uses the term that way. Cut any citation you can't confirm. No padding.`,
    },
    {
      id: 'builtin-poteto-sharpen',
      title: '/sharpen 把任务做深不做大',
      description: '土豆姐 pstack 官方技能：先指出顶尖从业者会多做哪一步、从什么原始材料开始、用什么方法和工具、靠什么外部证据验证，再把提示词重写成更深的任务。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', 'pstack', '官方技能', '/sharpen', '深度', '重写需求'],
      favorite: false,
      builtin: true,
      content: `I want a deeper version of this task, not a bigger one. Before rewriting it, do four things:

1. Say what a top professional in this field would do here that I'm not asking for.
2. Name the rawest material they would start from instead of what has already been digested for me.
3. Name the specific methods and tools they would use.
4. Say what, other than you or me, would show the result is right.

Then rewrite my prompt to ask for exactly that.

Have the rewritten prompt ask the agent to prototype any choice an experiment can settle and recommend an option based on what it observed. Leave product or preference choices that no experiment can settle for me to make.`,
    },
    {
      id: 'builtin-poteto-be-empirical',
      title: '要实证：别只靠推理下结论',
      description: '土豆姐的“作弊码”：在提示词或验收条件里加入这两个短语，要求 AI 实际运行、测量并用结果证明，而不是只给听起来合理的说法。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '实证', '验证', '验收'],
      favorite: false,
      builtin: true,
      content: `be empirical
prove empirically`,
    },
    {
      id: 'builtin-poteto-prove-it-works',
      title: '给我真实输出，不要只给构建日志',
      description: '土豆姐 pstack 官方指南里的实操句：用“证明它确实有效”要求 AI 拿出真实运行结果，而不是编译通过或自述完成。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', 'pstack', '官方指南', '实证', '验收'],
      favorite: false,
      builtin: true,
      content: 'apply prove it works. show me the real output, not the build log.',
    },
    {
      id: 'builtin-poteto-fix-root-cause',
      title: '该修根因时，别只要最小补丁',
      description: '土豆姐的“小修补有害”：总要求最小、最快的改动，会让偷懒模式被下一个 AI 复制扩散。有时应明确要求修根因，哪怕改动更深入。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '根因修复', '代码质量', '重构'],
      favorite: false,
      builtin: true,
      content: 'sometimes you want it to fix the root cause instead even if it’s more invasive',
    },
    {
      id: 'builtin-poteto-audit-agent-text',
      title: '规则文档大扫除（四步审计）',
      description: '土豆姐刷屏的长提示词：盘点 AGENTS.md、Skills、Rules 等非结构化文本，把能强制的规则变成 lint、类型或测试，再做盲测消融，删掉不配占上下文的部分。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '上下文', '审计', 'Eval', 'AGENTS.md', '规则清理'],
      favorite: false,
      builtin: true,
      content: `Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.

1. Inventory: list every doc, rule, and skill file, its byte size, and classify each claim into:
   - Restates code or types (delete)
   - Mechanically enforceable (convert into a linter, compiler check, typed API, or test, then delete the prose)
   - Irreducible judgment call (candidate to keep, only if concise)

2. Prune and enforce: move enforceable rules into CI/lints/tests first, delete the dead prose, and shrink root instructions to only what automated checks cannot catch.

3. Run a blinded ablation eval before keeping any remaining instructions/skills:
   - Pick 1 to 2 representative real tasks from this repo with an objective rubric and stress tests.
   - Pre-register a prune rule before running (for example: drop the larger text set unless its median beats the smaller set by at least 2 points).
   - Run 3 fresh isolated replicates per condition on clean commits that differ ONLY in the text under test:
     - A: full current instructions/skills
     - B: domain-only instructions
     - C: minimal root instructions only (0 skills/extra docs)
   - Audit transcripts for leaks (verify which files were actually opened vs just sitting in the system prompt).
   - Grade blinded diffs + built artifacts only (strip branch names, SHAs, and notes) using a separate judge model + automated probe tests.

4. Report the scorecard, which docs/skills were never opened, where extra text hurt or helped, and delete everything that fails the pre-registered prune rule. Turn any recurring failure modes into tests or lints, not new prose.`,
    },
    {
      id: 'builtin-poteto-start-with-nothing',
      title: '心法：从零开始，让规则从失败里长出来',
      description: '给新手的反直觉建议：别急着装插件、技能或写 AGENTS.md，先裸跑观察失败模式；重复出错时再固化成技能、lint 或结构约束。',
      categoryId: POTETO_CATEGORY.id,
      tags: ['土豆姐', '心法', '方法论', 'Rules', 'Skills'],
      favorite: false,
      builtin: true,
      content: 'start with nothing. don’t download any plugins or skills. no AGENTS.md either. just prompt and observe the failure modes. codify them into skills when they repeat. even better, write lint rules or structure your codebase so certain mistakes are impossible.',
    },
  ]
}
