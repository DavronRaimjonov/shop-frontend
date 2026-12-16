/** Telegram WebApp SDK'dan bizga kerakli qism. */
interface TelegramWebApp {
  initData: string;
  ready: () => void;
  expand: () => void;
  /** Tashqi havolani (to‘lov sahifasi) brauzerda ochadi. */
  openLink?: (url: string) => void;
}

interface Window {
  Telegram?: { WebApp?: TelegramWebApp };
}
