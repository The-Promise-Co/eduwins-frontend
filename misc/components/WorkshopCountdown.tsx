'use client';

import { useEffect, useState } from 'react';

const WORKSHOP_START = new Date('2026-12-13T16:00:00+01:00').getTime();
const WORKSHOP_END = WORKSHOP_START + 150 * 60 * 1000; // 2.5 hours

type TimeLeft = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};

const PLACEHOLDER: TimeLeft = {
  days: '--',
  hours: '--',
  minutes: '--',
  seconds: '--',
};

const pad = (value: number) => String(value).padStart(2, '0');

function getTimeLeft(now: number): TimeLeft {
  const diff = WORKSHOP_START - now;

  if (diff <= 0) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00' };
  }

  const total = Math.floor(diff / 1000);

  return {
    days: String(Math.floor(total / 86400)),
    hours: pad(Math.floor((total % 86400) / 3600)),
    minutes: pad(Math.floor((total % 3600) / 60)),
    seconds: pad(total % 60),
  };
}

function getStatus(now: number): string {
  if (now < WORKSHOP_START) {
    return 'Sunday, 13 December 2026 • 4:00 PM WAT';
  }

  if (now < WORKSHOP_END) {
    return 'The workshop is scheduled to be underway now. Please check your Zoom joining details.';
  }

  return 'This workshop has started. Thank you for being part of the Eduwins tutor community.';
}

export default function WorkshopCountdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(PLACEHOLDER);
  const [status, setStatus] = useState(
    'Counting down to Sunday, 13 December 2026 at 4:00 PM WAT.'
  );

  useEffect(() => {
    const update = () => {
      const now = Date.now();
      setTimeLeft(getTimeLeft(now));
      setStatus(getStatus(now));
    };

    update();
    const timer = window.setInterval(update, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const units = [
    { value: timeLeft.days, label: 'Days' },
    { value: timeLeft.hours, label: 'Hours' },
    { value: timeLeft.minutes, label: 'Minutes' },
    { value: timeLeft.seconds, label: 'Seconds' },
  ];

  return (
    <div className="countdown" aria-label="Countdown to the workshop">
      <div className="countdown-label">The workshop begins in</div>
      <div className="countdown-grid" aria-hidden="true">
        {units.map(({ value, label }) => (
          <div className="count-unit" key={label}>
            <span className="count-number">{value}</span>
            <small>{label}</small>
          </div>
        ))}
      </div>
      <div className="count-status" role="status">
        {status}
      </div>
    </div>
  );
}
