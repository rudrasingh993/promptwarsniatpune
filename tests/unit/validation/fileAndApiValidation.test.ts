import { describe, expect, it, vi } from "vitest";
import { validateAndReadFile, FileValidationError } from "../../../src/services/fileService";
import explainRuleHandler from "../../../api/ai/explain-rule";

describe("File Validation & API Security Boundaries", () => {
  it("rejects unsupported extensions, empty files, oversized files, and binary payloads", async () => {
    const exeFile = new File(["MZ..."], "payload.exe", { type: "application/octet-stream" });
    await expect(validateAndReadFile(exeFile)).rejects.toThrow(FileValidationError);

    const emptyTxt = new File([""], "empty.txt", { type: "text/plain" });
    await expect(validateAndReadFile(emptyTxt)).rejects.toThrow(FileValidationError);

    const hugeTxt = new File(["a".repeat(200)], "huge.txt", { type: "text/plain" });
    await expect(validateAndReadFile(hugeTxt, 100)).rejects.toThrow(FileValidationError);

    const binaryTxt = new File(["hello\u0000world"], "binary.txt", { type: "text/plain" });
    await expect(validateAndReadFile(binaryTxt)).rejects.toThrow(FileValidationError);

    const validTxt = new File(["Email: demo@example.test"], "valid.txt", {
      type: "text/plain",
    });
    const loaded = await validateAndReadFile(validTxt);
    expect(loaded.sourceType).toBe("TXT");
    expect(loaded.content).toBe("Email: demo@example.test");
  });

  it("enforces HTTP 405 on unsupported methods and HTTP 503 when Gemini key is unconfigured", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    const jsonMock = vi.fn();
    const statusMock = vi.fn(() => ({ json: jsonMock }));
    const res = {
      status: statusMock,
      setHeader: vi.fn(),
    } as unknown as Parameters<typeof explainRuleHandler>[1];

    await explainRuleHandler(
      { method: "PUT", headers: {}, body: {} } as unknown as Parameters<
        typeof explainRuleHandler
      >[0],
      res
    );
    expect(statusMock).toHaveBeenCalledWith(405);

    statusMock.mockClear();
    jsonMock.mockClear();

    await explainRuleHandler(
      {
        method: "POST",
        headers: {},
        body: {
          task: "explain_rule",
          entityType: "PAN",
          redactionMode: "FULL",
          locale: "en",
        },
      } as unknown as Parameters<typeof explainRuleHandler>[0],
      res
    );
    expect(statusMock).toHaveBeenCalledWith(503);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({ error: "GEMINI_UNAVAILABLE" })
    );

    if (prevKey !== undefined) {
      process.env.GEMINI_API_KEY = prevKey;
    }
  });
});
