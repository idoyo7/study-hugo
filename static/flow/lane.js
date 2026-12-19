/* vm-lane engine — 가로축(시점/연속) 위에 레인별 막대. flow의 열 기반 흐름과 달리
   "무엇이 축의 어디에 얼마만큼 놓이는가"를 그린다. 정적 호스팅에서 동작. 의존성 없음.
   prefers-reduced-motion / IntersectionObserver 존중. flow.js를 참조하지 않는 독립 파일.

   세그먼트 라벨·서브는 막대 위에 좌측 정렬로 얹는다(막대는 순수하게 양만 나타낸다).
   텍스트는 자기 칸(category) 또는 다음 세그먼트 시작점(linear)을 절대 넘지 않도록 wrap() 으로
   최대 2줄까지 접고, 그래도 안 들어가면 console.warn 을 남기고 2줄까지만 그린다 — 라벨이
   viewBox 를 넓히는 일은 이제 없다(단, linear 에서 end > axis.max 로 막대 자체가 넘치는 것은
   여전히 잘리지 않고 그대로 그린다). */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var L = {
    GUTTER_W: 118,
    COL_W: 150,
    TRACK_W: 640,
    LANE_GAP: 14,
    HEAD_H: 28,
    FOOT_H: 22,
    MARGIN: 16,
    SEG_R: 5,
    BAR_H: 18,       // 막대 높이 고정
    TEXT_GAP: 4,      // 텍스트 블록 하단 ~ 막대 상단
    BOT_PAD: 6,       // 막대 하단 ~ 레인 영역 끝
    MIN_LANE_H: 46,
    COL_PAD: 6
  };
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var containerSeq = 0;

  function el(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  // 텍스트 폭 추정 — flow.js와 동일한 방식(문자 코드 0x2E80 기준)
  function chw(ch, f) { return (ch.charCodeAt(0) > 0x2E80 ? 0.98 : 0.56) * f; }
  function estw(s, f) { var w = 0; for (var i = 0; i < s.length; i++) w += chw(s[i], f); return w; }
  // flow.js의 wrap() 이식 — 레인 라벨과 세그먼트 라벨·서브 줄바꿈에 쓴다.
  function wrap(str, maxW, f) {
    str = String(str); var lines = [], line = '', brk = -1;
    for (var i = 0; i < str.length; i++) {
      line += str[i];
      if (str[i] === ' ' || '·/,→-)]}'.indexOf(str[i]) >= 0) brk = line.length;
      if (estw(line, f) > maxW && line.length > 1) {
        if (brk > 0 && brk < line.length) { lines.push(line.slice(0, brk).replace(/\s+$/, '')); line = line.slice(brk); }
        else { lines.push(line.slice(0, -1)); line = str[i]; }
        brk = -1;
      }
    }
    if (line.replace(/\s+$/, '')) lines.push(line.replace(/\s+$/, ''));
    return lines.length ? lines : [str];
  }
  // 2줄까지만 허용 — 넘치면 경고하고 자른다
  function wrap2(str, maxW, f, warnMsg) {
    if (!str) return [];
    var lines = wrap(str, maxW, f);
    if (lines.length > 2) { console.warn(warnMsg, str); lines = lines.slice(0, 2); }
    return lines;
  }
  // 툴팁용 숫자 표기: 스펙에 적힌 값은 그대로(반올림 없음), 정수부에만 천 단위 쉼표. 지수 표기는 그대로 둔다.
  function fmt(n) {
    var str = String(n);
    if (/e/i.test(str)) return str;
    var p = str.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return p.join('.');
  }
  // 소수 자릿수(지수 표기 반영): 1e-12 → 12, 2.5e-7 → 8, 1e+21 → 0
  function dec(n) {
    var m = /^-?\d+(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(String(n));
    if (!m) return 10;
    return Math.max(0, (m[1] || '').length - (+m[2] || 0));
  }
  // 라벨·sub 글자에 든 수 목록. 쉼표는 천 단위일 때만 묶고 지수 표기는 한 수로 읽는다.
  // 부호는 일부러 보지 않는다: 막대 길이는 크기라서 라벨의 "-5%" 와 값 5 는 같은 수로 본다.
  function numsOf(text) {
    // 글자 바로 뒤의 점은 소수점이 아니다(예 mig-1g.10gb). lookbehind 는 구형 Safari 에서 구문 오류라 쓰지 않는다.
    text = text.replace(/([A-Za-z\u3131-\uD79D_])\.(?=\d)/g, '$1 ');
    return (text.match(/(?:(?:\d{1,3}(?:,\d{3})+(?!\d)|\d+)(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/g) || []).map(function (x) { return Number(x.replace(/,/g, '')); });
  }
  // v 가 목록의 수와 1000 배 단위 차이(k = -2..2)까지 같은가(부동소수 표현 오차만 허용)
  function hasNum(nums, v) {
    return nums.some(function (t) {
      if (v === 0) return t === 0;
      for (var k = -2; k <= 2; k++) { var want = v * Math.pow(1000, k); if (Math.abs(t - want) <= 4 * 2.220446049250313e-16 * Math.abs(want)) return true; }
      return false;
    });
  }
  // 구간 한 줄 문구: tip 이 있으면 그대로, 없으면 축 종류에 따라 자동 생성
  function tipLine(seg, prev, idx, kind, axis, cols) {
    if (typeof seg.tip === 'string' && seg.tip) return seg.tip;
    var parts = [];
    if (kind === 'category') {
      var n = cols.length, c0 = Math.max(0, Math.min(n - 1, seg.col));
      var c1 = Math.max(c0, Math.min(n - 1, seg.col + Math.ceil((typeof seg.w === 'number') ? seg.w : 1) - 1));
      parts.push(String(cols[c0] != null ? cols[c0] : '') + (c1 > c0 ? ' ~ ' + cols[c1] : ''), seg.label || (seg.empty ? '없음' : ''), seg.sub || '');
      if (!parts.join('')) parts = [(c0 + 1) + '번 열'];
    } else {
      var u = axis.unit || '', lab = seg.label || (seg.empty ? '없음' : ''), val = '';
      if (isFinite(seg.start) && isFinite(seg.end)) {
        // 라벨·sub 에 이미 적힌 숫자는 값에서 뺀다. 알려진 한계: 라벨이 순번이고 값과 우연히 같으면("3단계", 0~3) 값도 빠진다.
        var nums = numsOf(lab + ' ' + (seg.sub || ''));
        if (seg.start === 0) val = hasNum(nums, seg.end) ? '' : fmt(seg.end) + u;
        else {
          var d = Math.max(dec(seg.start), dec(seg.end)), w = seg.end - seg.start;
          if (d <= 100) w = Number(w.toFixed(d));   // 자릿수가 100을 넘으면 반올림하지 않는다
          var follow = prev && isFinite(prev.end) && prev.end === seg.start;
          var range = (hasNum(nums, seg.start) && hasNum(nums, seg.end)) ? '' : fmt(seg.start) + '~' + fmt(seg.end) + u;
          var wp = hasNum(nums, w) ? '' : (follow ? '+' : '폭 ') + fmt(w) + u;
          val = range && wp ? range + ' (' + wp + ')' : (range || wp);
        }
      }
      parts.push(lab, seg.sub || '', val);
    }
    var line = parts.filter(Boolean).join(' · ');
    return line || (kind === 'category' ? line : '구간 ' + (idx + 1));
  }
  function fs(px) { return 'font-size:' + (Math.round(px * 10) / 10) + 'px'; }

  function build(container) {
    var specEl = container.querySelector('script.lane-spec');
    if (!specEl || container.dataset.laneReady) return;
    var spec; try { spec = JSON.parse(specEl.textContent); } catch (err) { return; }
    container.dataset.laneReady = '1';
    containerSeq++;
    var cid = containerSeq;

    var F = (+spec.font > 0) ? +spec.font : 1;
    var axis = spec.axis || { kind: 'category' };
    var kind = (axis.kind === 'linear') ? 'linear' : 'category';
    var lanes = spec.lanes || [];
    var hasNote = !!spec.note;

    // 폰트 크기(배율 F 적용)
    var NLF = 12.5 * F, NSF = 9.5 * F, NLLH = 15 * F, NSLH = 12 * F;   // 레인 라벨/서브(왼쪽 거터)
    var SLF = 12 * F, SSF = 9.5 * F;                                   // 세그먼트 라벨/서브 폰트
    var LH_LAB = 15 * F, LH_SUB = 12 * F;                              // 세그먼트 텍스트 줄 높이
    var AXF = 11 * F, TKF = 10 * F, NOTEF = 10.5 * F, MKF = 10 * F;    // 축 헤더 / note / marker

    // 레인 라벨(왼쪽 거터) 줄바꿈
    lanes.forEach(function (ln) {
      ln._lab = wrap(ln.label || '', L.GUTTER_W - 10, NLF);
      ln._sub = ln.sub ? wrap(ln.sub, L.GUTTER_W - 10, NSF) : [];
    });

    var trackX0 = L.MARGIN + L.GUTTER_W;
    var trackY0 = L.MARGIN + L.HEAD_H;
    var footH = hasNote ? L.FOOT_H : 0;

    var cols = (kind === 'category') ? (axis.cols || []) : [];
    var axMax = (kind === 'linear') ? (axis.max || 1) : 1;
    var trackW = (kind === 'category') ? (cols.length * L.COL_W) : L.TRACK_W;
    var trackRight = trackX0 + trackW;

    var baseW = L.MARGIN + L.GUTTER_W + trackW + L.MARGIN;
    var maxRight = baseW; // linear 초과 세그먼트·marker 라벨이 밀어내면 늘어난다(세그먼트 텍스트는 더 이상 늘리지 않는다)

    // ── Phase 1: 세그먼트 지오메트리 + 텍스트 줄바꿈 (DOM 없이) ──
    var laneGeo = [];
    lanes.forEach(function (ln) {
      var raw = [];
      (ln.segments || []).forEach(function (seg) {
        var segX, segW;
        if (kind === 'category') {
          if (typeof seg.col !== 'number') { console.warn('lane: category 축인데 col이 없는 세그먼트 — 건너뜀', seg); return; }
          var w = (typeof seg.w === 'number') ? seg.w : 1;
          var colX = trackX0 + seg.col * L.COL_W;
          segW = Math.max(0, (L.COL_W - L.COL_PAD * 2) * w);
          segX = colX + L.COL_PAD; // 좌측 정렬 — "칸 시작점에서 얼마나 뻗는가"로 읽힌다
        } else {
          if (typeof seg.start !== 'number' || typeof seg.end !== 'number') { console.warn('lane: linear 축인데 start/end가 없는 세그먼트 — 건너뜀', seg); return; }
          if (seg.end > axMax) console.warn('lane: 세그먼트 end(' + seg.end + ')가 axis.max(' + axMax + ')를 넘는다 — 잘리지 않고 그린다', seg);
          segX = trackX0 + (seg.start / axMax) * L.TRACK_W;
          segW = Math.max(0, (seg.end - seg.start) / axMax * L.TRACK_W);
        }
        var isEmpty = !!seg.empty;
        raw.push({
          seg: seg,
          segX: segX, segW: segW,
          isEmpty: isEmpty, isHatch: !isEmpty && seg.style === 'hatch',
          kind: seg.kind || 'proc',
          labelText: seg.label || (isEmpty ? '없음' : ''),
          subText: seg.sub || ''
        });
        maxRight = Math.max(maxRight, segX + segW + L.MARGIN); // linear 초과분은 여기서 반영된다
      });
      raw.sort(function (a, b) { return a.segX - b.segX; });
      raw.forEach(function (sg, idx) { sg.tipLine = tipLine(sg.seg, idx ? raw[idx - 1].seg : null, idx, kind, axis, cols); });

      // 텍스트 줄바꿈 — category는 자기 칸 폭 고정, linear는 다음 세그먼트 시작점(또는 트랙 오른쪽 끝)을 넘지 않게
      raw.forEach(function (sg, idx) {
        var maxTextW;
        if (kind === 'category') {
          maxTextW = L.COL_W - L.COL_PAD * 2;
        } else {
          var cap = (idx + 1 < raw.length) ? raw[idx + 1].segX : Math.max(trackRight, sg.segX + Math.max(sg.segW, 120));
          maxTextW = Math.max(1, Math.min(Math.max(sg.segW, 120), cap - sg.segX));
        }
        sg.labLines = wrap2(sg.labelText, maxTextW, SLF, 'lane: 세그먼트 라벨이 2줄에도 안 들어가 잘림');
        sg.subLines = wrap2(sg.subText, maxTextW, SSF, 'lane: 세그먼트 서브가 2줄에도 안 들어가 잘림');
      });

      var maxLabelLines = 0, maxSubLines = 0;
      raw.forEach(function (sg) { maxLabelLines = Math.max(maxLabelLines, sg.labLines.length); maxSubLines = Math.max(maxSubLines, sg.subLines.length); });
      var laneH = Math.max(L.MIN_LANE_H, maxLabelLines * LH_LAB + maxSubLines * LH_SUB + L.TEXT_GAP + L.BAR_H + L.BOT_PAD);
      var barOffset = maxLabelLines * LH_LAB + maxSubLines * LH_SUB + L.TEXT_GAP;

      laneGeo.push({ title: ln.label ? String(ln.label) : '', segs: raw, lab: ln._lab, sub: ln._sub, h: laneH, barOffset: barOffset });
    });

    // 레인 누적 y
    var laneAreaH = 0;
    laneGeo.forEach(function (lg, i) { lg.y = trackY0 + laneAreaH; laneAreaH += lg.h + (i < laneGeo.length - 1 ? L.LANE_GAP : 0); });

    var baseH = L.MARGIN + L.HEAD_H + laneAreaH + footH + L.MARGIN;
    var vbW = maxRight, vbH = baseH;

    var svg = el('svg', { viewBox: '0 0 ' + vbW + ' ' + vbH, class: 'lane-svg', role: 'img', 'aria-label': spec.caption || 'lane diagram' });
    var defs = el('defs', {});
    var gAxis = el('g', {}), gLanes = el('g', {}), gMarkers = el('g', {});

    // ── hover 툴팁(공용 하나) ──
    var TIPF = 12 * F, TIPLH = TIPF * 1.32, TIPPX = 8, TIPPY = 6, IND = TIPF * 0.95;
    var gTip = el('g', { class: 'lane-tip', 'pointer-events': 'none' });
    gTip.style.display = 'none';
    var tipBg = el('rect', { x: 0, y: 0, width: 0, height: 0, rx: 4, class: 'lane-tip-bg', fill: '#1f1f1f' });
    var tipText = el('text', { x: 0, y: 0, class: 'lane-tip-text', style: fs(TIPF), fill: '#ffffff' });
    gTip.appendChild(tipBg); gTip.appendChild(tipText);
    // 코드 포인트 단위로 자르고 …를 붙인다(추정 폭 기준)
    function estFit(str, maxW, f) {
      if (estw(str, f) <= maxW) return str;
      var arr = Array.from(str), k = arr.length;
      while (k > 0 && estw(arr.slice(0, k).join('') + '…', f) > maxW) k--;
      return arr.slice(0, k).join('') + '…';
    }
    function realLen(e) { try { var w = e.getComputedTextLength(); return (isFinite(w) && w > 0) ? w : 0; } catch (err) { return 0; } }
    // 배율 sc 로 줄을 만들어 tipText 에 달고 상자 크기를 잰다. 줄은 실측 폭으로도 한 번 더 자른다.
    function layout(rows, sc, vw) {
      var f = TIPF * sc, lh = TIPLH * sc, ind = IND * sc, px = TIPPX * sc, py = TIPPY * sc;
      tipText.textContent = '';
      tipText.setAttribute('style', fs(f));
      var spans = [], tw = 0;
      rows.forEach(function (r, i) {
        var dy = i ? lh : 0, maxW = vw - px * 2 - (r.indent ? ind : 0);
        if (r.mark) { var m = el('tspan', { x: 0, dy: dy, class: 'lane-tip-mark', 'font-weight': 700 }); m.textContent = '▸'; tipText.appendChild(m); spans.push({ e: m, ind: 0 }); dy = 0; }
        var ts = el('tspan', { x: r.indent ? ind : 0, dy: dy, class: r.cls });
        if (/title|is-on/.test(r.cls)) ts.setAttribute('font-weight', 700);   // CSS 가 옛 판이어도 강조가 보이게
        var text = estFit(r.text, maxW, f);
        ts.textContent = text; tipText.appendChild(ts); spans.push({ e: ts, ind: r.indent ? ind : 0 });
        // 실측 폭이 허용 폭을 넘으면 비율로 줄이고(최대 12번, 매번 1자 이상), 그래도 넘으면 이분 탐색으로 맞춘다
        var base = Array.from(text.replace(/…$/, '')), w = realLen(ts);
        for (var n = 0; n < 12 && w > maxW; n++) {
          base = base.slice(0, Math.max(0, Math.min(base.length - 1, Math.floor(base.length * maxW / w) - 1)));
          ts.textContent = base.join('') + '…'; w = realLen(ts);
        }
        if (w > maxW) {
          var lo = 0, hi = base.length;
          while (lo < hi) { var mid = (lo + hi + 1) >> 1; ts.textContent = base.slice(0, mid).join('') + '…'; if (realLen(ts) <= maxW) lo = mid; else hi = mid - 1; }
          ts.textContent = base.slice(0, lo).join('') + '…';
        }
        text = ts.textContent;
        tw = Math.max(tw, (r.indent ? ind : 0) + (realLen(ts) || estw(text, f)));
      });
      // getBBox 만 있고 줄별 실측이 없을 때: 전체 폭이 넘으면 가장 긴 줄을 비율로 줄인다(최대 12번)
      for (var q = 0; q < 12; q++) {
        var bb = null; try { bb = tipText.getBBox(); } catch (err) { /* getBBox 없음 */ }
        if (!bb || !(bb.width > 0) || !isFinite(bb.width)) break;
        tw = bb.width;
        if (tw + px * 2 <= vw) break;
        var ratio = (vw - px * 2) / tw, longest = 0;
        spans.forEach(function (sp) { if (sp.e.getAttribute('class') !== 'lane-tip-mark') longest = Math.max(longest, estw(sp.e.textContent, f) + sp.ind); });
        spans.forEach(function (sp) {
          if (sp.e.getAttribute('class') === 'lane-tip-mark' || estw(sp.e.textContent, f) + sp.ind < longest - 1e-6) return;
          var a = Array.from(sp.e.textContent.replace(/…$/, ''));
          sp.e.textContent = a.slice(0, Math.max(0, Math.min(a.length - 1, Math.floor(a.length * ratio) - 1))).join('') + '…';
        });
      }
      return { spans: spans, bw: tw + px * 2, bh: rows.length * lh + py * 2, sc: sc };
    }
    function showTip(lg, on, barY) {
      var vb = svg.getAttribute('viewBox').split(/\s+/).map(Number), vw = vb[2], vh = vb[3];
      var multi = lg.segs.length >= 2 && lg.segs.length <= 8;
      function rowsOf(mode) {   // 0: 제목 + 모든 구간, 1: 제목 + 올린 구간, 2: 올린 구간만
        var rows = [];
        if (mode < 2 && lg.title) rows.push({ cls: 'lane-tip-title', text: lg.title });
        (mode === 0 ? lg.segs : [on]).forEach(function (sg) {
          if (!sg.tipLine) return;
          rows.push({ cls: 'lane-tip-item' + (sg === on ? ' is-on' : ''), text: sg.tipLine, mark: mode === 0 && sg === on, indent: mode === 0 });
        });
        return rows;
      }
      gTip.style.display = '';
      var lay = null, rows;
      for (var mode = multi ? 0 : 1; mode <= 2 && !lay; mode++) {
        rows = rowsOf(mode);
        if (!rows.length) continue;
        var t = layout(rows, 1, vw);
        if (t.bw <= vw && t.bh <= vh) lay = t;
        else if (mode === 2) lay = layout(rows, Math.min(vw / t.bw, vh / t.bh) * 0.98, vw);   // 글자를 줄여서라도 넣는다
      }
      if (!lay) { hideTip(); return; }
      var bw = Math.min(lay.bw, vw), bh = Math.min(lay.bh, vh), sc = lay.sc;
      var bx = Math.max(0, Math.min(on.segX + on.segW / 2 - bw / 2, vw - bw));
      var by = barY - 6 - bh;
      if (by < 0) { by = barY + L.BAR_H + 6; if (by + bh > vh) by = Math.max(0, Math.min(by, vh - bh)); }
      tipBg.setAttribute('x', bx); tipBg.setAttribute('y', by);
      tipBg.setAttribute('width', bw); tipBg.setAttribute('height', bh);
      var tx = bx + TIPPX * sc, ty = by + TIPPY * sc + TIPLH * sc / 2 + TIPF * sc * 0.35;
      tipText.setAttribute('x', tx); tipText.setAttribute('y', ty);
      lay.spans.forEach(function (sp) { sp.e.setAttribute('x', tx + sp.ind); });
    }
    function hideTip() { gTip.style.display = 'none'; }

    // ── 축 헤더 ──
    if (kind === 'category') {
      for (var ci = 0; ci <= cols.length; ci++) {
        var sx = trackX0 + ci * L.COL_W;
        gAxis.appendChild(el('line', { x1: sx, y1: trackY0, x2: sx, y2: trackY0 + laneAreaH, class: 'lane-axis-sep' }));
      }
      cols.forEach(function (name, ci2) {
        var cx = trackX0 + ci2 * L.COL_W + L.COL_W / 2;
        var t = el('text', { x: cx, y: L.MARGIN + L.HEAD_H / 2 + AXF * 0.35, class: 'lane-axis-label', style: fs(AXF) });
        t.textContent = name; gAxis.appendChild(t);
      });
    } else {
      var ticks = (axis.ticks && axis.ticks.length) ? axis.ticks : [0, axMax];
      ticks.forEach(function (tv) {
        var tx = trackX0 + (tv / axMax) * L.TRACK_W;
        gAxis.appendChild(el('line', { x1: tx, y1: trackY0 + laneAreaH, x2: tx, y2: trackY0, class: 'lane-axis-grid' }));
        gAxis.appendChild(el('line', { x1: tx, y1: trackY0 - 11, x2: tx, y2: trackY0, class: 'lane-axis-tick' }));
        var lbl = tv + (axis.unit || '');
        var t = el('text', { x: tx, y: trackY0 - 14, class: 'lane-axis-tlabel', style: fs(TKF) });
        t.textContent = lbl; gAxis.appendChild(t);
      });
    }

    // ── 레인 ──
    var patIds = {}; // kind -> pattern id, 컨테이너 안에서만 유일
    var animItems = [];
    laneGeo.forEach(function (lg, li) {
      var cy = lg.y + lg.h / 2;
      var th = lg.lab.length * NLLH + (lg.sub.length ? 3 + lg.sub.length * NSLH : 0);
      var ty = cy - th / 2 + NLF - 1;
      lg.lab.forEach(function (line, i) {
        var t = el('text', { x: L.MARGIN, y: ty + i * NLLH, class: 'lane-nlabel', style: fs(NLF) });
        t.textContent = line; gLanes.appendChild(t);
      });
      var sy = ty + lg.lab.length * NLLH + 1;
      lg.sub.forEach(function (line, i) {
        var t = el('text', { x: L.MARGIN, y: sy + i * NSLH, class: 'lane-nsub', style: fs(NSF) });
        t.textContent = line; gLanes.appendChild(t);
      });

      var barY = lg.y + lg.barOffset;
      lg.segs.forEach(function (sg) {
        var rectClass = 'lane-rect';
        var fillAttr = null;
        if (sg.isEmpty) {
          rectClass += ' is-empty';
        } else if (sg.isHatch) {
          rectClass += ' is-hatch';
          var pid = patIds[sg.kind];
          if (!pid) {
            pid = 'lane-hatch-' + cid + '-' + sg.kind;
            patIds[sg.kind] = pid;
            var pat = el('pattern', { id: pid, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(45)' });
            pat.appendChild(el('rect', { width: 6, height: 6, fill: 'transparent' }));
            var pl = el('line', { x1: 0, y1: 0, x2: 0, y2: 6, style: 'stroke:var(--lane-' + sg.kind + ');stroke-width:2' });
            pat.appendChild(pl);
            defs.appendChild(pat);
          }
          fillAttr = 'url(#' + pid + ')';
        } else {
          rectClass += ' is-solid';
        }
        var g = el('g', { class: 'lane-seg seg-' + sg.kind + (sg.isEmpty ? ' seg-empty' : '') });
        var rectAttrs = { x: sg.segX, y: barY, width: REDUCE ? sg.segW : 0, height: L.BAR_H, rx: L.SEG_R, class: rectClass };
        if (fillAttr) rectAttrs.fill = fillAttr;
        if (sg.isEmpty) rectAttrs['pointer-events'] = 'all';   // fill:none 이라도 안쪽 hover 를 받는다(CSS 없이도)
        var rect = el('rect', rectAttrs);
        g.appendChild(rect);

        // 텍스트 — 막대 위, 좌측 정렬. 라벨 줄 다음 서브 줄이 이어진다(자기 줄 수만큼만 차지)
        var textCy = lg.y + SLF - 2;
        sg.labLines.forEach(function (line, i) {
          var t = el('text', { x: sg.segX, y: textCy + i * LH_LAB, class: 'lane-slabel', 'text-anchor': 'start', style: fs(SLF) });
          t.textContent = line; g.appendChild(t);
        });
        var subCy = textCy + sg.labLines.length * LH_LAB;
        sg.subLines.forEach(function (line, i) {
          var t = el('text', { x: sg.segX, y: subCy + i * LH_SUB, class: 'lane-ssub', 'text-anchor': 'start', style: fs(SSF) });
          t.textContent = line; g.appendChild(t);
        });

        g.setAttribute('aria-label', [lg.title, sg.tipLine].filter(Boolean).join(', '));
        g.addEventListener('mouseenter', function () { showTip(lg, sg, barY); });
        g.addEventListener('mouseleave', hideTip);

        gLanes.appendChild(g);
        if (!REDUCE) animItems.push({ rect: rect, w: sg.segW, delay: li * 80 });
      });
    });

    // ── marker (linear 전용) ──
    (spec.markers || []).forEach(function (mk) {
      if (kind !== 'linear') { console.warn('lane: marker는 linear 축에서만 그려진다 — 건너뜀', mk); return; }
      if (typeof mk.at !== 'number') return;
      var mx = trackX0 + (mk.at / axMax) * L.TRACK_W;
      var mkKind = mk.kind || 'query';
      gMarkers.appendChild(el('line', { x1: mx, y1: L.MARGIN + 12, x2: mx, y2: trackY0 + laneAreaH, class: 'lane-marker-line', style: 'stroke:var(--lane-' + mkKind + ')' }));
      if (mk.label) {
        var lw = estw(mk.label, MKF);
        maxRight = Math.max(maxRight, mx + lw / 2 + L.MARGIN);
        var t = el('text', { x: mx, y: L.MARGIN + 9, class: 'lane-marker-label', style: fs(MKF) + ';fill:var(--lane-' + mkKind + ')' });
        t.textContent = mk.label; gMarkers.appendChild(t);
      }
    });
    if (maxRight > vbW) { vbW = maxRight; svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH); }

    // ── note ──
    if (hasNote) {
      var noteY = L.MARGIN + L.HEAD_H + laneAreaH + footH / 2 + NOTEF * 0.35;
      var nt = el('text', { x: trackX0 + trackW / 2, y: noteY, class: 'lane-note', style: fs(NOTEF) });
      nt.textContent = spec.note; gAxis.appendChild(nt);
    }

    svg.appendChild(defs); svg.appendChild(gAxis); svg.appendChild(gMarkers); svg.appendChild(gLanes); svg.appendChild(gTip);
    svg.style.maxWidth = Math.round(vbW) + 'px';
    container.insertBefore(svg, container.firstChild);

    if (REDUCE || !animItems.length) return;

    var running = false, rafId = 0, startTs = -1;
    function frame(ts) {
      if (startTs < 0) startTs = ts;
      var elapsed = ts - startTs, doneAll = true;
      for (var i = 0; i < animItems.length; i++) {
        var it = animItems[i], t = (elapsed - it.delay) / 600;
        if (t < 0) { t = 0; doneAll = false; }
        else if (t >= 1) { t = 1; } else { doneAll = false; }
        var ease = 1 - Math.pow(1 - t, 3);
        it.rect.setAttribute('width', Math.max(0, it.w * ease));
      }
      if (!doneAll) rafId = requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; startTs = -1; rafId = requestAnimationFrame(frame); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { start(); io.disconnect(); } });
      }, { threshold: 0.15 });
      io.observe(container);
    } else start();
  }

  function init() { var l = document.querySelectorAll('.vm-lane'); for (var i = 0; i < l.length; i++) build(l[i]); }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
