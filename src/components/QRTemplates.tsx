import React from 'react';
import { QRTemplate } from '../types';
import { Sparkles, Utensils, Award, Heart, Gift, Wifi, Store, CreditCard, Share2 } from 'lucide-react';

interface QRTemplatesProps {
  onSelectTemplate: (template: QRTemplate) => void;
}

export const PRESET_TEMPLATES: QRTemplate[] = [
  {
    id: 'tpl-restaurant',
    name: 'Restaurant Menu',
    description: 'Elegant amber-gold theme with rounded modules, ideal for tableside food menus.',
    type: 'url',
    icon: 'utensils',
    defaultData: {
      url: 'https://example.com/restaurant-menu',
    },
    defaultConfig: {
      fgColor: '#b45309', // Amber-Gold
      bgColor: '#ffffff',
      dotStyle: 'rounded',
      cornerStyle: 'rounded',
      size: 512,
    },
  },
  {
    id: 'tpl-business',
    name: 'Formal Business Card',
    description: 'Crisp Slate Black colors with clean squares for professional contact handoffs.',
    type: 'vcard',
    icon: 'award',
    defaultData: {
      vcardName: 'Alex Mercer',
      vcardCompany: 'Vertex Design Studio',
      vcardJob: 'Creative Director',
      vcardPhone: '+1 (555) 019-2834',
      vcardEmail: 'alex@vertexdesign.io',
      vcardWebsite: 'https://vertexdesign.io',
      vcardAddress: '742 Broadway, New York, NY',
    },
    defaultConfig: {
      fgColor: '#0f172a', // Slate 900
      bgColor: '#ffffff',
      dotStyle: 'square',
      cornerStyle: 'square',
      size: 512,
    },
  },
  {
    id: 'tpl-wedding',
    name: 'Wedding Invitation',
    description: 'Elegant Diamond modules paired with gold framing, perfect for modern digital RSVPs.',
    type: 'url',
    icon: 'heart',
    defaultData: {
      url: 'https://example.com/wedding-rsvp-julia-and-mark',
    },
    defaultConfig: {
      fgColor: '#854d0e', // Gold 800
      bgColor: '#ffffff',
      dotStyle: 'classy',
      cornerStyle: 'rounded',
      size: 512,
    },
  },
  {
    id: 'tpl-birthday',
    name: 'Birthday Party',
    description: 'Playful pink-violet design with circular modules and bubble eyes for celebrations.',
    type: 'event',
    icon: 'gift',
    defaultData: {
      eventTitle: "Clara's 10th Birthday Bash!",
      eventLocation: 'Bounce & Play Park, Room 3',
      eventStart: '2026-08-15T14:00',
      eventEnd: '2026-08-15T17:00',
      eventDesc: 'Join us for fun games, cake, bouncy castles, and birthday pinatas!',
    },
    defaultConfig: {
      fgColor: '#db2777', // Pink 600
      bgColor: '#ffffff',
      dotStyle: 'dots',
      cornerStyle: 'extra-rounded',
      size: 512,
    },
  },
  {
    id: 'tpl-wifi',
    name: 'Guest WiFi Sticker',
    description: 'Classic cobalt blue theme with rounded corners, perfect for framing next to router stands.',
    type: 'wifi',
    icon: 'wifi',
    defaultData: {
      wifiSsid: 'QRHub_Guest_WiFi',
      wifiPassword: 'secureguestpass',
      wifiSecurity: 'WPA',
    },
    defaultConfig: {
      fgColor: '#1d4ed8', // Blue 700
      bgColor: '#ffffff',
      dotStyle: 'rounded',
      cornerStyle: 'rounded',
      size: 512,
    },
  },
  {
    id: 'tpl-store',
    name: 'Store Check-In',
    description: 'High-contrast forest green theme with modern rounded eyes for venue entrance check-ins.',
    type: 'text',
    icon: 'store',
    defaultData: {
      text: 'Venue: QRHub Workspace Center\nLocation: Gate B Check-In\nID: #A9281',
    },
    defaultConfig: {
      fgColor: '#047857', // Emerald 700
      bgColor: '#ffffff',
      dotStyle: 'square',
      cornerStyle: 'rounded',
      size: 512,
    },
  },
  {
    id: 'tpl-payment',
    name: 'Payment Checkout',
    description: 'Deep royal blue styling to receive PayPal, Venmo, or crypto checkouts securely.',
    type: 'url',
    icon: 'credit-card',
    defaultData: {
      url: 'https://paypal.me/qrhub-official-checkout',
    },
    defaultConfig: {
      fgColor: '#1e40af', // Blue 800
      bgColor: '#ffffff',
      dotStyle: 'rounded',
      cornerStyle: 'square',
      size: 512,
    },
  },
  {
    id: 'tpl-social',
    name: 'Social Media Hub',
    description: 'Creative electric violet theme with playful dots to expand Instagram or TikTok following.',
    type: 'instagram',
    icon: 'share-2',
    defaultData: {
      igUsername: 'qrhub_generator_official',
    },
    defaultConfig: {
      fgColor: '#6d28d9', // Violet 700
      bgColor: '#ffffff',
      dotStyle: 'dots',
      cornerStyle: 'extra-rounded',
      size: 512,
    },
  },
];

const renderIcon = (iconName: string) => {
  switch (iconName) {
    case 'utensils':
      return <Utensils size={18} />;
    case 'award':
      return <Award size={18} />;
    case 'heart':
      return <Heart size={18} />;
    case 'gift':
      return <Gift size={18} />;
    case 'wifi':
      return <Wifi size={18} />;
    case 'store':
      return <Store size={18} />;
    case 'credit-card':
      return <CreditCard size={18} />;
    case 'share-2':
      return <Share2 size={18} />;
    default:
      return <Sparkles size={18} />;
  }
};

export default function QRTemplates({ onSelectTemplate }: QRTemplatesProps) {
  return (
    <div id="qr-templates-section" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Sparkles size={20} className="text-amber-500 fill-amber-500" />
          Pro QR Design Templates
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Jumpstart with premium layout presets and pre-filled placeholders</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PRESET_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            id={`template-btn-${tpl.id}`}
            onClick={() => onSelectTemplate(tpl)}
            className="group flex flex-col text-left p-5 bg-slate-50 hover:bg-blue-50/40 dark:bg-slate-950 dark:hover:bg-blue-950/15 border border-slate-100 dark:border-slate-800/60 hover:border-blue-200 dark:hover:border-blue-900/40 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="w-10 h-10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 rounded-xl flex items-center justify-center shadow-xs border border-slate-100 dark:border-slate-800/80 group-hover:border-blue-100 dark:group-hover:border-blue-900/30 transition-all">
              {renderIcon(tpl.icon)}
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 mt-4 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {tpl.name}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 leading-relaxed flex-grow">
              {tpl.description}
            </p>
            <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 group-hover:underline mt-4 inline-flex items-center gap-1">
              Apply Template &rarr;
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
