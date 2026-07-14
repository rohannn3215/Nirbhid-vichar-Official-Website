import { navigate } from '../lib/router';

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const badgeSize = size === 'sm' ? 40 : size === 'lg' ? 72 : 52;
  const titleClass = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-5xl' : 'text-3xl';
  const subClass = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';

  return (
    <button onClick={() => navigate('#/')} className="flex items-center gap-3 hover:opacity-90 transition-opacity">
      <div style={{ width: badgeSize, height: badgeSize }} className="relative rounded-full overflow-hidden flex-shrink-0">
        <svg viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <circle cx="26" cy="26" r="26" fill="#000000" />
          <circle cx="26" cy="26" r="23" fill="#e8192c" />
          <circle cx="26" cy="26" r="20" fill="#000000" />
          <text x="26" y="18" textAnchor="middle" fill="white" fontSize="5" fontWeight="bold" fontFamily="Arial">NEWS</text>
          <path d="M26 36 C22 30 20 26 24 22 C24 26 26 27 26 27 C26 27 28 26 28 22 C32 26 30 30 26 36Z" fill="#e8192c" />
          <path d="M26 33 C24 29 25 27 26 26 C27 27 28 29 26 33Z" fill="#ff6b35" />
          <text x="26" y="44" textAnchor="middle" fill="white" fontSize="4.5" fontWeight="bold" fontFamily="Arial">मराठी</text>
        </svg>
      </div>
      <div className="flex flex-col">
        <span className={`${titleClass} font-black leading-none`}
          style={{ color: '#e8192c', fontFamily: "'Tiro Devanagari Marathi', 'Noto Sans Devanagari', sans-serif" }}>
          निर्भीड विचार
        </span>
        <span className={`${subClass} font-medium text-gray-600 dark:text-gray-400`}>मराठी बातम्या</span>
      </div>
    </button>
  );
}
