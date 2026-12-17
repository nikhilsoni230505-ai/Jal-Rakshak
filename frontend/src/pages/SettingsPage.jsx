import { useEffect, useState } from 'react';
import { Save, Shield, Sliders, User, Info } from 'lucide-react';
import api, { extractErrorMessage } from '../api/client';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const { user, refreshUser, refreshSettings } = useAuth();
  const isAdmin = user?.role === 'admin';
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [savingPw, setSavingPw] = useState(false);

  const [appSettings, setAppSettings] = useState({
    organization_name: 'JalRakshak Smart Campus',
    preferred_unit: 'L',
    sudden_increase_threshold_pct: '30',
    high_usage_multiplier: '1.0',
    possible_leakage_consecutive_days: '3',
    missing_reading_days: '2',
  });
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setFullName(user?.full_name || '');
  }, [user]);

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => {
        setAppSettings((prev) => ({ ...prev, ...res.data }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/auth/profile', { full_name: fullName.trim() });
      await refreshUser();
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPw(true);
    try {
      await api.put('/auth/password', {
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      });
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSavingPw(false);
    }
  };

  const handleSettingsSave = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await api.put('/settings', { settings: appSettings });
      await refreshSettings();
      toast.success('Alert thresholds & display settings saved.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update application settings.'));
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Settings">
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout title="Settings">
      <div className="max-w-4xl space-y-6">
        {/* Profile */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
          <div className="flex items-center gap-2.5 mb-4">
            <User className="w-5 h-5 text-water-600" />
            <h2 className="text-lg font-bold text-navy-900">User Profile</h2>
          </div>
          <form onSubmit={handleProfileSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">Email (Read-only)</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
              >
                <Save className="w-4 h-4" />
                {savingProfile ? 'Saving...' : 'Update Profile'}
              </button>
            </div>
          </form>
        </div>

        {/* Password Change */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
          <div className="flex items-center gap-2.5 mb-4">
            <Shield className="w-5 h-5 text-water-600" />
            <h2 className="text-lg font-bold text-navy-900">Change Password</h2>
          </div>
          <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={pwForm.current_password}
                onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">New Password (min 8)</label>
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.new_password}
                onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={pwForm.confirm_password}
                onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <button
                type="submit"
                disabled={savingPw}
                className="px-4 py-2 rounded-xl bg-water-600 text-white text-sm font-semibold hover:bg-water-700"
              >
                {savingPw ? 'Updating...' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>

        {/* Alert Thresholds & Display Units (Admin editable, Staff read-only) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Sliders className="w-5 h-5 text-tealx-600" />
              <h2 className="text-lg font-bold text-navy-900">Alert Rules &amp; Unit Configuration</h2>
            </div>
            {!isAdmin && (
              <span className="text-xs font-semibold text-slate-400">Admin-managed</span>
            )}
          </div>
          <form onSubmit={handleSettingsSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">Organization Name</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={appSettings.organization_name}
                onChange={(e) => setAppSettings({ ...appSettings, organization_name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">Preferred Display Unit</label>
              <select
                disabled={!isAdmin}
                value={appSettings.preferred_unit}
                onChange={(e) => setAppSettings({ ...appSettings, preferred_unit: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white disabled:bg-slate-50"
              >
                <option value="L">Litres (L)</option>
                <option value="kL">Kilolitres (kL)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">
                Sudden Increase Threshold (%)
              </label>
              <input
                type="number"
                min={1}
                step="any"
                disabled={!isAdmin}
                value={appSettings.sudden_increase_threshold_pct}
                onChange={(e) => setAppSettings({ ...appSettings, sudden_increase_threshold_pct: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">
                High Usage Limit Multiplier
              </label>
              <input
                type="number"
                min={0.1}
                step="0.1"
                disabled={!isAdmin}
                value={appSettings.high_usage_multiplier}
                onChange={(e) => setAppSettings({ ...appSettings, high_usage_multiplier: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">
                Possible Leakage Consecutive Days
              </label>
              <input
                type="number"
                min={2}
                disabled={!isAdmin}
                value={appSettings.possible_leakage_consecutive_days}
                onChange={(e) => setAppSettings({ ...appSettings, possible_leakage_consecutive_days: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">
                Missing Reading Reminder (Days)
              </label>
              <input
                type="number"
                min={1}
                disabled={!isAdmin}
                value={appSettings.missing_reading_days}
                onChange={(e) => setAppSettings({ ...appSettings, missing_reading_days: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
              />
            </div>

            {isAdmin && (
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-water-600 to-tealx-600 text-white text-sm font-semibold"
                >
                  <Save className="w-4 h-4" />
                  {savingSettings ? 'Saving...' : 'Save Configuration'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* App Info */}
        <div className="bg-slate-100 rounded-2xl border border-slate-200 p-5 flex items-start gap-3 text-xs text-slate-600">
          <Info className="w-5 h-5 text-navy-900 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-navy-900 text-sm">
              JalRakshak — Smart Water Monitoring &amp; Conservation Platform (v1.0.0)
            </p>
            <p className="mt-1">
              Developed by Team Byte Coders for FutureX 2026 IDEATHON (Theme: Water Conservation &amp; Resource Management).
              100% deterministic, non-AI rule-based architecture, ready for future IoT smart meter integration.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
