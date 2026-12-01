import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Clipboard } from '@capacitor/clipboard';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Quote, ThemeMode } from '../types/quote';

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function triggerHaptic(
  intensity: 'light' | 'medium' = 'light'
): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await Haptics.impact({
      style: intensity === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light,
    });
  } catch {
    // Ignore haptic errors on unsupported hardware
  }
}

export async function syncAndroidStatusBar(
  theme: ThemeMode,
  isWelcomeScreen: boolean
): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    if (isWelcomeScreen) {
      await StatusBar.setBackgroundColor({ color: '#f6eada' });
      await StatusBar.setStyle({ style: Style.Light });
      return;
    }

    if (theme === 'dark') {
      await StatusBar.setBackgroundColor({ color: '#14111d' });
      await StatusBar.setStyle({ style: Style.Dark });
    } else {
      await StatusBar.setBackgroundColor({ color: '#fbf7f1' });
      await StatusBar.setStyle({ style: Style.Light });
    }
  } catch {
    // Ignore when running outside native Android runtime
  }
}

export async function nativeCopyText(text: string): Promise<boolean> {
  if (isNativePlatform()) {
    try {
      await Clipboard.write({ string: text });
      return true;
    } catch {
      // Fall through to web clipboard fallbacks
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to textarea fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);
    return succeeded;
  } catch {
    return false;
  }
}

export async function nativeShareQuote(quote: Quote): Promise<boolean> {
  const formatted = `"${quote.text}" — ${quote.author}`;
  if (isNativePlatform()) {
    try {
      await Share.share({
        title: `Quote by ${quote.author} · QuoteAura`,
        text: formatted,
        dialogTitle: 'Share Quote',
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function registerAndroidBackHandler(
  onBack: () => boolean
): () => void {
  if (!isNativeAndroid()) {
    return () => {};
  }

  let listenerHandle: { remove: () => Promise<void> } | null = null;
  let removed = false;

  void CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    const handled = onBack();
    if (!handled) {
      if (canGoBack) {
        window.history.back();
      } else {
        void CapacitorApp.minimizeApp();
      }
    }
  }).then((handle) => {
    if (removed) {
      void handle.remove();
    } else {
      listenerHandle = handle;
    }
  });

  return () => {
    removed = true;
    if (listenerHandle) {
      void listenerHandle.remove();
    }
  };
}
