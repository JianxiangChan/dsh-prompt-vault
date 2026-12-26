/**
 * Built-in library for Prompt Vault.
 *
 * These templates are ordinary editable data. The Host seeds them on first
 * use and never sends any of this text to a model by itself.
 */

import { POTETO_CATEGORY, createPotetoTemplates } from './poteto-pack.js'

export const LIBRARY_VERSION = 1
export const MAX_CATEGORIES = 50
export const MAX_TEMPLATES = 500
export const MAX_CATEGORY_NAME = 20
export const MAX_TITLE = 80
export const MAX_DESCRIPTION = 240
export const MAX_TAGS = 12
export const MAX_TAG_LENGTH = 30
export const MAX_CONTENT = 20_000
export const GENERAL_CATEGORY_ID = 'general'

export function createDefaultLibrary() {
  return {
    version: LIBRARY_VERSION,
    revision: 0,
    categories: [
      { id: 'dev', name: '编程开发', builtin: true },
      { id: 'writing', name: '写作表达', builtin: true },
      { id: 'analysis', name: '分析研究', builtin: true },
      { id: 'learning', name: '学习成长', builtin: true },
      { id: 'productivity', name: '工作效率', builtin: true },
      { id: 'creative', name: '创意策划', builtin: true },
      { id: 'general', name: '通用助手', builtin: true },
      { ...POTETO_CATEGORY },
    ],
    templates: [
      {
        id: 'builtin-dev-code-review',
        title: '代码审查',
        description: '从正确性、安全性和可维护性审查代码，给出真正可执行的修改建议。',
        categoryId: 'dev',
        tags: ['代码审查', '质量'],
        favorite: true,
        builtin: true,
        content: `你是一位经验丰富的资深工程师。请审查下面的代码，重点检查：
1. 正确性与边界条件；
2. 安全性与潜在漏洞；
3. 可读性与可维护性；
4. 性能与明显的资源浪费。

请按「严重程度｜位置｜问题｜修改建议」列出发现，优先指出真正重要的问题，不要挑剔无关风格。最后给出修改后的关键代码片段。

待审查代码：
{{在这里粘贴代码}}`,
      },
      {
        id: 'builtin-dev-debug',
        title: '系统化排错',
        description: '先定位根因，再给出最小修复与验证步骤。',
        categoryId: 'dev',
        tags: ['排错', '调试'],
        favorite: false,
        builtin: true,
        content: `请帮我系统化排查下面的问题：
- 现象：
- 复现步骤：
- 期望结果：
- 实际结果：
- 已尝试的方法：
- 相关日志或报错：
{{补充信息}}

请按「复现理解 → 可能原因排序 → 验证方法 → 根因 → 最小修复 → 回归检查」回答。信息不足时，先说明最需要补充的关键信息，不要直接猜测。`,
      },
      {
        id: 'builtin-dev-refactor',
        title: '重构方案',
        description: '在不改变外部行为的前提下，制定小步、可验证的重构计划。',
        categoryId: 'dev',
        tags: ['重构', '架构'],
        favorite: false,
        builtin: true,
        content: `请分析下面代码的结构问题，并在不改变外部行为的前提下提出重构方案。

请输出：
1. 当前设计的主要痛点；
2. 建议的目标结构与理由；
3. 分成可独立验证的小步骤，每步说明改动范围和验证方式；
4. 可能引入的风险与回滚思路；
5. 给出最关键的示例代码。

代码或模块说明：
{{在这里粘贴代码}}`,
      },
      {
        id: 'builtin-dev-tests',
        title: '补齐测试用例',
        description: '基于需求与实现，覆盖正常路径、边界条件和异常情况。',
        categoryId: 'dev',
        tags: ['测试', '质量'],
        favorite: false,
        builtin: true,
        content: `请为下面的功能或代码设计测试。

需求说明：{{需求}}
实现或接口：{{粘贴实现或接口}}

请覆盖：正常路径、边界条件、异常输入、状态变化与回归风险。用表格列出「用例名称｜前置条件｜输入或步骤｜预期结果｜优先级」，并使用我当前项目的测试框架给出最关键的测试代码。指出哪些行为当前无法验证。`,
      },
      {
        id: 'builtin-dev-explain',
        title: '代码讲解',
        description: '用从整体到局部的方式讲清一段陌生代码。',
        categoryId: 'dev',
        tags: ['代码阅读', '学习'],
        favorite: false,
        builtin: true,
        content: `请像带新人一样讲解下面这段代码：
1. 用两三句话说明它解决什么问题；
2. 按执行顺序梳理关键流程；
3. 标出最重要的数据结构、函数或设计模式；
4. 指出容易误解的细节和潜在坑点；
5. 最后给一个最小调用示例。

代码：
{{在这里粘贴代码}}`,
      },
      {
        id: 'builtin-writing-polish',
        title: '润色表达',
        description: '保留原意，让文字更清晰、自然、有说服力。',
        categoryId: 'writing',
        tags: ['润色', '文案'],
        favorite: true,
        builtin: true,
        content: `请帮我润色下面这段文字。保持原意和事实不变，让表达更清晰、自然、有条理。先指出原文最主要的三个表达问题，再给出润色后的完整版本；如果有明显的语气差异，可额外提供一个更简洁的版本。

目标读者与语气：{{例如：给同事的项目说明，专业但不生硬}}
原文：
{{在这里粘贴原文}}`,
      },
      {
        id: 'builtin-writing-outline',
        title: '生成文章提纲',
        description: '先搭结构再写作，输出层次清晰的文章框架。',
        categoryId: 'writing',
        tags: ['提纲', '写作'],
        favorite: false,
        builtin: true,
        content: `我要写一篇关于「{{主题}}」的文章，读者是「{{目标读者}}」，字数约 {{字数}}，发布场景是「{{场景}}」。

请先提出 2～3 个可能的切入角度，再推荐最适合的一个，并给出：
1. 一句话核心观点；
2. 吸引人的标题备选 5 个；
3. 分层提纲，每部分写明要点和可用的例子；
4. 开头与结尾的写法建议。`,
      },
      {
        id: 'builtin-writing-rewrite',
        title: '改写不同风格',
        description: '把同一内容改写成适合指定受众和平台的语气版本。',
        categoryId: 'writing',
        tags: ['改写', '风格'],
        favorite: false,
        builtin: true,
        content: `请把下面的内容改写成适合「{{目标读者或平台}}」的版本，语气要求是「{{例如：专业、轻松、简洁、有感染力}}」。

约束：
- 保留所有关键事实与数据；
- 去掉冗长、套话和重复表达；
- 开头尽快抓住注意力，结尾给出清晰的行动或结论；
- 输出改写后的完整正文，并简要说两个版本的差异。

原文：
{{在这里粘贴原文}}`,
      },
      {
        id: 'builtin-analysis-framework',
        title: '深度分析问题',
        description: '从现象、原因、影响到行动，形成结构化分析。',
        categoryId: 'analysis',
        tags: ['分析', '框架'],
        favorite: true,
        builtin: true,
        content: `请用结构化方法分析下面的问题：{{问题描述}}

请按以下框架输出：
1. 问题界定：真正要解决的是什么？有哪些关键假设？
2. 事实与信息缺口：已知什么，还需要确认什么？
3. 主要原因：用分层或分类方式列出，区分症状与根因；
4. 影响与风险；
5. 可选方案及各自利弊；
6. 推荐方案、下一步行动与衡量指标。`,
      },
      {
        id: 'builtin-analysis-compare',
        title: '方案对比决策',
        description: '把备选方案放到同一组标准下比较，并给出有条件的建议。',
        categoryId: 'analysis',
        tags: ['决策', '对比'],
        favorite: false,
        builtin: true,
        content: `我需要在以下方案中做选择：{{方案A}}、{{方案B}}，可能还有其他备选：{{其他}}。
背景与约束：{{时间、预算、人员、风险偏好等}}
最看重的目标：{{目标}}

请先补充合理的比较维度，用表格对比各方案的收益、成本、风险、实施难度和适用场景；再做敏感性分析——在什么情况下推荐会改变；最后给出明确建议和落地步骤。避免只罗列优缺点。`,
      },
      {
        id: 'builtin-analysis-requirements',
        title: '需求拆解与验收标准',
        description: '把模糊想法转成目标、范围和可验证的验收条款。',
        categoryId: 'analysis',
        tags: ['需求', '产品'],
        favorite: false,
        builtin: true,
        content: `请把下面的需求整理成清晰可执行的需求说明：{{原始需求}}
补充背景：{{目标用户、使用场景、限制条件}}

输出包括：
1. 背景与要解决的问题；
2. 目标用户与核心场景；
3. 功能范围（必须做 / 应该做 / 暂不做）；
4. 关键用户流程；
5. 可验证的验收标准（尽量量化）；
6. 待确认的问题与假设。`,
      },
      {
        id: 'builtin-analysis-data',
        title: '数据结论提炼',
        description: '从数据中区分事实、解释和待验证假设，提炼可行动结论。',
        categoryId: 'analysis',
        tags: ['数据', '洞察'],
        favorite: false,
        builtin: true,
        content: `下面是一组数据或指标，请帮我提炼可行动的结论。

数据：
{{粘贴数据或表格}}

业务背景：{{背景}}

请输出：
1. 最重要的 3～5 个发现，并引用具体数字；
2. 哪些是事实，哪些只是可能的解释；
3. 异常值或值得继续追问的地方；
4. 建议采取的下一步行动及需要补充的数据。
不要虚构未提供的数据。`,
      },
      {
        id: 'builtin-learning-feynman',
        title: '费曼式讲解',
        description: '用直觉、类比和由浅入深的结构真正讲懂一个概念。',
        categoryId: 'learning',
        tags: ['讲解', '理解'],
        favorite: false,
        builtin: true,
        content: `请用费曼学习法给我讲解「{{概念或主题}}」。

假设我只有该领域的基础常识。请先给出一句话直觉解释和一个生活类比，再逐步展开它的核心组成、工作过程、适用边界和常见误区。每讲完一个重要部分，用一个自测问题检验我是否理解。最后给出一张简单的知识结构图（文字版）和三个由易到难的练习。`,
      },
      {
        id: 'builtin-learning-plan',
        title: '学习路径规划',
        description: '按基础、目标和可用时间，制定可直接执行的学习路线。',
        categoryId: 'learning',
        tags: ['学习', '计划'],
        favorite: false,
        builtin: true,
        content: `我想在「{{可用时间}}」内学会「{{技能或知识}}」，目前我的基础是「{{现有水平}}」，最终希望做到「{{可验证的目标成果}}」。每周大约可投入 {{小时数}} 小时。

请为我设计学习路径：阶段划分、每阶段目标与关键概念、推荐练习与输出物、检验掌握程度的方法，以及常见误区和遇到瓶颈时的调整建议。计划要具体到可直接执行。`,
      },
      {
        id: 'builtin-productivity-meeting',
        title: '会议纪要整理',
        description: '把零散记录整理成结论、决策和可追踪的待办。',
        categoryId: 'productivity',
        tags: ['会议', '纪要'],
        favorite: false,
        builtin: true,
        content: `请把下面的会议记录整理成专业、可直接发送的会议纪要。

原始记录：
{{粘贴会议记录}}

请提炼：会议主题与背景、关键讨论点、已达成的结论或决策、待办事项表（事项｜负责人｜截止时间｜状态）、尚未解决的问题。原文没有明确的负责人或时间请标注「待确认」，不要编造。`,
      },
      {
        id: 'builtin-productivity-weekly',
        title: '周报生成',
        description: '把零散工作记录整理成有重点、有结果的周报。',
        categoryId: 'productivity',
        tags: ['周报', '汇报'],
        favorite: true,
        builtin: true,
        content: `请根据下面的工作记录帮我写一份周报。我的岗位是「{{岗位}}」，读者是「{{上级或团队}}」。

请按「本周重点成果 → 关键数据或证据 → 问题与风险 → 下周计划 → 需要协调支持」组织。突出结果、进展和价值，而不只是罗列做了哪些事；对记录中缺失的信息用「待补充」标出。语言简洁、条理清楚。

本周记录：
{{粘贴工作记录}}`,
      },
      {
        id: 'builtin-productivity-action-plan',
        title: '行动计划拆解',
        description: '把目标转成里程碑、任务、依赖和立即可做的下一步。',
        categoryId: 'productivity',
        tags: ['计划', '行动'],
        favorite: false,
        builtin: true,
        content: `请把目标「{{目标}}」拆解为可执行的行动计划。

约束条件：截止日期 {{日期}}，可用资源 {{资源}}，其他限制 {{限制}}。
请输出：明确的结果定义、关键里程碑、按优先级排列的任务清单（任务｜产出物｜预计耗时｜依赖）、先做的三件事、主要风险与应对措施，以及每周可以检查的进展指标。任务粒度控制在 1～2 天内可以完成。`,
      },
      {
        id: 'builtin-productivity-email',
        title: '邮件撰写',
        description: '快速写出目的明确、语气得体的职场邮件。',
        categoryId: 'productivity',
        tags: ['邮件', '沟通'],
        favorite: false,
        builtin: true,
        content: `请帮我写一封邮件。
收件人：{{收件人及关系}}
目的：{{希望对方了解什么或采取什么行动}}
关键信息：{{背景、时间、数据、约束等}}
语气：{{专业、友好、坚定、委婉等}}

要求主题明确，开头说明来意，正文简洁分段，有清晰的行动请求和截止时间。给出主题和正文，并在最后提供一版更简短或更正式的备选。`,
      },
      {
        id: 'builtin-creative-brainstorm',
        title: '创意发散与收敛',
        description: '先广开思路，再按标准筛选出值得验证的点子。',
        categoryId: 'creative',
        tags: ['创意', '头脑风暴'],
        favorite: false,
        builtin: true,
        content: `请围绕「{{主题或挑战}}」帮我做一次完整的创意头脑风暴。

背景与限制：{{目标用户、资源、禁忌、预算等}}
第一步：从至少 6 个不同角度提出 20 个点子，先不评判，每个用一句话说清。
第二步：按新颖性、可行性、用户价值、成本四个维度筛选，用表格比较前 5 名。
第三步：选出 3 个最值得验证的方向，分别说明核心假设、最小验证实验和成功标准。`,
      },
      {
        id: 'builtin-creative-story',
        title: '故事与文案构思',
        description: '为产品或主题找到冲突、角色和真正有记忆点的表达。',
        categoryId: 'creative',
        tags: ['故事', '文案'],
        favorite: false,
        builtin: true,
        content: `我想为「{{产品或主题}}」创作一个有记忆点的故事或文案。目标受众：{{受众}}；希望传达的核心感受：{{感受}}；使用场景：{{广告、演讲或社交媒体等}}。

请先给出 3 个差异明显的创意方向，每个包含：一句话核心概念、主角与冲突、情绪曲线、关键画面或金句。推荐其中一个，并写出完整成稿。避免空泛的形容词，多用具体细节。`,
      },
      {
        id: 'builtin-general-assistant',
        title: '通用任务助手',
        description: '把任何任务描述清楚，让 AI 先澄清再高质量完成。',
        categoryId: 'general',
        tags: ['通用', '起步'],
        favorite: false,
        builtin: true,
        content: `你是一位严谨、务实的协作助手。请帮助我完成下面的任务：

任务：{{具体想完成什么}}
背景：{{为什么要做、给谁看、有哪些约束}}
期望产出：{{格式、长度、详细程度}}
截止时间或优先级：{{可选}}

请先用自己的话复述任务目标和关键约束；如果缺少会显著影响结果的信息，最多提出 3 个关键问题。信息足够后直接给出完整成果，并标注任何需要我核实的内容。`,
      },
      {
        id: 'builtin-general-improve-prompt',
        title: '提示词优化',
        description: '把模糊需求改写成角色、目标、约束和输出都清晰的提示词。',
        categoryId: 'general',
        tags: ['提示词', '优化'],
        favorite: false,
        builtin: true,
        content: `请把我下面的粗略需求改写成一条更清晰、更可执行的提示词。

我的粗略需求：
{{粘贴你的需求}}

请先指出原需求中缺失或模糊的关键信息，再输出优化后的提示词，包含：角色与目标、必要背景、具体任务、约束与边界、输出格式、质量标准。保留我的真实意图，不要编造我没有提供的事实；若存在多种理解，列出你采用的假设。`,
      },
      ...createPotetoTemplates(),
    ],
  }
}
