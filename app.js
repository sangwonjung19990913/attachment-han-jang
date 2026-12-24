/* 애착유형 한 장 — app.js
 * 응답은 브라우저 안에서만 계산합니다. 서버 전송·로컬 저장소·응답 추적 없음.
 * 방문 통계는 analytics.js(GA4)가 쿼리스트링·#해시를 뗀 페이지 경로만 보냅니다.
 */
(function () {
  'use strict';

  // 다국어: i18n.js(화면 문구) · i18n-content.js(24문항·유형) — 한국어 원문은 아래 상수에 그대로 두고
  // 번역이 없을 때(또는 ko)는 한국어 원문을 fallback 으로 쓴다. localStorage 는 쓰지 않는다.
  var I18N = window.AttachmentI18n || null;
  function T(key, vars, fallback) {
    return I18N ? I18N.t(key, vars, fallback) : (fallback !== undefined ? fallback : key);
  }
  function langNow() { return I18N ? I18N.getLang() : 'ko'; }
  function itemText(i) { return T('questions.' + i, null, ITEMS[i].text); }
  function scaleLabel(v) { return T('scale.' + v, null, SCALE[v].label); }
  function bandLabel(level) { return T('band.' + level, null, BANDS[level].label); }
  function axisName(axis) { return T('axis.' + axis + '.name', null, AXIS_INFO[axis].ko); }
  function axisEn(axis) { return T('axis.' + axis + '.en', null, AXIS_INFO[axis].en); }
  function axisDesc(axis) { return T('axis.' + axis + '.desc', null, AXIS_INFO[axis].desc); }
  function quadName(code) { return T('type.' + code + '.name', null, TYPES[code].name); }
  function typeBadge(code) { return T('type.' + code + '.badge', null, TYPES[code].name.slice(0, 2)); }
  function typeOf(code) {
    var b = TYPES[code];
    return {
      code: code,
      name: T('types.' + code + '.name', null, b.name),
      en: b.en,
      axes: T('types.' + code + '.axes', null, b.axes),
      color: b.color,
      shortDesc: T('types.' + code + '.shortDesc', null, b.shortDesc),
      tagline: T('types.' + code + '.tagline', null, b.tagline),
      me: T('types.' + code + '.me', null, b.me),
      strengths: [0, 1, 2].map(function (k) { return T('types.' + code + '.strengths.' + k, null, b.strengths[k]); }),
      cautions: [0, 1].map(function (k) { return T('types.' + code + '.cautions.' + k, null, b.cautions[k]); }),
      tips: [0, 1].map(function (k) { return T('types.' + code + '.tips.' + k, null, b.tips[k]); })
    };
  }

  var AXES = ['ANX', 'AVO'];

  var AXIS_INFO = {
    ANX: { code: 'ANX', ko: '불안', en: 'Anxiety', desc: '버려질까 걱정되고 확인받고 싶은 마음이 얼마나 올라오는지' },
    AVO: { code: 'AVO', ko: '회피', en: 'Avoidance', desc: '가까워질수록 거리를 두고 혼자 있고 싶어지는 정도' }
  };

  var TYPE_ORDER = ['secure', 'anxious', 'avoidant', 'fearful'];

  var TYPES = {
    secure: {
      code: 'secure',
      name: '안정형',
      en: 'Secure',
      axes: '불안 낮음 · 회피 낮음',
      color: '#2E8B74',
      shortDesc: '가까움도 거리도 편안해요. 신뢰와 표현이 자연스러워요.',
      tagline: '가까움도 거리도, 편안하게 오갈 수 있어요.',
      me: '가까운 관계에서 안정형으로 나타났어요. 상대를 믿고 기대는 일이 자연스럽고, 연락이 잠시 뜸해도 “별일 아니겠지” 하고 마음을 놓을 수 있어요. 내 기분과 바람을 솔직하게 말하면서도 상대의 입장을 함께 살피는 편이에요. 다툰 뒤에도 관계가 다시 좋아질 거라는 믿음이 있어, 감정을 정리한 다음 대화로 풀어 가는 힘이 있어요.',
      strengths: [
        '상대를 믿고 기대는 데 부담이 없어요',
        '감정을 솔직하게 말하면서도 차분함을 잃지 않아요',
        '다툰 뒤에 관계를 회복하는 힘이 있어요'
      ],
      cautions: [
        '안정적인 만큼 상대의 불안 신호를 “괜한 걱정”으로 가볍게 넘기기 쉬워요',
        '혼자서도 잘 버티다 보니 힘들 때 도움을 늦게 요청할 수 있어요'
      ],
      tips: [
        '오늘은 가까운 사람에게 고마운 점을 한 문장으로 말해 보기',
        '상대가 기분이 가라앉아 보이면 해결보다 “많이 힘들었겠다” 한마디 먼저 건네기'
      ]
    },
    anxious: {
      code: 'anxious',
      name: '불안형',
      en: 'Anxious-Preoccupied',
      axes: '불안 높음 · 회피 낮음',
      color: '#D4586E',
      shortDesc: '자주 확인하고 싶고, 버려질까 걱정해요.',
      tagline: '가까이 있고 싶어서 자꾸 확인하고 싶어져요.',
      me: '가까운 관계에서 불안형으로 나타났어요. 관계가 잘 이어지고 있는지 자주 살피고, 연락이나 말투의 작은 변화에도 마음이 잘 흔들려요. “나를 좋아하는 걸까?” 싶은 생각이 들어도, 그만큼 관계를 소중히 여기고 깊이 아끼는 마음이 크다는 뜻이에요. 다만 확인받고 싶은 마음이 커지면 상대에게 자주 물어보거나 혼자 걱정을 키우는 일이 생길 수 있어요.',
      strengths: [
        '상대의 기분과 작은 변화를 누구보다 잘 알아차려요',
        '관계를 위해 먼저 다가가고 노력해요',
        '좋아하는 마음을 숨기지 않고 표현해요'
      ],
      cautions: [
        '답장이 늦거나 말투가 달라지면 혼자서 나쁜 쪽으로 상상하기 쉬워요',
        '확인받고 싶은 마음이 커지면 상대가 숨이 막힐 수 있어요'
      ],
      tips: [
        '불안이 올라올 때 “지금 내가 상상한 건 사실인가?” 하고 한 번 적어 보기',
        '확인을 묻기 전에 “나 지금 조금 불안해”라고 내 기분부터 말해 보기'
      ]
    },
    avoidant: {
      code: 'avoidant',
      name: '회피형',
      en: 'Dismissing-Avoidant',
      axes: '불안 낮음 · 회피 높음',
      color: '#5B6FA8',
      shortDesc: '가까워질수록 거리를 두고 싶어져요.',
      tagline: '가까워질수록 혼자만의 숨을 찾게 돼요.',
      me: '가까운 관계에서 회피형으로 나타났어요. 혼자 있는 시간이 편안하고, 속마음을 깊이 드러내거나 누군가에게 기대는 일이 어색하게 느껴져요. 힘든 일도 스스로 정리하려는 자립심이 강하고, 감정에 휩쓸리지 않고 침착함을 지키는 편이에요. 다만 마음이 가까워지는 순간 부담을 느껴 슬그머니 거리를 두게 되면, 상대는 “나를 멀리한다”고 느낄 수 있어요.',
      strengths: [
        '혼자서도 잘 정리하고 스스로를 지탱하는 힘이 있어요',
        '감정에 휩쓸리지 않고 침착하게 판단해요',
        '서로의 공간을 존중하고 얽매이지 않아요'
      ],
      cautions: [
        '가까워질 때마다 거리를 두고 싶어지는 마음을 상대는 거절로 받아들일 수 있어요',
        '힘들어도 혼자 해결하려다 곁을 놓치기 쉬워요'
      ],
      tips: [
        '오늘은 사소한 속마음 하나를 상대에게 솔직하게 꺼내 보기',
        '혼자 있고 싶을 때는 “네가 싫어서가 아니라 잠시 정리할 시간이 필요해”라고 말해 주기'
      ]
    },
    fearful: {
      code: 'fearful',
      name: '혼란형',
      en: 'Fearful-Avoidant',
      axes: '불안 높음 · 회피 높음',
      color: '#8A5CA8',
      shortDesc: '가까워지고 싶으면서도, 가까워지면 불안해져요.',
      tagline: '가까이 가고 싶으면서도, 가까워지면 불안해져요.',
      me: '가까운 관계에서 혼란형으로 나타났어요. 누군가와 깊이 가까워지고 싶은 마음과, 가까워질수록 상처받을까 봐 거리를 두고 싶은 마음이 함께 올라와요. 그래서 다가갔다가 물러서기를 반복하거나, 속마음을 드러내고 나서 후회하기도 해요. 이 두 마음이 함께 있다는 건 관계를 진심으로 원하면서 동시에 조심하고 있다는 뜻이에요.',
      strengths: [
        '사람과 관계에 대한 감수성과 관찰력이 섬세해요',
        '상처를 잘 알기 때문에 다른 사람의 아픔에도 깊이 공감해요',
        '관계를 소중히 여기기에 오가는 마음이 크고 진심이에요'
      ],
      cautions: [
        '다가갔다 물러서기를 반복하면 상대와 나 모두 지칠 수 있어요',
        '불안할 때 충동적으로 관계를 정리하려는 마음이 들기 쉬워요'
      ],
      tips: [
        '마음이 요동칠 때는 답장·결정을 미루고 하루 뒤에 다시 보기',
        '믿을 만한 사람에게 “가깝고 싶은데 무서워”라고 솔직하게 말해 보기'
      ]
    }
  };

  // 자체 표시 구간 (표준 규준 아님). 100점 환산 기준: H 55~100 · B 46~54 · L 0~45
  var BANDS = {
    H: { key: 'H', label: '높음', range: '55–100' },
    B: { key: 'B', label: '경계', range: '46–54' },
    L: { key: 'L', label: '낮음', range: '0–45' }
  };

  // 자체 창작 24문항 (불안 12 · 회피 12, 각 축에 역문항 3개). 화면에는 두 축을 번갈아 제시.
  var ITEMS = [
    { axis: 'ANX', rev: false, text: '상대의 답장이 평소보다 늦으면 이유가 궁금해서 휴대폰을 자꾸 확인한다.' },
    { axis: 'AVO', rev: false, text: '상대가 내 속마음을 깊이 물어보면 어디까지 말해야 할지 부담스럽다.' },
    { axis: 'ANX', rev: false, text: '상대가 기분이 안 좋아 보이면 내가 뭘 잘못했나 싶어 먼저 마음을 살핀다.' },
    { axis: 'AVO', rev: false, text: '힘든 일이 생겨도 상대에게 털어놓기보다 혼자 정리하는 편이다.' },
    { axis: 'ANX', rev: true,  text: '상대의 연락이 늦어도 별일 있나 싶을 뿐 크게 신경 쓰이지 않는다.' },
    { axis: 'AVO', rev: false, text: '관계가 가까워질수록 혼자만의 시간이 더 필요해진다.' },
    { axis: 'ANX', rev: false, text: '관계가 조금 멀어지는 느낌이 들면 확인하고 싶어서 연락을 하게 된다.' },
    { axis: 'AVO', rev: false, text: '상대가 자주 애정을 표현하면 고맙지만 살짝 부담스러울 때가 있다.' },
    { axis: 'ANX', rev: false, text: '상대가 다른 사람과 친하게 지내는 걸 보면 괜히 신경이 쓰인다.' },
    { axis: 'AVO', rev: true,  text: '힘들 때 솔직하게 도와달라고 말하는 편이다.' },
    { axis: 'ANX', rev: false, text: '“나를 좋아하는 걸까?” 하는 생각이 갑자기 들 때가 자주 있다.' },
    { axis: 'AVO', rev: false, text: '고민을 의논하기보다 “괜찮아”라고 말하고 넘어가는 편이다.' },
    { axis: 'ANX', rev: false, text: '다툰 뒤에는 상대가 나를 떠날까 봐 먼저 화해하고 싶어진다.' },
    { axis: 'AVO', rev: false, text: '나를 많이 의지하려는 사람을 보면 거리를 두고 싶어진다.' },
    { axis: 'ANX', rev: true,  text: '관계가 잠시 소원해져도 괜찮아질 거라고 마음이 놓인다.' },
    { axis: 'AVO', rev: false, text: '다툰 뒤에 대화로 풀기보다 혼자 시간을 두고 식히는 쪽이다.' },
    { axis: 'ANX', rev: false, text: '내 마음을 표현했는데 반응이 시원치 않으면 하루 종일 그 장면이 떠오른다.' },
    { axis: 'AVO', rev: false, text: '상대가 내 일상까지 자세히 챙기려 하면 숨 막힐 때가 있다.' },
    { axis: 'ANX', rev: false, text: '상대가 바빠서 연락이 뜸하면 나랑 멀어지려는 건 아닌지 생각하게 된다.' },
    { axis: 'AVO', rev: true,  text: '내 약한 모습을 보여도 상대가 나를 있는 그대로 받아 줄 거라 믿는다.' },
    { axis: 'ANX', rev: false, text: '상대가 약속을 갑자기 미루면 나를 덜 중요하게 여기는 건 아닌지 걱정된다.' },
    { axis: 'AVO', rev: false, text: '마음이 깊어지는 게 느껴지면 괜히 상대의 단점이 눈에 들어온다.' },
    { axis: 'ANX', rev: true,  text: '혼자 있는 시간이 길어도 관계에 대한 걱정으로 마음이 어지럽지는 않다.' },
    { axis: 'AVO', rev: true,  text: '가까운 사람에게 기대는 일이 나에게 자연스럽다.' }
  ];

  var SCALE = [
    { v: 0, label: '전혀 아니다' },
    { v: 1, label: '별로 아니다' },
    { v: 2, label: '보통이다' },
    { v: 3, label: '그렇다' },
    { v: 4, label: '매우 그렇다' }
  ];

  var DEFAULT_TITLE = '애착유형 한 장 — 불안과 회피로 보는 내 관계';
  var TOTAL = ITEMS.length; // 24
  var MAX_SUM = 48; // 축마다 12문항 × 0~4

  /* ---------- scoring ---------- */

  function pctOf(sum) {
    return Math.round((sum / MAX_SUM) * 100);
  }

  // 자체 표시 구간: 높음 55~100 · 경계 46~54 · 낮음 0~45
  function levelOf(pct) {
    if (pct >= 55) return 'H';
    if (pct <= 45) return 'L';
    return 'B';
  }

  function sideHigh(pct) {
    return pct >= 50;
  }

  function typeCodeFor(anxHigh, avoHigh) {
    if (!anxHigh && !avoHigh) return 'secure';
    if (anxHigh && !avoHigh) return 'anxious';
    if (!anxHigh && avoHigh) return 'avoidant';
    return 'fearful';
  }

  // answers: 길이 24 배열, 각 값 0..4 또는 null
  function computeSums(answers) {
    var sums = { ANX: 0, AVO: 0 };
    for (var i = 0; i < ITEMS.length; i++) {
      var r = answers[i];
      if (r === null || r === undefined) continue;
      var item = ITEMS[i];
      sums[item.axis] += item.rev ? (4 - r) : r;
    }
    return sums;
  }

  function analyze(sums) {
    var anxPct = pctOf(sums.ANX);
    var avoPct = pctOf(sums.AVO);
    var anxLevel = levelOf(anxPct);
    var avoLevel = levelOf(avoPct);
    var anxHigh = sideHigh(anxPct);
    var avoHigh = sideHigh(avoPct);
    var primary = typeCodeFor(anxHigh, avoHigh);
    var neighbors = [];
    if (anxLevel === 'B' && avoLevel === 'B') {
      neighbors.push(typeCodeFor(!anxHigh, avoHigh));
      neighbors.push(typeCodeFor(anxHigh, !avoHigh));
      neighbors.push(typeCodeFor(!anxHigh, !avoHigh));
    } else if (anxLevel === 'B') {
      neighbors.push(typeCodeFor(!anxHigh, avoHigh));
    } else if (avoLevel === 'B') {
      neighbors.push(typeCodeFor(anxHigh, !avoHigh));
    }
    neighbors = neighbors.filter(function (c, i, arr) { return c !== primary && arr.indexOf(c) === i; });
    return {
      anxPct: anxPct,
      avoPct: avoPct,
      anxLevel: anxLevel,
      avoLevel: avoLevel,
      anxHigh: anxHigh,
      avoHigh: avoHigh,
      primary: primary,
      neighbors: neighbors,
      borderline: neighbors.length > 0
    };
  }

  /* ---------- DOM ---------- */

  var $ = function (id) { return document.getElementById(id); };

  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var brandLink = $('brand-link');
  var qCounter = $('q-counter');
  var qProgress = $('q-progress');
  var qProgressFill = $('q-progress-fill');
  var qCard = $('q-card');
  var qNumber = $('q-number');
  var qText = $('q-text');
  var qOptions = $('q-options');
  var qNote = $('q-note');
  var btnPrev = $('btn-prev');
  var btnNext = $('btn-next');

  var resEyebrow = $('res-eyebrow');
  var resTitle = $('res-title');
  var resTagline = $('res-tagline');
  var resMatch = $('res-match');
  var resChips = $('res-chips');
  var resSharedNote = $('res-shared-note');
  var resChart = $('res-chart');
  var resTableBody = $('res-table-body');
  var resTypeArea = $('res-type-area');
  var resAllTypes = $('res-all-types');
  var chartDesc = $('chart-desc');

  var btnCard = $('btn-card');
  var btnLink = $('btn-link');
  var btnRetry = $('btn-retry');

  var dialog = $('card-dialog');
  var cardPreview = $('card-preview');
  var cardDownload = $('card-download');
  var cardDialogClose = $('card-dialog-close');

  var toastEl = $('toast');

  /* ---------- state ---------- */

  var answers = new Array(TOTAL).fill(null);
  var current = 0;
  var currentView = 'home';
  var advanceTimer = null;
  var currentSums = null;
  var currentAnalysis = null;
  var isSharedView = false;
  var objectUrl = null;

  /* ---------- toast ---------- */

  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ---------- views ---------- */

  function showView(name) {
    currentView = name;
    views.forEach(function (v) { v.hidden = (v.getAttribute('data-view') !== name); });
    document.body.setAttribute('data-view', name);
    if (name === 'home') {
      document.title = T('meta.title', null, DEFAULT_TITLE);
    }
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (e) {
      window.scrollTo(0, 0);
    }
  }

  function clearAnswers() {
    clearTimeout(advanceTimer);
    answers = new Array(TOTAL).fill(null);
    current = 0;
  }

  function goHome() {
    if (currentView === 'test' && answers.some(function (a) { return a !== null; })) {
      if (!window.confirm(T('js.confirm.leaveTest', null, '검사 중이에요. 처음 화면으로 나가면 답변이 사라져요. 나갈까요?'))) return;
    }
    clearAnswers();
    currentSums = null;
    currentAnalysis = null;
    isSharedView = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    showView('home');
  }

  function startTest() {
    if (currentView !== 'test' && answers.some(function (a) { return a !== null; })) {
      if (!window.confirm(T('js.confirm.restartOld', null, '이전 응답이 있어요. 처음부터 다시 시작할까요?'))) return;
    }
    clearAnswers();
    currentSums = null;
    currentAnalysis = null;
    isSharedView = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    showView('test');
    renderQuestion();
  }

  /* ---------- test ---------- */

  var optionEls = [];

  function buildOptions() {
    SCALE.forEach(function (sc) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'option';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', 'false');
      b.setAttribute('data-value', String(sc.v));
      b.tabIndex = -1;
      var dot = document.createElement('span');
      dot.className = 'option-dot';
      dot.setAttribute('aria-hidden', 'true');
      var label = document.createElement('span');
      label.className = 'option-label';
      label.textContent = scaleLabel(sc.v);
      var num = document.createElement('span');
      num.className = 'option-num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = String(sc.v);
      b.appendChild(dot);
      b.appendChild(label);
      b.appendChild(num);
      b.addEventListener('click', function () { selectOption(sc.v); });
      optionEls.push(b);
      qOptions.appendChild(b);
    });

    qOptions.addEventListener('keydown', function (e) {
      var idx = optionEls.indexOf(document.activeElement);
      if (idx === -1) return;
      var next = -1;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = Math.min(optionEls.length - 1, idx + 1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = Math.max(0, idx - 1);
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = optionEls.length - 1;
      if (next !== -1) {
        e.preventDefault();
        optionEls[next].focus();
      }
    });
  }

  function refreshOptionLabels() {
    optionEls.forEach(function (el, i) {
      var label = el.querySelector('.option-label');
      if (label) label.textContent = scaleLabel(i);
    });
  }

  function updateOptions() {
    var val = answers[current];
    optionEls.forEach(function (el, i) {
      var checked = val === i;
      el.setAttribute('aria-checked', checked ? 'true' : 'false');
      el.tabIndex = (checked || (val === null && i === 0)) ? 0 : -1;
    });
  }

  function hideNote() {
    qNote.hidden = true;
    qNote.textContent = '';
  }

  function showNote(msg) {
    qNote.textContent = msg;
    qNote.hidden = false;
  }

  function renderQuestion() {
    var i = current;
    var item = ITEMS[i];
    hideNote();

    qCounter.innerHTML = (i + 1) + ' <span>/ ' + TOTAL + '</span>';
    qProgress.setAttribute('aria-valuenow', String(i + 1));
    qProgress.setAttribute('aria-valuetext', (i + 1) + ' / ' + TOTAL);
    qProgressFill.style.width = (((i + 1) / TOTAL) * 100).toFixed(2) + '%';

    qNumber.textContent = String(i + 1);
    qText.textContent = itemText(i);
    updateOptions();

    btnPrev.disabled = (i === 0);
    btnNext.textContent = (i === TOTAL - 1) ? T('test.result', null, '결과 보기') : T('test.next', null, '다음');

    // 문항 전환 애니메이션 재시작
    qCard.style.animation = 'none';
    void qCard.offsetWidth;
    qCard.style.animation = '';

    try { qText.focus({ preventScroll: true }); } catch (e) { qText.focus(); }
  }

  function goTo(index) {
    clearTimeout(advanceTimer);
    current = Math.max(0, Math.min(TOTAL - 1, index));
    renderQuestion();
  }

  function selectOption(v) {
    var idx = current;
    var was = answers[idx];
    answers[idx] = v;
    hideNote();
    updateOptions();
    clearTimeout(advanceTimer);
    if (idx < TOTAL - 1) {
      // 답을 고치지 않고 처음 고를 때는 잠시 뒤 다음 문항으로
      advanceTimer = setTimeout(function () {
        if (current === idx && currentView === 'test') goTo(idx + 1);
      }, was === null ? 260 : 400);
    }
  }

  btnPrev.addEventListener('click', function () {
    if (current > 0) goTo(current - 1);
  });

  btnNext.addEventListener('click', function () {
    clearTimeout(advanceTimer);
    if (current < TOTAL - 1) {
      goTo(current + 1);
      return;
    }
    var firstUnanswered = answers.indexOf(null);
    if (firstUnanswered !== -1) {
      var missing = answers.filter(function (a) { return a === null; }).length;
      goTo(firstUnanswered);
      showNote(T('js.q.missing', { n: missing, i: firstUnanswered + 1 }, '답하지 않은 문항이 ' + missing + '개 있어요. ' + (firstUnanswered + 1) + '번 문항부터 답해 주세요.'));
      return;
    }
    finishTest();
  });

  function finishTest() {
    clearTimeout(advanceTimer);
    var sums = computeSums(answers);
    currentSums = sums;
    isSharedView = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    renderResult(sums, { shared: false });
    showView('result');
  }

  /* ---------- result ---------- */

  function bandPill(level) {
    return '<span class="band-pill band-' + level + '">' + bandLabel(level) + '</span>';
  }

  function axisKo(axis) { return axisName(axis); }

  function quadrantTint(code, opacity) {
    return 'fill="' + TYPES[code].color + '" fill-opacity="' + opacity + '"';
  }

  function buildQuadrantSVG(an) {
    var W = 360, H = 372;
    var px0 = 42, py0 = 14, size = 300;
    var px1 = px0 + size, py1 = py0 + size;
    var mx = px0 + size / 2, my = py0 + size / 2;
    var xOf = function (p) { return px0 + (p / 100) * size; };
    var yOf = function (p) { return py1 - (p / 100) * size; };
    var parts = [];
    parts.push('<svg class="chart-svg quad-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="chart-title chart-desc">');

    // 사분면 배경 (왼쪽 낮음 · 오른쪽 높음 / 위 높음 · 아래 낮음)
    parts.push('<rect x="' + px0 + '" y="' + py0 + '" width="' + (size / 2) + '" height="' + (size / 2) + '" ' + quadrantTint('avoidant', 0.11) + '/>');
    parts.push('<rect x="' + mx + '" y="' + py0 + '" width="' + (size / 2) + '" height="' + (size / 2) + '" ' + quadrantTint('fearful', 0.11) + '/>');
    parts.push('<rect x="' + px0 + '" y="' + my + '" width="' + (size / 2) + '" height="' + (size / 2) + '" ' + quadrantTint('secure', 0.13) + '/>');
    parts.push('<rect x="' + mx + '" y="' + my + '" width="' + (size / 2) + '" height="' + (size / 2) + '" ' + quadrantTint('anxious', 0.12) + '/>');

    // 경계 구간(45~55) 띠
    var b0x = xOf(45), b1x = xOf(55), b0y = yOf(55), b1y = yOf(45);
    parts.push('<rect x="' + b0x.toFixed(1) + '" y="' + py0 + '" width="' + (b1x - b0x).toFixed(1) + '" height="' + size + '" fill="#8A7B7F" fill-opacity="0.10"/>');
    parts.push('<rect x="' + px0 + '" y="' + b0y.toFixed(1) + '" width="' + size + '" height="' + (b1y - b0y).toFixed(1) + '" fill="#8A7B7F" fill-opacity="0.10"/>');

    // 바깥 테두리와 가운데 기준선
    parts.push('<rect x="' + px0 + '" y="' + py0 + '" width="' + size + '" height="' + size + '" fill="none" stroke="#DBCBC1" stroke-width="1.5"/>');
    parts.push('<line x1="' + mx + '" y1="' + py0 + '" x2="' + mx + '" y2="' + py1 + '" stroke="#C9B8B0" stroke-width="1.5" stroke-dasharray="5 5"/>');
    parts.push('<line x1="' + px0 + '" y1="' + my + '" x2="' + px1 + '" y2="' + my + '" stroke="#C9B8B0" stroke-width="1.5" stroke-dasharray="5 5"/>');

    // 사분면 이름
    var labels = [
      { code: 'avoidant', name: quadName('avoidant'), sub: T('quad.sub.avoidant', null, '불안↓ 회피↑'), x: px0 + 10, y: py0 + 22, anchor: 'start' },
      { code: 'fearful',  name: quadName('fearful'),  sub: T('quad.sub.fearful', null, '불안↑ 회피↑'),  x: px1 - 10, y: py0 + 22, anchor: 'end' },
      { code: 'secure',   name: quadName('secure'),   sub: T('quad.sub.secure', null, '불안↓ 회피↓'),   x: px0 + 10, y: py1 - 30, anchor: 'start' },
      { code: 'anxious',  name: quadName('anxious'),  sub: T('quad.sub.anxious', null, '불안↑ 회피↓'),  x: px1 - 10, y: py1 - 30, anchor: 'end' }
    ];
    labels.forEach(function (lb) {
      var on = lb.code === an.primary || an.neighbors.indexOf(lb.code) !== -1;
      var isMain = lb.code === an.primary;
      parts.push('<text x="' + lb.x + '" y="' + lb.y + '" text-anchor="' + lb.anchor + '" font-size="' + (isMain ? 15 : 13) + '" font-weight="800" fill="' + (isMain ? TYPES[lb.code].color : (on ? '#584A4E' : '#9A8B8F')) + '">' + lb.name + '</text>');
      parts.push('<text x="' + lb.x + '" y="' + (lb.y + 16) + '" text-anchor="' + lb.anchor + '" font-size="10.5" font-weight="700" fill="#8A7B7F">' + lb.sub + '</text>');
    });

    // 축 이름 (아래: 불안, 왼쪽: 회피)
    parts.push('<text x="' + (px0 + size / 2) + '" y="' + (py1 + 28) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#584A4E">' + T('quad.anxAxis', null, '불안 →') + '</text>');
    parts.push('<text x="' + px0 + '" y="' + (py1 + 28) + '" text-anchor="start" font-size="10.5" font-weight="700" fill="#8A7B7F">' + T('quad.low', null, '낮음') + '</text>');
    parts.push('<text x="' + px1 + '" y="' + (py1 + 28) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A7B7F">' + T('quad.high', null, '높음') + '</text>');
    parts.push('<text x="' + (px0 - 26) + '" y="' + (py0 + size / 2) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#584A4E" transform="rotate(-90 ' + (px0 - 26) + ' ' + (py0 + size / 2) + ')">' + T('quad.avoAxis', null, '회피 →') + '</text>');
    parts.push('<text x="' + (px0 - 8) + '" y="' + (py1 + 2) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A7B7F">' + T('quad.low', null, '낮음') + '</text>');
    parts.push('<text x="' + (px0 - 8) + '" y="' + (py0 + 12) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A7B7F">' + T('quad.high', null, '높음') + '</text>');

    // 내 위치
    var dx = xOf(an.anxPct), dy = yOf(an.avoPct);
    parts.push('<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="19" fill="#8F2444" fill-opacity="0.16"/>');
    parts.push('<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="11" fill="#8F2444" stroke="#FFFDF9" stroke-width="3"/>');
    parts.push('<text x="' + dx.toFixed(1) + '" y="' + (dy + 3.6).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFDF9">' + T('quad.me', null, '나') + '</text>');

    parts.push('</svg>');
    return parts.join('');
  }

  function buildAxisBars(an) {
    return AXES.map(function (axis) {
      var pct = axis === 'ANX' ? an.anxPct : an.avoPct;
      var level = axis === 'ANX' ? an.anxLevel : an.avoLevel;
      var name = axisName(axis);
      var en = axisEn(axis);
      return '' +
        '<div class="axis-row">' +
          '<div class="axis-head">' +
            '<span class="axis-name">' + name + (en ? ' <small>' + en + '</small>' : '') + '</span>' +
            '<span class="axis-val"><b>' + pct + '</b> / 100 ' + bandPill(level) + '</span>' +
          '</div>' +
          '<div class="axis-track" role="img" aria-label="' + T('js.res.axisAria', { axis: name, pct: pct, band: bandLabel(level) }, name + ' ' + pct + '점, ' + BANDS[level].label) + '">' +
            '<span class="axis-zone" aria-hidden="true"></span>' +
            '<span class="axis-fill axis-' + axis.toLowerCase() + '" style="width:' + pct + '%"></span>' +
          '</div>' +
        '</div>';
    }).join('');
  }

  function typeBlockHTML(code, roleLabel, isPrimary, compact) {
    var t = typeOf(code);
    var cls = 'type-card' + (isPrimary ? '' : ' type-card-secondary') + (compact ? ' type-card-compact' : '');
    var lists = '';
    if (!compact) {
      var strengths = t.strengths.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      var cautions = t.cautions.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      var tips = t.tips.map(function (x, i) { return '<li><span class="tip-num" aria-hidden="true">' + (i + 1) + '</span><span>' + x + '</span></li>'; }).join('');
      lists = '' +
        '<div class="type-lists">' +
          '<div class="list-col good"><h3>' + T('js.res.listStrengths', null, '강점') + ' <span class="count">3</span></h3><ul>' + strengths + '</ul></div>' +
          '<div class="list-col care"><h3>' + T('js.res.listCautions', null, '조심할 점') + ' <span class="count">2</span></h3><ul>' + cautions + '</ul></div>' +
          '<div class="list-col tips"><h3>' + T('js.res.listTips', null, '오늘의 팁') + ' <span class="count">2</span></h3><ul>' + tips + '</ul></div>' +
        '</div>';
    }
    return '' +
      '<section class="' + cls + '" aria-label="' + T('js.res.typeAria', { name: t.name }, t.name + ' 해설') + '" data-type="' + code + '">' +
        '<p class="type-eyebrow">' + roleLabel + ' · ' + t.axes + '</p>' +
        '<h2 class="type-name">' + t.name + '</h2>' +
        '<p class="type-tagline">' + t.tagline + '</p>' +
        '<h3 class="type-subhead">' + T('js.res.typeMe', null, '관계에서의 나') + '</h3>' +
        '<p class="type-summary">' + t.me + '</p>' +
        lists +
      '</section>';
  }

  function renderResult(sums, opts) {
    opts = opts || {};
    var an = analyze(sums);
    currentSums = sums;
    currentAnalysis = an;
    isSharedView = !!opts.shared;

    var primary = typeOf(an.primary);
    var nei = an.neighbors;

    // 머리말
    var between2 = T('js.res.between2', null, '두 유형 사이');
    var between4 = T('js.res.between4', null, '네 유형 사이');
    var eyebrow;
    if (opts.shared) eyebrow = T('js.res.sharedEyebrow', null, '공유받은 애착유형') + (an.borderline ? ' · ' + between2 : '');
    else if (an.borderline) eyebrow = T('js.res.myEyebrowBorder', null, '나의 애착유형 · 두 유형 사이');
    else eyebrow = T('js.res.myEyebrow', {
      anx: axisName('ANX'), anxSide: an.anxHigh ? T('band.highSide', null, '높음') : T('band.lowSide', null, '낮음'),
      avo: axisName('AVO'), avoSide: an.avoHigh ? T('band.highSide', null, '높음') : T('band.lowSide', null, '낮음')
    }, '나의 애착유형 · ' + axisName('ANX') + (an.anxHigh ? ' 높음' : ' 낮음') + ' · ' + axisName('AVO') + (an.avoHigh ? ' 높음' : ' 낮음'));
    resEyebrow.textContent = eyebrow;

    if (nei.length === 1) {
      resTitle.textContent = T('js.res.titleOne', { a: primary.name, b: typeOf(nei[0]).name }, primary.name + ' · ' + typeOf(nei[0]).name + ' 사이');
    } else if (nei.length > 1) {
      resTitle.textContent = T('js.res.titleMany', { a: primary.name }, primary.name + ' · 두 유형 사이');
    } else {
      resTitle.textContent = primary.name;
    }
    resTagline.textContent = primary.tagline;

    if (nei.length === 1) {
      var n = nei[0];
      var borderAxis = an.anxLevel === 'B' ? 'ANX' : 'AVO';
      var borderPct = borderAxis === 'ANX' ? an.anxPct : an.avoPct;
      resMatch.hidden = false;
      resMatch.textContent = T('js.res.matchOne', {
        axis: axisName(borderAxis), pct: borderPct, a: primary.name, b: typeOf(n).name
      }, axisName(borderAxis) + '가 경계 구간(' + borderPct + '점)에 걸쳐 있어요. ' + primary.name + '과 ' + typeOf(n).name + ' 사이로 볼 수 있어, 두 유형의 해설을 함께 담았어요.');
    } else if (nei.length > 1) {
      resMatch.hidden = false;
      resMatch.textContent = T('js.res.matchMany', {
        anx: an.anxPct, avo: an.avoPct, primary: primary.name
      }, '불안(' + an.anxPct + '점)과 회피(' + an.avoPct + '점)가 모두 경계 구간(46~54)에 걸쳐 있어요. 한쪽으로 단정하기 어려운 ' + primary.name + ' 쪽 경향으로 보며, 네 유형 사이에 있는 것으로 볼 수 있어요.');
    } else {
      resMatch.hidden = true;
      resMatch.textContent = '';
    }

    // 칩
    var chips = [];
    chips.push('<span class="chip chip-axis">' + T('js.res.chipAxis', { axis: axisName('ANX'), pct: an.anxPct, band: bandLabel(an.anxLevel) }, '불안 ' + an.anxPct + '점 · ' + bandLabel(an.anxLevel)) + '</span>');
    chips.push('<span class="chip chip-axis">' + T('js.res.chipAxis', { axis: axisName('AVO'), pct: an.avoPct, band: bandLabel(an.avoLevel) }, '회피 ' + an.avoPct + '점 · ' + bandLabel(an.avoLevel)) + '</span>');
    if (an.borderline) chips.push('<span class="chip chip-near">' + (nei.length === 1 ? between2 : between4) + '</span>');
    resChips.innerHTML = chips.join('');

    resSharedNote.hidden = !opts.shared;

    // 그래프
    resChart.innerHTML = buildQuadrantSVG(an) + buildAxisBars(an);
    var summary;
    if (nei.length === 1) summary = T('js.res.summaryOne', { a: primary.name, b: typeOf(nei[0]).name }, primary.name + '과 ' + typeOf(nei[0]).name + ' 사이.');
    else if (nei.length > 1) summary = T('js.res.summaryMany', { a: primary.name }, primary.name + ' 쪽, 두 유형 사이.');
    else summary = T('js.res.summaryNone', { a: primary.name }, primary.name + '으로 나타남.');
    chartDesc.textContent = T('js.res.chartDesc', {
      anxPct: an.anxPct, anxBand: bandLabel(an.anxLevel), avoPct: an.avoPct, avoBand: bandLabel(an.avoLevel), summary: summary
    }, '사분면 그래프. 불안 ' + an.anxPct + '점(' + bandLabel(an.anxLevel) + '), 회피 ' + an.avoPct + '점(' + bandLabel(an.avoLevel) + '). ' + summary);

    // 점수표
    var rows = AXES.map(function (axis) {
      var s = sums[axis];
      var pct = pctOf(s);
      var level = levelOf(pct);
      var name = axisName(axis);
      var en = axisEn(axis);
      var side = axis === 'ANX' ? an.anxHigh : an.avoHigh;
      var tag = level === 'B' ? '<span class="tag-near">' + bandLabel('B') + '</span>' : '';
      return '<tr' + (level === 'B' ? ' class="row-border"' : '') + '>' +
        '<td><div class="state-cell"><span class="code-chip code-' + axis.toLowerCase() + '">' + name + '</span>' +
          '<span class="state-label"><b>' + name + (en ? ' <small class="axis-en">' + en + '</small>' : '') + tag + '</b>' +
          '<small>' + axisDesc(axis) + '</small></span></div></td>' +
        '<td class="num">' + s + '</td>' +
        '<td class="num"><span class="pct">' + pct + '</span></td>' +
        '<td>' + bandPill(level) + '<small class="side-note">' + (side ? T('band.highSide', null, '높음 쪽') : T('band.lowSide', null, '낮음 쪽')) + '</small></td>' +
      '</tr>';
    }).join('');
    resTableBody.innerHTML = rows;

    // 유형 해설
    var blocks = [];
    blocks.push(typeBlockHTML(an.primary, T('js.res.rolePrimary', null, '나의 애착유형'), true, false));
    nei.forEach(function (code) {
      blocks.push(typeBlockHTML(code, nei.length === 1 ? T('js.res.roleTogether', null, '함께 살펴볼 유형') : T('js.res.roleNear', null, '가까운 유형'), false, nei.length > 1));
    });
    resTypeArea.innerHTML = blocks.join('');

    // 네 유형 한눈에
    var allRows = TYPE_ORDER.map(function (code) {
      var t = typeOf(code);
      var isPrimary = code === an.primary;
      var isNeighbor = nei.indexOf(code) !== -1;
      var badge = isPrimary ? '<span class="tag-top">' + T('js.res.tagTop', null, '지금 나') + '</span>' : (isNeighbor ? '<span class="tag-near">' + T('js.res.tagNear', null, '가까운 유형') + '</span>' : '');
      return '<li class="' + (isPrimary ? 'is-current' : '') + '">' +
        '<span class="sr-code type-dot type-' + code + '" aria-hidden="true">' + typeBadge(code) + '</span>' +
        '<div class="sr-info"><p class="sr-name">' + t.name + ' <small>' + t.axes + '</small>' + badge + '</p>' +
          '<p class="sr-desc">' + t.shortDesc + '</p></div>' +
      '</li>';
    }).join('');
    resAllTypes.innerHTML = allRows;

    document.title = T('js.res.docTitle', { name: resTitle.textContent }, resTitle.textContent + ' · 애착유형 한 장');
  }

  /* ---------- link copy ---------- */

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  btnLink.addEventListener('click', function () {
    if (!currentSums) return;
    var url = location.origin + location.pathname + location.search + '#r=' + currentSums.ANX + '-' + currentSums.AVO;
    function done(ok) {
      if (ok) toast(T('js.res.toastCopied', null, '결과 링크를 복사했어요'));
      else toast(T('js.res.toastCopyfail', null, '복사하지 못했어요. 주소를 길게 눌러 복사해 주세요.'));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(fallbackCopy(url)); });
    } else {
      done(fallbackCopy(url));
    }
  });

  btnRetry.addEventListener('click', function () {
    var hasAnswers = answers.some(function (a) { return a !== null; });
    if (hasAnswers && !isSharedView) {
      if (!window.confirm(T('js.confirm.retry', null, '지금 결과를 지우고 처음부터 다시 시작할까요?'))) return;
    }
    clearAnswers();
    currentSums = null;
    currentAnalysis = null;
    isSharedView = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    showView('test');
    renderQuestion();
  });

  /* ---------- result card (canvas 1080×1350) ---------- */

  var CARD_FONT = '"Noto Sans CJK KR", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "Pretendard", sans-serif';

  function rr(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      var radii = Array.isArray(r) ? r : [r, r, r, r];
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radii);
      return;
    }
    var tl = Array.isArray(r) ? r[0] : r;
    var tr = Array.isArray(r) ? r[1] : r;
    var br = Array.isArray(r) ? r[2] : r;
    var bl = Array.isArray(r) ? r[3] : r;
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.arcTo(x + w, y, x + w, y + tr, tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
    ctx.lineTo(x + bl, y + h);
    ctx.arcTo(x, y + h, x, y + h - bl, bl);
    ctx.lineTo(x, y + tl);
    ctx.arcTo(x, y, x + tl, y, tl);
    ctx.closePath();
  }

  // 로고 마크: 겹쳐진 두 고리 (불안·회피 두 축 / 서로 이어진 관계)
  function drawLogoMark(ctx, x, y, s) {
    rr(ctx, x, y, s, s, s * 0.29);
    ctx.fillStyle = '#8F2444';
    ctx.fill();
    var k = s / 48;
    ctx.lineWidth = 3.4 * k;
    ctx.strokeStyle = '#F7F2EA';
    ctx.beginPath(); ctx.arc(x + 19 * k, y + 24 * k, 10 * k, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#E8826F';
    ctx.beginPath(); ctx.arc(x + 29 * k, y + 24 * k, 10 * k, 0, Math.PI * 2); ctx.stroke();
  }

  function setFont(ctx, size, weight) {
    ctx.font = (weight || 700) + ' ' + size + 'px ' + CARD_FONT;
  }

  function drawText(ctx, text, x, y, size, weight, color, align) {
    setFont(ctx, size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, x, y);
  }

  function drawTextFit(ctx, text, x, y, size, weight, color, align, maxWidth) {
    var s = size;
    setFont(ctx, s, weight);
    while (s > 12 && ctx.measureText(text).width > maxWidth) {
      s -= 1;
      setFont(ctx, s, weight);
    }
    drawText(ctx, text, x, y, s, weight, color, align);
  }

  function wrapLines(ctx, text, maxWidth) {
    var words = text.split(' ');
    var lines = [];
    var line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width <= maxWidth) {
        line = test;
        return;
      }
      if (line) lines.push(line);
      if (ctx.measureText(w).width <= maxWidth) {
        line = w;
        return;
      }
      var part = '';
      for (var i = 0; i < w.length; i++) {
        var t2 = part + w[i];
        if (ctx.measureText(t2).width > maxWidth && part) {
          lines.push(part);
          part = w[i];
        } else {
          part = t2;
        }
      }
      line = part;
    });
    if (line) lines.push(line);
    return lines;
  }

  function renderCardCanvas(sums) {
    var an = analyze(sums);
    var W = 1080, H = 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    // 배경
    ctx.fillStyle = '#F7F2EA';
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); ctx.arc(1010, 40, 300, 0, Math.PI * 2); ctx.fillStyle = 'rgba(232,130,111,0.16)'; ctx.fill();
    ctx.beginPath(); ctx.arc(40, 1330, 320, 0, Math.PI * 2); ctx.fillStyle = 'rgba(143,36,68,0.08)'; ctx.fill();

    // 안쪽 카드
    rr(ctx, 56, 56, 968, 1238, 46);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = '#E9DCD2';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 머리말
    drawLogoMark(ctx, 104, 98, 86);
    drawTextFit(ctx, T('card.brand', null, '애착유형 한 장'), 210, 140, 38, 800, '#2A1C20', 'left', 560);
    drawTextFit(ctx, T('card.sub', null, '불안과 회피로 보는 내 관계'), 210, 182, 23, 600, '#8A7B7F', 'left', 640);

    var d = new Date();
    var dateStr = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    drawText(ctx, dateStr, 976, 136, 24, 600, '#8A7B7F', 'right');

    ctx.strokeStyle = '#E9DCD2';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(104, 222); ctx.lineTo(976, 222); ctx.stroke();

    // 제목
    var nei = an.neighbors;
    var tp = typeOf(an.primary);
    var eyebrow = an.borderline ? T('card.myTypeBorder', null, '나의 애착유형 · 두 유형 사이') : T('card.myType', null, '나의 애착유형');
    drawText(ctx, eyebrow, 104, 302, 30, 800, '#8F2444', 'left');

    var title = tp.name;
    if (nei.length === 1) title = T('card.betweenOne', { a: tp.name, b: typeOf(nei[0]).name }, tp.name + ' · ' + typeOf(nei[0]).name + ' 사이');
    else if (nei.length > 1) title = T('card.betweenMany', { a: tp.name }, tp.name + ' · 두 유형 사이');
    var titleSize = 88;
    setFont(ctx, titleSize, 800);
    while (titleSize > 36 && ctx.measureText(title).width > 864) {
      titleSize -= 2;
      setFont(ctx, titleSize, 800);
    }
    drawText(ctx, title, 104, 410, titleSize, 800, '#2A1C20', 'left');

    // 한 줄 소개 (최대 2줄)
    setFont(ctx, 30, 700);
    var tagLines = wrapLines(ctx, tp.tagline, 864).slice(0, 2);
    tagLines.forEach(function (ln, i) {
      drawText(ctx, ln, 104, 470 + i * 44, 30, 700, '#8F2444', 'left');
    });

    // 사분면 (왼쪽)
    var qx0 = 150, qy0 = 600, qs = 340;
    var qmx = qx0 + qs / 2, qmy = qy0 + qs / 2;
    var xOf = function (p) { return qx0 + (p / 100) * qs; };
    var yOf = function (p) { return qy0 + qs - (p / 100) * qs; };

    // 사분면 색
    function quadFill(code, x, y, w, h, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = TYPES[code].color;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }
    quadFill('avoidant', qx0, qy0, qs / 2, qs / 2, 0.11);
    quadFill('fearful', qmx, qy0, qs / 2, qs / 2, 0.11);
    quadFill('secure', qx0, qmy, qs / 2, qs / 2, 0.13);
    quadFill('anxious', qmx, qmy, qs / 2, qs / 2, 0.12);

    // 경계 띠
    ctx.save();
    ctx.globalAlpha = 0.10;
    ctx.fillStyle = '#8A7B7F';
    ctx.fillRect(xOf(45), qy0, xOf(55) - xOf(45), qs);
    ctx.fillRect(qx0, yOf(55), qs, yOf(45) - yOf(55));
    ctx.restore();

    // 테두리·기준선
    ctx.strokeStyle = '#DBCBC1';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(qx0, qy0, qs, qs);
    ctx.save();
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = '#C9B8B0';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(qmx, qy0); ctx.lineTo(qmx, qy0 + qs); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(qx0, qmy); ctx.lineTo(qx0 + qs, qmy); ctx.stroke();
    ctx.restore();

    // 사분면 이름
    var labels = [
      { code: 'avoidant', name: quadName('avoidant'), x: qx0 + 16, y: qy0 + 36, anchor: 'left' },
      { code: 'fearful',  name: quadName('fearful'),  x: qx0 + qs - 16, y: qy0 + 36, anchor: 'right' },
      { code: 'secure',   name: quadName('secure'),   x: qx0 + 16, y: qy0 + qs - 20, anchor: 'left' },
      { code: 'anxious',  name: quadName('anxious'),  x: qx0 + qs - 16, y: qy0 + qs - 20, anchor: 'right' }
    ];
    labels.forEach(function (lb) {
      var isMain = lb.code === an.primary;
      var near = nei.indexOf(lb.code) !== -1;
      drawText(ctx, lb.name, lb.x, lb.y, isMain ? 32 : 27, 800, isMain ? TYPES[lb.code].color : (near ? '#584A4E' : '#A29397'), lb.anchor);
    });

    // 내 위치
    var dx = xOf(an.anxPct), dy = yOf(an.avoPct);
    ctx.beginPath(); ctx.arc(dx, dy, 30, 0, Math.PI * 2); ctx.fillStyle = 'rgba(143,36,68,0.16)'; ctx.fill();
    ctx.beginPath(); ctx.arc(dx, dy, 17, 0, Math.PI * 2); ctx.fillStyle = '#8F2444'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#FFFDF9'; ctx.stroke();
    drawText(ctx, T('card.me', null, '나'), dx, dy + 8, 20, 800, '#FFFDF9', 'center');

    // 축 이름 (아래는 불안, 왼쪽은 회피)
    drawText(ctx, T('card.anxAxis', null, '불안 →'), qx0 + qs / 2, qy0 + qs + 44, 24, 800, '#584A4E', 'center');
    ctx.save();
    ctx.translate(qx0 - 22, qy0 + qs / 2);
    ctx.rotate(-Math.PI / 2);
    drawText(ctx, T('card.avoAxis', null, '회피 →'), 0, 0, 24, 800, '#584A4E', 'center');
    ctx.restore();

    // 오른쪽 패널: 두 축 점수
    var rx = 560, rw = 400;
    drawText(ctx, T('card.scoresTitle', null, '두 축 점수'), rx, 650, 26, 800, '#8F2444', 'left');
    [['ANX', an.anxPct, an.anxLevel, axisName('ANX')], ['AVO', an.avoPct, an.avoLevel, axisName('AVO')]].forEach(function (row, i) {
      var base = 730 + i * 170;
      drawText(ctx, row[3], rx, base, 34, 800, '#2A1C20', 'left');
      drawText(ctx, T('card.pts', { pct: row[1] }, row[1] + '점'), rx + rw, base, 40, 800, '#8F2444', 'right');
      drawText(ctx, T('card.bandScore', { band: bandLabel(row[2]), pct: row[1] }, bandLabel(row[2]) + ' (' + row[1] + '/100)'), rx, base + 38, 23, 700, '#8A7B7F', 'left');
      // 막대
      rr(ctx, rx, base + 56, rw, 24, 12);
      ctx.fillStyle = '#EBE0D8'; ctx.fill();
      rr(ctx, rx, base + 56, Math.max(6, rw * row[1] / 100), 24, 12);
      ctx.fillStyle = row[0] === 'ANX' ? '#D4586E' : '#5B6FA8'; ctx.fill();
      // 50 기준선
      ctx.strokeStyle = '#584A4E'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(rx + rw / 2, base + 50); ctx.lineTo(rx + rw / 2, base + 86); ctx.stroke();
    });
    drawTextFit(ctx, T('card.midNote', null, '가운데 선 = 50점 (자체 기준)'), rx, 1100, 21, 600, '#8A7B7F', 'left', rw);

    // 아래 구분선
    ctx.strokeStyle = '#E9DCD2';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(104, 1132); ctx.lineTo(976, 1132); ctx.stroke();

    // 바닥글
    drawText(ctx, 'sangwonjung19990913.github.io/attachment-han-jang', 104, 1186, 24, 800, '#8F2444', 'left');
    drawTextFit(ctx, T('card.footerRight', null, '24문항 · 무료 테스트'), 976, 1186, 22, 600, '#8A7B7F', 'right', 220);
    drawTextFit(ctx, T('card.d1', null, '오락·자기이해를 위한 자체 제작 무료 테스트예요.'), 104, 1232, 21, 500, '#8A7B7F', 'left', 864);
    drawTextFit(ctx, T('card.d2', null, '표준화된 심리검사·의학적 진단이 아니에요.'), 104, 1262, 21, 500, '#8A7B7F', 'left', 864);

    return canvas;
  }

  function renderCardDataURL(sums) {
    return renderCardCanvas(sums || currentSums).toDataURL('image/png');
  }

  function openCardDialog() {
    if (!currentSums) return;
    var canvas = renderCardCanvas(currentSums);
    function show(blob) {
      if (objectUrl) { try { URL.revokeObjectURL(objectUrl); } catch (e) {} objectUrl = null; }
      if (blob) {
        objectUrl = URL.createObjectURL(blob);
        cardPreview.src = objectUrl;
        cardDownload.href = objectUrl;
      } else {
        var dataUrl = canvas.toDataURL('image/png');
        cardPreview.src = dataUrl;
        cardDownload.href = dataUrl;
      }
      var d = new Date();
      var stamp = '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
      cardDownload.setAttribute('download', 'attachment-han-jang-' + stamp + '.png');
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }
    if (canvas.toBlob) {
      canvas.toBlob(function (blob) { show(blob); }, 'image/png');
    } else {
      show(null);
    }
  }

  btnCard.addEventListener('click', openCardDialog);

  cardDialogClose.addEventListener('click', function () {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  });

  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
  });

  dialog.addEventListener('close', function () {
    if (objectUrl) { try { URL.revokeObjectURL(objectUrl); } catch (e) {} objectUrl = null; }
  });

  /* ---------- shared link (#r=불안합계-회피합계, 각 0~48) ---------- */

  function readSharedFromHash() {
    var m = location.hash.match(/^#r=(\d{1,2})-(\d{1,2})$/);
    if (!m) return null;
    var sums = {};
    for (var i = 0; i < AXES.length; i++) {
      var n = parseInt(m[i + 1], 10);
      if (isNaN(n) || n < 0 || n > MAX_SUM) return null;
      sums[AXES[i]] = n;
    }
    return sums;
  }

  /* ---------- wiring ---------- */

  document.querySelectorAll('[data-start]').forEach(function (btn) {
    btn.addEventListener('click', startTest);
  });

  document.querySelectorAll('a[data-nav]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (currentView !== 'home') {
        e.preventDefault();
        var id = a.getAttribute('data-nav');
        try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {}
        showView('home');
        requestAnimationFrame(function () {
          var el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    });
  });

  brandLink.addEventListener('click', function (e) {
    if (currentView === 'home') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      e.preventDefault();
      goHome();
    }
  });

  window.addEventListener('hashchange', function () {
    if (currentView === 'test') return;
    var shared = readSharedFromHash();
    if (shared) {
      renderResult(shared, { shared: true });
      showView('result');
    }
  });

  /* ---------- language change (진행 상태·응답·결과 유지) ---------- */

  function onLangChange() {
    refreshOptionLabels();
    if (currentView === 'test') {
      renderQuestion();
    } else if (currentView === 'result') {
      if (currentSums) renderResult(currentSums, { shared: isSharedView });
    } else {
      document.title = T('meta.title', null, DEFAULT_TITLE);
    }
  }
  if (I18N && I18N.onChange) I18N.onChange(onLangChange);

  /* ---------- init ---------- */

  buildOptions();
  refreshOptionLabels();

  var sharedOnLoad = readSharedFromHash();
  if (sharedOnLoad) {
    renderResult(sharedOnLoad, { shared: true });
    showView('result');
  } else {
    showView('home');
  }

  // 테스트·검증용 공개 핸들 (사이트 동작에는 쓰이지 않음)
  window.AttachmentOneJang = {
    ITEMS: ITEMS,
    AXES: AXES,
    AXIS_INFO: AXIS_INFO,
    TYPES: TYPES,
    TYPE_ORDER: TYPE_ORDER,
    BANDS: BANDS,
    SCALE: SCALE,
    MAX_SUM: MAX_SUM,
    computeSums: computeSums,
    analyze: analyze,
    pctOf: pctOf,
    levelOf: levelOf,
    renderCardDataURL: renderCardDataURL,
    getLang: langNow,
    itemText: itemText,
    typeOf: typeOf
  };
})();
