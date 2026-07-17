export type QRType =
  | 'url'
  | 'text'
  | 'wifi'
  | 'phone'
  | 'email'
  | 'sms'
  | 'whatsapp'
  | 'telegram'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'maps'
  | 'vcard'
  | 'event'
  | 'pdf'
  | 'app';

export interface QRConfig {
  size: number; // 256, 512, 1024
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  margin: number;
  fgColor: string;
  bgColor: string;
  dotStyle: 'square' | 'dots' | 'rounded' | 'classy';
  cornerStyle: 'square' | 'rounded' | 'extra-rounded' | 'outstrike';
  transparentBg: boolean;
}

export interface QRHistoryItem {
  id: string;
  type: QRType;
  value: string;
  label: string;
  config: QRConfig;
  createdAt: string;
  isFavorite: boolean;
}

export interface QRTemplate {
  id: string;
  name: string;
  description: string;
  type: QRType;
  icon: string;
  defaultData: Record<string, string>;
  defaultConfig: Partial<QRConfig>;
}

export interface BatchItem {
  id: string;
  text: string;
  label: string;
  status: 'pending' | 'success' | 'error';
  qrDataUrl?: string;
  error?: string;
}
