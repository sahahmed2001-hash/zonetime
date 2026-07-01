import { useState, useEffect } from 'react';
import { formatTime } from '../../data/cities';

interface LiveTimeProps {
  timezone: string;
  is24Hour: boolean;
  className?: string;
  stripSeconds?: boolean;
}

export default function LiveTime({ timezone, is24Hour, className = '', stripSeconds = false }: LiveTimeProps) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const update = () => {
      let t = formatTime(timezone, is24Hour);
      if (stripSeconds) {
        t = t.replace(/:\d{2}\s/, ' ');
      }
      setTimeStr(t);
    };
    
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [timezone, is24Hour, stripSeconds]);

  // Optionally avoid hydration mismatch by rendering nothing or a placeholder on first pass?
  // We'll just render it since Astro handles client-side loading or it's a client-only component.

  return <span className={className}>{timeStr}</span>;
}
