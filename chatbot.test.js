// Run: node --test chatbot.test.js
const test = require('node:test'); const assert = require('node:assert');
const { route, TEXT } = require('./chatbot.js'); const E = require('./engine.js'); const S = require('./samples.js');

// [what someone types, expected reply, section that must be offered]
const cases = [
  ['is this sms real?', 'message', 'message'], ['I got a strange link', 'message', 'message'], ['mujhe ek whatsapp aaya hai', 'message', 'message'], ['यह मैसेज असली है?', 'message', 'message'],
  ['check instagram profile', 'identity', 'identity'], ['is this account fake', 'identity', 'identity'], ['यह प्रोफ़ाइल नकली है क्या', 'identity', 'identity'],
  ['is this photo edited?', 'image', 'image'], ['photo check karna hai', 'image', 'image'], ['तस्वीर जाँचनी है', 'image', 'image'],
  ['i have a voice recording', 'clip', 'clip'], ['someone called me', 'clip', 'clip'], ['वीडियो जाँचें', 'clip', 'clip'],
  ['how to stay safe', 'safety', 'safety'], ['where do i complain', 'safety', 'safety'], ['साइबर अपराध से बचाव', 'safety', 'safety'], ['shikayat kaise kare', 'safety', 'safety'],
  ['show me accuracy', 'lab', 'lab'], ['how does it work', 'about', 'about'], ['how is the score calculated', 'about', 'about'],
  ['i lost money', 'money', 'safety'], ['I sent 5000 rupees to a scammer', 'money', 'safety'], ['mere paise kat gaye', 'money', 'safety'], ['मेरे पैसे चले गए', 'money', 'safety'], ['i was scammed', 'money', 'safety'], ['I shared my OTP', 'money', 'safety'],
  ['my instagram got hacked', 'hacked', 'safety'], ['मेरा अकाउंट हैक हो गया', 'hacked', 'safety'], ['my phone was stolen', 'phone', 'safety'], ['mera phone chori ho gaya', 'phone', 'safety'],
  ['I clicked on a phishing link and entered my password', 'clicked', 'safety'], ['maine link open kar diya', 'clicked', 'safety'],
  ['photo viral karne ki dhamki', 'blackmail', 'safety'], ['unknown number asked for otp', 'safety', 'safety'], ['digital arrest', 'safety', 'safety'],
  ['someone is blackmailing me with photos', 'blackmail', 'safety'], ['hello', 'hello', 'message'], ['नमस्ते', 'hello', 'message'], ['asdf qwer', 'unknown', 'message'],
];
for (const [text, reply, tab] of cases) test(`chatbot: ${text}`, () => {
  const r = route(text, E); assert.equal(r.reply, reply); assert.ok(r.tabs.includes(tab));
});
test('only lost money shows the call button', () => {
  assert.ok(route('i lost money', E).call); assert.ok(!route('is this sms real?', E).call);
});
test('money that is safe is not treated as lost', () => {
  for (const s of ['I have not lost any money', 'he sent me a message asking for money', 'paise nahi gaye']) assert.ok(!route(s, E).call, s);
});
test('someone in distress gets people to call, not a menu', () => {
  for (const s of ['they are blackmailing me and I want to die', 'मैं मरना चाहता हूँ']) { const r = route(s, E); assert.equal(r.reply, 'crisis'); assert.equal(r.tabs.length, 0); }
});
test('a pasted scam message can be checked', () => {
  for (const m of S.messages.filter(m => !m.id.startsWith('genuine'))) assert.ok(route(m.text, E).check, m.title);
});
test('unclear questions offer a choice', () => assert.deepEqual(route('photo in an email', E).tabs.sort(), ['image', 'message']));
test('language can be switched', () => { assert.equal(route('hindi me batao', E).lang, 'hi'); assert.equal(route('switch to english', E).lang, 'en'); });
test('every reply exists in both languages', () => assert.deepEqual(Object.keys(TEXT.en), Object.keys(TEXT.hi)));
