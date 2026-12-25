'use client';

/**
 * 轻量国际化（i18n）系统
 * - 方案：React Context + 字典表 + localStorage 持久化
 * - 不引入 next-intl / react-i18next 等重型依赖
 * - 支持 zh-CN（简体中文，默认）/ en（英语）
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type Lang = 'zh-CN' | 'en';

// ============ 字典表 ============
const dictionaries: Record<Lang, Record<string, string>> = {
  'zh-CN': {
    // 品牌
    'brand.title': '环梦网盘资源分享论坛',

    // 导航
    'nav.home': '首页',
    'nav.publish': '发布资源',
    'nav.invite': '邀请好友',
    'nav.vip': 'VIP 专区',
    'nav.admin': '管理员后台',
    'nav.login': '登录',
    'nav.logout': '退出登录',
    'nav.personalCenter': '个人中心',
    'nav.pointsCenter': '积分中心',
    'nav.myPoints': '我的积分',
    'nav.menu': '菜单',

    // 语言切换
    'lang.switchToZh': '中文',
    'lang.switchToEn': 'EN',
    'lang.language': '语言',

    // 页脚
    'footer.disclaimer': '免责声明',
    'footer.privacy': '隐私政策',
    'footer.agreement': '用户协议',
    'footer.quickLinks': '快速链接',
    'footer.contact': '联系方式',
    'footer.siteDesc': '本站是一个面向技术爱好者与影视爱好者的网盘资源分享社区，提供软件工具、影视剧集等资源的分享与交流平台。',
    'footer.siteName': '软件/影视网盘资源分享论坛',
    'footer.email': '邮箱',
    'footer.business': '商务合作',
    'footer.report': '侵权举报',
    'footer.homepage': '个人主页',
    'footer.icpHint': 'ICP备案号待填写',
    'footer.disclaimerText': '本站所有资源来自网络，仅作学习交流，严禁用于商业用途，下载后请在24小时内删除',
    'footer.copyright': '© 2026 环梦网盘资源分享论坛. 保留所有权利.',
  },
  en: {
    // Brand
    'brand.title': 'Huanmeng Drive Resource Forum',

    // Navigation
    'nav.home': 'Home',
    'nav.publish': 'Publish',
    'nav.invite': 'Invite',
    'nav.vip': 'VIP',
    'nav.admin': 'Admin',
    'nav.login': 'Sign in',
    'nav.logout': 'Sign out',
    'nav.personalCenter': 'Profile',
    'nav.pointsCenter': 'Points',
    'nav.myPoints': 'My points',
    'nav.menu': 'Menu',

    // Language switch
    'lang.switchToZh': '中文',
    'lang.switchToEn': 'EN',
    'lang.language': 'Language',

    // Footer
    'footer.disclaimer': 'Disclaimer',
    'footer.privacy': 'Privacy Policy',
    'footer.agreement': 'User Agreement',
    'footer.quickLinks': 'Quick Links',
    'footer.contact': 'Contact',
    'footer.siteDesc': 'A community for sharing software tools, movies, TV shows and other resources via cloud drives.',
    'footer.siteName': 'Software & Movie Drive Resource Forum',
    'footer.email': 'Email',
    'footer.business': 'Business',
    'footer.report': 'Report Infringement',
    'footer.homepage': 'Homepage',
    'footer.icpHint': 'ICP number pending',
    'footer.disclaimerText': 'All resources on this site come from the Internet, for study only, not for commercial use. Please delete within 24 hours after downloading.',
    'footer.copyright': '© 2026 Huanmeng Drive Resource Forum. All rights reserved.',
  },
};

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  /** 翻译函数：t('nav.home') */
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = 'preferred-lang';

function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'zh-CN';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'zh-CN') return saved;
    // 跟随浏览器语言（英文系一律回退到 en）
    const browserLang = navigator.language?.toLowerCase() ?? '';
    if (browserLang.startsWith('en')) return 'en';
  } catch {
    // ignore
  }
  return 'zh-CN';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('zh-CN');
  const [mounted, setMounted] = useState(false);

  // 挂载后读取本地存储/浏览器语言，避免与服务端默认值 hydration 冲突
  useEffect(() => {
    setLangState(detectInitialLang());
    setMounted(true);
  }, []);

  // 语言变化时同步 <html lang> 属性
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = lang === 'zh-CN' ? 'zh-CN' : 'en';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang, mounted]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'zh-CN' ? 'en' : 'zh-CN'));
  }, []);

  const t = useCallback(
    (key: string) => {
      const dict = dictionaries[lang] ?? dictionaries['zh-CN'];
      return dict[key] ?? dictionaries['zh-CN'][key] ?? key;
    },
    [lang]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

/** 组件内使用翻译 */
export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    // 兜底：未在 Provider 内时返回中文原文，避免页面崩溃
    return {
      lang: 'zh-CN',
      setLang: () => {},
      toggleLang: () => {},
      t: (key: string) => dictionaries['zh-CN'][key] ?? key,
    };
  }
  return ctx;
}
