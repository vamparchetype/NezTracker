import { useCallback, useEffect, useState } from 'react';

// Hitung mundur detik (mis. jeda kirim ulang kode OTP)
export function useCountdown() {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return undefined;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const start = useCallback((sec) => setLeft(Math.max(0, Math.ceil(sec))), []);
  return [left, start];
}
