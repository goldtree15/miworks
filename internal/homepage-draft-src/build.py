"""Generates the static draft pages (shared header/footer).
Run: python3 build.py  -> Korean pages in ./ and English pages in ./en/ (content in build_en.py)."""
from pathlib import Path

ROOT = Path(__file__).parent

UI = {
    "ko": {
        "nav": [("about.html", "기업소개"), ("capabilities.html", "기업 역량"), ("partners.html", "파트너사")],
        "contact_btn": "문의하기", "menu_label": "메뉴 열기", "footer_menu": "문의",
        "ig_label": "엠아이웍스 인스타그램 (새 창)",
        "biz": ["(주)엠아이웍스", "대표 김석용", "서울 서초구 방배중앙로 214 배원빌딩 401호", "TEL 02-511-8615", "FAX 02-511-8616"],
        "contact": ["T. 02-511-8615", "F. 02-511-8616", "design@miws.co.kr", "서울 서초구 방배중앙로 214 배원빌딩 401호"],
        "title_suffix": "(주)엠아이웍스 MIWorks",
        "desc": "(주)엠아이웍스 — 브랜드 경험을 만드는 크리에이티브 디자인 에이전시. VMD·공간·그래픽·편집·모션 디자인.",
        "home": "홈",
    },
    "en": {
        "nav": [("about.html", "About"), ("capabilities.html", "Capabilities"), ("partners.html", "Partners")],
        "contact_btn": "Contact us", "menu_label": "Open menu", "footer_menu": "Contact",
        "ig_label": "MI Works on Instagram (opens in a new tab)",
        "biz": ["MI Works corp.", "CEO Seokyong Kim", "401, Baewon Bldg., 214 Bangbaejungang-ro, Seocho-gu, Seoul 06552, Korea", "TEL +82-2-511-8615", "FAX +82-2-511-8616"],
        "contact": ["T. +82-2-511-8615", "F. +82-2-511-8616", "design@miws.co.kr", "Seocho-gu, Seoul, Korea"],
        "title_suffix": "MI Works | Creative design agency, Seoul",
        "desc": "MI Works is a Seoul-based creative agency designing retail VMD, pop-up stores, showrooms and brand experiences for prestige brands.",
        "home": "Home",
    },
}
NAV = UI["ko"]["nav"]

ADDR = "서울 서초구 방배중앙로 214 배원빌딩 401호"
ADDR_FULL = "서울 서초구 방배중앙로 214 (방배동, 배원빌딩) 4층 401호"

INSTAGRAM_URL = "https://www.instagram.com/moving.ideas/"
INSTAGRAM_HANDLE = "@moving.ideas"
IG_ICON = ('<svg class="ig-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" '
           'stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/>'
           '<circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>')


def ig_link(cls, text="", lang="ko"):
    label = "" if text else f' aria-label="{UI[lang]["ig_label"]}"'
    return (f'<a class="{cls}" href="{INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer"{label}>'
            f'{IG_ICON}{text}</a>')


def ph(label_en, label_kr, cls="ratio-43", dark=False):
    d = " dark" if dark else ""
    return (f'<div class="ph{d} {cls}"><span class="ph-label">Photo · '
            f'<span class="kr">{label_kr}</span></span></div>') if label_kr else \
           f'<div class="ph{d} {cls}"><span class="ph-label">{label_en}</span></div>'


def lang_switch(active, lang):
    ko_href = f"../{active}" if lang == "en" else active
    en_href = active if lang == "en" else f"en/{active}"
    ko_cur = ' aria-current="true"' if lang == "ko" else ""
    en_cur = ' aria-current="true"' if lang == "en" else ""
    return (f'<span class="lang-switch"><a href="{ko_href}" hreflang="ko" lang="ko"{ko_cur}>KO</a>'
            f'<a href="{en_href}" hreflang="en" lang="en"{en_cur}>EN</a></span>')


