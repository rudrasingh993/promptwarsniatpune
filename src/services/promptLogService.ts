import { v4 as uuidv4 } from "uuid";
import { PromptLogSchema, type PromptLog } from "../schemas/gemini.schema";
import { clearPromptLogs, listPromptLogs, putPromptLog } from "./localStorageService";

export async function addPromptLogEntry(
  entry: Omit<PromptLog, "id" | "createdAt">
): Promise<PromptLog> {
  const validated = PromptLogSchema.parse({
    id: uuidv4(),
    createdAt: Date.now(),
    ...entry,
  });

  await putPromptLog(validated);
  return validated;
}

export async function fetchPromptLogs(): Promise<PromptLog[]> {
  return listPromptLogs();
}

export async function clearAllPromptLogs(): Promise<void> {
  await clearPromptLogs();
}
