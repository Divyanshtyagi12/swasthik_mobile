import { Directory, File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import { apiUrl } from '@/lib/api/apiUrl';
import { PickedFile } from '@/lib/files/types';
import { AuthUser } from '@/lib/firebase/types';

/*
 * Uploading and opening protected files on Android and iOS.
 * authFiles.web.ts has the same functions for the website.
 */

const safeName = (name: string) => name.replace(/[^\w.-]+/g, '_').slice(-100) || 'file';

export function appendFile(formData: FormData, field: string, picked: PickedFile) {
  const file = new File(picked.uri);

  // fetch() percent-encodes other characters in the name, and the API would
  // store it that way. It reads the type and bytes from this object.
  formData.append(field, {
    name: safeName(picked.name),
    type: picked.mimeType,
    bytes: () => file.bytes(),
  } as unknown as Blob);
}

async function download(user: AuthUser, path: string, fileName: string) {
  const response = await fetch(apiUrl(path), {
    headers: { Authorization: `Bearer ${await user.getIdToken()}` },
  });

  if (!response.ok) {
    throw new Error('Could not open the file');
  }

  // Health files shouldn't pile up on the phone, so keep only the latest.
  const folder = new Directory(Paths.cache, 'opened');

  if (folder.exists) {
    folder.delete();
  }

  folder.create();

  const file = new File(folder, safeName(fileName));

  await file.write(new Uint8Array(await response.arrayBuffer()));

  return file;
}

export async function openAuthFile(
  user: AuthUser,
  path: string,
  { fileName, mimeType }: { fileName: string; mimeType?: string }
) {
  const file = await download(user, path, fileName);

  if (await file.canPreview({ mimeType })) {
    await file.preview({ mimeType });
  } else {
    await shareAsync(file.uri, { mimeType });
  }
}

// The share sheet is where phones offer to save a file or send it on.
export async function downloadAuthFile(
  user: AuthUser,
  path: string,
  { fileName, mimeType }: { fileName: string; mimeType?: string }
) {
  const file = await download(user, path, fileName);

  await shareAsync(file.uri, { mimeType });
}
