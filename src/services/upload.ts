/**
 * Direct upload of a local file to a signed S3 URL (from POST /vastu/projects/:id/plans).
 * The file goes straight to storage; it never passes through the API.
 */
export async function putToSignedUrl(
  upload: { uploadUrl: string; headers: Record<string, string> },
  file: { uri: string },
  contentType: string,
): Promise<void> {
  const blob = await (await fetch(file.uri)).blob();
  const res = await fetch(upload.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': contentType, ...upload.headers },
    body: blob,
  });
  if (!res.ok) throw new Error(`Upload failed (${res.status})`);
}
