/* 애착유형 한 장 — 다국어(KO · EN · JA · 中文) 공통 모듈
 *
 * - 개인정보 처리방침의 "로컬 저장소(localStorage·sessionStorage) 미사용"과 충돌하지 않도록
 *   선택 언어를 저장하지 않는다. URL ?lang=en|ja|zh|ko → 없으면 'ko'(메모리 상태로만 전환).
 * - 정적 문구: HTML 에 data-i18n(텍스트) / data-i18n-html(HTML) /
 *   data-i18n-aria-label·content·alt·title(속성) 을 붙이면 apply() 가 바꾼다.
 *   한국어 원문은 첫 적용 때 요소에 기억해 두었다가 되돌린다.
 * - 동적 문구: AttachmentI18n.t(key, vars, fallback) — 사전에 없으면 fallback(한국어 원문).
 * - 문항·유형 사전은 i18n-content.js 가 AttachmentI18n.addDict({en:{...},ja:{...},zh:{...}}) 로 합친다.
 * - 언어 막대: [data-lang-bar] 요소에 KO · EN · JA · 中 버튼을 채운다.
 * - 언어 전환 시 document.documentElement.lang 갱신, 'attachment:langchange' 이벤트.
 */
(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ja', 'zh'];
  var SHORT = { ko: 'KO', en: 'EN', ja: 'JA', zh: '中' };
  var HTML_LANG = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-CN' };

  var DICT = { ko: {}, en: {}, ja: {}, zh: {} };
  var current = 'ko';
  var listeners = [];
  var inited = false;

  /* ---------- 사전 ---------- */

  function normCode(c) {
    c = String(c || '').toLowerCase().replace(/_/g, '-');
    if (c === 'zh' || c === 'zh-cn' || c === 'zh-hans' || c === 'zh-sg' || c === 'cn' || c === 'zh-tw' || c === 'zh-hant') return 'zh';
    if (c === 'ko' || c === 'kr' || c === 'ko-kr') return 'ko';
    if (c === 'en' || c === 'en-us' || c === 'en-gb') return 'en';
    if (c === 'ja' || c === 'jp' || c === 'ja-jp') return 'ja';
    return '';
  }

  function lookup(lang, key) {
    var node = DICT[lang];
    if (node == null) return undefined;
    var remaining = String(key);
    while (node && typeof node === 'object') {
      if (typeof node[remaining] === 'string') return node[remaining];
      var i = remaining.indexOf('.');
      if (i === -1) break;
      node = node[remaining.slice(0, i)];
      remaining = remaining.slice(i + 1);
    }
    return typeof node === 'string' ? node : undefined;
  }

  function merge(dst, src) {
    for (var k in src) {
      if (!Object.prototype.hasOwnProperty.call(src, k)) continue;
      if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k])) {
        if (!dst[k] || typeof dst[k] !== 'object') dst[k] = {};
        merge(dst[k], src[k]);
      } else {
        dst[k] = src[k];
      }
    }
  }

  function addDict(obj) {
    if (!obj) return;
    for (var i = 0; i < LANGS.length; i++) {
      var l = LANGS[i];
      if (obj[l]) merge(DICT[l], obj[l]);
    }
    if (inited) {
      try { apply(document); syncBars(); } catch (e) {}
    }
  }

  /* ---------- 번역 ---------- */

  function t(key, vars, fallback) {
    var s = lookup(current, key);
    if (s === undefined) s = (fallback !== undefined ? fallback : key);
    if (vars && typeof s === 'string') {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return (vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : m;
      });
    }
    return s;
  }

  /* 현재 언어의 번역이 있으면 번역, 없으면 undefined */
  function tr(key) {
    return lookup(current, key);
  }

  /* ---------- 정적 DOM 적용 ---------- */

  function apply(root) {
    root = root || document;
    if (!root.querySelectorAll) return;
    var all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!el.attributes) continue;
      for (var a = 0; a < el.attributes.length; a++) {
        var name = el.attributes[a].name;
        if (name.indexOf('data-i18n') !== 0) continue;
        var key = el.attributes[a].value;
        var v = lookup(current, key);
        if (name === 'data-i18n') {
          if (el.__i18nKoText === undefined) el.__i18nKoText = el.textContent;
          el.textContent = (v !== undefined) ? v : el.__i18nKoText;
        } else if (name === 'data-i18n-html') {
          if (el.__i18nKoHtml === undefined) el.__i18nKoHtml = el.innerHTML;
          el.innerHTML = (v !== undefined) ? v : el.__i18nKoHtml;
        } else {
          var attr = name.slice(10); // 'aria-label' | 'content' | 'alt' | 'title' ... (data-i18n-aria-label → 아님)
          if (attr.charAt(0) === '-') attr = attr.slice(1);
          if (!el.__i18nAttrKo) el.__i18nAttrKo = {};
          if (el.__i18nAttrKo[attr] === undefined) el.__i18nAttrKo[attr] = el.getAttribute(attr) || '';
          el.setAttribute(attr, (v !== undefined) ? v : el.__i18nAttrKo[attr]);
        }
      }
    }
  }

  /* ---------- 언어 막대 ---------- */

  function buildBars() {
    var hosts = document.querySelectorAll('[data-lang-bar]');
    for (var h = 0; h < hosts.length; h++) {
      var host = hosts[h];
      if (host.getAttribute('data-lang-built') === '1') continue;
      host.setAttribute('data-lang-built', '1');
      host.innerHTML = '';
      host.classList.add('lang-bar');
      host.setAttribute('role', 'group');
      for (var i = 0; i < LANGS.length; i++) {
        (function (code) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'lang-bar__btn';
          b.setAttribute('data-lang-code', code);
          b.setAttribute('lang', HTML_LANG[code]);
          b.textContent = SHORT[code];
          b.addEventListener('click', function () { setLang(code, { user: true }); });
          host.appendChild(b);
        })(LANGS[i]);
      }
    }
    syncBars();
  }

  function syncBars() {
    var hosts = document.querySelectorAll('[data-lang-bar]');
    for (var h = 0; h < hosts.length; h++) {
      var host = hosts[h];
      host.setAttribute('aria-label', t('lang.label', null, '언어'));
      var btns = host.querySelectorAll('.lang-bar__btn');
      for (var i = 0; i < btns.length; i++) {
        var code = btns[i].getAttribute('data-lang-code');
        var on = code === current;
        btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        btns[i].classList.toggle('is-active', on);
        var label = t('lang.name.' + code, null, code);
        btns[i].setAttribute('aria-label', label);
        btns[i].title = label;
      }
    }
  }

  /* ---------- URL 동기화 (?lang= 만 바꾸고 나머지 쿼리·#해시는 그대로) ---------- */

  function syncUrl(code) {
    try {
      var p = new URLSearchParams(location.search);
      if (code === 'ko') p.delete('lang'); else p.set('lang', code);
      var q = p.toString();
      var url = location.pathname + (q ? '?' + q : '') + (location.hash || '');
      history.replaceState(history.state, '', url);
    } catch (e) {}
  }

  /* ---------- 언어 바꾸기 ---------- */

  function setLang(code, opts) {
    opts = opts || {};
    code = normCode(code);
    if (!code) return;
    var prev = current;
    var changed = code !== prev;
    current = code;
    if (opts.url !== false) syncUrl(code);
    var root = document.documentElement;
    root.lang = HTML_LANG[code];
    root.setAttribute('data-lang', code);
    apply(document);
    syncBars();
    if (changed) {
      for (var i = 0; i < listeners.length; i++) {
        try { listeners[i](code, prev); } catch (e) {}
      }
      try { document.dispatchEvent(new CustomEvent('attachment:langchange', { detail: { lang: code, prev: prev } })); } catch (e) {}
    }
  }

  function onChange(fn) {
    if (typeof fn === 'function' && listeners.indexOf(fn) === -1) listeners.push(fn);
  }

  /* ---------- 시작 ---------- */

  function init() {
    if (inited) return;
    inited = true;
    var qLang = '';
    try { qLang = normCode(new URLSearchParams(location.search).get('lang')); } catch (e) {}
    current = qLang || 'ko';
    var root = document.documentElement;
    root.lang = HTML_LANG[current];
    root.setAttribute('data-lang', current);
    buildBars();
    apply(document);
  }

  window.AttachmentI18n = {
    LANGS: LANGS,
    SHORT: SHORT,
    HTML_LANG: HTML_LANG,
    getLang: function () { return current; },
    normCode: normCode,
    t: t,
    tr: tr,
    has: function (key) { return lookup(current, key) !== undefined; },
    addDict: addDict,
    apply: apply,
    setLang: setLang,
    onChange: onChange,
    refreshBars: syncBars
  };

  /* ---------- 기본 사전 (화면 문구) ---------- */

  addDict({
    en: {
      meta: {
        title: 'Attachment One Sheet — My Relationships Through Anxiety and Avoidance',
        desc: 'A free 24-question attachment type test that takes about 3–4 minutes. Look at yourself in close relationships through two axes—anxiety and avoidance—and get your attachment type (Secure, Anxious, Avoidant, Fearful), a two-axis graph, and a card to save. Your answers stay on your device.',
        ogtitle: 'Attachment One Sheet — My Relationships Through Anxiety and Avoidance',
        ogdesc: 'A free 24-question attachment type test that takes about 3–4 minutes. Look back on yourself through two axes, anxiety and avoidance, and get your own attachment sheet.',
        ogalt: 'Attachment One Sheet — My Relationships Through Anxiety and Avoidance, a free 24-question test',
        twittertitle: 'Attachment One Sheet — My Relationships Through Anxiety and Avoidance',
        twitterdesc: 'A free 24-question attachment type test that takes about 3–4 minutes. Look back on yourself through anxiety and avoidance.'
      },
      skip: 'Skip to content',
      brand: { aria: 'Attachment One Sheet — home', name: 'Attachment One Sheet' },
      nav: { aria: 'Main menu', about: 'What is attachment?', types: 'Four types', faq: 'FAQ', start: 'Start test' },
      lang: {
        label: 'Language',
        name: { ko: '한국어 (Korean)', en: 'English', ja: '日本語 (Japanese)', zh: '中文 (Chinese)' }
      },
      home: { aria: 'About Attachment One Sheet' },
      hero: {
        eyebrow: 'Free relationship test · 24 questions · about 3–4 min',
        title: 'Attachment One Sheet',
        sub: 'My relationships through anxiety and avoidance',
        lead: 'With the people close to me, how <strong>close</strong> do I get, and how much <strong>distance</strong> do I keep? Look at your recent self through 24 sentences on two axes—anxiety and avoidance—and get your attachment type and two-axis graph in one sheet.',
        start: 'Start the test',
        aboutbtn: 'What is attachment?',
        note: 'Start without signing in · answers are calculated only on your device · <strong>a free test for fun and self-understanding, not a standardized psychological test or medical diagnosis, and not a tool to diagnose others</strong>.'
      },
      preview: { title: 'Example: my attachment position', tag: 'Sample graph' },
      quad: {
        avoidant: 'Avoidant', fearful: 'Fearful', secure: 'Secure', anxious: 'Anxious',
        me: 'Me', anxAxis: 'Anxiety →', avoAxis: 'Avoidance →', low: 'Low', high: 'High',
        sub: {
          avoidant: 'Anxiety↓ Avoidance↑',
          fearful: 'Anxiety↑ Avoidance↑',
          secure: 'Anxiety↓ Avoidance↓',
          anxious: 'Anxiety↑ Avoidance↓'
        }
      },
      axis: {
        ANX: { name: 'Anxiety', en: '', desc: 'How much worry about being left and the wish for reassurance rise up' },
        AVO: { name: 'Avoidance', en: '', desc: 'How much you want to keep distance and be alone as things get close' }
      },
      about: {
        kicker: 'ABOUT',
        title: 'What is attachment?',
        p1: '<strong>Attachment</strong> starts in the relationship with the people who cared for us as children, and even as adults it works as a “frame for relationships” that shapes how we connect with those close to us. John Bowlby and Mary Ainsworth laid the foundation of this theory, and later researchers showed that similar differences appear in adult relationships too.',
        p2: 'The framework that most often explains adult attachment has two axes. <strong>Anxiety</strong> is the worry “Will I be left? Does this person not like me?” and the wish to be reassured, while <strong>avoidance</strong> is the urge to keep distance or be alone the closer things get. Depending on whether each axis is high or low, we can sort four types: <strong>Secure · Anxious · Avoidant · Fearful</strong>.',
        p3: 'An attachment type is not fixed for life like an inborn temperament. It can change with relationships and experiences, and the same person moves through all four in different situations. Attachment One Sheet rewrites those two axes as everyday sentences from the last two or three months—a <strong>free test for fun and self-understanding</strong> that helps you look back on yourself.'
      },
      types: {
        kicker: 'FOUR TYPES',
        title: 'Anxiety, avoidance, and four types',
        lead: 'There is no good or bad type. Knowing your current tendency is the first step.'
      },
      type: {
        secure: { badge: 'Sec', name: 'Secure', en: '', tag: 'Low anxiety · Low avoidance', desc: 'Both closeness and distance feel comfortable. You trust and lean on others naturally, express yourself honestly, and have the strength to repair relationships.' },
        anxious: { badge: 'Anx', name: 'Anxious', en: '', tag: 'High anxiety · Low avoidance', desc: 'You want to check in often and worry about being left. Because you care deeply about the relationship, small changes in the other person easily shake your heart.' },
        avoidant: { badge: 'Avo', name: 'Avoidant', en: '', tag: 'Low anxiety · High avoidance', desc: 'The closer things get, the more you want some distance. Time alone feels comfortable, and you tend to sort things out yourself rather than reveal your feelings.' },
        fearful: { badge: 'Fea', name: 'Fearful', en: '', tag: 'High anxiety · High avoidance', desc: 'You want to get close, yet closeness makes you anxious. You move closer and pull back again and again, while truly wanting the relationship.' }
      },
      how: {
        kicker: 'HOW IT WORKS',
        title: 'How the test works',
        s1: { title: 'Think of a close relationship over the last 2–3 months', desc: 'Answer while thinking of someone close right now—a partner, spouse, someone you’re seeing, a best friend, family. There are no right answers.' },
        s2: { title: '24 questions, about 3–4 minutes', desc: 'Each question has five levels, from ‘Not at all (0)’ to ‘Very true (4)’. There are 12 anxiety items and 12 avoidance items.' },
        s3: { title: 'Scored at once, results at once', desc: 'You get a two-axis graph, a score table, a reading of your attachment type, and a card image to save.' },
        s4: { title: 'Answers stay on your device', desc: 'Nothing is sent to a server; it is all calculated in your browser. Visitor analytics (Google Analytics) counts only the page path anonymously and never sends answers. That is why a refresh clears your answers.' }
      },
      faq: {
        kicker: 'FAQ',
        title: 'Frequently asked questions',
        q1: 'Is this an accurate psychological test?',
        a1: 'No. Attachment One Sheet is a <strong>self-made free test</strong> whose questions were newly written based on attachment theory (Bowlby·Ainsworth) and the adult two-axis idea of anxiety and avoidance. It has not gone through standardization (reliability and validity testing) and cannot replace a medical diagnosis. Please treat it as a reference for fun and self-understanding.',
        q2: 'Can I find out the other person’s attachment type too?',
        a2: 'No. This test is a tool for looking back on how <strong>I</strong> feel and act in a close relationship lately. <strong>It is not a tool to diagnose or judge the other person</strong>, and it does not predict whether a relationship will work out. Please use the result only as a reference when you talk with the other person.',
        q3: 'How long does it take?',
        a3: 'There are 24 questions, and about 3–4 minutes is enough from start to finish. Think of a close relationship over the last 2–3 months and pick one of five levels, from ‘Not at all (0)’ to ‘Very true (4)’.',
        q4: 'Can I take it if I’m not in a relationship?',
        a4: 'Yes. It’s fine if you don’t have a partner right now. Think of a relationship that felt close sometime in the last 2–3 months—someone you were seeing, a best friend, family, a coworker, and so on.',
        q5: 'How are the scores and the Low·Borderline·High bands decided?',
        a5: 'There are 12 anxiety items and 12 avoidance items, and 3 items on each axis are worded in the opposite direction. A reverse item is scored as 4 minus your answer. Each axis totals 0–48, and the 0–100 score is total ÷ 48 × 100, rounded. Low (0–45), Borderline (46–54), and High (55–100) are not standard norms; they are this site’s own display bands split around the midpoint 50 of 0–100. If either axis falls in the borderline band, it is also shown as “between two types”.',
        q6: 'Are my answers stored or sent anywhere?',
        a6: 'No. Answers are calculated only in your browser and never sent anywhere. Visitor analytics (Google Analytics 4) counts only the page path anonymously and never sends answers or scores. No local storage is used. That is why a refresh clears your answers. If you press ‘Copy link’ on the result screen, two numbers go into the end of the address (#r=…); if you send that link to someone, they will see those numbers too.',
        q7: 'If I don’t like my result, can I take it again?',
        a7: 'Of course. A result is like a mirror of who you are at that moment, so it may differ a few days later or in a different mood. You can start over anytime with ‘Retake’.',
        q8: 'What if hard feelings continue?',
        a8: 'This test does not check your mental health. If worries linger for a long time or daily life feels hard because of relationships, please talk with a mental health professional or a counseling service (in Korea, the Mental Health Counseling Line 109, etc.).'
      },
      refs: {
        kicker: 'REFERENCES',
        title: 'References',
        note: 'We referred to attachment theory and the two-axis idea of adult attachment (anxiety·avoidance), and all questions, scoring, and explanations on this site were newly written. We did not take or copy test questions from any other organization.'
      },
      cta: { title: 'Shall we meet who you are on the two axes now?', sub: '24 questions · about 3–4 min · free · no sign-in', btn: 'Start the test' },
      test: {
        aria: 'Attachment type test',
        hint: 'Last 2–3 months · a close relationship',
        progress: 'Progress',
        prev: 'Back',
        next: 'Next',
        result: 'See result',
        memo: 'It’s okay if you don’t have a partner right now. Think of a relationship that felt close lately (someone you were seeing, a best friend, family, etc.).<br>Your answers are calculated only on this device. A refresh clears them.'
      },
      result: {
        aria: 'Attachment type result',
        eyebrow: 'My attachment type',
        shared: 'You are viewing a shared result. To take it yourself, press <strong>Retake</strong>.'
      },
      res: {
        chart: {
          title: 'Two-axis graph',
          hint: 'Anxiety · Avoidance 0–100',
          caption: 'The horizontal axis is <strong>anxiety</strong> (worry and the need for reassurance) and the vertical axis is <strong>avoidance</strong> (keeping distance). The dot is your position. The gray band in the middle is the borderline zone (45–55), and High (55–100)·Low (0–45)·Borderline (46–54) are <strong>this site’s own scale</strong>, not standard norms. The numbers are not a ranking.'
        },
        table: {
          title: 'Score table',
          hint: '12 questions × 0–4 points',
          th1: 'Axis',
          th2: 'Total<br><span>/ 48</span>',
          th3: '0–100<br><span>score</span>',
          th4: 'Band',
          note: 'Reverse items (3 per axis) are scored as 4 − answer. The 0–100 score is total ÷ 48 × 100, rounded. Bands are Low (0–45) · Borderline (46–54) · High (55–100), this site’s own display guide, not standard norms. If either axis falls in the borderline band, it is also shown as “between two types”.'
        },
        types: { title: 'The four types at a glance', lead: 'None of the four types is good or bad. The same person moves among them depending on the situation.' },
        btn: { card: 'Save result (card PNG)', link: 'Copy link', retry: 'Retake' },
        disclaimer: 'This result is a reference from a self-made free test for fun and self-understanding. It is not a standardized psychological test and does not determine your mental health, personality, or relationships. It is not a tool to diagnose others. A high or low score is not superiority. If hard feelings continue, please talk with a professional.'
      },
      items: {
        ad: '[Ad] · Coupang Partners',
        title: 'Good to look at with this result',
        lead: 'Three books and journaling items to go with your attachment type result.',
        tag1: 'Attachment type guide',
        tag2: 'Attachment psychology intro',
        tag3: 'Mood journal',
        rocket: 'Rocket Delivery',
        link: 'View',
        note: 'Prices and stock are as of December 24, 2026 and may change. Items are introduced as options and do not guarantee any particular effect.',
        disclosure: 'This post is part of Coupang Partners activity, and we receive a certain commission on qualifying purchases.'
      },
      footer: {
        disclaimer: 'Attachment One Sheet is a self-made free test for fun and self-understanding. It is not a standardized psychological test or medical diagnosis, and is not a tool to diagnose others. It was inspired by attachment theory (Bowlby·Ainsworth) and the two adult attachment axes (anxiety·avoidance); all questions, scoring, and explanations were newly written.',
        series: 'Free One Sheet series · See our other free tests →',
        privacy: 'Privacy policy',
        copy: '© 2026 Attachment One Sheet'
      },
      dialog: {
        title: 'Your result card is ready',
        imgalt: 'Attachment One Sheet result card image',
        hint: 'On a phone, press and hold the image and choose ‘Save to Photos’, or tap the save button below.',
        save: 'Save image',
        close: 'Close'
      },
      noscript: 'This test needs JavaScript turned on to run.',
      js: {
        confirm: {
          leaveTest: 'You are in the middle of the test. If you leave for the home screen, your answers will be lost. Leave anyway?',
          restartOld: 'You have previous answers. Start over from the beginning?',
          retry: 'Clear this result and start over from the beginning?'
        },
        q: { missing: 'You have {n} unanswered question(s). Please answer from question {i}.' },
        res: {
          myEyebrow: 'My attachment type · {anx} {anxSide} · {avo} {avoSide}',
          myEyebrowBorder: 'My attachment type · Between two types',
          sharedEyebrow: 'Shared attachment type',
          between2: 'Between two types',
          between4: 'Between four types',
          titleOne: 'Between {a} and {b}',
          titleMany: '{a} · between types',
          matchOne: 'Your {axis} falls in the borderline band ({pct} pts). You can be seen as between {a} and {b}, so explanations for both types are included.',
          matchMany: 'Both anxiety ({anx} pts) and avoidance ({avo} pts) fall in the borderline band (46–54). You lean toward {primary}, but it is hard to pin down one side, so you can be seen as between the four types.',
          chipAxis: '{axis} {pct} · {band}',
          axisAria: '{axis} {pct}, {band}',
          chartDesc: 'Quadrant graph. Anxiety {anxPct} ({anxBand}), avoidance {avoPct} ({avoBand}). {summary}',
          summaryOne: 'Between {a} and {b}.',
          summaryMany: 'Leaning {a}, between two types.',
          summaryNone: 'Came out as {a}.',
          rolePrimary: 'My attachment type',
          roleTogether: 'Type to read together',
          roleNear: 'Close type',
          tagTop: 'Current me',
          tagNear: 'Close type',
          listStrengths: 'Strengths',
          listCautions: 'Watch out',
          listTips: 'Tips for today',
          typeMe: 'Me in relationships',
          typeAria: '{name} explanation',
          toastCopied: 'Result link copied',
          toastCopyfail: 'Couldn’t copy. Press and hold the address to copy it.',
          docTitle: '{name} · Attachment One Sheet'
        }
      },
      scale: { 0: 'Not at all', 1: 'Not really', 2: 'Neutral', 3: 'True', 4: 'Very true' },
      band: { H: 'High', B: 'Borderline', L: 'Low', highSide: 'higher side', lowSide: 'lower side' },
      card: {
        brand: 'Attachment One Sheet',
        sub: 'My relationships through anxiety and avoidance',
        myType: 'My attachment type',
        myTypeBorder: 'My attachment type · Between two types',
        betweenOne: 'Between {a} and {b}',
        betweenMany: '{a} · between types',
        anxAxis: 'Anxiety →',
        avoAxis: 'Avoidance →',
        me: 'Me',
        scoresTitle: 'Two-axis scores',
        pts: '{pct} pts',
        bandScore: '{band} ({pct}/100)',
        midNote: 'Center line = 50 (site scale)',
        footerRight: '24 questions · free test',
        d1: 'A self-made free test for fun and self-understanding.',
        d2: 'Not a standardized psychological test or medical diagnosis.'
      },
      tail: {
        kicker: 'NEXT TEST',
        title: 'Try the next test',
        lead: 'Keep going with our other free One Sheet tests.',
        egogram: { name: 'Egogram One Sheet', desc: 'Me through five ego states' },
        enneagram: { name: 'Enneagram One Sheet', desc: 'Me through 9 personality types' },
        sajuMatch: { name: 'Saju One Sheet · Couple Match', desc: 'Today’s fortune and compatibility for two', cta: 'See compatibility' },
        sajuNewyear: { name: 'Saju One Sheet · 2027 New Year', desc: 'A look at your fortune for 2027', cta: 'See 2027 fortune' },
        seong: { name: 'Preference One Sheet (19+)', desc: 'Adult preference test · ages 19 and over' },
        open: 'Try it →'
      }
    },
    ja: {
      meta: {
        title: '愛着タイプ一枚 — 不安と回避で見る私の関係',
        desc: '24問・約3〜4分で終わる無料の愛着タイプ診断。不安と回避の2軸から、近しい関係での自分を振り返り、自分の愛着タイプ（安定型・不安型・回避型・混乱型）と2軸グラフ、保存用カードを受け取れます。回答は端末内だけで処理されます。',
        ogtitle: '愛着タイプ一枚 — 不安と回避で見る私の関係',
        ogdesc: '24問・約3〜4分で終わる無料の愛着タイプ診断。不安と回避の2軸から最近の自分を振り返り、あなただけの愛着タイプ一枚を受け取ってください。',
        ogalt: '愛着タイプ一枚 — 不安と回避で見る私の関係、24問無料診断',
        twittertitle: '愛着タイプ一枚 — 不安と回避で見る私の関係',
        twitterdesc: '24問・約3〜4分で終わる無料の愛着タイプ診断。不安と回避から最近の自分を振り返りましょう。'
      },
      skip: '本文へスキップ',
      brand: { aria: '愛着タイプ一枚 — 最初へ', name: '愛着タイプ一枚' },
      nav: { aria: 'メインメニュー', about: '愛着タイプとは', types: '4つのタイプ', faq: 'よくある質問', start: '診断する' },
      lang: {
        label: '言語',
        name: { ko: '한국어（韓国語）', en: 'English（英語）', ja: '日本語', zh: '中文（中国語）' }
      },
      home: { aria: '愛着タイプ一枚の紹介' },
      hero: {
        eyebrow: '無料の関係テスト · 24問 · 約3〜4分',
        title: '愛着タイプ一枚',
        sub: '不安と回避で見る私の関係',
        lead: '近しい人に対して、私はどれくらい<strong>近づき</strong>、どれくらい<strong>距離を置く</strong>人なのでしょう？不安と回避、2つの軸の上の24の文で最近の自分を見つめ、自分の愛着タイプと2軸グラフを一枚で受け取ってください。',
        start: '診断をはじめる',
        aboutbtn: '愛着タイプって何？',
        note: 'ログインなしではじめられます · 回答は端末内だけで計算 · <strong>標準化された心理検査・医学的診断ではなく、相手を診断する道具でもない、娯楽・自己理解のための無料診断</strong>です。'
      },
      preview: { title: '例：わたしの愛着の位置', tag: '例のグラフ' },
      quad: {
        avoidant: '回避型', fearful: '混乱型', secure: '安定型', anxious: '不安型',
        me: '私', anxAxis: '不安 →', avoAxis: '回避 →', low: '低い', high: '高い',
        sub: {
          avoidant: '不安↓ 回避↑',
          fearful: '不安↑ 回避↑',
          secure: '不安↓ 回避↓',
          anxious: '不安↑ 回避↓'
        }
      },
      axis: {
        ANX: { name: '不安', desc: '見捨てられるのではという心配と、確かめられたい気持ちがどれだけ上がるか' },
        AVO: { name: '回避', desc: '近づくほど距離を置き、一人でいたくなると感じる度合い' }
      },
      about: {
        kicker: 'ABOUT',
        title: '愛着タイプとは？',
        p1: '<strong>愛着（attachment）</strong>は、子どものころ世話をしてくれた人との関係から始まり、大人になっても近しい人と結ぶ関係のしかたに影響する「関係の枠組み」です。ジョン・ボウルビー（John Bowlby）とメアリー・エインズワース（Mary Ainsworth）がこの理論の土台をつくり、その後、研究者たちは大人の関係でも似た違いが見られることを示しました。',
        p2: '大人の愛着をいちばんよく説明する枠組みは、2つの軸です。<strong>不安（anxiety）</strong>は「見捨てられないか、自分を好いていないのではないか」という心配と確かめられたい気持ち、<strong>回避（avoidance）</strong>は近づくほど負担を感じて距離を置きたくなる、一人でいたくなる気持ちです。この2軸の高さと低さによって、<strong>安定型・不安型・回避型・混乱型</strong>の4つのタイプに分けて見ることができます。',
        p3: '愛着タイプは生まれつきの性格のように一生固定されたものではありません。関係や経験によって変わりうるし、同じ人でも状況に応じて4つのタイプを行き来します。「愛着タイプ一枚」はその2軸を最近2〜3か月の日常の文に書き直し、自分を振り返るための<strong>娯楽・自己理解のための無料診断</strong>です。'
      },
      types: {
        kicker: 'FOUR TYPES',
        title: '不安と回避、4つのタイプ',
        lead: '良いタイプ・悪いタイプはありません。いまの自分の傾向を知ることがはじまりです。'
      },
      type: {
        secure: { badge: '安定', name: '安定型', en: 'Secure', tag: '不安 低め · 回避 低め', desc: '近さも距離も心地よいです。相手を信じて寄りかかるのが自然で、素直に表現し、関係を修復する力があります。' },
        anxious: { badge: '不安', name: '不安型', en: 'Anxious', tag: '不安 高め · 回避 低め', desc: '何度も確かめたくなり、見捨てられるのではと心配します。関係を大切にする気持ちが大きいので、相手の小さな変化にも気持ちが揺れやすいです。' },
        avoidant: { badge: '回避', name: '回避型', en: 'Avoidant', tag: '不安 低め · 回避 高め', desc: '近づくほど距離を置きたくなります。一人の時間が心地よく、本音を見せるより自分で整理しようとします。' },
        fearful: { badge: '混乱', name: '混乱型', en: 'Fearful', tag: '不安 高め · 回避 高め', desc: '近づきたくて、近づくと不安になります。近づいては引くことを繰り返しながら、関係を心から望んでいます。' }
      },
      how: {
        kicker: 'HOW IT WORKS',
        title: '診断の流れ',
        s1: { title: '最近2〜3か月、近しい関係を思い出す', desc: '恋人・配偶者・気になる人・親友・家族など、いま近しい人との関係を思い浮かべて答えます。正解はありません。' },
        s2: { title: '24問、約3〜4分', desc: '各問は「まったく当てはまらない(0)」から「とても当てはまる(4)」までの5段階です。不安12問、回避12問です。' },
        s3: { title: 'その場で採点、その場で結果', desc: '2軸のグラフと点数表、自分の愛着タイプの解説、保存用カード画像をお見せします。' },
        s4: { title: '回答は端末の中だけ', desc: 'サーバーには送らず、ブラウザの中だけで計算します。アクセス解析（Google Analytics）にはページの経路だけを匿名で集計し、回答は送りません。そのため、再読み込みすると回答は消えます。' }
      },
      faq: {
        kicker: 'FAQ',
        title: 'よくある質問',
        q1: 'この診断は正確な心理検査ですか？',
        a1: 'いいえ。「愛着タイプ一枚」は愛着理論（Bowlby・Ainsworth）と、大人の関係の2軸である不安・回避の考えをもとに問いを新しく作った<strong>自作の無料診断</strong>です。標準化検査（信頼性・妥当性の検証）を経ておらず、医学的診断の代わりにはなれません。娯楽と自己理解のための参考としてご覧ください。',
        q2: '相手の愛着タイプも分かりますか？',
        a2: 'いいえ。この診断は「私」が最近の近しい関係でどう感じ、どう振る舞っているかを振り返る道具です。<strong>相手を診断したり評価したりする道具ではなく</strong>、関係がうまくいくかを予測してくれるものでもありません。結果は相手と話すときの参考程度にしてください。',
        q3: 'どれくらいかかりますか？',
        a3: '24問で、最初から最後まで約3〜4分で十分です。最近2〜3か月の近しい関係を思い浮かべながら、「まったく当てはまらない(0)」から「とても当てはまる(4)」までの5段階から1つ選んでください。',
        q4: '恋人がいなくてもできますか？',
        a4: 'はい。いま恋人がいなくても大丈夫です。最近2〜3か月のあいだに近しかった関係——気になる人、親友、家族、一緒に働く人など——を思い浮かべて答えてください。',
        q5: '点数と「高い・低い・境界」の区間はどう決まりますか？',
        a5: '不安12問、回避12問で、各軸に3問ずつ逆の向きで尋ねる逆設問があります。逆設問は4から回答を引いた値で計算します。軸ごとの合計は0〜48点、100点換算は合計÷48×100を四捨五入します。低い(0〜45)・境界(46〜54)・高い(55〜100)は標準的な規準ではなく、0〜100の中央値50を基準にこのサイトが独自に分けた表示区間です。どちらかの軸が境界区間に入ると「2つのタイプのあいだ」として一緒に表示します。',
        q6: '回答が保存されたり、どこかへ送られたりしますか？',
        a6: 'いいえ。回答はブラウザの中だけで計算され、どこにも送信されません。アクセス解析（Google Analytics 4）にはページの経路だけを匿名で集計し、回答や点数は送りません。ローカルストレージは使いません。そのため再読み込みすると回答は消えます。結果画面の「リンクをコピー」を押すと、住所の末尾（#r=…）に2つの数字が入ります。このリンクを誰かに送ると、その数字も一緒に見えます。',
        q7: '結果が気に入らなければ、もう一度やってもいいですか？',
        a7: 'もちろんです。結果はその時点の自分を映す鏡のようなもので、数日後や気分が違うときにやってみると変わることもあります。「もう一度」でいつでも新しく始められます。',
        q8: 'つらい気持ちが続くときはどうすればいいですか？',
        a8: 'この診断は心の健康状態を確かめるものではありません。気になる気持ちが長く続いたり、人間関係のせいで日常生活がつらかったりするときは、心の健康の専門家や相談窓口（韓国では精神健康相談電話109など）に話してみてください。'
      },
      refs: {
        kicker: 'REFERENCES',
        title: '参考文献',
        note: '愛着理論と成人愛着の2軸（不安・回避）の考えを参考にし、サイトの問い・採点・解説はすべて新しく作りました。他の機関の検査問題を持ってきたり、書き写したりはしていません。'
      },
      cta: { title: 'いま、2つの軸の上の自分に会ってみませんか？', sub: '24問 · 約3〜4分 · 無料 · ログインなし', btn: '診断をはじめる' },
      test: {
        aria: '愛着タイプ診断',
        hint: '最近2〜3か月 · 近しい関係を基準に',
        progress: '進み具合',
        prev: '前へ',
        next: '次へ',
        result: '結果を見る',
        memo: 'いま恋人がいなくても大丈夫です。最近近しかった人（気になる人・親友・家族など）との関係を思い浮かべてください。<br>回答はこの端末の中だけで計算されます。再読み込みすると回答は消えます。'
      },
      result: {
        aria: '愛着タイプの結果',
        eyebrow: 'わたしの愛着タイプ',
        shared: '共有された結果を見ています。自分でもやってみるには<strong>もう一度</strong>を押してください。'
      },
      res: {
        chart: {
          title: '2軸のグラフ',
          hint: '不安・回避 0–100',
          caption: '横軸は<strong>不安</strong>（心配・確かめたい気持ち）、縦軸は<strong>回避</strong>（距離を置くこと）です。点が「私」の位置です。中央の灰色の帯は境界区間（45〜55）で、高い（55〜100）・低い（0〜45）・境界（46〜54）は標準的な規準ではなく<strong>このサイト独自の基準</strong>です。数字に優劣はありません。'
        },
        table: {
          title: '点数表',
          hint: '12問 × 0〜4点',
          th1: '軸',
          th2: '合計<br><span>/ 48</span>',
          th3: '100点<br><span>換算</span>',
          th4: '表示区間',
          note: '逆設問（各軸3問）は4−回答で計算します。100点換算は合計÷48×100の四捨五入です。区間は低い(0〜45)・境界(46〜54)・高い(55〜100)で、標準的な規準ではない独自の表示基準です。どちらかの軸が境界に入ると「2つのタイプのあいだ」として一緒に表示します。'
        },
        types: { title: '4つのタイプをひと目で', lead: '4つのタイプに良し悪しはありません。同じ人でも状況に応じて複数のタイプを行き来します。' },
        btn: { card: '結果を保存（カードPNG）', link: 'リンクをコピー', retry: 'もう一度' },
        disclaimer: 'この結果は、娯楽・自己理解のための自作無料診断の参考資料です。標準化された心理検査ではなく、心の健康状態・性格・関係を確定するものではありません。相手を診断する道具ではありません。点数の高低は優劣ではありません。つらい気持ちが長く続くときは専門家に話してみてください。'
      },
      items: {
        ad: '［広告］・Coupangパートナーズ',
        title: 'この結果と一緒に見てほしいもの',
        lead: '愛着タイプの結果と合わせて見てみたい本と記録アイテムの3つです。',
        tag1: '愛着タイプの案内書',
        tag2: '愛着心理の入門',
        tag3: '気持ちの記録',
        rocket: 'ロケット配送',
        link: '見てみる',
        note: '価格・在庫は2026年12月24日時点のもので、変わる場合があります。アイテムは選択肢の紹介であり、特定の効果を保証するものではありません。',
        disclosure: 'この投稿はCoupangパートナーズ活動の一環として、一定額の手数料を受け取っています。'
      },
      footer: {
        disclaimer: '「愛着タイプ一枚」は、娯楽・自己理解のための自作無料診断です。標準化された心理検査や医学的診断ではなく、相手を診断する道具でもありません。愛着理論（Bowlby・Ainsworth）と成人愛着の2軸（不安・回避）の考えから着想し、問い・採点・解説はすべて新しく作りました。',
        series: '無料「一枚」シリーズ · 他の無料診断を見る →',
        privacy: 'プライバシーポリシー',
        copy: '© 2026 愛着タイプ一枚'
      },
      dialog: {
        title: '結果カードができました',
        imgalt: '愛着タイプ一枚の結果カード画像',
        hint: 'スマートフォンでは画像を長押しして「写真に保存」を選ぶか、下の保存ボタンを押してください。',
        save: '画像を保存',
        close: '閉じる'
      },
      noscript: 'この診断はJavaScriptを有効にしないと進められません。',
      js: {
        confirm: {
          leaveTest: '診断の途中です。最初の画面に戻ると回答が消えます。戻りますか？',
          restartOld: '前の回答があります。最初からやり直しますか？',
          retry: 'いまの結果を消して最初からやり直しますか？'
        },
        q: { missing: '答えていない設問が{n}問あります。{i}問目から答えてください。' },
        res: {
          myEyebrow: 'わたしの愛着タイプ · {anx} {anxSide} · {avo} {avoSide}',
          myEyebrowBorder: 'わたしの愛着タイプ · 2つのタイプのあいだ',
          sharedEyebrow: '共有された愛着タイプ',
          between2: '2つのタイプのあいだ',
          between4: '4つのタイプのあいだ',
          titleOne: '{a}・{b}のあいだ',
          titleMany: '{a}・2つのタイプのあいだ',
          matchOne: '{axis}が境界区間（{pct}点）に入っています。{a}と{b}のあいだと考えられるため、2つのタイプの解説を一緒に載せました。',
          matchMany: '不安（{anx}点）と回避（{avo}点）の両方が境界区間（46〜54）に入っています。どちらか一方に決めにくい{primary}寄りの傾向として見て、4つのタイプのあいだにあると考えることができます。',
          chipAxis: '{axis} {pct}点 · {band}',
          axisAria: '{axis} {pct}点、{band}',
          chartDesc: '四象限グラフ。不安 {anxPct}点（{anxBand}）、回避 {avoPct}点（{avoBand}）。{summary}',
          summaryOne: '{a}と{b}のあいだ。',
          summaryMany: '{a}寄り、2つのタイプのあいだ。',
          summaryNone: '{a}と出ました。',
          rolePrimary: 'わたしの愛着タイプ',
          roleTogether: '一緒に見るタイプ',
          roleNear: '近いタイプ',
          tagTop: 'いまの私',
          tagNear: '近いタイプ',
          listStrengths: '強み',
          listCautions: '気をつけたい点',
          listTips: '今日のヒント',
          typeMe: '関係の中の私',
          typeAria: '{name}の解説',
          toastCopied: '結果のリンクをコピーしました',
          toastCopyfail: 'コピーできませんでした。住所を長押ししてコピーしてください。',
          docTitle: '{name} · 愛着タイプ一枚'
        }
      },
      scale: { 0: 'まったく当てはまらない', 1: 'あまり当てはまらない', 2: 'どちらともいえない', 3: '当てはまる', 4: 'とても当てはまる' },
      band: { H: '高い', B: '境界', L: '低い', highSide: '高い側', lowSide: '低い側' },
      card: {
        brand: '愛着タイプ一枚',
        sub: '不安と回避で見る私の関係',
        myType: 'わたしの愛着タイプ',
        myTypeBorder: 'わたしの愛着タイプ · 2つのタイプのあいだ',
        betweenOne: '{a}・{b}のあいだ',
        betweenMany: '{a}・2つのタイプのあいだ',
        anxAxis: '不安 →',
        avoAxis: '回避 →',
        me: '私',
        scoresTitle: '2軸の点数',
        pts: '{pct}点',
        bandScore: '{band} ({pct}/100)',
        midNote: '中央の線 = 50点（独自基準）',
        footerRight: '24問 · 無料診断',
        d1: '娯楽・自己理解のための自作無料診断です。',
        d2: '標準化された心理検査・医学的診断ではありません。'
      },
      tail: {
        kicker: 'NEXT TEST',
        title: '次のテストもやってみる',
        lead: '他の無料「一枚」テストも続けてどうぞ。',
        egogram: { name: 'エゴグラム一枚', desc: '5つの自我状態で見る私' },
        enneagram: { name: 'エニアグラム一枚', desc: '9つの性格タイプで見る私' },
        sajuMatch: { name: '四柱一枚 · 2人の相性', desc: '2人で見る今日の運勢と相性', cta: '相性を見る' },
        sajuNewyear: { name: '四柱一枚 · 2027新年四柱', desc: '2027年の一年の運勢を先取り', cta: '新年四柱を見る' },
        seong: { name: '嗜好一枚 (19+)', desc: '成人向け嗜好テスト · 満19歳以上' },
        open: 'やってみる →'
      }
    },
    zh: {
      meta: {
        title: '依恋类型一张 — 从焦虑与回避看我的关系',
        desc: '24道题、约3〜4分钟完成的免费依恋类型测试。通过焦虑与回避两条轴，回顾自己在亲近关系中的样子，获得你的依恋类型（安全型·焦虑型·回避型·混乱型）、双轴图表和可保存的卡片。回答只在本机处理。',
        ogtitle: '依恋类型一张 — 从焦虑与回避看我的关系',
        ogdesc: '24道题、约3〜4分钟完成的免费依恋类型测试。通过焦虑与回避两条轴回顾最近的自己，领取专属于你的依恋类型一张。',
        ogalt: '依恋类型一张 — 从焦虑与回避看我的关系，24题免费测试',
        twittertitle: '依恋类型一张 — 从焦虑与回避看我的关系',
        twitterdesc: '24道题、约3〜4分钟完成的免费依恋类型测试。从焦虑与回避回顾最近的自己吧。'
      },
      skip: '跳到正文',
      brand: { aria: '依恋类型一张 — 返回首页', name: '依恋类型一张' },
      nav: { aria: '主菜单', about: '什么是依恋类型', types: '四种类型', faq: '常见问题', start: '开始测试' },
      lang: {
        label: '语言',
        name: { ko: '한국어（韩语）', en: 'English（英语）', ja: '日本語（日语）', zh: '中文' }
      },
      home: { aria: '依恋类型一张介绍' },
      hero: {
        eyebrow: '免费关系测试 · 24题 · 约3〜4分钟',
        title: '依恋类型一张',
        sub: '从焦虑与回避看我的关系',
        lead: '对亲近的人，我是<strong>靠得更近</strong>，还是<strong>拉开距离</strong>的人呢？用焦虑与回避两条轴上的24句话，看看最近的自己，一张领取你的依恋类型和双轴图表。',
        start: '开始测试',
        aboutbtn: '什么是依恋类型？',
        note: '无需登录即可开始 · 回答只在本机计算 · <strong>不是标准化心理测验或医学诊断，也不是诊断别人的工具，而是用于娱乐与自我理解的免费测试</strong>。'
      },
      preview: { title: '示例：我的依恋位置', tag: '示例图表' },
      quad: {
        avoidant: '回避型', fearful: '混乱型', secure: '安全型', anxious: '焦虑型',
        me: '我', anxAxis: '焦虑 →', avoAxis: '回避 →', low: '低', high: '高',
        sub: {
          avoidant: '焦虑↓ 回避↑',
          fearful: '焦虑↑ 回避↑',
          secure: '焦虑↓ 回避↓',
          anxious: '焦虑↑ 回避↓'
        }
      },
      axis: {
        ANX: { name: '焦虑', desc: '担心被抛下、想被确认的心情有多强' },
        AVO: { name: '回避', desc: '越亲近越想拉开距离、想独处的程度' }
      },
      about: {
        kicker: 'ABOUT',
        title: '什么是依恋类型？',
        p1: '<strong>依恋（attachment）</strong>始于小时候与照顾者的关系，成年后仍作为影响我们如何与亲近之人相处的“关系框架”起作用。约翰·鲍尔比（John Bowlby）和玛丽·安斯沃斯（Mary Ainsworth）为这一理论打下了基础，之后的研究者又表明，成人关系中也会出现类似的差异。',
        p2: '最能解释成人依恋的框架是两条轴。<strong>焦虑（anxiety）</strong>是“会不会被抛下、对方是不是不喜欢我”的担心和想被确认的心情，<strong>回避（avoidance）</strong>是越亲近越觉得有负担、想拉开距离或想独处的冲动。根据两条轴的高低，可以分为<strong>安全型 · 焦虑型 · 回避型 · 混乱型</strong>四种类型。',
        p3: '依恋类型并不像天生性格那样一辈子固定。它会随关系和经历而改变，同一个人在不同情况下也会在四种类型之间来回。「依恋类型一张」把这两条轴改写成最近2〜3个月日常场景的句子，是一个让你回看自己的<strong>娱乐与自我理解用免费测试</strong>。'
      },
      types: {
        kicker: 'FOUR TYPES',
        title: '焦虑与回避，四种类型',
        lead: '没有好坏之分。了解现在的自己，就是开始。'
      },
      type: {
        secure: { badge: '安全', name: '安全型', en: 'Secure', tag: '焦虑低 · 回避低', desc: '亲近和保持距离都很自在。你很自然地信任并依靠对方，坦诚表达，也有修复关系的力量。' },
        anxious: { badge: '焦虑', name: '焦虑型', en: 'Anxious', tag: '焦虑高 · 回避低', desc: '总想确认，担心被抛下。因为很珍惜这段关系，对方的一点点变化也容易让你心里动摇。' },
        avoidant: { badge: '回避', name: '回避型', en: 'Avoidant', tag: '焦虑低 · 回避高', desc: '越亲近越想拉开距离。独处很自在，比起表露内心，更倾向于自己消化。' },
        fearful: { badge: '混乱', name: '混乱型', en: 'Fearful', tag: '焦虑高 · 回避高', desc: '想靠近，可一靠近就不安。在靠近与后退之间反复，却真心想要这段关系。' }
      },
      how: {
        kicker: 'HOW IT WORKS',
        title: '测试流程',
        s1: { title: '回想最近2〜3个月的亲近关系', desc: '想着恋人、配偶、暧昧对象、挚友、家人等现在亲近的人来回答。没有标准答案。' },
        s2: { title: '24道题，约3〜4分钟', desc: '每题从“完全不是(0)”到“非常是这样(4)”共五个等级。焦虑12题，回避12题。' },
        s3: { title: '即时计分，即时出结果', desc: '为你展示双轴图表、分数表、依恋类型解析和可保存的卡片图片。' },
        s4: { title: '回答只留在本机', desc: '不发送到服务器，只在浏览器里计算。访问统计（Google Analytics）只匿名统计页面路径，不发送回答。所以刷新后回答就会消失。' }
      },
      faq: {
        kicker: 'FAQ',
        title: '常见问题',
        q1: '这个测试是准确的心理测验吗？',
        a1: '不是。「依恋类型一张」是借鉴依恋理论（Bowlby·Ainsworth）和成人关系两条轴——焦虑与回避——全新编写题目的<strong>自制免费测试</strong>。没有经过标准化检验（信度、效度验证），也不能代替医学诊断。请作为娱乐和自我理解的参考来看待。',
        q2: '能知道对方的依恋类型吗？',
        a2: '不是。这个测试是用来回顾“我”最近在亲近关系中如何感受和行动的。<strong>不是诊断或评价对方的工具</strong>，也不会预测关系会不会顺利。结果只当作和对方聊天时的参考就好。',
        q3: '需要多长时间？',
        a3: '共24题，从头到尾大约3〜4分钟就够了。回想最近2〜3个月的亲近关系，从“完全不是(0)”到“非常是这样(4)”五个等级中选一个。',
        q4: '没有恋人也能做吗？',
        a4: '可以。现在没有恋人也没关系。回想最近2〜3个月里曾经亲近的关系——暧昧对象、挚友、家人、一起工作的人等——来回答就好。',
        q5: '分数和“低·临界·高”区间是怎么定的？',
        a5: '焦虑12题、回避12题，每条轴各有3题是反向提问。反向题按4减去回答计算。每条轴合计0~48分，百分制换算为合计÷48×100后四舍五入。低(0~45)·临界(46~54)·高(55~100)不是标准常模，而是以0~100的中间值50为基准、由本站自行划分的显示区间。任一条轴落在临界区间时，也会一并显示为“两种类型之间”。',
        q6: '回答会被保存或发送到别处吗？',
        a6: '不会。回答只在浏览器里计算，不会发送到任何地方。访问统计（Google Analytics 4）只匿名统计页面路径，不发送回答和分数。不使用本地存储。所以刷新后回答就会消失。在结果页按“复制链接”后，地址末尾（#r=…）会带上两个数字；把这条链接发给别人，那些数字也会一起被看到。',
        q7: '如果对结果不满意，可以重做吗？',
        a7: '当然可以。结果就像照出那一刻自己的镜子，过几天或心情不同时再做，可能会不一样。随时可以用“重新开始”从头再来。',
        q8: '如果难受的心情一直持续怎么办？',
        a8: '这个测试不能确认你的心理健康状态。如果担心的心情持续很久，或因人际关系让日常生活很吃力，请和心理健康专业人士或咨询机构（韩国可拨打精神健康咨询电话109等）聊一聊。'
      },
      refs: {
        kicker: 'REFERENCES',
        title: '参考文献',
        note: '参考了依恋理论与成人依恋两条轴（焦虑·回避）的概念，本站的题目、计分和解析均为全新编写。没有拿取或照搬其他机构的测验题目。'
      },
      cta: { title: '现在，来认识两条轴上的自己吧？', sub: '24题 · 约3〜4分钟 · 免费 · 无需登录', btn: '开始测试' },
      test: {
        aria: '依恋类型测试',
        hint: '最近2〜3个月 · 以亲近关系为准',
        progress: '进度',
        prev: '上一题',
        next: '下一题',
        result: '查看结果',
        memo: '现在没有恋人也没关系。请回想最近亲近的人（暧昧对象、挚友、家人等）与你的关系。<br>回答只在本机计算。刷新后回答会消失。'
      },
      result: {
        aria: '依恋类型结果',
        eyebrow: '我的依恋类型',
        shared: '正在查看分享的结果。想自己测一测，请按<strong>重新开始</strong>。'
      },
      res: {
        chart: {
          title: '双轴图表',
          hint: '焦虑 · 回避 0–100',
          caption: '横轴是<strong>焦虑</strong>（担心、想被确认的心情），纵轴是<strong>回避</strong>（拉开距离）。圆点是“我”的位置。中间灰色带是临界区间（45~55），高（55~100）·低（0~45）·临界（46~54）不是标准常模，而是<strong>本站自有标准</strong>。数字没有优劣。'
        },
        table: {
          title: '分数表',
          hint: '12题 × 0~4分',
          th1: '轴',
          th2: '合计<br><span>/ 48</span>',
          th3: '百分制<br><span>换算</span>',
          th4: '显示区间',
          note: '反向题（每条轴3题）按4−回答计算。百分制换算为合计÷48×100后四舍五入。区间为低(0~45)·临界(46~54)·高(55~100)，不是标准常模，而是本站的显示标准。任一条轴落在临界区间时，也会一并显示为“两种类型之间”。'
        },
        types: { title: '四种类型一览', lead: '四种类型没有好坏之分。同一个人也会随情况在几种类型之间来回。' },
        btn: { card: '保存结果（卡片 PNG）', link: '复制链接', retry: '重新开始' },
        disclaimer: '这个结果是用于娱乐与自我理解的自制免费测试的参考资料。不是标准化心理测验，也不确定心理健康状态、性格或关系。不是诊断别人的工具。分数高低不是优劣。如果难受的心情持续很久，请和专业人士谈一谈。'
      },
      items: {
        ad: '[广告] · Coupang Partners',
        title: '与这个结果一起看看也不错',
        lead: '三件适合搭配依恋类型结果一起看的书和记录物品。',
        tag1: '依恋类型指南',
        tag2: '依恋心理入门',
        tag3: '情绪记录',
        rocket: '火箭配送',
        link: '去看看',
        note: '价格和库存在2026年12月24日确认，之后可能变化。物品只是介绍选项，不保证特定效果。',
        disclosure: '本帖是 Coupang Partners 活动的一部分，我们会按成交获得一定比例的佣金。'
      },
      footer: {
        disclaimer: '「依恋类型一张」是用于娱乐与自我理解的免费自制测试。不是标准化心理测验或医学诊断，也不是诊断别人的工具。借鉴依恋理论（Bowlby·Ainsworth）与成人依恋两条轴（焦虑·回避）的概念，题目、计分和解析均为全新编写。',
        series: '免费「一张」系列 · 查看其他免费测试 →',
        privacy: '隐私政策',
        copy: '© 2026 依恋类型一张'
      },
      dialog: {
        title: '结果卡片已完成',
        imgalt: '依恋类型一张的结果卡片图片',
        hint: '在手机上长按图片选择“保存到相册”，或按下方保存按钮。',
        save: '保存图片',
        close: '关闭'
      },
      noscript: '这个测试需要开启 JavaScript 才能进行。',
      js: {
        confirm: {
          leaveTest: '测试进行中。回到首页回答会消失。确定离开吗？',
          restartOld: '已有之前的回答。要重新开始吗？',
          retry: '要清除现在的结果并从头开始吗？'
        },
        q: { missing: '还有{n}道题没有回答。请从第{i}题开始作答。' },
        res: {
          myEyebrow: '我的依恋类型 · {anx}{anxSide} · {avo}{avoSide}',
          myEyebrowBorder: '我的依恋类型 · 两种类型之间',
          sharedEyebrow: '分享的依恋类型',
          between2: '两种类型之间',
          between4: '四种类型之间',
          titleOne: '{a}与{b}之间',
          titleMany: '{a}·两种类型之间',
          matchOne: '{axis}落在临界区间（{pct}分）。可以看作在{a}与{b}之间，所以一并收录了两种类型的解析。',
          matchMany: '焦虑（{anx}分）和回避（{avo}分）都落在临界区间（46~54）。难以归到一侧，可看作偏{primary}倾向、处在四种类型之间。',
          chipAxis: '{axis} {pct}分 · {band}',
          axisAria: '{axis} {pct}分，{band}',
          chartDesc: '四象限图表。焦虑 {anxPct}分（{anxBand}），回避 {avoPct}分（{avoBand}）。{summary}',
          summaryOne: '{a}与{b}之间。',
          summaryMany: '偏{a}，两种类型之间。',
          summaryNone: '呈现为{a}。',
          rolePrimary: '我的依恋类型',
          roleTogether: '一起看看的类型',
          roleNear: '接近的类型',
          tagTop: '现在的我',
          tagNear: '接近的类型',
          listStrengths: '长处',
          listCautions: '注意点',
          listTips: '今日小贴士',
          typeMe: '关系中的我',
          typeAria: '{name} 解析',
          toastCopied: '已复制结果链接',
          toastCopyfail: '复制失败。请长按地址栏复制。',
          docTitle: '{name} · 依恋类型一张'
        }
      },
      scale: { 0: '完全不是', 1: '不太是', 2: '一般', 3: '是', 4: '非常是这样' },
      band: { H: '高', B: '临界', L: '低', highSide: '偏高', lowSide: '偏低' },
      card: {
        brand: '依恋类型一张',
        sub: '从焦虑与回避看我的关系',
        myType: '我的依恋类型',
        myTypeBorder: '我的依恋类型 · 两种类型之间',
        betweenOne: '{a}与{b}之间',
        betweenMany: '{a}·两种类型之间',
        anxAxis: '焦虑 →',
        avoAxis: '回避 →',
        me: '我',
        scoresTitle: '双轴分数',
        pts: '{pct}分',
        bandScore: '{band} ({pct}/100)',
        midNote: '中线 = 50分（本站标准）',
        footerRight: '24题 · 免费测试',
        d1: '用于娱乐与自我理解的自制免费测试。',
        d2: '不是标准化心理测验或医学诊断。'
      },
      tail: {
        kicker: 'NEXT TEST',
        title: '试试下一个测试',
        lead: '也可以继续做其他免费的「一张」测试。',
        egogram: { name: '自我图一张', desc: '用五种自我状态看自己' },
        enneagram: { name: '九型人格一张', desc: '从9种性格类型看自己' },
        sajuMatch: { name: '四柱一张 · 两人配对', desc: '两人一起看的今日运势与配对', cta: '看两人配对' },
        sajuNewyear: { name: '四柱一张 · 2027新年运势', desc: '提前看2027年一整年的运势', cta: '看新年运势' },
        seong: { name: '偏好一张 (19+)', desc: '成人偏好测试 · 满19周岁' },
        open: '去试试 →'
      }
    }
  });

  if (document.body) init();
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
