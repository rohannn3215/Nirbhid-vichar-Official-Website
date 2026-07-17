import { navigate } from '../lib/router';

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const badgeSize = size === 'sm' ? 40 : size === 'lg' ? 72 : 52;
  const titleClass = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-5xl' : 'text-3xl';
  const subClass = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';

  return (
    <button onClick={() => navigate('#/')} className="flex items-center gap-3 hover:opacity-90 transition-opacity">
      <div style={{ width: badgeSize, height: badgeSize }} className="relative flex-shrink-0">
        <img
          src="/images/logo.png"
          alt="निर्भीड विचार"
          className="w-full h-full object-cover"
        />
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
