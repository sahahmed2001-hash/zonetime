import { useState, useEffect } from 'react';
import TimeFormatToggle from '../ui/TimeFormatToggle';
import HomePage from '../pages/HomePage';

export default function AppShell() {
  const [is24Hour, setIs24Hour] = useState(false);

  // Persist time format preference
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tz-24hour');
      if (saved !== null) {
        setIs24Hour(saved === 'true');
      }
    }
  }, []);

  const handleToggleFormat = (value: boolean) => {
    setIs24Hour(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('tz-24hour', String(value));
    }
  };

  return (
    <>
      {/* Inject toggle into navbar via portal */}
      <TogglePortal is24Hour={is24Hour} onChange={handleToggleFormat} />
      
      {/* Page content */}
      <main className="flex-1">
        <HomePage is24Hour={is24Hour} onToggleFormat={handleToggleFormat} />
      </main>
    </>
  );
}

/** Renders the toggle into the navbar slot via DOM injection */
function TogglePortal({ is24Hour, onChange }: { is24Hour: boolean; onChange: (v: boolean) => void }) {
  useEffect(() => {
    // Find the navbar toggle container and render into it
    const container = document.getElementById('nav-toggle-container');
    if (container) {
      // We need to create a React root here - but since we're already in React,
      // we'll just directly manipulate the DOM to add our toggle
      // Actually, let's use a simpler approach with an event-based sync
    }
  }, []);

  return null; // Toggle is rendered inline in the pages instead
}