def header(active, lang="ko"):
    ui, pre = UI[lang], ("../" if lang == "en" else "")
    act = ' class="active"'
    links = "".join(
        f'<a href="{href}"{act if href == active else ""}>{name}</a>'
        for href, name in ui["nav"])
    contact_cls = "btn active" if active == "contact.html" else "btn"
    return f"""<header class="site-header">
  <div class="wrap">
    <a class="logo" href="index.html"><img src="{pre}assets/logo.svg" alt="miworks moving ideas"></a>
    <input type="checkbox" id="nav-toggle" class="nav-toggle">
    <label for="nav-toggle" class="nav-toggle-label" aria-label="{ui["menu_label"]}"><span></span><span></span><span></span></label>
    <nav class="nav">{links}{ig_link("nav-ig", "<span>Instagram</span>", lang)}{lang_switch(active, lang)}<a href="contact.html" class="{contact_cls}">{ui["contact_btn"]}</a></nav>
  </div>
</header>"""


def footer(lang="ko"):
    ui, pre = UI[lang], ("../" if lang == "en" else "")
    menu = "".join(f'<li><a href="{h}">{n}</a></li>' for h, n in ui["nav"]) + \
        f'<li><a href="contact.html">{ui["footer_menu"]}</a></li>'
    return f"""<footer class="site-footer">
  <div class="wrap">
    <div class="foot-top">
      <div>
        <a class="logo" href="index.html"><img src="{pre}assets/logo-white.svg" alt="miworks moving ideas"></a>
        <p class="tag">Creating things that get attention<br>and meaning.</p>
        <p class="social">{ig_link("social-ig", f"<span>{INSTAGRAM_HANDLE}</span>", lang)}</p>
      </div>
      <div>
        <h5>MENU</h5>
        <ul>{menu}</ul>
      </div>
      <div>
        <h5>CONTACT</h5>
        <ul>{"".join(f"<li>{c}</li>" for c in ui["contact"])}</ul>
      </div>
    </div>
    <div class="foot-bottom">
      <p class="biz">{"".join(f"<span>{b}</span>" for b in ui["biz"])}</p>
      <p class="copy">© 2026 MI Works corp. All rights reserved.</p>
    </div>
  </div>
</footer>"""


def page(fname, title, active, body, lang="ko"):
    ui, pre = UI[lang], ("../" if lang == "en" else "")
    ko_url, en_url = f"{pre}{fname}", (fname if lang == "en" else f"en/{fname}")
    html = f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | {ui["title_suffix"]}</title>
<meta name="description" content="{ui["desc"]}">
<link rel="alternate" hreflang="ko" href="{ko_url}">
<link rel="alternate" hreflang="en" href="{en_url}">
<link rel="stylesheet" href="{pre}styles.css">
</head>
<body>
{header(active, lang)}
<main>
{body}
</main>
{footer(lang)}
</body>
</html>
"""
    out = ROOT / "en" / fname if lang == "en" else ROOT / fname
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8")


def page_hero(en, kr, lead, lang="ko"):
    return f"""<section class="page-hero">
  <div class="wrap">
    <div class="title">
      <div>
        <p class="crumb">{UI[lang]["home"]} / {kr}</p>
        <p class="eyebrow">{kr}</p>
        <h1 class="h-display">{en}</h1>
      </div>
      <p class="lead">{lead}</p>
    </div>
  </div>
