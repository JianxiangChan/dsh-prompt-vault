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
      if (!target || target.preferEnd || typeof target.offset !== 'number' || typeof selection.modify !== 'function') {
        range.collapse(false)
        selection.removeAllRanges()
        selection.addRange(range)
        return true
      }
      range.collapse(true)
      selection.removeAllRanges()
      selection.addRange(range)
      for (let index = 0; index < target.offset; index += 1) selection.modify('move', 'forward', 'character')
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
  .pv-sidebar-footer{margin-top:8px;padding-top:0;border-top:0;}
  .pv-add-cat{width:auto;height:30px;padding:0 12px;border-radius:999px;margin:0 auto;}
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

      const dialogRef = useRef(null)
      const searchRef = useRef(null)
      const titleRef = useRef(null)
      const contentRef = useRef(null)
      const categoryInputRef = useRef(null)
      const addCategoryRef = useRef(null)
      const tagsRef = useRef(null)
      const retryRef = useRef(null)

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
        }, 2800)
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
            : mode === 'preview' ? searchRef.current : titleRef.current
          if (target) target.focus({ preventScroll: true })
          else root.focus({ preventScroll: true })
        })
        return () => cancelAnimationFrame(frame)
      }, [library, mode, notice, loadState])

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
        setMode('preview')
        setEditingId(null)
        setDirty(false)
        setFormError('')
        setNotice(null)
      }

      function updateField(field, value) {
        if (savingRef.current) return
        setForm(current => ({ ...current, [field]: value }))
        setDirty(true)
        setFormError('')
        setNotice(current => (current && current.kind === 'info' ? null : current))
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
          savedId = makeId('tpl')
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
        const saved = await commit(draft, {
          onConflict: latest => {
            const before = library.templates.find(template => template.id === editingId)
            const remote = latest.templates.find(template => template.id === editingId)
            if (!shouldForkEditOnConflict(mode, before, remote)) return undefined
            // The target was edited or removed elsewhere (or it was a new
            // template). Keep the user's edits, but never write them over the
            // newer version: turn this draft into an additive new template.
            setMode('create')
            setEditingId(null)
            setDirty(true)
            setFormError('')
            return 'editConflictPreserved'
          },
        })
        if (!saved) return
        const savedTemplate = saved.templates.find(template => template.id === savedId)
        if (!savedTemplate) {
          setNotice({ kind: 'error', text: t('saveNotApplied') })
          return
        }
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
        const sourceTitle = Array.from(source.title)
        const title = sourceTitle.length + charLength(suffix) > MAX_TITLE
          ? sourceTitle.slice(0, Math.max(1, MAX_TITLE - charLength(suffix))).join('') + suffix
          : source.title + suffix
        const id = makeId('tpl')
        const copy = { ...source, id, title, builtin: false, favorite: false }
        const index = library.templates.findIndex(item => item.id === source.id)
        const templates = library.templates.slice()
        templates.splice(index + 1, 0, copy)
        const saved = await commit({ ...library, templates }, {
          successKey: 'duplicatedNotice',
          params: { title },
          onSuccess: () => {
            setQuery('')
            setActiveFilter(previous => (
              previous === ALL || previous === copy.categoryId
            ) ? previous : ALL)
            setSelectedId(id)
          },
        })
        return saved
      }

      function cancelAddCategory() {
        if (savingRef.current) return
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
        if (library.categories.length >= MAX_CATEGORIES) {
          setNotice({ kind: 'error', text: t('categoryTooMany') })
          return
        }
        const folded = name.toLocaleLowerCase()
        if (library.categories.some(category => category.name.toLocaleLowerCase() === folded)) {
          setNotice({ kind: 'error', text: t('categoryExists') })
          return
        }
        const id = makeId('custom')
        const draft = {
          ...library,
          categories: [...library.categories, { id, name, builtin: false }],
        }
        await commit(draft, {
          successKey: 'categoryAddedNotice',
          params: { name },
          onSuccess: () => {
            setAddingCategory(false)
            setCategoryDraft('')
            setActiveFilter(id)
            setSelectedId(null)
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
              const state = bridge.inputState
              const plain = !state || state.occurrences.length === 0
              const atEnd = !!state && plain && span.start === span.end && span.start >= state.draft.length
              bridge.insertionTarget = {
                offset: span.start + selected.content.length,
                preferEnd: atEnd || !plain,
              }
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
          h('div', { className: 'pv-sidebar-footer' }, footer),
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
      __test: { sameTemplateFields, shouldForkEditOnConflict },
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
