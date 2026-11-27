import {
  MAX_UPLOAD_SIZE_BYTES,
  MAX_UPLOAD_SIZE_LABEL,
  SUPPORTED_FILE_EXTENSIONS,
  SUPPORTED_MIME_TYPES,
} from "../utils/constants";
import { FileMetadataSchema } from "../schemas/settings.schema";
import type { SourceType } from "../schemas/settings.schema";

export interface LoadedFileResult {
  content: string;
  fileName: string;
  fileSizeBytes: number;
  sourceType: Extract<SourceType, "TXT" | "CSV">;
}

export class FileValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FileValidationError";
  }
}

export function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex === -1) return "";
  return fileName.slice(dotIndex).toLowerCase();
}

export function isLikelyBinaryContent(content: string): boolean {
  if (content.includes("\u0000")) {
    return true;
  }

  // Sample up to first 4096 characters for non-printable control characters
  const sample = content.slice(0, 4096);
  let controlCount = 0;
  for (let i = 0; i < sample.length; i++) {
    const code = sample.charCodeAt(i);
    if (
      (code < 32 && code !== 9 && code !== 10 && code !== 13) ||
      code === 65533 // Unicode replacement char from failed UTF-8 decode
    ) {
      controlCount += 1;
    }
  }

  return sample.length > 0 && controlCount / sample.length > 0.05;
}

async function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === "function") {
    return file.text();
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(new Error("FILE_READ_FAILED"));
    reader.readAsText(file, "utf-8");
  });
}

export async function validateAndReadFile(
  file: File,
  maxBytes: number = MAX_UPLOAD_SIZE_BYTES
): Promise<LoadedFileResult> {
  if (!file) {
    throw new FileValidationError("No file was provided.");
  }

  const extension = getFileExtension(file.name);
  if (
    !SUPPORTED_FILE_EXTENSIONS.includes(
      extension as (typeof SUPPORTED_FILE_EXTENSIONS)[number]
    )
  ) {
    throw new FileValidationError(
      `Unsupported file extension "${extension || "none"}". Only .txt and .csv files are supported.`
    );
  }

  if (file.size === 0) {
    throw new FileValidationError("The selected file is empty.");
  }

  if (file.size > maxBytes) {
    throw new FileValidationError(
      `File exceeds the maximum allowed size of ${MAX_UPLOAD_SIZE_LABEL}.`
    );
  }

  if (
    file.type &&
    !SUPPORTED_MIME_TYPES.includes(file.type as (typeof SUPPORTED_MIME_TYPES)[number]) &&
    !file.type.startsWith("text/")
  ) {
    throw new FileValidationError(
      `Unsupported MIME type "${file.type}". Expected plain text or CSV.`
    );
  }

  const sourceType: Extract<SourceType, "TXT" | "CSV"> =
    extension === ".csv" ? "CSV" : "TXT";

  FileMetadataSchema.parse({
    extension: extension as ".txt" | ".csv",
    mimeType: file.type || "",
    sizeBytes: file.size,
    sourceType,
  });

  let content: string;
  try {
    content = await readFileAsText(file);
  } catch {
    throw new FileValidationError("Unable to read the selected file as UTF-8 text.");
  }

  if (!content.trim()) {
    throw new FileValidationError("The file contains only whitespace.");
  }

  if (isLikelyBinaryContent(content)) {
    throw new FileValidationError(
      "The file appears to contain binary or corrupted non-text data and was rejected."
    );
  }

  return {
    content,
    fileName: file.name,
    fileSizeBytes: file.size,
    sourceType,
  };
}
