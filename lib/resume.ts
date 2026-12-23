export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export function isResumePdf(bytes: Uint8Array): boolean {
  const decoder = new TextDecoder();
  return (
    bytes.length <= MAX_RESUME_BYTES &&
    /^%PDF-\d\.\d/.test(decoder.decode(bytes.subarray(0, 8))) &&
    decoder.decode(bytes.slice(-1024)).includes("%%EOF")
  );
}
