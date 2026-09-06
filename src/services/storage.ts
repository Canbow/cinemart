import { get, set } from 'idb-keyval';
import { TrackedShow, DiaryEntry, AppSettings } from '../types';

const LIBRARY_KEY = 'upnext_library';
const DIARY_KEY = 'upnext_diary';
const SETTINGS_KEY = 'upnext_settings';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  accentColor: 'blue',
  compactMode: false,
  includeSpecials: false,
};

// Safe wrapper that tries IndexedDB and falls back to LocalStorage
async function safeGet<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const val = await get<T>(key);
    if (val !== undefined && val !== null) return val;
  } catch (err) {
    console.warn(`IndexedDB get failed for ${key}, checking localStorage:`, err);
  }

  try {
    const local = localStorage.getItem(key);
    if (local) return JSON.parse(local);
  } catch (err) {
    console.warn(`localStorage get failed for ${key}:`, err);
  }

  return defaultValue;
}

async function safeSet<T>(key: string, value: T): Promise<void> {
  try {
    await set(key, value);
  } catch (err) {
    console.warn(`IndexedDB set failed for ${key}:`, err);
  }

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`localStorage set failed for ${key}:`, err);
  }
}

export async function loadLibrary(): Promise<Record<number, TrackedShow>> {
  return await safeGet<Record<number, TrackedShow>>(LIBRARY_KEY, {});
}

export async function saveLibrary(library: Record<number, TrackedShow>): Promise<void> {
  await safeSet(LIBRARY_KEY, library);
}

export async function loadDiary(): Promise<DiaryEntry[]> {
  return await safeGet<DiaryEntry[]>(DIARY_KEY, []);
}

export async function saveDiary(diary: DiaryEntry[]): Promise<void> {
  await safeSet(DIARY_KEY, diary);
}

export async function loadSettings(): Promise<AppSettings> {
  return await safeGet<AppSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await safeSet(SETTINGS_KEY, settings);
}

export interface BackupData {
  version: number;
  exportedAt: string;
  library: Record<number, TrackedShow>;
  diary: DiaryEntry[];
  settings: AppSettings;
}

export function generateExportJson(
  library: Record<number, TrackedShow>,
  diary: DiaryEntry[],
  settings: AppSettings
): string {
  const backup: BackupData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    library,
    diary,
    settings,
  };
  return JSON.stringify(backup, null, 2);
}

export function downloadBackupFile(jsonString: string): void {
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  a.href = url;
  a.download = `up-next-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
