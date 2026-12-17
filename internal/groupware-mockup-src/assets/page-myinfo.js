const ok = GWUI.shell("myinfo");
const G = GW, me = GWUI.me, role = GWUI.role(), qs = GWUI.qs;
let smode = ["day", "week", "month"].includes(qs.get("sched")) ? qs.get("sched") : "day";
let adding = qs.get("add") === "1";
let pub = true;
const priv = { phone: !!me.priv.phone, bday: !!me.priv.bday };

function profile() {
  return `<section class="panel"><div class="panel-head"><h2>내 정보</h2><button class="btn sm" data-pw>비밀번호 변경</button></div>
    <div class="panel-body"><div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">${GWUI.avatar(me, 60)}<div><div style="font-size:17px;font-weight:700">${me.nm} <span class="badge kind-${me.kind}">${G.kindName[me.kind]}</span></div>
      <div class="muted" style="font-size:12px">${me.kind === "X" ? me.org : G.dept(me.dept).nm + " · " + me.pos + " · " + me.duty}</div><button class="btn sm" style="margin-top:6px" data-photo>사진 변경</button></div></div>
    <div class="kv"><div>사번</div><div class="mono"><b>${me.id}</b> <span class="lock">변경 불가</span></div><div>입사일</div><div class="mono">${G.dot(me.hire)}</div>
      <div>이메일</div><div>${me.email}</div><div>휴대폰</div><div><input class="inp mono" value="${me.phone}" style="width:150px"></div><div>내선</div><div class="mono">${me.ext}</div>
      ${me.kind === "X" ? "" : `<div>생일</div><div>${me.bday.replace("-", "월 ")}일 <span class="muted">(연도 표시 안 함)</span></div>`}</div>
    ${me.kind === "X" ? "" : `<h3 class="sec-h">임직원 검색 공개 설정</h3>
      <label class="tgl"><input type="checkbox" data-priv="phone" ${priv.phone ? "checked" : ""}> 휴대폰 비공개 <span class="muted">(비공개면 내선·이메일만)</span></label>
      <label class="tgl"><input type="checkbox" data-priv="bday" ${priv.bday ? "checked" : ""}> 생일 비공개</label>`}</div></section>`;
}
function sched() {
  return `<section class="panel"><div class="panel-head"><h2>내 스케줄 <small>2026.12.07 ~ 12.13 주</small></h2>
      <div class="actions"><span class="seg-tabs">${[["day", "당일"], ["week", "주간"], ["month", "월간"]].map(([k, t]) => `<button data-smode="${k}" class="${smode === k ? "on" : ""}">${t}</button>`).join("")}</span><button class="btn sm primary" data-add>+ 일정 등록</button></div></div>
    ${adding ? `<div class="add-sched"><div class="form-grid">
        <label>일정명<span class="req">*</span></label><input class="inp" value="거래처 미팅 (더스페이스)">
        <label>날짜 · 시간</label><div class="row"><input class="inp mono" value="2026.12.14"><input class="inp mono" value="14:00"><span>~</span><input class="inp mono" value="15:00"></div>
        <label>공개</label><div class="radio-group">${[[true, "공개"], [false, "비공개"]].map(([v, t]) => `<label class="${pub === v ? "on" : ""}"><input type="radio" name="pub" data-pub="${v}" ${pub === v ? "checked" : ""}>${t}</label>`).join("")}</div>
      </div><div class="hint">비공개 일정은 다른 사람에게 "개인 일정"과 시간만 보입니다 (관리자도 내용 열람 불가)</div>
      <div style="text-align:right;margin-top:8px"><button class="btn sm" data-add-cancel>취소</button> <button class="btn sm primary" data-add-save>등록</button></div></div>` : ""}
    <div class="${smode === "day" ? "" : "panel-body"}" style="${smode === "day" ? "" : "padding:10px"}">${GWUI.schedView(me.id, true, smode)}</div>
    <div class="panel-body" style="padding:10px 16px;border-top:1px solid var(--line)"><div class="legend sched-legend"><span class="k-pj">🔒 프로젝트 배정 (자동)</span><span class="k-task">🔒 작업 마감 (자동)</span><span class="k-lv">🔒 휴가 (자동)</span><span class="k-me">개인 일정</span><span class="k-priv">비공개</span></div>
      <div class="hint">자동 일정은 프로젝트 배정·기간 변경, 작업 완료예정일, 휴가 승인·취소에 맞춰 바뀌며 <b>여기서 수정할 수 없습니다</b>. ${GWUI.fixed()}</div></div></section>`;
}
function render() {
  document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어 › 내 정보</div>
  <div class="page-head"><div><h1>내 정보 · 스케줄</h1><div class="desc">${me.kind === "X" ? "외부직원은 내 정보·비밀번호 변경만 사용합니다." : "개인 일정 등록(공개/비공개) · 프로젝트 배정 일정은 자동 표시(수정 불가)"}</div></div></div>
  ${me.kind === "X" ? `<div style="max-width:640px">${profile()}</div>` : `<div class="grid-3-2 my-grid" style="grid-template-columns:340px minmax(0,1fr)">${profile()}${sched()}</div>`}`;
}
if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", e => {
    const c = s => e.target.closest(s);
    if (c("[data-smode]")) { smode = c("[data-smode]").dataset.smode; return render(); }
    if (c("[data-add]")) { adding = true; return render(); }
    if (c("[data-add-cancel]")) { adding = false; return render(); }
    if (c("[data-add-save]")) { adding = false; render(); return GWUI.toast(`${pub ? "공개" : "비공개"} 일정을 등록했습니다 (시안)`); }
    if (c(".ev")) { const ev = c(".ev"); return GWUI.toast(ev.textContent.includes("🔒") ? "자동 생성 일정은 수정할 수 없습니다" : "개인 일정 수정 (시안)"); }
    if (c("[data-pw]")) return GWUI.toast("비밀번호 변경 화면 (시안)");
    if (c("[data-photo]")) return GWUI.toast("사진 업로드 (시안)");
  });
  main.addEventListener("change", e => {
    if (e.target.dataset.priv) { priv[e.target.dataset.priv] = e.target.checked; GWUI.toast("공개 설정을 저장했습니다 (시안)"); }
    if (e.target.dataset.pub) { pub = e.target.dataset.pub === "true"; render(); }
  });
  render();
}
