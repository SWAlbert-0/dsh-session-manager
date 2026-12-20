window.__ModuleLoader__.load({
  id: '@albert-wu/dsh-session-manager',
  factory(require) {
    const { createElement: h, useEffect, useState, useRef } = require('react')
    const dictionaries = {
      zh: {
        insights: '用量分析', trend: '近 7 天', projects: '项目排行', models: '模型分布',
        scope: '已索引会话 · Token · 排行按全部时间统计', unknown: '未记录模型',
        readOnly: '此存储不支持文件回收，请使用归档', tooLarge: '导出内容过大，请分批导出',
        candidates: '清理候选', candidateHelp: '超过 30 天未活跃或大于 10 MiB，排除运行中、置顶及不可回收会话',
        zip: '按项目导出 ZIP',
        filter: '筛选',
        collapse: '收起统计',
        expand: '显示统计',
        sort: '排序',
        asc: '升序',
        desc: '降序',
        today: '今天',
        yesterday: '昨天',
        searching: '搜索正文中…',
        lifetime: '累计 Token',
        usage: '累计轮数',
        cancel: '取消',
        noRecent: '暂无用户消息',
        allProjects: '全部项目',
        allStatus: '全部状态',
        noTrash: '回收站为空',
        searchMeta: '搜索标题、路径或 ID',
        rangeError: '请检查日期或体积范围',
        conflicts: '账本冲突',
        pinned: '已置顶',
        metricsHelp: '累计指标包含已删除和已丢失的会话',
        noData: '暂无会话',
        openDetails: '查看详情',
        allTrash: '本次将清空全部回收站，包括筛选外的会话。',
        lostAt: '丢失时间',
        nav: '会话管理',
        all: '全部',
        main: '主会话',
        sub: '子代理',
        archived: '已归档',
        deleted: '已删除',
        bin: '回收站',
        active: '正常',
        orphan: '未关联项目',
        empty: '空目录',
        cleanEmpty: '清理空目录',
        emptyScope: '将直接移除所有项目中符合条件的空会话目录，不受当前筛选限制，不经过回收站。已索引、仍挂载或包含任何内容的目录都会跳过。',
        emptyNone: '没有可安全清理的空目录',
        emptyRemoved: '已清理',
        emptySkipped: '已跳过',
        emptyFailed: '失败',
        expired: '清理预览已过期，请重新确认',
        unindexed: '未索引',
        lost: '已丢失',
        purged: '已清除',
        live: '当前回合仍在运行，请等待结束或先停止',
        idleLocked: '回合已结束，但会话写锁尚未释放。请重启 DSH，在重新打开该会话前重试。',
        running: '运行中',
        busy: '无法获得独占写权限',
        unsafePath: '存储位置不受支持',
        missing: '会话不可用，请刷新',
        changed: '会话已变化，请刷新',
        conflict: '目标已存在或记录冲突',
        confirm: '确定继续？',
        invalid: '请求无效',
        ledgerError: '账本格式错误',
        loading: '正在读取索引…',
        scan: '更新统计',
        refresh: '刷新',
        search: '搜索标题、路径或会话正文',
        project: '项目',
        status: '状态',
        title: '标题',
        lastActiveAt: '最近活跃',
        createdAt: '创建时间',
        duration: '时长',
        turns: '轮数',
        events: '事件',
        messages: '消息',
        sizeBytes: '体积',
        tokensIn: '输入',
        tokensOut: '输出',
        tokens: '总 Token',
        source: '来源',
        from: '活跃起日',
        to: '活跃止日',
        min: '大于 MiB',
        max: '小于 MiB',
        older: '超过 30 天未活跃',
        clear: '重置',
        open: '打开会话',
        copy: '复制 ID',
        copied: '已复制',
        close: '关闭',
        parent: '父会话',
        children: '子会话',
        recent: '最近的用户消息',
        archive: '归档',
        unarchive: '取消归档',
        pin: '置顶',
        unpin: '取消置顶',
        trash: '移入回收站',
        remove: '删除会话',
        restore: '恢复',
        purge: '彻底清除',
        emptyBin: '清空回收站',
        undo: '撤销',
        trashed: '已移入回收站',
        failed: '操作失败',
        done: '已完成',
        warning: '文件将永久删除，无法恢复。统计记录会保留。',
        type: '请输入 DELETE 确认',
        indexed: '索引会话',
        disk: '磁盘占用',
        total: '累计（含已删除）',
        selected: '已选',
        results: '条结果',
        result: '条结果',
        none: '没有匹配的会话',
        resetSelection: '取消选择',
        deletedAt: '删除时间',
        purgedAt: '清除时间',
        error: '部分会话暂时无法读取',
        export: '导出',
        allSelect: '全选',
        details: '详情',
      },
      en: {
        insights: 'Usage', trend: 'Last 7 days', projects: 'Top projects', models: 'Models',
        scope: 'Indexed sessions · Tokens · All-time rankings', unknown: 'Model not recorded',
        readOnly: 'File recovery unavailable. Use archive instead.', tooLarge: 'Export too large. Split the selection.',
        candidates: 'Review cleanup', candidateHelp: 'Inactive for 30 days or over 10 MiB. Excludes running, pinned and unsupported sessions.',
        zip: 'ZIP by project',
        filter: 'Filters',
        collapse: 'Hide overview',
        expand: 'Show overview',
        sort: 'Sort by',
        asc: 'Ascending',
        desc: 'Descending',
        today: 'Today',
        yesterday: 'Yesterday',
        searching: 'Searching…',
        lifetime: 'Lifetime tokens',
        usage: 'Lifetime turns',
        cancel: 'Cancel',
        noRecent: 'No user messages',
        allProjects: 'All projects',
        allStatus: 'All states',
        noTrash: 'Trash is empty',
        searchMeta: 'Search titles, paths or IDs',
        rangeError: 'Check date or size range',
        conflicts: 'Ledger conflicts',
        pinned: 'Pinned',
        metricsHelp: 'Includes deleted and lost sessions',
        noData: 'No sessions',
        openDetails: 'View details',
        allTrash: 'This empties all trash, including hidden results.',
        lostAt: 'Lost on',
        nav: 'Sessions',
        all: 'All',
        main: 'Main',
        sub: 'Subagents',
        archived: 'Archived',
        deleted: 'Deleted',
        bin: 'Trash',
        active: 'Active',
        orphan: 'Orphan',
        empty: 'Empty',
        cleanEmpty: 'Clean empty folders',
        emptyScope: 'Remove eligible empty session folders across all projects, regardless of filters. This bypasses Trash. Indexed or mounted sessions and folders with any files or subfolders will be skipped.',
        emptyNone: 'No empty folders can be safely removed',
        emptyRemoved: 'Removed',
        emptySkipped: 'Skipped',
        emptyFailed: 'Failed',
        expired: 'Cleanup preview expired. Please review again.',
        unindexed: 'Unindexed',
        lost: 'Lost',
        purged: 'Purged',
        live: 'A turn is running. Wait for it to finish or stop it first.',
        idleLocked: 'The agent is idle but a writer still owns the session. Restart DSH and retry before reopening it.',
        running: 'Live',
        busy: 'Cannot acquire write access',
        unsafePath: 'Unsupported storage location',
        missing: 'Session unavailable, refresh first',
        changed: 'Session changed, refresh first',
        conflict: 'Destination exists or record conflict',
        confirm: 'Continue?',
        invalid: 'Invalid request',
        ledgerError: 'Invalid ledger',
        loading: 'Reading index…',
        scan: 'Update metrics',
        refresh: 'Refresh',
        search: 'Search titles, paths or messages',
        project: 'Project',
        status: 'Status',
        title: 'Title',
        lastActiveAt: 'Last active',
        createdAt: 'Created',
        duration: 'Duration',
        turns: 'Turns',
        events: 'Events',
        messages: 'Messages',
        sizeBytes: 'Size',
        tokensIn: 'Input',
        tokensOut: 'Output',
        tokens: 'Tokens',
        source: 'Source',
        from: 'Active from',
        to: 'Active until',
        min: 'Over MiB',
        max: 'Under MiB',
        older: 'Older than 30 days',
        clear: 'Reset',
        open: 'Open session',
        copy: 'Copy ID',
        copied: 'Copied',
        close: 'Close',
        parent: 'Parent',
        children: 'Children',
        recent: 'Recent user messages',
        archive: 'Archive',
        unarchive: 'Unarchive',
        pin: 'Pin',
        unpin: 'Unpin',
        trash: 'Move to trash',
        remove: 'Delete session',
        restore: 'Restore',
        purge: 'Purge',
        emptyBin: 'Empty trash',
        undo: 'Undo',
        trashed: 'Moved to trash',
        failed: 'Action failed',
        done: 'Completed',
        warning: 'Files will be permanently deleted. Statistics will remain.',
        type: 'Type DELETE to confirm',
        indexed: 'Indexed',
        disk: 'On disk',
        total: 'Lifetime including deleted',
        selected: 'Selected',
        results: 'results',
        result: 'result',
        none: 'No matching sessions',
        resetSelection: 'Deselect',
        deletedAt: 'Deleted',
        purgedAt: 'Purged',
        error: 'Some sessions could not be read',
        export: 'Export',
        allSelect: 'Select all',
        details: 'Details',
      },
    }
    const ns = 'session-manager'
    const fmt = (n) => (n == null ? '—' : n.toLocaleString())
    const bytes = (n) =>
      n >= 1048576
        ? (n / 1048576).toFixed(2) + ' MiB'
        : n >= 1024
          ? (n / 1024).toFixed(1) + ' KiB'
          : n + ' B'
    const date = (n) => (n ? new Date(n).toLocaleString() : '—')
    const duration = (n) =>
      n == null
        ? '—'
        : Math.floor(n / 3600000) +
          'h ' +
          (Math.floor(n / 60000) % 60) +
          'm ' +
          (Math.floor(n / 1000) % 60) +
          's'
    const sum = (rows) => bytes(rows.reduce((n, r) => n + r.sizeBytes, 0))
    const Icon = ({ size = 18, bin = false }) =>
      h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinejoin: 'round',
          strokeLinecap: 'round',
          'aria-hidden': true,
        },
        h('path', {
          d: bin
            ? 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7'
            : 'M3 4h18v14H10l-5 4v-4H3ZM7 9h10M7 13h6',
        }),
      )
    const Bin = () => h(Icon, { bin: true, size: 16 })
    async function rpc(action, data = {}, signal) {
      const res = await fetch('/api/session-manager/rpc', {
        signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Session-Manager': '1' },
        body: JSON.stringify({ action, ...data }),
      })
      const result = await res.json()
      if (!res.ok) throw Error(result.error)
      return result.value
    }
    const style = /* CSS */ `
.dsm,.dsm-confirm,.dsm-icon {
 --ink:var(--dsw-alias-label-primary);--muted:var(--dsw-alias-label-secondary);
 --paper:var(--dsw-alias-bg-base);--panel:var(--dsw-alias-bg-layer-1);
 --hover:var(--dsw-alias-interactive-bg-hover);--line:var(--dsw-alias-border-l2);
 --blue:color-mix(in srgb,var(--dsw-static-deepseek-500,#4176e6) 76%,var(--ink));
 --wash:color-mix(in srgb,var(--blue) 9%,transparent);
 --danger:var(--dsw-alias-state-error-primary);--radius:var(--dsw-radius-sm,8px);
 color:var(--ink);font:13px/1.5 var(--dsw-font-family,system-ui);font-variant-numeric:tabular-nums
}
.dsm{position:relative;container:dsm / inline-size;display:flex;flex-direction:column;isolation:isolate;height:100%;width:100%;min-height:0;min-width:0;background:var(--paper)}
.dsm *,.dsm-confirm,.dsm-confirm *{box-sizing:border-box}
.dsm .body{display:flex;flex-direction:column;gap:12px;overflow:auto;flex:1;min-height:0;padding:24px clamp(16px,3cqw,40px) 16px}
.dsm :is(button,input,select),.dsm-confirm :is(button,input),.dsm-icon{font:inherit;color:inherit;margin:0;max-width:100%;min-width:0;accent-color:var(--blue)}
.dsm :is(button,input:not([type=checkbox]),select),.dsm-confirm :is(button,input){border:1px solid var(--line);border-radius:var(--radius);padding:0 11px;height:34px;background:var(--panel)}
.dsm button,.dsm-confirm button,.dsm-icon{display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;cursor:pointer;flex:none}
.dsm svg,.dsm-icon svg{display:block;flex:none}
.dsm button:hover:not(:disabled),.dsm-icon:hover,.dsm-confirm button:hover:not(:disabled){background:var(--hover)}
.dsm button:disabled,.dsm-confirm button:disabled{opacity:.45;cursor:default}
.dsm :focus-visible,.dsm-confirm :focus-visible,.dsm-icon:focus-visible{outline:2px solid var(--blue);outline-offset:1px}
.dsm-icon,.dsm button.quiet{background:transparent;border:0;padding:6px;border-radius:var(--radius);color:var(--muted)}
.dsm-icon{height:auto;font-size:12px}
.dsm .danger,.dsm-icon.danger:hover{color:var(--danger)}
.dsm button.primary,.dsm-confirm button.primary{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted);border:0}
.dsm-confirm button.destructive{color:white;background:var(--danger);border:0}
.dsm button.primary:hover:not(:disabled),.dsm-confirm button:is(.destructive,.primary):hover:not(:disabled){background:var(--dsw-alias-button-primary-hover);color:var(--dsw-alias-label-primary-inverted)}
.dsm-confirm{margin:auto;width:min(414px,92vw);padding:22px;background:var(--panel);border:1px solid var(--line);border-radius:var(--dsw-radius-lg);box-shadow:var(--dsw-shadow-lv3)}
.dsm-confirm::backdrop{background:rgb(10 16 29/.36)}
.dsm-confirm p{margin:0 0 16px;white-space:pre-line;overflow-wrap:anywhere;max-height:50vh;overflow:auto;line-height:1.85}
.dsm-confirm input{display:block;width:100%;margin:6px 0 18px}
.dsm-confirm>div,.dsm .row{display:flex;align-items:center;gap:8px;min-width:0}
.dsm-confirm>div{justify-content:flex-end}
.dsm .spacer{flex:1}
.dsm h2,.dsm h3,.dsm h4,.dsm p,.dsm dl,.dsm dd{margin:0}
.dsm .head{flex-wrap:wrap}
.dsm h2{font-size:22px;letter-spacing:-.5px;font-weight:650}
.dsm h3{font-size:17px;line-height:1.5}
.dsm h4{font-size:13px;font-weight:600}
.dsm small,.dsm .muted,.dsm dt{font-size:12px;color:var(--muted)}
.dsm .metrics{display:grid;grid-template-columns:1fr 1fr 1.25fr 1fr;border:1px solid var(--line);border-radius:var(--dsw-radius-md);background:var(--panel);padding:16px 0}
.dsm .metric{min-width:0;padding:0 clamp(12px,1.8cqw,28px);display:grid;gap:5px;align-content:start;overflow-wrap:anywhere}
.dsm .metric+.metric{border-left:1px solid var(--line)}
.dsm .metric svg,.dsm .blue{color:var(--blue)}
.dsm .metric strong{font-size:clamp(18px,2.1cqw,25px);line-height:1.3;font-weight:600;letter-spacing:-.4px}
.dsm .tabs{border-bottom:1px solid var(--line);gap:clamp(12px,2cqw,28px);overflow-x:auto;scrollbar-width:thin}
.dsm .tabs button{position:relative;height:39px;border:0;border-radius:0;padding:0;background:transparent;color:var(--muted);outline-offset:-2px}
.dsm .tabs button:hover:not(:disabled){background:none;color:var(--ink)}
.dsm .tabs button.on{font-weight:600;color:var(--blue);box-shadow:inset 0 -2px var(--blue)}
.dsm .tabs b,.dsm-icon b{font-weight:500;font-size:11px;line-height:18px;min-width:19px;border-radius:10px;background:var(--hover);padding:0 5px}
.dsm .tabs .on b,.dsm button.pressed{color:var(--blue);background:var(--wash)}

.dsm .searchbox{position:relative;flex:1;min-width:120px}
.dsm .searchbox svg{position:absolute;left:11px;top:9px;color:var(--muted)}
.dsm .searchbox input[type=search]{width:100%;padding-left:34px}
.dsm select{cursor:pointer;max-width:19cqw;text-overflow:ellipsis}
.dsm .filters{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;padding:14px;background:var(--hover);border-radius:var(--radius)}
.dsm .filters label{display:grid;gap:5px;flex:1;min-width:120px}
.dsm .filters select{max-width:100%;width:100%}
.dsm .filters input{width:100%}
.dsm .tools,.dsm .metrics,.dsm .tabs,.dsm .head{flex-shrink:0}
.dsm .tools{flex-wrap:wrap}
.dsm .sort{gap:2px}
.dsm .sort select{border-color:transparent;background:transparent;padding:0 4px;height:28px;font-size:12px;color:var(--muted)}
.dsm select option{background:var(--panel);color:var(--ink)}
.dsm .list{flex:1 0 185px;overflow:auto;scrollbar-width:thin;overscroll-behavior:contain;border:1px solid var(--line);border-radius:var(--dsw-radius-md)}
.dsm table{font:inherit;color:var(--ink);font-variant-numeric:tabular-nums;border-spacing:0;border-collapse:separate;table-layout:fixed;width:100%;text-align:left}
.dsm th,.dsm td{padding:11px 10px;vertical-align:middle;white-space:nowrap;border-bottom:1px solid var(--line);overflow:hidden;text-overflow:ellipsis}
.dsm th{position:sticky;top:0;z-index:1;padding-block:4px;background:color-mix(in srgb,var(--ink) 3%,var(--panel));font-size:12px;color:var(--muted);font-weight:500}
.dsm th button.quiet{height:30px;padding:0 2px;gap:4px}
.dsm th button.sorted{color:var(--blue)}
.dsm tr:last-child td{border-bottom:0}
.dsm td:first-child,.dsm th:first-child{width:42px;text-align:center;padding-right:0}
.dsm input[type=checkbox]{display:block;cursor:pointer;width:15px;height:15px;margin:auto}
.dsm .status{width:13%}
.dsm .lastActiveAt,.dsm .deletedAt{width:15%}
.dsm .messages,.dsm .sizeBytes{width:10%;text-align:right}
.dsm .tokens{width:16%;text-align:right}
.dsm .go{width:44px;padding-inline:4px}
.dsm tbody tr{cursor:pointer}
.dsm tbody tr:hover{background:var(--hover)}
.dsm tbody tr.mark{background:var(--wash)}
.dsm .ellipsis{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.dsm button.name{display:block;text-align:left;padding:0;height:auto;border:0;background:none;font-weight:550;flex:0 1 auto}
.dsm button.name:hover:not(:disabled){background:none;color:var(--blue)}
.dsm .project{margin-top:3px;font-size:12px;color:var(--muted)}
.dsm .tag{display:inline-flex;align-items:center;font-size:12px;gap:6px;color:var(--muted)}
.dsm .tag:before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}
.dsm .active:before{background:var(--dsw-alias-state-success-primary)}
.dsm .running{color:var(--blue)}
.dsm .lost:before,.dsm .orphan:before,.dsm .unindexed:before{background:var(--dsw-alias-state-warn-primary)}
.dsm .bar{height:4px;display:flex;background:var(--hover);margin:5px 0 0 auto;border-radius:4px;overflow:hidden;width:min(100%,100px)}
.dsm .bar i{background:var(--blue)}
.dsm .bar i+i{background:color-mix(in srgb,var(--blue) 45%,var(--panel))}
.dsm .empty-state{padding:32px 12px;display:grid;justify-items:center;gap:10px;color:var(--muted)}
.dsm .batch{padding:10px 16px;border-top:1px solid var(--line);flex-wrap:wrap;max-height:40%;overflow:auto;background:var(--panel);box-shadow:var(--dsw-shadow-lv1)}
.dsm .batch button{height:31px;padding-inline:8px}
.dsm .scrim{position:absolute;inset:0;z-index:4;background:rgb(10 16 29/.24);display:flex;justify-content:flex-end}
.dsm aside{width:min(440px,100%);background:var(--panel);overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;box-shadow:var(--dsw-shadow-lv3);padding:0 20px 24px}
.dsm aside .top{position:sticky;top:0;background:var(--panel);padding:12px 0;border-bottom:1px solid var(--line);margin-bottom:18px}
.dsm aside dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px 16px}
.dsm aside dd{text-align:right}
.dsm aside p{white-space:pre-wrap;background:var(--hover);padding:10px;border-radius:var(--radius)}
.dsm aside .info{display:grid;gap:14px}
.dsm aside .group{display:grid;gap:9px;border-top:1px solid var(--line);padding-top:14px}
.dsm .mobile,.dsm .narrow,.dsm .filters label.mobile{display:none}

.dsm .tools.muted{margin-block:-5px}
.dsm .tabs .deleted{margin-left:auto}

.dsm .tag{max-width:100%}
.dsm .tag:before{flex:none}
.dsm .tag span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsm .spin{animation:dsm-spin 1s linear infinite}
@keyframes dsm-spin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.dsm .spin{animation:none}}
.dsm .insights{flex:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 24px;padding:14px 18px;border:1px solid var(--line);border-radius:var(--dsw-radius-md);background:var(--panel)}
.dsm .insights small{grid-column:1/-1}
.dsm .rank{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;position:relative;padding:4px 0;font-size:12px}
.dsm .rank i{position:absolute;bottom:0;height:2px;background:var(--blue);border-radius:2px}
.dsm .rank b{font-weight:500}
.dsm .insights section{min-width:0}
.dsm .insights strong{display:block;margin-bottom:5px}
.dsm .metrics{background:linear-gradient(110deg,var(--wash),transparent 55%),var(--panel)}
.dsm .list{scrollbar-gutter:stable;overflow-anchor:none}
.dsm .list tbody tr:not(.pad){height:68px}
.dsm .list tbody tr:focus-within{background:var(--wash)}
@container dsm (max-width:750px){
 .dsm .insights{grid-template-columns:1fr;max-height:240px;overflow:auto}
 .dsm .list tbody tr:not(.pad){height:88px}
}
@container dsm (max-width:900px){
 .dsm .messages{display:none}
 .dsm .status{width:15%}.dsm .tokens{width:17%}.dsm .sizeBytes{width:14%}
 .dsm .lastActiveAt,.dsm .deletedAt{width:18%}
}
@container dsm (max-width:750px){
 .dsm .metrics{grid-template-columns:1fr 1fr;padding:12px 0;row-gap:14px}
 .dsm .metric:nth-child(3){border:0}
 .dsm .metric{gap:2px}
 .dsm .sizeBytes,.dsm .go,.dsm .wide{display:none}
 .dsm .narrow{display:inline-flex}
 .dsm .status{width:18%}.dsm .tokens{width:21%;padding-right:14px}
 .dsm .lastActiveAt,.dsm .deletedAt{width:21%}
 .dsm .body{gap:12px;padding:14px}
 .dsm .tools select{max-width:26cqw}
 .dsm .filters select{max-width:100%}
}
@container dsm (max-width:650px){
 .dsm .tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 6px;padding-bottom:6px}
 .dsm .tabs button{font-size:12px;height:30px;border-radius:var(--radius)}
 .dsm .tabs button.on{box-shadow:none;background:var(--wash)}
 .dsm .tabs .deleted{margin:0}
 .dsm .tabs .bin svg{display:none}
}
@container dsm (max-width:580px){
 .dsm .mobile{display:flex} .dsm .filters label.mobile{display:grid}
 .dsm .status,.dsm .lastActiveAt,.dsm .deletedAt,.dsm .tools>.desktop,.dsm .desktop{display:none}
 .dsm .tokens{width:29%}
 .dsm .row.tools{gap:6px}
 .dsm .metric small{font-size:11px}
 .dsm .metric strong{font-size:17px}
 .dsm .sort select{max-width:31cqw}
 .dsm td:first-child,.dsm th:first-child{width:30px;padding-left:6px}
 .dsm .mobile.muted{font-size:11px;gap:6px}
 .dsm .mobile .tag{font-size:inherit;max-width:50%}
 .dsm .batch{gap:5px;padding:8px}
 .dsm .head h2{font-size:19px}
 .dsm .filters label{min-width:min(130px,100%)}
 .dsm .tools .searchbox{min-width:90px}
 .dsm td,.dsm th{padding-inline:6px}
}
`
    const shapes = {
      refresh: 'M20 10a8 8 0 1 0-1.5 7M20 4v6h-6',
      search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
      filter:
        'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
      disk: 'M3 14l3-9h12l3 9v5H3ZM3 14h18M16 16.5h1',
      lifetime: 'M12 2l10 5-10 5L2 7ZM2 12l10 5 10-5M2 17l10 5 10-5',
      usage: 'M3 8h17l-4-4M21 16H4l4 4',
      close: 'M6 6l12 12M6 18 18 6',
      open: 'M14 4h6v6M20 4 10 14M10 5H4v15h15v-6',
      collapse: 'M6 15l6-6 6 6',
      expand: 'M6 9l6 6 6-6',
      asc: 'M12 20V4m-6 6 6-6 6 6',
      desc: 'M12 4v16m-6-6 6 6 6-6',
      copy: 'M9 9h11v12H9zM5 15H3V3h11v2',
      pin: 'M14 3l7 7-4 1-4 5-1 4-8-8 4-1 5-4zM8 16l-5 5',
      archive: 'M3 4h18v5H3ZM5 9v11h14V9M10 13h4',
      restore: 'M4 4v6h6M4 10a8 8 0 1 1 1 7',
      export: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
      sub: 'M6 3v9a4 4 0 0 0 4 4h10m-5-5 5 5-5 5',
    }
    const glyph = (key, size = 16, cls = '') =>
      h(
        'svg',
        {
          width: size,
          height: size,
          className: cls,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', { d: shapes[key] }),
      )
    return {
      inject: ['slots', 'locale', 'contextMenus', 'uiWorkspace', 'layout'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(ns, dictionaries))
        const t = ctx.locale.bind(ns),
          menus = ctx.contextMenus
        let initial = 'all'
        const events = new EventTarget()
        const notice = (e) => menus.notify(dictionaries.en[e.message] ? t(e.message) : e.message, false)
        // Window.prompt/confirm are unreliable in the Desktop shell, so every
        // confirmation uses one modal <dialog> and resolves with a boolean.
        function ask(text, { label, requireText, danger } = {}) {
          return new Promise((resolve) => {
            const dialog = document.createElement('dialog')
            dialog.className = 'dsm-confirm'
            const message = document.createElement('p')
            message.textContent = text + (requireText ? '\n' + t('type') : '')
            dialog.setAttribute('aria-label', label)
            const input = requireText ? document.createElement('input') : null
            if (input) {
              input.setAttribute('aria-label', t('type'))
              input.placeholder = requireText
            }
            const cancel = document.createElement('button')
            cancel.textContent = t('cancel')
            const submit = document.createElement('button')
            submit.textContent = label || t('confirm')
            submit.className = danger ? 'destructive' : 'primary'
            submit.disabled = !!requireText
            cancel.onclick = () => dialog.close()
            if (input) input.oninput = () => (submit.disabled = input.value.trim() !== requireText)
            submit.onclick = () => {
              if (requireText && input.value.trim() !== requireText) return
              dialog.returnValue = 'confirmed'
              dialog.close()
            }
            const done = (event) => {
              if (event.target !== dialog) return
              dialog.removeEventListener('close', done)
              dialog.remove()
              resolve(dialog.returnValue === 'confirmed')
            }
            dialog.addEventListener('close', done)
            const controls = document.createElement('div')
            controls.append(cancel, submit)
            const sheet = document.createElement('style')
            sheet.textContent = style
            dialog.append(sheet, message, ...(input ? [input] : []), controls)
            document.body.append(dialog)
            dialog.showModal()
            const focusTarget = input || cancel
            focusTarget.focus()
          })
        }
        async function perform(action, rows, undo = false, emptyAll = false) {
          const ids = rows.map((r) => r.id)
          const message = [
            t(action) + ' · ' + ids.length + ' · ' + sum(rows),
            ...rows.slice(0, 3).map((r) => r.title),
          ].join('\n')
          if (!undo) {
            const purge = action === 'purge'
            const accepted = await ask(
              purge ? message + '\n\n' + (emptyAll ? t('allTrash') + '\n' : '') + t('warning') : message,
              {
                label: t(purge ? 'purge' : action),
                danger: purge || action === 'trash',
                requireText: purge ? 'DELETE' : undefined,
              },
            )
            if (!accepted) return
          }
          const { done, failed } = await rpc(action, { ids, confirmed: action === 'purge' })
          events.dispatchEvent(new Event('refresh'))
          if (done.length) {
            if (action === 'trash')
              menus.notify(t('trashed') + ' · ' + done.length, true, {
                label: t('undo'),
                failureLabel: t('failed'),
                run: () =>
                  perform(
                    'restore',
                    rows.filter((r) => done.includes(r.id)),
                    true,
                  ),
              })
            else menus.notify(t('done') + ' · ' + done.length, true)
          }
          if (failed.length)
            menus.notify(
              failed
                .map(({ id, error }) => id + ' · ' + (dictionaries.en[error] ? t(error) : error))
                .join('\n'),
              false,
            )
        }
        async function remove(sessionId) {
          try {
            const rows = await rpc('preview', { ids: [sessionId] })
            if (!rows.length) throw Error('missing')
            if (rows[0].fileBacked === false) throw Error('readOnly')
            await perform('trash', rows)
          } catch (e) {
            notice(e)
          }
        }
        function Footer({ wide }) {
          const [count, set] = useState(0)
          useEffect(() => {
            const update = () => rpc('count').then(set).catch(notice)
            update()
            events.addEventListener('refresh', update)
            return () => events.removeEventListener('refresh', update)
          }, [])
          return h(
            'button',
            {
              className: 'dsm-icon',
              title: t('bin'),
              'aria-label': t('bin'),
              onClick: () => {
                initial = 'bin'
                ctx.layout.selectPanel(ns)
                events.dispatchEvent(new Event('bin'))
              },
            },
            h('style', null, style),
            h(Bin),
            wide ? t('bin') : null,
            count ? h('b', null, count) : null,
          )
        }
        function Page() {
          const [data, setData] = useState(),
            [loading, setLoading] = useState(true),
            [error, setError] = useState(''),
            [filter, F] = useState({ view: initial }),
            [sort, S] = useState(['lastActiveAt', -1]),
            [sel, select] = useState([]),
            [detail, D] = useState(),
            [recent, R] = useState([]),
            [hits, H] = useState([]),
            [analysis, showAnalysis] = useState(false),
            [windowStart, setWindowStart] = useState(0),
            [lineHeight, setLineHeight] = useState(68),
            [busy, B] = useState(false)
          const generation = useRef(0),
            grid = useRef(null),
            drawer = useRef(null),
            body = useRef(null)
          const [overview, toggleOverview] = useState(true),
            [filters, toggleFilters] = useState(false),
            [searching, setSearching] = useState(false)
          const closeDetail = () => D(null)
          useEffect(() => {
            if (!detail) return
            const before = document.activeElement
            const el = body.current
            el.inert = true
            drawer.current.scrollTop = 0
            drawer.current.focus()
            return () => {
              el.inert = false
              before?.focus({ preventScroll: true })
            }
          }, [detail])
          const rows = data?.rows || [],
            m = data?.summary
          const change = (patch) => {
            F({ ...filter, ...patch })
            select([])
          }
          async function refresh() {
            const n = ++generation.current
            setLoading(true)
            setError('')
            select([])
            D(null)
            try {
              const result = await rpc('scan')
              if (n === generation.current) setData(result)
            } catch (e) {
              setError(e.message)
            } finally {
              if (n === generation.current) setLoading(false)
            }
          }
          useEffect(() => {
            initial = 'all'
            const bin = () => {
              F({ view: 'bin' })
              initial = 'all'
              select([])
              D(null)
            }
            const key = (e) => {
              if (e.key === 'Escape') D(null)
            }
            events.addEventListener('bin', bin)
            events.addEventListener('refresh', refresh)
            window.addEventListener('keydown', key)
            refresh()
            return () => {
              generation.current++
              events.removeEventListener('bin', bin)
              events.removeEventListener('refresh', refresh)
              window.removeEventListener('keydown', key)
            }
          }, [])
          // Wait for DSH lifecycle events. Older hosts fall back to registry polling.
          useEffect(() => {
            if (loading || !data) return
            let disposed = false, pending = false, since, timer, controller
            async function syncActivity() {
              clearTimeout(timer)
              if (disposed || pending) return
              if (document.hidden || !body.current?.getClientRects().length) {
                timer = setTimeout(syncActivity, 3000)
                return
              }
              pending = true
              let delay = 3000
              controller = new AbortController()
              const timeout = setTimeout(() => controller.abort(), 25000)
              try {
                let update
                try {
                  update = await rpc('activity', { since }, controller.signal)
                } catch {
                  if (disposed) return
                }
                const running = new Set(update?.ids ?? await rpc('running', {}, controller.signal))
                if (disposed) return
                if (Number.isInteger(update?.revision)) {
                  since = update.revision
                  delay = 250
                }
                setData((current) => {
                  let changed = false
                  const rows = current.rows.map((row) => {
                    const live = readable(row) && running.has(row.id)
                    if (Boolean(row.live) === live) return row
                    changed = true
                    return { ...row, live }
                  })
                  return changed ? { ...current, rows } : current
                })
              } catch {
                // Keep the last known activity until the transport recovers.
              } finally {
                clearTimeout(timeout)
                pending = false
                if (!disposed) timer = setTimeout(syncActivity, delay)
              }
            }
            syncActivity()
            document.addEventListener('visibilitychange', syncActivity)
            return () => {
              disposed = true
              controller?.abort()
              clearTimeout(timer)
              document.removeEventListener('visibilitychange', syncActivity)
            }
          }, [loading, !!data])
          const query = filter.search?.trim() || ''
          const deleted = ['bin', 'deleted'].includes(filter.view)
          useEffect(() => {
            setWindowStart(0)
            if (grid.current) grid.current.scrollTop = 0
          }, [filter, sort])
          useEffect(() => {
            H([])
            let stop = false
            setSearching(!!query && !deleted)
            if (!query || deleted) return
            const controller = new AbortController()
            const timer = setTimeout(
              () =>
                rpc('search', { query }, controller.signal)
                  .then((ids) => {
                    if (!stop) H(ids)
                  })
                  .catch((e) => {
                    if (!stop) notice(e)
                  })
                  .finally(() => {
                    if (!stop) setSearching(false)
                  }),
              250,
            )
            return () => {
              stop = true
              controller.abort()
              clearTimeout(timer)
            }
          }, [query, deleted])
          useEffect(() => {
            R(null)
            let stop = false
            if (detail && readable(detail))
              rpc('detail', { ids: [detail.id] })
                .then((a) => {
                  if (!stop) R(a)
                })
                .catch((e) => {
                  if (!stop) {
                    R([])
                    notice(e)
                  }
                })
            return () => {
              stop = true
            }
          }, [detail])
          function readable(r) {
            return ['active', 'archived'].includes(r.state)
          }
          const bin = rows.filter((r) => r.state === 'deleted' && !r.purgedAt)
          const origin = (r) => (r.origin === 'subagent' ? 'sub' : 'main')
          const value = (r, k) =>
            k === 'tokens'
              ? (r.tokensIn ?? 0) + (r.tokensOut ?? 0)
              : k === 'source'
                ? origin(r)
                : k === 'status'
                  ? r.state
                  : (r[k] ?? '')

          const matches = new Set(hits), selection = new Set(sel)
          const visible = rows
            .filter((r) => {
              const a = r.lastActiveAt || r.createdAt
              if (
                deleted
                  ? r.state !== 'deleted' || (filter.view === 'bin' && r.purgedAt)
                  : r.state === 'deleted'
              )
                return false
              if (['main', 'sub'].includes(filter.view) && (!readable(r) || origin(r) !== filter.view))
                return false
              if (filter.view === 'archived' && r.state !== 'archived') return false
              if (!deleted && filter.candidates && (!readable(r) || r.live || r.pinned || r.stale || !r.fileBacked ||
                  !(a < Date.now() - 30 * 86400000 || r.sizeBytes > 10 * 1048576))) return false
              if (filter.project && filter.project !== r.project) return false
              if (
                filter.status &&
                !(filter.status === 'purged'
                  ? r.purgedAt
                  : filter.status === 'pinned'
                    ? r.pinned
                    : filter.status === 'orphan'
                      ? r.orphan
                      : filter.status === 'running'
                        ? r.live
                        : r.state === filter.status)
              )
                return false
              if (filter.from && !(a >= +new Date(filter.from + 'T00:00:00'))) return false
              if (filter.to && !(a <= +new Date(filter.to + 'T23:59:59.999'))) return false
              if (filter.older && !(a < Date.now() - 30 * 86400000)) return false
              if (
                (filter.min && r.sizeBytes <= filter.min * 1048576) ||
                (filter.max && r.sizeBytes >= filter.max * 1048576)
              )
                return false
              return (
                !query ||
                (!deleted && matches.has(r.id)) ||
                [r.title, r.id, r.cwd, r.project].join(' ').toLowerCase().includes(query.toLowerCase())
              )
            })
            .sort((a, b) => {
              const [k, d] = sort,
                x = value(a, k),
                y = value(b, k)
              return (
                d *
                (typeof x === 'number' && typeof y === 'number'
                  ? x - y
                  : String(x).localeCompare(String(y)))
              )
            })
          const canSelect = (r) => !r.purgedAt && (readable(r) || r.state === 'deleted')
          const available = visible.filter(canSelect),
            selected = available.filter((r) => selection.has(r.id))
          async function cleanEmpty() {
            B(true)
            try {
              const { count, token } = await rpc('previewEmpty')
              if (!count) {
                menus.notify(t('emptyNone'), true)
                await refresh()
                return
              }
              const accepted = await ask(t('cleanEmpty') + ' · ' + count + '\n\n' + t('emptyScope'), {
                label: t('cleanEmpty'),
                danger: true,
              })
              if (!accepted) return
              try {
                const result = await rpc('cleanEmpty', { token, confirmed: true })
                const summary = [
                  t('emptyRemoved') + ' ' + result.removed,
                  t('emptySkipped') + ' ' + result.skipped,
                  t('emptyFailed') + ' ' + result.failed,
                ].join(' · ')
                menus.notify(summary, !result.failed)
              } finally {
                await refresh()
              }
            } catch (e) {
              notice(e)
            } finally {
              B(false)
            }
          }

          async function act(a, list = selected) {
            B(true)
            try {
              if (['json', 'md', 'zip'].includes(a)) {
                const content = await rpc('export', { ids: list.map((r) => r.id), format: a })
                const link = document.createElement('a')
                link.download = 'sessions.' + a
                link.href = URL.createObjectURL(
                  a === 'zip'
                    ? new Blob([Uint8Array.from(atob(content), (c) => c.charCodeAt(0))], { type: 'application/zip' })
                    : new Blob([content], { type: a === 'md' ? 'text/markdown' : 'application/json' }),
                )
                link.click()
                setTimeout(() => URL.revokeObjectURL(link.href), 10000)
              } else await perform(a, list, false, a === 'purge' && list === bin)
            } catch (e) {
              notice(e)
            } finally {
              B(false)
            }
          }

          const views = ['all', 'main', 'sub', 'archived', 'deleted', 'bin']
          const counts = {
            all: rows.length - (m?.deleted || 0),
            main: 0,
            sub: 0,
            archived: 0,
            deleted: m?.deleted || 0,
            bin: bin.length,
          }
          for (const r of rows)
            if (readable(r)) {
              counts[origin(r)]++
              if (r.state === 'archived') counts.archived++
            }
          const fields = [
            'title',
            'project',
            'status',
            'lastActiveAt',
            'createdAt',
            'sizeBytes',
            'tokens',
            'tokensIn',
            'tokensOut',
            'turns',
            'messages',
            'events',
            'duration',
            'source',
            ...(deleted ? ['deletedAt', 'purgedAt'] : []),
          ]
          const advanced = ['candidates', 'status', 'from', 'to', 'older', 'min', 'max'].filter((k) => filter[k]).length
          const invalid =
            (filter.from && filter.to && filter.from > filter.to) ||
            (filter.min && filter.max && Number(filter.min) >= Number(filter.max))
          const reset = () => {
            F({ view: filter.view })
            select([])
          }
          const sortBy = (k) =>
            S([k, k === sort[0] ? -sort[1] : ['title', 'project', 'status', 'source'].includes(k) ? 1 : -1])
          const direction = sort[1] === 1 ? 'asc' : 'desc'
          const projectName = (r) =>
            (r.project || r.cwd || '').split(/[\\/]/).filter(Boolean).pop() || r.project || '—'
          const button = (k, onClick, icon, cls = '', hide = false, disabled = false, opts = {}) =>
            h(
              'button',
              {
                key: k,
                type: 'button',
                onClick,
                className: cls,
                disabled,
                title: t(k),
                'aria-label': t(k),
                ...opts,
              },
              icon === 'bin' ? h(Bin) : icon && glyph(icon, 16, loading && k === 'refresh' ? 'spin' : ''),
              !hide && t(k),
            )
          const checkbox = (label, checked, onChange, mixed = false) =>
            h('input', {
              type: 'checkbox',
              'aria-label': label,
              checked,
              onChange,
              ref: (node) => {
                if (node) node.indeterminate = mixed
              },
            })
          const selectFilter = (k, values, cls) =>
            h(
              'select',
              {
                className: cls,
                'aria-label': t(k),
                title: filter[k] || t(k),
                value: filter[k] || '',
                onChange: (e) => change({ [k]: e.target.value }),
              },
              h('option', { value: '' }, t(k === 'project' ? 'allProjects' : 'allStatus')),
              values.map((v) => h('option', { key: v, value: v }, k === 'status' ? t(v) : v)),
            )
          const input = (k, type) =>
            h(
              'label',
              { key: k },
              h('small', null, t(k)),
              h('input', {
                type,
                min: type === 'number' ? 0 : undefined,
                step: type === 'number' ? 'any' : undefined,
                value: filter[k] || '',
                onChange: (e) => change({ [k]: e.target.value }),
              }),
            )
          const metric = (k, n, sub) =>
            h(
              'div',
              {
                className: 'metric',
                title: ['usage', 'lifetime'].includes(k) ? t('metricsHelp') : undefined,
              },
              h(
                'div',
                { className: 'row muted' },
                k === 'indexed' ? h(Icon, { size: 16 }) : glyph(k),
                t(k),
              ),
              h('strong', null, n),
              h('small', null, sub),
            )
          const shortDate = (n) => {
            if (!n) return '—'
            const d = new Date(n),
              today = new Date(),
              yesterday = new Date()
            yesterday.setDate(today.getDate() - 1)
            const ts = d.toTimeString().slice(0, 5)
            if (d.toDateString() === today.toDateString()) return t('today') + ' ' + ts
            if (d.toDateString() === yesterday.toDateString()) return t('yesterday') + ' ' + ts
            const day = [d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('/')
            return d.getFullYear() === today.getFullYear() ? day + ' ' + ts : d.getFullYear() + '/' + day
          }
          const status = (r) =>
            r.purgedAt
              ? 'purged'
              : readable(r) && r.live
                ? 'running'
                : r.state === 'active' && r.orphan
                  ? 'orphan'
                  : r.state
          const badge = (r) =>
            h('span', { className: 'tag ' + status(r), title: t(status(r)) }, h('span', null, t(status(r))))
          const total = (r) => (r.tokensIn == null ? null : value(r, 'tokens'))
          const highest = visible.reduce((n, r) => Math.max(n, total(r) || 0), 1)
          const cols = [
            'title',
            'status',
            deleted ? 'deletedAt' : 'lastActiveAt',
            'messages',
            'sizeBytes',
            'tokens',
          ]
          // Measure the actual row height after container breakpoints or font changes.
          const virtual = visible.length > 120
          useEffect(() => {
            if (!virtual) return
            const el = grid.current
            const measure = () => {
              const size = el.querySelector('tbody tr:not(.pad)')?.getBoundingClientRect().height
              if (size) setLineHeight(size)
            }
            const observer = new ResizeObserver(measure)
            observer.observe(el)
            return () => observer.disconnect()
          }, [virtual])
          const start = virtual ? Math.min(windowStart, visible.length - 100) : 0
          const end = virtual ? Math.min(start + 100, visible.length) : visible.length
          const spacer = (count) => count > 0 && h('tr', { className: 'pad', 'aria-hidden': true },
            h('td', { colSpan: cols.length + 2, style: { height: count * lineHeight, padding: 0, border: 0 } }))
          const rowsView = visible.slice(start, end).map((r) => {
            const checked = canSelect(r) && selection.has(r.id)
            const timestamp = deleted ? r.deletedAt : r.lastActiveAt || r.createdAt
            const tokenHint =
              t('tokensIn') + ' ' + fmt(r.tokensIn) + ' · ' + t('tokensOut') + ' ' + fmt(r.tokensOut)
            return h(
              'tr',
              { key: r.folder || r.id, className: checked ? 'mark' : '', onClick: () => D(r) },
              h(
                'td',
                { onClick: (e) => e.stopPropagation() },
                canSelect(r) &&
                  checkbox(r.title, checked, (e) =>
                    select(e.target.checked ? [...sel, r.id] : sel.filter((id) => id !== r.id)),
                  ),
              ),
              h(
                'td',
                null,
                h(
                  'div',
                  { className: 'row' },
                  r.pinned &&
                    readable(r) &&
                    h('span', { className: 'blue', title: t('pinned') }, glyph('pin', 14)),
                  r.origin === 'subagent' &&
                    h('span', { className: 'muted', title: t('sub') }, glyph('sub', 14)),
                  h(
                    'button',
                    {
                      className: 'name ellipsis',
                      title: r.title,
                      'aria-label': t('openDetails') + ' · ' + r.title,
                    },
                    r.title,
                  ),
                ),
                h(
                  'span',
                  { className: 'project ellipsis', title: r.folder || r.cwd || r.project },
                  readable(r) && r.fileBacked === false && h('span', { title: t('readOnly') }, t('readOnly') + ' · '),
                  projectName(r),
                  h('span', { className: 'narrow' }, '  ·  ' + bytes(r.sizeBytes)),
                ),
                h(
                  'div',
                  { className: 'row mobile muted' },
                  badge(r),
                  h('span', { className: 'ellipsis' }, shortDate(timestamp)),
                ),
              ),
              h(
                'td',
                { className: 'status' },
                badge(r),
                r.orphan &&
                  readable(r) &&
                  status(r) !== 'orphan' &&
                  h('small', { className: 'ellipsis' }, t('orphan')),
              ),
              h('td', { className: cols[2], title: date(timestamp) }, shortDate(timestamp)),
              h('td', { className: 'messages', title: t('turns') + ' ' + fmt(r.turns) }, fmt(r.messages)),
              h('td', { className: 'sizeBytes' }, bytes(r.sizeBytes)),
              h(
                'td',
                { className: 'tokens', title: tokenHint },
                fmt(total(r)),
                total(r) != null &&
                  h(
                    'div',
                    { className: 'bar', 'aria-hidden': true },
                    h('i', { style: { width: (100 * r.tokensIn) / highest + '%' } }),
                    h('i', { style: { width: (100 * r.tokensOut) / highest + '%' } }),
                  ),
              ),
              h(
                'td',
                { className: 'go' },
                readable(r) &&
                  button(
                    'open',
                    (e) => {
                      e.stopPropagation()
                      ctx.uiWorkspace.openSession(r.id)
                    },
                    'open',
                    'quiet',
                    true,
                  ),
              ),
            )
          })
          const related = (id) => {
            const r = rows.find((x) => x.id === id && !x.folder)
            return r
              ? h(
                  'button',
                  { key: id, className: 'name ellipsis blue', title: r.title, onClick: () => D(r) },
                  r.title,
                )
              : id
          }
          function details(r) {
            const children = rows.filter((x) => x.parentSession === r.id)
            const fields = {
              status: badge(r),
              project: r.project,
              source: !r.folder && t(origin(r)),
              createdAt: date(r.createdAt),
              lastActiveAt: date(r.lastActiveAt),
              deletedAt: r.deletedAt && date(r.deletedAt),
              purgedAt: r.purgedAt && date(r.purgedAt),
              lostAt: r.lostAt && date(r.lostAt),
              duration: duration(r.duration),
              sizeBytes: bytes(r.sizeBytes),
              turns: fmt(r.turns),
              messages: fmt(r.messages),
              events: fmt(r.events),
              tokens: fmt(total(r)),
              tokensIn: fmt(r.tokensIn),
              tokensOut: fmt(r.tokensOut),
            }
            return h(
              'div',
              {
                className: 'scrim',
                onClick: (e) => {
                  if (e.target === e.currentTarget) closeDetail()
                },
              },
              h(
                'aside',
                { role: 'dialog', 'aria-label': t('details'), ref: drawer, tabIndex: -1 },
                h(
                  'div',
                  { className: 'row top' },
                  h('h4', null, t('details')),
                  h('span', { className: 'spacer' }),
                  button('close', closeDetail, 'close', 'quiet', true),
                ),
                h(
                  'div',
                  { className: 'info' },
                  h('h3', null, r.title),
                  h('small', null, r.id),
                  h(
                    'div',
                    { className: 'row' },
                    readable(r) &&
                      button('open', () => ctx.uiWorkspace.openSession(r.id), 'open', 'primary'),
                    button(
                      'copy',
                      async () => {
                        try {
                          await navigator.clipboard.writeText(r.id)
                          menus.notify(t('copied'), true)
                        } catch (e) {
                          notice(e)
                        }
                      },
                      'copy',
                    ),
                  ),
                  h('small', null, r.folder || r.cwd),
                  h(
                    'dl',
                    null,
                    Object.entries(fields)
                      .filter(([, v]) => v)
                      .flatMap(([k, v]) => [h('dt', { key: k }, t(k)), h('dd', { key: k + '-v' }, v)]),
                  ),
                  r.parentSession &&
                    h('div', { className: 'group' }, h('h4', null, t('parent')), related(r.parentSession)),
                  !!children.length &&
                    h(
                      'div',
                      { className: 'group' },
                      h('h4', null, t('children')),
                      children.map((x) => related(x.id)),
                    ),
                  readable(r) &&
                    h(
                      'div',
                      { className: 'group' },
                      h('h4', null, t('recent')),
                      recent === null
                        ? t('loading')
                        : recent.length
                          ? recent.map((msg, i) => h('p', { key: i }, msg))
                          : h('small', null, t('noRecent')),
                    ),
                ),
              ),
            )
          }
          const projects = [
            ...new Set(
              rows
                .filter((r) => deleted === (r.state === 'deleted'))
                .map((r) => r.project)
                .filter(Boolean),
            ),
          ].sort()
          const states = deleted
            ? ['purged']
            : ['active', 'archived', 'pinned', 'orphan', 'running', 'lost', 'empty', 'unindexed']
          const actions = deleted
            ? ['restore', 'purge']
            : [
                ...(selected.some((r) => r.state === 'active') ? ['archive'] : []),
                ...(selected.some((r) => r.state === 'archived') ? ['unarchive'] : []),
                ...(selected.some((r) => !r.pinned && r.state === 'active') ? ['pin'] : []),
                ...(selected.some((r) => r.pinned) ? ['unpin'] : []),
                'md',
                'json',
                'zip',
                ...(selected.every((r) => r.fileBacked !== false) ? ['trash'] : []),
              ]
          const targets = (a) =>
            selected.filter((r) =>
              a === 'archive'
                ? r.state === 'active'
                : a === 'unarchive'
                  ? r.state === 'archived'
                  : a === 'pin'
                    ? !r.pinned && r.state === 'active'
                    : a === 'unpin'
                      ? r.pinned
                      : true,
            )
          function chart(label, entries) {
            const max = Math.max(1, ...entries.map(([, count]) => count))
            return h('section', null, h('strong', null, t(label)),
              !entries.length && h('small', null, '—'),
              entries.map(([key, count]) =>
                h('div', { className: 'rank', key },
                  h('span', { className: 'ellipsis', title: key }, key || t('unknown')),
                  h('b', null, fmt(count)),
                  h('i', { style: { width: (100 * count / max) + '%' } }),
                ),
              ),
            )
          }
          function insights({ days, models, projects }) {
            const week = Array.from({ length: 7 }, (_, index) => {
              const date = new Date()
              date.setDate(date.getDate() + index - 6)
              const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
                .map((v) => String(v).padStart(2, '0')).join('-')
              return [day.slice(5), days[day] || 0]
            })
            return h('div', { className: 'insights' },
              chart('trend', week), chart('projects', projects), chart('models', models),
              h('small', null, t('scope')),
            )
          }
          const projectSelect = (cls) => selectFilter('project', projects, cls)
          const isFiltered = !!(query || advanced || filter.project)
          return h(
            'div',
            { className: 'dsm' },
            h('style', null, style),
            h(
              'div',
              { className: 'body', ref: body },
              h(
                'div',
                { className: 'row head' },
                h('h2', null, t('nav')),
                h('div', { className: 'spacer' }),
                loading && h('small', { role: 'status' }, t(data ? 'scan' : 'loading') + '…'),
                button(
                  overview ? 'collapse' : 'expand',
                  () => toggleOverview(!overview),
                  overview ? 'collapse' : 'expand',
                  'quiet',
                  true,
                  false,
                  { 'aria-expanded': overview },
                ),
                m?.insights && button('insights', () => showAnalysis(!analysis), null,
                  analysis ? 'pressed' : '', false, false, { 'aria-expanded': analysis }),
                !deleted && m?.empty > 0 && button('cleanEmpty', cleanEmpty, null, '', false, loading || busy),
                button('refresh', refresh, 'refresh', '', false, loading || busy),
              ),
              error && h('div', { className: 'danger', role: 'alert' }, error),
              overview &&
                m &&
                h(
                  'div',
                  { className: 'metrics' },
                  metric('indexed', fmt(m.count), bytes(m.bytes) + ' · ' + t('orphan') + ' ' + m.orphans),
                  metric(
                    'disk',
                    bytes(m.disk),
                    t('unindexed') + ' ' + (m.extra - m.empty) + ' · ' + t('empty') + ' ' + m.empty,
                  ),
                  metric(
                    'lifetime',
                    fmt(m.tokensIn + m.tokensOut),
                    '↑ ' + fmt(m.tokensIn) + '   ↓ ' + fmt(m.tokensOut),
                  ),
                  metric('usage', fmt(m.turns), duration(m.duration)),
                ),
              analysis && m?.insights && insights(m.insights),
              filter.candidates && !deleted && h('small', null, t('candidateHelp')),
              !loading && rows.some((r) => r.stale) && h('small', null, t('error')),
              !!m?.conflicts && h('small', { className: 'danger' }, t('conflicts') + ' · ' + m.conflicts),
              h(
                'nav',
                { className: 'row tabs' },
                views.map((view) =>
                  h(
                    'button',
                    {
                      key: view,
                      className: (filter.view === view ? 'on ' : '') + view,
                      'aria-pressed': filter.view === view,
                      onClick: (e) => {
                        change({
                          view,
                          status: '',
                          project: deleted === ['deleted', 'bin'].includes(view) ? filter.project : '',
                        })
                        if (
                          ['deletedAt', 'purgedAt'].includes(sort[0]) &&
                          !['deleted', 'bin'].includes(view)
                        )
                          S(['lastActiveAt', -1])
                        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
                      },
                    },
                    view === 'bin' && h(Bin),
                    t(view),
                    h('b', null, counts[view]),
                  ),
                ),
              ),
              h(
                'div',
                { className: 'row tools' },
                h(
                  'div',
                  { className: 'searchbox' },
                  glyph('search'),
                  h('input', {
                    type: 'search',
                    'aria-label': t('search'),
                    placeholder: t(deleted ? 'searchMeta' : 'search'),
                    value: filter.search || '',
                    onChange: (e) => change({ search: e.target.value }),
                  }),
                ),
                projectSelect('desktop'),
                h(
                  'button',
                  {
                    'aria-expanded': filters,
                    className: filters || advanced ? 'pressed' : '',
                    onClick: () => toggleFilters(!filters),
                  },
                  glyph('filter'),
                  t('filter'),
                  advanced || null,
                ),
                isFiltered && button('clear', reset, null, 'quiet'),
              ),
              filters &&
                h(
                  'div',
                  { className: 'filters' },
                  h('label', { className: 'mobile' }, h('small', null, t('project')), projectSelect('')),
                  !deleted &&
                    h('label', null, h('small', null, t('status')), selectFilter('status', states)),
                  filter.view === 'deleted' &&
                    h('label', null, h('small', null, t('status')), selectFilter('status', states)),
                  !deleted && button('candidates', () => change({ candidates: !filter.candidates }),
                    null, filter.candidates ? 'pressed' : '', false, false,
                    { 'aria-pressed': !!filter.candidates, title: t('candidateHelp') }),
                  input('from', 'date'),
                  input('to', 'date'),
                  input('min', 'number'),
                  input('max', 'number'),
                  button(
                    'older',
                    () => change({ older: !filter.older }),
                    null,
                    filter.older ? 'pressed' : '',
                    false,
                    false,
                    { 'aria-pressed': !!filter.older },
                  ),
                ),
              h(
                'div',
                { className: 'row tools muted' },
                h(
                  'span',
                  { role: 'status' },
                  invalid
                    ? t('rangeError')
                    : searching
                      ? t('searching')
                      : visible.length +
                        ' ' +
                        t(visible.length === 1 ? 'result' : 'results') +
                        ' · ' +
                        sum(visible),
                ),
                h('div', { className: 'spacer' }),
                deleted &&
                  bin.length > 0 &&
                  button(
                    'emptyBin',
                    () => act('purge', bin),
                    'bin',
                    'quiet danger',
                    false,
                    busy || loading,
                  ),
                h(
                  'div',
                  { className: 'row sort' },
                  h(
                    'select',
                    { 'aria-label': t('sort'), value: sort[0], onChange: (e) => sortBy(e.target.value) },
                    fields.map((k) => h('option', { key: k, value: k }, t(k))),
                  ),
                  button(direction, () => sortBy(sort[0]), direction, 'quiet', true),
                ),
              ),
              h(
                'div',
                {
                  className: 'list', ref: grid,
                  onScroll: virtual ? (e) => {
                    const first = Math.floor(e.currentTarget.scrollTop / lineHeight)
                    setWindowStart(Math.max(0, Math.floor(first / 20) * 20 - 20))
                  } : undefined,
                },
                h(
                  'table',
                  { 'aria-label': t('nav') },
                  h(
                    'thead',
                    null,
                    h(
                      'tr',
                      null,
                      h(
                        'th',
                        null,
                        available.length > 0 &&
                          checkbox(
                            t('allSelect'),
                            selected.length === available.length,
                            (e) => select(e.target.checked ? available.map((r) => r.id) : []),
                            selected.length > 0 && selected.length < available.length,
                          ),
                      ),
                      cols.map((k) =>
                        h(
                          'th',
                          {
                            key: k,
                            className: k,
                            'aria-sort':
                              sort[0] === k ? (direction === 'asc' ? 'ascending' : 'descending') : 'none',
                          },
                          h(
                            'button',
                            {
                              className: 'quiet ' + (sort[0] === k ? 'sorted' : ''),
                              onClick: () => sortBy(k),
                            },
                            t(k),
                            sort[0] === k && glyph(direction, 13),
                          ),
                        ),
                      ),
                      h('th', { className: 'go' }),
                    ),
                  ),
                  h('tbody', null, spacer(start), rowsView, spacer(visible.length - end)),
                ),
                !visible.length &&
                  h(
                    'div',
                    { className: 'empty-state' },
                    glyph('search', 24),
                    loading
                      ? t('loading')
                      : searching
                        ? t('searching')
                        : isFiltered
                          ? t('none')
                          : filter.view === 'bin'
                            ? t('noTrash')
                            : t('noData'),
                    isFiltered && button('clear', reset),
                  ),
              ),
            ),
            !detail &&
              !!selected.length &&
              h(
                'footer',
                { className: 'row batch' },
                h('strong', null, t('selected') + ' ' + selected.length + ' · ' + sum(selected)),
                button('resetSelection', () => select([]), 'close', 'quiet', true),
                h('div', { className: 'spacer' }),
                actions.map((a) =>
                  ['md', 'json', 'zip'].includes(a)
                    ? h(
                        'button',
                        { key: a, disabled: busy || loading, onClick: () => act(a) },
                        glyph('export', 14),
                        a === 'zip' ? t('zip') : t('export') + ' ' + a.toUpperCase(),
                      )
                    : button(
                        a,
                        () => act(a, targets(a)),
                        ['trash', 'purge'].includes(a) ? 'bin' : shapes[a] ? a : null,
                        ['trash', 'purge'].includes(a) ? 'danger' : '',
                        false,
                        busy || loading,
                      ),
                ),
              ),
            detail && details(rows.find((r) => r.id === detail.id && r.folder === detail.folder) || detail),
          )
        }
        function register(name, opts, component) {
          ctx.slots.inject(name, () => ctx.slots.register({ name, locale: ns, ...opts }, component))
        }
        register('main', { key: ns, inject: () => ({ t }) }, Page)
        register('sidebar.panellist', { id: ns, order: 6, label: () => t('nav') }, Icon)
        register('sidebar.footer.action', { id: 'session-trash', order: 10, label: () => t('bin') }, Footer)
        register(
          'sidebar.workspaces.session.row.action',
          { id: ns, order: 250, label: () => t('remove') },
          ({ sessionId }) =>
            h(
              'button',
              {
                className: 'dsm-icon danger',
                title: t('remove'),
                'aria-label': t('remove'),
                onClick: (e) => {
                  e.stopPropagation()
                  remove(sessionId)
                },
              },
              h(Bin),
            ),
        )
        const key = ns + '.trash'
        register('contextMenu.icon', { key }, Bin)
        ctx.effect(() =>
          menus.register({
            id: key,
            target: 'session',
            order: 50,
            resolve: ({ sessionId }) => [
              {
                id: key,
                label: t('remove'),
                danger: true,
                icon: { key },
                failureLabel: t('failed'),
                run: () => remove(sessionId),
              },
            ],
          }),
        )
      },
    }
  },
})
