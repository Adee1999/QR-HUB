import React, { useState, useEffect } from 'react';
import { QRConfig, QRType, QRHistoryItem, QRTemplate } from './types';
import QRGenerator from './components/QRGenerator';
import QRForm from './components/QRForm';
import QRScanner from './components/QRScanner';
import QRHistory from './components/QRHistory';
import QRTemplates, { PRESET_TEMPLATES } from './components/QRTemplates';
import QRBatch from './components/QRBatch';
import FooterPages from './components/FooterPages';

import {
  Sparkles,
  QrCode,
  Camera,
  Layers,
  History,
  Grid,
  Heart,
  Settings,
  HelpCircle,
  Copy,
  Check,
  Sun,
  Moon,
  Keyboard,
  Printer,
  ChevronDown,
  Compass,
} from 'lucide-react';

// Default QR configuration
const DEFAULT_CONFIG: QRConfig = {
  size: 512,
  errorCorrectionLevel: 'H',
  margin: 3,
  fgColor: '#0f172a', // Premium Slate Black
  bgColor: '#ffffff',
  dotStyle: 'rounded',
  cornerStyle: 'rounded',
  transparentBg: false,
};

// Preset colors for quick branding
const COLOR_PRESETS = [
  { name: 'Slate Black', fg: '#0f172a', bg: '#ffffff' },
  { name: 'Classic Blue', fg: '#2563eb', bg: '#ffffff' },
  { name: 'Forest Green', fg: '#047857', bg: '#ffffff' },
  { name: 'Sunset Orange', fg: '#ea580c', bg: '#ffffff' },
  { name: 'Royal Violet', fg: '#6d28d9', bg: '#ffffff' },
  { name: 'Premium Gold', fg: '#854d0e', bg: '#ffffff' },
  { name: 'Dark Mode Slate', fg: '#e2e8f0', bg: '#0f172a' },
];

