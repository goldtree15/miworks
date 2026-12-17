(function () {
  if (!window.BizCtx) return;
const E = ERP, C = BizCtx, role = C.role;
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const P = E.projects.find(p => p.no === "P2026-0022");
const B = E.biz(P.biz);
const defaultSt = { writer: "작성중", manager: "담당완료", admin: "팀장완료" }[role];
const STATUSES = ["작성중", "담당완료", "팀장완료", "검수완료", "보완요청"];
const qStatus = C.qs.get("status");
let status = STATUSES.includes(qStatus) ? qStatus : defaultSt;
let lines = E.quoteLines.filter(l => role === "writer" ? l.step === "w" : role === "manager" ? l.cd !== "P-0511" : true).map(l => ({ ...l, amt: l.amt ?? (l.qty != null && l.price != null ? l.qty * l.price : 0), det: E.lineDetails[l.cd] ? { ...E.lineDetails[l.cd], history: [...E.lineDetails[l.cd].history], rows: E.lineDetails[l.cd].rows.map(r => [...r]) } : null }));
lines.forEach(l => l.det && syncDet(l));
const qDl = C.qs.get("dl") || "";
let dl = { open: /^[A-Z]-\d{4}$/.test(qDl) ? lines.find(l => l.cd === qDl) || null : null, preview: null };
if (dl.open && C.qs.get("preview") === "1") dl.preview = { file: "한빛성수팝업_제작설치_세부_v2.xlsx" };
let supplType = "보완";
const qTaxDate = C.qs.get("taxDate") || "";
let taxDate = /^\d{4}-\d{2}-\d{2}$/.test(qTaxDate) ? qTaxDate : "";

/* 그룹웨어(writeClass): 모바일은 조회만 — PC 전용 작성 UI와 맞춤 */
const mobileGwLookup = () => !!C.writeClass && window.matchMedia("(max-width: 767px)").matches;
const editable = () => !mobileGwLookup() && ((role === "writer" && status === "작성중") || (role === "manager" && (status === "담당완료" || status === "보완요청")));
const allowed = it => (it.apply === "공통" || it.apply === P.type) && it.use === "Y" && (role !== "writer" || it.mgr !== "Y");
const sum = (k, f = l => l.amt) => lines.filter(l => l.k === k).reduce((a, l) => a + (f(l) || 0), 0);
const vatOf = l => Math.round((l.amt || 0) * 0.1);

const pick = { 매출: role === "manager" ? ["제작 매출", "제작·설치", "팝업·부스", ""] : ["운영 매출", "운영 대행", "현장 운영", ""],
               매입: role === "manager" ? ["관리비", "보험", "보험료", "P-0511"] : ["운영비", "물류·설치", "운송", ""] };

function stepper() {
  const order = ["작성중", "담당완료", "팀장완료", "검수완료"];
  const subs = { 작성중: "담당자 입력", 담당완료: "팀장 추가 입력", 팀장완료: "관리팀 검수", 검수완료: "세금신고 분류" };
  const idx = status === "보완요청" ? 2 : order.indexOf(status);
  let h = "";
  order.forEach((s, i) => {
    const cls = status === "검수완료" ? "done" : i < idx ? "done" : i === idx && status !== "보완요청" ? "cur" : "";
    if (i) h += `<div class="bar ${i <= idx && status !== "보완요청" || status === "검수완료" ? "done" : i <= 2 && status === "보완요청" ? "done" : ""}"></div>`;
    h += `<div class="st ${cls}"><div class="dot">${cls === "done" ? "✓" : i + 1}</div><div class="t">${s}<small>${subs[s]}</small></div></div>`;
  });
  h += `<div class="suppl ${status === "보완요청" ? "cur" : ""}"><div class="dot">↺</div><div class="t" style="font-size:13px;font-weight:700">보완요청<small style="display:block;font-size:11px;font-weight:500">관리팀 → 팀장 마무리</small></div></div>`;
  return `<div class="stepper">${h}</div>`;
}

function itemCell(l) {
  const it = E.item(l.cd);
  return `<td class="it" data-label="항목"><span class="code">${it.cd}</span> ${it.mgr === "Y" ? '<span class="badge mgr-only" style="height:17px;font-size:10px;padding:0 5px">전용</span>' : ""}<b>${it.nm}</b><span class="path">${it.l} › ${it.m} › ${it.s}</span></td>`;
}

function detSum(rows) { return rows.reduce((a, r) => a + (r[5] || 0), 0); }
function syncDet(l) { l.qty = null; l.price = null; l.unit = ""; l.amt = detSum(l.det.rows); }
function dlBtn(l, i) {
  const n = l.det ? l.det.rows.length : 0;
  return `<button class="dl-btn ${dl.open === l ? "on" : ""} ${n ? "" : "empty"}" data-dl="${i}" title="세부목록 ${n}건">☰ 세부목록 <span class="n">${n}</span></button>`;
}

function detailRow(l, canEdit) {
  const it = E.item(l.cd), d = l.det, pv = dl.preview;
  const cmp = (rows, before) => {
    const t = detSum(rows), diff = before == null ? 0 : t - before;
    return before == null
      ? `<div class="dl-cmp"><div><span>세부 합계</span><b>${E.won(t)}</b></div><div><span>라인 공급가액</span><b>${E.won(l.amt)}</b></div>
        <div class="good"><span>🔒</span><em style="margin-left:0">✓ 세부 합계가 라인 공급가액으로 자동 반영됨 · 금액 직접 수정 잠금</em></div></div>`
      : `<div class="dl-cmp"><div><span>반영할 세부 합계</span><b>${E.won(t)}</b></div><div><span>현재 라인 공급가액</span><b>${E.won(before)}</b></div>
        <div class="${diff ? "bad" : "good"}"><span>변동</span><b>${diff ? (diff > 0 ? "+" : "−") + E.won(Math.abs(diff)) : "0"}</b><em>${diff ? `반영 시 공급가액이 ${E.won(t)}원으로 바뀝니다` : "✓ 변동 없음"}</em></div></div>`;
  };
  const head = `<div class="dl-head"><div><b>세부목록</b> <span class="code">${it.cd}</span> ${it.nm} · <span class="muted">${esc(l.desc)}</span></div>
    <div class="dl-tools">
      <button class="btn sm" data-dl-form>⤓ 표준 양식 다운로드</button>
      ${canEdit && !pv ? `<label class="btn sm primary">${d ? "↻ 재업로드(교체)" : "⤒ 엑셀 업로드"}<input type="file" accept=".xlsx,.xls,.csv" hidden data-dl-file></label>` : ""}
      ${!canEdit ? `<span class="badge">🔒 ${role === "admin" ? "관리팀 읽기 전용" : status === "팀장완료" || status === "검수완료" ? "팀장완료 이후 잠금" : "업로드 권한 없음"}</span>` : ""}
      <button class="icon-btn" data-dl-close title="닫기">×</button></div></div>`;
  const src = d ? `<div class="dl-src"><div>원본 파일 <a class="file-link" data-dl-orig>📄 ${esc(d.file)}</a> <span class="badge">현재</span> · ${d.at} ${esc(d.by)} 업로드 · ${d.rows.length}행 · 합계 ${E.won(detSum(d.rows))}원 <span class="muted">· 화면에서 직접 수정 불가 — 엑셀을 고쳐 재업로드하면 전체 교체</span></div>
    ${d.history.length ? `<div class="dl-hist"><b>이전 파일 이력</b>${d.history.map((h, n) => `<span><a class="file-link" data-dl-orig>📄 ${esc(h.file)}</a> · ${h.at} ${esc(h.by)} · ${h.rows}행 · ${E.won(h.total)}원 <span class="muted">(v${d.history.length - n}, 교체됨)</span></span>`).join("")}</div>` : ""}</div>` : "";
  let body;
  if (pv) {
    const errs = E.detailPreview.filter(r => r[7] && r[7][0] !== "!").length, warns = E.detailPreview.filter(r => r[7] && r[7][0] === "!").length;
    const okRows = E.detailPreview.filter(r => !r[7] || r[7][0] === "!").map(r => { const q = [...r]; if (q[7]) q[5] = q[2] * q[4]; return q.slice(0, 7); });
    body = `<div class="dl-pv-bar"><div><b>미리보기</b> · <span class="mono">📄 ${esc(pv.file)}</span> · 전체 ${E.detailPreview.length}행 · <span class="ok-t">정상 ${E.detailPreview.length - errs}</span> · <span class="err-t">오류 ${errs}</span> · <span class="warn-t">자동 보정 ${warns}</span></div>
      ${d ? `<div class="muted">반영하면 기존 세부목록 ${d.rows.length}행이 <b>전체 교체</b>되고, 기존 파일(${esc(d.file)})은 이력으로 보관됩니다.</div>` : ""}</div>
      <table class="grid dl-tbl"><thead><tr><th class="num">순번</th><th>품명/내용</th><th>규격</th><th class="num">수량</th><th>단위</th><th class="num">단가</th><th class="num">금액</th><th>비고</th><th>검증</th></tr></thead><tbody>
      ${E.detailPreview.map((r, n) => { const er = r[7] && r[7][0] !== "!", wr = r[7] && r[7][0] === "!";
        return `<tr class="${er ? "pv-err" : wr ? "pv-warn" : ""}"><td class="num muted">${n + 1}</td><td>${r[0]}</td><td class="muted">${r[1]}</td>
        <td class="num ${er && /수량/.test(r[7]) ? "cell-err" : ""}">${r[2]}</td><td class="${er && /단위/.test(r[7]) ? "cell-err" : ""}">${r[3] || "&nbsp;"}</td><td class="num">${E.won(r[4])}</td>
        <td class="num ${wr ? "cell-warn" : ""}">${E.won(r[5]) || "-"}</td><td class="muted">${r[6]}</td>
        <td>${er ? `<span class="v-err">✕ ${r[7]}</span>` : wr ? `<span class="v-warn">${r[7].slice(1)}</span>` : '<span class="v-ok">✓</span>'}</td></tr>`; }).join("")}
      </tbody></table>
      ${cmp(okRows, l.amt)}
      <div class="dl-foot"><span class="muted">오류 행은 엑셀에서 고친 뒤 다시 올리거나, 제외하고 반영할 수 있습니다.</span>
        <button class="btn sm" data-dl-cancel>취소</button>
        <label class="btn sm">다른 파일 선택<input type="file" accept=".xlsx,.xls,.csv" hidden data-dl-file></label>
        <button class="btn sm" disabled title="오류 ${errs}건을 먼저 고치세요">전체 반영</button>
        <button class="btn sm primary" data-dl-apply>오류 행 제외하고 반영 (${okRows.length}행)</button></div>`;
  } else if (d) {
    body = `${src}<table class="grid dl-tbl"><thead><tr><th class="num">순번</th><th>품명/내용</th><th>규격</th><th class="num">수량</th><th>단위</th><th class="num">단가</th><th class="num">금액</th><th>비고</th></tr></thead><tbody>
      ${d.rows.map((r, n) => `<tr><td class="num muted">${n + 1}</td><td>${r[0]}</td><td class="muted">${r[1]}</td><td class="num">${r[2]}</td><td>${r[3]}</td><td class="num">${E.won(r[4])}</td><td class="num"><b>${E.won(r[5])}</b></td><td class="muted">${r[6]}</td></tr>`).join("")}
      </tbody><tfoot><tr><td></td><td colspan="5">세부 합계</td><td class="num">${E.won(detSum(d.rows))}</td><td></td></tr></tfoot></table>${cmp(d.rows)}`;
  } else {
    body = `<div class="dl-empty">등록된 세부목록이 없습니다. ${canEdit ? "표준 양식을 내려받아 작성한 뒤 엑셀로 올리세요." : ""}</div>`;
  }
  return `<tr class="dl-row"><td colspan="13"><div class="dl-panel">${head}${body}
    <div class="dl-rule">양식 8열: 순번 · 품명/내용 · 규격 · 수량 · 단위 · 단가 · 금액 · 비고 (금액이 비면 수량 × 단가) · 세부 합계 = 라인 공급가액(자동 반영) · 수정은 재업로드로 전체 교체 · 원본 파일 보관, 이전 파일은 이력 · 업로드 권한 = 라인 수정 권한: 작성중 담당자 / 담당완료·보완요청 팀장 / 팀장완료 이후 잠금 · 관리팀 읽기 ${E.fixed()}</div></div></td></tr>`;
}

function lineRows(k) {
  const ed = editable();
  const custs = E.customers.filter(c => c.use === "Y" && c.roles.includes(k === "매입" ? "매입처" : "매출처") || (k === "매출" && c.roles.includes("대상회사") && c.use === "Y"));
  const rows = lines.map((l, i) => ({ l, i })).filter(x => x.l.k === k);
  return rows.map(({ l, i }, n) => {
    const canEdit = ed && (role === "manager" || l.step === "w");
    const amtOnly = l.qty == null && l.price == null;
    const tag = l.det ? `<span class="amt-tag lock" title="세부 합계 ${l.det.rows.length}행 자동 반영 · 직접 수정 잠금">🔒</span>` : amtOnly ? '<span class="amt-tag" title="수량·단가 없이 금액만 입력">직접</span>' : '<span class="amt-tag" title="수량 × 단가로 계산">자동</span>';
    const stepTag = l.step === "m" ? '<span class="step-tag step-m">관리담당</span>' : '<span class="step-tag step-w">담당자</span>';
    const det = dl.open === l ? detailRow(l, canEdit) : "";
    if (!canEdit) return `<tr class="${l.step === "m" ? "mgr-row" : ""}"><td class="num muted" data-label="No">${n + 1}</td>${itemCell(l)}
      <td data-label="세부 내용"><div class="desc-row"><span class="desc-t">${esc(l.desc)}</span>${dlBtn(l, i)}</div></td><td class="muted" data-label="규격">${esc(l.spec) || "-"}</td>
      <td class="num" data-label="수량">${l.qty ?? "-"}</td><td data-label="단위">${esc(l.unit) || "-"}</td><td class="num" data-label="단가">${E.won(l.price)}</td>
      <td class="num" data-label="공급가액"><div class="amt-ro">${tag}<b>${E.won(l.amt)}</b></div></td><td class="num vat" data-label="부가세">${E.won(vatOf(l))}</td>
      <td data-label="거래처">${E.cust(l.cust).nm || '<span class="muted">-</span>'}</td><td class="mono" data-label="전표">${l.slip ? esc(l.slip) : '<span class="slip-empty">미입력</span>'}</td><td data-label="입력">${stepTag}</td><td data-label=""></td></tr>${det}`;
    return `<tr class="${l.step === "m" ? "mgr-row" : ""}"><td class="num muted">${n + 1}</td>${itemCell(l)}
      <td class="edit"><div class="desc-row"><input class="inp" value="${esc(l.desc)}" data-line-desc="${i}">${dlBtn(l, i)}</div></td>
      <td class="edit"><input class="inp" value="${esc(l.spec)}" placeholder="규격"></td>
      ${l.det ? `<td class="edit"><input class="inp num locked" value="" placeholder="-" readonly></td>
      <td class="edit" style="width:46px"><input class="inp locked" value="" placeholder="-" readonly style="padding:0 4px;text-align:center"></td>
      <td class="edit"><input class="inp num locked" value="" placeholder="-" readonly></td>
      <td class="edit"><div class="amt-box"><input class="inp num locked" value="${E.won(l.amt)}" readonly title="세부목록이 있는 라인은 세부 합계로 자동 반영됩니다">${tag}</div></td>` : `<td class="edit"><input class="inp num" value="${l.qty ?? ""}" placeholder="-" data-line-qty="${i}"></td>
      <td class="edit" style="width:46px"><input class="inp" value="${esc(l.unit)}" placeholder="-" style="padding:0 4px;text-align:center"></td>
      <td class="edit"><input class="inp num" value="${E.won(l.price)}" placeholder="-" data-line-price="${i}"></td>
      <td class="edit"><div class="amt-box"><input class="inp num" value="${E.won(l.amt)}" data-line-amt="${i}">${tag}</div></td>`}
      <td class="num vat">${E.won(vatOf(l))}</td>
      <td class="edit"><select class="sel" data-line-cust="${i}"><option value="">선택</option>${custs.map(c => `<option value="${c.cd}" ${c.cd === l.cust ? "selected" : ""}>${c.nm}</option>`).join("")}</select></td>
      <td class="edit"><input class="inp mono" value="${esc(l.slip)}" placeholder="전표번호" data-line-slip="${i}"></td>
      <td>${stepTag}</td>
      <td><button type="button" class="icon-btn" title="삭제" data-del="${i}">×</button></td></tr>${det}`;
  }).join("");
}

function addRow(k) {
  if (!editable()) return "";
  const [l, m, s, cd] = pick[k];
  const pool = E.items.filter(it => it.kind === k && allowed(it));
  const Ls = [...new Set(pool.map(i => i.l))], Ms = [...new Set(pool.filter(i => i.l === l).map(i => i.m))], Ss = [...new Set(pool.filter(i => i.l === l && i.m === m).map(i => i.s))];
  const Is = pool.filter(i => i.l === l && i.m === m && i.s === s);
  const hidden = E.items.filter(it => it.kind === k && it.mgr === "Y" && (it.apply === "공통" || it.apply === P.type)).length;
  const opt = (arr, v, ph) => `<option value="">${ph}</option>` + arr.map(x => `<option ${x === v ? "selected" : ""}>${x}</option>`).join("");
  const addCls = "add-line" + (C.writeClass ? " " + C.writeClass : "");
  return `<div class="${addCls}"><span class="lbl">+ ${k} 항목 추가</span>
    <select class="sel" data-pick-l="${k}">${opt(Ls, l, "대분류")}</select><span class="arrow">›</span>
    <select class="sel" data-pick-m="${k}">${opt(Ms, m, "중분류")}</select><span class="arrow">›</span>
    <select class="sel" data-pick-s="${k}">${opt(Ss, s, "소분류")}</select><span class="arrow">›</span>
    <select class="sel item" data-pick-i="${k}"><option value="">항목 선택 (${Is.length})</option>${Is.map(i => `<option value="${i.cd}" ${i.cd === cd ? "selected" : ""}>${i.cd} ${i.nm}${i.mgr === "Y" ? " [전용]" : ""}</option>`).join("")}</select>
    <button class="btn sm primary" data-add="${k}" ${cd ? "" : "disabled"}>라인 추가</button>
    <span class="muted" style="margin-left:auto;font-size:11px">${P.type} 프로젝트: ${P.type}·공통 항목만 표시${role === "writer" && hidden ? ` · 관리담당 전용 ${hidden}개 숨김` : role === "manager" ? ` · <span style="color:var(--mgr);font-weight:600">관리담당 전용 항목 포함</span>` : ""}</span></div>`;
}

function linePanel(k) {
  const n = lines.filter(l => l.k === k).length;
  return `<section class="panel">
    <div class="panel-head"><h2><span class="badge ${k === "매출" ? "kind-s" : "kind-p"}">${k}</span> ${k} 라인 <small>${n}건 · 공급가액 ${E.won(sum(k))}원 · 부가세 ${E.won(sum(k, vatOf))}원</small></h2>
      <span class="muted" style="font-size:11px">${k === "매출" ? "매출처" : "매입처"}는 거래처 마스터에서 선택 · 공급가액 <span class="amt-tag">자동</span> 수량×단가 <span class="amt-tag">직접</span> 금액만 입력 <span class="amt-tag lock">🔒</span> 세부 합계(수정 잠금)</span></div>
    ${addRow(k)}
    <div class="tbl-wrap"><table class="grid lines cardify">
      <colgroup><col style="width:26px"><col style="width:136px"><col><col style="width:86px"><col style="width:44px"><col style="width:42px"><col style="width:98px"><col style="width:124px"><col style="width:70px"><col style="width:100px"><col style="width:100px"><col style="width:52px"><col style="width:32px"></colgroup>
      <thead><tr><th class="num">No</th><th>항목 코드 · 분류</th><th>세부 내용</th><th>규격</th><th class="num">수량</th><th>단위</th><th class="num">단가</th><th class="num">공급가액</th><th class="num">부가세</th><th>거래처</th><th>전표번호</th><th>입력</th><th></th></tr></thead>
      <tbody>${lineRows(k)}</tbody>
      <tfoot><tr><td></td><td colspan="6">${k} 합계</td><td class="num">${E.won(sum(k))}</td><td class="num">${E.won(sum(k, vatOf))}</td><td colspan="4"></td></tr></tfoot>
    </table></div></section>`;
}

function roleNotice() {
  if (role === "writer" && status === "작성중") return `<div class="notice info"><b>담당자</b> 매입·매출 라인을 입력하고 <b>담당자 완료</b>를 누르면 관리담당(팀장)에게 넘어갑니다. 관리담당 전용 항목은 선택 목록에 나오지 않습니다.</div>`;
  if (role === "writer") return `<div class="notice info"><b>조회 전용</b> 담당자 완료 이후에는 수정할 수 없습니다. 현재 <span data-st></span> 단계입니다.</div>`;
  if (role === "manager" && status === "보완요청") return `<div class="notice alert"><b>관리팀 보완요청</b> (${supplType}) — “매입 3~5행 전표번호 누락, 운영 인력 산출 근거 보완 바랍니다.” 보완 후 다시 <b>최종 완료</b>하세요.${supplType === "분류재작성" ? " 분류 재작성 요청이므로 프로젝트 분류를 수정할 수 있습니다." : ""}</div>`;
  if (role === "manager" && status === "담당완료") return `<div class="notice mgr"><b>관리담당(팀장)</b> 담당자 김민수가 12.10 18:20에 완료했습니다. 누락 항목과 <b>관리담당 전용 항목</b>을 추가하고 담당자 라인도 수정·삭제할 수 있습니다. 확인 후 <b>최종 완료</b>를 누르세요.</div>`;
  if (role === "manager") return `<div class="notice info"><b>조회 전용</b> 현재 <span data-st></span> 단계입니다.</div>`;
  if (role === "admin" && status === "팀장완료") return "";
  return `<div class="notice info"><b>조회 전용</b> 현재 <span data-st></span> 단계입니다.${status === "검수완료" ? " 검수완료 견적서는 수정할 수 없습니다 (검수완료 후 보완요청은 보류)." : ""}</div>`;
}

function taxDatePanel() {
  if (status !== "검수완료") return "";
  const head = `<div class="panel-head"><h2>세금신고일자 <small>관리팀이 세금신고 후 입력 · 검수완료일(12.11)과 별개 값</small></h2>${E.fixed()}</div>`;
  if (role !== "admin") return `<section class="panel">${head}<div class="panel-body">${taxDate ? `<b class="mono">${E.dot(taxDate)}</b>` : '<span class="badge st-suppl">미입력</span> <span class="muted">관리팀이 세금신고 후 입력합니다.</span>'}</div></section>`;
  return `<section class="panel" style="border-color:var(--ink)">${head}
    <div class="panel-body" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
      <label style="font-weight:600;font-size:12px">세금신고일자</label>
      <input class="inp mono" id="inpTax" value="${taxDate ? E.dot(taxDate) : ""}" placeholder="YYYY.MM.DD" style="width:130px">
      <button class="btn primary" id="btnTaxSave">저장</button>
      ${taxDate ? `<span class="hint ok" style="margin:0">✓ ${E.dot(taxDate)} 저장됨</span>` : '<span class="badge st-suppl">미입력</span>'}
      <span class="muted" style="font-size:11.5px;margin-left:auto">세금신고 분류 화면의 신고일자 컬럼, ‘일반/건축 매출 분석’ 신고일자 기준 집계에 쓰입니다. 세금신고 분류(${P.type})는 변경할 수 없습니다.</span>
    </div></section>`;
}

function inspectPanel() {
  if (role !== "admin" || status !== "팀장완료") return "";
  const all = lines.length, slip = lines.filter(l => l.slip).length;
  return `<section class="panel" style="border-color:var(--ink)">
    <div class="panel-head" style="background:var(--ink);color:#fff;border-radius:5px 5px 0 0"><h2>관리팀 검수</h2><span style="font-size:12px;color:#bbb">팀장 완료 12.11 09:40 · 이정훈 · 마감 ${E.dot(E.closeDate(P))} (D-${E.deadline(P).left})</span></div>
    <div class="insp-box">
      <div><div style="font-weight:700;margin-bottom:6px">검수 체크</div><ul class="chk-list">
        <li><span class="y">✓</span>매출·매입 합계 일치 (라인 ${all}건)</li>
        <li><span class="${slip === all ? "y" : "w"}">${slip === all ? "✓" : "!"}</span>전표번호 입력 ${slip}/${all}건</li>
        <li><span class="y">✓</span>거래처 지정 (전용 항목 2건 제외)</li>
        <li><span class="y">✓</span>예정 기간이 사업 기간 안</li>
        <li><span class="w">!</span>분류 <b>${P.type}</b> — 관리팀 변경 불가</li></ul></div>
      <div>
        <div style="font-weight:700;margin-bottom:6px">보완요청 <span class="muted" style="font-weight:500">— 팀장(이정훈)이 마무리합니다</span></div>
        <div class="radio-group" style="margin-bottom:8px">
          <label class="${supplType === "보완" ? "on" : ""}"><input type="radio" name="sp" ${supplType === "보완" ? "checked" : ""} data-suppl="보완">일반 보완</label>
          <label class="${supplType === "분류재작성" ? "on" : ""}"><input type="radio" name="sp" ${supplType === "분류재작성" ? "checked" : ""} data-suppl="분류재작성">분류 재작성 요청 (일반/건축 오등록)</label></div>
        <textarea class="inp" rows="2" style="width:100%" placeholder="사유 (필수)">매입 3~5행 전표번호 누락, 운영 인력 산출 근거(인원·일수) 보완 바랍니다.</textarea>
      </div>
      <div>
        <button type="button" class="btn ok lg" data-act="검수완료">✓ 검수완료</button>
        <button type="button" class="btn danger lg" data-act="보완요청">↺ 보완요청 보내기</button>
        <span class="muted" style="font-size:11px">검수완료 시 세금신고 분류(${P.type})가 복사됩니다.</span>
      </div>
    </div></section>`;
}

function actions() {
  if (role === "writer" && status === "작성중") return `<button class="btn" data-toast="임시저장했습니다 (시안)">임시저장</button><button class="btn primary lg" data-act="담당완료">담당자 완료 →</button>`;
  if (role === "manager" && (status === "담당완료" || status === "보완요청")) return `<button class="btn" data-toast="저장했습니다 (시안)">저장</button><button class="btn primary lg" data-act="팀장완료">최종 완료 →</button>`;
  return `<button class="btn" data-toast="견적서 PDF 양식은 협의 중입니다 (Q-26)">PDF 미리보기</button>`;
}

function history() {
  const h = [["작성중", "프로젝트 등록 · 견적서 생성", "이정훈", "11.03 10:12"]];
  if (["담당완료", "팀장완료", "검수완료", "보완요청"].includes(status)) h.push(["담당완료", "담당자 완료", "김민수", "12.10 18:20"]);
  if (["팀장완료", "검수완료", "보완요청"].includes(status)) h.push(["팀장완료", "관리담당 전용 항목 3건 추가 · 최종 완료", "이정훈", "12.11 09:40"]);
  if (status === "보완요청") h.push(["보완요청", `${supplType} — 전표번호 누락`, "박서연", "12.11 21:30", 1]);
  if (status === "검수완료") h.push(["검수완료", "세금신고 분류 일반 복사", "박서연", "12.11 21:30"]);
  return h.reverse().map(x => `<li class="${x[4] ? "red" : ""}"><b>${x[0]}</b> · ${x[1]}<div class="when">${x[3]} · ${x[2]}</div></li>`).join("");
}

function perms() {
  const rows = { writer: [["y", "라인 추가·수정·삭제 (작성중, 전용 항목 제외)"], ["y", "라인 세부목록 엑셀 업로드·재업로드 교체 (작성중, 본인 라인)"], ["y", "담당자 완료"], ["n", "관리담당 전용 항목 입력"], ["n", "담당자 완료 후 수정"]],
    manager: [["y", "프로젝트·견적서 생성"], ["y", "모든 라인 생성·수정·삭제 (담당완료·보완요청)"], ["y", "세부목록 업로드·재업로드 교체 (담당완료·보완요청)"], ["y", "관리담당 전용 항목 추가"], ["y", "최종 완료 · 보완요청 마무리"], ["n", "분류 변경 (분류 재작성 요청 시에만)"]],
    admin: [["y", "검수완료 / 보완요청 (사유·유형)"], ["y", "분류 재작성 요청"], ["y", "세금신고 분류 조회·엑셀"], ["y", "세부목록·원본·이전 파일 조회"], ["n", "라인·세부목록 수정 (팀장완료 이후 잠금)"], ["n", "분류(일반/건축) 직접 변경"]] }[role];
  return rows.map(r => `<li><span class="${r[0]}">${r[0] === "y" ? "✓" : "–"}</span>${r[1]}</li>`).join("");
}

function render() {
  const sS = sum("매출"), sP = sum("매입"), profit = sS - sP;
  const slip = lines.filter(l => l.slip).length;
  document.getElementById("main").innerHTML = `
  <div class="crumb">${C.crumbRoot} › 프로젝트 › ${P.nm} › ${C.titleQuote}</div>
  <div class="page-head">
    <div><h1>${C.titleQuote} <span class="mono">Q2026-0022</span> <span class="badge" id="st-badge"></span> ${E.tbd("견적번호 체계 협의 중")}</h1>
      <div class="desc">프로젝트와 1:1 · 견적일자 2026.11.03 · 매입·매출을 한 ${C.titleQuote}에 함께 입력합니다.</div></div>
    <div class="actions">${actions()}</div>
  </div>
  ${C.mobileNote ? `<div class="notice info m-only" style="margin-bottom:14px"><div>견적 작성·수정은 <b>PC에서</b> 이용해 주세요. 모바일에서는 상태·요약 조회 중심으로 이용합니다.</div></div>` : ""}
  <section class="panel">
    <div class="qhead">
      <div><div class="k">수주사업 · 대상회사</div><div class="v">${B.nm}</div><div class="muted" style="font-size:11.5px">${E.cust(B.cust).nm} · ${E.dot(B.s)} ~ ${E.dot(B.e)}</div></div>
      <div><div class="k">프로젝트</div><div class="v">${P.nm}</div><div class="muted" style="font-size:11.5px">${P.no}</div></div>
      <div><div class="k">분류 (세금신고 기준)</div><div class="v">${E.badgeTy(P.type)} <span class="muted" style="font-size:11px;font-weight:500">🔒 ${role === "manager" && status === "보완요청" && supplType === "분류재작성" ? "수정 가능" : "변경 불가"}</span></div></div>
      <div><div class="k">예정 기간</div><div class="v mono">${E.dot(P.s)} ~ ${E.dot(P.e)}</div><div style="font-size:11.5px;color:var(--ok);font-weight:600">✓ 사업 기간 안</div></div>
      <div><div class="k">담당자 · 관리담당(팀장)</div><div class="v">${E.users[P.w].nm} 대리 · ${E.users[P.m].nm} 팀장</div><div class="muted" style="font-size:11.5px">디자인1팀</div></div>
      <div><div class="k">검수 마감일 ${E.tbd("−" + E.CLOSE_DAYS + "일 예시")}</div><div class="v mono">${E.dot(E.closeDate(P))} ${status === "검수완료" ? '<span class="badge dd dd-done">검수완료</span>' : E.badgeDd(P)}</div><div class="muted" style="font-size:11.5px">종료예정일 ${E.dot(P.e)}까지 검수완료</div></div>
    </div>
    <div style="border-top:1px solid var(--line)">${stepper()}</div>
  </section>
  <div style="margin-top:14px">${roleNotice()}</div>
  ${inspectPanel() ? `<div style="margin-top:14px">${inspectPanel()}</div>` : ""}
  ${taxDatePanel() ? `<div style="margin-top:14px">${taxDatePanel()}</div>` : ""}
  <div class="sum-bar">
    <div><div class="k">매출 공급가액</div><div class="v">${E.won(sS)}<small>원</small></div></div>
    <div><div class="k">매출 부가세</div><div class="v">${E.won(sum("매출", vatOf))}<small>원</small></div></div>
    <div><div class="k">매입 공급가액</div><div class="v">${E.won(sP)}<small>원</small></div></div>
    <div><div class="k">매입 부가세</div><div class="v">${E.won(sum("매입", vatOf))}<small>원</small></div></div>
    <div><div class="k">전표번호 입력</div><div class="v">${slip}<small>/ ${lines.length}건</small></div></div>
    <div><div class="k">예상 이익 (매출 − 매입)</div><div class="v">${E.won(profit)}<small>원 · ${sS ? (profit / sS * 100).toFixed(1) : 0}%</small></div></div>
  </div>
  ${linePanel("매출")}
  ${linePanel("매입")}
  <div class="pair-box">
    <section class="panel"><div class="panel-head"><h2>${E.roleName[role]} 권한 <small>현재 단계: <span data-st></span></small></h2></div><div class="panel-body"><ul class="perm">${perms()}</ul></div></section>
    <section class="panel"><div class="panel-head"><h2>상태 이력</h2></div><div class="panel-body"><ul class="hist">${history()}</ul></div></section>
  </div>`;
  const badge = document.getElementById("st-badge");
  badge.className = "badge " + (E.stCls[status] || "");
  badge.textContent = status;
  document.querySelectorAll("[data-st]").forEach(el => { el.textContent = status; });
}

function num(v) { const n = String(v).replace(/[^0-9.]/g, ""); return n === "" ? null : Number(n); }
function recalc(l) { if (l.qty != null && l.price != null) l.amt = Math.round(l.qty * l.price); }
function setQty(i, v) { lines[i].qty = num(v); recalc(lines[i]); render(); }
function setPrice(i, v) { lines[i].price = num(v); recalc(lines[i]); render(); }
function setAmt(i, v) { lines[i].amt = num(v) || 0; render(); }
function delLine(i) { const it = E.item(lines[i].cd); lines.splice(i, 1); render(); C.toast(`${it.nm} 라인을 삭제했습니다`); }
function addLine(k) {
  const it = E.item(pick[k][3]); if (!it) return;
  lines.push({ k, cd: it.cd, desc: it.nm, spec: "", qty: it.price ? 1 : null, unit: it.price ? it.unit : "", price: it.price, amt: it.price || 0, cust: "", slip: "", step: role === "manager" ? "m" : "w" });
  render(); C.toast(`${it.cd} ${it.nm} 라인을 추가했습니다`);
}
function act(to) {
  const msg = { 담당완료: "담당자 완료 — 팀장 이정훈에게 알림을 보냈습니다", 팀장완료: "최종 완료 — 관리팀 검수 목록에 올라갔습니다", 검수완료: "검수완료 — 세금신고 분류(일반)가 확정되었습니다", 보완요청: "보완요청 — 팀장 이정훈에게 사유를 보냈습니다" }[to];
  status = to; render(); C.toast(msg); scrollTo(0, 0);
}
document.getElementById("main").addEventListener("click", e => {
  if (!e.target.closest("#btnTaxSave")) return;
  const v = document.getElementById("inpTax").value.trim().replaceAll(".", "-");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return C.toast("세금신고일자를 YYYY.MM.DD 형식으로 입력하세요");
  taxDate = v; render(); C.toast("세금신고일자를 저장했습니다 (시안)");
});
document.getElementById("main").addEventListener("click", e => {
  const t = e.target;
  const b = t.closest("[data-dl]");
  if (b) { const l = lines[+b.dataset.dl]; dl = { open: dl.open === l ? null : l, preview: null }; return render(); }
  if (t.closest("[data-dl-close]")) { dl = { open: null, preview: null }; return render(); }
  if (t.closest("[data-dl-form]")) return C.toast("세부목록_표준양식.xlsx를 내려받았습니다 (시안)");
  if (t.closest("[data-dl-cancel]")) { dl.preview = null; return render(); }
  if (t.closest("[data-dl-orig]")) return C.toast("보관된 원본 파일을 내려받았습니다 (시안)");
  if (t.closest("[data-dl-apply]")) {
    const rows = E.detailPreview.filter(r => !r[7] || r[7][0] === "!").map(r => { const q = r.slice(0, 7); if (r[7]) q[5] = q[2] * q[4]; return q; });
    const u = E.users[role === "manager" ? P.m : P.w];
    const old = dl.open.det;
    const history = old ? [{ file: old.file, by: old.by, at: old.at, rows: old.rows.length, total: detSum(old.rows) }, ...old.history] : [];
    dl.open.det = { file: dl.preview.file, by: u.nm, at: "2026.12.11 22:40", history, rows };
    syncDet(dl.open);
    dl.preview = null; render(); C.toast(`세부목록 ${rows.length}행 반영 — 공급가액 ${E.won(dl.open.amt)}원으로 자동 반영${old ? ", 이전 파일은 이력으로 보관" : ""}`);
  }
});
document.getElementById("main").addEventListener("change", e => {
  if (!e.target.matches("[data-dl-file]")) return;
  const f = e.target.files[0];
  dl.preview = { file: f ? f.name.replace(/[<>&"'`]/g, "_") : "세부목록.xlsx" }; render();
});

const wc = C.writeClass ? ` ${C.writeClass}` : "";
const _actions = actions;
actions = function () {
  let h = _actions();
  if (wc) h = h.replace(/class="btn/g, `class="btn${wc}`);
  return h;
};
document.getElementById("main").addEventListener("click", e => {
  const actBtn = e.target.closest("[data-act]");
  if (actBtn) return act(actBtn.dataset.act);
  const toastBtn = e.target.closest("[data-toast]");
  if (toastBtn) return C.toast(toastBtn.dataset.toast);
  const del = e.target.closest("[data-del]");
  if (del) return delLine(+del.dataset.del);
  const add = e.target.closest("[data-add]");
  if (add) return addLine(add.dataset.add);
  const supl = e.target.closest("[data-suppl]");
  if (supl) { supplType = supl.dataset.suppl; return render(); }
});
document.getElementById("main").addEventListener("change", e => {
  const t = e.target;
  if (t.matches("[data-pick-l]")) { pick[t.dataset.pickL] = [t.value, "", "", ""]; return render(); }
  if (t.matches("[data-pick-m]")) { const k = t.dataset.pickM; pick[k][1] = t.value; pick[k][2] = ""; pick[k][3] = ""; return render(); }
  if (t.matches("[data-pick-s]")) { const k = t.dataset.pickS; pick[k][2] = t.value; pick[k][3] = ""; return render(); }
  if (t.matches("[data-pick-i]")) { pick[t.dataset.pickI][3] = t.value; return render(); }
  if (t.matches("[data-line-qty]")) return setQty(+t.dataset.lineQty, t.value);
  if (t.matches("[data-line-price]")) return setPrice(+t.dataset.linePrice, t.value);
  if (t.matches("[data-line-amt]")) return setAmt(+t.dataset.lineAmt, t.value);
  if (t.matches("[data-line-cust]")) { lines[+t.dataset.lineCust].cust = t.value; }
});
document.getElementById("main").addEventListener("input", e => {
  const t = e.target;
  if (t.matches("[data-line-desc]")) lines[+t.dataset.lineDesc].desc = t.value;
  if (t.matches("[data-line-slip]")) lines[+t.dataset.lineSlip].slip = t.value;
});

render();
})();
