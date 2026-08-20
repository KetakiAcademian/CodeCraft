import React, { useState } from 'react';
import { 
  Settings, 
  Moon, 
  Sun, 
  Code, 
  Bell, 
  Shield, 
  CheckCircle2 
} from 'lucide-react';
import { 
  SectionHeading, 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardBody, 
  Badge, 
  Button 
} from '../components';
import { useAuth } from '../context/AuthContext';

export function SettingsPage() {
  const { user } = useAuth();
  const [editorTheme, setEditorTheme] = useState('vs-dark');
  const [fontSize, setFontSize] = useState(14);
  const [autoRunTests, setAutoRunTests] = useState(true);
  const [streakReminders, setStreakReminders] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-8 pb-12 max-w-4xl mx-auto">
      <SectionHeading
        title="Account & Editor Settings"
        subtitle="Manage your IDE preferences, themes, auto-save settings, and practice notifications."
        badge={<Badge variant="neutral">Preferences</Badge>}
      />

      {savedSuccess && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Settings updated successfully!
        </div>
      )}

      {/* IDE Code Editor Preferences */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Code className="w-5 h-5 text-indigo-400" />
            <div>
              <CardTitle>Code Editor Preferences</CardTitle>
              <CardDescription>Customize your Monaco coding workspace</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardBody className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Editor Theme</label>
              <select
                value={editorTheme}
                onChange={(e) => setEditorTheme(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500"
              >
                <option value="vs-dark">VS Dark (Default Dark)</option>
                <option value="monokai">Monokai Dark</option>
                <option value="dracula">Dracula Dark</option>
                <option value="light">VS Light</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Font Size (px)</label>
              <select
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-500"
              >
                <option value={12}>12px Small</option>
                <option value={14}>14px Medium (Default)</option>
                <option value={16}>16px Large</option>
                <option value={18}>18px Extra Large</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-200">Auto-Run Test Cases</div>
              <div className="text-[11px] text-slate-400">Automatically run basic test cases on code submission</div>
            </div>
            <input
              type="checkbox"
              checked={autoRunTests}
              onChange={(e) => setAutoRunTests(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
        </CardBody>
      </Card>

      {/* Notifications & Streak Alerts */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-400" />
            <div>
              <CardTitle>Streak & Practice Reminders</CardTitle>
              <CardDescription>Stay on track with daily practice goals</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardBody className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-200">Daily Streak Reminders</div>
              <div className="text-[11px] text-slate-400">Get notified when your daily streak is about to reset</div>
            </div>
            <input
              type="checkbox"
              checked={streakReminders}
              onChange={(e) => setStreakReminders(e.target.checked)}
              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
            />
          </div>
        </CardBody>
      </Card>

      {/* Submit button */}
      <div className="flex justify-end">
        <Button variant="primary" size="md" onClick={handleSave}>
          Save All Settings
        </Button>
      </div>
    </div>
  );
}
