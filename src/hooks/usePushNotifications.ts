import { useCallback, useEffect, useState } from 'react';

export type PushPermissionState = NotificationPermission | 'unsupported';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function getSwRegistrationWithTimeout(ms = 3500): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing) return existing;
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
    ]);
  } catch {
    return null;
  }
}

export async function showLocalSystemNotification(
  title: string,
  body: string,
  tag?: string
): Promise<boolean> {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return false;
  }
  try {
    const reg = await getSwRegistrationWithTimeout(1200);
    if (reg && 'showNotification' in reg) {
      await reg.showNotification(title, {
        body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: tag || `mading-${Date.now()}`,
      });
      return true;
    }
  } catch {
    // Fallback to Notification constructor below
  }
  try {
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag: tag || `mading-${Date.now()}`,
    });
    return true;
  } catch {
    return false;
  }
}

export function usePushNotifications() {
  const isSupported = typeof window !== 'undefined' && 'Notification' in window;
  const isPushApiSupported =
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window;

  const [permission, setPermission] = useState<PushPermissionState>(() =>
    isSupported ? Notification.permission : 'unsupported'
  );
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isIframeBlocked, setIsIframeBlocked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isSupported) {
      setPermission('unsupported');
      return;
    }
    setPermission(Notification.permission);
    try {
      if (window.self !== window.top && Notification.permission === 'denied') {
        setIsIframeBlocked(true);
      }
    } catch {
      // cross-origin frame access check
    }

    if (isPushApiSupported) {
      getSwRegistrationWithTimeout(2000).then((reg) => {
        if (!reg) return;
        reg.pushManager
          .getSubscription()
          .then((sub) => setIsSubscribed(Boolean(sub)))
          .catch(() => {});
      });
    }
  }, [isSupported, isPushApiSupported]);

  const subscribePush = useCallback(
    async (
      authToken: string | null
    ): Promise<{ ok: boolean; fallbackLocalOnly?: boolean; message: string }> => {
      if (!isSupported) {
        return {
          ok: false,
          message:
            'Browser atau perangkat ini tidak mendukung notifikasi sistem. Gunakan kotak masuk notifikasi di dalam aplikasi atau webhook/email eksternal.',
        };
      }

      setBusy(true);
      try {
        let currentPerm = Notification.permission;
        if (currentPerm === 'default') {
          currentPerm = await Notification.requestPermission();
        }
        setPermission(currentPerm);

        if (currentPerm !== 'granted') {
          const inFrame = (() => {
            try {
              return window.self !== window.top;
            } catch {
              return true;
            }
          })();
          if (inFrame) setIsIframeBlocked(true);
          return {
            ok: false,
            message: inFrame
              ? 'Izin notifikasi diblokir oleh browser atau mode pratinjau tersemat. Buka aplikasi di tab/PWA penuh untuk mengaktifkan push sistem.'
              : 'Izin notifikasi ditolak di pengaturan browser Anda.',
          };
        }

        if (isPushApiSupported && authToken) {
          const reg = await getSwRegistrationWithTimeout(3500);
          const keyResp = await fetch('/api/push/vapid-public-key');
          const keyJson = (await keyResp.json()) as { publicKey?: string };

          if (reg && keyJson.publicKey) {
            try {
              let sub = await reg.pushManager.getSubscription();
              if (!sub) {
                const convertedKey = urlBase64ToUint8Array(keyJson.publicKey);
                sub = await reg.pushManager.subscribe({
                  userVisibleOnly: true,
                  applicationServerKey: convertedKey.buffer as ArrayBuffer,
                });
              }

              const saveResp = await fetch('/api/push/subscribe', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${authToken}`,
                },
                body: JSON.stringify({ subscription: sub.toJSON() }),
              });

              if (saveResp.ok) {
                setIsSubscribed(true);
                await showLocalSystemNotification(
                  'Notifikasi Mading Aktif',
                  'Kamu akan menerima pemberitahuan di luar aplikasi saat karya disetujui atau ada balasan Guru BK.'
                );
                return {
                  ok: true,
                  message: 'Notifikasi Web Push & sistem perangkat berhasil diaktifkan!',
                };
              }
            } catch {
              // Fall through to local system notification fallback
            }
          }
        }

        await showLocalSystemNotification(
          'Notifikasi Sistem Browser Aktif',
          'Pemberitahuan penting Mading SMK BM AL IKHLAS akan tampil di perangkat Anda.'
        );
        return {
          ok: true,
          fallbackLocalOnly: true,
          message:
            'Izin notifikasi sistem aktif (mode notifikasi perangkat lokal; Web Push latar belakang penuh tersedia saat dipasang sebagai PWA).',
        };
      } finally {
        setBusy(false);
      }
    },
    [isSupported, isPushApiSupported]
  );

  const unsubscribePush = useCallback(
    async (authToken: string | null) => {
      setBusy(true);
      try {
        let endpoint = '';
        if (isPushApiSupported) {
          const reg = await getSwRegistrationWithTimeout(1500);
          const sub = await reg?.pushManager.getSubscription();
          if (sub) {
            endpoint = sub.endpoint;
            await sub.unsubscribe().catch(() => {});
          }
        }
        if (authToken) {
          await fetch('/api/push/unsubscribe', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify({ endpoint }),
          });
        }
        setIsSubscribed(false);
      } finally {
        setBusy(false);
      }
    },
    [isPushApiSupported]
  );

  return {
    isSupported,
    isPushApiSupported,
    permission,
    isSubscribed,
    isIframeBlocked,
    busy,
    subscribePush,
    unsubscribePush,
  };
}
