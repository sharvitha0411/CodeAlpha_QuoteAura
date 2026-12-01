import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { PhonePreviewFrame } from './components/PhonePreviewFrame.tsx';
import { isNativeAndroid } from './utils/nativeAndroid.ts';
import './index.css';

const params =
  typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search)
    : null;
const isEmbeddedPhoneScreen = params?.get('app') === '1';
const shouldRenderAppDirectly = isNativeAndroid() || isEmbeddedPhoneScreen;

if (isEmbeddedPhoneScreen && typeof document !== 'undefined') {
  document.documentElement.classList.add('phone-screen-mode');
}

createRoot(document.getElementById('root')!).render(
  shouldRenderAppDirectly ? <App /> : <PhonePreviewFrame />
);
