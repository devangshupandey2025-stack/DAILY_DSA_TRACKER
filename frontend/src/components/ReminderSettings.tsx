'use client';

import { useState, useEffect } from 'react';
import { getReminderSettings, updateReminderSettings, sendTestReminder, ReminderSettings } from '@/lib/api';
import { Bell, Loader2, Send, Check, X, Clock, Globe } from 'lucide-react';

interface ReminderSettingsProps {
  onClose: () => void;
}

const TIMEZONES = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'Eastern Time (US)' },
  { value: 'America/Chicago', label: 'Central Time (US)' },
  { value: 'America/Denver', label: 'Mountain Time (US)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (US)' },
  { value: 'Europe/London', label: 'London (UK)' },
  { value: 'Europe/Paris', label: 'Paris (EU)' },
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (Japan)' },
  { value: 'Australia/Sydney', label: 'Sydney (AU)' },
];

const TIMES = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00'
];

export default function ReminderSettingsModal({ onClose }: ReminderSettingsProps) {
  const [settings, setSettings] = useState<ReminderSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setSaving] = useState(false);
  const [isSending, setSending] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await getReminderSettings();
        if (res.data) {
          setSettings(res.data);
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    setMessage(null);

    try {
      await updateReminderSettings(settings);
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setSending(true);
    setMessage(null);

    try {
      const res = await sendTestReminder();
      setMessage({ type: 'success', text: res.message || 'Test email sent!' });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to send test email';
      // Provide helpful message for common issues
      if (errorMsg.includes('not_configured')) {
        setMessage({ type: 'error', text: 'Email service not configured. Contact admin.' });
      } else if (errorMsg.includes('403') || errorMsg.includes('domain')) {
        setMessage({ type: 'error', text: 'Email verification needed. Check Resend dashboard.' });
      } else {
        setMessage({ type: 'error', text: errorMsg });
      }
    } finally {
      setSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
        <div className="bg-[#282828] rounded-lg p-8">
          <Loader2 className="w-8 h-8 animate-spin text-[#ffa116]" />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#282828] rounded-lg shadow-xl w-full max-w-md border border-[#3d3d3d]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#3d3d3d]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-[#ffa116] to-[#ff6b35] rounded flex items-center justify-center">
              <Bell className="w-4 h-4 text-[#1a1a1a]" />
            </div>
            <h2 className="text-base font-semibold text-[#eff1f6]">
              Daily Reminders
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#3d3d3d] rounded transition-colors"
          >
            <X className="w-5 h-5 text-[#8a8a8a]" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Message */}
          {message && (
            <div className={`p-3 rounded text-sm ${
              message.type === 'success' 
                ? 'bg-[#00b8a3]/10 text-[#00b8a3] border border-[#00b8a3]/30'
                : 'bg-[#ff375f]/10 text-[#ff375f] border border-[#ff375f]/30'
            }`}>
              {message.text}
            </div>
          )}

          {/* Enable Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-[#eff1f6]">Enable Reminders</p>
              <p className="text-sm text-[#8a8a8a]">Get daily emails to maintain your streak</p>
            </div>
            <button
              onClick={() => setSettings(s => s ? { ...s, reminderEnabled: !s.reminderEnabled } : null)}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                settings?.reminderEnabled ? 'bg-[#00b8a3]' : 'bg-[#3d3d3d]'
              }`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 ${
                settings?.reminderEnabled ? 'left-6' : 'left-1'
              }`} />
            </button>
          </div>

          {settings?.reminderEnabled && (
            <>
              {/* Time Selection */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#afafb3] mb-2">
                  <Clock className="w-4 h-4" />
                  Reminder Time
                </label>
                <select
                  value={settings.reminderTime}
                  onChange={(e) => setSettings({ ...settings, reminderTime: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#303030] border border-[#3d3d3d] rounded-lg text-[#eff1f6] focus:ring-2 focus:ring-[#ffa116] focus:border-[#ffa116] outline-none"
                >
                  {TIMES.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>

              {/* Timezone Selection */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#afafb3] mb-2">
                  <Globe className="w-4 h-4" />
                  Timezone
                </label>
                <select
                  value={settings.timezone}
                  onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#303030] border border-[#3d3d3d] rounded-lg text-[#eff1f6] focus:ring-2 focus:ring-[#ffa116] focus:border-[#ffa116] outline-none"
                >
                  {TIMEZONES.map(tz => (
                    <option key={tz.value} value={tz.value}>{tz.label}</option>
                  ))}
                </select>
              </div>

              {/* Test Email */}
              <button
                onClick={handleTestEmail}
                disabled={isSending}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#303030] hover:bg-[#3d3d3d] border border-[#3d3d3d] rounded-lg text-[#afafb3] transition-colors disabled:opacity-50"
              >
                {isSending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Send Test Email
              </button>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 border-t border-[#3d3d3d]">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 bg-[#303030] hover:bg-[#3d3d3d] border border-[#3d3d3d] rounded-lg text-[#afafb3] font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 btn-primary disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
