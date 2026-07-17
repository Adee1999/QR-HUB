import React from 'react';
import { X, HelpCircle, Shield, FileText, Mail, Info, ShieldAlert } from 'lucide-react';

interface FooterPagesProps {
  activeSection: 'about' | 'privacy' | 'terms' | 'contact' | 'faq' | null;
  onClose: () => void;
}

export default function FooterPages({ activeSection, onClose }: FooterPagesProps) {
  if (!activeSection) return null;

  const renderContent = () => {
    switch (activeSection) {
      case 'about':
        return (
          <div id="about-page-content" className="space-y-4">
            <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400">
              <Info size={22} />
              <h3 className="text-lg font-bold">About QRHub</h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>QRHub</strong> is a modern, offline-first, client-side QR Code utility designed for security, privacy, and speed. Unlike conventional QR generators that send your private Wi-Fi passwords, phone numbers, and emails to external tracking servers, QRHub handles 100% of the mathematical encoding and design rendering directly in your browser.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              We leverage highly efficient local JavaScript engines to draw customizable vector shapes, allowing you to select bespoke colors, dot shapes, and corner eyes with instantaneous live previews.
            </p>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-4">Why QRHub?</h4>
            <ul className="list-disc list-inside text-xs text-slate-500 dark:text-slate-400 space-y-2 pl-2">
              <li><strong>Zero Server Handshakes:</strong> Complete privacy. Ideal for corporate credentials.</li>
              <li><strong>Advanced Customization:</strong> Adjust size, margins, colors, roundness, and eye frames.</li>
              <li><strong>Offline Capabilities:</strong> Fully functional on flights, in basements, or remote locations.</li>
              <li><strong>No Paid Subscriptions:</strong> Free forever. No cloud locks or premium watermarks.</li>
            </ul>
          </div>
        );

      case 'privacy':
        return (
          <div id="privacy-page-content" className="space-y-4">
            <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400">
              <Shield size={22} />
              <h3 className="text-lg font-bold">Privacy Policy</h3>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500">Last updated: July 16, 2026</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              At QRHub, your privacy is our absolute priority. Our application operates on a <strong>Zero-Data-Ingress</strong> framework. We do not maintain databases, login services, analytics cookies, or backend servers.
            </p>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-4">1. Information Processing</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Every data item you type—whether a WiFi SSID, business card, phone number, or URL—is kept strictly within the local memory of your browser. The mathematical QR matrix calculation is performed purely on your CPU.
            </p>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-4">2. Local Storage</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              If you utilize the History or Favorites panel, those records are persisted locally inside your browser's sandboxed <code>LocalStorage</code>. No analytics dashboards, cloud engines, or third parties can access this sandboxed segment. You can permanently erase all local history at any time using the "Clear All" button.
            </p>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-4">3. Camera Access</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              The live QR Code scanner requests camera frame access. Camera feeds are processed locally on-the-fly to scan for matrix matches and are never streamed, buffered, or sent to external endpoints.
            </p>
          </div>
        );

      case 'terms':
        return (
          <div id="terms-page-content" className="space-y-4">
            <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400">
              <FileText size={22} />
              <h3 className="text-lg font-bold">Terms of Service</h3>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500">Last updated: July 16, 2026</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              By accessing and using QRHub, you accept and agree to be bound by these simple terms of service.
            </p>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-4">1. License & Use</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              QRHub is open-source and free for personal, educational, or commercial production. You are fully authorized to generate, download, customize, and print QR codes for business assets, sticker boards, menus, or promotional events without attribution or fees.
            </p>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-4">2. No Warranties</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              The application and QR rendering routines are provided "as is" without warranty of any kind. QRHub is not liable for errors in printed stickers, incorrect WiFi credentials, scan issues, or scanner performance. Always test-scan your custom designs on a screen before triggering volume prints.
            </p>
          </div>
        );

      case 'contact':
        return (
          <div id="contact-page-content" className="space-y-4">
            <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400">
              <Mail size={22} />
              <h3 className="text-lg font-bold">Contact Support</h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Have questions, feedback, or need help integrating offline QR generators? Feel free to reach out to our support and design team.
            </p>
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500">Email Address:</span>
                <a href="mailto:support@qrhub.io" className="text-blue-600 dark:text-blue-400 font-mono hover:underline">
                  support@qrhub.io
                </a>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500">Open-Source Repo:</span>
                <span className="text-slate-700 dark:text-slate-300 font-mono">github.com/qrhub/generator</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 text-center pt-2">
              Our engineering support will get back to you within 24-48 business hours.
            </p>
          </div>
        );

      case 'faq':
        return (
          <div id="faq-page-content" className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
            <div className="flex items-center gap-2.5 text-blue-600 dark:text-blue-400 mb-2">
              <HelpCircle size={22} />
              <h3 className="text-lg font-bold">Frequently Asked Questions</h3>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800/40">
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">Are the QR Codes temporary? Do they expire?</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  No, never! The QR codes are completely static. They embed your raw input directly. Since there is no backend server or link shortener involved, they will continue to work infinitely as long as the content itself (like your website link) remains active.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800/40">
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">Why can't I directly embed a full 5MB PDF file?</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  A QR code can store a maximum of about 3 Kilobytes (3,000 characters) of text. A full PDF file consists of hundreds of Kilobytes or Megabytes, which is mathematically impossible to pack into a 2D matrix. Instead, upload your PDF to Google Drive or Dropbox and paste the link!
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800/40">
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">Can I customize colors without breaking scans?</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Yes, but always maintain high contrast. Keep the foreground color very dark (e.g. black, dark navy, deep green) and the background light (white, light gray) so that camera readers can easily read the contrast difference.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800/40">
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">Does my data get sent to any servers?</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Absolutely not. QRHub works 100% offline. You can turn off your internet, generate WiFi codes, design, and print them entirely without connection.
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div id="footer-modal-backdrop" className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
      <div id="footer-modal-box" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-xl overflow-hidden p-6 md:p-8 animate-scale-up">
        <div className="flex justify-end mb-2">
          <button
            id="close-footer-modal"
            onClick={onClose}
            className="p-1.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}
