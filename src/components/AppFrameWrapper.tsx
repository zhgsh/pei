import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { AppLayoutContext } from '../context/LayoutContext';

interface AppFrameWrapperProps {
  children: React.ReactNode;
}

interface ToastState {
  message: string;
  type: 'info' | 'success' | 'error';
}

export const AppFrameWrapper: React.FC<AppFrameWrapperProps> = ({ children }) => {
  const [isRealMobileViewport, setIsRealMobileViewport] = useState(false);
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const checkViewport = () => {
      setIsRealMobileViewport(window.innerWidth < 768);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const showToast = useCallback((message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const toastElement = toast && (
    <div className="pointer-events-none fixed top-14 left-1/2 -translate-x-1/2 z-[100] px-4 w-full max-w-xs flex justify-center">
      <div
        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold shadow-2xl border backdrop-blur-md ${
          toast.type === 'success'
            ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
            : toast.type === 'error'
            ? 'bg-rose-950/90 border-rose-500/40 text-rose-200'
            : 'bg-[#181A24]/95 border-white/10 text-slate-100'
        }`}
      >
        {toast.type === 'success' ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        ) : toast.type === 'error' ? (
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
        ) : (
          <Info className="w-4 h-4 text-rose-400 shrink-0" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );

  // On mobile viewports, render edge-to-edge full-screen native app
  if (isRealMobileViewport) {
    return (
      <AppLayoutContext.Provider value={{ isMobileShell: true, showToast }}>
        <div className="h-[100dvh] w-full bg-[#090A0F] flex flex-col overflow-hidden relative">
          {toastElement}
          {children}
        </div>
      </AppLayoutContext.Provider>
    );
  }

  return (
    <AppLayoutContext.Provider value={{ isMobileShell: true, showToast }}>
      <div className="min-h-screen bg-[#050608] flex items-center justify-center p-4 relative">
        {toastElement}

        {/* Native Mobile App Device Shell */}
        <div className="relative w-full max-w-[408px] h-[844px] max-h-[calc(100vh-2rem)] bg-[#090A0F] rounded-[48px] border-[10px] border-[#1A1C26] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden ring-1 ring-white/10">
          {/* Native Mobile Status Bar */}
          <div className="h-11 bg-[#090A0F] px-7 flex items-center justify-between text-[12px] font-semibold text-white shrink-0 z-30 select-none relative">
            <span className="tabular-nums">{currentTime}</span>
            {/* Dynamic Island */}
            <div className="w-24 h-[22px] bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2.5 flex items-center justify-end pr-2.5 border border-white/[0.04]">
              <div className="w-2 h-2 rounded-full bg-[#141724]"></div>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex items-end gap-[1.5px] h-2.5">
                <span className="w-[2.5px] h-1 bg-white rounded-full"></span>
                <span className="w-[2.5px] h-1.5 bg-white rounded-full"></span>
                <span className="w-[2.5px] h-2 bg-white rounded-full"></span>
                <span className="w-[2.5px] h-2.5 bg-white rounded-full"></span>
              </div>
              <div className="w-5 h-2.5 border border-white/70 rounded-[3px] p-[1.5px] flex items-center">
                <div className="w-4/5 h-full bg-white rounded-[1px]"></div>
              </div>
            </div>
          </div>

          {/* Inner Mobile App Viewport */}
          <div className="flex-1 overflow-hidden relative flex flex-col bg-[#090A0F]">
            {children}
          </div>

          {/* Native Home Indicator */}
          <div className="h-5 bg-[#090A0F] flex items-center justify-center shrink-0">
            <div className="w-32 h-1 bg-white/20 rounded-full"></div>
          </div>
        </div>
      </div>
    </AppLayoutContext.Provider>
  );
};