</section>"""


CAPS = [
    ("01", "경험 디자인", "Experience Design",
     "매장·전시·체험 공간에서 브랜드를 직접 느끼게 하는 VMD와 공간 디자인을 기획하고 제작합니다.",
     ["브랜드 경험", "전시", "키오스크", "스토어 디스플레이(VMD)", "워크플레이스 사인", "워크플레이스 컨셉", "인테리어 디자인"],
     "쇼룸·팝업스토어 사진"),
    ("02", "그래픽 디자인", "Graphic Design",
     "브랜드 아이덴티티부터 광고, 패키지, POP까지 한 목소리의 비주얼을 만듭니다.",
     ["광고", "브랜드 아이덴티티", "POP(Point-of-Purchase)", "패키지", "비주얼 크리에이티브", "룩앤필 개발"],
     "패키지·POP 사진"),
    ("03", "편집 디자인", "Editorial Design",
     "제품과 캠페인의 이야기를 정확하게 전달하는 인쇄·편집물을 디자인합니다.",
     ["제품 카탈로그", "캠페인 브로슈어", "리플렛", "월간지", "북 디자인"],
     "카탈로그·브로슈어 사진"),
    ("04", "모션 디자인", "Motion Design",
     "프레젠테이션과 전시·컨퍼런스를 위한 영상으로 브랜드를 움직이게 합니다.",
     ["프레젠테이션", "컨셉 무비", "서비스 프로모션 영상", "전시 영상(쇼·컨퍼런스)"],
     "영상 스틸컷"),
]

WORKS = [
    ("Cosmetic", "COSRX Showroom", "쇼룸 사진"),
    ("IT", "Samsung QLED 8K", "디스플레이 사진"),
    ("Cosmetic", "Dr.Jart+ Ceramidine Power Pack", "파워팩 사진"),
    ("IT", "Galaxy S9 Experience Kit", "체험 키트 사진"),
    ("Cosmetic", "Shiseido ANESSA", "VMD 사진"),
    ("Cosmetic", "KLAVUU × Chicor", "매장 VMD 사진"),
    ("Fashion", "Adidas Tubular", "팝업 사진"),
    ("ETC", "Ferrari Experience Kit", "키트 사진"),
    ("Cosmetic", "1902 Perfume", "디스플레이 사진"),
]

PARTNERS = {
    "Cosmetic & Beauty": ("코스메틱 · 뷰티", ["Dr.Jart+", "Shiseido", "COSRX", "AHC", "KLAVUU", "Dr.G", "Avène", "MOREMO", "CREMOLAB", "VPROVE", "Solinote", "ANNA SUI", "1902 Perfume", "ATKINSONS", "Gelato Factory"]),
    "IT & Electronics": ("IT · 전자", ["Samsung", "Samsung × Vodafone", "Samyang Optics (XEEN)"]),
    "Fashion": ("패션", ["Adidas", "Jimmy Choo", "MONTBLANC"]),
    "Others": ("기타", ["Ferrari", "Guinness", "국순당", "Erom", "정케어", "Graeng", "여신강림 (웹툰)"]),
}


def wordmarks(names):
    return "".join(f'<div class="wordmark">{n}</div>' for n in names)


# ---------- 01 Main ----------
main_body = f"""<section class="hero">
  {ph("Main visual", "대문 이미지 (관리자에서 교체)", "", dark=True)}
  <div class="wrap">
    <p class="eyebrow">We're ready</p>
    <h1 class="h-display">Moving ideas,<br>meaningful brands.</h1>
    <p class="kr-copy">엠아이웍스는 주목받고, 의미 있는 브랜드 경험을 만드는 <br>크리에이티브 디자인 에이전시입니다.</p>
    <div class="actions"><a class="btn light arrow" href="capabilities.html">기업 역량 보기</a><a class="btn outline-light" href="contact.html">프로젝트 문의</a></div>
  </div>
  <span class="scroll">SCROLL</span>
</section>

<section>
  <div class="wrap intro-grid">
    <div>
      <p class="eyebrow">About · 기업소개</p>
      <h2 class="h2">브랜드의 정확한 이해와 공감으로<br>성공을 만드는 크리에이티브 파트너</h2>
      <p class="lead">엠아이웍스는 기업의 브랜드 점유율을 높이고 사용자에게 정확한 브랜드 메시지가 전달될 수 있도록, 최적의 통합 디자인 솔루션을 제공합니다.</p>
      <div class="stats">
        <div><b>2013</b><span>법인 설립</span></div>
        <div><b>2014</b><span>디자인연구소 · 벤처기업 등록</span></div>
        <div><b>4</b><span>전문 디자인 분야</span></div>
        <div><b>150+</b><span>브랜드 프로젝트</span></div>
      </div>
      <p style="margin-top:48px"><a class="more" href="about.html">기업소개 자세히</a></p>
    </div>
    {ph("", "스튜디오·작업 현장 사진", "ratio-45")}
  </div>
