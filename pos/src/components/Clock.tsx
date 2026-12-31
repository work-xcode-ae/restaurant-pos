import { useEffect, useState } from 'react';
import { Clock as ClockIcon } from 'lucide-react';

const Clock = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-shrink-0 items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-semibold tabular-nums text-gray-900">
      <ClockIcon className="h-4 w-4 text-blue-600" />
      {now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
    </div>
  );
};

export default Clock;
