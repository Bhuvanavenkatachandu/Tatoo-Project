import { useEffect, useState } from 'react';
import { getSiteImageBlob } from '../utils/storage';

export function useSiteImage(slotId, fallbackUrl) {
  const [src, setSrc] = useState(fallbackUrl);

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    async function load() {
      try {
        const blob = await getSiteImageBlob(slotId);
        if (!active) return;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setSrc(objectUrl);
        } else {
          setSrc(fallbackUrl);
        }
      } catch {
        if (active) setSrc(fallbackUrl);
      }
    }

    load();

    const handleUpdate = (e) => {
      if (!e.detail?.slotId || e.detail.slotId === slotId) {
        if (objectUrl) {
          URL.revokeObjectURL(objectUrl);
          objectUrl = null;
        }
        load();
      }
    };

    window.addEventListener('harsha-images-updated', handleUpdate);
    return () => {
      active = false;
      window.removeEventListener('harsha-images-updated', handleUpdate);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [slotId, fallbackUrl]);

  return src;
}
