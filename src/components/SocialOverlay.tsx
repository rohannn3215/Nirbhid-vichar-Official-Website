import { useState, useEffect } from 'react';
import { MessageCircle, Instagram, Youtube, Facebook } from 'lucide-react';

const SOCIAL_LINKS = [
  { name: 'WhatsApp',   icon: MessageCircle, color: '#25D366', href: 'https://chat.whatsapp.com/DR0oVN0onHy2YueldR1OPJ' },
  { name: 'Instagram',  icon: Instagram,     color: '#E4405F', href: 'https://www.instagram.com/nirbhid_vichar__news?igsh=MWlqaTY5ajBscTFqcg==' },
  { name: 'YouTube',    icon: Youtube,       color: '#FF0000', href: 'https://www.youtube.com/@nirbhidvichar7346' },
  { name: 'Facebook',   icon: Facebook,      color: '#1877F2', href: 'https://www.facebook.com/share/1DS7SM18z9/' },
];

export function SocialOverlay() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 800);
    return () => clearTimeout(t);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 pointer-events-none">
      <div className="flex flex-col items-end gap-3 pointer-events-auto">
        {SOCIAL_LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3"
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
    </div>
  );
}
