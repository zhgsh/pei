import React, { useState } from 'react';
import { usePWAInstall } from './usePWAInstall';
import { useAppLayout } from '../context/LayoutContext';
import { Download, Smartphone, X } from 'lucide-react';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { showToast } = useAppLayout();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        showToast('已成功添加到您的设备桌面', 'success');
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={
          compact
            ? 'min-h-[36px] flex items-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0'
            : 'min-h-[44px] w-full flex items-center justify-center gap-2 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 px-4 py-2.5 text-sm font-semibold text-rose-300 transition-colors whitespace-nowrap shrink-0'
        }
      >
        {isIOS ? <Smartphone className="w-4 h-4 text-rose-400" /> : <Download className="w-4 h-4 text-rose-400" />}
        <span>{compact ? '安装 App' : '安装灵伴到手机 / 桌面'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#161822] border border-white/10 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">安装为独立跨平台 App</h3>
              <button
                onClick={() => setShowGuide(false)}
                className="w-9 h-9 rounded-full bg-white/[0.06] flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <div className="text-sm text-slate-300 space-y-2 leading-relaxed">
                <p>1. 点击 Safari 浏览器底部的 <strong className="text-white">分享</strong> 按钮。</p>
                <p>2. 向上滑动菜单并选择 <strong className="text-white">添加到主屏幕</strong>。</p>
              </div>
            ) : (
              <div className="text-sm text-slate-300 space-y-2 leading-relaxed">
                <p>1. 点击浏览器地址栏右侧或菜单中的 <strong className="text-white">安装应用</strong> 图标。</p>
                <p>2. 确认安装后，即可作为全屏独立 App 运行并支持离线缓存。</p>
              </div>
            )}
            <button
              onClick={() => setShowGuide(false)}
              className="w-full h-11 rounded-xl bg-rose-500 text-sm font-semibold text-white hover:bg-rose-600 transition-colors"
            >
              知道了
            </button>
          </div>
        </div>
      )}
    </>
  );
};