</section>

<section class="bg-2">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">Capabilities · 기업 역량</p><h2 class="h2">공간에서 화면까지,<br>브랜드가 닿는 모든 접점을 디자인합니다</h2></div>
      <a class="more" href="capabilities.html">기업 역량 전체</a>
    </div>
    <div class="cap-grid">
      {"".join(f'''<article class="cap-card">{ph("", c[5], "ratio-45")}<p class="num">{c[0]}</p><h3 class="h3">{c[1]}</h3><p class="en-title">{c[2]}</p><p>{c[3]}</p></article>''' for c in CAPS)}
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">Selected work · 대표 실적</p><h2 class="h2">함께 만든 브랜드 경험</h2></div>
      <a class="more" href="capabilities.html#work">포트폴리오 전체</a>
    </div>
    <div class="work-grid feature">
      {"".join(f'''<a class="work-item" href="capabilities.html#work">{ph("", w[2], "ratio-43")}<p class="cat">{w[0]}</p><h4>{w[1]}</h4></a>''' for w in WORKS[:5])}
    </div>
  </div>
</section>

<section class="tight bg-2">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">Partners · 파트너사</p><h2 class="h2">국내외 프레스티지 브랜드와 함께합니다</h2></div>
      <a class="more" href="partners.html">파트너사 전체</a>
    </div>
    <div class="marquee">{wordmarks(["Dr.Jart+", "Samsung", "Shiseido", "COSRX", "Adidas", "MONTBLANC", "AHC", "KLAVUU", "Jimmy Choo", "Ferrari", "Guinness", "ANNA SUI"])}</div>
    <p class="small" style="margin-top:16px">※ 시안용 텍스트 워드마크입니다. 고객사 게시 동의 후 실제 로고로 교체합니다.</p>
  </div>
</section>

<section class="cta">
  <div class="ph dark"></div>
  <div class="wrap">
    <p class="eyebrow">Contact · 문의</p>
    <h2 class="h-display">Let's build something<br>great. Together.</h2>
    <p>브랜드의 다음 경험을 함께 고민하겠습니다. 프로젝트 문의를 남겨 주세요.</p>
    <div class="actions"><a class="btn light arrow" href="contact.html">프로젝트 문의하기</a><a class="btn outline-light" href="mailto:design@miws.co.kr">design@miws.co.kr</a></div>
  </div>
</section>"""
page("index.html", "메인", "index.html", main_body)


# ---------- 02 About ----------
about_body = page_hero("Minimalist<br>works", "기업소개",
    "주목받고 의미 있는 것을 만드는 크리에이티브 에이전시, 엠아이웍스를 소개합니다.") + f"""
<section style="padding-top:0">
  <div class="wrap">{ph("", "대표 이미지 — 스튜디오 또는 대표 프로젝트 전경", "ratio-219")}</div>
</section>

<section style="padding-top:20px">
  <div class="wrap about-lede">
    <div><p class="eyebrow">Who we are</p><h2 class="h2" style="margin-top:18px">브랜드의 성공을 만드는<br>크리에이티브 파트너</h2></div>
    <div>
      <p class="body">엠아이웍스는 기업의 브랜드 점유율을 높이고 성공적인 마케팅을 위해 사용자에게 정확한 브랜드 메시지가 전달될 수 있도록, 최적의 통합 디자인 솔루션을 제공하는 회사입니다.</p>
      <p class="body">브랜드의 정확한 이해와 공감을 통한 경험으로 더욱 풍부하고 더 많은 의미와 감동이 있는 매력적인 브랜드를 만드는 크리에이티브 파트너로서 브랜드의 성공을 만들어 나가겠습니다.</p>
      <div class="en-quote"><b>SOLUTION BY DESIGN</b>MI Works delivers integrated design solutions that grow brand share and carry every brand message accurately — a creative partner building engaging brands with meaning and impact.</div>
    </div>
  </div>
