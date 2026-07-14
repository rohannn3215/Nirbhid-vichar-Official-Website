import { useState, useEffect } from 'react';
import { MessageCircle, Instagram, Youtube, Facebook, Plus, X } from 'lucide-react';

const SOCIAL_LINKS = [
  { name: 'WhatsApp',   icon: MessageCircle, color: '#25D366', href: '#' },
  { name: 'Instagram',  icon: Instagram,     color: '#E4405F', href: '#' },
  { name: 'YouTube',    icon: Youtube,       color: '#FF0000', href: '#' },
  { name: 'Facebook',   icon: Facebook,      color: '#1877F2', href: '#' },
];

export function SocialOverlay() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 800);
    return () => clearTimeout(t);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Social icons */}
      <div
        className={`flex flex-col items-end gap-3 transition-all duration-300 ${
          open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {SOCIAL_LINKS.map((link, i) => {
          const Icon = link.icon;
          return (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3"
              style={{ transitionDelay: open ? `${i * 50}ms` : '0ms' }}
            >
              <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-white text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap backdrop-blur-md">
                {link.name}
              </span>
              <span
                className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110 active:scale-95"
                style={{ backgroundColor: link.color }}
              >
                <Icon className="w-5 h-5 text-white" />
              </span>
            </a>
          );
        })}
      </div>

      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className="w-14 h-14 rounded-full bg-brand-red text-white shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
        aria-label="सोशल मीडिया"
      >
        <div className={`transition-transform duration-300 ${open ? 'rotate-90' : 'rotate-0'}`}>
          {open ? <X className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
        </div>
      </button>
    </div>
  );
}
