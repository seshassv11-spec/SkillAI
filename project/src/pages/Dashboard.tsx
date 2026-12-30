import { useEffect } from 'react';

export default function Dashboard() {
  useEffect(() => {
    window.location.replace(new URL('dashboard.html', window.location.href).toString());
  }, []);

  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f6fb] text-[#6246c7]">
      <p className="text-sm font-semibold">Opening your dashboard…</p>
    </div>
  );
}
