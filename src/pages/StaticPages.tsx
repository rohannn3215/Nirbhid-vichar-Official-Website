import { Mail, Phone, MapPin, Shield, HelpCircle, FileText, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

// Common wrapper component for policy layout consistency
function PageWrapper({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8 pb-4 border-b-2 border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <span className="w-1 h-8 bg-brand-red rounded-full"></span>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white leading-tight">
            {title}
          </h1>
        </div>
      </div>
      <div className="bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10 rounded-2xl p-6 md:p-8 shadow-sm">
        {children}
      </div>
    </div>
  );
}

// 1. About Us
export function AboutUsPage() {
  useDocumentMetadata({
    title: 'आमच्याबद्दल',
    description: 'निर्भीड विचार व आमच्या संपादकीय मंडळाबद्दल सविस्तर माहिती.',
    canonicalPath: '#/about-us',
  });

  return (
    <PageWrapper title="आमच्याबद्दल (About Us)">
      <div className="space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-sm md:text-base">
        <p className="font-semibold text-lg text-brand-red">
          निर्भीड विचार - सदैव सत्याच्या सोबत!
        </p>
        <p>
          <strong>निर्भीड विचार (Nirbhid Vichar)</strong> ही महाराष्ट्रातील एक अग्रगण्य मराठी वृत्तवाहिनी आणि वृत्तपत्र आहे. २०१४ पासून आम्ही सातत्याने जळगाव, धुळे, नंदुरबारसह संपूर्ण खान्देश आणि महाराष्ट्रातील ताज्या व विश्वासार्ह घडामोडी जनसामान्यांपर्यंत पोहोचवण्याचे काम करत आहोत.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6 pt-4 border-t border-gray-100 dark:border-white/5">
          <div className="space-y-2">
            <h3 className="font-bold text-gray-900 dark:text-white text-base">नोंदणी तपशील (Registration)</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              नोंदणी क्रमांक: <strong>MAH/MAR/2014/55604</strong><br />
              संपादक: <strong>महेंद्रसिंह राजपूत</strong>
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-gray-900 dark:text-white text-base">आमचे ध्येय (Our Mission)</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              कोणत्याही दबावाशिवाय, पक्षपातीपणाशिवाय आणि निर्भीडपणे समाजात घडणाऱ्या चांगल्या-वाईट घटनांचे विश्लेषण वाचकांसमोर मांडणे हेच आमचे मुख्य उद्दिष्ट आहे.
            </p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-gray-950 dark:text-white pt-4">आम्ही काय कव्हर करतो?</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>राजकीय घडामोडी व सखोल विश्लेषण (Politics)</li>
          <li>गुन्हेगारी व सत्यशोधन (Crime news)</li>
          <li>स्थानिक खान्देश विशेष वृत्त (Local Khandesh News)</li>
          <li>क्रीडा, मनोरंजन, शैक्षणिक आणि नोकरीविषयक मार्गदर्शक माहिती</li>
        </ul>
      </div>
    </PageWrapper>
  );
}

// 2. Contact Us
export function ContactUsPage() {
  useDocumentMetadata(
    'संपर्क साधा',
    'निर्भीड विचार कार्यालयाशी संपर्क साधण्यासाठी फोन, ईमेल व पत्ता तपशील.',
    '#/contact-us'
  );

  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formState.name && formState.email && formState.message) {
      setSubmitted(true);
      setFormState({ name: '', email: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    }
  };

  return (
    <PageWrapper title="संपर्क (Contact Us)">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Info Column */}
        <div className="space-y-6 text-gray-800 dark:text-gray-200">
          <p className="text-base leading-relaxed">
            तुमच्याकडे काही प्रश्न, शंका किंवा वृत्तविषयक माहिती असल्यास आमच्याशी खालील माध्यमातून संपर्क साधू शकता.
          </p>

          <ul className="space-y-5 pt-4">
            <li className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                <Phone className="w-5 h-5 text-brand-red" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">फोन नंबर</p>
                <p className="font-semibold text-sm md:text-base">9673706200 / 7083211500</p>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-brand-red" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">ईमेल आयडी</p>
                <p className="font-semibold text-sm md:text-base">nirbhidvicharnews@gmail.com</p>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-brand-red/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-brand-red" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">पत्ता</p>
                <p className="font-semibold text-sm md:text-base">महाराष्ट्र, भारत</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Contact Form */}
        <div className="bg-gray-50/50 dark:bg-white/[0.02] p-6 rounded-xl border border-gray-100 dark:border-white/5">
          <h3 className="font-black text-gray-900 dark:text-white text-base mb-4">आम्हाला संदेश पाठवा</h3>
          
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <CheckCircle2 className="w-12 h-12 text-green-500 mb-3 animate-bounce" />
              <p className="text-green-600 dark:text-green-400 font-bold text-sm">संदेश यशस्वीरित्या पाठवला गेला आहे!</p>
              <p className="text-gray-400 text-xs mt-1">आम्ही लवकरच आपल्याशी संपर्क साधू.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">नाव</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-white dark:bg-black text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-red"
                  placeholder="तुमचे नाव"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">ईमेल</label>
                <input
                  type="email"
                  required
                  value={formState.email}
                  onChange={(e) => setFormState(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full bg-white dark:bg-black text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-red"
                  placeholder="तुमचा ईमेल आयडी"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">संदेश</label>
                <textarea
                  required
                  rows={4}
                  value={formState.message}
                  onChange={(e) => setFormState(prev => ({ ...prev, message: e.target.value }))}
                  className="w-full bg-white dark:bg-black text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-red"
                  placeholder="तुमचा संदेश येथे लिहा..."
                />
              </div>
              <button
                type="submit"
                className="w-full bg-brand-red hover:bg-brand-red-dark text-white rounded-lg py-2.5 text-sm font-bold transition-colors"
              >
                पाठवा
              </button>
            </form>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}

// 3. Privacy Policy
export function PrivacyPolicyPage() {
  useDocumentMetadata(
    'गोपनीयता धोरण (Privacy Policy)',
    'निर्भीड विचार गोपनीयता धोरण (Privacy Policy) आणि कुकीज वापर नियम.',
    '#/privacy-policy'
  );

  return (
    <PageWrapper title="गोपनीयता धोरण (Privacy Policy)">
      <div className="space-y-6 text-gray-800 dark:text-gray-200 text-sm md:text-base leading-relaxed">
        <p className="text-xs text-gray-400">शेवटचे अद्यतन: १७ जुलै २०२६</p>
        <p>
          निर्भीड विचार वर, आम्ही आमच्या अभ्यागतांच्या गोपनीयतेची अत्यंत काळजी घेतो. हे गोपनीयता धोरण दस्तऐवज स्पष्ट करते की आमच्याद्वारे कोणत्या प्रकारची वैयक्तिक माहिती गोळा आणि नोंदवली जाते आणि आम्ही तिचा वापर कसा करतो.
        </p>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2 flex items-center gap-2">
          <Shield className="w-5 h-5 text-brand-red" /> १. माहिती संकलन (Information We Collect)
        </h2>
        <p>
          जेव्हा आपण आमच्या वेबसाइटला भेट देता, तेव्हा आम्ही खालील माहिती गोळा करू शकतो:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>लॉग फाइल्स (Log Files)</strong>: याद्वारे आयपी (IP) पत्ते, ब्राउझर प्रकार, इंटरनेट सेवा प्रदाता (ISP), भेट देण्याची वेळ आणि तारीख गोळा केली जाते.</li>
          <li><strong>वैयक्तिक माहिती</strong>: संपर्क फॉर्मद्वारे आपण स्वतः प्रदान केलेले नाव आणि ईमेल आयडी.</li>
        </ul>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-brand-red" /> २. कुकीज आणि गुगल अ‍ॅडसेन्स (Cookies and Google AdSense)
        </h2>
        <p>
          Google, एक तृतीय-पक्ष विक्रेता म्हणून, या साइटवर जाहिराती देण्यासाठी कुकीजचा वापर करते. Google च्या कुकीजचा वापर युजर्सना त्यांच्या इतर वेबसाइटवरील भेटीच्या आधारे योग्य जाहिराती दाखवण्यास मदत करतो.
        </p>
        <p>
          आम्ही आमची वेबसाइट सुधारण्यासाठी, वापरकर्त्यांचा अनुभव सानुकूलित करण्यासाठी आणि तृतीय-पक्ष जाहिरात भागीदार जसे की Google AdSense च्या माध्यमातून जाहिराती दाखवण्यासाठी कुकीज वापरतो.
        </p>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2 flex items-center gap-2">
          <FileText className="w-5 h-5 text-brand-red" /> ३. तुमच्या माहितीची सुरक्षा (Security of Data)
        </h2>
        <p>
          तुमची माहिती आमच्याकडे पूर्णपणे सुरक्षित राहते. आम्ही तुमची कोणतीही वैयक्तिक माहिती यापूर्वी कधीही विक्री केलेली नाही आणि करणार नाही.
        </p>

        <p className="pt-4 text-xs text-gray-500">
          या गोपनीयता धोरणाविषयी काही शंका असल्यास कृपया आमच्याशी <strong className="text-gray-900 dark:text-white">nirbhidvicharnews@gmail.com</strong> वर संपर्क साधा.
        </p>
      </div>
    </PageWrapper>
  );
}

// 4. Terms & Conditions
export function TermsConditionsPage() {
  useDocumentMetadata(
    'नियम आणि अटी (Terms & Conditions)',
    'निर्भीड विचार वापरण्याच्या नियम आणि अटी.',
    '#/terms-conditions'
  );

  return (
    <PageWrapper title="नियम आणि अटी (Terms & Conditions)">
      <div className="space-y-6 text-gray-800 dark:text-gray-200 text-sm md:text-base leading-relaxed">
        <p className="text-xs text-gray-400">शेवटचे अद्यतन: १७ जुलै २०२६</p>
        <p>
          निर्भीड विचार (nirbhidvichar.com) वेबसाइटवर आपले स्वागत आहे. या वेबसाइटचा वापर करून, आपण या नियम आणि अटींचे पालन करण्यास सहमती दर्शवता. जर आपल्याला यातील कोणत्याही अटी मान्य नसतील, तर कृपया वेबसाइट वापरू नका.
        </p>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2">१. बौद्धिक संपदा अधिकार (Intellectual Property)</h2>
        <p>
          या वेबसाइटवर प्रकाशित सर्व मजकूर, चित्रे, लोगो आणि E-Paper हे निर्भीड विचारच्या मालकीचे आहेत. संपादकीय किंवा प्रशासकीय लेखी मंजुरीशिवाय यातील कोणतीही सामग्री कॉपी किंवा व्यावसायिक हेतूने वापरण्यास सक्त मनाई आहे.
        </p>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2">२. वेबसाइटचा गैरवापर करण्यास मनाई</h2>
        <p>
          वाचकांनी वेबसाइटच्या कमेंट्स किंवा इतर विभागांमध्ये अश्लील, भडकाऊ, अपमानास्पद किंवा बेकायदेशीर भाषेचा वापर करू नये. तसे आढळल्यास कायदेशीर कारवाई केली जाऊ शकते.
        </p>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2">३. मर्यादा आणि कायदे क्षेत्र (Jurisdiction)</h2>
        <p>
          या अटी आणि नियमांचे नियमन भारतीय कायद्यांनुसार केले जाईल. कोणत्याही कायदेशीर वादाच्या बाबतीत केवळ जळगाव (महाराष्ट्र) न्यायालयाचेच अधिकारक्षेत्र लागू राहील.
        </p>
      </div>
    </PageWrapper>
  );
}

// 5. Disclaimer
export function DisclaimerPage() {
  useDocumentMetadata(
    'अस्वीकरण (Disclaimer)',
    'निर्भीड विचार माहिती आणि कायदेशीर अस्वीकरण.',
    '#/disclaimer'
  );

  return (
    <PageWrapper title="अस्वीकरण (Disclaimer)">
      <div className="space-y-6 text-gray-800 dark:text-gray-200 text-sm md:text-base leading-relaxed">
        <p>
          निर्भीड विचार वर प्रसिद्ध होणाऱ्या सर्व बातम्या आणि लेख विविध बातमीदारांकडून आणि सूत्रांकडून मिळालेल्या माहितीवर आधारित असतात.
        </p>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2">१. माहितीची अचूकता (Accuracy of Information)</h2>
        <p>
          आम्ही माहितीची पडताळणी करण्याचा पूर्ण प्रयत्न करतो, तरीही प्रसिद्ध झालेल्या सर्वच बातम्यांमधील माहिती पूर्णपणे अचूक आणि सत्य असेल असा आम्ही कोणताही दावा किंवा हमी देत नाही. वाचक किंवा युजर्सनी कोणत्याही प्रकारची कृती करण्यापूर्वी स्वतःहून माहितीची खात्री करावी.
        </p>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2">२. बाह्य दुवे (External Links)</h2>
        <p>
          आमच्या वेबसाइटवर इतर वेबसाइट्सच्या लिंक्स असू शकतात. या बाह्य वेबसाइट्सवरील सामग्री किंवा गोपनीयतेशी आमचा कोणताही थेट संबंध नाही आणि त्यांच्यामुळे होणाऱ्या कोणत्याही नुकसानीला निर्भीड विचार जबाबदार नसेल.
        </p>
      </div>
    </PageWrapper>
  );
}

// 6. Cookie Policy
export function CookiePolicyPage() {
  useDocumentMetadata(
    'कुकी धोरण (Cookie Policy)',
    'निर्भीड विचार कुकीज वापर आणि व्यवस्थापन धोरण.',
    '#/cookie-policy'
  );

  return (
    <PageWrapper title="कुकी धोरण (Cookie Policy)">
      <div className="space-y-6 text-gray-800 dark:text-gray-200 text-sm md:text-base leading-relaxed">
        <p className="text-xs text-gray-400">शेवटचे अद्यतन: १७ जुलै २०२६</p>
        <p>
          आमची वेबसाइट वापरकर्त्यांच्या अनुभवात सुधारणा करण्यासाठी कुकीज (Cookies) चा वापर करते. हे धोरण स्पष्ट करते की कुकीज काय आहेत, आम्ही त्यांचा वापर कसा करतो आणि आपण त्या कशा व्यवस्थापित करू शकता.
        </p>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2">१. कुकी म्हणजे काय? (What are cookies?)</h2>
        <p>
          कुकी ही एक लहान मजकूर फाईल आहे जी आपण वेबसाइटला भेट देता तेव्हा आपल्या कॉम्प्युटर किंवा मोबाईलवर सेव्ह केली जाते. यामुळे वेबसाइटला आपल्या आवडीनिवडी लक्षात ठेवण्यास मदत होते.
        </p>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2">२. आम्ही कुकीजचा वापर कसा करतो?</h2>
        <p>
          आम्ही प्रामुख्याने खालील कारणांसाठी कुकीज वापरतो:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>गुगल अ‍ॅडसेन्स (AdSense)</strong>: आपल्या आवडीनुसार जाहिराती दाखवण्यासाठी गुगलद्वारे कुकीजचा वापर केला जातो.</li>
          <li><strong>वेबसाइट विश्लेषण (Analytics)</strong>: आमच्या वेबसाइटवर किती अभ्यागत आले आणि ते वेबसाइट कशी वापरतात हे मोजण्यासाठी.</li>
        </ul>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white pt-2">३. कुकीज कशा नियंत्रित कराव्यात?</h2>
        <p>
          आपण आपल्या ब्राउझरच्या設定 मध्ये जाऊन कुकीज ब्लॉक किंवा डिलीट करू शकता. मात्र, कुकीज बंद केल्यास वेबसाइटमधील काही वैशिष्ट्ये कदाचित व्यवस्थित चालणार नाहीत.
        </p>
      </div>
    </PageWrapper>
  );
}