</section>

<section class="tight" style="padding-top:0">
  <div class="wrap photo-pair">
    {ph("", "프로젝트 현장 사진", "ratio-169")}
    {ph("", "팀·작업 과정 사진", "")}
  </div>
</section>

<section class="bg-2">
  <div class="wrap">
    <p class="eyebrow">What we value</p>
    <h2 class="h2" style="margin:18px 0 56px">엠아이웍스가 일하는 방식</h2>
    <div class="values">
      <div><p class="en">UNDERSTANDING</p><h3 class="h3">정확한 이해</h3><p>브랜드가 다른 브랜드와 무엇이 다른지 정의하는 것에서 모든 작업을 시작합니다.</p></div>
      <div><p class="en">INTEGRATED SOLUTION</p><h3 class="h3">통합 디자인 솔루션</h3><p>공간·그래픽·편집·영상을 하나의 목소리와 이미지로 연결합니다.</p></div>
      <div><p class="en">EXPERIENCE</p><h3 class="h3">공감되는 경험</h3><p>오프라인에서 소비자가 직접 느끼고 기억하는 브랜드 경험을 만듭니다.</p></div>
    </div>
  </div>
</section>

<section>
  <div class="wrap overview">
    <div><p class="eyebrow">Company</p><h2 class="h2" style="margin-top:18px">회사 개요</h2></div>
    <table>
      <tr><th>상호</th><td>(주)엠아이웍스 · MI Works corp.</td></tr>
      <tr><th>대표자</th><td>김석용</td></tr>
      <tr><th>설립일</th><td>2013년 7월 5일</td></tr>
      <tr><th>사업 분야</th><td>VMD · 공간 디자인, 사용자 체험 디자인, 그래픽 · 편집 · 모션 디자인, 광고 대행</td></tr>
      <tr><th>주요 고객 분야</th><td>코스메틱 · 뷰티, 모바일 · IT · 전자, 패션, 문화</td></tr>
      <tr><th>주소</th><td>{ADDR_FULL}</td></tr>
      <tr><th>연락처</th><td>T. 02-511-8615 · F. 02-511-8616 · design@miws.co.kr</td></tr>
    </table>
  </div>
</section>

<section style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">History</p><h2 class="h2">연혁</h2></div></div>
    <div class="timeline">
      <div class="tl-row"><p class="year">2025</p><ul><li><span></span>실내건축공사업 등록</li></ul></div>
      <div class="tl-row todo"><p class="year">2019–24</p><ul><li><span></span>주요 연혁 · 대표 실적 추가 예정<em class="tag-todo">내용 확인 필요</em></li></ul></div>
      <div class="tl-row"><p class="year">2014</p><ul><li><span>09</span>벤처기업 등록</li><li><span>06</span>디자인연구소 등록</li></ul></div>
      <div class="tl-row"><p class="year">2013</p><ul><li><span>07</span>(주)엠아이웍스 설립</li></ul></div>
    </div>
  </div>
</section>"""
page("about.html", "기업소개", "about.html", about_body)


# ---------- 03 Capabilities ----------
caps_detail = "".join(f"""<div class="cap-detail{' rev' if i % 2 else ''}">
  {ph("", c[5], "ratio-43")}
  <div><p class="num">{c[0]}</p><h2 class="h2">{c[1]}</h2><p class="en-title">{c[2]}</p><p>{c[3]}</p>
  <div class="chips">{"".join(f'<span class="chip">{t}</span>' for t in c[4])}</div></div>
