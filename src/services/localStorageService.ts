import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { AuditRecord, UserPreferences } from "../schemas/settings.schema";
import type { PromptLog } from "../schemas/gemini.schema";
import type { RedactionSettings } from "../schemas/redaction.schema";
import { RedactionSettingsSchema } from "../schemas/redaction.schema";
import { DEFAULT_REDACTION_SETTINGS } from "../utils/constants";

const DB_NAME = "privacyshield_local";
const DB_VERSION = 1;
const SETTINGS_LOCAL_KEY = "privacyshield_redaction_settings_v1";

interface PrivacyShieldDB extends DBSchema {
  preferences: {
    key: string;
    value: UserPreferences;
  };
  auditHistory: {
    key: string;
    value: AuditRecord;
    indexes: { "by-createdAt": number };
  };
  promptHistory: {
    key: string;
    value: PromptLog;
    indexes: { "by-createdAt": number };
  };
}

let dbPromise: Promise<IDBPDatabase<PrivacyShieldDB>> | null = null;

async function getDatabase(): Promise<IDBPDatabase<PrivacyShieldDB> | null> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return null;
  }

  if (!dbPromise) {
    dbPromise = openDB<PrivacyShieldDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("preferences")) {
          db.createObjectStore("preferences", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("auditHistory")) {
          const auditStore = db.createObjectStore("auditHistory", { keyPath: "id" });
          auditStore.createIndex("by-createdAt", "createdAt");
        }
        if (!db.objectStoreNames.contains("promptHistory")) {
          const promptStore = db.createObjectStore("promptHistory", { keyPath: "id" });
          promptStore.createIndex("by-createdAt", "createdAt");
        }
      },
    }).catch(() => {
      dbPromise = null;
      return null as unknown as IDBPDatabase<PrivacyShieldDB>;
    });
  }

  try {
    const db = await dbPromise;
    return db ?? null;
  } catch {
    return null;
  }
}

export async function getUserPreferences(): Promise<UserPreferences | null> {
  const db = await getDatabase();
  if (!db) return null;
  try {
    return (await db.get("preferences", "default")) ?? null;
  } catch {
    return null;
  }
}

export async function saveUserPreferences(prefs: UserPreferences): Promise<void> {
  const db = await getDatabase();
  if (!db) return;
  await db.put("preferences", prefs);
}

export function loadRedactionSettingsSync(): RedactionSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_LOCAL_KEY);
    if (!raw) return DEFAULT_REDACTION_SETTINGS;
    const parsed = JSON.parse(raw);
    const validated = RedactionSettingsSchema.safeParse(parsed);
    return validated.success ? validated.data : DEFAULT_REDACTION_SETTINGS;
  } catch {
    return DEFAULT_REDACTION_SETTINGS;
  }
}

export function saveRedactionSettingsSync(settings: RedactionSettings): void {
  try {
    const validated = RedactionSettingsSchema.parse(settings);
    localStorage.setItem(SETTINGS_LOCAL_KEY, JSON.stringify(validated));
  } catch {
    // Ignore storage quota or serialization issues gracefully
  }
}

export async function putAuditRecord(record: AuditRecord): Promise<void> {
  const db = await getDatabase();
  if (!db) return;
  await db.put("auditHistory", record);
}

export async function listAuditRecords(): Promise<AuditRecord[]> {
  const db = await getDatabase();
  if (!db) return [];
  const all = await db.getAllFromIndex("auditHistory", "by-createdAt");
  return all.reverse();
}

export async function deleteAuditRecord(id: string): Promise<void> {
  const db = await getDatabase();
  if (!db) return;
  await db.delete("auditHistory", id);
}

export async function clearAuditRecords(): Promise<void> {
  const db = await getDatabase();
  if (!db) return;
  await db.clear("auditHistory");
}

export async function putPromptLog(entry: PromptLog): Promise<void> {
  const db = await getDatabase();
  if (!db) return;
  await db.put("promptHistory", entry);
}

export async function listPromptLogs(): Promise<PromptLog[]> {
  const db = await getDatabase();
  if (!db) return [];
  const all = await db.getAllFromIndex("promptHistory", "by-createdAt");
  return all.reverse();
}

export async function clearPromptLogs(): Promise<void> {
  const db = await getDatabase();
  if (!db) return;
  await db.clear("promptHistory");
}

export async function clearAllLocalApplicationData(): Promise<void> {
  const db = await getDatabase();
  if (db) {
    await Promise.all([
      db.clear("preferences"),
      db.clear("auditHistory"),
      db.clear("promptHistory"),
    ]);
  }
  try {
    localStorage.removeItem(SETTINGS_LOCAL_KEY);
    localStorage.removeItem("privacyshield_theme");
  } catch {
    // Ignore
  }
}
