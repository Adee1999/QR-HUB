import React, { useState, useEffect } from 'react';
import { QRType } from '../types';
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

interface QRFormProps {
  type: QRType;
  onChange: (value: string, label: string) => void;
  initialData?: Record<string, string>;
}

export default function QRForm({ type, onChange, initialData }: QRFormProps) {
  // Form States
  const [url, setUrl] = useState(initialData?.url || 'https://');
  const [text, setText] = useState(initialData?.text || '');
  
  // WiFi
  const [wifiSsid, setWifiSsid] = useState(initialData?.wifiSsid || '');
  const [wifiPassword, setWifiPassword] = useState(initialData?.wifiPassword || '');
  const [wifiSecurity, setWifiSecurity] = useState(initialData?.wifiSecurity || 'WPA');
  const [wifiHidden, setWifiHidden] = useState(initialData?.wifiHidden === 'true');

  // Phone
  const [phoneNumber, setPhoneNumber] = useState(initialData?.phoneNumber || '');

  // Email
  const [emailTo, setEmailTo] = useState(initialData?.emailTo || '');
  const [emailSubject, setEmailSubject] = useState(initialData?.emailSubject || '');
  const [emailBody, setEmailBody] = useState(initialData?.emailBody || '');

  // SMS
  const [smsPhone, setSmsPhone] = useState(initialData?.smsPhone || '');
  const [smsMessage, setSmsMessage] = useState(initialData?.smsMessage || '');

  // WhatsApp
  const [waPhone, setWaPhone] = useState(initialData?.waPhone || '');
  const [waMessage, setWaMessage] = useState(initialData?.waMessage || '');

  // Telegram
  const [tgUsername, setTgUsername] = useState(initialData?.tgUsername || '');

  // Instagram
  const [igUsername, setIgUsername] = useState(initialData?.igUsername || '');

  // Facebook
  const [fbUrl, setFbUrl] = useState(initialData?.fbUrl || 'https://facebook.com/');

  // YouTube
  const [ytUrl, setYtUrl] = useState(initialData?.ytUrl || 'https://youtube.com/');

  // Maps
  const [mapLat, setMapLat] = useState(initialData?.mapLat || '37.7749');
  const [mapLng, setMapLng] = useState(initialData?.mapLng || '-122.4194');
  const [mapQuery, setMapQuery] = useState(initialData?.mapQuery || 'San Francisco, CA');

  // vCard
  const [vcardName, setVcardName] = useState(initialData?.vcardName || '');
  const [vcardCompany, setVcardCompany] = useState(initialData?.vcardCompany || '');
  const [vcardJob, setVcardJob] = useState(initialData?.vcardJob || '');
  const [vcardPhone, setVcardPhone] = useState(initialData?.vcardPhone || '');
  const [vcardEmail, setVcardEmail] = useState(initialData?.vcardEmail || '');
  const [vcardWebsite, setVcardWebsite] = useState(initialData?.vcardWebsite || '');
  const [vcardAddress, setVcardAddress] = useState(initialData?.vcardAddress || '');

  // Event
  const [eventTitle, setEventTitle] = useState(initialData?.eventTitle || '');
  const [eventLocation, setEventLocation] = useState(initialData?.eventLocation || '');
  const [eventStart, setEventStart] = useState(initialData?.eventStart || '');
  const [eventEnd, setEventEnd] = useState(initialData?.eventEnd || '');
  const [eventDesc, setEventDesc] = useState(initialData?.eventDesc || '');

  // PDF
  const [pdfUrl, setPdfUrl] = useState(initialData?.pdfUrl || 'https://');

  // App Link
  const [appStoreUrl, setAppStoreUrl] = useState(initialData?.appStoreUrl || 'https://apps.apple.com/');
  const [appPlayUrl, setAppPlayUrl] = useState(initialData?.appPlayUrl || 'https://play.google.com/store/apps/');

  // Populate from initialData when it changes (for templates/favorites)
  useEffect(() => {
    if (initialData) {
      if (initialData.url) setUrl(initialData.url);
      if (initialData.text) setText(initialData.text);
      if (initialData.wifiSsid) setWifiSsid(initialData.wifiSsid);
      if (initialData.wifiPassword) setWifiPassword(initialData.wifiPassword);
      if (initialData.wifiSecurity) setWifiSecurity(initialData.wifiSecurity);
      if (initialData.wifiHidden) setWifiHidden(initialData.wifiHidden === 'true');
      if (initialData.phoneNumber) setPhoneNumber(initialData.phoneNumber);
      if (initialData.emailTo) setEmailTo(initialData.emailTo);
      if (initialData.emailSubject) setEmailSubject(initialData.emailSubject);
      if (initialData.emailBody) setEmailBody(initialData.emailBody);
      if (initialData.smsPhone) setSmsPhone(initialData.smsPhone);
      if (initialData.smsMessage) setSmsMessage(initialData.smsMessage);
      if (initialData.waPhone) setWaPhone(initialData.waPhone);
      if (initialData.waMessage) setWaMessage(initialData.waMessage);
      if (initialData.tgUsername) setTgUsername(initialData.tgUsername);
      if (initialData.igUsername) setIgUsername(initialData.igUsername);
      if (initialData.fbUrl) setFbUrl(initialData.fbUrl);
      if (initialData.ytUrl) setYtUrl(initialData.ytUrl);
      if (initialData.mapLat) setMapLat(initialData.mapLat);
      if (initialData.mapLng) setMapLng(initialData.mapLng);
      if (initialData.mapQuery) setMapQuery(initialData.mapQuery);
      if (initialData.vcardName) setVcardName(initialData.vcardName);
      if (initialData.vcardCompany) setVcardCompany(initialData.vcardCompany);
      if (initialData.vcardJob) setVcardJob(initialData.vcardJob);
      if (initialData.vcardPhone) setVcardPhone(initialData.vcardPhone);
      if (initialData.vcardEmail) setVcardEmail(initialData.vcardEmail);
      if (initialData.vcardWebsite) setVcardWebsite(initialData.vcardWebsite);
      if (initialData.vcardAddress) setVcardAddress(initialData.vcardAddress);
      if (initialData.eventTitle) setEventTitle(initialData.eventTitle);
      if (initialData.eventLocation) setEventLocation(initialData.eventLocation);
      if (initialData.eventStart) setEventStart(initialData.eventStart);
      if (initialData.eventEnd) setEventEnd(initialData.eventEnd);
      if (initialData.eventDesc) setEventDesc(initialData.eventDesc);
      if (initialData.pdfUrl) setPdfUrl(initialData.pdfUrl);
      if (initialData.appStoreUrl) setAppStoreUrl(initialData.appStoreUrl);
      if (initialData.appPlayUrl) setAppPlayUrl(initialData.appPlayUrl);
    }
  }, [initialData, type]);

  // Handle Updates
  useEffect(() => {
    let finalValue = '';
    let label = 'QR Code';

    const formatICalDate = (dateTimeStr: string) => {
      if (!dateTimeStr) return '';
      // HTML Date input is YYYY-MM-DDTHH:MM. We need to convert to YYYYMMDDTHHMMSSZ or similar
      const d = new Date(dateTimeStr);
      if (isNaN(d.getTime())) return '';
      return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    switch (type) {
      case 'url':
        finalValue = url || '';
        label = `Website: ${url.replace(/^https?:\/\//, '').substring(0, 20)}`;
        break;
      case 'text':
        finalValue = text || '';
        label = `Text: ${text.substring(0, 15)}...`;
        break;
      case 'wifi':
        // WIFI:T:WPA;S:MyNetwork;P:MyPassword;H:false;;
        finalValue = `WIFI:T:${wifiSecurity};S:${wifiSsid};P:${wifiPassword};H:${wifiHidden ? 'true' : 'false'};;`;
        label = `WiFi Network: ${wifiSsid}`;
        break;
      case 'phone':
        finalValue = `tel:${phoneNumber}`;
        label = `Phone: ${phoneNumber}`;
        break;
      case 'email':
        finalValue = `mailto:${emailTo}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
        label = `Email to: ${emailTo}`;
        break;
      case 'sms':
        finalValue = `SMSTO:${smsPhone}:${smsMessage}`;
        label = `SMS to: ${smsPhone}`;
        break;
      case 'whatsapp':
        // Format wa phone number: only digits, starting with country code.
        const cleanedWa = waPhone.replace(/\D/g, '');
        finalValue = `https://wa.me/${cleanedWa}?text=${encodeURIComponent(waMessage)}`;
        label = `WhatsApp: +${cleanedWa}`;
        break;
      case 'telegram':
        const cleanTg = tgUsername.startsWith('@') ? tgUsername.substring(1) : tgUsername;
        finalValue = `https://t.me/${cleanTg}`;
        label = `Telegram: @${cleanTg}`;
        break;
      case 'instagram':
        const cleanIg = igUsername.startsWith('@') ? igUsername.substring(1) : igUsername;
        finalValue = `https://instagram.com/${cleanIg}`;
        label = `Instagram: @${cleanIg}`;
        break;
      case 'facebook':
        finalValue = fbUrl;
        label = 'Facebook Profile';
        break;
      case 'youtube':
        finalValue = ytUrl;
        label = 'YouTube Link';
        break;
      case 'maps':
        // Standard Google Maps query or lat/lng search
        if (mapLat && mapLng) {
          finalValue = `https://www.google.com/maps/search/?api=1&query=${mapLat},${mapLng}`;
          label = `Map: ${mapLat}, ${mapLng}`;
        } else {
          finalValue = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
          label = `Map Location: ${mapQuery}`;
        }
        break;
      case 'vcard':
        finalValue = `BEGIN:VCARD
VERSION:3.0
FN:${vcardName}
ORG:${vcardCompany}
TITLE:${vcardJob}
TEL:${vcardPhone}
EMAIL:${vcardEmail}
URL:${vcardWebsite}
ADR:;;${vcardAddress};;;;
END:VCARD`;
        label = `VCard: ${vcardName}`;
        break;
      case 'event':
        const startFormatted = formatICalDate(eventStart);
        const endFormatted = formatICalDate(eventEnd);
        finalValue = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:${eventTitle}
LOCATION:${eventLocation}
DESCRIPTION:${eventDesc}
DTSTART:${startFormatted}
DTEND:${endFormatted}
END:VEVENT
END:VCALENDAR`;
        label = `Event: ${eventTitle}`;
        break;
      case 'pdf':
        finalValue = pdfUrl;
        label = `PDF Document`;
        break;
      case 'app':
        // We can make a universal redirect URL, but client-side offline, we'll store appStoreUrl,
        // or prioritize App Store or Google Play Store based on what's filled, or use a clean text.
        // Let's generate Play Store as fallback, App Store as primary, or let user pick what goes into QR.
        // Usually, a QR code embeds one URL. Let's make it easy: user can pick play store or app store,
        // or we use a universal URL. Let's make a beautiful toggle in the App form to switch between Stores,
        // or just accept a single App URL with dual input for AppStore / PlayStore. Let's provide a primary choice.
        finalValue = appPlayUrl || appStoreUrl || '';
        label = `App Store QR`;
        break;
      default:
        finalValue = '';
    }

    onChange(finalValue, label);
  }, [
    type,
    url,
    text,
    wifiSsid,
    wifiPassword,
    wifiSecurity,
    wifiHidden,
    phoneNumber,
    emailTo,
    emailSubject,
    emailBody,
    smsPhone,
    smsMessage,
    waPhone,
    waMessage,
    tgUsername,
    igUsername,
    fbUrl,
    ytUrl,
    mapLat,
    mapLng,
    mapQuery,
    vcardName,
    vcardCompany,
    vcardJob,
    vcardPhone,
    vcardEmail,
    vcardWebsite,
    vcardAddress,
    eventTitle,
    eventLocation,
    eventStart,
    eventEnd,
    eventDesc,
    pdfUrl,
    appStoreUrl,
    appPlayUrl,
  ]);

  const labelClass = 'block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2';
  const inputClass =
    'w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 outline-none transition-all';
  const selectClass =
    'w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-xl text-slate-800 dark:text-slate-100 text-sm focus:border-blue-500 focus:outline-none transition-all';

  return (
    <div id="qr-form-wrapper" className="space-y-5 animate-fade-in">
      {type === 'url' && (
        <div id="form-group-url" className="space-y-2">
          <label className={labelClass}>Website URL</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-400">
              <Globe size={18} />
            </span>
            <input
              type="url"
              id="input-url"
              className={`${inputClass} pl-11`}
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <p className="text-[11px] text-slate-400">Enter a website link. Include http:// or https://</p>
        </div>
      )}

      {type === 'text' && (
        <div id="form-group-text" className="space-y-2">
          <label className={labelClass}>Raw Text</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-400">
              <AlignLeft size={18} />
            </span>
            <textarea
              id="input-text"
              className={`${inputClass} pl-11 h-28 resize-none`}
              placeholder="Type your text content here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <p className="text-[11px] text-slate-400">Ideal for plain messages, instructions, or codes.</p>
        </div>
      )}

      {type === 'wifi' && (
        <div id="form-group-wifi" className="space-y-4">
          <div className="space-y-2">
            <label className={labelClass}>Network Name (SSID)</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400">
                <Wifi size={18} />
              </span>
              <input
                type="text"
                id="input-wifi-ssid"
                className={`${inputClass} pl-11`}
                placeholder="My Home WiFi"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>Password</label>
              <input
                type="password"
                id="input-wifi-password"
                className={inputClass}
                placeholder="WiFi Password"
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className={labelClass}>Security Type</label>
              <select
                id="select-wifi-security"
                className={selectClass}
                value={wifiSecurity}
                onChange={(e) => setWifiSecurity(e.target.value)}
              >
                <option value="WPA">WPA / WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Unencrypted (No Password)</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 pt-2 cursor-pointer select-none">
            <input
              type="checkbox"
              id="check-wifi-hidden"
              className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
              checked={wifiHidden}
              onChange={(e) => setWifiHidden(e.target.checked)}
            />
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Hidden SSID network</span>
          </label>
        </div>
      )}

      {type === 'phone' && (
        <div id="form-group-phone" className="space-y-2">
          <label className={labelClass}>Phone Number</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-400">
              <Phone size={18} />
            </span>
            <input
              type="tel"
              id="input-phone"
              className={`${inputClass} pl-11`}
              placeholder="+1 (555) 000-0000"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </div>
          <p className="text-[11px] text-slate-400">Include country code for automatic dialers.</p>
        </div>
      )}

      {type === 'email' && (
        <div id="form-group-email" className="space-y-4">
          <div className="space-y-2">
            <label className={labelClass}>Recipient Email</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400">
                <Mail size={18} />
              </span>
              <input
                type="email"
                id="input-email-to"
                className={`${inputClass} pl-11`}
                placeholder="recipient@example.com"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Subject</label>
            <input
              type="text"
              id="input-email-subject"
              className={inputClass}
              placeholder="Inquiry / Feedback"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Email Body Message</label>
            <textarea
              id="input-email-body"
              className={`${inputClass} h-24 resize-none`}
              placeholder="Write the message content here..."
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
            />
          </div>
        </div>
      )}

      {type === 'sms' && (
        <div id="form-group-sms" className="space-y-4">
          <div className="space-y-2">
            <label className={labelClass}>Phone Number</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400">
                <Phone size={18} />
              </span>
              <input
                type="tel"
                id="input-sms-phone"
                className={`${inputClass} pl-11`}
                placeholder="+15551234567"
                value={smsPhone}
                onChange={(e) => setSmsPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Pre-filled Message</label>
            <textarea
              id="input-sms-message"
              className={`${inputClass} h-24 resize-none`}
              placeholder="Send details of promotion..."
              value={smsMessage}
              onChange={(e) => setSmsMessage(e.target.value)}
            />
          </div>
        </div>
      )}

      {type === 'whatsapp' && (
        <div id="form-group-whatsapp" className="space-y-4">
          <div className="space-y-2">
            <label className={labelClass}>WhatsApp Number (With Country Code)</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400">
                <MessageSquare size={18} />
              </span>
              <input
                type="tel"
                id="input-wa-phone"
                className={`${inputClass} pl-11`}
                placeholder="447123456789"
                value={waPhone}
                onChange={(e) => setWaPhone(e.target.value)}
              />
            </div>
            <p className="text-[11px] text-slate-400">Do not include +, -, spaces or leading zeros. (e.g. 15551234567)</p>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Prefilled Chat Message</label>
            <textarea
              id="input-wa-message"
              className={`${inputClass} h-24 resize-none`}
              placeholder="Hello! I am interested in your services."
              value={waMessage}
              onChange={(e) => setWaMessage(e.target.value)}
            />
          </div>
        </div>
      )}

      {type === 'telegram' && (
        <div id="form-group-telegram" className="space-y-2">
          <label className={labelClass}>Telegram Username</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-400 font-bold">@</span>
            <input
              type="text"
              id="input-tg-username"
              className={`${inputClass} pl-10`}
              placeholder="username"
              value={tgUsername}
              onChange={(e) => setTgUsername(e.target.value)}
            />
          </div>
          <p className="text-[11px] text-slate-400">Enables users to message you directly.</p>
        </div>
      )}

      {type === 'instagram' && (
        <div id="form-group-instagram" className="space-y-2">
          <label className={labelClass}>Instagram Username</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-400">
              <Instagram size={18} />
            </span>
            <input
              type="text"
              id="input-ig-username"
              className={`${inputClass} pl-11`}
              placeholder="instagram_handle"
              value={igUsername}
              onChange={(e) => setIgUsername(e.target.value)}
            />
          </div>
        </div>
      )}

      {type === 'facebook' && (
        <div id="form-group-facebook" className="space-y-2">
          <label className={labelClass}>Facebook Page/Profile Link</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-400">
              <Facebook size={18} />
            </span>
            <input
              type="url"
              id="input-fb-url"
              className={`${inputClass} pl-11`}
              placeholder="https://facebook.com/username"
              value={fbUrl}
              onChange={(e) => setFbUrl(e.target.value)}
            />
          </div>
        </div>
      )}

      {type === 'youtube' && (
        <div id="form-group-youtube" className="space-y-2">
          <label className={labelClass}>YouTube Video/Channel Link</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-400">
              <Youtube size={18} />
            </span>
            <input
              type="url"
              id="input-yt-url"
              className={`${inputClass} pl-11`}
              placeholder="https://youtube.com/watch?v=..."
              value={ytUrl}
              onChange={(e) => setYtUrl(e.target.value)}
            />
          </div>
        </div>
      )}

      {type === 'maps' && (
        <div id="form-group-maps" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>Latitude</label>
              <input
                type="text"
                id="input-map-lat"
                className={inputClass}
                placeholder="37.7749"
                value={mapLat}
                onChange={(e) => setMapLat(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className={labelClass}>Longitude</label>
              <input
                type="text"
                id="input-map-lng"
                className={inputClass}
                placeholder="-122.4194"
                value={mapLng}
                onChange={(e) => setMapLng(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Or Search Location Address</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400">
                <MapPin size={18} />
              </span>
              <input
                type="text"
                id="input-map-query"
                className={`${inputClass} pl-11`}
                placeholder="Eiffel Tower, Paris"
                value={mapQuery}
                onChange={(e) => {
                  setMapQuery(e.target.value);
                  // clear coordinates to prioritize textual address
                  setMapLat('');
                  setMapLng('');
                }}
              />
            </div>
          </div>
        </div>
      )}

      {type === 'vcard' && (
        <div id="form-group-vcard" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>Full Name</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400">
                  <Contact size={18} />
                </span>
                <input
                  type="text"
                  id="input-vcard-name"
                  className={`${inputClass} pl-11`}
                  placeholder="John Doe"
                  value={vcardName}
                  onChange={(e) => setVcardName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className={labelClass}>Company</label>
              <input
                type="text"
                id="input-vcard-company"
                className={inputClass}
                placeholder="Acme Corp"
                value={vcardCompany}
                onChange={(e) => setVcardCompany(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>Job Title</label>
              <input
                type="text"
                id="input-vcard-job"
                className={inputClass}
                placeholder="Software Engineer"
                value={vcardJob}
                onChange={(e) => setVcardJob(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className={labelClass}>Phone Number</label>
              <input
                type="tel"
                id="input-vcard-phone"
                className={inputClass}
                placeholder="+15558889999"
                value={vcardPhone}
                onChange={(e) => setVcardPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>Email Address</label>
              <input
                type="email"
                id="input-vcard-email"
                className={inputClass}
                placeholder="john@example.com"
                value={vcardEmail}
                onChange={(e) => setVcardEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className={labelClass}>Website URL</label>
              <input
                type="url"
                id="input-vcard-website"
                className={inputClass}
                placeholder="https://example.com"
                value={vcardWebsite}
                onChange={(e) => setVcardWebsite(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Office Address</label>
            <input
              type="text"
              id="input-vcard-address"
              className={inputClass}
              placeholder="123 Tech Way, Silicon Valley, CA"
              value={vcardAddress}
              onChange={(e) => setVcardAddress(e.target.value)}
            />
          </div>
        </div>
      )}

      {type === 'event' && (
        <div id="form-group-event" className="space-y-4">
          <div className="space-y-2">
            <label className={labelClass}>Event Title</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400">
                <Calendar size={18} />
              </span>
              <input
                type="text"
                id="input-event-title"
                className={`${inputClass} pl-11`}
                placeholder="Annual Tech Summit"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>Start Date & Time</label>
              <input
                type="datetime-local"
                id="input-event-start"
                className={inputClass}
                value={eventStart}
                onChange={(e) => setEventStart(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className={labelClass}>End Date & Time</label>
              <input
                type="datetime-local"
                id="input-event-end"
                className={inputClass}
                value={eventEnd}
                onChange={(e) => setEventEnd(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Event Location</label>
            <input
              type="text"
              id="input-event-location"
              className={inputClass}
              placeholder="Grand Hall Room 4B"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Event Description</label>
            <textarea
              id="input-event-desc"
              className={`${inputClass} h-20 resize-none`}
              placeholder="Brief details about the event panels..."
              value={eventDesc}
              onChange={(e) => setEventDesc(e.target.value)}
            />
          </div>
        </div>
      )}

      {type === 'pdf' && (
        <div id="form-group-pdf" className="space-y-2">
          <label className={labelClass}>PDF File URL</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-slate-400">
              <FileText size={18} />
            </span>
            <input
              type="url"
              id="input-pdf-url"
              className={`${inputClass} pl-11`}
              placeholder="https://example.com/menu.pdf"
              value={pdfUrl}
              onChange={(e) => setPdfUrl(e.target.value)}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            For PDFs, enter the link where your PDF is hosted (Google Drive, Dropbox, etc). QR codes store links for offline access.
          </p>
        </div>
      )}

      {type === 'app' && (
        <div id="form-group-app" className="space-y-4">
          <div className="space-y-2">
            <label className={labelClass}>Google Play Store Link (Android)</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400">
                <Smartphone size={18} />
              </span>
              <input
                type="url"
                id="input-app-play"
                className={`${inputClass} pl-11`}
                placeholder="https://play.google.com/store/apps/details?id=..."
                value={appPlayUrl}
                onChange={(e) => setAppPlayUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Apple App Store Link (iOS)</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400">
                <Smartphone size={18} />
              </span>
              <input
                type="url"
                id="input-app-store"
                className={`${inputClass} pl-11`}
                placeholder="https://apps.apple.com/app/id..."
                value={appStoreUrl}
                onChange={(e) => setAppStoreUrl(e.target.value)}
              />
            </div>
          </div>
          <p className="text-[11px] text-slate-400">
            Scanning will point directly to the app stores. Fill either or both stores.
          </p>
        </div>
      )}
    </div>
  );
}
