import React, { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  if (isInstalled) return null;

  if (canInstall) {
    return (
      <button
        type="button"
        onClick={() => {
          void promptInstall();
        }}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-bold transition-colors cursor-pointer ${
          compact ? 'min-h-[38px] px-2.5 text-xs' : 'min-h-[44px] px-3.5 text-xs sm:text-sm'
        }`}
        title="Pasang Aplikasi Mading ke Perangkat"
      >
        <Download className="w-4 h-4 text-primary shrink-0" />
        <span className={compact ? 'hidden lg:inline' : ''}>Pasang App</span>
      </button>
    );
  }

  if (isIOS && !compact) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setIosGuideOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface transition-colors cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-primary shrink-0" />
          <span>Pasang di iPhone/iPad</span>
        </button>
        {iosGuideOpen && (
          <div className="mt-2 p-3 rounded-xl bg-surface-container-lowest border border-surface-container text-xs text-secondary shadow-md">
            Ketuk tombol <strong className="text-on-surface">Bagikan (Share)</strong> di Safari lalu pilih{' '}
            <strong className="text-on-surface">Tambahkan ke Layar Utama</strong> agar notifikasi dan akses aplikasi lebih optimal.
          </div>
        )}
      </div>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-error text-white px-4 py-2.5 text-xs font-bold shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Koneksi terputus — menampilkan mode offline</span>
    </div>
  );
}
