import { apiUrl } from '@/lib/api/apiUrl';
import { PickedFile } from '@/lib/files/types';
import { AuthUser } from '@/lib/firebase/types';

export function appendFile(formData: FormData, field: string, picked: PickedFile) {
  if (!picked.file) {
    throw new Error('Choose the file again');
  }

  formData.append(field, picked.file);
}

async function fetchObjectUrl(user: AuthUser, path: string) {
  const response = await fetch(apiUrl(path), {
    headers: { Authorization: `Bearer ${await user.getIdToken()}` },
  });

  if (!response.ok) {
    throw new Error('Could not open the file');
  }

  const url = URL.createObjectURL(await response.blob());

  // Long enough for the browser to load the file.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);

  return url;
}

interface FileInfo {
  fileName: string;
  mimeType?: string;
}

export async function openAuthFile(user: AuthUser, path: string, _file: FileInfo) {
  // Opened before the request so popup blockers treat it as a click.
  const tab = window.open('', '_blank');

  try {
    const url = await fetchObjectUrl(user, path);

    if (tab) {
      tab.location.href = url;
    } else {
      window.location.href = url;
    }
  } catch (error) {
    tab?.close();

    throw error;
  }
}

export async function downloadAuthFile(user: AuthUser, path: string, { fileName }: FileInfo) {
  const link = document.createElement('a');

  link.href = await fetchObjectUrl(user, path);
  link.download = fileName;
  link.click();
}
