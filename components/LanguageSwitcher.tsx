'use client';

/**
 * 语言切换按钮
 * - 点击在 中文 / EN 之间切换
 * - 显示当前未选中的语言作为按钮提示（让用户知道点击后会切到什么）
 */
import { Languages } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export default function LanguageSwitcher() {
  const { lang, toggleLang, t } = useI18n();

  return (
    <button
      type="button"
      onClick={toggleLang}
      title={t('lang.language')}
      aria-label={t('lang.language')}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-hover hover:text-primary-300"
    >
      <Languages size={18} />
    </button>
  );
}
