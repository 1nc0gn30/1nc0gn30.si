/* =====================================================================
 * Universal Accessibility & Top-30 Languages Engine (WCAG 2.2 AA/AAA)
 * Zero dependencies · Zero third-party tracking · CSP 'self' compliant
 * Supports:
 *   - Top 30 world languages with native autonyms & automatic RTL layout
 *   - Blind & low-vision: skip links, Web Speech read-aloud, live ARIA,
 *     keyboard shortcuts (Alt+A / Alt+R / Alt+S / Esc), focus trap,
 *     semantic landmark & alt/label hygiene, screen-reader art cleanup
 *   - Vision: text scale (90–200%), AAA high-contrast dark/light/invert,
 *     SVG feColorMatrix CVD filters (deuteranopia, protanopia, tritanopia, mono)
 *   - Cognitive / Dyslexia: dyslexia font, WCAG 1.4.12 spacing, reading ruler,
 *     simplified reading mode, hide media
 *   - Motion / Vestibular: OS prefers-reduced-motion + manual pause toggle
 *   - Motor / Touch: 48px large targets, big high-contrast cursor
 * ===================================================================== */
(function () {
  'use strict';
  if (window.__UA11Y_LOADED__) return;
  window.__UA11Y_LOADED__ = true;

  var STORAGE_KEY = 'ua11y_prefs_v1';

  // Top 30 global languages (covering >80% of online speakers)
  // Format: [code, autonym, englishName, dir, ttsLang]
  var LANGS = [
    ['en', 'English', 'English', 'ltr', 'en-US'],
    ['zh', '中文 (简体)', 'Chinese (Simplified)', 'ltr', 'zh-CN'],
    ['zh-TW', '繁體中文', 'Chinese (Traditional)', 'ltr', 'zh-TW'],
    ['es', 'Español', 'Spanish', 'ltr', 'es-ES'],
    ['hi', 'हिन्दी', 'Hindi', 'ltr', 'hi-IN'],
    ['ar', 'العربية', 'Arabic (RTL)', 'rtl', 'ar-SA'],
    ['bn', 'বাংলা', 'Bengali', 'ltr', 'bn-BD'],
    ['pt', 'Português', 'Portuguese', 'ltr', 'pt-BR'],
    ['ru', 'Русский', 'Russian', 'ltr', 'ru-RU'],
    ['ja', '日本語', 'Japanese', 'ltr', 'ja-JP'],
    ['pa', 'ਪੰਜਾਬੀ', 'Punjabi', 'ltr', 'pa-IN'],
    ['de', 'Deutsch', 'German', 'ltr', 'de-DE'],
    ['jv', 'Basa Jawa', 'Javanese', 'ltr', 'jv-ID'],
    ['ko', '한국어', 'Korean', 'ltr', 'ko-KR'],
    ['fr', 'Français', 'French', 'ltr', 'fr-FR'],
    ['te', 'తెలుగు', 'Telugu', 'ltr', 'te-IN'],
    ['vi', 'Tiếng Việt', 'Vietnamese', 'ltr', 'vi-VN'],
    ['mr', 'मराठी', 'Marathi', 'ltr', 'mr-IN'],
    ['ta', 'தமிழ்', 'Tamil', 'ltr', 'ta-IN'],
    ['tr', 'Türkçe', 'Turkish', 'ltr', 'tr-TR'],
    ['ur', 'اردو', 'Urdu (RTL)', 'rtl', 'ur-PK'],
    ['it', 'Italiano', 'Italian', 'ltr', 'it-IT'],
    ['th', 'ไทย', 'Thai', 'ltr', 'th-TH'],
    ['pl', 'Polski', 'Polish', 'ltr', 'pl-PL'],
    ['uk', 'Українська', 'Ukrainian', 'ltr', 'uk-UA'],
    ['fa', 'فارسی', 'Persian (RTL)', 'rtl', 'fa-IR'],
    ['id', 'Bahasa Indonesia', 'Indonesian', 'ltr', 'id-ID'],
    ['nl', 'Nederlands', 'Dutch', 'ltr', 'nl-NL'],
    ['he', 'עברית', 'Hebrew (RTL)', 'rtl', 'he-IL'],
    ['sv', 'Svenska', 'Swedish', 'ltr', 'sv-SE']
  ];

  // Compact UI & Navigation Dictionary (30 languages)
  // Keys: [a11y, subtitle, skipMain, skipNav, openPanel, tabLang, tabAccess, tabKeys,
  //        readPage, pause, stop, reset, close, searchLang, fullTranslate, on, off]
  var UI_I18N = {
    'en': ['Accessibility & Language', '30 languages · Screen reader · WCAG 2.2 AAA', 'Skip to main content', 'Skip to navigation', 'Accessibility', 'Languages', 'Accessibility', 'Shortcuts', 'Read page aloud', 'Pause', 'Stop', 'Reset all', 'Close', 'Filter 30 languages…', 'Full-page translate ↗', 'ON', 'OFF'],
    'zh': ['无障碍与语言', '30 种语言 · 屏幕阅读器 · WCAG 2.2 AAA', '跳转到主要内容', '跳转到导航', '无障碍', '语言', '无障碍', '快捷键', '朗读页面', '暂停', '停止', '全部重置', '关闭', '搜索 30 种语言…', '整页翻译 ↗', '开', '关'],
    'zh-TW': ['無障礙與語言', '30 種語言 · 螢幕閱讀器 · WCAG 2.2 AAA', '跳至主要內容', '跳至導覽', '無障礙', '語言', '無障礙', '快捷鍵', '朗讀頁面', '暫停', '停止', '全部重設', '關閉', '搜尋 30 種語言…', '整頁翻譯 ↗', '開', '關'],
    'es': ['Accesibilidad e idioma', '30 idiomas · Lector de pantalla · WCAG 2.2 AAA', 'Saltar al contenido principal', 'Saltar a la navegación', 'Accesibilidad', 'Idiomas', 'Accesibilidad', 'Atajos', 'Leer página en voz alta', 'Pausar', 'Detener', 'Restablecer', 'Cerrar', 'Buscar entre 30 idiomas…', 'Traducir página completa ↗', 'ON', 'OFF'],
    'hi': ['सुगम्यता और भाषा', '30 भाषाएँ · स्क्रीन रीडर · WCAG 2.2 AAA', 'मुख्य सामग्री पर जाएँ', 'नेविगेशन पर जाएँ', 'सुगम्यता', 'भाषाएँ', 'सुगम्यता', 'शॉर्टकट', 'पेज पढ़कर सुनाएँ', 'रोकें', 'बंद करें', 'रीसेट करें', 'बंद करें', '30 भाषाएँ खोजें…', 'पूरा पेज अनुवाद करें ↗', 'चालू', 'बंद'],
    'ar': ['إمكانية الوصول واللغة', '30 لغة · قارئ الشاشة · WCAG 2.2 AAA', 'انتقل إلى المحتوى الرئيسي', 'انتقل إلى التنقل', 'الوصول', 'اللغات', 'الوصول', 'اختصارات', 'قراءة الصفحة بصوت عالٍ', 'إيقاف مؤقت', 'إيقاف', 'إعادة ضبط', 'إغلاق', 'ابحث في 30 لغة…', 'ترجمة الصفحة كاملة ↗', 'مفعّل', 'متوقف'],
    'bn': ['অ্যাক্সেসিবিলিটি ও ভাষা', '৩০টি ভাষা · স্ক্রিন রিডার · WCAG 2.2 AAA', 'মূল বিষয়বস্তুতে যান', 'নেভিগেশনে যান', 'অ্যাক্সেসিবিলিটি', 'ভাষা', 'সহায়কতা', 'শর্টকাট', 'পৃষ্ঠাটি পড়ে শোনান', 'বিরতি', 'থামান', 'রিসেট করুন', 'বন্ধ করুন', '৩০টি ভাষা খুঁজুন…', 'পুরো পৃষ্ঠা অনুবাদ ↗', 'চালু', 'বন্ধ'],
    'pt': ['Acessibilidade e idioma', '30 idiomas · Leitor de tela · WCAG 2.2 AAA', 'Pular para o conteúdo principal', 'Pular para a navegação', 'Acessibilidade', 'Idiomas', 'Acessibilidade', 'Atalhos', 'Ler página em voz alta', 'Pausar', 'Parar', 'Redefinir', 'Fechar', 'Filtrar 30 idiomas…', 'Traduzir página inteira ↗', 'ON', 'OFF'],
    'ru': ['Доступность и язык', '30 языков · Экранный диктор · WCAG 2.2 AAA', 'Перейти к основному содержимому', 'Перейти к навигации', 'Доступность', 'Языки', 'Доступность', 'Клавиши', 'Читать страницу вслух', 'Пауза', 'Стоп', 'Сбросить всё', 'Закрыть', 'Поиск среди 30 языков…', 'Перевести всю страницу ↗', 'ВКЛ', 'ВЫКЛ'],
    'ja': ['アクセシビリティと言語', '30言語 · スクリーンリーダー · WCAG 2.2 AAA', 'メインコンテンツへスキップ', 'ナビゲーションへスキップ', '支援設定', '言語', '支援設定', '操作キー', 'ページを読み上げる', '一時停止', '停止', 'すべてリセット', '閉じる', '30言語から検索…', 'ページ全体を翻訳 ↗', 'ON', 'OFF'],
    'pa': ['ਪਹੁੰਚਯੋਗਤਾ ਅਤੇ ਭਾਸ਼ਾ', '30 ਭਾਸ਼ਾਵਾਂ · ਸਕ੍ਰੀਨ ਰੀਡਰ · WCAG 2.2 AAA', 'ਮੁੱਖ ਸਮੱਗਰੀ ਤੇ ਜਾਓ', 'ਨੈਵੀਗੇਸ਼ਨ ਤੇ ਜਾਓ', 'ਪਹੁੰਚਯੋਗਤਾ', 'ਭਾਸ਼ਾਵਾਂ', 'ਪਹੁੰਚਯੋਗਤਾ', 'ਸ਼ਾਰਟਕੱਟ', 'ਪੰਨਾ ਉੱਚੀ ਪੜ੍ਹੋ', 'ਰੋਕੋ', 'ਬੰਦ ਕਰੋ', 'ਰੀਸੈੱਟ', 'ਬੰਦ ਕਰੋ', '30 ਭਾਸ਼ਾਵਾਂ ਖੋਜੋ…', 'ਪੂਰਾ ਪੰਨਾ ਅਨੁਵਾਦ ↗', 'ਚਾਲੂ', 'ਬੰਦ'],
    'de': ['Barrierefreiheit & Sprache', '30 Sprachen · Screenreader · WCAG 2.2 AAA', 'Zum Hauptinhalt springen', 'Zur Navigation springen', 'Barrierefrei', 'Sprachen', 'Barrierefrei', 'Tastenkürzel', 'Seite vorlesen', 'Pause', 'Stopp', 'Zurücksetzen', 'Schließen', '30 Sprachen filtern…', 'Ganze Seite übersetzen ↗', 'AN', 'AUS'],
    'jv': ['Aksesibilitas & Basa', '30 basa · Pamaos layar · WCAG 2.2 AAA', 'Langsung menyang isi utama', 'Langsung menyang navigasi', 'Aksesibilitas', 'Basa', 'Aksesibilitas', 'Pintasan', 'Waca kaca kanthi swara', 'Leren', 'Mandheg', 'Reset kabeh', 'Tutup', 'Golek 30 basa…', 'Terjemahake kaca ↗', 'ON', 'OFF'],
    'ko': ['접근성 및 언어', '30개 언어 · 스크린 리더 · WCAG 2.2 AAA', '본문으로 건너뛰기', '내비게이션으로 건너뛰기', '접근성', '언어', '접근성', '단축키', '페이지 읽어주기', '일시정지', '중지', '모두 초기화', '닫기', '30개 언어 검색…', '전체 페이지 번역 ↗', '켜짐', '꺼짐'],
    'fr': ['Accessibilité et langue', '30 langues · Lecteur d’écran · WCAG 2.2 AAA', 'Aller au contenu principal', 'Aller à la navigation', 'Accessibilité', 'Langues', 'Accessibilité', 'Raccourcis', 'Lire la page à haute voix', 'Pause', 'Arrêter', 'Réinitialiser', 'Fermer', 'Filtrer 30 langues…', 'Traduire toute la page ↗', 'ON', 'OFF'],
    'te': ['యాక్సెసిబిలిటీ & భాష', '30 భాషలు · స్క్రీన్ రీడర్ · WCAG 2.2 AAA', 'ప్రధాన కంటెంట్‌కు వెళ్ళండి', 'నావిగేషన్‌కు వెళ్ళండి', 'యాక్సెసిబిలిటీ', 'భాషలు', 'యాక్సెసిబిలిటీ', 'షార్ట్‌కట్‌లు', 'పేజీని చదివి వినిపించు', 'పాజ్', 'ఆపు', 'రీసెట్ చేయి', 'మూసివేయి', '30 భాషలను శోధించండి…', 'మొత్తం పేజీ అనువదించు ↗', 'ఆన్', 'ఆఫ్'],
    'vi': ['Trợ năng & Ngôn ngữ', '30 ngôn ngữ · Trình đọc màn hình · WCAG 2.2 AAA', 'Chuyển đến nội dung chính', 'Chuyển đến điều hướng', 'Trợ năng', 'Ngôn ngữ', 'Trợ năng', 'Phím tắt', 'Đọc trang thành tiếng', 'Tạm dừng', 'Dừng', 'Đặt lại tất cả', 'Đóng', 'Tìm 30 ngôn ngữ…', 'Dịch toàn bộ trang ↗', 'BẬT', 'TẮT'],
    'mr': ['सुलभता आणि भाषा', '30 भाषा · स्क्रीन रीडर · WCAG 2.2 AAA', 'मुख्य मजकुरावर जा', 'नेव्हिगेशनवर जा', 'सुलभता', 'भाषा', 'सुलभता', 'शॉर्टकट', 'पृष्ठ मोठ्याने वाचा', 'थांबवा', 'बंद करा', 'रीसेट करा', 'बंद करा', '30 भाषा शोधा…', 'संपूर्ण पृष्ठ भाषांतर ↗', 'सुरू', 'बंद'],
    'ta': ['அணுகல்தன்மை & மொழி', '30 மொழிகள் · திரை வாசிப்பான் · WCAG 2.2 AAA', 'முக்கிய உள்ளடக்கத்திற்குச் செல்லவும்', 'வழிசெலுத்தலுக்குச் செல்லவும்', 'அணுகல்தன்மை', 'மொழிகள்', 'அணுகல்தன்மை', 'குறுக்குவழிகள்', 'பக்கத்தை உரக்கப் படி', 'இடைநிறுத்து', 'நிறுத்து', 'மீட்டமை', 'மூடு', '30 மொழிகளைத் தேடு…', 'முழுப் பக்க மொழிபெயர்ப்பு ↗', 'இயக்கம்', 'நிறுத்தம்'],
    'tr': ['Erişilebilirlik ve Dil', '30 dil · Ekran okuyucu · WCAG 2.2 AAA', 'Ana içeriğe atla', 'Gezinmeye atla', 'Erişilebilirlik', 'Diller', 'Erişilebilirlik', 'Kısayollar', 'Sayfayı sesli oku', 'Duraklat', 'Durdur', 'Tümünü sıfırla', 'Kapat', '30 dilde ara…', 'Tüm sayfayı çevir ↗', 'AÇIK', 'KAPALI'],
    'ur': ['رسائی اور زبان', '30 زبانیں · اسکرین ریڈر · WCAG 2.2 AAA', 'مرکزی مواد پر جائیں', 'نیویگیشن پر جائیں', 'رسائی', 'زبانیں', 'رسائی', 'شارٹ کٹس', 'صفحہ بلند آواز میں پڑھیں', 'روکیں', 'بند کریں', 'ری سیٹ کریں', 'بند کریں', '30 زبانیں تلاش کریں…', 'مکمل صفحہ ترجمہ کریں ↗', 'آن', 'آف'],
    'it': ['Accessibilità e lingua', '30 lingue · Screen reader · WCAG 2.2 AAA', 'Vai al contenuto principale', 'Vai alla navigazione', 'Accessibilità', 'Lingue', 'Accessibilità', 'Scorciatoie', 'Leggi la pagina ad alta voce', 'Pausa', 'Ferma', 'Ripristina tutto', 'Chiudi', 'Filtra 30 lingue…', 'Traduci pagina intera ↗', 'ON', 'OFF'],
    'th': ['การเข้าถึงและภาษา', '30 ภาษา · โปรแกรมอ่านหน้าจอ · WCAG 2.2 AAA', 'ข้ามไปยังเนื้อหาหลัก', 'ข้ามไปยังเมนูนำทาง', 'การเข้าถึง', 'ภาษา', 'การเข้าถึง', 'คีย์ลัด', 'อ่านออกเสียงหน้านี้', 'หยุดชั่วคราว', 'หยุด', 'รีเซ็ตทั้งหมด', 'ปิด', 'ค้นหา 30 ภาษา…', 'แปลทั้งหน้า ↗', 'เปิด', 'ปิด'],
    'pl': ['Dostępność i język', '30 języków · Czytnik ekranu · WCAG 2.2 AAA', 'Przejdź do głównej treści', 'Przejdź do nawigacji', 'Dostępność', 'Języki', 'Dostępność', 'Skróty', 'Czytaj stronę na głos', 'Pauza', 'Stop', 'Resetuj wszystko', 'Zamknij', 'Filtruj 30 języków…', 'Przetłumacz całą stronę ↗', 'WŁ', 'WYŁ'],
    'uk': ['Доступність і мова', '30 мов · Екранний диктор · WCAG 2.2 AAA', 'Перейти до основного вмісту', 'Перейти до навігації', 'Доступність', 'Мови', 'Доступність', 'Клавіші', 'Читати сторінку вголос', 'Пауза', 'Стоп', 'Скинути все', 'Закрити', 'Пошук серед 30 мов…', 'Перекласти всю сторінку ↗', 'УВІМК', 'ВИМК'],
    'fa': ['دسترسی‌پذیری و زبان', '۳۰ زبان · صفحه‌خوان · WCAG 2.2 AAA', 'پرش به محتوای اصلی', 'پرش به ناوبری', 'دسترسی‌پذیری', 'زبان‌ها', 'دسترسی‌پذیری', 'میان‌برها', 'خواندن صفحه با صدای بلند', 'مکث', 'توقف', 'بازنشانی همه', 'بستن', 'جستجو در ۳۰ زبان…', 'ترجمه کامل صفحه ↗', 'روشن', 'خاموش'],
    'id': ['Aksesibilitas & Bahasa', '30 bahasa · Pembaca layar · WCAG 2.2 AAA', 'Lewati ke konten utama', 'Lewati ke navigasi', 'Aksesibilitas', 'Bahasa', 'Aksesibilitas', 'Pintasan', 'Bacakan halaman', 'Jeda', 'Berhenti', 'Atur ulang', 'Tutup', 'Cari 30 bahasa…', 'Terjemahkan seluruh halaman ↗', 'ON', 'OFF'],
    'nl': ['Toegankelijkheid & Taal', '30 talen · Schermlezer · WCAG 2.2 AAA', 'Ga naar hoofdinhoud', 'Ga naar navigatie', 'Toegankelijk', 'Talen', 'Toegankelijk', 'Sneltoetsen', 'Lees pagina voor', 'Pauze', 'Stop', 'Alles resetten', 'Sluiten', 'Filter 30 talen…', 'Volledige pagina vertalen ↗', 'AAN', 'UIT'],
    'he': ['נגישות ושפה', '30 שפות · קורא מסך · WCAG 2.2 AAA', 'דלג לתוכן הראשי', 'דלג לניווט', 'נגישות', 'שפות', 'נגישות', 'קיצורים', 'קריאת העמוד בקול', 'השהה', 'עצור', 'איפוס הכל', 'סגור', 'חפש ב-30 שפות…', 'תרגם את כל העמוד ↗', 'פעיל', 'כבוי'],
    'sv': ['Tillgänglighet & Språk', '30 språk · Skärmläsare · WCAG 2.2 AAA', 'Hoppa till huvudinnehåll', 'Hoppa till navigering', 'Tillgänglig', 'Språk', 'Tillgänglig', 'Genvägar', 'Läs upp sidan', 'Pausa', 'Stoppa', 'Återställ allt', 'Stäng', 'Filtrera 30 språk…', 'Översätt hela sidan ↗', 'PÅ', 'AV']
  };

  // Common site navigation & CTA phrase translations (lossless reversible DOM pass)
  var NAV_I18N = {
    'zh': { 'Home': '首页', 'Tools': '工具', 'Projects': '项目', 'Docs': '文档', 'About': '关于', 'Contact': '联系', 'Search': '搜索', 'Services': '服务', 'Builds': '作品', 'Builds / Tools': '作品/工具', 'Back': '返回', 'Close': '关闭', 'Menu': '菜单', 'Support': '支持', 'Privacy': '隐私', 'Open': '打开', 'Live': '在线' },
    'zh-TW': { 'Home': '首頁', 'Tools': '工具', 'Projects': '專案', 'Docs': '文件', 'About': '關於', 'Contact': '聯絡', 'Search': '搜尋', 'Services': '服務', 'Builds': '作品', 'Back': '返回', 'Close': '關閉', 'Menu': '選單', 'Support': '支援', 'Privacy': '隱私' },
    'es': { 'Home': 'Inicio', 'Tools': 'Herramientas', 'Projects': 'Proyectos', 'Docs': 'Documentación', 'About': 'Acerca de', 'Contact': 'Contacto', 'Search': 'Buscar', 'Services': 'Servicios', 'Builds': 'Proyectos', 'Back': 'Atrás', 'Close': 'Cerrar', 'Menu': 'Menú', 'Support': 'Apoyar', 'Privacy': 'Privacidad' },
    'hi': { 'Home': 'होम', 'Tools': 'टूल्स', 'Projects': 'प्रोजेक्ट्स', 'Docs': 'दस्तावेज़', 'About': 'परिचय', 'Contact': 'संपर्क', 'Search': 'खोजें', 'Services': 'सेवाएँ', 'Builds': 'निर्माण', 'Back': 'वापस', 'Close': 'बंद करें', 'Menu': 'मेनू', 'Support': 'सहयोग', 'Privacy': 'गोपनीयता' },
    'ar': { 'Home': 'الرئيسية', 'Tools': 'الأدوات', 'Projects': 'المشاريع', 'Docs': 'التوثيق', 'About': 'حول', 'Contact': 'تواصل', 'Search': 'بحث', 'Services': 'الخدمات', 'Builds': 'الأعمال', 'Back': 'رجوع', 'Close': 'إغلاق', 'Menu': 'القائمة', 'Support': 'دعم', 'Privacy': 'الخصوصية' },
    'bn': { 'Home': 'হোম', 'Tools': 'টুলস', 'Projects': 'প্রজেক্ট', 'Docs': 'ডক্স', 'About': 'সম্পর্কে', 'Contact': 'যোগাযোগ', 'Search': 'খুঁজুন', 'Services': 'সেবা', 'Menu': 'মেনু', 'Support': 'সহায়তা', 'Privacy': 'গোপনীয়তা' },
    'pt': { 'Home': 'Início', 'Tools': 'Ferramentas', 'Projects': 'Projetos', 'Docs': 'Documentação', 'About': 'Sobre', 'Contact': 'Contato', 'Search': 'Buscar', 'Services': 'Serviços', 'Builds': 'Projetos', 'Back': 'Voltar', 'Close': 'Fechar', 'Menu': 'Menu', 'Support': 'Apoiar', 'Privacy': 'Privacidade' },
    'ru': { 'Home': 'Главная', 'Tools': 'Инструменты', 'Projects': 'Проекты', 'Docs': 'Документация', 'About': 'О нас', 'Contact': 'Контакты', 'Search': 'Поиск', 'Services': 'Услуги', 'Builds': 'Сборки', 'Back': 'Назад', 'Close': 'Закрыть', 'Menu': 'Меню', 'Support': 'Поддержка', 'Privacy': 'Конфиденциальность' },
    'ja': { 'Home': 'ホーム', 'Tools': 'ツール', 'Projects': 'プロジェクト', 'Docs': 'ドキュメント', 'About': '概要', 'Contact': 'お問い合わせ', 'Search': '検索', 'Services': 'サービス', 'Builds': 'ビルド', 'Back': '戻る', 'Close': '閉じる', 'Menu': 'メニュー', 'Support': '支援', 'Privacy': 'プライバシー' },
    'pa': { 'Home': 'ਹੋਮ', 'Tools': 'ਟੂਲਜ਼', 'Projects': 'ਪ੍ਰੋਜੈਕਟ', 'Docs': 'ਦਸਤਾਵੇਜ਼', 'About': 'ਬਾਰੇ', 'Contact': 'ਸੰਪਰਕ', 'Search': 'ਖੋਜ', 'Services': 'ਸੇਵਾਵਾਂ', 'Menu': 'ਮੀਨੂ', 'Privacy': 'ਗੋਪਨੀਯਤਾ' },
    'de': { 'Home': 'Start', 'Tools': 'Werkzeuge', 'Projects': 'Projekte', 'Docs': 'Doku', 'About': 'Über', 'Contact': 'Kontakt', 'Search': 'Suche', 'Services': 'Leistungen', 'Builds': 'Projekte', 'Back': 'Zurück', 'Close': 'Schließen', 'Menu': 'Menü', 'Support': 'Support', 'Privacy': 'Datenschutz' },
    'jv': { 'Home': 'Beranda', 'Tools': 'Piranti', 'Projects': 'Proyek', 'Docs': 'Dhokumen', 'About': 'Babagan', 'Contact': 'Kontak', 'Search': 'Golek', 'Services': 'Layanan', 'Menu': 'Menu' },
    'ko': { 'Home': '홈', 'Tools': '도구', 'Projects': '프로젝트', 'Docs': '문서', 'About': '소개', 'Contact': '문의', 'Search': '검색', 'Services': '서비스', 'Builds': '빌드', 'Back': '뒤로', 'Close': '닫기', 'Menu': '메뉴', 'Support': '후원', 'Privacy': '개인정보' },
    'fr': { 'Home': 'Accueil', 'Tools': 'Outils', 'Projects': 'Projets', 'Docs': 'Docs', 'About': 'À propos', 'Contact': 'Contact', 'Search': 'Rechercher', 'Services': 'Services', 'Builds': 'Projets', 'Back': 'Retour', 'Close': 'Fermer', 'Menu': 'Menu', 'Support': 'Soutenir', 'Privacy': 'Confidentialité' },
    'te': { 'Home': 'హోమ్', 'Tools': 'టూల్స్', 'Projects': 'ప్రాజెక్ట్స్', 'Docs': 'డాక్స్', 'About': 'గురించి', 'Contact': 'సంప్రదించండి', 'Search': 'శోధించు', 'Services': 'సేవలు', 'Menu': 'మెనూ' },
    'vi': { 'Home': 'Trang chủ', 'Tools': 'Công cụ', 'Projects': 'Dự án', 'Docs': 'Tài liệu', 'About': 'Giới thiệu', 'Contact': 'Liên hệ', 'Search': 'Tìm kiếm', 'Services': 'Dịch vụ', 'Builds': 'Bản dựng', 'Back': 'Quay lại', 'Close': 'Đóng', 'Menu': 'Menu', 'Support': 'Ủng hộ', 'Privacy': 'Quyền riêng tư' },
    'mr': { 'Home': 'होम', 'Tools': 'साधने', 'Projects': 'प्रकल्प', 'Docs': 'दस्तऐवज', 'About': 'बद्दल', 'Contact': 'संपर्क', 'Search': 'शोधा', 'Services': 'सेवा', 'Menu': 'मेनू' },
    'ta': { 'Home': 'முகப்பு', 'Tools': 'கருவிகள்', 'Projects': 'திட்டங்கள்', 'Docs': 'ஆவணங்கள்', 'About': 'பற்றி', 'Contact': 'தொடர்பு', 'Search': 'தேடு', 'Services': 'சேவைகள்', 'Menu': 'பட்டியல்' },
    'tr': { 'Home': 'Ana Sayfa', 'Tools': 'Araçlar', 'Projects': 'Projeler', 'Docs': 'Belgeler', 'About': 'Hakkında', 'Contact': 'İletişim', 'Search': 'Ara', 'Services': 'Hizmetler', 'Builds': 'Projeler', 'Back': 'Geri', 'Close': 'Kapat', 'Menu': 'Menü', 'Support': 'Destek', 'Privacy': 'Gizlilik' },
    'ur': { 'Home': 'ہوم', 'Tools': 'ٹولز', 'Projects': 'منصوبے', 'Docs': 'دستاویزات', 'About': 'تعارف', 'Contact': 'رابطہ', 'Search': 'تلاش', 'Services': 'خدمات', 'Menu': 'مینو', 'Privacy': 'رازداری' },
    'it': { 'Home': 'Home', 'Tools': 'Strumenti', 'Projects': 'Progetti', 'Docs': 'Documenti', 'About': 'Info', 'Contact': 'Contatti', 'Search': 'Cerca', 'Services': 'Servizi', 'Builds': 'Progetti', 'Back': 'Indietro', 'Close': 'Chiudi', 'Menu': 'Menu', 'Support': 'Supporta', 'Privacy': 'Privacy' },
    'th': { 'Home': 'หน้าแรก', 'Tools': 'เครื่องมือ', 'Projects': 'โปรเจกต์', 'Docs': 'เอกสาร', 'About': 'เกี่ยวกับ', 'Contact': 'ติดต่อ', 'Search': 'ค้นหา', 'Services': 'บริการ', 'Menu': 'เมนู', 'Privacy': 'ความเป็นส่วนตัว' },
    'pl': { 'Home': 'Start', 'Tools': 'Narzędzia', 'Projects': 'Projekty', 'Docs': 'Dokumentacja', 'About': 'O nas', 'Contact': 'Kontakt', 'Search': 'Szukaj', 'Services': 'Usługi', 'Builds': 'Projekty', 'Back': 'Wstecz', 'Close': 'Zamknij', 'Menu': 'Menu', 'Support': 'Wsparcie', 'Privacy': 'Prywatność' },
    'uk': { 'Home': 'Головна', 'Tools': 'Інструменти', 'Projects': 'Проєкти', 'Docs': 'Документація', 'About': 'Про нас', 'Contact': 'Контакти', 'Search': 'Пошук', 'Services': 'Послуги', 'Builds': 'Проєкти', 'Back': 'Назад', 'Close': 'Закрити', 'Menu': 'Меню', 'Support': 'Підтримка', 'Privacy': 'Конфіденційність' },
    'fa': { 'Home': 'خانه', 'Tools': 'ابزارها', 'Projects': 'پروژه‌ها', 'Docs': 'مستندات', 'About': 'درباره', 'Contact': 'تماس', 'Search': 'جستجو', 'Services': 'خدمات', 'Menu': 'منو', 'Privacy': 'حریم خصوصی' },
    'id': { 'Home': 'Beranda', 'Tools': 'Alat', 'Projects': 'Proyek', 'Docs': 'Dokumen', 'About': 'Tentang', 'Contact': 'Kontak', 'Search': 'Cari', 'Services': 'Layanan', 'Builds': 'Proyek', 'Back': 'Kembali', 'Close': 'Tutup', 'Menu': 'Menu', 'Support': 'Dukung', 'Privacy': 'Privasi' },
    'nl': { 'Home': 'Home', 'Tools': 'Tools', 'Projects': 'Projecten', 'Docs': 'Docs', 'About': 'Over', 'Contact': 'Contact', 'Search': 'Zoeken', 'Services': 'Diensten', 'Builds': 'Projecten', 'Back': 'Terug', 'Close': 'Sluiten', 'Menu': 'Menu', 'Support': 'Steun', 'Privacy': 'Privacy' },
    'he': { 'Home': 'בית', 'Tools': 'כלים', 'Projects': 'פרויקטים', 'Docs': 'תיעוד', 'About': 'אודות', 'Contact': 'צור קשר', 'Search': 'חיפוש', 'Services': 'שירותים', 'Menu': 'תפריט', 'Privacy': 'פרטיות' },
    'sv': { 'Home': 'Hem', 'Tools': 'Verktyg', 'Projects': 'Projekt', 'Docs': 'Dokumentation', 'About': 'Om', 'Contact': 'Kontakt', 'Search': 'Sök', 'Services': 'Tjänster', 'Builds': 'Projekt', 'Back': 'Tillbaka', 'Close': 'Stäng', 'Menu': 'Meny', 'Support': 'Stöd', 'Privacy': 'Integritet' }
  };

  var DEFAULTS = {
    lang: 'en',
    scale: '100',
    contrast: 'default',
    cvd: 'none',
    spacing: 'default',
    dyslexia: false,
    ruler: false,
    links: false,
    focus: false,
    simplify: false,
    hideMedia: false,
    targets: false,
    cursor: false,
    motion: (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'reduce' : 'default',
    ttsRate: 1.0
  };

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return Object.assign({}, DEFAULTS, parsed);
      }
    } catch (_) {}
    return Object.assign({}, DEFAULTS);
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  var prefs = loadPrefs();
  var lastFocused = null;
  var activeTab = 'lang';
  var isSpeaking = false;
  var isPaused = false;
  var uiRoot = null;
  var drawerEl = null;
  var backdropEl = null;
  var fabEl = null;
  var liveEl = null;
  var rulerTop = null;
  var rulerBot = null;
  var rulerBand = null;

  function getLangMeta(code) {
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i][0] === code) return LANGS[i];
    }
    return LANGS[0];
  }

  function t(idx) {
    var arr = UI_I18N[prefs.lang] || UI_I18N.en;
    return arr[idx] !== undefined ? arr[idx] : UI_I18N.en[idx];
  }

  function announce(msg) {
    if (!liveEl) return;
    liveEl.textContent = '';
    setTimeout(function () {
      liveEl.textContent = msg;
    }, 40);
  }

  function applyDomPrefs() {
    var html = document.documentElement;
    var meta = getLangMeta(prefs.lang);
    html.setAttribute('lang', meta[0]);
    html.setAttribute('dir', meta[3]);
    html.setAttribute('data-ua11y-scale', prefs.scale);
    html.setAttribute('data-ua11y-contrast', prefs.contrast);
    html.setAttribute('data-ua11y-cvd', prefs.cvd);
    html.setAttribute('data-ua11y-spacing', prefs.spacing);
    html.setAttribute('data-ua11y-dyslexia', String(Boolean(prefs.dyslexia)));
    html.setAttribute('data-ua11y-ruler', String(Boolean(prefs.ruler)));
    html.setAttribute('data-ua11y-links', String(Boolean(prefs.links)));
    html.setAttribute('data-ua11y-focus', String(Boolean(prefs.focus)));
    html.setAttribute('data-ua11y-simplify', String(Boolean(prefs.simplify)));
    html.setAttribute('data-ua11y-hide-media', String(Boolean(prefs.hideMedia)));
    html.setAttribute('data-ua11y-targets', String(Boolean(prefs.targets)));
    html.setAttribute('data-ua11y-cursor', String(Boolean(prefs.cursor)));
    html.setAttribute('data-ua11y-motion', prefs.motion);
    savePrefs();
  }

  // Reversible nav/label translation pass across top-level nav & button elements
  function translateSiteChrome(langCode) {
    var dict = NAV_I18N[langCode] || {};
    var nodes = document.querySelectorAll('nav a, nav button, header a, header button, footer a');
    nodes.forEach(function (el) {
      if (el.closest('.ua11y-ui-root') || el.closest('.ua11y-skip-links')) return;
      if (el.children.length > 0 && el.querySelector('svg, img')) {
        // Handle simple icon + text leaf nodes
        el.childNodes.forEach(function (cn) {
          if (cn.nodeType === 3) {
            var orig = cn.__ua11yOrig;
            var cur = cn.nodeValue.trim();
            if (!orig && cur) { orig = cur; cn.__ua11yOrig = orig; }
            if (!orig) return;
            var next = (langCode !== 'en' && dict[orig]) ? dict[orig] : orig;
            if (cur !== next) cn.nodeValue = cn.nodeValue.replace(cur, next);
          }
        });
        return;
      }
      if (el.children.length > 0) return;
      var origTxt = el.getAttribute('data-ua11y-orig');
      var curTxt = el.textContent.trim();
      if (!origTxt && curTxt) {
        origTxt = curTxt;
        el.setAttribute('data-ua11y-orig', origTxt);
      }
      if (!origTxt) return;
      el.textContent = (langCode !== 'en' && dict[origTxt]) ? dict[origTxt] : origTxt;
    });
  }

  // Screen-reader & semantic landmark hygiene pass (safe, non-destructive)
  function runA11yHygiene() {
    var main = document.querySelector('main, [role="main"], #main-content');
    if (main && !main.id) main.id = 'main-content';
    if (main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    var rootMain = !main && document.querySelector('#root');
    if (rootMain && !rootMain.id) rootMain.id = 'main-content';

    var nav = document.querySelector('nav');
    if (nav && !nav.getAttribute('aria-label')) nav.setAttribute('aria-label', 'Primary navigation');

    var header = document.querySelector('header');
    if (header && !header.getAttribute('role')) header.setAttribute('role', 'banner');

    var footer = document.querySelector('footer');
    if (footer && !footer.getAttribute('role')) footer.setAttribute('role', 'contentinfo');

    // Mark decorative ASCII/braille art blocks aria-hidden so blind users don't hear dot codes
    document.querySelectorAll('pre').forEach(function (pre) {
      if (pre.getAttribute('aria-live') || pre.hasAttribute('data-keep-sr')) return;
      var txt = (pre.textContent || '').slice(0, 400);
      var brailleCount = (txt.match(/[\u2800-\u28FF]/g) || []).length;
      if (brailleCount >= 12) {
        pre.setAttribute('aria-hidden', 'true');
      }
    });

    // Give fallback aria-label to icon-only buttons from title if missing
    document.querySelectorAll('button, a').forEach(function (el) {
      if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return;
      var txt = (el.textContent || '').trim();
      if (!txt && el.getAttribute('title')) {
        el.setAttribute('aria-label', el.getAttribute('title'));
      }
    });
  }

  // Built-in Web Speech Read-Aloud Engine
  function pickVoice(ttsLang) {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var exact = voices.find(function (v) { return v.lang && v.lang.toLowerCase() === ttsLang.toLowerCase(); });
    if (exact) return exact;
    var base = ttsLang.split('-')[0].toLowerCase();
    return voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf(base) === 0; }) || null;
  }

  function getReadableText() {
    var sel = window.getSelection ? String(window.getSelection()).trim() : '';
    if (sel.length > 3) return sel.slice(0, 6000);
    var container = document.querySelector('main, [role="main"], article, #root') || document.body;
    var clone = container.cloneNode(true);
    clone.querySelectorAll('.ua11y-ui-root, .ua11y-skip-links, script, style, svg, canvas, pre[aria-hidden="true"], [aria-hidden="true"]').forEach(function (n) { n.remove(); });
    return (clone.innerText || clone.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 6000);
  }

  function stopSpeech() {
    if (!('speechSynthesis' in window)) return;
    try { window.speechSynthesis.cancel(); } catch (_) {}
    isSpeaking = false;
    isPaused = false;
    syncSpeechButtons();
  }

  function toggleReadAloud() {
    if (!('speechSynthesis' in window)) {
      announce('Speech synthesis is unavailable in this browser.');
      return;
    }
    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      isPaused = true;
      announce('Reading paused.');
      syncSpeechButtons();
      return;
    }
    if (isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      isPaused = false;
      announce('Reading resumed.');
      syncSpeechButtons();
      return;
    }
    var txt = getReadableText();
    if (!txt) {
      announce('No readable text found.');
      return;
    }
    stopSpeech();
    var meta = getLangMeta(prefs.lang);
    var u = new SpeechSynthesisUtterance(txt);
    u.lang = meta[4];
    u.rate = Number(prefs.ttsRate || 1.0);
    var v = pickVoice(meta[4]);
    if (v) u.voice = v;
    u.onend = function () { isSpeaking = false; isPaused = false; syncSpeechButtons(); announce('Finished reading.'); };
    u.onerror = function () { isSpeaking = false; isPaused = false; syncSpeechButtons(); };
    isSpeaking = true;
    isPaused = false;
    syncSpeechButtons();
    announce('Reading page aloud in ' + meta[2]);
    window.speechSynthesis.speak(u);
  }

  function syncSpeechButtons() {
    if (!drawerEl) return;
    var playBtn = drawerEl.querySelector('#ua11y-tts-play');
    if (playBtn) {
      playBtn.innerHTML = (isSpeaking && !isPaused) ? ('<span aria-hidden="true">⏸</span> ' + t(9)) : ('<span aria-hidden="true">▶</span> ' + t(8));
    }
  }

  function updateRuler(y) {
    if (!prefs.ruler || !rulerTop) return;
    var h = 76;
    var topY = Math.max(0, Math.min(window.innerHeight - h, y - h / 2));
    rulerTop.style.top = '0px';
    rulerTop.style.height = topY + 'px';
    rulerBand.style.top = topY + 'px';
    rulerBot.style.top = (topY + h) + 'px';
    rulerBot.style.height = Math.max(0, window.innerHeight - topY - h) + 'px';
  }

  function openDrawer() {
    lastFocused = document.activeElement;
    drawerEl.classList.add('open');
    backdropEl.classList.add('open');
    drawerEl.setAttribute('aria-hidden', 'false');
    fabEl.setAttribute('aria-expanded', 'true');
    setTimeout(function () {
      var closeBtn = drawerEl.querySelector('.ua11y-close');
      if (closeBtn) closeBtn.focus();
    }, 30);
    announce(t(0) + ' opened.');
  }

  function closeDrawer() {
    if (!drawerEl.classList.contains('open')) return;
    drawerEl.classList.remove('open');
    backdropEl.classList.remove('open');
    drawerEl.setAttribute('aria-hidden', 'true');
    fabEl.setAttribute('aria-expanded', 'false');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    } else if (fabEl) {
      fabEl.focus();
    }
    announce(t(0) + ' closed.');
  }

  function toggleDrawer() {
    if (drawerEl.classList.contains('open')) closeDrawer();
    else openDrawer();
  }

  function focusMain() {
    var main = document.querySelector('#main-content, main, [role="main"]') || document.querySelector('#root, body');
    if (main) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: false });
      main.scrollIntoView({ behavior: prefs.motion === 'reduce' ? 'auto' : 'smooth', block: 'start' });
      announce(t(2));
    }
  }

  function renderUI() {
    if (!uiRoot) return;
    var meta = getLangMeta(prefs.lang);
    var translateHref = 'https://translate.google.com/translate?sl=en&tl=' + encodeURIComponent(prefs.lang === 'en' ? 'es' : prefs.lang) + '&u=' + encodeURIComponent(window.location.href);

    fabEl.setAttribute('aria-label', t(0) + ' (Alt+A)');
    fabEl.querySelector('.ua11y-fab-label').textContent = t(4);
    fabEl.querySelector('.ua11y-fab-badge').textContent = meta[0].toUpperCase();

    var skipMain = document.getElementById('ua11y-skip-main');
    var skipNav = document.getElementById('ua11y-skip-nav');
    var skipOpen = document.getElementById('ua11y-skip-open');
    if (skipMain) skipMain.textContent = t(2);
    if (skipNav) skipNav.textContent = t(3);
    if (skipOpen) skipOpen.textContent = t(0);

    var langButtonsHtml = LANGS.map(function (l) {
      var pressed = l[0] === prefs.lang;
      return '<button type="button" class="ua11y-lang-btn" data-lang="' + l[0] + '" data-search="' + (l[1] + ' ' + l[2] + ' ' + l[0]).toLowerCase() + '" aria-pressed="' + pressed + '" lang="' + l[0] + '" dir="' + l[3] + '">' +
        '<strong>' + l[1] + '</strong><small>' + l[2] + '</small></button>';
    }).join('');

    function toggleRow(key, label) {
      var on = Boolean(prefs[key]);
      return '<button type="button" class="ua11y-toggle" data-toggle="' + key + '" aria-pressed="' + on + '">' +
        '<span>' + label + '</span>' +
        '<span class="ua11y-state-pill">' + (on ? t(15) : t(16)) + '</span></button>';
    }

    function segBtns(attr, val, options) {
      return options.map(function (o) {
        return '<button type="button" class="ua11y-chip" data-' + attr + '="' + o[0] + '" aria-pressed="' + (String(val) === String(o[0])) + '">' + o[1] + '</button>';
      }).join('');
    }

    drawerEl.innerHTML =
      '<div class="ua11y-head">' +
        '<div><h2 id="ua11y-heading" class="ua11y-title">' + t(0) + '</h2>' +
        '<p class="ua11y-subtitle">' + t(1) + '</p></div>' +
        '<button type="button" class="ua11y-close" id="ua11y-close-btn" aria-label="' + t(12) + '">×</button>' +
      '</div>' +
      '<div class="ua11y-tabs" role="tablist" aria-label="' + t(0) + '">' +
        '<button type="button" role="tab" class="ua11y-tab" data-tab="lang" aria-selected="' + (activeTab === 'lang') + '">' + t(5) + ' (30)</button>' +
        '<button type="button" role="tab" class="ua11y-tab" data-tab="access" aria-selected="' + (activeTab === 'access') + '">' + t(6) + '</button>' +
        '<button type="button" role="tab" class="ua11y-tab" data-tab="keys" aria-selected="' + (activeTab === 'keys') + '">' + t(7) + '</button>' +
      '</div>' +
      '<div class="ua11y-body">' +
        '<div class="ua11y-panel ' + (activeTab === 'lang' ? 'active' : '') + '" role="tabpanel">' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">' + t(5) + ' · LTR &amp; RTL</h3>' +
            '<label for="ua11y-lang-search" class="ua11y-sr-only">' + t(13) + '</label>' +
            '<input id="ua11y-lang-search" class="ua11y-input" type="search" placeholder="' + t(13) + '" autocomplete="off">' +
            '<div class="ua11y-lang-grid" id="ua11y-lang-grid">' + langButtonsHtml + '</div>' +
            '<div class="ua11y-btn-row" style="margin-top:12px;">' +
              '<a class="ua11y-action" href="' + translateHref + '" target="_blank" rel="noopener noreferrer">' + t(14) + '</a>' +
            '</div>' +
            '<p class="ua11y-note">Updates HTML <code>lang</code>, <code>dir</code> (RTL for Arabic, Urdu, Persian, Hebrew), UI controls, navigation, and screen-reader TTS voice locally with zero tracking scripts. Use the button above or your browser translator for full long-form docs.</p>' +
          '</div>' +
        '</div>' +
        '<div class="ua11y-panel ' + (activeTab === 'access' ? 'active' : '') + '" role="tabpanel">' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Screen Reader / Read Aloud</h3>' +
            '<div class="ua11y-btn-row">' +
              '<button type="button" class="ua11y-action" id="ua11y-tts-play"><span aria-hidden="true">▶</span> ' + t(8) + '</button>' +
              '<button type="button" class="ua11y-action secondary" id="ua11y-tts-stop"><span aria-hidden="true">■</span> ' + t(10) + '</button>' +
            '</div>' +
            '<label for="ua11y-rate" class="ua11y-note" style="display:flex;justify-content:space-between;margin-top:10px;"><span>Speed</span><strong id="ua11y-rate-val">' + Number(prefs.ttsRate).toFixed(1) + '×</strong></label>' +
            '<input id="ua11y-rate" class="ua11y-slider" type="range" min="0.7" max="2.0" step="0.1" value="' + prefs.ttsRate + '">' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Text Size (Zoom)</h3>' +
            '<div class="ua11y-seg">' + segBtns('scale', prefs.scale, [['90','90%'],['100','100%'],['115','115%'],['130','130%'],['150','150%'],['175','175%'],['200','200%']]) + '</div>' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Contrast (WCAG AAA)</h3>' +
            '<div class="ua11y-seg">' + segBtns('contrast', prefs.contrast, [['default','Default'],['high-dark','Dark AAA'],['high-light','Light AAA'],['invert','Invert']]) + '</div>' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Color-Blindness Filters (CVD)</h3>' +
            '<div class="ua11y-seg">' + segBtns('cvd', prefs.cvd, [['none','None'],['deuteranopia','Deuteranopia'],['protanopia','Protanopia'],['tritanopia','Tritanopia'],['mono','Mono']]) + '</div>' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Text Spacing (WCAG 1.4.12)</h3>' +
            '<div class="ua11y-seg">' + segBtns('spacing', prefs.spacing, [['default','Default'],['comfort','Comfort'],['wide','Wide']]) + '</div>' +
          '</div>' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Vision, Cognitive, Motion &amp; Motor</h3>' +
            '<div class="ua11y-toggle-list">' +
              toggleRow('dyslexia', 'Dyslexia-friendly font') +
              toggleRow('ruler', 'Reading ruler / focus mask') +
              toggleRow('focus', 'Enhanced focus rings') +
              toggleRow('links', 'Underline &amp; highlight links') +
              toggleRow('simplify', 'Simplified reading mode') +
              toggleRow('hideMedia', 'Hide images &amp; video') +
              toggleRow('targets', 'Large touch targets (48px+)') +
              toggleRow('cursor', 'Oversized high-contrast cursor') +
              '<button type="button" class="ua11y-toggle" data-motion="toggle" aria-pressed="' + (prefs.motion === 'reduce') + '">' +
                '<span>Reduce / stop motion</span>' +
                '<span class="ua11y-state-pill">' + (prefs.motion === 'reduce' ? t(15) : t(16)) + '</span></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ua11y-panel ' + (activeTab === 'keys' ? 'active' : '') + '" role="tabpanel">' +
          '<div class="ua11y-group">' +
            '<h3 class="ua11y-group-title">Keyboard &amp; Screen-Reader Shortcuts</h3>' +
            '<ul class="ua11y-shortcuts">' +
              '<li><span>Open / close this menu</span><span class="ua11y-kbd">Alt + A</span></li>' +
              '<li><span>Read page / pause aloud</span><span class="ua11y-kbd">Alt + R</span></li>' +
              '<li><span>Skip to main content</span><span class="ua11y-kbd">Alt + S</span></li>' +
              '<li><span>Close menu &amp; return focus</span><span class="ua11y-kbd">Esc</span></li>' +
              '<li><span>Move between controls</span><span class="ua11y-kbd">Tab / Shift+Tab</span></li>' +
            '</ul>' +
            '<p class="ua11y-note">Decorative Braille/ASCII/canvas backgrounds are hidden from screen readers automatically. Windows High Contrast (<code>forced-colors</code>), OS <code>prefers-reduced-motion</code>, and <code>prefers-contrast</code> are respected out of the box.</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ua11y-foot">' +
        '<button type="button" class="ua11y-action secondary" id="ua11y-reset-btn">' + t(11) + '</button>' +
        '<button type="button" class="ua11y-action" id="ua11y-done-btn">' + t(12) + '</button>' +
      '</div>';

    bindDrawerEvents();
    syncSpeechButtons();
  }

  function bindDrawerEvents() {
    var closeBtn = drawerEl.querySelector('#ua11y-close-btn');
    var doneBtn = drawerEl.querySelector('#ua11y-done-btn');
    var resetBtn = drawerEl.querySelector('#ua11y-reset-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (doneBtn) doneBtn.addEventListener('click', closeDrawer);
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        stopSpeech();
        prefs = Object.assign({}, DEFAULTS);
        applyDomPrefs();
        translateSiteChrome('en');
        renderUI();
        announce('All accessibility and language settings reset.');
      });
    }

    drawerEl.querySelectorAll('.ua11y-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeTab = tab.getAttribute('data-tab');
        renderUI();
        var next = drawerEl.querySelector('[data-tab="' + activeTab + '"]');
        if (next) next.focus();
      });
    });

    var searchIn = drawerEl.querySelector('#ua11y-lang-search');
    if (searchIn) {
      searchIn.addEventListener('input', function () {
        var q = searchIn.value.trim().toLowerCase();
        drawerEl.querySelectorAll('.ua11y-lang-btn').forEach(function (btn) {
          var hit = !q || btn.getAttribute('data-search').indexOf(q) >= 0;
          btn.style.display = hit ? 'flex' : 'none';
        });
      });
    }

    drawerEl.querySelectorAll('.ua11y-lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.lang = btn.getAttribute('data-lang');
        applyDomPrefs();
        translateSiteChrome(prefs.lang);
        var m = getLangMeta(prefs.lang);
        renderUI();
        announce('Language set to ' + m[2] + (m[3] === 'rtl' ? ' (right to left)' : ''));
      });
    });

    drawerEl.querySelectorAll('[data-scale]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.scale = btn.getAttribute('data-scale');
        applyDomPrefs();
        renderUI();
        announce('Text size set to ' + prefs.scale + ' percent.');
      });
    });
    drawerEl.querySelectorAll('[data-contrast]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.contrast = btn.getAttribute('data-contrast');
        applyDomPrefs();
        renderUI();
        announce('Contrast mode set to ' + prefs.contrast + '.');
      });
    });
    drawerEl.querySelectorAll('[data-cvd]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.cvd = btn.getAttribute('data-cvd');
        applyDomPrefs();
        renderUI();
        announce('Color vision filter set to ' + prefs.cvd + '.');
      });
    });
    drawerEl.querySelectorAll('[data-spacing]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        prefs.spacing = btn.getAttribute('data-spacing');
        applyDomPrefs();
        renderUI();
        announce('Text spacing set to ' + prefs.spacing + '.');
      });
    });
    drawerEl.querySelectorAll('[data-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-toggle');
        prefs[key] = !prefs[key];
        applyDomPrefs();
        renderUI();
        if (key === 'ruler' && prefs.ruler) updateRuler(window.innerHeight / 2);
        announce(key + ' ' + (prefs[key] ? 'enabled' : 'disabled'));
      });
    });
    var motionBtn = drawerEl.querySelector('[data-motion="toggle"]');
    if (motionBtn) {
      motionBtn.addEventListener('click', function () {
        prefs.motion = prefs.motion === 'reduce' ? 'default' : 'reduce';
        applyDomPrefs();
        renderUI();
        announce('Reduced motion ' + (prefs.motion === 'reduce' ? 'enabled' : 'disabled'));
      });
    }

    var ttsPlay = drawerEl.querySelector('#ua11y-tts-play');
    var ttsStop = drawerEl.querySelector('#ua11y-tts-stop');
    var rateIn = drawerEl.querySelector('#ua11y-rate');
    if (ttsPlay) ttsPlay.addEventListener('click', toggleReadAloud);
    if (ttsStop) ttsStop.addEventListener('click', function () { stopSpeech(); announce('Reading stopped.'); });
    if (rateIn) {
      rateIn.addEventListener('input', function () {
        prefs.ttsRate = Number(rateIn.value);
        var rv = drawerEl.querySelector('#ua11y-rate-val');
        if (rv) rv.textContent = prefs.ttsRate.toFixed(1) + '×';
        savePrefs();
      });
    }
  }

  function injectSvgFilters() {
    var div = document.createElement('div');
    div.className = 'ua11y-svg-defs';
    div.setAttribute('aria-hidden', 'true');
    div.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<filter id="ua11y-deuteranopia"><feColorMatrix type="matrix" values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0"/></filter>' +
          '<filter id="ua11y-protanopia"><feColorMatrix type="matrix" values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"/></filter>' +
          '<filter id="ua11y-tritanopia"><feColorMatrix type="matrix" values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"/></filter>' +
        '</defs>' +
      '</svg>';
    document.body.appendChild(div);
  }

  function mount() {
    applyDomPrefs();
    injectSvgFilters();

    // Skip links (first Tab stops)
    var skipWrap = document.createElement('div');
    skipWrap.className = 'ua11y-skip-links';
    skipWrap.setAttribute('role', 'navigation');
    skipWrap.setAttribute('aria-label', 'Skip links');
    skipWrap.innerHTML =
      '<a href="#main-content" class="ua11y-skip" id="ua11y-skip-main">' + t(2) + '</a>' +
      '<a href="#site-nav" class="ua11y-skip" id="ua11y-skip-nav">' + t(3) + '</a>' +
      '<button type="button" class="ua11y-skip" id="ua11y-skip-open">' + t(0) + '</button>';
    document.body.insertBefore(skipWrap, document.body.firstChild);

    document.getElementById('ua11y-skip-main').addEventListener('click', function (e) { e.preventDefault(); focusMain(); });
    document.getElementById('ua11y-skip-nav').addEventListener('click', function (e) {
      e.preventDefault();
      var nav = document.querySelector('nav, #site-nav');
      if (nav) { nav.setAttribute('tabindex', '-1'); nav.focus(); }
    });
    document.getElementById('ua11y-skip-open').addEventListener('click', openDrawer);

    // UI Root
    uiRoot = document.createElement('div');
    uiRoot.className = 'ua11y-ui-root';

    liveEl = document.createElement('div');
    liveEl.className = 'ua11y-sr-only';
    liveEl.setAttribute('aria-live', 'polite');
    liveEl.setAttribute('aria-atomic', 'true');
    uiRoot.appendChild(liveEl);

    fabEl = document.createElement('button');
    fabEl.type = 'button';
    fabEl.className = 'ua11y-fab';
    fabEl.setAttribute('aria-haspopup', 'dialog');
    fabEl.setAttribute('aria-expanded', 'false');
    fabEl.setAttribute('aria-controls', 'ua11y-drawer');
    fabEl.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10"/>' +
        '<path d="M2 12h20"/>' +
        '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>' +
      '</svg>' +
      '<span class="ua11y-fab-label">' + t(4) + '</span>' +
      '<span class="ua11y-fab-badge">EN</span>';
    fabEl.addEventListener('click', toggleDrawer);
    uiRoot.appendChild(fabEl);

    backdropEl = document.createElement('div');
    backdropEl.className = 'ua11y-backdrop';
    backdropEl.addEventListener('click', closeDrawer);
    uiRoot.appendChild(backdropEl);

    drawerEl = document.createElement('aside');
    drawerEl.id = 'ua11y-drawer';
    drawerEl.className = 'ua11y-drawer';
    drawerEl.setAttribute('role', 'dialog');
    drawerEl.setAttribute('aria-modal', 'true');
    drawerEl.setAttribute('aria-labelledby', 'ua11y-heading');
    drawerEl.setAttribute('aria-hidden', 'true');
    uiRoot.appendChild(drawerEl);

    // Reading ruler layers
    rulerTop = document.createElement('div');
    rulerTop.className = 'ua11y-ruler-top';
    rulerBand = document.createElement('div');
    rulerBand.className = 'ua11y-ruler-band';
    rulerBot = document.createElement('div');
    rulerBot.className = 'ua11y-ruler-bot';
    document.body.appendChild(rulerTop);
    document.body.appendChild(rulerBand);
    document.body.appendChild(rulerBot);

    document.body.appendChild(uiRoot);
    renderUI();
    runA11yHygiene();
    translateSiteChrome(prefs.lang);

    // Re-run hygiene safely after SPA hydration / route changes
    setTimeout(function () { runA11yHygiene(); translateSiteChrome(prefs.lang); }, 800);
    setTimeout(function () { runA11yHygiene(); translateSiteChrome(prefs.lang); }, 2200);

    document.addEventListener('pointermove', function (e) {
      if (prefs.ruler) updateRuler(e.clientY);
    }, { passive: true });

    document.addEventListener('focusin', function (e) {
      if (prefs.ruler && e.target && e.target.getBoundingClientRect) {
        var r = e.target.getBoundingClientRect();
        updateRuler(r.top + r.height / 2);
      }
    });

    // Global keyboard shortcuts + dialog focus trap
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawerEl.classList.contains('open')) {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        var k = e.key.toLowerCase();
        if (k === 'a') { e.preventDefault(); toggleDrawer(); return; }
        if (k === 'r') { e.preventDefault(); toggleReadAloud(); return; }
        if (k === 's') { e.preventDefault(); focusMain(); return; }
      }
      if (e.key === 'Tab' && drawerEl.classList.contains('open')) {
        var focusables = Array.prototype.slice.call(
          drawerEl.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter(function (el) { return el.offsetParent !== null && !el.disabled; });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
