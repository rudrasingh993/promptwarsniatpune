export function downloadTextFile(
  content: string,
  filename: "sanitized-output.txt" | "sanitized-output.csv",
  mimeType: "text/plain;charset=utf-8" | "text/csv;charset=utf-8"
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  try {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = "noopener";
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } finally {
    // Release temporary Blob URL immediately after triggering download
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);
  }
}
