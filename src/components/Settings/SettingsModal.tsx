import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { generateExportJson, downloadBackupFile } from '../../services/storage';
import { importTvTimeCsv, importJsonBackup } from '../../services/importer';
import {
  X,
  Download,
  Upload,
  Moon,
  Sun,
  Trash2,
  CheckCircle2,
  FileText,
  Shield,
  HelpCircle,
  Tv,
  Film,
  Key,
} from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    settings,
    updateSettings,
    library,
    diary,
    importData,
    resetLibrary,
  } = useApp();

  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  if (!isSettingsOpen) return null;

  // Handle TV Time CSV Import
  const handleTvTimeFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportStatus('Reading CSV file…');

    try {
      const text = await file.text();
      setImportStatus('Searching shows and matching episodes…');

      const result = await importTvTimeCsv(text, progress => {
        setImportStatus(
          `Importing show ${progress.current} of ${progress.total}: ${progress.showName}`
        );
      });

      importData(result.library, result.diary);
      setImportStatus(`Successfully imported ${result.count} shows!`);
      setTimeout(() => setImportStatus(null), 4000);
    } catch (err: any) {
      console.error('Import error:', err);
      setImportStatus(`Error: ${err.message || 'Failed to import CSV.'}`);
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Handle JSON Backup Import
  const handleJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const { library: newLib, diary: newDiary } = importJsonBackup(text);
      importData(newLib, newDiary);
      setImportStatus('Library successfully restored from backup!');
      setTimeout(() => setImportStatus(null), 3000);
    } catch (err: any) {
      alert(`Invalid backup file: ${err.message}`);
    } finally {
      if (jsonInputRef.current) jsonInputRef.current.value = '';
    }
  };

  // Handle JSON Export
  const handleExport = () => {
    const jsonStr = generateExportJson(library, diary, settings);
    downloadBackupFile(jsonStr);
  };

  // Clear library
  const handleClear = () => {
    if (
      confirm(
        'Are you sure you want to delete your entire watch history and library? This action cannot be undone.'
      )
    ) {
      resetLibrary();
      setImportStatus('Library cleared.');
      setTimeout(() => setImportStatus(null), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div
        className="fixed inset-0"
        onClick={() => setIsSettingsOpen(false)}
      />

      <div className="relative w-full max-w-lg bg-neutral-950 dark:bg-neutral-950 bg-white border border-white/10 dark:border-white/10 border-black/10 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 dark:border-white/10 border-black/10">
          <h2 className="text-xl font-bold text-white dark:text-white text-neutral-900">
            Settings & Data
          </h2>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="p-1.5 rounded-full text-neutral-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status notification */}
        {importStatus && (
          <div className="my-4 p-3 rounded-2xl bg-ios-blue/15 border border-ios-blue/30 text-xs text-ios-blue font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{importStatus}</span>
          </div>
        )}

        <div className="space-y-6 pt-4">
          {/* Appearance Section */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
              Appearance
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
                  settings.theme === 'dark'
                    ? 'border-ios-blue bg-ios-blue/10 text-white'
                    : 'border-white/10 text-neutral-400 hover:border-white/20'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark Mode</span>
              </button>
              <button
                onClick={() => updateSettings({ theme: 'light' })}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
                  settings.theme === 'light'
                    ? 'border-ios-blue bg-ios-blue/10 text-white dark:text-white text-neutral-900'
                    : 'border-white/10 text-neutral-400 hover:border-white/20'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light Mode</span>
              </button>
            </div>
          </div>

          {/* Data Freedom & Import/Export */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
              Data Freedom & Migration
            </h3>

            <div className="space-y-2.5">
              {/* TV Time Importer */}
              <div className="p-3.5 rounded-2xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/40 dark:bg-neutral-900/40 bg-neutral-50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-ios-yellow/20 text-ios-yellow flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-white dark:text-white text-neutral-900 truncate">
                      Import TV Time / Letterboxd CSV
                    </h4>
                    <p className="text-[11px] text-neutral-400 truncate">
                      Import shows, seasons, and watch history
                    </p>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleTvTimeFile}
                  disabled={isImporting}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isImporting}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-neutral-800 dark:bg-neutral-800 bg-neutral-200 hover:bg-neutral-700 text-white dark:text-white text-neutral-800 shrink-0 transition-colors"
                >
                  {isImporting ? 'Importing…' : 'Choose CSV'}
                </button>
              </div>

              {/* JSON Backup & Restore */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={handleExport}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/40 dark:bg-neutral-900/40 bg-neutral-50 hover:bg-white/5 text-xs font-semibold text-white dark:text-white text-neutral-900 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Backup to JSON</span>
                </button>

                <input
                  ref={jsonInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleJsonFile}
                  className="hidden"
                />
                <button
                  onClick={() => jsonInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/40 dark:bg-neutral-900/40 bg-neutral-50 hover:bg-white/5 text-xs font-semibold text-white dark:text-white text-neutral-900 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Restore JSON</span>
                </button>
              </div>
            </div>
          </div>

          {/* Open APIs & Data Sources */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3 flex items-center justify-between">
              <span>Open Data Sources (Zero Key Required)</span>
              <span className="text-[10px] text-ios-green font-normal flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-ios-green inline-block animate-pulse"></span>
                Connected
              </span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/40 dark:bg-neutral-900/40 bg-neutral-50 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Tv className="w-4 h-4 text-ios-blue" />
                  <div>
                    <div className="font-semibold text-white dark:text-white text-neutral-900">TV Shows: TVMaze API</div>
                    <div className="text-[11px] text-neutral-400">Open episode schedule & metadata (api.tvmaze.com)</div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-ios-blue/15 text-ios-blue">
                  Free
                </span>
              </div>

              <div className="p-3 rounded-xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/40 dark:bg-neutral-900/40 bg-neutral-50 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Film className="w-4 h-4 text-purple-400" />
                  <div>
                    <div className="font-semibold text-white dark:text-white text-neutral-900">Movies: Cinemeta API</div>
                    <div className="text-[11px] text-neutral-400">Millions of movies, posters & backdrops (v3-cinemeta.strem.io)</div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/15 text-purple-400">
                  Free
                </span>
              </div>

              {/* Optional TMDB Key Input */}
              <div className="p-3 rounded-xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/40 dark:bg-neutral-900/40 bg-neutral-50">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-medium text-neutral-300 dark:text-neutral-300 text-neutral-700 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-ios-yellow" />
                    <span>Custom TMDB API Key (Optional)</span>
                  </span>
                  <span className="text-[10px] text-neutral-500">For power users</span>
                </div>
                <input
                  type="text"
                  placeholder="Enter TMDB v3 API Key (optional)"
                  value={settings.tmdbApiKey || ''}
                  onChange={e => updateSettings({ tmdbApiKey: e.target.value.trim() || undefined })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg bg-black/40 border border-white/10 focus:border-ios-blue text-white placeholder-neutral-500 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Privacy & Storage */}
          <div className="p-3.5 rounded-2xl bg-neutral-900/30 dark:bg-neutral-900/30 bg-neutral-100 border border-white/5 dark:border-white/5 border-black/5 flex items-start gap-2.5">
            <Shield className="w-4 h-4 text-ios-green shrink-0 mt-0.5" />
            <div className="text-xs text-neutral-400 leading-relaxed">
              <span className="font-semibold text-neutral-300 dark:text-neutral-300 text-neutral-700">100% Private:</span> Your library and watch dates are stored exclusively on your device. No analytics, no accounts, no tracking.
            </div>
          </div>

          {/* Danger Zone */}
          <div className="pt-2 border-t border-white/10 dark:border-white/10 border-black/10 flex items-center justify-between">
            <span className="text-xs text-neutral-500">Reset all watch data</span>
            <button
              onClick={handleClear}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-ios-red hover:bg-ios-red/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Library</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
