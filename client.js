/**
 * Prompt Vault — browser half.
 *
 * Hand-authored lazy ModuleLoader factory: no Harness Client package is
 * imported as a module. React comes from the shared module table; the dialog
 * renders in the root-scoped shell overlay instead of portaling across realms.
 */
window.__ModuleLoader__.load({
  id: 'dsh-prompt-vault-plugin',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const {
      Fragment,
      useEffect,
      useMemo,
      useRef,
      useState,
      useSyncExternalStore,
    } = React

    const NS = 'promptVault'
    const API = '/prompt-vault/api/library'
    const AI_API = '/prompt-vault/api/ai/organize'
    const TRANSFER_API = '/prompt-vault/api/transfer'
    const ALL = '__all__'
    const FAVORITES = '__favorites__'
    const GENERAL = 'general'
    const MAX_TITLE = 80
    const MAX_DESCRIPTION = 240
    const MAX_CATEGORY_NAME = 20
    const MAX_TAGS = 12
    const MAX_TAG_LENGTH = 30
    const MAX_CONTENT = 20000
    const MAX_CATEGORIES = 50
    const MAX_TEMPLATES = 500
    const MAX_AI_INPUT = 6000
    const MAX_BACKUP_BYTES = 32 * 1024 * 1024

    const DICT_ZH = {
      trigger: '模板',
      triggerTitle: '打开提示词模板库',
      dialogTitle: '提示词模板库',
      dialogSubtitle: '选择一条模板，一键插入到当前输入框',
      close: '关闭',
      searchPlaceholder: '搜索标题、描述、标签或正文…',
      searchLabel: '搜索模板',
      clearSearch: '清除搜索',
      templateListLabel: '模板列表',
      categories: '分类',
      all: '全部',
      favorites: '收藏',
      addCategory: '新建分类',
      categoryPlaceholder: '分类名称',
      categoryAdd: '添加',
      categoryCancel: '取消',
      categoryRemoveTitle: '删除空分类',
      categoryEmpty: '分类名称不能为空。',
      categoryTooLong: '分类名称最多 20 个字符。',
      categoryExists: '已存在同名分类。',
      categoryTooMany: '分类数量已达到上限。',
      categoryAddedNotice: '已添加分类「{name}」。',
      categoryRemovedNotice: '已删除分类「{name}」。',
      categoryNotEmpty: '只能删除空分类，请先将该分类中的模板移到其他分类。',
      newTemplate: '新建模板',
      loading: '正在读取模板库…',
      retry: '重试',
      loadError: '无法读取模板库：{message}',
      noTemplatesTitle: '还没有模板',
      noTemplatesHint: '点击「新建模板」，写下第一条可复用的提示词。',
      noResultsTitle: '没有找到匹配的模板',
      noResultsHint: '换个关键词，或切换到其他分类看看。',
      emptyCategoryTitle: '这个分类还没有模板',
      emptyCategoryHint: '点击「新建模板」，把第一条提示词放进这个分类。',
      emptyFavoritesTitle: '还没有收藏的模板',
      emptyFavoritesHint: '在预览右上角点击星标，把常用模板收藏到这里。',
      clearFilters: '清除筛选',
      selectHint: '从列表中选择一条模板查看完整预览',
      builtinBadge: '内置',
      toggleFavoriteAdd: '收藏模板',
      toggleFavoriteRemove: '取消收藏',
      contentPreviewLabel: '完整提示词',
      chars: '{count} 字符',
      edit: '编辑',
      duplicate: '复制',
      delete: '删除',
      confirmDelete: '确认删除',
      insert: '插入到输入框',
      insertHint: '插入到光标处，保留草稿与引用，不会自动发送',
      insertedToast: '已将「{title}」插入到输入框',
      insertFailed: '未插入：输入框当前不可编辑或状态已变化，请稍后重试。',
      newTemplateTitle: '新建模板',
      newTemplateHint: '写一条可复用的提示词，之后在任意会话中都能一键插入。',
      editTemplateTitle: '编辑模板',
      editTemplateHint: '修改会保存到本地模板库，并在所有会话中生效。',
      titleLabel: '标题',
      titlePlaceholder: '例如：代码审查',
      descriptionLabel: '简短描述',
      descriptionPlaceholder: '这条模板适合什么场景？',
      categoryLabel: '分类',
      tagsLabel: '标签',
      tagsPlaceholder: '用逗号分隔，例如：代码, 审查',
      contentFieldLabel: '提示词正文',
      contentPlaceholder: '写下完整的提示词内容，可以留空行分段…',
      optional: '选填',
      save: '保存',
      saving: '保存中…',
      cancel: '取消',
      validationTitle: '请填写模板标题。',
      validationContent: '请填写提示词正文。',
      validationTags: '最多添加 12 个标签。',
      validationTagLength: '每个标签最多 30 个字符。',
      savedNotice: '已保存「{title}」。',
      deletedNotice: '已删除「{title}」。',
      duplicatedNotice: '已复制为「{title}」。',
      copySuffix: '（副本）',
      conflictNotice: '模板库已在其他窗口更新，已载入最新内容，请检查后重试。',
      editConflictPreserved: '这条模板已在其他窗口被修改或删除。为保护双方内容，你的修改已保留为一条新建草稿，不会覆盖最新版本；请检查后再次保存。',
      saveNotApplied: '保存结果未包含这条模板，修改尚未生效，请重试。',
      saveFailed: '保存失败：{message}',
      unknownError: '未知错误',
      unsavedNotice: '有未保存的更改，请先保存或点击取消。',
      headerAiOpen: 'AI 润色添加',
      aiOpenTitle: '用 AI 润色并添加从网页复制的提示词',
      aiTitle: 'AI 润色并添加',
      aiSubtitle: '粘贴从网上复制的原始提示词，AI 会清理格式、润色内容，并自动分类和打标签。',
      aiPrivacy: '点击下方「AI 润色并添加」后，粘贴的原文、现有分类的名称和 ID 及整理指令会发送给你在 DSH 中配置的模型提供商。该提供商可能是第三方或云端服务，内容可能离开本机，调用也可能产生费用；如不希望内容离开本机，请不要提交。模板库中的其他内容不会发送。整理完成后会自动保存为一条新模板，之后可继续编辑或删除。',
      aiRawLabel: '原始提示词',
      aiRawPlaceholder: '在这里粘贴从网页复制的提示词。多余换行、导航文字、错乱的 Markdown 都没关系…',
      aiRawCount: '{count} / {max} 字符',
      aiAction: 'AI 润色并添加',
      aiGeneratingButton: 'AI 正在整理…',
      aiSavingButton: '正在保存…',
      aiRetrySave: '重试保存 AI 结果',
      aiGeneratingTitle: 'AI 正在润色并自动分类',
      aiGeneratingHint: '正在清理网页噪声、修复格式并推荐分类与标签，通常需要几秒钟。',
      aiSavingTitle: '正在保存到模板库',
      aiSavingHint: 'AI 已完成整理，正在写入本地模板库。',
      aiAddedNotice: 'AI 已整理并添加「{title}」。',
      aiValidationEmpty: '请先粘贴需要整理的提示词。',
      aiValidationTooLong: '内容过长，请缩短到 {max} 个字符以内再试。',
      aiBusyNotice: 'AI 正在处理当前内容。请等待完成，或点击「取消」中止本次调用并丢弃这次输入。',
      aiUnsavedNotice: '当前 AI 内容尚未添加为模板。请完成添加，或点击「取消」丢弃这次输入和已生成的 AI 结果。',
      aiDiscardResult: '丢弃 AI 结果',
      aiErrLimitReached: '模板数量已达到 500 条上限，请先删除一些模板，再使用 AI 添加。',
      aiErrNotConfigured: '未找到可用的默认模型。请先在 DSH 中配置并选择一个模型。',
      aiErrProvider: '模型调用失败：{message}',
      aiErrInvalidResponse: 'AI 返回的内容无法解析，请重试一次。',
      aiErrTruncated: 'AI 输出被截断，内容可能过长。请精简原文后重试。',
      aiErrTooLongOutput: 'AI 整理后的提示词超过长度上限，请精简原文后重试。',
      aiErrTimeout: 'AI 处理超时，请稍后重试。',
      aiErrNetwork: '无法连接到 DSH 宿主或模型请求被中断，请重试。',
      aiErrGeneric: 'AI 整理失败：{message}',
      aiFailedFallback: 'AI 整理失败，请稍后重试。',
      backupTitle: 'JSON 备份',
      backupImport: '导入备份',
      backupExport: '导出备份',
      backupImportTitle: '导入 JSON 备份，写入前先校验和预览',
      backupExportTitle: '将整个模板库导出为版本化 JSON 备份',
      backupExporting: '导出中…',
      exportedNotice: '已生成并请求下载 JSON 备份（{templates} 条模板、{categories} 个分类）。若出现保存对话框，请选择位置并确认保存。',
      exportFailed: '导出失败：{message}',
      importTitle: '导入 JSON 备份',
      importSubtitle: '选择从 Prompt Vault 导出的 JSON 备份。先校验格式、版本与内容，再显示合并或替换预览，只有你确认后才会写入。',
      importChooseFile: '选择 JSON 文件',
      importOrPaste: '也可以直接粘贴备份 JSON 内容',
      importPastePlaceholder: '在此粘贴 Prompt Vault 导出的 JSON 备份…',
      importValidate: '校验并生成预览',
      importFileHint: '仅接受本插件的 .json 备份，最大 32 MiB。打开文件和粘贴内容都不会自动写入模板库。',
      importReading: '正在读取文件…',
      importValidating: '正在校验格式、版本与内容…',
      importSaving: '正在写入模板库…',
      importCancel: '取消',
      importErrTooLarge: '文件过大，最大支持 32 MiB 的 JSON 备份。',
      importErrEmpty: '备份内容为空，请选择有效的 JSON 备份文件。',
      importErrJson: '格式错误：这不是有效的 JSON，文件可能已损坏或未完整保存。',
      importErrRead: '无法读取该文件：{message}',
      importErrInvalidFormat: '格式校验失败：这不是 Prompt Vault 的备份文件（format 标识或导出时间不正确）。',
      importErrInvalidVersion: '版本校验失败：备份的 formatVersion 缺失或不是有效的正整数。',
      importErrUnsupportedVersion: '版本不受支持：备份格式版本为 {found}，当前插件仅支持版本 {supported}。请升级 Prompt Vault 后再导入。',
      importErrInvalidContent: '内容校验失败：{detail}',
      importErrNetwork: '无法连接到 DSH 宿主，请确认插件正在运行后重试。',
      importErrFailed: '导入失败：{message}',
      importStaleNotice: '导入预览已过期：模板库在预览后被其他操作更新，本次没有写入。请重新点击「校验并生成预览」，核对最新数量与标题后再确认。',
      importPreviewTitle: '校验通过，请确认后再导入',
      importPreviewSubtitle: '当前尚未写入任何内容。请核对数量与标题，再选择导入方式并确认。',
      importExportedAt: '导出时间：{date}',
      importFileSource: '来源文件：{name}',
      importSourceSummary: '备份共含 {templates} 条模板（自定义 {custom} 条）、{categories} 个分类、{favorites} 条收藏。',
      importModeTitle: '选择导入方式',
      importModeMerge: '合并导入（推荐）',
      importModeMergeHint: '只新增当前不存在的模板和分类，不覆盖、不删除现有内容。已存在的相同 ID 条目保留本地版本，并在下方列出标题。',
      importModeReplace: '替换现有模板库',
      importModeReplaceHint: '用备份完整替换当前模板库，包括模板、自定义分类和收藏状态。现有内容会被覆盖，无法自动撤销。',
      importMergeSummary: '合并预览：将新增 {added} 条模板，已存在并保留 {present} 条',
      importMergeCategories: '分类：将新增 {added} 个，已存在 {present} 个',
      importMergeLimit: '另有 {count} 条模板因达到 {max} 条上限而跳过。',
      importReplaceSummary: '替换预览：将写入备份中的 {incoming} 条模板、{categories} 个分类，覆盖当前的 {current} 条模板。',
      importNewTemplates: '将新增的模板标题（{count}）',
      importPresentTemplates: '已存在、合并时保留本地内容（{count}）',
      importLimitTemplates: '超出容量而跳过（{count}）',
      importReplaceTemplates: '将写入的模板标题（{count}）',
      importNewCategories: '将新增的分类：{names}',
      importRemapTitle: '分类映射提示',
      importRemapMatched: '备份分类「{name}」与现有分类同名，相关新增模板将归入现有分类「{target}」。',
      importRemapConflict: '备份分类「{name}」与现有分类 ID 冲突但名称不同，相关新增模板将归入「{target}」。',
      importRemapCapacity: '分类数量已达上限，备份分类「{name}」无法新增，相关新增模板将归入「{target}」。',
      importRemapAffected: '受影响的新增模板：{titles}',
      importReplaceWarning: '确认后会先移除当前模板库，再写入备份中的内容。此操作无法自动撤销。',
      importConfirmMerge: '确认合并导入',
      importConfirmReplace: '确认替换导入',
      importConfirmedMergeNotice: '合并完成：新增 {added} 条模板、{categories} 个分类；已存在并保留 {present} 条模板。',
      importConfirmedReplaceNotice: '替换完成：已从备份恢复 {templates} 条模板、{categories} 个分类。',
      importReplayedNotice: '这次导入的结果已经在模板库中，本次没有重复写入或新增内容。',
      importBusyNotice: '正在校验或导入备份。请等待完成，或在校验阶段点击「取消」返回预览。',
      importUnsavedNotice: '导入尚未确认，模板库没有被修改。请选择方式并确认，或点击「取消」返回预览。',
      storageNote: '模板保存在本机，不会上传。',
    }

    const DICT_EN = {
      trigger: 'Templates',
      triggerTitle: 'Open prompt templates',
      dialogTitle: 'Prompt vault',
      dialogSubtitle: 'Pick a template and insert it into your message',
      close: 'Close',
      searchPlaceholder: 'Search title, description, tags, or content…',
      searchLabel: 'Search templates',
      clearSearch: 'Clear search',
      templateListLabel: 'Templates',
      categories: 'Categories',
      all: 'All',
      favorites: 'Favorites',
      addCategory: 'New category',
      categoryPlaceholder: 'Category name',
      categoryAdd: 'Add',
      categoryCancel: 'Cancel',
      categoryRemoveTitle: 'Delete empty category',
      categoryEmpty: 'A category name is required.',
      categoryTooLong: 'Category names can be up to 20 characters.',
      categoryExists: 'A category with that name already exists.',
      categoryTooMany: 'The category limit has been reached.',
      categoryAddedNotice: 'Category “{name}” added.',
      categoryRemovedNotice: 'Category “{name}” deleted.',
      categoryNotEmpty: 'Only empty categories can be deleted. Move their templates first.',
      newTemplate: 'New template',
      loading: 'Loading your prompt library…',
      retry: 'Retry',
      loadError: 'Could not load the prompt library: {message}',
      noTemplatesTitle: 'No templates yet',
      noTemplatesHint: 'Choose New template to write your first reusable prompt.',
      noResultsTitle: 'No matching templates',
      noResultsHint: 'Try another keyword or switch to a different category.',
      emptyCategoryTitle: 'This category is empty',
      emptyCategoryHint: 'Choose New template to add the first prompt to this category.',
      emptyFavoritesTitle: 'No favorites yet',
      emptyFavoritesHint: 'Use the star above a preview to keep prompts you use often.',
      clearFilters: 'Clear filters',
      selectHint: 'Select a template to see its full preview',
      builtinBadge: 'Built-in',
      toggleFavoriteAdd: 'Add to favorites',
      toggleFavoriteRemove: 'Remove from favorites',
      contentPreviewLabel: 'Full prompt',
      chars: '{count} chars',
      edit: 'Edit',
      duplicate: 'Duplicate',
      delete: 'Delete',
      confirmDelete: 'Confirm delete',
      insert: 'Insert into message',
      insertHint: 'Inserts at the caret, keeps your draft and references, never sends',
      insertedToast: 'Inserted “{title}” into the composer',
      insertFailed: 'Not inserted: the composer is not editable right now or its state changed. Try again.',
      newTemplateTitle: 'New template',
      newTemplateHint: 'Write a reusable prompt you can insert in any session.',
      editTemplateTitle: 'Edit template',
      editTemplateHint: 'Changes are saved locally and apply to every session.',
      titleLabel: 'Title',
      titlePlaceholder: 'e.g. Code review',
      descriptionLabel: 'Short description',
      descriptionPlaceholder: 'When should this template be used?',
      categoryLabel: 'Category',
      tagsLabel: 'Tags',
      tagsPlaceholder: 'Comma separated, e.g. code, review',
      contentFieldLabel: 'Prompt body',
      contentPlaceholder: 'Write the full prompt. Blank lines are preserved…',
      optional: 'Optional',
      save: 'Save',
      saving: 'Saving…',
      cancel: 'Cancel',
      validationTitle: 'Enter a template title.',
      validationContent: 'Enter the prompt body.',
      validationTags: 'Add at most 12 tags.',
      validationTagLength: 'Each tag can be up to 30 characters.',
      savedNotice: 'Saved “{title}”.',
      deletedNotice: 'Deleted “{title}”.',
      duplicatedNotice: 'Duplicated as “{title}”.',
      copySuffix: ' (copy)',
      conflictNotice: 'The prompt library changed in another window. The latest version is loaded; review and try again.',
      editConflictPreserved: 'This template was changed or deleted in another window. To protect both versions, your edits are kept as a new draft and the latest version is left untouched. Review and save again.',
      saveNotApplied: 'The save result did not include this template, so your changes are not live yet. Please try again.',
      saveFailed: 'Could not save: {message}',
      unknownError: 'Unknown error',
      unsavedNotice: 'You have unsaved changes. Save them or choose Cancel first.',
      headerAiOpen: 'Polish with AI',
      aiOpenTitle: 'Polish and add a prompt copied from the web with AI',
      aiTitle: 'Polish and add with AI',
      aiSubtitle: 'Paste a raw prompt copied from the web. AI cleans up the formatting, polishes it, and files it for you.',
      aiPrivacy: 'When you choose Polish and add with AI below, the pasted text, your existing category names and IDs, and the editing instructions are sent to the model provider configured in DSH. That provider may be a third-party or cloud service, so the text may leave this device and the call may be billable. Do not submit text you cannot share with that provider. Other library content is never sent. The organized result is saved as a new template automatically and can be edited or deleted afterwards.',
      aiRawLabel: 'Raw prompt',
      aiRawPlaceholder: 'Paste a prompt copied from a web page here. Extra line breaks, navigation text, or messy Markdown are fine…',
      aiRawCount: '{count} / {max} chars',
      aiAction: 'Polish and add with AI',
      aiGeneratingButton: 'AI is organizing…',
      aiSavingButton: 'Saving…',
      aiRetrySave: 'Retry saving AI result',
      aiGeneratingTitle: 'AI is polishing and categorizing',
      aiGeneratingHint: 'Cleaning web clutter, repairing formatting, and choosing a category and tags. This usually takes a few seconds.',
      aiSavingTitle: 'Saving to your prompt library',
      aiSavingHint: 'AI finished the draft. Writing it to your local library now.',
      aiAddedNotice: 'AI organized and added “{title}”.',
      aiValidationEmpty: 'Paste the prompt you want to organize first.',
      aiValidationTooLong: 'This is too long. Shorten it to at most {max} characters and try again.',
      aiBusyNotice: 'AI is still working on this text. Wait for it to finish, or choose Cancel to abort the call and discard this input.',
      aiUnsavedNotice: 'This AI content has not been added as a template. Finish adding it, or choose Cancel to discard this input and any generated AI result.',
      aiDiscardResult: 'Discard AI result',
      aiErrLimitReached: 'The library has reached its 500-template limit. Delete some templates before adding one with AI.',
      aiErrNotConfigured: 'No default model is available. Configure and select a model in DSH first.',
      aiErrProvider: 'Model call failed: {message}',
      aiErrInvalidResponse: 'AI returned something that could not be parsed. Please try again.',
      aiErrTruncated: 'AI output was truncated, likely because the text is too long. Shorten the source and try again.',
      aiErrTooLongOutput: 'The organized prompt exceeds the length limit. Shorten the source and try again.',
      aiErrTimeout: 'AI took too long to respond. Please try again later.',
      aiErrNetwork: 'Could not reach the DSH host or the model request was interrupted. Please try again.',
      aiErrGeneric: 'AI organization failed: {message}',
      aiFailedFallback: 'AI organization failed. Please try again.',
      backupTitle: 'JSON backup',
      backupImport: 'Import',
      backupExport: 'Export',
      backupImportTitle: 'Import a JSON backup with validation and a preview before anything is written',
      backupExportTitle: 'Export the entire prompt library as a versioned JSON backup',
      backupExporting: 'Exporting…',
      exportedNotice: 'A download of the JSON backup was requested ({templates} templates, {categories} categories). If a save dialog appears, choose a location and confirm to finish saving it.',
      exportFailed: 'Export failed: {message}',
      importTitle: 'Import JSON backup',
      importSubtitle: 'Choose a JSON backup exported from Prompt Vault. Its format, version, and content are validated first; nothing is written until you confirm the preview.',
      importChooseFile: 'Choose JSON file',
      importOrPaste: 'Or paste the backup JSON directly',
      importPastePlaceholder: 'Paste a JSON backup exported from Prompt Vault here…',
      importValidate: 'Validate and preview',
      importFileHint: 'Only .json backups from this plugin are accepted, up to 32 MiB. Choosing a file or pasting text never writes to your library automatically.',
      importReading: 'Reading file…',
      importValidating: 'Validating format, version, and content…',
      importSaving: 'Writing to your library…',
      importCancel: 'Cancel',
      importErrTooLarge: 'This file is too large. JSON backups can be at most 32 MiB.',
      importErrEmpty: 'The backup is empty. Choose a valid JSON backup.',
      importErrJson: 'Invalid format: this is not valid JSON. The file may be damaged or incompletely saved.',
      importErrRead: 'Could not read this file: {message}',
      importErrInvalidFormat: 'Format check failed: this is not a Prompt Vault backup (the format marker or export timestamp is missing or incorrect).',
      importErrInvalidVersion: 'Version check failed: formatVersion is missing or is not a positive integer.',
      importErrUnsupportedVersion: 'Unsupported version: this backup uses format version {found}, but this plugin supports only version {supported}. Upgrade Prompt Vault before importing it.',
      importErrInvalidContent: 'Content check failed: {detail}',
      importErrNetwork: 'Could not reach the DSH host. Make sure the plugin is running and try again.',
      importErrFailed: 'Import failed: {message}',
      importStaleNotice: 'This import preview is stale: the library changed after it was generated, so nothing was written. Choose Validate and preview again, then review the latest counts and titles before confirming.',
      importPreviewTitle: 'Validation passed — review before importing',
      importPreviewSubtitle: 'Nothing has been written yet. Check the counts and titles, then choose an import mode and confirm.',
      importExportedAt: 'Exported: {date}',
      importFileSource: 'Source file: {name}',
      importSourceSummary: 'The backup contains {templates} templates ({custom} custom), {categories} categories, and {favorites} favorites.',
      importModeTitle: 'Choose how to import',
      importModeMerge: 'Merge into library (recommended)',
      importModeMergeHint: 'Only adds missing templates and categories. Existing content is never overwritten or deleted. Entries with an ID already present keep the local version and are listed below by title.',
      importModeReplace: 'Replace the existing library',
      importModeReplaceHint: 'Replaces the entire library with the backup, including templates, custom categories, and favorites. Current content is overwritten and cannot be restored automatically.',
      importMergeSummary: 'Merge preview: {added} templates will be added; {present} already exist and will be kept',
      importMergeCategories: 'Categories: {added} will be added; {present} already exist',
      importMergeLimit: '{count} more templates will be skipped because the {max}-template limit would be reached.',
      importReplaceSummary: 'Replace preview: {incoming} templates and {categories} categories from the backup will replace the current {current} templates.',
      importNewTemplates: 'Templates to add ({count})',
      importPresentTemplates: 'Already present — local versions kept during merge ({count})',
      importLimitTemplates: 'Skipped at capacity ({count})',
      importReplaceTemplates: 'Templates that will be written ({count})',
      importNewCategories: 'New categories: {names}',
      importRemapTitle: 'Category mapping notice',
      importRemapMatched: 'Backup category “{name}” has the same name as an existing category, so affected new templates will use the existing category “{target}”.',
      importRemapConflict: 'Backup category “{name}” collides with an existing category ID but has a different name, so affected new templates will use “{target}”.',
      importRemapCapacity: 'The category limit has been reached, so backup category “{name}” cannot be added and affected new templates will use “{target}”.',
      importRemapAffected: 'Affected templates being added: {titles}',
      importReplaceWarning: 'Confirming removes the current library first and then writes the backup. This cannot be undone automatically.',
      importConfirmMerge: 'Confirm merge import',
      importConfirmReplace: 'Confirm replace import',
      importConfirmedMergeNotice: 'Merge complete: added {added} templates and {categories} categories; kept {present} existing templates.',
      importConfirmedReplaceNotice: 'Replace complete: restored {templates} templates and {categories} categories from the backup.',
      importReplayedNotice: 'This import was already present in the library, so nothing was written or added again.',
      importBusyNotice: 'The backup is being validated or imported. Wait for it to finish, or choose Cancel during validation to return to the preview.',
      importUnsavedNotice: 'The import has not been confirmed and the library is unchanged. Choose a mode and confirm, or choose Cancel to return to the preview.',
      storageNote: 'Stored locally on this device. Nothing is uploaded.',
    }

    function cx(...names) {
      return names.filter(Boolean).join(' ')
    }

    function messageOf(error, fallback) {
      if (error instanceof Error && error.message) return error.message
      if (typeof error === 'string' && error) return error
      return fallback
    }

    function charLength(value) {
      return Array.from(String(value)).length
    }

    function makeId(prefix) {
      if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
        return `${prefix}-${globalThis.crypto.randomUUID()}`
      }
      return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
    }

    function parseTags(text) {
      const result = []
      const seen = new Set()
      for (const raw of String(text).split(/[,，、\n]/u)) {
        const tag = raw.trim()
        if (!tag) continue
        const key = tag.toLocaleLowerCase()
        if (seen.has(key)) continue
        seen.add(key)
        result.push(tag)
      }
      return result
    }

    function sameTemplateFields(left, right) {
      if (!left || !right) return false
      return left.title === right.title
        && left.description === right.description
        && left.categoryId === right.categoryId
        && left.content === right.content
        && left.tags.length === right.tags.length
        && left.tags.every((tag, index) => tag === right.tags[index])
    }

    function shouldForkEditOnConflict(mode, before, remote) {
      if (mode !== 'edit') return false
      // Unrelated concurrent edits are safe to retry against the newer
      // revision. If this target itself changed or disappeared, never write
      // the stale draft over it: save the draft as a new template instead.
      return !(remote && before && sameTemplateFields(remote, before))
    }

    /**
     * Stable-id intent planners. A logical create/copy/category-add keeps one
     * pending id until it is confirmed or explicitly discarded, so a retry
     * after a lost response replays the same payload instead of appending a
     * duplicate. Each planner is pure; the component owns the pending refs.
     */
    function planCreateTemplateIntent({ pendingId, library, fields, generateId = makeId }) {
      const templates = Array.isArray(library?.templates) ? library.templates : []
      const pending = typeof pendingId === 'string' && pendingId !== ''
      const existing = pending ? templates.find(template => template.id === pendingId) : undefined
      if (existing) {
        if (sameTemplateFields(existing, fields)) {
          // The previous (apparently lost) attempt is already on disk.
          return { id: existing.id, alreadySaved: true, savedTemplate: existing, rotated: false }
        }
        // The pending id already belongs to a different version. Keep both
        // versions under distinct ids; never append a duplicate id.
        return { id: generateId('tpl'), alreadySaved: false, savedTemplate: null, rotated: true }
      }
      return {
        id: pending ? pendingId : generateId('tpl'),
        alreadySaved: false,
        savedTemplate: null,
        rotated: false,
      }
    }

    function duplicateTemplateTitle(sourceTitle, suffix) {
      const titleChars = Array.from(String(sourceTitle))
      const suffixText = String(suffix ?? '')
      return titleChars.length + charLength(suffixText) > MAX_TITLE
        ? titleChars.slice(0, Math.max(1, MAX_TITLE - charLength(suffixText))).join('') + suffixText
        : String(sourceTitle) + suffixText
    }

    function duplicateSourceSignature(source) {
      return JSON.stringify({
        id: source.id,
        title: source.title,
        description: source.description,
        categoryId: source.categoryId,
        tags: Array.isArray(source.tags) ? source.tags : [],
        content: source.content,
      })
    }

    function snapshotCopyTemplate(copy) {
      return { ...copy, tags: Array.isArray(copy.tags) ? copy.tags.slice() : [] }
    }

    function planDuplicateTemplateIntent({ pending, source, library, suffix, generateId = makeId }) {
      const sourceId = source.id
      const sourceSignature = duplicateSourceSignature(source)
      const templates = Array.isArray(library?.templates) ? library.templates : []
      const sameSource = pending
        && pending.sourceId === sourceId
        && pending.sourceSignature === sourceSignature
        && pending.copy
        && typeof pending.copy === 'object'
        && pending.copy.id === pending.id
      if (sameSource) {
        const existing = templates.find(template => template.id === pending.id)
        const copy = snapshotCopyTemplate(pending.copy)
        if (!existing) {
          // First attempt did not reach the library: retry the exact same copy.
          return {
            status: 'retry',
            id: pending.id,
            copy,
            savedTemplate: null,
            pending: { id: pending.id, sourceId, sourceSignature, copy: snapshotCopyTemplate(copy) },
          }
        }
        if (sameTemplateFields(existing, pending.copy)) {
          // The previous attempt is already on disk; do not add a second copy.
          return {
            status: 'already-saved',
            id: pending.id,
            copy,
            savedTemplate: existing,
            pending: { id: pending.id, sourceId, sourceSignature, copy: snapshotCopyTemplate(copy) },
          }
        }
        // Same id but different content: fall through to a fresh intent/id.
      }
      const id = generateId('tpl')
      const copy = {
        ...source,
        id,
        title: duplicateTemplateTitle(source.title, suffix),
        builtin: false,
        favorite: false,
        tags: Array.isArray(source.tags) ? source.tags.slice() : [],
      }
      return {
        status: 'new',
        id,
        copy,
        savedTemplate: null,
        pending: { id, sourceId, sourceSignature, copy: snapshotCopyTemplate(copy) },
      }
    }

    function planCategoryIntent({ pending, library, name, generateId = makeId }) {
      const categories = Array.isArray(library?.categories) ? library.categories : []
      const folded = name.toLocaleLowerCase()
      const sameName = categories.find(category => category.name.toLocaleLowerCase() === folded)
      if (pending && pending.name === name) {
        const sameId = categories.find(category => category.id === pending.id)
        if (sameId && sameId.name === name) {
          return { status: 'already-saved', id: sameId.id, category: sameId, pending: { id: sameId.id, name } }
        }
        if (sameName) return { status: 'exists', id: sameName.id, category: sameName, pending: null }
        if (!sameId) return { status: 'retry', id: pending.id, category: null, pending: { id: pending.id, name } }
        // The pending id is taken by a different category name; use a new id.
      }
      if (sameName) return { status: 'exists', id: sameName.id, category: sameName, pending: null }
      const id = generateId('custom')
      return { status: 'new', id, category: null, pending: { id, name } }
    }

    let graphemeSegmenter

    /** Count user-perceived characters, or return null when Intl cannot. */
    function countGraphemes(text) {
      try {
        if (typeof Intl === 'undefined' || typeof Intl.Segmenter !== 'function') return null
        if (!graphemeSegmenter) graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
        let count = 0
        for (const _segment of graphemeSegmenter.segment(text)) count += 1
        return count
      } catch {
        return null
      }
    }

    // Real DSH composer editor markers (dsh-client-ui-conversation 0.3.0-rc.5):
    // command chip, reference chip, quote block, plus any non-editable node.
    // The composer root itself is contenteditable="true", so it never matches.
    const COMPOSER_STRUCTURED_SELECTOR = '[data-composer-command],[data-composer-chip],[data-composer-quote],[contenteditable="false"]'

    /**
     * Positive plain-DOM check. Return true (treat as structured/unknown) when
     * the composer element is missing, disconnected, cannot be queried, or the
     * query throws or finds any structured node. Only a connected element
     * whose query succeeds with no match yields false.
     */
    function composerHasStructuredNodes(editor) {
      if (!editor || editor.isConnected !== true || typeof editor.querySelector !== 'function') return true
      try {
        return editor.querySelector(COMPOSER_STRUCTURED_SELECTOR) !== null
      } catch {
        return true
      }
    }

    /**
     * Plan where the composer caret should land after a template insertion.
     *
     * The host InputState.draft is a clipboard-text projection and TokenSpan is
     * in detect coordinates (each chip is one U+FFFC), so empty occurrences do
     * not prove a plain draft: command chips are not occurrences, claims live
     * in phase/claim, and quotes are not occurrences either. Require positive
     * evidence: phase exactly 'plain' (the host's normal editing phase; its
     * union also includes adjudicating/claimed/submitting/sending, all
     * rejected here), no claim, an empty occurrences array, a caller-verified DOM with no
     * structured nodes (hasStructuredNodes === false from
     * composerHasStructuredNodes on the live composer element), and the same
     * draft snapshot revision. In dsh-client-ui-conversation 0.3.0-rc.5 both
     * TokenSpan and InputState carry a required numeric draftRev
     * (captureInsertion returns { ...caretSpan(), draftRev: this.rev }), so a
     * span captured for an older draft must not be combined with a newer
     * InputState. Missing, non-safe-integer, negative or unequal revisions
     * fall back conservatively.
     *
     * Only then is the caret step count the number of grapheme clusters in the
     * updated prefix draft.slice(0, start) + inserted content, because
     * selection.modify('move', 'forward', 'character') advances by grapheme
     * cluster rather than UTF-16 code unit. Anything unproven (no input state,
     * non-plain/unknown phase, claim, occurrences, missing DOM, structured
     * nodes, malformed span, or no Segmenter) conservatively collapses to the
     * end of the composer instead of guessing how host markers map to DOM.
     */
    function computeInsertionTarget({ inputState, span, content, hasStructuredNodes } = {}) {
      const fallback = { offset: null, preferEnd: true }
      if (!inputState || !Array.isArray(inputState.occurrences) || inputState.occurrences.length !== 0) return fallback
      if (inputState.phase !== 'plain' || inputState.claim != null) return fallback
      if (hasStructuredNodes !== false) return fallback
      const draft = inputState.draft
      if (typeof draft !== 'string') return fallback
      if (!span || !Number.isInteger(span.start) || !Number.isInteger(span.end)) return fallback
      if (span.start < 0 || span.end < span.start || span.end > draft.length) return fallback
      if (!Number.isSafeInteger(inputState.draftRev) || !Number.isSafeInteger(span.draftRev)
        || inputState.draftRev < 0 || span.draftRev < 0 || inputState.draftRev !== span.draftRev) {
        return fallback
      }
      // At the very end of the draft (including a selection that reaches the
      // end), collapsing to the end is already the correct final caret.
      if (span.end === draft.length) return fallback
      const inserted = typeof content === 'string' ? content : ''
      const steps = countGraphemes(draft.slice(0, span.start) + inserted)
      if (!Number.isInteger(steps) || steps < 0) return fallback
      return { offset: steps, preferEnd: false }
    }

    /**
     * Return keyboard focus to the host composer and place the caret after the
     * inserted text. The host's InputActions intentionally expose insertion
     * but not focus, so this only manages the browser selection on the
     * contenteditable element the user was already editing.
     */
    function focusComposerAfterInsert(editor, target) {
      if (!editor || !editor.isConnected || typeof editor.focus !== 'function') return false
      editor.focus({ preventScroll: true })
      const selection = window.getSelection()
      if (!selection) return true
      const range = document.createRange()
      range.selectNodeContents(editor)
      const steps = target && !target.preferEnd && Number.isInteger(target.offset) && target.offset >= 0
        ? target.offset
        : null
      if (steps === null || typeof selection.modify !== 'function') {
        range.collapse(false)
        selection.removeAllRanges()
        selection.addRange(range)
        return true
      }
      range.collapse(true)
      selection.removeAllRanges()
      selection.addRange(range)
      for (let index = 0; index < steps; index += 1) selection.modify('move', 'forward', 'character')
      return true
    }

    function Svg({ size = 18, children, className, filled = false }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: filled ? 'currentColor' : 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
        className,
      }, children)
    }

    function IconBook(props) {
      return h(Svg, props,
        h('path', { d: 'M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v15H7a2.5 2.5 0 0 0-2.5 2.5v-15Z' }),
        h('path', { d: 'M4.5 20.5A2.5 2.5 0 0 1 7 18h12.5v3H7a2.5 2.5 0 0 1-2.5-2.5Z' }),
        h('path', { d: 'M8.5 7.5h6M8.5 11h4' }),
      )
    }

    function IconSearch(props) {
      return h(Svg, props,
        h('circle', { cx: 10.8, cy: 10.8, r: 6.8 }),
        h('path', { d: 'm16 16 4.2 4.2' }),
      )
    }

    function IconPlus(props) {
      return h(Svg, props, h('path', { d: 'M12 5v14M5 12h14' }))
    }

    function IconClose(props) {
      return h(Svg, props, h('path', { d: 'M6 6l12 12M18 6 6 18' }))
    }

    function IconCheck(props) {
      return h(Svg, props, h('path', { d: 'm5 12.5 4.5 4.5L19 7.5' }))
    }

    function IconStar({ filled = false, ...props }) {
      return h(Svg, { ...props, filled },
        h('path', { d: 'm12 3.4 2.65 5.37 5.93.86-4.29 4.18 1.01 5.91L12 16.94l-5.3 2.78 1.01-5.91-4.29-4.18 5.93-.86L12 3.4Z' }),
      )
    }

    function IconEdit(props) {
      return h(Svg, props,
        h('path', { d: 'M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3Z' }),
        h('path', { d: 'm13.5 8 3 3' }),
      )
    }

    function IconCopy(props) {
      return h(Svg, props,
        h('rect', { x: 8, y: 8, width: 12, height: 12, rx: 2.2 }),
        h('path', { d: 'M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2' }),
      )
    }

    function IconTrash(props) {
      return h(Svg, props,
        h('path', { d: 'M4 7h16M9.5 11v6M14.5 11v6' }),
        h('path', { d: 'm6.5 7 .8 12.1A2 2 0 0 0 9.3 21h5.4a2 2 0 0 0 2-1.9L17.5 7' }),
        h('path', { d: 'M9 7V4.5h6V7' }),
      )
    }

    function IconGrid(props) {
      return h(Svg, props,
        h('rect', { x: 4, y: 4, width: 6.5, height: 6.5, rx: 1.6 }),
        h('rect', { x: 13.5, y: 4, width: 6.5, height: 6.5, rx: 1.6 }),
        h('rect', { x: 4, y: 13.5, width: 6.5, height: 6.5, rx: 1.6 }),
        h('rect', { x: 13.5, y: 13.5, width: 6.5, height: 6.5, rx: 1.6 }),
      )
    }

    function IconFolder(props) {
      return h(Svg, props,
        h('path', { d: 'M3.5 7.5A2.5 2.5 0 0 1 6 5h3l2 2h7a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5v-10Z' }),
      )
    }

    function IconInsert(props) {
      return h(Svg, props,
        h('path', { d: 'M20 5v6a4 4 0 0 1-4 4H5' }),
        h('path', { d: 'm9 11-4 4 4 4' }),
      )
    }

    function IconAlert(props) {
      return h(Svg, props,
        h('path', { d: 'M12 3.8 2.9 19.5h18.2L12 3.8Z' }),
        h('path', { d: 'M12 10v4.2M12 17.1h.01' }),
      )
    }

    function IconInfo(props) {
      return h(Svg, props,
        h('circle', { cx: 12, cy: 12, r: 9 }),
        h('path', { d: 'M12 11v5.5M12 7.7h.01' }),
      )
    }

    function IconSparkles(props) {
      return h(Svg, props,
        h('path', { d: 'M10.5 3.5 12.4 8.6 17.5 10.5 12.4 12.4 10.5 17.5 8.6 12.4 3.5 10.5 8.6 8.6 10.5 3.5Z' }),
        h('path', { d: 'm18.5 13.5.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z' }),
      )
    }

    function IconDownload(props) {
      return h(Svg, props,
        h('path', { d: 'M12 4v11M7.5 10.5 12 15l4.5-4.5' }),
        h('path', { d: 'M5 20h14' }),
      )
    }

    function IconUpload(props) {
      return h(Svg, props,
        h('path', { d: 'M12 16V5M7.5 9.5 12 5l4.5 4.5' }),
        h('path', { d: 'M5 20h14' }),
      )
    }

    const CSS = `
.pv-trigger{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);color:var(--dsw-alias-brand-primary);font:inherit;font-size:12.5px;font-weight:600;line-height:1;white-space:nowrap;cursor:pointer;flex:0 0 auto;transition:background .15s ease,border-color .15s ease;}
.pv-trigger:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 17%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 38%,transparent);}
.pv-trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}
.pv-backdrop{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 16%,transparent);-webkit-backdrop-filter:blur(5px) brightness(.58);backdrop-filter:blur(5px) brightness(.58);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased;animation:pv-fade-in .15s ease-out;}
.pv-backdrop *,.pv-backdrop *::before,.pv-backdrop *::after{box-sizing:border-box;}
.pv-dialog{position:relative;display:flex;flex-direction:column;width:min(1060px,100%);height:min(720px,calc(100vh - 48px));height:min(720px,calc(100dvh - 48px));max-height:100%;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:20px;box-shadow:0 24px 64px color-mix(in srgb,var(--dsw-alias-bg-base) 78%,transparent),0 2px 8px color-mix(in srgb,var(--dsw-alias-bg-base) 42%,transparent);overflow:hidden;outline:none;animation:pv-dialog-in .18s cubic-bezier(.2,.8,.2,1);}
.pv-header{display:flex;align-items:center;gap:12px;padding:18px 22px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:0 0 auto;}
.pv-header-icon{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary);flex:0 0 auto;}
.pv-header-text{min-width:0;flex:1 1 auto;}
.pv-title{margin:0;font-size:17px;font-weight:650;line-height:1.3;letter-spacing:-.01em;color:var(--dsw-alias-label-primary);}
.pv-subtitle{margin:3px 0 0;font-size:12.5px;line-height:1.4;color:var(--dsw-alias-label-secondary);}
.pv-close{margin-left:auto;width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border-radius:9px;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;flex:0 0 auto;transition:background .15s ease,color .15s ease;}
.pv-close:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent);color:var(--dsw-alias-label-primary);}
.pv-close:disabled,.pv-cat:disabled,.pv-add-cat:disabled,.pv-cat-remove:disabled{opacity:.55;cursor:default;}
.pv-notice{display:flex;align-items:flex-start;gap:8px;align-self:center;max-width:calc(100% - 44px);margin:10px 22px 0;padding:9px 13px;border-radius:11px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);font-size:12.5px;font-weight:500;line-height:1.55;color:var(--dsw-alias-label-primary);flex:0 0 auto;animation:pv-notice-in .16s ease-out;}
.pv-notice svg{flex:0 0 auto;margin-top:2px;}
.pv-notice-success{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 32%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);}
.pv-notice-success svg{color:var(--dsw-alias-state-success-primary);}
.pv-notice-error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 34%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);}
.pv-notice-error svg{color:var(--dsw-alias-state-error-primary);}
.pv-notice-info{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,var(--dsw-alias-bg-layer-1));}
.pv-notice-info svg{color:var(--dsw-alias-brand-primary);}
.pv-body{display:grid;grid-template-columns:184px minmax(230px,.8fr) minmax(0,1.5fr);flex:1 1 auto;min-height:0;}
.pv-sidebar{display:flex;flex-direction:column;min-height:0;padding:16px 12px 14px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 3.5%,var(--dsw-alias-bg-layer-1));border-right:1px solid var(--dsw-alias-border-l1);}
.pv-sidebar-title{padding:0 8px 8px;font-size:11.5px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}
.pv-cat-list{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-height:0;overflow-y:auto;padding-bottom:4px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent) transparent;}
.pv-cat-row{display:flex;align-items:center;gap:2px;flex:0 0 auto;}
.pv-cat{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px;height:34px;padding:0 9px;border:0;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;font-weight:500;text-align:left;cursor:pointer;transition:background .12s ease,color .12s ease;}
.pv-cat:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-primary);}
.pv-cat-active,.pv-cat-active:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary);font-weight:650;}
.pv-cat-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pv-cat-count{flex:0 0 auto;font-size:11px;font-variant-numeric:tabular-nums;opacity:.72;}
.pv-cat-remove{width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;flex:0 0 auto;}
.pv-cat-remove:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent);color:var(--dsw-alias-state-error-primary);}
.pv-sidebar-footer{margin-top:10px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1);flex:0 0 auto;}
.pv-add-cat{width:100%;height:32px;display:flex;align-items:center;justify-content:center;gap:5px;border:1px dashed var(--dsw-alias-border-l2);border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12.5px;font-weight:500;cursor:pointer;transition:background .12s ease,color .12s ease;}
.pv-add-cat:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);}
.pv-add-cat-form{display:flex;flex-direction:column;gap:6px;}
.pv-add-cat-input{width:100%;height:32px;padding:0 9px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;outline:none;}
.pv-add-cat-input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.75;}
.pv-add-cat-input:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);}
.pv-add-cat-actions{display:flex;gap:6px;}
.pv-add-cat-actions .pv-btn{flex:1 1 0;padding:0 6px;}
.pv-backup{margin-top:10px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1);}
.pv-backup-title{padding:0 3px 6px;font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);}
.pv-backup-actions{display:flex;gap:6px;}
.pv-backup-btn{flex:1 1 0;min-width:0;height:30px;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:0 4px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;font-weight:550;line-height:1;white-space:nowrap;cursor:pointer;transition:background .12s ease,border-color .12s ease,color .12s ease;}
.pv-backup-btn:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,var(--dsw-alias-bg-base));}
.pv-backup-btn:disabled{opacity:.5;cursor:default;}
.pv-backup-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}
.pv-backup-btn span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pv-pane-locked{opacity:.6;pointer-events:none;user-select:none;}
.pv-list-pane{display:flex;flex-direction:column;min-width:0;min-height:0;border-right:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);}
.pv-list-toolbar{display:flex;align-items:center;gap:8px;padding:14px 12px 10px;flex:0 0 auto;}
.pv-search{position:relative;display:flex;align-items:center;flex:1 1 auto;min-width:0;}
.pv-search > svg{position:absolute;left:10px;color:var(--dsw-alias-label-secondary);pointer-events:none;z-index:1;}
.pv-search-input{width:100%;height:36px;padding:0 30px 0 32px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.2;outline:none;transition:border-color .15s ease,box-shadow .15s ease;}
.pv-search-input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.8;}
.pv-search-input:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 15%,transparent);}
.pv-search-input::-webkit-search-cancel-button,.pv-search-input::-webkit-search-decoration{-webkit-appearance:none;appearance:none;display:none;}
.pv-search-input:disabled{opacity:.55;cursor:default;}
.pv-search-clear{position:absolute;right:4px;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;}
.pv-search-clear:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary);}
.pv-list{flex:1 1 auto;min-height:0;overflow-y:auto;padding:2px 8px 12px;display:flex;flex-direction:column;gap:3px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent) transparent;}
.pv-card{appearance:none;width:100%;display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:10px 11px 10px 12px;border:1px solid transparent;border-radius:11px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;text-align:left;cursor:pointer;flex:0 0 auto;transition:background .12s ease,border-color .12s ease;}
.pv-card:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);}
.pv-card-selected,.pv-card-selected:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 36%,transparent);}
.pv-card:disabled{cursor:default;}
.pv-card-head{display:flex;align-items:center;gap:6px;min-width:0;}
.pv-card-title{flex:1 1 auto;min-width:0;font-size:13.5px;font-weight:600;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pv-card-selected .pv-card-title{font-weight:650;}
.pv-card-star{flex:0 0 auto;color:var(--dsw-alias-brand-primary);}
.pv-card-desc{margin:0;font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;}
.pv-card-meta{display:flex;align-items:center;gap:5px;font-size:11.5px;line-height:1.4;color:var(--dsw-alias-label-secondary);opacity:.9;white-space:nowrap;overflow:hidden;}
.pv-card-cat{overflow:hidden;text-overflow:ellipsis;}
.pv-card-dot{opacity:.55;}
.pv-preview{display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--dsw-alias-bg-layer-1);}
.pv-preview-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;padding:22px 24px 18px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent) transparent;}
.pv-preview-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;}
.pv-preview-intro{flex:1 1 auto;min-width:0;}
.pv-badges{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:9px;}
.pv-badge{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:999px;font-size:11.5px;font-weight:600;line-height:1;letter-spacing:.01em;}
.pv-badge-category{color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);}
.pv-badge-builtin{color:var(--dsw-alias-label-secondary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);}
.pv-preview-title{margin:0;font-size:21px;font-weight:660;line-height:1.35;letter-spacing:-.015em;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;}
.pv-preview-desc{margin:7px 0 0;font-size:13px;line-height:1.65;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.pv-icon-btn{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;flex:0 0 auto;transition:background .15s ease,color .15s ease,border-color .15s ease;}
.pv-icon-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent);color:var(--dsw-alias-label-primary);}
.pv-icon-btn:disabled{opacity:.5;cursor:default;}
.pv-fav-btn{border-color:var(--dsw-alias-border-l1);}
.pv-fav-on,.pv-fav-on:hover:not(:disabled){color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,transparent);}
.pv-preview-meta{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:13px;}
.pv-tags{display:flex;flex-wrap:wrap;gap:6px;min-width:0;}
.pv-tag{display:inline-flex;align-items:center;gap:2px;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);border:1px solid var(--dsw-alias-border-l1);font-size:11.5px;line-height:1.5;color:var(--dsw-alias-label-secondary);max-width:100%;overflow-wrap:anywhere;}
.pv-tag-hash{opacity:.55;}
.pv-char-count{margin-left:auto;font-size:11.5px;line-height:1.5;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums;}
.pv-content-label{margin:17px 0 8px;font-size:12px;font-weight:650;letter-spacing:.02em;color:var(--dsw-alias-label-secondary);}
.pv-content{margin:0;padding:15px 17px 17px;border:1px solid var(--dsw-alias-border-l1);border-radius:13px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13.5px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;tab-size:2;min-height:112px;}
.pv-preview-footer{display:flex;align-items:center;justify-content:space-between;gap:10px 12px;flex-wrap:wrap;padding:13px 22px;border-top:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-label-primary) 3%,var(--dsw-alias-bg-layer-1));flex:0 0 auto;}
.pv-action-group{display:flex;align-items:center;justify-content:flex-start;flex-wrap:wrap;gap:6px;flex:1 1 auto;min-width:0;}
.pv-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border:1px solid transparent;border-radius:9px;font:inherit;font-size:13px;font-weight:550;line-height:1;white-space:nowrap;cursor:pointer;flex:0 0 auto;transition:background .15s ease,border-color .15s ease,color .15s ease,opacity .15s ease;}
.pv-btn:disabled{opacity:.5;cursor:default;}
.pv-btn-primary{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);font-weight:650;}
.pv-btn-primary:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 86%,var(--dsw-alias-bg-base));}
.pv-btn-secondary{background:transparent;border-color:var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);}
.pv-btn-secondary:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent);border-color:var(--dsw-alias-border-l2);}
.pv-btn-danger{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary);}
.pv-btn-danger:hover:not(:disabled){color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent);}
.pv-btn-danger-solid,.pv-btn-danger-solid:hover:not(:disabled){background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-bg-base);border-color:transparent;font-weight:650;}
.pv-btn-sm{height:28px;padding:0 8px;border-radius:8px;font-size:12px;}
.pv-new-btn{height:36px;padding:0 11px;gap:5px;flex:0 0 auto;}
.pv-insert-group{display:flex;flex-direction:column;align-items:flex-end;gap:5px;min-width:0;max-width:100%;margin-left:auto;flex:0 0 auto;}
.pv-insert-hint{max-width:240px;font-size:11.5px;line-height:1.4;color:var(--dsw-alias-label-secondary);text-align:right;}
.pv-insert-btn{height:36px;padding:0 16px;border-radius:10px;font-size:13.5px;}
.pv-backdrop button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}
.pv-empty{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px 28px;gap:6px;min-height:0;overflow-y:auto;}
.pv-empty-icon{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);margin-bottom:6px;}
.pv-empty-title{font-size:15px;font-weight:650;color:var(--dsw-alias-label-primary);}
.pv-empty-text{margin:0 0 10px;font-size:12.5px;line-height:1.6;color:var(--dsw-alias-label-secondary);max-width:300px;}
.pv-editor{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;min-width:0;}
.pv-editor-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;padding:22px 24px 18px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent) transparent;}
.pv-editor-head{margin-bottom:14px;}
.pv-editor-title{margin:0;font-size:18px;font-weight:650;line-height:1.4;letter-spacing:-.01em;color:var(--dsw-alias-label-primary);}
.pv-editor-sub{margin:4px 0 0;font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-secondary);}
.pv-form-error{display:flex;align-items:flex-start;gap:7px;margin:0 0 12px;padding:9px 11px;border-radius:10px;color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 24%,transparent);font-size:12.5px;line-height:1.55;font-weight:500;}
.pv-form-error svg{flex:0 0 auto;margin-top:1px;}
.pv-form-error svg{color:var(--dsw-alias-state-error-primary);}
.pv-field{display:flex;flex-direction:column;gap:6px;margin-bottom:14px;min-width:0;}
.pv-field-grid{display:grid;grid-template-columns:minmax(120px,.75fr) minmax(0,1.25fr);gap:12px;}
.pv-field-label{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary);}
.pv-field-note,.pv-field-count{margin-left:auto;font-weight:400;font-size:11.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;}
.pv-input,.pv-select,.pv-textarea{width:100%;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13.5px;line-height:1.5;outline:none;transition:border-color .15s ease,box-shadow .15s ease;}
.pv-input,.pv-select{height:38px;padding:0 11px;}
.pv-input::placeholder,.pv-textarea::placeholder{color:var(--dsw-alias-label-secondary);opacity:.72;}
.pv-input:focus,.pv-select:focus,.pv-textarea:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 15%,transparent);}
.pv-select{cursor:pointer;}
.pv-textarea{resize:vertical;min-height:230px;padding:11px 13px;line-height:1.75;}
.pv-editor-footer{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:13px 22px;border-top:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-label-primary) 3%,var(--dsw-alias-bg-layer-1));flex:0 0 auto;}
.pv-ai-open-btn{height:32px;padding:0 11px;gap:6px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,transparent);border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent);color:var(--dsw-alias-label-primary);font-size:12.5px;font-weight:600;flex:0 0 auto;}
.pv-ai-open-btn svg{color:var(--dsw-alias-brand-primary);flex:0 0 auto;}
.pv-ai-open-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 38%,transparent);}
.pv-ai{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;min-width:0;background:var(--dsw-alias-bg-layer-1);}
.pv-ai-body{display:flex;flex:1 1 auto;min-height:0;min-width:0;}
.pv-ai-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;padding:22px 24px 18px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent) transparent;}
.pv-ai-scroll > *{width:100%;max-width:820px;margin-left:auto;margin-right:auto;}
.pv-ai-head{display:flex;flex-direction:column;gap:4px;margin-bottom:14px;}
.pv-ai-title-row{display:flex;align-items:center;gap:8px;}
.pv-ai-icon{width:28px;height:28px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);}
.pv-ai-privacy{display:flex;align-items:flex-start;gap:8px;margin-bottom:14px;padding:10px 12px;border-radius:11px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.6;}
.pv-ai-privacy svg{flex:0 0 auto;margin-top:3px;color:var(--dsw-alias-brand-primary);}
.pv-ai-field{display:flex;flex-direction:column;gap:7px;margin-bottom:12px;}
.pv-ai-textarea{min-height:270px;resize:vertical;}
.pv-ai-textarea[readonly]{opacity:.72;cursor:default;background:color-mix(in srgb,var(--dsw-alias-bg-base) 94%,var(--dsw-alias-label-primary));}
.pv-ai-progress{display:flex;align-items:flex-start;gap:11px;margin-top:4px;padding:12px 13px;border-radius:11px;border:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-label-primary) 3%,var(--dsw-alias-bg-layer-1));}
.pv-ai-progress .pv-spinner{width:20px;height:20px;border-width:2px;margin:1px 0 0;flex:0 0 auto;}
.pv-ai-progress strong{display:block;font-size:12.5px;font-weight:650;line-height:1.5;color:var(--dsw-alias-label-primary);}
.pv-ai-progress p{margin:2px 0 0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);}
.pv-ai-submit{gap:6px;}
.pv-ai-submit .pv-spinner{width:14px;height:14px;border-width:2px;margin:0;border-color:color-mix(in srgb,var(--dsw-alias-bg-base) 28%,transparent);border-top-color:var(--dsw-alias-bg-base);}
.pv-ai .pv-editor-footer{flex-wrap:wrap;row-gap:8px;}
.pv-import-body{display:flex;flex:1 1 auto;min-height:0;min-width:0;}
.pv-import{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;min-width:0;background:var(--dsw-alias-bg-layer-1);}
.pv-import-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;padding:22px 24px 18px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent) transparent;}
.pv-import-scroll > *{width:100%;max-width:820px;margin-left:auto;margin-right:auto;}
.pv-import-head{display:flex;flex-direction:column;gap:4px;margin-bottom:14px;}
.pv-file-input{display:none;}
.pv-import-pick{display:flex;flex-direction:column;gap:10px;}
.pv-import-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;width:100%;min-height:112px;padding:16px;border:1px dashed color-mix(in srgb,var(--dsw-alias-brand-primary) 38%,var(--dsw-alias-border-l2));border-radius:14px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,transparent);color:var(--dsw-alias-brand-primary);font:inherit;cursor:pointer;transition:background .15s ease,border-color .15s ease;}
.pv-import-drop:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 58%,transparent);}
.pv-import-drop:disabled{opacity:.72;cursor:default;}
.pv-import-drop-label{font-size:13.5px;font-weight:600;line-height:1.5;color:var(--dsw-alias-label-primary);}
.pv-import-drop-spinner{width:20px;height:20px;border-width:2px;margin:0;}
.pv-import-file{display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.55;overflow-wrap:anywhere;}
.pv-import-divider{display:flex;align-items:center;gap:10px;margin-top:3px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;}
.pv-import-divider::before,.pv-import-divider::after{content:"";height:1px;background:var(--dsw-alias-border-l1);flex:1 1 auto;}
.pv-import-textarea{min-height:160px;font-family:ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",monospace;font-size:12px;line-height:1.65;resize:vertical;}
.pv-import-textarea[readonly]{opacity:.72;cursor:default;background:color-mix(in srgb,var(--dsw-alias-bg-base) 94%,var(--dsw-alias-label-primary));}
.pv-import-pick .pv-ai-progress{margin-top:0;}
.pv-import-verified{display:flex;align-items:flex-start;gap:10px;margin-bottom:12px;padding:12px 13px;border-radius:12px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 32%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,var(--dsw-alias-bg-layer-1));}
.pv-import-verified:focus{outline:none;}
.pv-import-verified-icon{width:26px;height:26px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 14%,transparent);}
.pv-import-verified strong{display:block;font-size:13.5px;font-weight:650;line-height:1.5;color:var(--dsw-alias-label-primary);}
.pv-import-verified p{margin:3px 0 0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);}
.pv-import-source{display:flex;flex-wrap:wrap;gap:4px 12px;margin:10px 0 12px;color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.55;}
.pv-import-source p{flex:1 0 100%;margin:2px 0 0;color:var(--dsw-alias-label-primary);font-size:12.5px;line-height:1.6;}
.pv-import-modes{display:flex;flex-direction:column;gap:7px;min-width:0;margin:0 0 12px;padding:0;border:0;}
.pv-import-modes legend{padding:0;margin-bottom:7px;}
.pv-import-mode{display:flex;align-items:flex-start;gap:9px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1);cursor:pointer;transition:background .12s ease,border-color .12s ease;}
.pv-import-mode:hover{border-color:var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-label-primary) 3%,var(--dsw-alias-bg-layer-1));}
.pv-import-mode input[type="radio"]{width:15px;height:15px;margin:2px 0 0;flex:0 0 auto;accent-color:var(--dsw-alias-brand-primary);cursor:pointer;}
.pv-import-mode input[type="radio"]:disabled{cursor:default;}
.pv-import-mode-text{display:flex;flex-direction:column;gap:2px;min-width:0;}
.pv-import-mode-text strong{font-size:13px;font-weight:650;line-height:1.5;color:var(--dsw-alias-label-primary);}
.pv-import-mode-text span{font-size:12px;line-height:1.55;color:var(--dsw-alias-label-secondary);}
.pv-import-mode-active{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 42%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,var(--dsw-alias-bg-layer-1));}
.pv-import-mode-danger input[type="radio"]{accent-color:var(--dsw-alias-state-error-primary);}
.pv-import-mode-danger.pv-import-mode-active{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 48%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 6%,var(--dsw-alias-bg-layer-1));}
.pv-import-report{display:flex;flex-direction:column;gap:10px;margin-top:2px;padding:13px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 3%,var(--dsw-alias-bg-layer-1));}
.pv-import-report-danger{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 26%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 4%,var(--dsw-alias-bg-layer-1));}
.pv-import-counts{display:flex;flex-direction:column;gap:4px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.6;}
.pv-import-counts strong{font-weight:650;}
.pv-import-subcount{font-size:12px;color:var(--dsw-alias-label-secondary);}
.pv-import-new-cats{font-size:12px;color:var(--dsw-alias-brand-primary);overflow-wrap:anywhere;}
.pv-import-danger-text{font-size:12px;font-weight:550;color:var(--dsw-alias-state-error-primary);}
.pv-import-warning{display:flex;align-items:flex-start;gap:7px;padding:9px 11px;border-radius:10px;color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 25%,transparent);font-size:12px;line-height:1.55;}
.pv-import-warning svg{flex:0 0 auto;margin-top:2px;color:var(--dsw-alias-state-error-primary);}
.pv-import-remaps{display:flex;flex-direction:column;gap:4px;padding:9px 11px;border-radius:10px;color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent);font-size:12px;line-height:1.6;}
.pv-import-remaps-title{font-size:12px;font-weight:650;color:var(--dsw-alias-label-primary);}
.pv-import-remaps-list{display:flex;flex-direction:column;gap:3px;margin:0;padding-left:16px;color:var(--dsw-alias-label-secondary);}
.pv-import-remaps-list li{overflow-wrap:anywhere;}
.pv-import-remap-titles{display:block;color:var(--dsw-alias-label-primary);}
.pv-import-group{display:flex;flex-direction:column;gap:5px;min-width:0;}
.pv-import-group-title{margin:0;font-size:12px;font-weight:600;line-height:1.55;color:var(--dsw-alias-label-secondary);}
.pv-import-titles{display:flex;flex-direction:column;gap:3px;max-height:210px;margin:0;padding:0;list-style:none;overflow-y:auto;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent) transparent;}
.pv-import-titles li{position:relative;flex:0 0 auto;padding:5px 9px 5px 22px;border-radius:7px;font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;}
.pv-import-titles li::before{content:"";position:absolute;left:10px;top:11px;width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.7;}
.pv-import-tone-add li{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent);}
.pv-import-tone-add li::before{background:var(--dsw-alias-brand-primary);opacity:1;}
.pv-import-tone-present li{background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent);color:var(--dsw-alias-label-secondary);}
.pv-import-tone-skip li,.pv-import-tone-replace li{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent);}
.pv-import-tone-skip li::before,.pv-import-tone-replace li::before{background:var(--dsw-alias-state-error-primary);opacity:1;}
.pv-import-report .pv-ai-progress{margin-top:2px;}
.pv-import-footer{flex-wrap:wrap;row-gap:8px;}
.pv-import-confirm{gap:6px;}
.pv-import-confirm .pv-spinner{width:14px;height:14px;border-width:2px;margin:0;border-color:color-mix(in srgb,var(--dsw-alias-bg-base) 28%,transparent);border-top-color:var(--dsw-alias-bg-base);}
.pv-state{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:32px;text-align:center;min-height:220px;}
.pv-spinner{width:26px;height:26px;border-radius:50%;border:2.5px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent);border-top-color:var(--dsw-alias-brand-primary);animation:pv-spin .8s linear infinite;margin-bottom:4px;}
.pv-state-title{font-size:14.5px;font-weight:650;color:var(--dsw-alias-label-primary);}
.pv-state-text{margin:0;max-width:440px;font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}
.pv-toast{position:fixed;left:50%;bottom:32px;transform:translateX(-50%);z-index:2147483001;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 32px);padding:10px 16px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 8px 28px color-mix(in srgb,var(--dsw-alias-bg-base) 76%,transparent);font-family:inherit;font-size:13px;font-weight:550;line-height:1.45;animation:pv-toast-in .18s ease-out;}
    .pv-toast svg{flex:0 0 auto;color:var(--dsw-alias-state-success-primary);}
    .pv-toast span{overflow-wrap:anywhere;}
.pv-crash{position:fixed;left:50%;top:24px;transform:translateX(-50%);z-index:2147483002;display:flex;align-items:flex-start;gap:12px;max-width:min(620px,calc(100vw - 32px));padding:14px 16px;border-radius:14px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 38%,transparent);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 12px 36px color-mix(in srgb,var(--dsw-alias-bg-base) 78%,transparent);font-family:inherit;font-size:13px;line-height:1.6;}
    .pv-crash-text{min-width:0;overflow-wrap:anywhere;}
    .pv-crash strong{display:block;margin-bottom:2px;color:var(--dsw-alias-state-error-primary);}
@keyframes pv-spin{to{transform:rotate(360deg);}}
@keyframes pv-fade-in{from{opacity:0;}to{opacity:1;}}
@keyframes pv-dialog-in{from{opacity:0;transform:translateY(6px) scale(.985);}to{opacity:1;transform:none;}}
@keyframes pv-notice-in{from{opacity:0;transform:translateY(-3px);}to{opacity:1;transform:none;}}
@keyframes pv-toast-in{from{opacity:0;transform:translateX(-50%) translateY(6px);}to{opacity:1;transform:translateX(-50%) translateY(0);}}
@media (max-width:920px){
  .pv-body{grid-template-columns:160px minmax(215px,.82fr) minmax(0,1.2fr);}
  .pv-sidebar{padding-left:9px;padding-right:9px;}
  .pv-backup-btn{padding:0 3px;gap:0;}
  .pv-backup-btn svg{display:none;}
  .pv-preview-scroll{padding:18px 18px 16px;}
  .pv-preview-footer{padding:12px 16px;}
  .pv-insert-hint{display:none;}
}
@media (max-width:760px){
  .pv-backdrop{padding:8px;}
  .pv-dialog{width:100%;height:calc(100vh - 16px);height:calc(100dvh - 16px);max-height:none;border-radius:16px;}
  .pv-header{padding:13px 14px;gap:10px;}
  .pv-header-icon{width:34px;height:34px;border-radius:10px;}
  .pv-title{font-size:16px;}
  .pv-subtitle{font-size:11.5px;}
  .pv-notice{margin:8px 12px 0;padding:8px 11px;max-width:calc(100% - 24px);font-size:12px;}
  .pv-body{display:flex;flex-direction:column;}
  .pv-sidebar{flex:0 0 auto;padding:10px 12px;border-right:0;border-bottom:1px solid var(--dsw-alias-border-l1);}
  .pv-sidebar-title{display:none;}
  .pv-cat-list{flex-direction:row;flex:0 0 auto;overflow-x:auto;overflow-y:hidden;gap:5px;padding:0 0 2px;}
  .pv-cat-row{flex:0 0 auto;gap:0;}
  .pv-cat{flex:0 0 auto;height:30px;padding:0 10px;gap:6px;border-radius:999px;white-space:nowrap;}
  .pv-cat-name{flex:0 0 auto;overflow:visible;text-overflow:clip;}
  .pv-cat-remove{display:inline-flex;width:28px;height:28px;margin-left:-4px;flex:0 0 auto;}
  .pv-sidebar-footer{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;padding-top:0;border-top:0;}
  .pv-add-cat{width:auto;height:30px;padding:0 12px;border-radius:999px;margin:0;}
  .pv-backup{display:flex;align-items:center;gap:6px;margin-top:0;margin-left:auto;padding-top:0;border-top:0;}
  .pv-backup-title{display:none;}
  .pv-backup-actions{gap:6px;}
  .pv-backup-btn{flex:0 0 auto;height:30px;padding:0 10px;border-radius:999px;}
  .pv-add-cat-form{flex-direction:row;align-items:center;gap:6px;}
  .pv-add-cat-input{flex:1 1 auto;height:30px;}
  .pv-add-cat-actions{flex:0 0 auto;flex-wrap:nowrap;}
  .pv-add-cat-actions .pv-btn{height:30px;padding:0 9px;flex:0 0 auto;}
  .pv-list-pane{flex:0 1 auto;max-height:30%;min-height:112px;border-right:0;border-bottom:1px solid var(--dsw-alias-border-l1);}
  .pv-list-toolbar{padding:9px 11px 7px;}
  .pv-search-input,.pv-new-btn{height:34px;}
  .pv-list{padding:1px 7px 9px;}
  .pv-preview{flex:1 1 auto;min-height:0;}
  .pv-preview-scroll{padding:14px 15px 13px;}
  .pv-preview-title{font-size:18px;}
  .pv-preview-desc{font-size:12.5px;margin-top:5px;}
  .pv-preview-meta{margin-top:10px;}
  .pv-content-label{margin:12px 0 6px;}
  .pv-content{padding:12px 13px 14px;font-size:13px;line-height:1.7;min-height:88px;border-radius:11px;}
  .pv-preview-footer{padding:10px 13px;padding-bottom:max(10px,env(safe-area-inset-bottom));gap:8px;}
  .pv-btn{height:32px;padding:0 10px;font-size:12.5px;}
  .pv-btn-sm{height:28px;padding:0 8px;font-size:12px;}
  .pv-insert-btn{height:34px;padding:0 13px;font-size:13px;}
  .pv-action-group{gap:2px;flex:1 1 auto;}
  .pv-action-group .pv-btn{padding:0 8px;}
  .pv-editor-scroll{padding:16px 15px 14px;}
  .pv-editor-footer{padding:10px 13px;padding-bottom:max(10px,env(safe-area-inset-bottom));}
  .pv-textarea{min-height:180px;}
  .pv-ai-open-btn{height:30px;padding:0 9px;font-size:12px;}
  .pv-ai-scroll{padding:16px 15px 14px;}
  .pv-ai-privacy{padding:9px 10px;font-size:11.5px;}
  .pv-ai-textarea{min-height:200px;}
  .pv-import-scroll{padding:16px 15px 14px;}
  .pv-import-textarea{min-height:130px;}
  .pv-import-drop{min-height:96px;padding:13px;}
  .pv-import-mode{padding:9px 10px;}
  .pv-toast{bottom:20px;font-size:12.5px;padding:9px 14px;}
}
@media (max-width:420px){
  .pv-header{padding:11px 12px;}
  .pv-header-icon{display:none;}
  .pv-subtitle{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .pv-field-grid{grid-template-columns:1fr;gap:0;}
  .pv-new-btn{padding:0 9px;}
  .pv-insert-btn{padding:0 11px;}
}
@media (prefers-reduced-motion:reduce){
  .pv-backdrop,.pv-dialog,.pv-notice,.pv-toast{animation:none!important;}
  .pv-spinner{animation:none;}
}
`

    function useLocaleTick(subscribeLocale, localeRevision) {
      useSyncExternalStore(subscribeLocale, localeRevision, localeRevision)
    }

    /**
     * Confirmation is authorized against the preview snapshot. A cached
     * library revision can lag behind another window while the preview itself
     * was just validated against the newer snapshot, so both request fields
     * come from the candidate summary; the server still enforces the binding.
     */
    function importConfirmRequest(candidate, mode) {
      const previewRevision = candidate?.summary?.baseRevision
      return {
        expectedRevision: previewRevision,
        previewRevision,
        mode,
        document: candidate?.document,
      }
    }

    async function loadLibrary(signal) {
      const response = await fetch(API, {
        method: 'GET',
        headers: { accept: 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        signal,
      })
      let payload
      try {
        payload = await response.json()
      } catch {
        throw new Error(`HTTP ${response.status}`)
      }
      if (!response.ok || !payload || payload.ok !== true) {
        throw new Error(payload?.error?.message || `HTTP ${response.status}`)
      }
      return payload.library
    }

    async function writeLibrary(expectedRevision, library) {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({
          expectedRevision,
          library: { categories: library.categories, templates: library.templates },
        }),
      })
      let payload
      try {
        payload = await response.json()
      } catch {
        throw new Error(`HTTP ${response.status}`)
      }
      if (!payload || typeof payload !== 'object') throw new Error(`HTTP ${response.status}`)
      return { status: response.status, payload }
    }

    function aiRequestError(code, message) {
      const error = new Error(message || 'AI request failed')
      error.name = 'AiRequestError'
      error.code = code || 'ai-request-failed'
      return error
    }

    async function organizeWithAi(text, signal) {
      const response = await fetch(AI_API, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        signal,
        body: JSON.stringify({ text }),
      })
      let payload
      try {
        payload = await response.json()
      } catch {
        throw aiRequestError('ai-invalid-response', `HTTP ${response.status}`)
      }
      if (!response.ok || !payload || payload.ok !== true || !payload.result) {
        throw aiRequestError(payload?.error?.code || 'ai-request-failed', payload?.error?.message || `HTTP ${response.status}`)
      }
      return payload.result
    }

    function aiErrorMessage(error, t) {
      const code = error?.code
      if (code === 'invalid-input') return t('aiValidationEmpty')
      if (code === 'input-too-long' || code === 'payload-too-large') return t('aiValidationTooLong', { max: MAX_AI_INPUT })
      if (code === 'ai-not-configured') return t('aiErrNotConfigured')
      if (code === 'ai-provider-error') return t('aiErrProvider', { message: messageOf(error, t('aiFailedFallback')) })
      if (code === 'ai-invalid-response') return t('aiErrInvalidResponse')
      if (code === 'ai-output-truncated') return t('aiErrTruncated')
      if (code === 'ai-output-too-long') return t('aiErrTooLongOutput')
      if (code === 'ai-timeout') return t('aiErrTimeout')
      if (code === 'ai-request-failed' || code === 'ai-request-failed-network') return t('aiErrNetwork')
      if (error instanceof TypeError && !code) return t('aiErrNetwork')
      return t('aiErrGeneric', { message: messageOf(error, t('aiFailedFallback')) })
    }

    async function backupApi(body, signal) {
      const response = await fetch(TRANSFER_API, body === undefined ? {
        method: 'GET',
        headers: { accept: 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        signal,
      } : {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        signal,
        body: JSON.stringify(body),
      })
      let payload
      try {
        payload = await response.json()
      } catch {
        const error = new Error(`HTTP ${response.status}`)
        error.name = 'BackupRequestError'
        error.code = 'invalid-response'
        throw error
      }
      if (!response.ok || !payload || payload.ok !== true) {
        const error = new Error(payload?.error?.message || `HTTP ${response.status}`)
        error.name = 'BackupRequestError'
        error.code = payload?.error?.code || 'backup-request-failed'
        error.details = payload?.error?.details
        error.library = payload?.library
        error.status = response.status
        throw error
      }
      return payload
    }

    function importErrorMessage(error, t) {
      if (!error?.code) {
        if (error instanceof TypeError) return t('importErrNetwork')
        return t('importErrFailed', { message: messageOf(error, t('unknownError')) })
      }
      if (error.code === 'import-invalid-format') return t('importErrInvalidFormat')
      if (error.code === 'import-invalid-version') return t('importErrInvalidVersion')
      if (error.code === 'import-unsupported-version') {
        return t('importErrUnsupportedVersion', {
          found: error.details?.found ?? '?',
          supported: error.details?.supported ?? 1,
        })
      }
      if (error.code === 'import-invalid-content') {
        return t('importErrInvalidContent', { detail: messageOf(error, t('unknownError')) })
      }
      if (error.code === 'payload-too-large') return t('importErrTooLarge')
      if (error.code === 'conflict') return t('conflictNotice')
      if (error.code === 'invalid-response' || error.code === 'backup-request-failed') return t('importErrNetwork')
      return t('importErrFailed', { message: messageOf(error, t('unknownError')) })
    }

    function backupFileName(now = new Date()) {
      const pad = value => String(value).padStart(2, '0')
      return `prompt-vault-backup-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.json`
    }

    class PromptVaultBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }

      static getDerivedStateFromError(error) {
        return { error }
      }

      componentDidCatch(error, info) {
        console.error('[prompt-vault] interface error', error, info)
      }

      render() {
        if (!this.state.error) return this.props.children
        return h('div', { className: 'pv-crash', role: 'alert' },
          h('div', { className: 'pv-crash-text' },
            h('strong', null, this.props.title),
            h('span', null, messageOf(this.state.error, String(this.state.error))),
          ),
          h('button', {
            type: 'button',
            className: 'pv-btn pv-btn-secondary',
            onClick: this.props.onClose,
          }, this.props.closeLabel),
        )
      }
    }

    function PromptVaultLauncher({ inputActions, useInput, t, bridge, subscribeLocale, localeRevision }) {
      useLocaleTick(subscribeLocale, localeRevision)
      useSyncExternalStore(
        listener => bridge.subscribe(listener),
        () => bridge.getVersion(),
        () => bridge.getVersion(),
      )
      const inputState = useInput(state => state)
      const triggerRef = useRef(null)

      useEffect(() => {
        bridge.actions = inputActions
        return () => {
          if (bridge.actions === inputActions) {
            bridge.actions = null
            if (bridge.open) bridge.closeDialog(false)
          }
        }
      }, [bridge, inputActions])

      useEffect(() => {
        const remember = event => {
          const target = event.target
          if (target && target.nodeType === 1 && target.isContentEditable) bridge.composerEl = target
        }
        document.addEventListener('focusin', remember, true)
        const current = document.activeElement
        if (current && current.isContentEditable) bridge.composerEl = current
        return () => document.removeEventListener('focusin', remember, true)
      }, [bridge])

      return h(Fragment, null,
        h('style', { key: 'prompt-vault-style' }, CSS),
        h('button', {
          key: 'prompt-vault-trigger',
          ref: triggerRef,
          type: 'button',
          className: 'pv-trigger',
          title: t('triggerTitle'),
          'aria-label': t('triggerTitle'),
          'aria-haspopup': 'dialog',
          'aria-expanded': bridge.open,
          onClick: () => {
            if (bridge.open) return
            bridge.openDialog(inputActions, triggerRef.current, inputState)
          },
        }, h(IconBook, { size: 16 }), h('span', { className: 'pv-trigger-label' }, t('trigger'))),
      )
    }

    function PromptVaultOverlay({ t, bridge, subscribeLocale, localeRevision }) {
      useLocaleTick(subscribeLocale, localeRevision)
      useSyncExternalStore(
        listener => bridge.subscribe(listener),
        () => bridge.getVersion(),
        () => bridge.getVersion(),
      )

      useEffect(() => () => clearTimeout(bridge.toastTimer), [bridge])

      const close = () => bridge.closeDialog()
      const handleInserted = template => {
        bridge.showToast(t('insertedToast', { title: template.title }))
        const editor = bridge.composerEl
        if (editor && editor.isConnected && typeof editor.focus === 'function') {
          bridge.closeDialog(false)
          requestAnimationFrame(() => {
            try {
              focusComposerAfterInsert(editor, bridge.insertionTarget)
            } finally {
              bridge.insertionTarget = null
            }
          })
        } else {
          bridge.closeDialog()
        }
      }

      return h(Fragment, null,
        h('style', { key: 'prompt-vault-overlay-style' }, CSS),
        bridge.open ? h(PromptVaultBoundary, {
          key: 'prompt-vault-boundary',
          title: t('dialogTitle'),
          closeLabel: t('close'),
          onClose: close,
        }, h(PromptVaultDialog, {
          key: 'prompt-vault-dialog',
          bridge,
          inputActions: bridge.actions,
          onClose: close,
          onInserted: handleInserted,
          t,
          subscribeLocale,
          localeRevision,
        })) : null,
        bridge.toast ? h('div', {
          key: 'prompt-vault-toast',
          className: 'pv-toast',
          role: 'status',
          'aria-live': 'polite',
        }, h(IconCheck, { size: 16 }), h('span', null, bridge.toast)) : null,
      )
    }

    function PromptVaultDialog({ bridge, inputActions, onClose, onInserted, t, subscribeLocale, localeRevision }) {
      useLocaleTick(subscribeLocale, localeRevision)

      const [library, setLibrary] = useState(null)
      const [loadState, setLoadState] = useState('loading')
      const [loadError, setLoadError] = useState('')
      const [reloadToken, setReloadToken] = useState(0)
      const [selectedId, setSelectedId] = useState(null)
      const [activeFilter, setActiveFilter] = useState(ALL)
      const [query, setQuery] = useState('')
      const [confirmDelete, setConfirmDelete] = useState(false)
      const [notice, setNotice] = useState(null)
      const [saving, setSaving] = useState(false)
      const savingRef = useRef(false)

      const [mode, setMode] = useState('preview')
      const [editingId, setEditingId] = useState(null)
      const [form, setForm] = useState(null)
      const [formError, setFormError] = useState('')
      const [dirty, setDirty] = useState(false)

      const [addingCategory, setAddingCategory] = useState(false)
      const [categoryDraft, setCategoryDraft] = useState('')
      const [aiRaw, setAiRaw] = useState('')
      const [aiResult, setAiResult] = useState(null)
      const [aiStage, setAiStage] = useState(null)
      const [aiError, setAiError] = useState('')
      const [exporting, setExporting] = useState(false)
      const [importText, setImportText] = useState('')
      const [importFileName, setImportFileName] = useState('')
      const [importStage, setImportStage] = useState(null)
      const [importError, setImportError] = useState('')
      const [importCandidate, setImportCandidate] = useState(null)
      const [importMode, setImportMode] = useState('merge')

      const dialogRef = useRef(null)
      const searchRef = useRef(null)
      const titleRef = useRef(null)
      const contentRef = useRef(null)
      const categoryInputRef = useRef(null)
      const addCategoryRef = useRef(null)
      const tagsRef = useRef(null)
      const retryRef = useRef(null)
      const aiInputRef = useRef(null)
      const aiAbortRef = useRef(null)
      const aiBusyRef = useRef(false)
      const aiDraftIdRef = useRef(null)
      // Pending stable-id intents for create / duplicate / new category.
      const createIntentRef = useRef(null)
      const copyIntentRef = useRef(null)
      const categoryIntentRef = useRef(null)
      const exportingRef = useRef(false)
      const importAbortRef = useRef(null)
      const importBusyRef = useRef(false)
      const fileInputRef = useRef(null)
      const importChooseRef = useRef(null)
      const importPasteRef = useRef(null)
      const importConfirmRef = useRef(null)
      const importCancelRef = useRef(null)
      const importPreviewRef = useRef(null)

      useEffect(() => {
        const controller = new AbortController()
        let active = true
        setLoadState('loading')
        setLoadError('')
        loadLibrary(controller.signal).then(next => {
          if (!active) return
          setLibrary(next)
          setLoadState('ready')
        }).catch(error => {
          if (!active || error?.name === 'AbortError') return
          setLoadError(messageOf(error, t('unknownError')))
          setLoadState('error')
        })
        return () => {
          active = false
          controller.abort()
        }
      }, [reloadToken, t])

      useEffect(() => {
        const frame = requestAnimationFrame(() => {
          if (dialogRef.current) dialogRef.current.focus({ preventScroll: true })
        })
        return () => cancelAnimationFrame(frame)
      }, [])

      useEffect(() => {
        const previous = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => { document.body.style.overflow = previous }
      }, [])

      useEffect(() => () => {
        aiAbortRef.current?.abort()
        importAbortRef.current?.abort()
      }, [])

      useEffect(() => {
        if (loadState !== 'ready') return undefined
        const frame = requestAnimationFrame(() => {
          if (mode === 'preview' && searchRef.current) searchRef.current.focus({ preventScroll: true })
        })
        return () => cancelAnimationFrame(frame)
      }, [loadState])

      useEffect(() => {
        if (!notice || notice.kind !== 'success') return undefined
        const timer = setTimeout(() => {
          setNotice(current => (current === notice ? null : current))
        }, 5200)
        return () => clearTimeout(timer)
      }, [notice])

      // Listen at the document capture phase so Escape and the focus trap keep
      // working even when an action removed the button that held focus.
      useEffect(() => {
        const onKeyDown = event => {
          if (event.key === 'Escape' && event.target === categoryInputRef.current) return
          if (event.key === 'Escape' || event.key === 'Tab') handleKeyDown(event)
        }
        document.addEventListener('keydown', onKeyDown, true)
        return () => document.removeEventListener('keydown', onKeyDown, true)
      })

      useEffect(() => {
        const frame = requestAnimationFrame(() => {
          const root = dialogRef.current
          const activeElement = document.activeElement
          if (!root || (activeElement && activeElement !== root && root.contains(activeElement))) return
          const target = loadState === 'error'
            ? retryRef.current
            : mode === 'preview' ? searchRef.current : mode === 'ai' ? aiInputRef.current : titleRef.current
          if (target) target.focus({ preventScroll: true })
          else root.focus({ preventScroll: true })
        })
        return () => cancelAnimationFrame(frame)
      }, [library, mode, notice, loadState])

      useEffect(() => {
        if (mode !== 'ai') return undefined
        const frame = requestAnimationFrame(() => {
          const root = dialogRef.current
          if (!root) return
          const activeElement = document.activeElement
          const lost = !activeElement || activeElement === document.body
            || activeElement === root || activeElement.disabled === true
            || !root.contains(activeElement)
          if ((aiStage !== null || aiError) && lost && aiInputRef.current) {
            aiInputRef.current.focus({ preventScroll: true })
          }
        })
        return () => cancelAnimationFrame(frame)
      }, [mode, aiStage, aiError])

      useEffect(() => {
        if (mode !== 'import') return undefined
        const frame = requestAnimationFrame(() => {
          const root = dialogRef.current
          if (!root) return
          const activeElement = document.activeElement
          const lost = !activeElement || activeElement === document.body
            || activeElement === root || activeElement.disabled === true
            || !root.contains(activeElement)
          if (!lost) return
          const target = importStage !== null
            ? importCancelRef.current
            : importCandidate ? importPreviewRef.current : importChooseRef.current
          if (target && !target.disabled) target.focus({ preventScroll: true })
          else root.focus({ preventScroll: true })
        })
        return () => cancelAnimationFrame(frame)
      }, [mode, importStage, importCandidate])

      const templates = library ? library.templates : []
      const normalizedQuery = query.trim().toLocaleLowerCase()

      const searchMatched = useMemo(() => {
        if (!library) return []
        if (!normalizedQuery) return library.templates
        return library.templates.filter(template => {
          const haystack = [template.title, template.description, template.content, ...template.tags]
            .join('\n').toLocaleLowerCase()
          return haystack.includes(normalizedQuery)
        })
      }, [library, normalizedQuery])

      const counts = useMemo(() => {
        const result = { [ALL]: searchMatched.length, [FAVORITES]: 0 }
        if (library) for (const category of library.categories) result[category.id] = 0
        for (const template of searchMatched) {
          if (template.favorite) result[FAVORITES] += 1
          if (result[template.categoryId] !== undefined) result[template.categoryId] += 1
        }
        return result
      }, [library, searchMatched])

      const visible = useMemo(() => {
        if (activeFilter === ALL) return searchMatched
        if (activeFilter === FAVORITES) return searchMatched.filter(template => template.favorite)
        return searchMatched.filter(template => template.categoryId === activeFilter)
      }, [activeFilter, searchMatched])

      const selected = library && selectedId
        ? library.templates.find(template => template.id === selectedId) || null
        : null

      useEffect(() => {
        if (loadState !== 'ready' || mode !== 'preview') return
        if (selectedId !== null && visible.some(template => template.id === selectedId)) return
        setSelectedId(visible.length > 0 ? visible[0].id : null)
      }, [loadState, mode, selectedId, visible])

      useEffect(() => {
        setConfirmDelete(false)
      }, [selectedId, activeFilter, query])

      const locked = mode !== 'preview' || saving
      const aiGenerating = aiStage !== null
      const importBusy = importStage !== null

      function categoryNameOf(template) {
        if (!library) return ''
        const category = library.categories.find(item => item.id === template.categoryId)
        return category ? category.name : ''
      }

      async function commit(draft, options = {}) {
        if (savingRef.current) return null
        savingRef.current = true
        setSaving(true)
        setNotice(null)
        try {
          const { status, payload } = await writeLibrary(library.revision, draft)
          if (status === 409 && payload.library) {
            setLibrary(payload.library)
            // Stable-id flows may discover their previous write already
            // landed. They can resolve the conflict as success/known error;
            // otherwise fall through to the ordinary conflict notice.
            const reconciled = options.reconcileConflict ? options.reconcileConflict(payload.library) : undefined
            if (reconciled?.handled) {
              if (reconciled.successKey) {
                setNotice({ kind: 'success', text: t(reconciled.successKey, reconciled.params || {}) })
              }
              if (reconciled.errorKey) {
                setNotice({ kind: 'error', text: t(reconciled.errorKey, reconciled.params || {}) })
              }
              if (reconciled.onResolved) reconciled.onResolved(payload.library)
              return reconciled.saved ? payload.library : null
            }
            let conflictKey = options.conflictKey
            if (options.onConflict) {
              const override = options.onConflict(payload.library)
              if (override) conflictKey = override
            }
            setNotice({ kind: 'error', text: t(conflictKey || 'conflictNotice', options.params || {}) })
            return null
          }
          if (!payload.ok || !payload.library) {
            throw new Error(payload?.error?.message || `HTTP ${status}`)
          }
          setLibrary(payload.library)
          if (options.successKey) {
            setNotice({ kind: 'success', text: t(options.successKey, options.params || {}) })
          }
          if (options.onSuccess) options.onSuccess(payload.library)
          return payload.library
        } catch (error) {
          setNotice({ kind: 'error', text: t('saveFailed', { message: messageOf(error, t('unknownError')) }) })
          return null
        } finally {
          savingRef.current = false
          setSaving(false)
        }
      }

      function selectFilter(id) {
        if (locked) return
        setActiveFilter(id)
        setConfirmDelete(false)
      }

      function startCreate() {
        if (locked) return
        createIntentRef.current = { id: makeId('tpl') }
        copyIntentRef.current = null
        categoryIntentRef.current = null
        let target = GENERAL
        if (activeFilter !== ALL && activeFilter !== FAVORITES
          && library.categories.some(category => category.id === activeFilter)) {
          target = activeFilter
        }
        setForm({ title: '', description: '', categoryId: target, tags: '', content: '' })
        setEditingId(null)
        setMode('create')
        setDirty(false)
        setFormError('')
        setConfirmDelete(false)
        setNotice(null)
        setAddingCategory(false)
        setCategoryDraft('')
        requestAnimationFrame(() => { if (titleRef.current) titleRef.current.focus({ preventScroll: true }) })
      }

      function startEdit(template) {
        if (locked) return
        createIntentRef.current = null
        copyIntentRef.current = null
        categoryIntentRef.current = null
        setForm({
          title: template.title,
          description: template.description,
          categoryId: template.categoryId,
          tags: template.tags.join(', '),
          content: template.content,
        })
        setEditingId(template.id)
        setMode('edit')
        setDirty(false)
        setFormError('')
        setConfirmDelete(false)
        setNotice(null)
        setAddingCategory(false)
        setCategoryDraft('')
        requestAnimationFrame(() => { if (titleRef.current) titleRef.current.focus({ preventScroll: true }) })
      }

      function cancelEditing() {
        if (savingRef.current) return
        createIntentRef.current = null
        copyIntentRef.current = null
        setMode('preview')
        setEditingId(null)
        setDirty(false)
        setFormError('')
        setNotice(null)
      }

      function startAiImport() {
        if (locked) return
        aiDraftIdRef.current = null
        createIntentRef.current = null
        copyIntentRef.current = null
        categoryIntentRef.current = null
        setAiRaw('')
        setAiResult(null)
        setAiStage(null)
        setAiError('')
        setDirty(false)
        setMode('ai')
        setEditingId(null)
        setFormError('')
        setConfirmDelete(false)
        setNotice(null)
        setAddingCategory(false)
        setCategoryDraft('')
        requestAnimationFrame(() => {
          if (aiInputRef.current) aiInputRef.current.focus({ preventScroll: true })
        })
      }

      function cancelAiImport() {
        if (savingRef.current) return
        aiBusyRef.current = false
        aiDraftIdRef.current = null
        if (aiAbortRef.current) {
          aiAbortRef.current.abort()
          aiAbortRef.current = null
        }
        setAiStage(null)
        setAiRaw('')
        setAiResult(null)
        setAiError('')
        setDirty(false)
        setNotice(null)
        setMode('preview')
      }

      async function runAiOrganize() {
        if (aiStage !== null || aiBusyRef.current || savingRef.current || !library) return
        const source = aiRaw.trim()
        if (!source) {
          setAiError(t('aiValidationEmpty'))
          if (aiInputRef.current) aiInputRef.current.focus({ preventScroll: true })
          return
        }
        if (charLength(source) > MAX_AI_INPUT) {
          setAiError(t('aiValidationTooLong', { max: MAX_AI_INPUT }))
          return
        }
        if (library.templates.length >= MAX_TEMPLATES) {
          setAiError(t('aiErrLimitReached'))
          return
        }
        aiBusyRef.current = true
        setAiError('')
        setNotice(null)
        let result = aiResult
        if (!result) {
          const controller = new AbortController()
          aiAbortRef.current = controller
          setAiStage('thinking')
          try {
            result = await organizeWithAi(aiRaw, controller.signal)
            if (controller.signal.aborted) {
              aiBusyRef.current = false
              return
            }
            setAiResult(result)
          } catch (error) {
            if (controller.signal.aborted || error?.name === 'AbortError') {
              aiBusyRef.current = false
              return
            }
            aiAbortRef.current = null
            aiBusyRef.current = false
            setAiStage(null)
            setAiError(aiErrorMessage(error, t))
            return
          }
          aiAbortRef.current = null
        }
        if (!result) {
          aiBusyRef.current = false
          setAiStage(null)
          return
        }
        setAiStage('saving')
        if (!aiDraftIdRef.current) aiDraftIdRef.current = makeId('tpl')
        const id = aiDraftIdRef.current
        let savedTemplate = library.templates.find(template => template.id === id)
        if (!savedTemplate) {
          const draft = {
            ...library,
            templates: [...library.templates, {
              id,
              title: result.title,
              description: result.description,
              categoryId: result.categoryId,
              tags: result.tags,
              favorite: false,
              builtin: false,
              content: result.content,
            }],
          }
          const saved = await commit(draft)
          if (!saved) {
            // Keep the raw input, AI result and stable id so a conflict or
            // transient failure can retry without another model call or a
            // duplicate if the previous write reached the Host.
            aiBusyRef.current = false
            setAiStage(null)
            return
          }
          savedTemplate = saved.templates.find(template => template.id === id)
          if (!savedTemplate) {
            aiBusyRef.current = false
            setAiStage(null)
            setAiError(t('saveNotApplied'))
            return
          }
        }
        setNotice({ kind: 'success', text: t('aiAddedNotice', { title: savedTemplate.title }) })
        setMode('preview')
        setEditingId(null)
        setDirty(false)
        setFormError('')
        setAiRaw('')
        setAiResult(null)
        setAiError('')
        setAiStage(null)
        aiBusyRef.current = false
        aiDraftIdRef.current = null
        setQuery('')
        setActiveFilter(previous => (
          previous === ALL || previous === savedTemplate.categoryId
        ) ? previous : ALL)
        setSelectedId(savedTemplate.id)
      }

      function startImportBackup() {
        if (locked || exportingRef.current || importBusyRef.current) return
        createIntentRef.current = null
        copyIntentRef.current = null
        categoryIntentRef.current = null
        setImportText('')
        setImportFileName('')
        setImportStage(null)
        setImportError('')
        setImportCandidate(null)
        setImportMode('merge')
        setDirty(false)
        setMode('import')
        setEditingId(null)
        setFormError('')
        setConfirmDelete(false)
        setNotice(null)
        setAddingCategory(false)
        setCategoryDraft('')
        requestAnimationFrame(() => {
          if (importChooseRef.current) importChooseRef.current.focus({ preventScroll: true })
        })
      }

      function cancelImportBackup() {
        if (savingRef.current) return
        importBusyRef.current = false
        if (importAbortRef.current) {
          importAbortRef.current.abort()
          importAbortRef.current = null
        }
        setImportStage(null)
        setImportText('')
        setImportFileName('')
        setImportError('')
        setImportCandidate(null)
        setImportMode('merge')
        setDirty(false)
        setNotice(null)
        setMode('preview')
      }

      async function handleExportBackup() {
        if (locked || exportingRef.current || importBusyRef.current) return
        exportingRef.current = true
        setExporting(true)
        setNotice(null)
        try {
          const payload = await backupApi()
          const documentToExport = payload.document
          if (!documentToExport || typeof documentToExport !== 'object') throw new Error(t('unknownError'))
          const blob = new Blob([`${JSON.stringify(documentToExport, null, 2)}\n`], {
            type: 'application/json;charset=utf-8',
          })
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = backupFileName(new Date())
          link.rel = 'noopener'
          link.style.display = 'none'
          document.body.appendChild(link)
          try {
            link.click()
          } finally {
            link.remove()
            setTimeout(() => {
              try { URL.revokeObjectURL(url) } catch { /* already revoked */ }
            }, 2000)
          }
          setNotice({
            kind: 'success',
            text: t('exportedNotice', {
              templates: documentToExport.templates.length,
              categories: documentToExport.categories.length,
            }),
          })
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t('exportFailed', { message: messageOf(error, t('unknownError')) }),
          })
        } finally {
          exportingRef.current = false
          setExporting(false)
        }
      }

      async function validateImportText(text, sourceName, existingController) {
        if (!existingController && (importBusyRef.current || savingRef.current)) return
        const controller = existingController || new AbortController()
        if (!existingController) {
          importBusyRef.current = true
          importAbortRef.current = controller
          setImportStage('validating')
        }
        setImportCandidate(null)
        setImportError('')
        setNotice(null)
        setImportMode('merge')
        setImportFileName(sourceName || '')

        const stopWithError = message => {
          importBusyRef.current = false
          importAbortRef.current = null
          setImportStage(null)
          setImportError(message)
          requestAnimationFrame(() => {
            if (importPasteRef.current) importPasteRef.current.focus({ preventScroll: true })
          })
        }
        const trimmed = text.trim()
        if (!trimmed) {
          stopWithError(t('importErrEmpty'))
          return
        }
        let documentToImport
        try {
          documentToImport = JSON.parse(trimmed)
        } catch {
          stopWithError(t('importErrJson'))
          return
        }
        if (existingController) setImportStage('validating')
        try {
          const payload = await backupApi({ mode: 'validate', document: documentToImport }, controller.signal)
          if (controller.signal.aborted) return
          importBusyRef.current = false
          importAbortRef.current = null
          setImportStage(null)
          setImportCandidate({ document: documentToImport, summary: payload.summary, source: sourceName || '' })
          setImportMode('merge')
          requestAnimationFrame(() => {
            if (importPreviewRef.current) importPreviewRef.current.focus({ preventScroll: true })
          })
        } catch (error) {
          if (controller.signal.aborted || error?.name === 'AbortError') return
          stopWithError(importErrorMessage(error, t))
        }
      }

      async function handleImportFile(event) {
        const file = event?.target?.files?.[0]
        if (event?.target) event.target.value = ''
        if (!file || importBusyRef.current || savingRef.current) return
        setImportCandidate(null)
        setImportError('')
        setNotice(null)
        setImportMode('merge')
        setImportFileName(file.name)
        setImportText('')
        if (file.size > MAX_BACKUP_BYTES) {
          setImportError(t('importErrTooLarge'))
          requestAnimationFrame(() => {
            if (importPasteRef.current) importPasteRef.current.focus({ preventScroll: true })
          })
          return
        }
        importBusyRef.current = true
        const controller = new AbortController()
        importAbortRef.current = controller
        setImportStage('reading')
        try {
          const text = await file.text()
          if (controller.signal.aborted) return
          setImportText(text)
          await validateImportText(text, file.name, controller)
        } catch (error) {
          if (controller.signal.aborted || error?.name === 'AbortError') return
          importBusyRef.current = false
          importAbortRef.current = null
          setImportStage(null)
          setImportError(t('importErrRead', { message: messageOf(error, t('unknownError')) }))
          requestAnimationFrame(() => {
            if (importPasteRef.current) importPasteRef.current.focus({ preventScroll: true })
          })
        }
      }

      async function confirmImportBackup() {
        if (importBusyRef.current || savingRef.current || !importCandidate || !library) return
        importBusyRef.current = true
        savingRef.current = true
        setSaving(true)
        setImportStage('saving')
        setImportError('')
        setNotice(null)
        try {
          // Both revisions bind to the preview snapshot, not to a possibly
          // stale cached library.revision. The server still re-checks the
          // preview/current revision under the write lock.
          const payload = await backupApi(importConfirmRequest(importCandidate, importMode))
          const report = payload.report
          setLibrary(payload.library)
          setNotice({
            kind: 'success',
            text: payload.replayed === true
              ? t('importReplayedNotice')
              : report.mode === 'replace'
              ? t('importConfirmedReplaceNotice', {
                templates: report.templatesAdded,
                categories: report.categoriesAdded,
              })
              : t('importConfirmedMergeNotice', {
                added: report.templatesAdded,
                categories: report.categoriesAdded,
                present: report.templatesAlreadyPresent,
              }),
          })
          setMode('preview')
          setEditingId(null)
          setDirty(false)
          setFormError('')
          setImportStage(null)
          setImportText('')
          setImportFileName('')
          setImportCandidate(null)
          setImportError('')
          setImportMode('merge')
          setQuery('')
          setActiveFilter(ALL)
          setConfirmDelete(false)
          setAddingCategory(false)
          setCategoryDraft('')
          if (report.firstAddedId) setSelectedId(report.firstAddedId)
          else if (report.mode === 'replace') setSelectedId(null)
        } catch (error) {
          if ((error?.code === 'import-preview-stale' || error?.code === 'conflict') && error.library) {
            setLibrary(error.library)
            // The counts/titles were computed against an older snapshot. Drop
            // that preview so the user must validate and confirm again.
            setImportCandidate(null)
            setImportError(t('importStaleNotice'))
          } else {
            setImportError(importErrorMessage(error, t))
          }
          setImportStage(null)
        } finally {
          importBusyRef.current = false
          savingRef.current = false
          setSaving(false)
        }
      }

      function updateField(field, value) {
        if (savingRef.current) return
        setForm(current => ({ ...current, [field]: value }))
        setDirty(true)
        setFormError('')
        setNotice(current => (current && current.kind === 'info' ? null : current))
      }

      function completeTemplateSave(savedTemplate, title) {
        createIntentRef.current = null
        setNotice({ kind: 'success', text: t('savedNotice', { title }) })
        setMode('preview')
        setEditingId(null)
        setDirty(false)
        setFormError('')
        setQuery('')
        setActiveFilter(previous => (
          previous === ALL
          || (previous === FAVORITES && savedTemplate.favorite)
          || previous === savedTemplate.categoryId
        ) ? previous : ALL)
        setSelectedId(savedTemplate.id)
      }

      function completeDuplicateTemplate(savedTemplate) {
        copyIntentRef.current = null
        setNotice({ kind: 'success', text: t('duplicatedNotice', { title: savedTemplate.title }) })
        setQuery('')
        setActiveFilter(previous => (
          previous === ALL || previous === savedTemplate.categoryId
        ) ? previous : ALL)
        setSelectedId(savedTemplate.id)
      }

      function completeCategoryAdded(category) {
        categoryIntentRef.current = null
        setNotice({ kind: 'success', text: t('categoryAddedNotice', { name: category.name }) })
        setAddingCategory(false)
        setCategoryDraft('')
        setActiveFilter(category.id)
        setSelectedId(null)
      }

      async function handleSave(event) {
        if (event) event.preventDefault()
        if (savingRef.current || !form || !library) return
        const title = form.title.trim()
        const description = form.description.trim()
        if (!title) {
          setFormError(t('validationTitle'))
          if (titleRef.current) titleRef.current.focus({ preventScroll: true })
          return
        }
        if (!form.content.trim()) {
          setFormError(t('validationContent'))
          if (contentRef.current) contentRef.current.focus({ preventScroll: true })
          return
        }
        const tags = parseTags(form.tags)
        if (tags.length > MAX_TAGS || tags.some(tag => charLength(tag) > MAX_TAG_LENGTH)) {
          setFormError(t(tags.length > MAX_TAGS ? 'validationTags' : 'validationTagLength'))
          if (tagsRef.current) {
            tagsRef.current.focus({ preventScroll: true })
            if (typeof tagsRef.current.scrollIntoView === 'function') {
              tagsRef.current.scrollIntoView({ block: 'center' })
            }
          }
          return
        }
        const categoryId = library.categories.some(category => category.id === form.categoryId)
          ? form.categoryId
          : GENERAL
        const fields = { title, description, categoryId, tags, content: form.content }
        let savedId
        let draft
        if (mode === 'create') {
          const plan = planCreateTemplateIntent({
            pendingId: createIntentRef.current?.id ?? null,
            library,
            fields,
            generateId: prefix => makeId(prefix),
          })
          createIntentRef.current = { id: plan.id }
          if (plan.alreadySaved) {
            // The lost response's write is already here with these fields.
            completeTemplateSave(plan.savedTemplate, title)
            return
          }
          savedId = plan.id
          draft = {
            ...library,
            templates: [...library.templates, { id: savedId, ...fields, favorite: false, builtin: false }],
          }
        } else {
          savedId = editingId
          draft = {
            ...library,
            templates: library.templates.map(template => (
              template.id === editingId ? { ...template, ...fields } : template
            )),
          }
        }
        setFormError('')
        let reconciledAsSaved = false
        const saved = await commit(draft, {
          reconcileConflict: mode === 'create'
            ? latest => {
                const plan = planCreateTemplateIntent({
                  pendingId: createIntentRef.current?.id ?? savedId,
                  library: latest,
                  fields,
                  generateId: prefix => makeId(prefix),
                })
                createIntentRef.current = { id: plan.id }
                if (!plan.alreadySaved) return undefined
                reconciledAsSaved = true
                return {
                  handled: true,
                  saved: true,
                  onResolved: () => completeTemplateSave(plan.savedTemplate, title),
                }
              }
            : undefined,
          onConflict: latest => {
            if (mode !== 'edit') return undefined
            const before = library.templates.find(template => template.id === editingId)
            const remote = latest.templates.find(template => template.id === editingId)
            if (!shouldForkEditOnConflict(mode, before, remote)) return undefined
            // The target was edited or removed elsewhere (or it was a new
            // template). Keep the user's edits, but never write them over the
            // newer version: turn this draft into an additive new template.
            createIntentRef.current = { id: makeId('tpl') }
            setMode('create')
            setEditingId(null)
            setDirty(true)
            setFormError('')
            return 'editConflictPreserved'
          },
        })
        if (!saved || reconciledAsSaved) return
        const savedTemplate = saved.templates.find(template => template.id === savedId)
        if (!savedTemplate) {
          setNotice({ kind: 'error', text: t('saveNotApplied') })
          return
        }
        completeTemplateSave(savedTemplate, title)
      }

      async function handleDelete(template) {
        if (savingRef.current || locked) return
        if (!confirmDelete) {
          setConfirmDelete(true)
          return
        }
        const draft = {
          ...library,
          templates: library.templates.filter(item => item.id !== template.id),
        }
        await commit(draft, {
          successKey: 'deletedNotice',
          params: { title: template.title },
          onSuccess: () => {
            setConfirmDelete(false)
            if (selectedId === template.id) setSelectedId(null)
          },
          onConflict: () => {
            setConfirmDelete(false)
            return undefined
          },
        })
      }

      async function toggleFavorite(template) {
        if (savingRef.current) return
        const draft = {
          ...library,
          templates: library.templates.map(item => (
            item.id === template.id ? { ...item, favorite: !item.favorite } : item
          )),
        }
        await commit(draft)
      }

      async function duplicateTemplate(source) {
        if (savingRef.current || locked) return
        const suffix = t('copySuffix')
        const plan = planDuplicateTemplateIntent({
          pending: copyIntentRef.current,
          source,
          library,
          suffix,
          generateId: prefix => makeId(prefix),
        })
        if (plan.status === 'already-saved') {
          // A previous attempt already added this exact copy; just finish as
          // if the lost response had arrived, without POSTing a second copy.
          completeDuplicateTemplate(plan.savedTemplate)
          return library
        }
        copyIntentRef.current = plan.pending
        const { id, copy } = plan
        const index = library.templates.findIndex(item => item.id === source.id)
        const templates = library.templates.slice()
        templates.splice(index + 1, 0, copy)
        const saved = await commit({ ...library, templates }, {
          onSuccess: savedLibrary => {
            const savedTemplate = savedLibrary.templates.find(template => template.id === id)
            if (savedTemplate) completeDuplicateTemplate(savedTemplate)
            else setNotice({ kind: 'error', text: t('saveNotApplied') })
          },
          reconcileConflict: latest => {
            const latestSource = latest.templates.find(template => template.id === source.id)
            if (!latestSource) {
              // The source disappeared in the refreshed library; the old
              // duplication intent cannot be confirmed against it.
              copyIntentRef.current = null
              return undefined
            }
            const resolved = planDuplicateTemplateIntent({
              pending: copyIntentRef.current,
              source: latestSource,
              library: latest,
              suffix,
              generateId: prefix => makeId(prefix),
            })
            if (resolved.status === 'already-saved') {
              return {
                handled: true,
                saved: true,
                onResolved: savedLibrary => {
                  const savedTemplate = savedLibrary.templates.find(template => template.id === resolved.id)
                    || resolved.savedTemplate
                  completeDuplicateTemplate(savedTemplate)
                },
              }
            }
            // Unrelated conflict keeps the same pending id/copy for retry; a
            // changed source or an id/content clash starts a fresh intent.
            copyIntentRef.current = resolved.pending
            return undefined
          },
        })
        return saved
      }

      function cancelAddCategory() {
        if (savingRef.current) return
        categoryIntentRef.current = null
        setAddingCategory(false)
        setCategoryDraft('')
        setNotice(null)
        requestAnimationFrame(() => {
          if (addCategoryRef.current) addCategoryRef.current.focus({ preventScroll: true })
        })
      }

      async function handleAddCategory(event) {
        if (event) event.preventDefault()
        if (savingRef.current || locked) return
        const name = categoryDraft.trim()
        if (!name) {
          setNotice({ kind: 'error', text: t('categoryEmpty') })
          return
        }
        if (charLength(name) > MAX_CATEGORY_NAME) {
          setNotice({ kind: 'error', text: t('categoryTooLong') })
          return
        }
        const plan = planCategoryIntent({
          pending: categoryIntentRef.current,
          library,
          name,
          generateId: prefix => makeId(prefix),
        })
        if (plan.status === 'already-saved') {
          completeCategoryAdded(plan.category)
          return
        }
        if (plan.status === 'exists') {
          categoryIntentRef.current = null
          setNotice({ kind: 'error', text: t('categoryExists') })
          return
        }
        if (library.categories.length >= MAX_CATEGORIES) {
          setNotice({ kind: 'error', text: t('categoryTooMany') })
          return
        }
        categoryIntentRef.current = plan.pending
        const id = plan.id
        const draft = {
          ...library,
          categories: [...library.categories, { id, name, builtin: false }],
        }
        await commit(draft, {
          onSuccess: savedLibrary => {
            const savedCategory = savedLibrary.categories.find(category => category.id === id)
            if (savedCategory) completeCategoryAdded(savedCategory)
            else setNotice({ kind: 'error', text: t('saveNotApplied') })
          },
          reconcileConflict: latest => {
            const resolved = planCategoryIntent({
              pending: categoryIntentRef.current,
              library: latest,
              name,
              generateId: prefix => makeId(prefix),
            })
            if (resolved.status === 'already-saved') {
              return {
                handled: true,
                saved: true,
                onResolved: () => completeCategoryAdded(resolved.category),
              }
            }
            categoryIntentRef.current = resolved.pending
            if (resolved.status === 'exists') {
              // Another id already owns this name: report categoryExists and
              // never append a duplicate category.
              return { handled: true, saved: false, errorKey: 'categoryExists' }
            }
            return undefined
          },
        })
      }

      async function handleRemoveCategory(category) {
        if (savingRef.current || locked || category.builtin) return
        const count = library.templates.filter(template => template.categoryId === category.id).length
        if (count > 0) {
          setNotice({ kind: 'error', text: t('categoryNotEmpty') })
          return
        }
        const draft = {
          ...library,
          categories: library.categories.filter(item => item.id !== category.id),
        }
        await commit(draft, {
          successKey: 'categoryRemovedNotice',
          params: { name: category.name },
          onSuccess: () => {
            if (activeFilter === category.id) {
              setActiveFilter(ALL)
              setSelectedId(null)
            }
          },
          onConflict: latest => {
            if (activeFilter === category.id && !latest.categories.some(item => item.id === category.id)) {
              setActiveFilter(ALL)
              setSelectedId(null)
            }
            return undefined
          },
        })
      }

      function handleInsert() {
        if (!selected || savingRef.current) return
        let ok = false
        try {
          if (!inputActions || typeof inputActions.captureInsertion !== 'function'
            || typeof inputActions.insertText !== 'function') {
            ok = false
          } else {
            const span = inputActions.captureInsertion()
            ok = inputActions.insertText(selected.content, span) === true
            if (ok) {
              bridge.insertionTarget = computeInsertionTarget({
                inputState: bridge.inputState,
                span,
                content: selected.content,
                // Query the live composer captured from the host; missing DOM
                // or an uncertain query makes the helper fall back to the end.
                hasStructuredNodes: composerHasStructuredNodes(bridge.composerEl),
              })
              if (typeof inputActions.persistDraft === 'function') inputActions.persistDraft()
            }
          }
        } catch (error) {
          ok = false
          console.error('[prompt-vault] insertion failed', error)
        }
        if (ok) onInserted(selected)
        else setNotice({ kind: 'error', text: t('insertFailed') })
      }

      function requestClose() {
        if (savingRef.current) return
        if (mode === 'import') {
          if (importStage !== null || importCandidate) {
            setNotice({
              kind: 'info',
              text: t(importStage !== null ? 'importBusyNotice' : 'importUnsavedNotice'),
            })
          } else {
            setNotice(null)
            setMode('preview')
          }
          return
        }
        if (mode === 'ai' && (aiGenerating || dirty || aiResult)) {
          setNotice({ kind: 'info', text: t(aiGenerating ? 'aiBusyNotice' : 'aiUnsavedNotice') })
          return
        }
        if (mode !== 'preview' && dirty) {
          setNotice({ kind: 'info', text: t('unsavedNotice') })
          return
        }
        onClose()
      }

      function handleKeyDown(event) {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation()
          requestClose()
          return
        }
        if (event.key !== 'Tab') return
        const root = dialogRef.current
        if (!root) return
        const focusable = Array.from(root.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )).filter(element => element.getClientRects().length > 0)
        if (focusable.length === 0) {
          event.preventDefault()
          root.focus()
          return
        }
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        const activeElement = document.activeElement
        if (activeElement === root) {
          event.preventDefault()
          if (event.shiftKey) last.focus()
          else first.focus()
        } else if (event.shiftKey && (activeElement === first || !root.contains(activeElement))) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && (activeElement === last || !root.contains(activeElement))) {
          event.preventDefault()
          first.focus()
        }
      }

      function renderNotice() {
        if (!notice) return null
        const Icon = notice.kind === 'success' ? IconCheck : notice.kind === 'error' ? IconAlert : IconInfo
        return h('div', {
          className: `pv-notice pv-notice-${notice.kind}`,
          role: notice.kind === 'error' ? 'alert' : 'status',
          'aria-live': notice.kind === 'error' ? 'assertive' : 'polite',
        }, h(Icon, { size: 15 }), h('span', null, notice.text))
      }

      function renderBody() {
        if (loadState === 'loading') {
          return h('div', { className: 'pv-state', role: 'status', 'aria-live': 'polite' },
            h('div', { className: 'pv-spinner', 'aria-hidden': true }),
            h('p', { className: 'pv-state-text' }, t('loading')),
          )
        }
        if (loadState === 'error') {
          return h('div', { className: 'pv-state', role: 'alert' },
            h('div', { className: 'pv-empty-icon' }, h(IconAlert, { size: 22 })),
            h('p', { className: 'pv-state-text' }, t('loadError', { message: loadError })),
            h('button', {
              ref: retryRef,
              type: 'button',
              className: 'pv-btn pv-btn-secondary',
              onClick: () => setReloadToken(value => value + 1),
            }, t('retry')),
          )
        }
        if (!library) return null
        if (mode === 'ai') {
          return h('div', { className: 'pv-body pv-ai-body' }, renderAi())
        }
        if (mode === 'import') {
          return h('div', { className: 'pv-body pv-import-body' }, renderImport())
        }
        return h('div', { className: 'pv-body' },
          renderSidebar(),
          renderListPane(),
          mode === 'preview' ? renderPreview() : renderEditor(),
        )
      }

      function renderSidebar() {
        const items = []
        const renderItem = (id, key, label, Icon, count, filled = false, removable = false, removeLabel = '') => {
          const active = activeFilter === id
          return h('div', { className: 'pv-cat-row', key },
            h('button', {
              type: 'button',
              className: cx('pv-cat', active && 'pv-cat-active'),
              disabled: locked,
              title: label,
              'aria-pressed': active,
              onClick: () => selectFilter(id),
            },
            h(Icon, { size: 15, filled }),
            h('span', { className: 'pv-cat-name' }, label),
            h('span', { className: 'pv-cat-count' }, count),
            ),
            removable ? h('button', {
              type: 'button',
              className: 'pv-cat-remove',
              title: t('categoryRemoveTitle'),
              'aria-label': `${t('categoryRemoveTitle')}: ${label}`,
              disabled: locked,
              onClick: event => {
                event.stopPropagation()
                void handleRemoveCategory({ id, name: label, builtin: false })
              },
            }, h(IconClose, { size: 13 })) : null,
          )
        }
        items.push(renderItem(ALL, 'all', t('all'), IconGrid, counts[ALL] || 0))
        items.push(renderItem(FAVORITES, 'favorites', t('favorites'), IconStar, counts[FAVORITES] || 0, activeFilter === FAVORITES))
        for (const category of library.categories) {
          items.push(renderItem(
            category.id,
            category.id,
            category.name,
            IconFolder,
            counts[category.id] || 0,
            false,
            !category.builtin,
          ))
        }

        const footer = addingCategory
          ? h('form', {
            className: 'pv-add-cat-form',
            onSubmit: event => { void handleAddCategory(event) },
          },
          h('input', {
            ref: categoryInputRef,
            className: 'pv-add-cat-input',
            type: 'text',
            value: categoryDraft,
            maxLength: MAX_CATEGORY_NAME,
            placeholder: t('categoryPlaceholder'),
            'aria-label': t('categoryPlaceholder'),
            disabled: saving,
            autoComplete: 'off',
            onChange: event => {
              setCategoryDraft(event.target.value)
              setNotice(current => (current && current.kind === 'error' ? null : current))
            },
            onKeyDown: event => {
              if (event.key !== 'Escape') return
              event.preventDefault()
              event.stopPropagation()
              cancelAddCategory()
            },
          }),
          h('div', { className: 'pv-add-cat-actions' },
            h('button', {
              type: 'submit',
              className: 'pv-btn pv-btn-primary pv-btn-sm',
              disabled: saving || !categoryDraft.trim(),
            }, h(IconCheck, { size: 13 }), h('span', null, t('categoryAdd'))),
            h('button', {
              type: 'button',
              className: 'pv-btn pv-btn-secondary pv-btn-sm',
              disabled: saving,
              onClick: cancelAddCategory,
            }, t('categoryCancel')),
          ),
          )
          : h('button', {
            ref: addCategoryRef,
            type: 'button',
            className: 'pv-add-cat',
            disabled: locked || library.categories.length >= MAX_CATEGORIES,
            onClick: () => {
              if (locked) return
              categoryIntentRef.current = null
              setAddingCategory(true)
              setCategoryDraft('')
              setNotice(null)
              requestAnimationFrame(() => {
                if (categoryInputRef.current) categoryInputRef.current.focus({ preventScroll: true })
              })
            },
          }, h(IconPlus, { size: 14 }), h('span', null, t('addCategory')))

        return h('aside', { className: cx('pv-sidebar', locked && 'pv-pane-locked') },
          h('div', { className: 'pv-sidebar-title' }, t('categories')),
          h('div', { className: 'pv-cat-list', role: 'group', 'aria-label': t('categories') }, items),
          h('div', { className: 'pv-sidebar-footer' },
            footer,
            h('div', { className: 'pv-backup' },
              h('div', { className: 'pv-backup-title' }, t('backupTitle')),
              h('div', { className: 'pv-backup-actions' },
                h('button', {
                  type: 'button',
                  className: 'pv-backup-btn',
                  disabled: locked || exporting || saving,
                  title: t('backupImportTitle'),
                  onClick: startImportBackup,
                }, h(IconUpload, { size: 14 }), h('span', null, t('backupImport'))),
                h('button', {
                  type: 'button',
                  className: 'pv-backup-btn',
                  disabled: locked || exporting || saving,
                  title: t('backupExportTitle'),
                  'aria-busy': exporting,
                  onClick: () => { void handleExportBackup() },
                }, h(IconDownload, { size: 14 }), h('span', null, exporting ? t('backupExporting') : t('backupExport'))),
              ),
            ),
          ),
        )
      }

      function renderListPane() {
        const cards = visible.map(template => {
          const isSelected = template.id === selectedId
          const description = template.description || template.content.replace(/\s+/gu, ' ').trim()
          return h('button', {
            key: template.id,
            type: 'button',
            className: cx('pv-card', isSelected && 'pv-card-selected'),
            disabled: locked,
            'aria-pressed': isSelected,
            title: template.title,
            onClick: () => {
              if (locked) return
              setSelectedId(template.id)
              setConfirmDelete(false)
            },
          },
          h('div', { className: 'pv-card-head' },
            h('span', { className: 'pv-card-title' }, template.title),
            template.favorite ? h(IconStar, { size: 13, filled: true, className: 'pv-card-star' }) : null,
          ),
          description ? h('p', { className: 'pv-card-desc' }, description) : null,
          h('div', { className: 'pv-card-meta' },
            h('span', { className: 'pv-card-cat' }, categoryNameOf(template)),
            h('span', { className: 'pv-card-dot', 'aria-hidden': true }, '·'),
            h('span', null, t('chars', { count: charLength(template.content) })),
          ),
          )
        })

        return h('section', { className: cx('pv-list-pane', locked && 'pv-pane-locked'), 'aria-label': t('templateListLabel') },
          h('div', { className: 'pv-list-toolbar' },
            h('div', { className: 'pv-search' },
              h(IconSearch, { size: 15 }),
              h('input', {
                ref: searchRef,
                className: 'pv-search-input',
                type: 'search',
                value: query,
                placeholder: t('searchPlaceholder'),
                'aria-label': t('searchLabel'),
                disabled: locked,
                autoComplete: 'off',
                spellCheck: false,
                onChange: event => {
                  setQuery(event.target.value)
                  setConfirmDelete(false)
                },
              }),
              query ? h('button', {
                type: 'button',
                className: 'pv-search-clear',
                title: t('clearSearch'),
                'aria-label': t('clearSearch'),
                disabled: locked,
                onClick: () => {
                  setQuery('')
                  if (searchRef.current) searchRef.current.focus({ preventScroll: true })
                },
              }, h(IconClose, { size: 13 })) : null,
            ),
            h('button', {
              type: 'button',
              className: 'pv-btn pv-btn-primary pv-new-btn',
              title: t('newTemplate'),
              disabled: locked,
              onClick: startCreate,
            }, h(IconPlus, { size: 15 }), h('span', { className: 'pv-new-label' }, t('newTemplate'))),
          ),
          h('div', { className: 'pv-list', role: 'group', 'aria-label': t('templateListLabel') }, cards),
        )
      }

      function renderEmpty() {
        const emptyLibrary = library.templates.length === 0
        const searching = normalizedQuery !== ''
        const emptyCategory = !emptyLibrary && !searching
          && activeFilter !== ALL && activeFilter !== FAVORITES && visible.length === 0
        const emptyFavorites = !emptyLibrary && !searching && activeFilter === FAVORITES && visible.length === 0
        const canCreateHere = emptyLibrary || emptyCategory
        const Icon = emptyLibrary ? IconBook : emptyCategory ? IconFolder : emptyFavorites ? IconStar : IconSearch
        const title = emptyLibrary
          ? t('noTemplatesTitle')
          : emptyCategory
            ? t('emptyCategoryTitle')
            : emptyFavorites
              ? t('emptyFavoritesTitle')
              : t('noResultsTitle')
        const hint = emptyLibrary
          ? t('noTemplatesHint')
          : emptyCategory
            ? t('emptyCategoryHint')
            : emptyFavorites
              ? t('emptyFavoritesHint')
              : t('noResultsHint')
        return h('div', { className: 'pv-empty', role: 'status' },
          h('div', { className: 'pv-empty-icon', 'aria-hidden': true }, h(Icon, { size: 22 })),
          h('div', { className: 'pv-empty-title' }, title),
          h('p', { className: 'pv-empty-text' }, hint),
          canCreateHere
            ? h('button', { type: 'button', className: 'pv-btn pv-btn-primary', onClick: startCreate },
              h(IconPlus, { size: 15 }), h('span', null, t('newTemplate')))
            : h('button', {
              type: 'button',
              className: 'pv-btn pv-btn-secondary',
              onClick: () => {
                setQuery('')
                setActiveFilter(ALL)
                setConfirmDelete(false)
                requestAnimationFrame(() => {
                  if (searchRef.current) searchRef.current.focus({ preventScroll: true })
                })
              },
            }, t('clearFilters')),
        )
      }

      function renderPreview() {
        if (!selected) {
          if (visible.length > 0) {
            return h('section', { className: 'pv-preview' },
              h('div', { className: 'pv-empty' }, h('p', { className: 'pv-empty-text' }, t('selectHint'))),
            )
          }
          return h('section', { className: 'pv-preview' }, renderEmpty())
        }
        const favoriteLabel = selected.favorite ? t('toggleFavoriteRemove') : t('toggleFavoriteAdd')
        const deleteLabel = confirmDelete ? t('confirmDelete') : t('delete')
        return h('section', { className: 'pv-preview', 'aria-label': t('contentPreviewLabel') },
          h('div', { className: 'pv-preview-scroll' },
            h('div', { className: 'pv-preview-head' },
              h('div', { className: 'pv-preview-intro' },
                h('div', { className: 'pv-badges' },
                  h('span', { className: 'pv-badge pv-badge-category' }, categoryNameOf(selected)),
                  selected.builtin ? h('span', { className: 'pv-badge pv-badge-builtin' }, t('builtinBadge')) : null,
                ),
                h('h3', { className: 'pv-preview-title' }, selected.title),
                selected.description ? h('p', { className: 'pv-preview-desc' }, selected.description) : null,
              ),
              h('button', {
                type: 'button',
                className: cx('pv-icon-btn', 'pv-fav-btn', selected.favorite && 'pv-fav-on'),
                disabled: saving,
                title: favoriteLabel,
                'aria-label': favoriteLabel,
                'aria-pressed': selected.favorite,
                onClick: () => { void toggleFavorite(selected) },
              }, h(IconStar, { size: 18, filled: selected.favorite })),
            ),
            h('div', { className: 'pv-preview-meta' },
              selected.tags.length > 0 ? h('div', { className: 'pv-tags' },
                selected.tags.map(tag => h('span', { className: 'pv-tag', key: tag },
                  h('span', { className: 'pv-tag-hash', 'aria-hidden': true }, '#'), tag)),
              ) : null,
              h('span', { className: 'pv-char-count' }, t('chars', { count: charLength(selected.content) })),
            ),
            h('div', { className: 'pv-content-label' }, t('contentPreviewLabel')),
            h('pre', { className: 'pv-content', tabIndex: 0 }, selected.content),
          ),
          h('div', { className: 'pv-preview-footer' },
            h('div', { className: 'pv-action-group' },
              h('button', {
                type: 'button',
                className: 'pv-btn pv-btn-secondary',
                disabled: saving,
                onClick: () => startEdit(selected),
              }, h(IconEdit, { size: 15 }), h('span', null, t('edit'))),
              h('button', {
                type: 'button',
                className: 'pv-btn pv-btn-secondary',
                disabled: saving,
                onClick: () => { void duplicateTemplate(selected) },
              }, h(IconCopy, { size: 15 }), h('span', null, t('duplicate'))),
              h('button', {
                type: 'button',
                className: cx('pv-btn', 'pv-btn-danger', confirmDelete && 'pv-btn-danger-solid'),
                disabled: saving,
                title: deleteLabel,
                'aria-label': deleteLabel,
                onBlur: () => { if (!savingRef.current) setConfirmDelete(false) },
                onClick: () => { void handleDelete(selected) },
              }, h(IconTrash, { size: 15 }), h('span', null, deleteLabel)),
            ),
            h('div', { className: 'pv-insert-group' },
              h('span', { className: 'pv-insert-hint' }, t('insertHint')),
              h('button', {
                type: 'button',
                className: 'pv-btn pv-btn-primary pv-insert-btn',
                disabled: saving,
                onClick: handleInsert,
              }, h(IconInsert, { size: 17 }), h('span', null, t('insert'))),
            ),
          ),
        )
      }

      function renderImport() {
        const busy = importStage !== null
        const candidate = importCandidate
        const summary = candidate?.summary
        const report = summary ? (importMode === 'replace' ? summary.replace : summary.merge) : null
        const stageLabel = importStage === 'reading'
          ? t('importReading')
          : importStage === 'saving' ? t('importSaving') : t('importValidating')

        const errorBanner = importError
          ? h('div', { id: 'pv-import-error', className: 'pv-form-error', role: 'alert' },
            h(IconAlert, { size: 15 }), h('span', null, importError))
          : null

        const titleList = (label, titles, key, tone) => titles.length > 0
          ? h('section', { className: 'pv-import-group', key },
            h('h4', { className: 'pv-import-group-title' }, label),
            h('ul', { className: `pv-import-titles pv-import-tone-${tone}` },
              titles.map((title, index) => h('li', { key: `${key}-${index}` }, title)),
            ),
          )
          : null

        const progress = busy
          ? h('div', { className: 'pv-ai-progress', role: 'status', 'aria-live': 'polite' },
            h('div', { className: 'pv-spinner', 'aria-hidden': true }),
            h('div', null,
              h('strong', null, stageLabel),
            ),
          )
          : null

        let content
        if (!candidate) {
          content = [
            h('div', { className: 'pv-ai-privacy', key: 'hint', id: 'pv-import-hint' },
              h(IconInfo, { size: 15 }),
              h('span', null, t('importFileHint')),
            ),
            errorBanner,
            h('div', { className: 'pv-import-pick', key: 'pick' },
              h('button', {
                ref: importChooseRef,
                type: 'button',
                className: 'pv-import-drop',
                disabled: busy || saving,
                onClick: () => { if (fileInputRef.current) fileInputRef.current.click() },
              },
              busy ? h('span', { className: 'pv-spinner pv-import-drop-spinner', 'aria-hidden': true }) : h(IconUpload, { size: 22 }),
              h('span', { className: 'pv-import-drop-label' }, busy ? stageLabel : t('importChooseFile')),
              ),
              importFileName ? h('div', { className: 'pv-import-file', title: importFileName },
                h('span', null, t('importFileSource', { name: importFileName })),
              ) : null,
              progress,
              h('div', { className: 'pv-import-divider', role: 'separator' },
                h('span', null, t('importOrPaste')),
              ),
              h('textarea', {
                ref: importPasteRef,
                id: 'pv-import-paste',
                className: 'pv-textarea pv-import-textarea',
                value: importText,
                rows: 8,
                readOnly: busy,
                spellCheck: false,
                placeholder: t('importPastePlaceholder'),
                'aria-label': t('importOrPaste'),
                'aria-busy': busy,
                'aria-describedby': importError ? 'pv-import-error' : 'pv-import-hint',
                onChange: event => {
                  setImportText(event.target.value)
                  setImportCandidate(null)
                  setImportError('')
                  setDirty(true)
                  setNotice(current => (current && current.kind === 'info' ? null : current))
                },
                onKeyDown: event => {
                  if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return
                  event.preventDefault()
                  if (!busy) void validateImportText(importText, '')
                },
              }),
            ),
          ]
        } else {
          const exportedLabel = Number.isNaN(Date.parse(summary.exportedAt))
            ? summary.exportedAt
            : new Date(summary.exportedAt).toLocaleString()
          const merge = summary.merge
          const replace = summary.replace
          const reviewedReport = report || merge
          content = [
            h('div', {
              ref: importPreviewRef,
              tabIndex: -1,
              className: 'pv-import-verified',
              key: 'verified',
              role: 'status',
            },
              h('span', { className: 'pv-import-verified-icon', 'aria-hidden': true }, h(IconCheck, { size: 17 })),
              h('div', null,
                h('strong', null, t('importPreviewTitle')),
                h('p', null, t('importPreviewSubtitle')),
              ),
            ),
            candidate.source ? h('div', { className: 'pv-import-file', key: 'source', title: candidate.source },
              h('span', null, t('importFileSource', { name: candidate.source })),
            ) : null,
            h('div', { className: 'pv-import-source', key: 'source-summary' },
              h('span', null, t('importExportedAt', { date: exportedLabel })),
              h('span', null, `v${summary.formatVersion} · ${summary.format}`),
              h('p', null, t('importSourceSummary', {
                templates: summary.source.templates,
                custom: summary.source.customTemplates,
                categories: summary.source.categories,
                favorites: summary.source.favoriteTemplates,
              })),
            ),
            errorBanner,
            h('fieldset', { className: 'pv-import-modes', key: 'modes' },
              h('legend', { className: 'pv-field-label' }, t('importModeTitle')),
              h('label', { className: cx('pv-import-mode', importMode === 'merge' && 'pv-import-mode-active') },
                h('input', {
                  type: 'radio',
                  name: 'pv-import-mode',
                  value: 'merge',
                  checked: importMode === 'merge',
                  disabled: busy || saving,
                  onChange: () => {
                    setImportMode('merge')
                    setImportError('')
                    setNotice(null)
                  },
                }),
                h('span', { className: 'pv-import-mode-text' },
                  h('strong', null, t('importModeMerge')),
                  h('span', null, t('importModeMergeHint')),
                ),
              ),
              h('label', { className: cx('pv-import-mode', 'pv-import-mode-danger', importMode === 'replace' && 'pv-import-mode-active') },
                h('input', {
                  type: 'radio',
                  name: 'pv-import-mode',
                  value: 'replace',
                  checked: importMode === 'replace',
                  disabled: busy || saving,
                  onChange: () => {
                    setImportMode('replace')
                    setImportError('')
                    setNotice(null)
                  },
                }),
                h('span', { className: 'pv-import-mode-text' },
                  h('strong', null, t('importModeReplace')),
                  h('span', null, t('importModeReplaceHint')),
                ),
              ),
            ),
            h('div', {
              key: `report-${importMode}`,
              className: cx('pv-import-report', importMode === 'replace' && 'pv-import-report-danger'),
              role: 'region',
              'aria-label': t('importPreviewTitle'),
            },
            h('div', {
              className: 'pv-import-counts',
              role: 'status',
              'aria-live': 'polite',
              'aria-atomic': 'true',
            },
              importMode === 'replace'
                ? h('strong', null, t('importReplaceSummary', {
                  incoming: replace.templatesAdded,
                  categories: replace.categoriesAdded,
                  current: summary.current.templates,
                }))
                : h('strong', null, t('importMergeSummary', {
                  added: reviewedReport.templatesAdded,
                  present: reviewedReport.templatesAlreadyPresent,
                })),
              importMode === 'merge'
                ? h('span', { className: 'pv-import-subcount' }, t('importMergeCategories', {
                  added: reviewedReport.categoriesAdded,
                  present: reviewedReport.categoriesAlreadyPresent,
                }))
                : null,
              importMode === 'merge' && reviewedReport.templatesLimitSkipped > 0
                ? h('span', { className: 'pv-import-danger-text' }, t('importMergeLimit', {
                  count: reviewedReport.templatesLimitSkipped,
                  max: MAX_TEMPLATES,
                }))
                : null,
              importMode === 'merge' && reviewedReport.addedCategoryNames.length > 0
                ? h('span', { className: 'pv-import-new-cats' }, t('importNewCategories', {
                  names: reviewedReport.addedCategoryNames.join('、'),
                }))
                : null,
            ),
            importMode === 'merge' && (reviewedReport.categoryRemaps?.length || 0) > 0
              ? h('div', { className: 'pv-import-remaps' },
                h('strong', { className: 'pv-import-remaps-title' }, t('importRemapTitle')),
                h('ul', { className: 'pv-import-remaps-list' },
                  reviewedReport.categoryRemaps.map((remap, index) => h('li', { key: `${remap.sourceId}-${index}` },
                    h('span', null, t(
                      remap.reason === 'capacity'
                        ? 'importRemapCapacity'
                        : remap.reason === 'conflict' ? 'importRemapConflict' : 'importRemapMatched',
                      { name: remap.name, target: remap.targetName },
                    )),
                    remap.templates.length > 0
                      ? h('span', { className: 'pv-import-remap-titles' }, t('importRemapAffected', {
                        titles: remap.templates.join('、'),
                      }))
                      : null,
                  )),
                ),
              )
              : null,
            importMode === 'replace'
              ? h('div', { className: 'pv-import-warning' }, h(IconAlert, { size: 15 }), h('span', null, t('importReplaceWarning')))
              : null,
            titleList(
              importMode === 'replace'
                ? t('importReplaceTemplates', { count: replace.templatesAdded })
                : t('importNewTemplates', { count: merge.templatesAdded }),
              reviewedReport.addedTemplateTitles,
              'added',
              importMode === 'replace' ? 'replace' : 'add',
            ),
            importMode === 'merge'
              ? titleList(
                t('importPresentTemplates', { count: merge.templatesAlreadyPresent }),
                merge.presentTemplateTitles,
                'present',
                'present',
              )
              : null,
            importMode === 'merge'
              ? titleList(
                t('importLimitTemplates', { count: merge.templatesLimitSkipped }),
                merge.limitSkippedTemplateTitles,
                'limit',
                'skip',
              )
              : null,
            progress,
            ),
          ]
        }

        return h('div', { className: 'pv-import' },
          h('input', {
            ref: fileInputRef,
            type: 'file',
            accept: '.json,application/json',
            className: 'pv-file-input',
            tabIndex: -1,
            'aria-hidden': 'true',
            disabled: busy || saving,
            onChange: event => { void handleImportFile(event) },
          }),
          h('div', { className: 'pv-import-scroll' },
            h('div', { className: 'pv-import-head' },
              h('div', { className: 'pv-ai-title-row' },
                h('span', { className: 'pv-ai-icon', 'aria-hidden': true }, h(IconUpload, { size: 17 })),
                h('h3', { className: 'pv-editor-title' }, t('importTitle')),
              ),
              h('p', { className: 'pv-editor-sub' }, t('importSubtitle')),
            ),
            content,
          ),
          h('div', { className: 'pv-editor-footer pv-import-footer' },
            h('button', {
              ref: importCancelRef,
              type: 'button',
              className: 'pv-btn pv-btn-secondary',
              disabled: importStage === 'saving' || saving,
              onClick: cancelImportBackup,
            }, t('importCancel')),
            candidate ? h('button', {
              ref: importConfirmRef,
              type: 'button',
              className: cx('pv-btn', importMode === 'replace' ? 'pv-btn-danger-solid' : 'pv-btn-primary', 'pv-import-confirm'),
              disabled: busy || saving,
              onClick: () => { void confirmImportBackup() },
            },
            busy ? h('span', { className: 'pv-spinner', 'aria-hidden': true }) : importMode === 'replace' ? h(IconAlert, { size: 16 }) : h(IconCheck, { size: 16 }),
            h('span', null, busy ? t('importSaving') : importMode === 'replace' ? t('importConfirmReplace') : t('importConfirmMerge')),
            ) : h('button', {
              type: 'button',
              className: 'pv-btn pv-btn-primary pv-import-confirm',
              disabled: busy || saving || !importText.trim(),
              onClick: () => { void validateImportText(importText, '') },
            },
            busy ? h('span', { className: 'pv-spinner', 'aria-hidden': true }) : h(IconCheck, { size: 16 }),
            h('span', null, busy ? stageLabel : t('importValidate')),
            ),
          ),
        )
      }

      function renderAi() {
        const busy = aiStage !== null
        const buttonText = aiStage === 'thinking'
          ? t('aiGeneratingButton')
          : aiStage === 'saving'
            ? t('aiSavingButton')
            : aiResult ? t('aiRetrySave') : t('aiAction')
        return h('form', {
          className: 'pv-ai',
          noValidate: true,
          onSubmit: event => {
            event.preventDefault()
            if (aiStage === null) void runAiOrganize()
          },
        },
        h('div', { className: 'pv-ai-scroll' },
          h('div', { className: 'pv-ai-head' },
            h('div', { className: 'pv-ai-title-row' },
              h('span', { className: 'pv-ai-icon', 'aria-hidden': true }, h(IconSparkles, { size: 17 })),
              h('h3', { className: 'pv-editor-title' }, t('aiTitle')),
            ),
            h('p', { className: 'pv-editor-sub' }, t('aiSubtitle')),
          ),
          h('div', { className: 'pv-ai-privacy', id: 'pv-ai-privacy' },
            h(IconInfo, { size: 15 }),
            h('span', null, t('aiPrivacy')),
          ),
          aiError ? h('div', { id: 'pv-ai-error', className: 'pv-form-error', role: 'alert' },
            h(IconAlert, { size: 15 }), h('span', null, aiError)) : null,
          h('div', { className: 'pv-ai-field' },
            h('label', { className: 'pv-field-label', htmlFor: 'pv-ai-raw' },
              t('aiRawLabel'),
              h('span', { className: 'pv-field-count' }, t('aiRawCount', {
                count: aiRaw.length,
                max: MAX_AI_INPUT,
              })),
            ),
            h('textarea', {
              id: 'pv-ai-raw',
              ref: aiInputRef,
              className: 'pv-textarea pv-ai-textarea',
              value: aiRaw,
              rows: 12,
              maxLength: MAX_AI_INPUT,
              placeholder: t('aiRawPlaceholder'),
              readOnly: busy,
              spellCheck: false,
              required: true,
              'aria-required': 'true',
              'aria-busy': busy,
              'aria-label': t('aiRawLabel'),
              'aria-describedby': aiError ? 'pv-ai-error' : 'pv-ai-privacy',
              onChange: event => {
                setAiRaw(event.target.value)
                aiDraftIdRef.current = null
                setAiResult(null)
                setAiError('')
                setDirty(true)
                setNotice(current => (current && current.kind === 'info' ? null : current))
              },
              onKeyDown: event => {
                if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return
                event.preventDefault()
                if (aiStage === null) void runAiOrganize()
              },
            }),
          ),
          busy ? h('div', { className: 'pv-ai-progress', role: 'status', 'aria-live': 'polite' },
            h('div', { className: 'pv-spinner', 'aria-hidden': true }),
            h('div', null,
              h('strong', null, aiStage === 'thinking' ? t('aiGeneratingTitle') : t('aiSavingTitle')),
              h('p', null, aiStage === 'thinking' ? t('aiGeneratingHint') : t('aiSavingHint')),
            ),
          ) : null,
        ),
        h('div', { className: 'pv-editor-footer' },
          h('button', {
            type: 'button',
            className: 'pv-btn pv-btn-secondary',
            disabled: aiStage === 'saving' || saving,
            onClick: cancelAiImport,
          }, aiResult ? t('aiDiscardResult') : t('cancel')),
          h('button', {
            type: 'submit',
            className: 'pv-btn pv-btn-primary pv-ai-submit',
            disabled: busy || saving || !aiRaw.trim(),
          },
          busy ? h('span', { className: 'pv-spinner', 'aria-hidden': true }) : h(IconSparkles, { size: 16 }),
          h('span', null, buttonText),
          ),
        ),
        )
      }

      function renderEditor() {
        if (!form) return null
        const titleInvalid = formError === t('validationTitle')
        const contentInvalid = formError === t('validationContent')
        const tagsInvalid = formError === t('validationTags') || formError === t('validationTagLength')
        return h('form', {
          className: 'pv-editor',
          noValidate: true,
          onSubmit: event => { void handleSave(event) },
        },
        h('div', { className: 'pv-editor-scroll' },
          h('div', { className: 'pv-editor-head' },
            h('h3', { className: 'pv-editor-title' }, mode === 'create' ? t('newTemplateTitle') : t('editTemplateTitle')),
            h('p', { className: 'pv-editor-sub' }, mode === 'create' ? t('newTemplateHint') : t('editTemplateHint')),
          ),
          formError ? h('div', { id: 'pv-form-error', className: 'pv-form-error', role: 'alert' },
            h(IconAlert, { size: 15 }), h('span', null, formError)) : null,
          h('div', { className: 'pv-field' },
            h('label', { className: 'pv-field-label', htmlFor: 'pv-field-title' }, t('titleLabel')),
            h('input', {
              id: 'pv-field-title',
              ref: titleRef,
              className: 'pv-input',
              type: 'text',
              value: form.title,
              maxLength: MAX_TITLE,
              placeholder: t('titlePlaceholder'),
              disabled: saving,
              autoComplete: 'off',
              required: true,
              'aria-required': 'true',
              'aria-invalid': titleInvalid || undefined,
              'aria-describedby': titleInvalid ? 'pv-form-error' : undefined,
              onChange: event => updateField('title', event.target.value),
            }),
          ),
          h('div', { className: 'pv-field' },
            h('label', { className: 'pv-field-label', htmlFor: 'pv-field-description' },
              t('descriptionLabel'),
              h('span', { className: 'pv-field-note' }, t('optional')),
            ),
            h('input', {
              id: 'pv-field-description',
              className: 'pv-input',
              type: 'text',
              value: form.description,
              maxLength: MAX_DESCRIPTION,
              placeholder: t('descriptionPlaceholder'),
              disabled: saving,
              autoComplete: 'off',
              onChange: event => updateField('description', event.target.value),
            }),
          ),
          h('div', { className: 'pv-field-grid' },
            h('div', { className: 'pv-field' },
              h('label', { className: 'pv-field-label', htmlFor: 'pv-field-category' }, t('categoryLabel')),
              h('select', {
                id: 'pv-field-category',
                className: 'pv-select',
                value: form.categoryId,
                disabled: saving,
                onChange: event => updateField('categoryId', event.target.value),
              }, library.categories.map(category => h('option', { key: category.id, value: category.id }, category.name))),
            ),
            h('div', { className: 'pv-field' },
              h('label', { className: 'pv-field-label', htmlFor: 'pv-field-tags' },
                t('tagsLabel'),
                h('span', { className: 'pv-field-note' }, t('optional')),
              ),
              h('input', {
                id: 'pv-field-tags',
                ref: tagsRef,
                className: 'pv-input',
                type: 'text',
                value: form.tags,
                placeholder: t('tagsPlaceholder'),
                disabled: saving,
                autoComplete: 'off',
                'aria-invalid': tagsInvalid || undefined,
                'aria-describedby': tagsInvalid ? 'pv-form-error' : undefined,
                onChange: event => updateField('tags', event.target.value),
              }),
            ),
          ),
          h('div', { className: 'pv-field' },
            h('label', { className: 'pv-field-label', htmlFor: 'pv-field-content' },
              t('contentFieldLabel'),
              h('span', { className: 'pv-field-count' }, t('chars', { count: charLength(form.content) })),
            ),
            h('textarea', {
              id: 'pv-field-content',
              ref: contentRef,
              className: 'pv-textarea',
              value: form.content,
              rows: 10,
              maxLength: MAX_CONTENT,
              placeholder: t('contentPlaceholder'),
              disabled: saving,
              spellCheck: false,
              required: true,
              'aria-required': 'true',
              'aria-invalid': contentInvalid || undefined,
              'aria-describedby': contentInvalid ? 'pv-form-error' : undefined,
              onChange: event => updateField('content', event.target.value),
            }),
          ),
        ),
        h('div', { className: 'pv-editor-footer' },
          h('button', {
            type: 'button',
            className: 'pv-btn pv-btn-secondary',
            disabled: saving,
            onClick: cancelEditing,
          }, t('cancel')),
          h('button', {
            type: 'submit',
            className: 'pv-btn pv-btn-primary',
            disabled: saving,
          }, saving ? t('saving') : t('save')),
        ),
        )
      }

      return h('div', {
        className: 'pv-backdrop',
        onMouseDown: event => { if (event.target === event.currentTarget) requestClose() },
      }, h('div', {
        ref: dialogRef,
        className: 'pv-dialog',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'pv-dialog-title',
        'aria-describedby': 'pv-dialog-subtitle',
        tabIndex: -1,
      },
      h('header', { className: 'pv-header' },
        h('div', { className: 'pv-header-icon', 'aria-hidden': true }, h(IconBook, { size: 21 })),
        h('div', { className: 'pv-header-text' },
          h('h2', { id: 'pv-dialog-title', className: 'pv-title' }, t('dialogTitle')),
          h('p', { id: 'pv-dialog-subtitle', className: 'pv-subtitle' }, t('dialogSubtitle')),
        ),
        mode === 'preview' ? h('button', {
          type: 'button',
          className: 'pv-btn pv-ai-open-btn',
          disabled: saving,
          title: t('aiOpenTitle'),
          onClick: startAiImport,
        }, h(IconSparkles, { size: 16 }), h('span', null, t('headerAiOpen'))) : null,
        h('button', {
          type: 'button',
          className: 'pv-close',
          onClick: requestClose,
          disabled: saving,
          title: t('close'),
          'aria-label': t('close'),
        }, h(IconClose, { size: 18 })),
      ),
      renderNotice(),
      renderBody(),
      ))
    }

    return {
      inject: ['slots', 'locale'],
      __test: {
        sameTemplateFields,
        shouldForkEditOnConflict,
        planCreateTemplateIntent,
        planDuplicateTemplateIntent,
        planCategoryIntent,
        duplicateTemplateTitle,
        importConfirmRequest,
        computeInsertionTarget,
        composerHasStructuredNodes,
        focusComposerAfterInsert,
      },
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: DICT_ZH, en: DICT_EN }), 'prompt-vault: dictionaries')
        const t = ctx.locale.bind(NS)
        const subscribeLocale = listener => ctx.locale.subscribe(listener)
        const localeRevision = () => ctx.locale.getSnapshot().revision
        // The composer button lives in a session-scoped slot while the dialog
        // lives in the root-scoped shell overlay. This tiny external store owns
        // the hand-off without touching DOM outside our own React trees.
        const bridge = {
          open: false,
          toast: null,
          toastTimer: null,
          actions: null,
          triggerEl: null,
          composerEl: null,
          inputState: null,
          insertionTarget: null,
          version: 0,
          listeners: new Set(),
          subscribe(listener) {
            this.listeners.add(listener)
            return () => { this.listeners.delete(listener) }
          },
          getVersion() {
            return this.version
          },
          emit() {
            this.version += 1
            for (const listener of [...this.listeners]) listener()
          },
          openDialog(inputActions, triggerEl, inputState) {
            this.actions = inputActions
            this.triggerEl = triggerEl
            this.inputState = inputState || null
            this.insertionTarget = null
            this.open = true
            this.emit()
          },
          closeDialog(restoreFocus = true) {
            if (!this.open) return
            this.open = false
            this.emit()
            if (!restoreFocus) return
            const element = this.triggerEl
            requestAnimationFrame(() => {
              if (element && element.isConnected) element.focus({ preventScroll: true })
            })
          },
          showToast(text) {
            this.toast = text
            clearTimeout(this.toastTimer)
            this.toastTimer = setTimeout(() => {
              this.toast = null
              this.emit()
            }, 2800)
            this.emit()
          },
        }
        ctx.effect(() => () => {
          clearTimeout(bridge.toastTimer)
          bridge.toast = null
          bridge.open = false
          bridge.composerEl = null
          bridge.inputState = null
          bridge.insertionTarget = null
          bridge.listeners.clear()
        }, 'prompt-vault: overlay bridge')
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'prompt-vault',
          order: 20,
          locale: NS,
          label: () => t('trigger'),
        }, props => h(PromptVaultLauncher, {
          inputActions: props.inputActions,
          useInput: props.useInput,
          t,
          bridge,
          subscribeLocale,
          localeRevision,
        })))
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'prompt-vault.overlay',
          order: 50,
          locale: NS,
        }, () => h(PromptVaultOverlay, {
          t,
          bridge,
          subscribeLocale,
          localeRevision,
        })))
      },
    }
  },
})
