/*
 * Unmask — guide chatbot. Points people to the right section of the site.
 *
 * It matches words against the lists below (English, Hindi, Hinglish). It is not an
 * AI model, makes no network requests and stores nothing: reloading erases the chat.
 */
(function (root) {
  'use strict';

  // ✏️ TOPICS: which words lead to which section. The highest score wins.
  // Latin words match from the start of a word, so "photo" also matches "photos".
  const TOPICS = {
    message: /\b(sms|messages?|msg|texts?\b|whats ?app|e-?mails?|links?|url|website|telegram|forward|sandesh)|संदेश|मैसेज|मेसेज|ईमेल|लिंक|व्हाट्सऐप|व्हाट्सएप|वेबसाइट/gi,
    identity: /\b(profiles?|accounts?\b|senders?|instagram|insta\b|facebook|linkedin|followers?|usernames?|handle|impersonat|officers?|kaun|who is|stranger)|प्रोफ़ाइल|प्रोफाइल|अकाउंट|इंस्टाग्राम|फ़ेसबुक|फेसबुक|कौन|अधिकारी|अफ़सर|अफसर/gi,
    image: /\b(images?|photos?|pictures?|pics?\b|screenshots?|jpe?g|png|edited|morphed|photoshop|tasveer|tasvir)|फ़ोटो|फोटो|तस्वीर|चित्र|स्क्रीनशॉट/gi,
    clip: /\b(audio|videos?|voice|recordings?|clips?\b|mp3|mp4|deep ?fakes?|awaa?z|calls?\b|called)|ऑडियो|वीडियो|आवाज़|आवाज|रिकॉर्डिंग|कॉल|डीपफेक/gi,
    safety: /\b(safe|safety|protect|prevent|avoid|before|after|steps?|help ?line|1930|complain|complaints?|report|police|cyber ?crime|cyber ?cell|tips?\b|otp|upi|fraud|scams?\b|thagi|dhokha|dhamki|threat\w*|arrest|asking for|wants?\b.{0,10}money|bachav|bacha?v|bachne|bache\b|shikayat|surakshit)|सुरक्षित|सुरक्षा|बचाव|बचें|बचने|शिकायत|पुलिस|हेल्पलाइन|साइबर|अपराध|कदम|ठगी|धोखा|धमकी|अरेस्ट|स्कैम/gi,
    lab: /\b(tests?|testing|rules?|accura\w*|experiments?|examples?|demo|challenge|lab\b)|परीक्षण|परखें|नियम|उदाहरण|प्रयोग/gi,
    about: /\b(how (does|do) (it|this|unmask|the (app|site|website|score))|how it works|scores?|scoring|privacy|private|upload|who made|creator|about (this|unmask)|what is (this|unmask)|is (this|it) ai|kaise kaam)|कैसे काम|स्कोर|निजता|प्राइवेसी|किसने बनाया/gi,
  };

  // ✏️ URGENT: something has already gone wrong. These always come before TOPICS.
  const URGENT = [
    ['crisis', /\b(kill (myself|me)|suicid\w*|end my life|want to die|hurt myself|harm myself|self.?harm|no reason to live|marna chaht\w*|mar jau\w*|jaan de d\w*|khudkushi)|आत्महत्या|ख़ुदकुशी|खुदकुशी|मरना चाहत|जान दे द|मर जाऊ/i],
    ['blackmail', /\b(blackmail\w*|sextort\w*|extort\w*|nudes?|(leak|viral|shar)\w* (my|meri) (\w+ )?(photo|pic|video)s?|(my|meri) (private|personal|nude) (photo|pic|video)s?|(photo|pic|video)s?\b.{0,20}\b(viral|leak\w*))|ब्लैकमेल|निजी (फ़ोटो|फोटो|तस्वीर|वीडियो)/i],
    ['money', /\b(lost|sent(?! me\b)|transferr?ed|paid|gave|stole|stolen|deducted|debited|took)\b.{0,40}\b(money|rs\.?|rupees?|rupaye|cash|savings|amount|upi|bank|\d{3,})|\b(money|amount|cash|rupees?|rs\.?)\b.{0,30}\b(gone|lost|stolen|deducted|debited|taken)|\b(been|was|got|i am|i'm) (scammed|cheated|defrauded|robbed)|\b(shared|gave|told)\b.{0,25}\b(otp|pin|cvv)|\b(paise|paisa|rupaye|rs)\b.{0,25}\b(kat|gaye?|gaya|chale|bhej|dub|nikal)|\b(thagi|dhokha|scam|fraud) ho ga|पैसे.{0,25}(गए|गये|कट|भेज|निकल|डूब)|पैसा.{0,25}(गया|कट|भेज|निकल)|(ठगी|धोखा|फ्रॉड|फ़्रॉड|स्कैम).{0,8}(हुई|हुआ|हो ग)|OTP.{0,12}(बता दिया|दे दिया)/i],
    ['hacked', /\b(hacked|hack ho|hijack\w*|locked out|can'?t log ?in|cannot log ?in|password (was |got )?(changed|stolen|leaked))|हैक|लॉगिन नहीं/i],
    ['clicked', /\b(clicked|opened|tapped|installed|downloaded|entered|typed|filled|shared|gave)\b.{0,40}\b(links?|apps?|apk|files?|passwords?|details|website|form|anydesk|teamviewer)|\b(link|app|apk|file)\b.{0,15}\b(click|open|install|download) (kar|ho)|लिंक.{0,12}(क्लिक|खोल)|ऐप.{0,12}(इंस्टॉल|डाउनलोड)/i],
    ['phone', /\b(lost|stolen|stole|missing)\b.{0,15}\b(phone|mobile|sim)|\b(phone|mobile|sim)\b.{0,15}\b(lost|stolen|missing|chori|kho|swap)|\b(no|lost) (network|signal)|(फ़ोन|फोन|मोबाइल|सिम).{0,12}(खो|चोरी|गुम)|नेटवर्क.{0,8}(चला गया|नहीं)/i],
  ];
  const NO_LOSS = /\b(not|never|haven'?t|didn'?t|did not|hasn'?t|no)\b.{0,12}\b(lost|lose|sent|send|paid|pay|gave|give|share\w*|money)|\b(paise|paisa)\b.{0,12}\b(nahi|nahin)|पैसे नहीं/i;
  const GREETING = /^\s*(hi+|hello|hey|hii+|namaste|namaskar|नमस्ते|नमस्कार|हैलो|हेलो)\b|^\s*(नमस्ते|नमस्कार|हैलो|हेलो)/i;
  const THANKS = /\b(thanks?|thank you|thx|shukriya|dhanyavaa?d)|धन्यवाद|शुक्रिया/i;
  const LANGUAGE = /\b(hindi|english)\b|हिंदी|हिन्दी|अंग्रेज़ी|अंग्रेजी|इंग्लिश/i;

  /**
   * Decide what a typed line is about.
   * Returns { reply, tabs, call, check, lang } where `reply` is a key of TEXT below.
   */
  function route(text, engine) {
    const s = String(text).trim();
    const out = { reply: 'unknown', tabs: [], call: false, check: false, lang: null };
    // A pasted message: it has a link, or the site's own rules already flag it.
    const isQuestion = s.length < 70 && /(\?|？)\s*$|^(how|what|where|can|is|which|why|kaise|kya|कैसे|क्या|कहाँ)\b/i.test(s);
    out.check = s.length > 20 && !isQuestion &&
      (/https?:\/\/|www\.|\b[\w-]+\.(com|in|top|xyz|net|org|info|example)\/?/i.test(s) || engine.analyzeMessage(s).risk >= 40);

    const urgent = URGENT.find(([name, re]) => re.test(s) && !(name === 'money' && NO_LOSS.test(s)));
    if (urgent) {
      out.reply = urgent[0]; out.tabs = ['safety']; out.call = urgent[0] === 'money';
      if (urgent[0] === 'crisis') { out.tabs = []; out.check = false; }
      return out;
    }
    if (out.check) { out.reply = 'pasted'; return out; }
    if (LANGUAGE.test(s) && s.length < 40) {
      out.lang = /english|अंग्रे|इंग्लिश/i.test(s) ? 'en' : 'hi'; out.reply = 'language';
      return out;
    }
    const scored = Object.entries(TOPICS)
      .map(([tab, re]) => [tab, new Set((s.match(re) || []).map(w => w.toLowerCase())).size])
      .filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    if (scored.length) {
      const best = scored.filter(x => x[1] === scored[0][1]).slice(0, 3).map(x => x[0]);
      out.tabs = best; out.reply = best.length === 1 ? best[0] : 'several';
      return out;
    }
    if (THANKS.test(s)) out.reply = 'thanks';
    else if (GREETING.test(s)) out.reply = 'hello';
    if (out.reply !== 'thanks') out.tabs = ['message', 'identity', 'image', 'clip', 'safety'];
    return out;
  }

  // ✏️ TEXT: everything the chatbot says.
  const TEXT = {
    en: {
      open: 'Need help?', title: 'Unmask guide', close: 'Close chat', clear: 'Clear chat', send: 'Send',
      placeholder: 'Type your question', label: 'Your question', you: 'You',
      note: 'Runs in your browser. Word matching, not AI.',
      hello: 'Hi! Tell me what you want to check or what happened, and I will take you to the right place.',
      message: 'You can paste an SMS, WhatsApp message, email or link and see its warning signs.',
      identity: 'Enter what you know about the person or account, and I will show what looks suspicious.',
      image: 'Upload the picture to look for traces of editing.',
      clip: 'Load the recording and type what was said. The words are checked for scam signs. It cannot tell whether a voice or face is fake.',
      safety: 'Here are the steps to take before and after a cyber crime, with the official helpline and websites.',
      lab: 'You can run the rules on ready-made examples and see what they catch and miss.',
      about: 'This page explains how the checks and scores work.',
      several: 'This could fit more than one section. Which one do you need?',
      pasted: 'This looks like a message you received. I can check it for warning signs.',
      money: 'If money has gone, call 1930 now, then tell your bank. The full steps are here.',
      hacked: 'Recover the account through its official page and sign out all devices. If you have lost money too, call 1930. The full steps are here.',
      phone: 'Ask your mobile operator to block the SIM and tell your bank. The full steps are here.',
      blackmail: 'Do not pay, and keep the evidence. This is not your fault. Tell someone you trust. If you are in immediate danger, call 112. The reporting steps are here.',
      clicked: 'Do not enter anything more. Change any password you typed and remove any app you installed. If you gave bank details or an OTP, tell your bank and call 1930 now. The full steps are here.',
      crisis: 'I am a simple guide and cannot give the help you deserve, but people can, right now. Call Tele MANAS on 14416, free and open day and night. If you are in immediate danger, call 112. Please also tell someone you trust. Whatever happened online can be dealt with, and you do not have to face it alone.',
      language: 'Done. The site is now in English.',
      thanks: 'You are welcome. Stay alert!',
      unknown: 'I did not understand that. Pick a section, or try words like “message”, “photo” or “lost money”.',
      call: 'Call 1930', support: 'Call 14416', check: 'Check this message',
    },
    hi: {
      open: 'मदद चाहिए?', title: 'Unmask गाइड', close: 'चैट बंद करें', clear: 'चैट मिटाएँ', send: 'भेजें',
      placeholder: 'अपना सवाल लिखें', label: 'आपका सवाल', you: 'आप',
      note: 'आपके ब्राउज़र में चलता है। शब्दों का मिलान, AI नहीं।',
      hello: 'नमस्ते! बताइए कि आप क्या जाँचना चाहते हैं या क्या हुआ है। मैं आपको सही जगह ले जाऊँगा।',
      message: 'यहाँ SMS, WhatsApp मैसेज, ईमेल या लिंक पेस्ट करके खतरे के संकेत देख सकते हैं।',
      identity: 'उस व्यक्ति या अकाउंट की जानकारी भरें। यहाँ दिखेगा कि क्या संदिग्ध है।',
      image: 'एडिटिंग के निशान देखने के लिए फ़ोटो अपलोड करें।',
      clip: 'रिकॉर्डिंग चुनें और उसमें कही गई बात लिखें। शब्दों में ठगी के संकेत जाँचे जाते हैं। आवाज़ या चेहरा नकली है या नहीं, यह पता नहीं चल सकता।',
      safety: 'साइबर अपराध से पहले और बाद के कदम, आधिकारिक हेल्पलाइन और वेबसाइट यहाँ हैं।',
      lab: 'यहाँ तैयार उदाहरणों पर नियम चलाकर देखें कि वे क्या पकड़ते हैं और क्या छूट जाता है।',
      about: 'यहाँ बताया गया है कि जाँच और स्कोर कैसे काम करते हैं।',
      several: 'यह एक से ज़्यादा हिस्सों से जुड़ा हो सकता है। आपको कौन सा चाहिए?',
      pasted: 'यह आपको मिला कोई मैसेज लगता है। मैं इसमें खतरे के संकेत जाँच सकता हूँ।',
      money: 'पैसे गए हों तो अभी 1930 पर कॉल करें, फिर बैंक को बताएँ। पूरे कदम यहाँ हैं।',
      hacked: 'आधिकारिक पेज से अकाउंट वापस पाएँ और सभी डिवाइस साइन आउट करें। पैसे भी गए हों तो 1930 पर कॉल करें। पूरे कदम यहाँ हैं।',
      phone: 'मोबाइल कंपनी से सिम ब्लॉक करवाएँ और बैंक को बताएँ। पूरे कदम यहाँ हैं।',
      blackmail: 'पैसे न दें और सबूत रखें। इसमें आपकी गलती नहीं है। किसी भरोसेमंद व्यक्ति को बताएँ। तुरंत ख़तरा हो तो 112 पर कॉल करें। शिकायत के कदम यहाँ हैं।',
      clicked: 'अब और कुछ न भरें। जो पासवर्ड डाला हो उसे बदलें और इंस्टॉल किया ऐप हटाएँ। बैंक की जानकारी या OTP दिया हो तो अभी बैंक को बताएँ और 1930 पर कॉल करें। पूरे कदम यहाँ हैं।',
      crisis: 'मैं एक साधारण गाइड हूँ और वह मदद नहीं दे सकता जो आपको मिलनी चाहिए, पर लोग अभी मदद कर सकते हैं। टेली मानस को 14416 पर कॉल करें। यह मुफ़्त है और दिन-रात चालू है। तुरंत ख़तरा हो तो 112 पर कॉल करें। किसी भरोसेमंद व्यक्ति को भी बताएँ। ऑनलाइन जो भी हुआ, उसका हल निकल सकता है और आप अकेले नहीं हैं।',
      language: 'हो गया। साइट अब हिंदी में है।',
      thanks: 'आपका स्वागत है। सतर्क रहें!',
      unknown: 'मैं यह समझ नहीं पाया। कोई हिस्सा चुनें, या “मैसेज”, “फ़ोटो” या “पैसे चले गए” जैसे शब्द लिखें।',
      call: '1930 पर कॉल करें', support: '14416 पर कॉल करें', check: 'यह मैसेज जाँचें',
    },
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = { route, TEXT }; return; }

  // ---------- interface ----------
  const engine = root.UnmaskEngine, i18n = root.UnmaskI18N;
  const w = key => TEXT[i18n.lang][key];
  function make(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text; // textContent, so typed text can never run as code
    if (tag === 'button') el.type = 'button';
    return el;
  }

  const box = make('div', 'chat');
  const opener = make('button', 'chat-open'); opener.setAttribute('aria-expanded', 'false'); opener.setAttribute('aria-controls', 'chat-panel');
  const panel = make('section', 'chat-panel'); panel.id = 'chat-panel'; panel.hidden = true;
  const head = make('header', 'chat-head'), title = make('h2'), clear = make('button', 'chat-clear'), close = make('button', 'chat-close', '×');
  const log = make('div', 'chat-log'); log.setAttribute('role', 'log'); log.tabIndex = 0;
  const form = make('form', 'chat-form'), input = make('input'), send = make('button', 'primary');
  const note = make('p', 'chat-note');
  input.maxLength = 6000; input.autocomplete = 'off'; send.type = 'submit';
  head.append(title, clear, close); form.append(input, send);
  panel.append(head, log, form, note); box.append(panel, opener); document.body.append(box);

  let used = false;

  function labels() {
    opener.textContent = '💬 ' + w('open'); title.textContent = w('title'); clear.textContent = w('clear');
    close.setAttribute('aria-label', w('close')); send.textContent = w('send'); note.textContent = w('note');
    input.placeholder = w('placeholder'); input.setAttribute('aria-label', w('label'));
    panel.setAttribute('aria-label', w('title')); log.setAttribute('aria-label', w('title'));
  }

  function toggle(show, focusOpener = true) {
    panel.hidden = !show; opener.hidden = show; opener.setAttribute('aria-expanded', show);
    if (show) { log.scrollTop = log.scrollHeight; input.focus(); } else if (focusOpener) opener.focus();
  }

  function goTo(tab) {
    toggle(false, false);
    document.getElementById('tab-' + tab).click(); // reuse the site's own navigation
    if (innerWidth <= 820) document.getElementById('panel-' + tab).scrollIntoView();
  }

  function checkMessage(text) {
    goTo('message');
    document.getElementById('msg-text').value = text;
    document.getElementById('msg-run').click();
    if (innerWidth <= 1100) document.getElementById('msg-out').scrollIntoView();
  }

  function say(answer, text) {
    const item = make('div', 'chat-bot'); item.append(make('p', '', w(answer.reply)));
    const actions = make('div', 'chat-actions');
    if (answer.call) { const a = make('a', 'chat-call', w('call')); a.href = 'tel:1930'; actions.append(a); }
    if (answer.reply === 'crisis') { const a = make('a', 'chat-call', w('support')); a.href = 'tel:14416'; actions.append(a); }
    if (answer.check) { const b = make('button', 'chip', w('check')); b.onclick = () => checkMessage(text); actions.append(b); }
    for (const tab of answer.tabs) {
      // Same icon and wording as the menu, so the two always match.
      const b = make('button', 'chip', document.getElementById('tab-' + tab).textContent.trim().replace(/^(\S+?\uFE0F?)(?=[A-Za-z\u0900-\u097F])/u, '$1 '));
      b.onclick = () => goTo(tab); actions.append(b);
    }
    if (actions.childElementCount) item.append(actions);
    log.append(item);
    log.scrollTop = log.scrollHeight;
  }

  function reset() { used = false; log.textContent = ''; say(route('hello', engine), ''); }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = ''; used = true;
    const mine = make('p', 'chat-me', text); mine.prepend(make('span', 'sr', w('you') + ': ')); log.append(mine);
    const answer = route(text, engine);
    if (answer.lang) document.querySelector(`.lang-btn[data-lang="${answer.lang}"]`).click();
    say(answer, text);
  });
  opener.addEventListener('click', () => toggle(true));
  close.addEventListener('click', () => toggle(false));
  clear.addEventListener('click', () => { reset(); input.focus(); });
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  // app.js updates the page first, because its listeners were added first.
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => { labels(); if (!used) reset(); }));

  labels(); reset();
})(typeof window !== 'undefined' ? window : globalThis);
