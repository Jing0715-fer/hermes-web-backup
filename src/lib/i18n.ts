'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'

type Locale = 'en' | 'zh'

const translations: Record<Locale, Record<string, string>> = {
  en: {
    // Panel names
    'panel.chat': 'Chat',
    'panel.sessions': 'Sessions',
    'panel.files': 'Files',
    'panel.skills': 'Skills',
    'panel.cron': 'Cron',
    'panel.memory': 'Memory',
    'panel.agents': 'Agents',
    'panel.messaging': 'Messaging',
    'panel.voice': 'Voice',
    'panel.profiles': 'Profiles',
    'panel.settings': 'Settings',
    
    // Chat
    'chat.newChat': 'New Chat',
    'chat.send': 'Send',
    'chat.searchMessages': 'Search Messages',
    'chat.placeholder': 'Message Hermes... (type /search to search the web)',
    'chat.exportMarkdown': 'Export as Markdown',
    'chat.exportJSON': 'Export as JSON',
    
    // Common buttons
    'btn.save': 'Save',
    'btn.cancel': 'Cancel',
    'btn.delete': 'Delete',
    'btn.create': 'Create',
    'btn.export': 'Export',
    'btn.import': 'Import',
    'btn.search': 'Search',
    'btn.close': 'Close',
    'btn.confirm': 'Confirm',
    'btn.back': 'Back',
    'btn.next': 'Next',
    'btn.install': 'Install',
    'btn.uninstall': 'Uninstall',
    'btn.connect': 'Connect',
    'btn.disconnect': 'Disconnect',
    'btn.reconnect': 'Reconnect',
    'btn.restart': 'Restart',
    'btn.terminate': 'Terminate',
    'btn.duplicate': 'Duplicate',
    
    // Status
    'status.connected': 'Connected',
    'status.disconnected': 'Disconnected',
    'status.active': 'Active',
    'status.idle': 'Idle',
    'status.error': 'Error',
    'status.paused': 'Paused',
    'status.running': 'Running',
    'status.completed': 'Completed',
    
    // General
    'general.noResults': 'No results found',
    'general.loading': 'Loading...',
    'general.search': 'Search...',
    'general.all': 'All',
    'general.name': 'Name',
    'general.description': 'Description',
    'general.type': 'Type',
    'general.status': 'Status',
    'general.actions': 'Actions',
    'general.lastUpdated': 'Last Updated',
    'general.createdAt': 'Created',
    'general.model': 'Model',
    'general.version': 'Version',
    
    // Settings
    'settings.language': 'Language',
    'settings.theme': 'Theme',
    'settings.dark': 'Dark',
    'settings.light': 'Light',
    'settings.system': 'System',
  },
  zh: {
    // Panel names
    'panel.chat': '聊天',
    'panel.sessions': '会话',
    'panel.files': '文件',
    'panel.skills': '技能',
    'panel.cron': '定时任务',
    'panel.memory': '记忆',
    'panel.agents': '代理',
    'panel.messaging': '消息',
    'panel.voice': '语音',
    'panel.profiles': '配置',
    'panel.settings': '设置',
    
    // Chat
    'chat.newChat': '新建聊天',
    'chat.send': '发送',
    'chat.searchMessages': '搜索消息',
    'chat.placeholder': '给 Hermes 发消息... (输入 /search 搜索网页)',
    'chat.exportMarkdown': '导出为 Markdown',
    'chat.exportJSON': '导出为 JSON',
    
    // Common buttons
    'btn.save': '保存',
    'btn.cancel': '取消',
    'btn.delete': '删除',
    'btn.create': '创建',
    'btn.export': '导出',
    'btn.import': '导入',
    'btn.search': '搜索',
    'btn.close': '关闭',
    'btn.confirm': '确认',
    'btn.back': '返回',
    'btn.next': '下一步',
    'btn.install': '安装',
    'btn.uninstall': '卸载',
    'btn.connect': '连接',
    'btn.disconnect': '断开',
    'btn.reconnect': '重连',
    'btn.restart': '重启',
    'btn.terminate': '终止',
    'btn.duplicate': '复制',
    
    // Status
    'status.connected': '已连接',
    'status.disconnected': '已断开',
    'status.active': '活跃',
    'status.idle': '空闲',
    'status.error': '错误',
    'status.paused': '已暂停',
    'status.running': '运行中',
    'status.completed': '已完成',
    
    // General
    'general.noResults': '未找到结果',
    'general.loading': '加载中...',
    'general.search': '搜索...',
    'general.all': '全部',
    'general.name': '名称',
    'general.description': '描述',
    'general.type': '类型',
    'general.status': '状态',
    'general.actions': '操作',
    'general.lastUpdated': '最后更新',
    'general.createdAt': '创建时间',
    'general.model': '模型',
    'general.version': '版本',
    
    // Settings
    'settings.language': '语言',
    'settings.theme': '主题',
    'settings.dark': '暗色',
    'settings.light': '亮色',
    'settings.system': '跟随系统',
  },
}

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextType>({
  locale: 'en',
  setLocale: () => {},
  t: (key: string) => key,
})

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')

  useEffect(() => {
    try {
      const saved = localStorage.getItem('hermes-locale') as Locale | null
      if (saved && translations[saved]) {
        setLocaleState(saved)
      }
    } catch {}
  }, [])

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    try {
      localStorage.setItem('hermes-locale', newLocale)
    } catch {}
  }, [])

  const t = useCallback((key: string): string => {
    return translations[locale]?.[key] || translations.en[key] || key
  }, [locale])

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  return useContext(I18nContext)
}
