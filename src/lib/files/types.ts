export interface PickedFile {
  uri: string;
  name: string;
  mimeType: string;
  size: number;
  // Only on the website.
  file?: File;
}

// Must match UPLOAD_MIME_TYPES in the API's lib/files/uploads.ts.
export const UPLOAD_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
