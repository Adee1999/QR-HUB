import React, { useState } from 'react';
import { QRHistoryItem, QRType } from '../types';
import { Trash2, Heart, Download, Edit2, History, Star, ExternalLink, ShieldCheck } from 'lucide-react';
import {
  Globe,
  AlignLeft,
  Wifi,
  Phone,
  Mail,
  MessageSquare,
  Instagram,
  Facebook,
  Youtube,
  MapPin,
  Contact,
  Calendar,
  FileText,
  Smartphone,
  Send,
} from 'lucide-react';

interface QRHistoryProps {
  items: QRHistoryItem[];
  onSelect: (item: QRHistoryItem) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const getIconForType = (type: QRType) => {
  switch (type) {
    case 'url':
      return <Globe size={16} />;
    case 'text':
      return <AlignLeft size={16} />;
    case 'wifi':
      return <Wifi size={16} />;
    case 'phone':
      return <Phone size={16} />;
    case 'email':
      return <Mail size={16} />;
    case 'sms':
      return <MessageSquare size={16} />;
    case 'whatsapp':
      return <MessageSquare size={16} />;
    case 'telegram':
      return <Send size={16} className="transform rotate-45" />;
    case 'instagram':
      return <Instagram size={16} />;
    case 'facebook':
      return <Facebook size={16} />;
    case 'youtube':
      return <Youtube size={16} />;
    case 'maps':
      return <MapPin size={16} />;
    case 'vcard':
      return <Contact size={16} />;
    case 'event':
      return <Calendar size={16} />;
    case 'pdf':
      return <FileText size={16} />;
    case 'app':
      return <Smartphone size={16} />;
    default:
      return <Globe size={16} />;
  }
};

export default function QRHistory({
  items,
  onSelect,
  onToggleFavorite,
  onDelete,
  onClearAll,
}: QRHistoryProps) {
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');

  const filteredItems = items.filter((item) => {
    if (filter === 'favorites') return item.isFavorite;
    return true;
  });

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="qr-history-container" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <History size={20} className="text-blue-500" />
            History & Favorites
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Your locally stored QR codes (100% private)</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Filters */}
          <div className="inline-flex bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-100 dark:border-slate-800/60">
            <button
              id="filter-all-btn"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filter === 'all'
                  ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              All Recent
            </button>
            <button
              id="filter-favs-btn"
              onClick={() => setFilter('favorites')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 ${
                filter === 'favorites'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Heart size={12} fill={filter === 'favorites' ? 'currentColor' : 'none'} />
              Favorites
            </button>
          </div>

          {items.length > 0 && filter === 'all' && (
            <button
              id="clear-all-history-btn"
              onClick={() => {
                if (confirm('Are you sure you want to clear your local history?')) {
                  onClearAll();
                }
              }}
              className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 dark:bg-slate-950 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl border border-slate-100 dark:border-slate-800/60 transition-all cursor-pointer"
              title="Clear All History"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="text-center py-12 text-slate-400 dark:text-slate-500 space-y-3">
          <div className="w-12 h-12 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center mx-auto text-slate-300 dark:text-slate-700 border border-slate-100/50 dark:border-slate-800/50">
            {filter === 'favorites' ? <Star size={20} /> : <History size={20} />}
          </div>
          <div>
            <p className="text-sm font-semibold">
              {filter === 'favorites' ? 'No favorites saved' : 'No history yet'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {filter === 'favorites'
                ? 'Save your favorite QR configurations by clicking the heart icon.'
                : 'QR codes you generate will appear here automatically.'}
            </p>
          </div>
        </div>
      ) : (
        <div id="history-items-list" className="divide-y divide-slate-50 dark:divide-slate-800/50 max-h-[400px] overflow-y-auto pr-1">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-3.5 group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 px-2 rounded-xl transition-all"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100/30 dark:border-blue-900/20">
                  {getIconForType(item.type)}
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 line-clamp-1">
                    {item.label}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-400 font-medium">
                      {formatDate(item.createdAt)}
                    </span>
                    <span className="text-[10px] text-slate-300 dark:text-slate-700">•</span>
                    <span className="text-[10px] text-slate-400 font-mono truncate max-w-[120px] sm:max-w-[180px]">
                      {item.value}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800/80 px-1.5 py-1 rounded-xl opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-250 shrink-0">
                <button
                  id={`load-history-${item.id}`}
                  onClick={() => onSelect(item)}
                  className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
                  title="Customize QR"
                >
                  <Edit2 size={14} />
                </button>

                <button
                  id={`toggle-fav-${item.id}`}
                  onClick={() => onToggleFavorite(item.id)}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    item.isFavorite
                      ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20'
                      : 'text-slate-400 hover:text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                  title={item.isFavorite ? 'Remove Favorite' : 'Mark Favorite'}
                >
                  <Heart size={14} fill={item.isFavorite ? 'currentColor' : 'none'} />
                </button>

                <button
                  id={`delete-history-${item.id}`}
                  onClick={() => onDelete(item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all cursor-pointer"
                  title="Delete Entry"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Security notice */}
      <div className="mt-5 pt-4 border-t border-slate-50 dark:border-slate-800/40 flex items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500">
        <ShieldCheck size={14} className="text-green-500 shrink-0" />
        <span>Strict privacy guard: all data processed locally. No keys or content leave your device.</span>
      </div>
    </div>
  );
}
