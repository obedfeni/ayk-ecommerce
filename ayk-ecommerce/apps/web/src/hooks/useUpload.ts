import { useState } from 'react';
import { api } from '@/lib/api';

export function useUpload() {
  const [isUploading, setIsUploading] = useState(false);

  const upload = async (file: File, filename: string): Promise<string | null> => {
    setIsUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('filename', filename);
      const { data } = await api.post('/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.success ? data.data.url : null;
    } catch {
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return { upload, isUploading };
}