</div>""" for i, c in enumerate(CAPS))

PROCESS = [
    ("01", "Find the seed", "브랜드의 씨앗 찾기", "다른 브랜드와 무엇이 다른지 정의하며 브랜드의 본질과 가치를 찾는 것에서 작업을 시작합니다."),
    ("02", "Extract ideas", "경험 디자인의 씨앗 추출", "최선의 전략과 크리에이티브 아이디어에서 경험 디자인의 씨앗을 뽑아내고, 모든 가능성을 엽니다."),
    ("03", "Grow the brand tree", "브랜드 트리 키우기", "스토리·커뮤니케이션·룩앤필을 하나의 목소리와 이미지로 엮어 체계적인 디자인 경험으로 키웁니다."),
    ("04", "Engage the audience", "경험으로 각인하기", "타깃에게 몰입감 있는 경험을 제공해 브랜드의 가치와 상징이 사람들의 마음에 오래 남도록 합니다."),
]

caps_body = page_hero("Craft &amp;<br>expertise", "기업 역량",
    "코스메틱·IT·패션 등 프레스티지 브랜드를 위해 오프라인 VMD와 사용자 체험 디자인을 기획·제작해 왔습니다.") + f"""
<section style="padding-top:0">
  <div class="wrap">{caps_detail}</div>
</section>

<section class="bg-ink">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">MIWS design process</p><h2 class="h2">아이디어가 브랜드 경험이 되기까지</h2></div></div>
    <div class="process">
      {"".join(f'<div><p class="step">{p[0]}</p><p class="en">{p[1]}</p><h3>{p[2]}</h3><p>{p[3]}</p></div>' for p in PROCESS)}
    </div>
  </div>
</section>

<section id="work">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">Portfolio</p><h2 class="h2">대표 실적</h2></div><p class="small">VMD · 팝업스토어 · 쇼룸 · 파워팩 · 체험 키트 · POSM</p></div>
    <div class="filter-row"><div class="chips"><span class="chip on">전체</span><span class="chip">코스메틱</span><span class="chip">패션</span><span class="chip">IT</span><span class="chip">기타</span></div><span class="small">총 150+ 프로젝트</span></div>
    <div class="work-grid">
      {"".join(f'<a class="work-item" href="#">{ph("", w[2], "ratio-43")}<p class="cat">{w[0]}</p><h4>{w[1]}</h4></a>' for w in WORKS)}
    </div>
    <p style="text-align:center;margin-top:64px"><a class="btn ghost" href="#">더 보기</a></p>
  </div>
</section>"""
page("capabilities.html", "기업 역량", "capabilities.html", caps_body)


# ---------- 04 Partners ----------
groups = "".join(f"""<div class="partner-group">
  <div><p class="en">{en}</p><h3 class="h3">{kr}</h3><p class="count">{len(names)}개 브랜드</p></div>
  <div class="marquee">{wordmarks(names)}</div>
</div>""" for en, (kr, names) in PARTNERS.items())

partners_body = page_hero("Our<br>partners", "파트너사",
    "엠아이웍스는 코스메틱·뷰티, IT·전자, 패션 등 국내외 프레스티지 브랜드와 함께 브랜드 경험을 만들어 왔습니다.") + f"""
<section style="padding-top:0">
  <div class="wrap">
    <div class="notice" style="margin-bottom:56px"><b>DRAFT</b><span>파트너사 이름은 시안용 텍스트 워드마크입니다. 각 고객사의 로고 게시 동의를 받은 뒤 실제 로고(흑백 통일)로 교체하고, 2020년 이후 신규 파트너를 추가합니다.</span></div>
    <div class="filter-row"><div class="chips"><span class="chip on">전체</span><span class="chip">코스메틱 · 뷰티</span><span class="chip">IT · 전자</span><span class="chip">패션</span><span class="chip">기타</span></div><span class="small">28개 브랜드</span></div>
    {groups}
  </div>
</section>

<section class="bg-2">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">Case studies</p><h2 class="h2">파트너와 함께한 프로젝트</h2></div><a class="more" href="capabilities.html#work">포트폴리오 전체</a></div>
    <div class="case-grid">
      {"".join(f'<a class="work-item" href="capabilities.html#work">{ph("", w[2], "ratio-45")}<p class="cat">{w[0]}</p><h4>{w[1]}</h4></a>' for w in [WORKS[2], WORKS[3], WORKS[6]])}
    </div>
  </div>
