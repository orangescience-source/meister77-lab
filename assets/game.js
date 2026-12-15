// meister77 가상 과학실험실 게이미피케이션 공용 모듈
// 진행 상태는 localStorage에 저장됩니다. (점수·배지·별점·퀴즈)
(function () {
  var KEY = 'meister77-progress-v1';
  var EXPS = ['pendulum', 'refraction', 'gas'];
  var NAMES = { pendulum: '진자 주기', refraction: '빛의 굴절', gas: '기체 분자 운동' };

  function blank() {
    var s = {};
    EXPS.forEach(function (e) { s[e] = { missions: {}, quiz: false, prediction: null, predictHit: false }; });
    return s;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var s = JSON.parse(raw), b = blank();
      EXPS.forEach(function (e) {
        if (s[e]) {
          b[e].missions = s[e].missions || {}; b[e].quiz = !!s[e].quiz;
          b[e].prediction = typeof s[e].prediction === 'number' ? s[e].prediction : null;
          b[e].predictHit = !!s[e].predictHit;
        }
      });
      return b;
    } catch (err) { return blank(); }
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (err) {}
  }
  // 미션 1개 = 별 1개(최대 3개) + 100점, 퀴즈 정답 = 50점, 배지 = 미션 3개 완료 시
  function stats(s, exp) {
    var done = Object.keys(s[exp].missions).filter(function (k) { return s[exp].missions[k]; }).length;
    return {
      missionsDone: done,
      stars: Math.min(3, done),
      score: done * 100 + (s[exp].quiz ? 50 : 0),
      badge: done >= 3,
      quiz: s[exp].quiz
    };
  }
  function total(s) {
    var score = 0, stars = 0, badges = 0, missions = 0;
    EXPS.forEach(function (e) {
      var st = stats(s, e);
      score += st.score; stars += st.stars; missions += st.missionsDone;
      if (st.badge) badges++;
    });
    return { score: score, stars: stars, maxStars: 9, badges: badges, missions: missions, maxMissions: 9 };
  }
  function starStr(n) {
    var out = '';
    for (var i = 0; i < 3; i++) out += i < n ? '★' : '☆';
    return out;
  }

  // 실험 페이지 미션 패널 렌더링
  // missions: [{id, title, hint, check: function()->bool}]
  function mountMissions(exp, missions, badgeName) {
    var box = document.getElementById('missions');
    if (!box) return;
    function render(msg) {
      var s = load(), st = stats(s, exp);
      var html = '<h2>🎯 미션</h2><p class="game-status">' + starStr(st.stars) +
        ' · 점수 ' + st.score + '점' + (st.badge ? ' · 🏅 ' + badgeName + ' 배지 획득!' : '') + '</p><ol class="mission-list">';
      missions.forEach(function (m) {
        var done = !!s[exp].missions[m.id];
        html += '<li class="' + (done ? 'done' : '') + '">' +
          (done ? '✅ ' : '⬜ ') + '<strong>' + m.title + '</strong>' +
          (m.hint ? '<br><span class="sub">' + m.hint + '</span>' : '') + '</li>';
      });
      html += '</ol>';
      if (msg) html += '<p class="game-msg">' + msg + '</p>';
      html += '<button type="button" id="missionCheck" class="game-btn">미션 확인하기</button>';
      box.innerHTML = html;
      document.getElementById('missionCheck').addEventListener('click', function () {
        var s2 = load(), newly = [];
        missions.forEach(function (m) {
          if (!s2[exp].missions[m.id] && m.check()) {
            s2[exp].missions[m.id] = true; newly.push(m.title);
          }
        });
        save(s2);
        render(newly.length
          ? '🎉 미션 성공: ' + newly.join(', ') + ' (+' + newly.length * 100 + '점)'
          : '아직 조건을 만족하지 못했어요. 슬라이더를 조절해 다시 시도해 보세요.');
      });
    }
    render('');
  }

  // 예측→실험→확인 퀴즈 (1문항, 객관식)
  // quiz: {question, options:[...], answer: index, explain}
  function mountQuiz(exp, quiz) {
    var box = document.getElementById('quiz');
    if (!box) return;
    function render(msg) {
      var s = load(), done = s[exp].quiz;
      var html = '<h2>🧠 확인 퀴즈: 내 예측이 맞았을까?</h2>';
      if (s[exp].prediction !== null && quiz.options[s[exp].prediction] !== undefined) {
        html += '<p class="sub">처음 내 예측: <strong>' + quiz.options[s[exp].prediction] + '</strong></p>';
      }
      html += '<p>' + quiz.question + '</p><div class="quiz-options">';
      quiz.options.forEach(function (opt, i) {
        html += '<button type="button" class="quiz-btn" data-i="' + i + '">' + opt + '</button>';
      });
      html += '</div>';
      if (done) html += '<p class="game-msg">✅ 퀴즈 완료 (+50점)' + (s[exp].predictHit ? ' · 🎯 예측 적중!' : '') + ' — ' + quiz.explain + '</p>';
      else if (msg) html += '<p class="game-msg">' + msg + '</p>';
      box.innerHTML = html;
      Array.prototype.forEach.call(box.querySelectorAll('.quiz-btn'), function (btn) {
        btn.addEventListener('click', function () {
          var i = parseInt(btn.getAttribute('data-i'), 10);
          if (i === quiz.answer) {
            var s2 = load();
            if (!s2[exp].quiz) {
              s2[exp].quiz = true;
              s2[exp].predictHit = s2[exp].prediction === quiz.answer;
              save(s2);
            }
            render('');
          } else {
            render('아쉬워요! 위 실험에서 직접 바꿔 보고 다시 골라 보세요.');
          }
        });
      });
    }
    render('');
  }

  // 실험 전 예측 (9블록 ②). 점수 없음, 확인 퀴즈에서 적중 여부를 기록
  // quiz: mountQuiz와 같은 객체. quiz.predict가 있으면 그 문장을 질문으로 쓴다
  function mountPredict(exp, quiz) {
    var box = document.getElementById('predict');
    if (!box) return;
    function render() {
      var s = load(), p = s[exp].prediction, locked = s[exp].quiz;
      var html = '<h2>🤔 먼저 예측해 보세요</h2><p>' + (quiz.predict || quiz.question) + '</p><div class="quiz-options">';
      quiz.options.forEach(function (opt, i) {
        html += '<button type="button" class="quiz-btn' + (p === i ? ' picked' : '') + '" data-i="' + i + '"' +
          (locked ? ' disabled' : '') + ' aria-pressed="' + (p === i) + '">' + opt + '</button>';
      });
      html += '</div>';
      if (p !== null) html += '<p class="game-msg">내 예측을 저장했어요. 아래 실험으로 확인해 보세요 ↓</p>';
      box.innerHTML = html;
      if (locked) return;
      Array.prototype.forEach.call(box.querySelectorAll('.quiz-btn'), function (btn) {
        btn.addEventListener('click', function () {
          var s2 = load();
          s2[exp].prediction = parseInt(btn.getAttribute('data-i'), 10);
          save(s2); render();
        });
      });
    }
    render();
  }

  // 홈/목록 진행률 표시: [data-progress] 요약, [data-exp-progress="pendulum"] 카드별
  function mountProgress() {
    var s = load(), t = total(s);
    Array.prototype.forEach.call(document.querySelectorAll('[data-progress]'), function (el) {
      el.innerHTML = '🏆 내 진행률: 미션 ' + t.missions + '/' + t.maxMissions +
        ' · 별 ' + t.stars + '/' + t.maxStars + ' · 배지 ' + t.badges + '/3 · 총점 ' + t.score + '점';
      el.hidden = false;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-exp-progress]'), function (el) {
      var exp = el.getAttribute('data-exp-progress');
      if (!s[exp]) return;
      var st = stats(s, exp);
      el.textContent = starStr(st.stars) + ' · ' + st.score + '점' + (st.badge ? ' · 🏅 배지' : '');
    });
  }

  window.Game = {
    load: load, save: save, stats: stats, total: total, starStr: starStr,
    mountMissions: mountMissions, mountQuiz: mountQuiz, mountPredict: mountPredict, mountProgress: mountProgress,
    NAMES: NAMES
  };
})();
