export const SUPPORTED_LANGUAGES = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English (India)',
    script: 'Latin',
    sttCode: 'en-IN',
    greeting: 'Welcome to LearnLingo! Ask any academic question to start learning.',
    badge: 'EN'
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    script: 'Tamil',
    sttCode: 'ta-IN',
    greeting: 'வணக்கம்! லேர்ன்லிங்கோவிற்கு உங்களை வரவேற்கிறோம். எந்த கேள்வியையும் குரலில் கேளுங்கள்.',
    badge: 'தமிழ்'
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    script: 'Devanagari',
    sttCode: 'hi-IN',
    greeting: 'नमस्ते! लर्नलिंगो में आपका स्वागत है। कोई भी सवाल अपनी आवाज में पूछें।',
    badge: 'हिन्दी'
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    script: 'Telugu',
    sttCode: 'te-IN',
    greeting: 'నమస్కారం! లెర్న్‌లింగోకి స్వాగతం. ఏ ప్రశ్ననైనా మీ స్వరంతో అడగండి.',
    badge: 'తెలుగు'
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    script: 'Malayalam',
    sttCode: 'ml-IN',
    greeting: 'നമസ്കാരം! ലേൺലിംഗോയിലേക്ക് സ്വാగതം. നിങ്ങളുടെ ചോദ്യങ്ങൾ ചോദിക്കൂ.',
    badge: 'മലയാളം'
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    script: 'Kannada',
    sttCode: 'kn-IN',
    greeting: 'ನಮಸ್ಕಾರ! ಲರ್ನ್‌ಲಿಂಗೋಗೆ ಸುಸ್ವಾಗತ. ಯಾವುದೇ ಪ್ರಶ್ನೆಯನ್ನು ನಿಮ್ಮ ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ.',
    badge: 'ಕನ್ನಡ'
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    script: 'Bengali',
    sttCode: 'bn-IN',
    greeting: 'নমস্কার! লার্নলিঙ্গোতে আপনাকে স্বাগতম। আপনার প্রশ্ন বলুন।',
    badge: 'বাংলা'
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    script: 'Devanagari',
    sttCode: 'mr-IN',
    greeting: 'नमस्कार! लर्नलिंगोमध्ये आपले स्वागत आहे. कोणताही प्रश्न आवाजात विचारा.',
    badge: 'मराठी'
  },
  {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    script: 'Gujarati',
    sttCode: 'gu-IN',
    greeting: 'નમસ્તે! લર્નલિંગોમાં તમારું સ્વાગત છે. તમારો પ્રશ્ન બોલીને પૂછો.',
    badge: 'ગુજરાતી'
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    script: 'Gurmukhi',
    sttCode: 'pa-IN',
    greeting: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਲਰਨਲਿੰਗੋ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ। ਆਪਣਾ ਸਵਾਲ ਪੁੱਛੋ।',
    badge: 'ਪੰਜਾਬੀ'
  },
  {
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    script: 'Odia',
    sttCode: 'or-IN',
    greeting: 'ନମସ୍କାର! ଲର୍ନଲିଙ୍ଗୋକୁ ସ୍ୱାଗତ। ଆପଣଙ୍କ ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ।',
    badge: 'ଓଡ଼ିଆ'
  },
  {
    code: 'as',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    script: 'Assamese',
    sttCode: 'as-IN',
    greeting: 'নমস্কাৰ! লার্নলিঙ্গোলৈ আপোনাক স্বাগতম। আপোনাৰ প্ৰশ্ন সোধক।',
    badge: 'অসমীয়া'
  }
];

export const getLanguageByCode = (code) => {
  return SUPPORTED_LANGUAGES.find(l => l.code === code) || SUPPORTED_LANGUAGES[0];
};