</section>"""
page("partners.html", "파트너사", "partners.html", partners_body)


# ---------- 05 Contact ----------
TYPES = ["VMD", "팝업스토어", "전시", "그래픽", "영상", "기타"]
contact_body = page_hero("Let's<br>talk", "문의",
    "새로운 프로젝트, 협업 제안 등 무엇이든 남겨 주세요. 담당자가 확인 후 이메일로 답변드립니다.") + f"""
<section style="padding-top:0">
  <div class="wrap contact-grid">
    <div>
      <p class="eyebrow">Contact info</p>
      <h2 class="h2" style="margin-top:18px">(주)엠아이웍스</h2>
      <dl class="info-list">
        <div><dt>ADDRESS</dt><dd>{ADDR}<small>{ADDR_FULL} (우 06552)</small></dd></div>
        <div><dt>TEL</dt><dd>02-511-8615</dd></div>
        <div><dt>FAX</dt><dd>02-511-8616</dd></div>
        <div><dt>EMAIL</dt><dd>design@miws.co.kr</dd></div>
        <div><dt>INSTAGRAM</dt><dd>{ig_link("info-ig", INSTAGRAM_HANDLE)}</dd></div>
        <div><dt>HOURS</dt><dd>평일<em class="tag-todo">운영 시간 확인 필요</em></dd></div>
      </dl>
      <div class="map">
        <div class="ph ratio-43 naver-map"><span class="map-pin" aria-hidden="true"></span><span class="ph-label">Map · <span class="kr">네이버 지도 임베드 예정 (API 키 연결 전)</span></span></div>
        <a class="map-link" href="#">네이버 지도에서 보기 →</a>
      </div>
    </div>

    <form class="form" onsubmit="return false">
      <h2>프로젝트 문의</h2>
      <p><b style="color:var(--accent)">*</b> 표시는 필수 항목입니다.</p>
      <div class="f-row">
        <div class="field"><label>회사명</label><input placeholder="회사명을 입력해 주세요"></div>
        <div class="field"><label>담당자명<i>*</i></label><input placeholder="성함"></div>
      </div>
      <div class="f-row">
        <div class="field"><label>연락처<i>*</i></label><input placeholder="010-0000-0000"></div>
        <div class="field"><label>이메일<i>*</i></label><input placeholder="답변 받을 이메일"></div>
      </div>
      <div class="field"><label>문의 유형<i>*</i></label>
        <div class="types">{"".join(f'<label><input type="radio" name="type"{" checked" if t == "VMD" else ""}><span>{t}</span></label>' for t in TYPES)}</div>
      </div>
      <div class="f-row">
        <div class="field"><label>예산 범위</label><select><option>선택해 주세요</option><option>1천만 원 미만</option><option>1천만 – 3천만 원</option><option>3천만 – 5천만 원</option><option>5천만 원 이상</option><option>협의</option></select></div>
        <div class="field"><label>희망 일정</label><input placeholder="예: 2027년 3월 오픈"></div>
      </div>
      <div class="field"><label>문의 내용<i>*</i></label><textarea placeholder="프로젝트 개요, 목표, 참고 사항 등을 자유롭게 적어 주세요."></textarea></div>
      <div class="field"><label>첨부파일</label><div class="file"><b>파일 선택</b>기획서·참고 이미지 (최대 20MB)</div></div>
      <div class="consent"><span class="box"></span><span><b>[필수] 개인정보 수집·이용 동의</b><br>문의 접수 및 답변을 위해 담당자명, 연락처, 이메일을 수집하며 문의 처리 후 관련 법령에 따라 보관 후 파기합니다. <a href="#">전문 보기</a></span></div>
      <button class="btn arrow" type="submit">문의 접수하기</button>
      <p class="after">접수 후 접수 번호가 발급되며, 담당자가 design@miws.co.kr로 답변드립니다.</p>
    </form>
  </div>
</section>"""
page("contact.html", "문의", "contact.html", contact_body)

if __name__ == "__main__":
    import build_en  # noqa: F401  (writes ./en/*.html on import)
    print("built")
