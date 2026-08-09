import { Phone, Mail, MapPin, AlertCircle, Shield, Eye, MessageCircle, Facebook, Instagram, Youtube } from 'lucide-react';
import { Logo } from './Logo';
import { useVisitCounter } from '../hooks/useVisitCounter';



const SOCIAL = [
  { icon: MessageCircle, title: 'WhatsApp',  href: 'https://chat.whatsapp.com/DR0oVN0onHy2YueldR1OPJ' },
  { icon: Facebook,      title: 'Facebook',  href: 'https://www.facebook.com/share/1DS7SM18z9/' },
  { icon: Instagram,     title: 'Instagram', href: 'https://www.instagram.com/nirbhid_vichar__news?igsh=MWlqaTY5ajBscTFqcg==' },
  { icon: Youtube,       title: 'YouTube',   href: 'https://www.youtube.com/@nirbhidvichar7346' },
];

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <h4 className="text-white font-black text-base mb-2">{children}</h4>
      <div className="w-10 h-0.5 bg-brand-red" />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-black text-white">
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <div className="mb-5"><Logo size="sm" /></div>
            <p className="text-gray-400 text-sm leading-relaxed mb-1">Reg. No.: MAH/MAR/2014/55604</p>
            <p className="text-gray-400 text-sm mb-5">संपादक: <strong className="text-white font-bold">महेंद्रसिंह राजपूत</strong></p>
            <div className="flex gap-3">
              {SOCIAL.map((s) => {
                const Icon = s.icon;
                return (
                  <a key={s.title} href={s.href} title={s.title} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-gray-900 flex items-center justify-center text-gray-300 hover:bg-brand-red hover:text-white transition-colors">
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>
          <div>
            <FooterHeading>महत्त्वाचे दुवे (Quick Links)</FooterHeading>
            <ul className="grid grid-cols-2 gap-2 text-sm text-gray-400">
              <li><a href="/#/epaper" className="hover:text-brand-red transition-colors">साप्ताहिक E-Paper</a></li>
              <li><a href="/#/short-news" className="hover:text-brand-red transition-colors">Short News बातम्या</a></li>
              <li><a href="/#/poster-news" className="hover:text-brand-red transition-colors">Poster News</a></li>
              <li><a href="/#/partners" className="hover:text-brand-red transition-colors">Featured Partners</a></li>
              <li><a href="/#/about-us" className="hover:text-brand-red transition-colors">आमच्याबद्दल (About Us)</a></li>
              <li><a href="/#/contact-us" className="hover:text-brand-red transition-colors">संपर्क (Contact Us)</a></li>
              <li><a href="/#/privacy-policy" className="hover:text-brand-red transition-colors">गोपनीयता धोरण</a></li>
              <li><a href="/#/terms-conditions" className="hover:text-brand-red transition-colors">नियम व अटी</a></li>
              <li><a href="/#/disclaimer" className="hover:text-brand-red transition-colors">अस्वीकरण (Disclaimer)</a></li>
              <li><a href="/rss.xml" target="_blank" rel="noopener noreferrer" className="hover:text-brand-red transition-colors">RSS Feed</a></li>
            </ul>
          </div>
          <div>
            <FooterHeading>संपर्क</FooterHeading>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-brand-red flex-shrink-0 mt-0.5" />
                <span className="text-gray-400 text-sm leading-relaxed">9673706200<br />7083211500</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-brand-red flex-shrink-0 mt-0.5" />
                <span className="text-gray-400 text-sm">nirbhidvicharnews@gmail.com</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-red flex-shrink-0 mt-0.5" />
                <span className="text-gray-400 text-sm">महाराष्ट्र, भारत</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-900 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-yellow-400 font-black text-sm tracking-wide mb-2">DISCLAIMER</p>
                <p className="text-gray-400 text-xs leading-relaxed">
                  This channel <strong className="text-gray-300">DOES NOT</strong> promote or encourage any illegal activities and all content provided by this channel is meant for <strong className="text-gray-300">NEWS PURPOSE only</strong>.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-cyan-400 font-black text-sm tracking-wide mb-2">COPYRIGHT DISCLAIMER</p>
                <p className="text-gray-400 text-xs leading-relaxed">
                  Under Section 107 of the Copyright Act 1976, allowance is made for <strong className="text-gray-300">FAIR USE</strong> for purposes such as criticism, comment, news reporting, teaching, scholarship, and research.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-900 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs text-gray-500">
          <span>&copy; {new Date().getFullYear()} निर्भीड विचार. सर्व हक्क राखीव.</span>
          <span>Reg. MAH/MAR/2014/55604 &nbsp;|&nbsp; संपादक: महेंद्रसिंह राजपूत</span>
        </div>
      </div>

      <VisitCounterSection />
    </footer>
  );
}

function VisitCounterSection() {
  const { visitCount, loading } = useVisitCounter();

  return (
    <div className="bg-gradient-to-b from-black via-gray-950 to-black border-t border-gray-900">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-brand-red/20 flex items-center justify-center">
                <Eye className="w-5 h-5 text-brand-red" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full animate-pulse ring-2 ring-black"></span>
            </div>
          </div>

          {/* Simple counter display */}
          <div className="flex items-center gap-3 py-2">
            {loading ? (
              <span className="text-4xl font-black text-gray-700 animate-pulse">0000000</span>
            ) : (
              <span className="text-5xl font-black text-white tabular-nums tracking-wider"
                style={{ textShadow: '0 0 20px rgba(232,25,44,0.3)' }}>
                {(visitCount ?? 0).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <p className="text-gray-500 text-xs font-semibold tracking-widest uppercase">Total Views</p>
          <div className="flex items-center gap-2 text-gray-500 text-xs mt-1">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span>Thank you for visiting.....!</span>
          </div>
        </div>
      </div>
    </div>
  );
}
