const paths: Record<string, string> = {
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  'arrow-up': 'M12 19V5 M5 12l7-7 7 7',
  code: 'm8 6-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18',
  marketing: 'M3 10v5h4l10 5V5L7 10z M7 15l2 6 M20 8l2-2 M20 17l2 2',
  search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M15 15l6 6',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 7 M22 21v-2a4 4 0 0 0-3-3',
  check: 'm5 12 4 4 10-10',
  sparkle: 'm12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
  moon: 'M20 15a8 8 0 0 1-11-11 9 9 0 1 0 11 11',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1 1 M18 18l1 1 M5 19l1-1 M18 6l1-1',
};

export function HomeIcon({
  name = 'arrow',
  className = '',
}: {
  name?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name] ?? paths.arrow} />
    </svg>
  );
}