export default function App() {
  // Global App States
  const [activeTab, setActiveTab] = useState<'generator' | 'scanner' | 'batch' | 'templates' | 'history'>('generator');
  const [value, setValue] = useState('https://qrhub.io');
  const [label, setLabel] = useState('QRHub Official');
  const [type, setType] = useState<QRType>('url');
  const [config, setConfig] = useState<QRConfig>(DEFAULT_CONFIG);
  const [historyItems, setHistoryItems] = useState<QRHistoryItem[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [activeFooterSection, setActiveFooterSection] = useState<'about' | 'privacy' | 'terms' | 'contact' | 'faq' | null>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [scannedValue, setScannedValue] = useState<string | null>(null);

  // Load history & dark mode preference on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('qrhub_history');
    if (savedHistory) {
      try {
        setHistoryItems(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Error loading local history:', e);
      }
    }

    const savedDark = localStorage.getItem('qrhub_dark_mode');
    if (savedDark === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Save history to localStorage
  const saveHistoryToLocal = (newHistory: QRHistoryItem[]) => {
    setHistoryItems(newHistory);
    localStorage.setItem('qrhub_history', JSON.stringify(newHistory));
  };

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // CMD/CTRL combinations
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
        switch (e.key.toLowerCase()) {
          case 'g':
            e.preventDefault();
            setActiveTab('generator');
            scrollToMainSection();
            break;
          case 's':
            e.preventDefault();
            setActiveTab('scanner');
            scrollToMainSection();
            break;
          case 'b':
            e.preventDefault();
            setActiveTab('batch');
            scrollToMainSection();
            break;
          case 't':
            e.preventDefault();
            setActiveTab('templates');
            scrollToMainSection();
            break;
          case 'h':
            e.preventDefault();
            setActiveTab('history');
            scrollToMainSection();
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleDarkMode = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    localStorage.setItem('qrhub_dark_mode', String(newVal));
    if (newVal) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const scrollToMainSection = () => {
    const element = document.getElementById('main-workspace');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Manual save of active code to history
  const handleSaveToHistory = (isFav = false) => {
    if (!value) return;

    // Check if item already exists with exact same data
    const existsIndex = historyItems.findIndex((item) => item.value === value && item.type === type);
    
    if (existsIndex > -1) {
      const updated = [...historyItems];
      if (isFav) {
        updated[existsIndex].isFavorite = !updated[existsIndex].isFavorite;
      }
      saveHistoryToLocal(updated);
      return;
    }

    const newItem: QRHistoryItem = {
      id: `history-${Date.now()}`,
      type,
      value,
      label,
      config,
      createdAt: new Date().toISOString(),
      isFavorite: isFav,
    };

    saveHistoryToLocal([newItem, ...historyItems]);
  };

  const handleSelectHistoryItem = (item: QRHistoryItem) => {
    setType(item.type);
    setValue(item.value);
    setLabel(item.label);
    setConfig(item.config);
    setActiveTab('generator');
    scrollToMainSection();
  };

  const handleToggleFavorite = (id: string) => {
    const updated = historyItems.map((item) => {
      if (item.id === id) {
        return { ...item, isFavorite: !item.isFavorite };
      }
      return item;
    });
    saveHistoryToLocal(updated);
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = historyItems.filter((item) => item.id !== id);
    saveHistoryToLocal(updated);
  };

  const handleClearHistory = () => {
    saveHistoryToLocal([]);
  };

  const handleSelectTemplate = (template: QRTemplate) => {
    setType(template.type);
    // Merge template config with defaults
    setConfig({
      ...DEFAULT_CONFIG,
      ...template.defaultConfig,
    });

    // Populate standard values for form
    if (template.type === 'url' && template.defaultData.url) {
      setValue(template.defaultData.url);
      setLabel('Restaurant Menu');
    } else if (template.type === 'instagram' && template.defaultData.igUsername) {
      setValue(`https://instagram.com/${template.defaultData.igUsername}`);
      setLabel('Social Instagram QR');
    } else if (template.type === 'wifi') {
      const ssid = template.defaultData.wifiSsid;
      const pass = template.defaultData.wifiPassword;
      const sec = template.defaultData.wifiSecurity || 'WPA';
      setValue(`WIFI:T:${sec};S:${ssid};P:${pass};H:false;;`);
      setLabel(`WiFi: ${ssid}`);
    } else if (template.type === 'vcard') {
      setValue(`BEGIN:VCARD
VERSION:3.0
FN:${template.defaultData.vcardName}
ORG:${template.defaultData.vcardCompany}
TITLE:${template.defaultData.vcardJob}
TEL:${template.defaultData.vcardPhone}
EMAIL:${template.defaultData.vcardEmail}
URL:${template.defaultData.vcardWebsite}
ADR:;;${template.defaultData.vcardAddress};;;;
END:VCARD`);
      setLabel(`Contact: ${template.defaultData.vcardName}`);
    } else if (template.type === 'event') {
      setValue(`BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:${template.defaultData.eventTitle}
LOCATION:${template.defaultData.eventLocation}
DESCRIPTION:${template.defaultData.eventDesc}
DTSTART:20260815T140000Z
DTEND:20260815T170000Z
END:VEVENT
END:VCALENDAR`);
      setLabel(`Event: ${template.defaultData.eventTitle}`);
    } else if (template.type === 'text') {
      setValue(template.defaultData.text || '');
      setLabel('Check-In Slip');
    }

    setActiveTab('generator');
    scrollToMainSection();
  };

  const handleScanResult = (decodedText: string) => {
    // Populate generator from scanned result
    setValue(decodedText);
    setLabel('Scanned QR Content');
    setType('url'); // default back to url/raw text
    setActiveTab('generator');
    scrollToMainSection();
  };

  // Types list with matching descriptions and icons
  const QR_TYPES_LIST = [
    { type: 'url', label: 'Website URL', icon: <QrCode size={16} />, desc: 'Link to a webpage' },
    { type: 'text', label: 'Plain Text', icon: <Layers size={16} />, desc: 'Simple messages' },
    { type: 'wifi', label: 'WiFi Network', icon: <Settings size={16} />, desc: 'Configure instant WiFi access' },
    { type: 'phone', label: 'Phone Call', icon: <QrCode size={16} />, desc: 'Trigger standard dialing' },
    { type: 'email', label: 'Email Draft', icon: <Settings size={16} />, desc: 'Compose a template mail' },
    { type: 'sms', label: 'SMS Text', icon: <Layers size={16} />, desc: 'Pre-fill sms mobile text' },
    { type: 'whatsapp', label: 'WhatsApp', icon: <QrCode size={16} />, desc: 'Start wa chat immediately' },
    { type: 'telegram', label: 'Telegram', icon: <Layers size={16} />, desc: 'Open direct tg profiles' },
    { type: 'instagram', label: 'Instagram', icon: <Settings size={16} />, desc: 'Link instagram channels' },
    { type: 'facebook', label: 'Facebook', icon: <QrCode size={16} />, desc: 'Facebook page/profiles' },
    { type: 'youtube', label: 'YouTube', icon: <Layers size={16} />, desc: 'Link YouTube videos' },
    { type: 'maps', label: 'Google Maps', icon: <Settings size={16} />, desc: 'Coordinates/address location' },
    { type: 'vcard', label: 'Business Card', icon: <QrCode size={16} />, desc: 'Rich contact vCard format' },
    { type: 'event', label: 'Calendar Event', icon: <Layers size={16} />, desc: 'Structured iCal event cards' },
    { type: 'pdf', label: 'PDF Document', icon: <Settings size={16} />, desc: 'Link hosted PDF file' },
    { type: 'app', label: 'App Links', icon: <QrCode size={16} />, desc: 'Play/App store download routing' },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300 pb-12">
      
      {/* 🚀 Sticky Header Banner */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-blue-200 dark:shadow-none animate-pulse">
              <QrCode size={20} strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-lg tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
              QRHub
            </span>
            <span className="hidden sm:inline-flex px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 rounded-md">
              OFFLINE
            </span>
          </div>

          {/* Nav Controls */}
          <div className="flex items-center gap-4">
            
            {/* Shortcuts Guide Button */}
            <button
              id="shortcuts-toggle-btn"
              onClick={() => setShowShortcuts(!showShortcuts)}
              title="Keyboard Shortcuts"
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all cursor-pointer hidden md:block"
            >
              <Keyboard size={18} />
            </button>

            {/* Dark Mode Toggle */}
            <button
              id="dark-mode-toggle"
              onClick={toggleDarkMode}
              className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 rounded-xl transition-all cursor-pointer"
              aria-label="Toggle theme mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Quick CTAs */}
            <button
              id="nav-cta-btn"
              onClick={() => {
                setActiveTab('generator');
                scrollToMainSection();
              }}
              className="hidden sm:inline-flex px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm shadow-blue-100 dark:shadow-none"
            >
              Launch Creator
            </button>
          </div>
        </div>
      </header>

      {/* 🗺️ Visual Keyboard Shortcuts Drawer */}
      {showShortcuts && (
        <div id="shortcuts-drawer" className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-3.5 px-4 animate-fade-in">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
            <span className="font-bold text-slate-500">Keyboard Shortcuts:</span>
            <div className="flex flex-wrap gap-4 text-slate-600 dark:text-slate-400">
              <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-md shadow-xs">Ctrl + G</kbd> Go to Creator</span>
              <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-md shadow-xs">Ctrl + S</kbd> Scan QR</span>
              <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-md shadow-xs">Ctrl + B</kbd> Batch CSV</span>
              <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-md shadow-xs">Ctrl + T</kbd> Design Templates</span>
              <span><kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-md shadow-xs">Ctrl + H</kbd> History Drawer</span>
            </div>
            <button
              id="close-shortcuts-drawer"
              onClick={() => setShowShortcuts(false)}
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              Hide
            </button>
          </div>
        </div>
      )}

      {/* 🌟 Professional Hero Section (Landing Page) */}
      <section id="landing-hero" className="relative pt-12 pb-16 md:pt-16 md:pb-24 bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 overflow-hidden transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/40 border border-blue-100/50 dark:border-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-full animate-fade-in shadow-xs">
            <Sparkles size={12} className="animate-spin" style={{ animationDuration: '3s' }} />
            Premium Offline Utility
          </span>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-[1.1]">
            Free <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">QR Code Generator</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Create beautiful QR Codes instantly for websites, WiFi, WhatsApp, phone numbers, emails, SMS, business cards, and much more. Fully client-side with zero tracking.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              id="hero-cta-btn"
              onClick={() => {
                setActiveTab('generator');
                scrollToMainSection();
              }}
              className="w-full sm:w-auto px-7 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 shadow-lg shadow-blue-200 dark:shadow-none"
            >
              Generate QR Code
            </button>
            <button
              id="hero-scanner-btn"
              onClick={() => {
                setActiveTab('scanner');
                scrollToMainSection();
              }}
              className="w-full sm:w-auto px-7 py-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-2xl transition-all cursor-pointer"
            >
              Scan QR Code
            </button>
          </div>
        </div>

        {/* Floating Ambient Background Gradients */}
        <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2" />
        <div className="absolute top-1/2 right-1/4 w-[350px] h-[350px] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2" />
      </section>

      {/* 🧩 Interactive Features Cards Grid */}
      <section id="features-cards-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-3">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
              <QrCode size={18} />
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">100% Offline & Private</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
              No network requests. All math processes happen entirely in your local browser sandbox.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-3">
            <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center">
              <Sparkles size={18} />
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Bespoke Designing</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
              Customize dots, solid outline eye frames, error correction tolerances, and custom color presets.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-3">
            <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
              <Layers size={18} />
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Bulk CSV Processing</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
              Import `.csv` spreadsheets to compile, thumbnail view, and batch print labels onto A4.
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs space-y-3">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
              <Camera size={18} />
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">In-Browser Scanner</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
              Scan with web cams or drag & drop files to parse URLs and WiFi data instantly.
            </p>
          </div>
        </div>
      </section>

      {/* 🛠️ Main App Workspace Navigation Tabs */}
      <section id="main-workspace" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-20">
        
        {/* Workspace Tab Bar */}
        <div className="flex overflow-x-auto bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs max-w-full">
          <div className="flex gap-1 min-w-max">
            <button
              id="tab-generator"
              onClick={() => setActiveTab('generator')}
              className={`flex items-center gap-2 px-4.5 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'generator'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-100 dark:shadow-none'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-800'
              }`}
            >
              <QrCode size={16} />
              QR Designer
            </button>
            <button
              id="tab-scanner"
              onClick={() => setActiveTab('scanner')}
              className={`flex items-center gap-2 px-4.5 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'scanner'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-100 dark:shadow-none'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-800'
              }`}
            >
              <Camera size={16} />
              Scan Code
            </button>
            <button
              id="tab-batch"
              onClick={() => setActiveTab('batch')}
              className={`flex items-center gap-2 px-4.5 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'batch'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-100 dark:shadow-none'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-800'
              }`}
            >
              <Layers size={16} />
              Batch CSV Generator
            </button>
            <button
              id="tab-templates"
              onClick={() => setActiveTab('templates')}
              className={`flex items-center gap-2 px-4.5 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'templates'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-100 dark:shadow-none'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-800'
              }`}
            >
              <Grid size={16} />
              Design Templates
            </button>
            <button
              id="tab-history"
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-4.5 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-100 dark:shadow-none'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-800'
              }`}
            >
              <History size={16} />
              Saved & History
            </button>
          </div>
        </div>

        {/* Tab Panel Renderings */}
        <div id="tab-panels-area" className="animate-fade-in">
          
          {activeTab === 'generator' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Creator Controls (Left Column - 7/12 columns on desktop) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* 1. Type Selector Bento Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xs hover:shadow-md transition-all">
                  <h2 className="text-lg font-display font-bold text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2">
                    <Compass size={18} className="text-blue-500" />
                    Select QR Content Type
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {QR_TYPES_LIST.map((item) => (
                      <button
                        key={item.type}
                        id={`type-btn-${item.type}`}
                        onClick={() => setType(item.type)}
                        className={`flex flex-col items-center justify-center p-3.5 border rounded-2xl text-center cursor-pointer transition-all ${
                          type === item.type
                            ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-500 text-blue-600 dark:text-blue-400 shadow-xs scale-[0.98]'
                            : 'bg-slate-50/40 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:scale-[1.01]'
                        }`}
                      >
                        <span className="mb-2 shrink-0">{item.icon}</span>
                        <span className="text-[11px] font-bold tracking-tight truncate w-full">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Form Input fields Bento Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xs hover:shadow-md transition-all">
                  <h2 className="text-lg font-display font-bold text-slate-800 dark:text-slate-100 mb-5">Configure Content Values</h2>
                  <QRForm
                    type={type}
                    onChange={(composedVal, label) => {
                      setValue(composedVal);
                      setLabel(label);
                    }}
                  />

                  {/* Offline Privacy Alert Banner (extracted from Bento Design HTML) */}
                  <div className="mt-6 flex items-center gap-3.5 p-4.5 bg-blue-50/80 dark:bg-blue-950/25 border border-blue-100/50 dark:border-blue-900/30 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center shrink-0 text-blue-700 dark:text-blue-400">
                      <QrCode size={18} />
                    </div>
                    <p className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed font-medium">
                      QR Code is generated locally in your browser. Your data never touches our servers.
                    </p>
                  </div>
                </div>

                {/* 3. Customizer Styles Bento Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xs hover:shadow-md transition-all space-y-6">
                  <h2 className="text-lg font-display font-bold text-slate-800 dark:text-slate-100">Customize QR Design & Branding</h2>
                  
                  {/* Color Preset Quick Select */}
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Quick Color Themes</label>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          id={`color-preset-${idx}`}
                          onClick={() => {
                            setConfig({
                              ...config,
                              fgColor: preset.fg,
                              bgColor: preset.bg,
                            });
                          }}
                          className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-100 dark:border-slate-800/80 rounded-xl text-xs font-semibold transition-all cursor-pointer hover:scale-[1.02]"
                        >
                          <span className="w-3.5 h-3.5 rounded-full border shadow-xs" style={{ backgroundColor: preset.fg }} />
                          <span className="text-slate-600 dark:text-slate-300 text-[11px]">{preset.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual Colors Pickers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Foreground Color</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          id="input-fg-color"
                          className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0"
                          value={config.fgColor}
                          onChange={(e) => setConfig({ ...config, fgColor: e.target.value })}
                        />
                        <input
                          type="text"
                          id="input-fg-color-hex"
                          className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl text-xs font-mono w-28 text-slate-700 dark:text-slate-300"
                          value={config.fgColor}
                          onChange={(e) => setConfig({ ...config, fgColor: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Background Color</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          id="input-bg-color"
                          disabled={config.transparentBg}
                          className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0 disabled:opacity-50"
                          value={config.bgColor}
                          onChange={(e) => setConfig({ ...config, bgColor: e.target.value })}
                        />
                        <input
                          type="text"
                          id="input-bg-color-hex"
                          disabled={config.transparentBg}
                          className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl text-xs font-mono w-28 disabled:opacity-50 text-slate-700 dark:text-slate-300"
                          value={config.bgColor}
                          onChange={(e) => setConfig({ ...config, bgColor: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 select-none cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      id="check-transparent-bg"
                      className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                      checked={config.transparentBg}
                      onChange={(e) => setConfig({ ...config, transparentBg: e.target.checked })}
                    />
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Transparent Background</span>
                  </label>

                  <hr className="border-slate-100 dark:border-slate-800/40" />

                  {/* Dot shapes & Eyes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3.5">
                      <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Dot Style</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['square', 'dots', 'rounded', 'classy'] as const).map((style) => (
                          <button
                            key={style}
                            id={`dot-style-${style}`}
                            onClick={() => setConfig({ ...config, dotStyle: style })}
                            className={`px-3 py-2.5 border rounded-xl text-xs font-semibold uppercase tracking-wider cursor-pointer transition-all ${
                              config.dotStyle === style
                                ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-500 text-blue-600 dark:text-blue-400'
                                : 'bg-slate-50/40 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                            }`}
                          >
                            {style}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Finder Corner Style</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['square', 'rounded', 'extra-rounded', 'outstrike'] as const).map((style) => (
                          <button
                            key={style}
                            id={`corner-style-${style}`}
                            onClick={() => setConfig({ ...config, cornerStyle: style })}
                            className={`px-3 py-2.5 border rounded-xl text-xs font-semibold uppercase tracking-wider cursor-pointer transition-all ${
                              config.cornerStyle === style
                                ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-500 text-blue-600 dark:text-blue-400'
                                : 'bg-slate-50/40 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                            }`}
                          >
                            {style.replace('-', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-100 dark:border-slate-800/40" />

                  {/* Size, Margin, and Error level */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">QR Resolution Size</label>
                      <select
                        id="select-qr-size"
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:border-blue-500"
                        value={config.size}
                        onChange={(e) => setConfig({ ...config, size: Number(e.target.value) })}
                      >
                        <option value={256}>256 px</option>
                        <option value={512}>512 px</option>
                        <option value={1024}>1024 px (High Res)</option>
                      </select>
                    </div>

                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Correction Tolerance</label>
                      <select
                        id="select-qr-correction"
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:border-blue-500"
                        value={config.errorCorrectionLevel}
                        onChange={(e) => setConfig({ ...config, errorCorrectionLevel: e.target.value as any })}
                      >
                        <option value="L">L (7% - High Speed)</option>
                        <option value="M">M (15% - Standard)</option>
                        <option value="Q">Q (25% - Heavy logo)</option>
                        <option value="H">H (30% - Maximum Safety)</option>
                      </select>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-xs">
                        <label className="font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Quiet Margin</label>
                        <span className="font-bold font-mono text-blue-500">{config.margin} cells</span>
                      </div>
                      <input
                        type="range"
                        id="range-qr-margin"
                        min="0"
                        max="8"
                        className="w-full accent-blue-600"
                        value={config.margin}
                        onChange={(e) => setConfig({ ...config, margin: Number(e.target.value) })}
                      />
                    </div>
                  </div>

                </div>

              </div>

              {/* Live Preview Display (Right Column - 5/12 columns on desktop) */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
                
                {/* 4. Live Preview Bento Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xs hover:shadow-md transition-all flex flex-col">
                  <div className="flex justify-between items-center mb-5 w-full">
                    <span className="text-xs font-display font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Live Preview</span>
                    <button
                      id="save-to-favs-btn"
                      onClick={() => handleSaveToHistory(true)}
                      className="inline-flex items-center gap-1.5 text-xs text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 px-3.5 py-2 rounded-xl border border-red-100/40 dark:border-red-950/30 font-bold transition-all cursor-pointer hover:scale-[1.02]"
                    >
                      <Heart size={12} fill="currentColor" />
                      Add to Favorites
                    </button>
                  </div>
                  
                  <div className="w-full">
                    <QRGenerator
                      value={value}
                      type={type}
                      config={config}
                      label={label}
                    />
                  </div>

                  {/* Info text at the bottom of preview */}
                  <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 mt-4 leading-relaxed font-semibold">
                    Changes update immediately. Saving / printing caches data locally.
                  </p>
                </div>

                {/* 5. Smart Customization (Premium Slate-900 Bento Card, styled from design HTML) */}
                <div className="bg-slate-900 dark:bg-slate-950 rounded-3xl p-6 md:p-8 flex flex-col justify-between text-white border border-slate-800/80 shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-2 py-0.5 bg-blue-500 text-[10px] font-black text-white rounded tracking-wider">
                        PRO
                      </span>
                      <h3 className="text-sm font-display font-bold text-white tracking-tight">Smart Customization</h3>
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                      Toggle custom color matrices, set precise module corner curves, and maximize scan correction tolerances.
                    </p>
                  </div>
                  
                  {/* Color interactive dots */}
                  <div className="flex gap-2 my-5">
                    <button
                      onClick={() => setConfig({ ...config, fgColor: '#2563eb' })}
                      className="w-8 h-8 rounded-lg bg-blue-600 border-2 border-white/20 hover:scale-110 active:scale-95 transition-all cursor-pointer shadow-sm"
                      title="Set Classic Blue"
                    />
                    <button
                      onClick={() => setConfig({ ...config, fgColor: '#047857' })}
                      className="w-8 h-8 rounded-lg bg-emerald-600 border-2 border-white/20 hover:scale-110 active:scale-95 transition-all cursor-pointer shadow-sm"
                      title="Set Forest Green"
                    />
                    <button
                      onClick={() => setConfig({ ...config, fgColor: '#ea580c' })}
                      className="w-8 h-8 rounded-lg bg-orange-600 border-2 border-white/20 hover:scale-110 active:scale-95 transition-all cursor-pointer shadow-sm"
                      title="Set Sunset Orange"
                    />
                    <button
                      onClick={() => setConfig({ ...config, fgColor: '#6d28d9' })}
                      className="w-8 h-8 rounded-lg bg-purple-600 border-2 border-white/20 hover:scale-110 active:scale-95 transition-all cursor-pointer shadow-sm"
                      title="Set Royal Violet"
                    />
                    <button
                      onClick={() => setConfig({ ...config, fgColor: '#0f172a' })}
                      className="w-8 h-8 rounded-lg bg-slate-800 border-2 border-white/20 hover:scale-110 active:scale-95 transition-all cursor-pointer shadow-sm flex items-center justify-center text-slate-300 text-xs font-bold"
                      title="Reset Dark Slate"
                    >
                      ↺
                    </button>
                  </div>
                  
                  <button
                    onClick={() => {
                      const element = document.getElementById('input-fg-color');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }}
                    className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Edit Global Styles
                  </button>
                </div>

              </div>

              {/* 6. Recent History Bento Row (Full 12 columns width on desktop) */}
              <div className="col-span-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-xs p-6 overflow-hidden transition-all hover:shadow-md">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-display font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <History size={16} className="text-blue-500" />
                    Recent History
                  </h3>
                  {historyItems.length > 0 && (
                    <button
                      onClick={handleClearHistory}
                      className="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    >
                      Clear All
                    </button>
                  )}
                </div>
                
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
                  {historyItems.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectHistoryItem(item)}
                      className="flex-none w-48 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 hover:bg-slate-100 dark:hover:bg-slate-850 flex items-center gap-3 transition-all cursor-pointer text-left hover:scale-[1.01]"
                    >
                      <div className="w-10 h-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded p-1 flex items-center justify-center shrink-0">
                        <QrCode size={20} className="text-slate-700 dark:text-slate-300" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{item.label || 'QR Link'}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">{item.type}</p>
                      </div>
                    </button>
                  ))}
                  
                  {/* Display elegant fallback slots to fulfill Bento Grid aesthetic exactly as in the design HTML */}
                  {Array.from({ length: Math.max(0, 4 - historyItems.length) }).map((_, idx) => (
                    <div
                      key={`empty-${idx}`}
                      className="flex-none w-48 p-3 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center opacity-40 select-none"
                    >
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Empty Slot</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {activeTab === 'scanner' && (
            <div className="animate-fade-in py-2">
              <QRScanner onScanResult={handleScanResult} />
            </div>
          )}

          {activeTab === 'batch' && (
            <div className="animate-fade-in py-2">
              <QRBatch config={config} />
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="animate-fade-in py-2">
              <QRTemplates onSelectTemplate={handleSelectTemplate} />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="animate-fade-in py-2">
              <QRHistory
                items={historyItems}
                onSelect={handleSelectHistoryItem}
                onToggleFavorite={handleToggleFavorite}
                onDelete={handleDeleteHistoryItem}
                onClearAll={handleClearHistory}
              />
            </div>
          )}

        </div>

      </section>

      {/* 🧭 Static Quick FAQ Section */}
      <section id="faq-landing-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-slate-100 dark:border-slate-800/80">
        <h3 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100 text-center mb-8">Frequently Asked Questions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl">
            <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Do these QR Codes have scan limits?</h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed mt-2">
              No scan limits, ever! The QR codes generated by QRHub directly contain your data without forwarding redirect links. They are completely static and free of any cloud backend requirements.
            </p>
          </div>
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl">
            <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Why does my phone camera fail to scan?</h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed mt-2">
              Ensure you maintain high contrast. If your foreground is too light, or your background too dark, scanning sensors cannot parse modules accurately. Use standard dark fg colors.
            </p>
          </div>
        </div>
      </section>

      {/* 📋 Footer navigation container */}
      <footer className="mt-auto pt-16 border-t border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/40 text-center text-xs text-slate-400 dark:text-slate-500 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          {/* Footer Page Links */}
          <div className="flex flex-wrap justify-center gap-6 font-semibold">
            <button
              id="footer-about-btn"
              onClick={() => setActiveFooterSection('about')}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              About Utility
            </button>
            <button
              id="footer-privacy-btn"
              onClick={() => setActiveFooterSection('privacy')}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              id="footer-terms-btn"
              onClick={() => setActiveFooterSection('terms')}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              id="footer-faq-btn"
              onClick={() => setActiveFooterSection('faq')}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              FAQ Help
            </button>
            <button
              id="footer-contact-btn"
              onClick={() => setActiveFooterSection('contact')}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              Contact Support
            </button>
          </div>

          <div className="text-[11px] space-y-1.5">
            <p>&copy; {new Date().getFullYear()} QRHub Inc. Locally generated and built using open-source packages.</p>
            <p className="font-mono text-[9px] text-slate-300 dark:text-slate-700">VERSION 1.2.0 • 100% PRIVATE CLIENT-SIDE PROCESS</p>
          </div>
        </div>
      </footer>

      {/* Modal Popup for Footer links */}
      <FooterPages
        activeSection={activeFooterSection}
        onClose={() => setActiveFooterSection(null)}
      />

    </div>
  );
}
