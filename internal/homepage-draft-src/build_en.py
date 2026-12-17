"""English (overseas sales) pages, written to ./en/. Run via: python3 build.py"""
from build import (page, page_hero, ph, ig_link, wordmarks, INSTAGRAM_HANDLE, WORKS)

L = "en"
ADDR_EN = "401, Baewon Bldg., 214 Bangbaejungang-ro, Seocho-gu, Seoul 06552, Republic of Korea"

CAPS = [
    ("01", "Experience Design", "Retail VMD · Spatial",
     "In-store VMD, pop-up stores, showrooms and exhibitions that let people experience a brand first-hand.",
     ["Brand Experience", "Exhibition", "Kiosk", "Store Display (VMD)", "Workplace Signage", "Workplace Concept", "Interior Design"],
     "Showroom / pop-up store"),
    ("02", "Graphic Design", "Identity · Advertising · Packaging",
     "One consistent visual voice — from brand identity to advertising, packaging and point-of-purchase.",
     ["Advertising", "Brand Identity", "Point-of-Purchase", "Packaging", "Visual Creative", "Look &amp; Feel Development"],
     "Packaging / POP"),
    ("03", "Editorial Design", "Catalogues · Brochures · Books",
     "Catalogues, brochures and publications that tell product and campaign stories with clarity.",
     ["Product Catalogue", "Campaign Brochure", "Leaflet", "Monthly Magazine", "Book Design"],
     "Catalogue / brochure"),
    ("04", "Motion Design", "Films · Show content",
     "Presentations, concept films and show content that bring brands to life on stage and on screen.",
     ["Presentation", "Concept Movie", "Service Promotion Movie", "Exhibition Movie (Show / Conference)"],
     "Film still"),
]

PHOTO = {
    "쇼룸 사진": "Showroom", "디스플레이 사진": "Display", "파워팩 사진": "Power pack",
    "체험 키트 사진": "Experience kit", "VMD 사진": "In-store VMD", "매장 VMD 사진": "In-store VMD",
    "팝업 사진": "Pop-up store", "키트 사진": "Experience kit",
}
WORKS_EN = [(c if c != "ETC" else "Other", t, PHOTO[p]) for c, t, p in WORKS]

PARTNERS = {
    "Beauty &amp; Cosmetics": ["Dr.Jart+", "Shiseido", "COSRX", "AHC", "KLAVUU", "Dr.G", "Avène", "MOREMO", "CREMOLAB", "VPROVE", "Solinote", "ANNA SUI", "1902 Perfume", "ATKINSONS", "Gelato Factory"],
    "Tech &amp; Electronics": ["Samsung", "Samsung × Vodafone", "Samyang Optics (XEEN)"],
    "Fashion": ["Adidas", "Jimmy Choo", "MONTBLANC"],
    "Lifestyle &amp; Culture": ["Ferrari", "Guinness", "Kooksoondang", "Erom", "Jungcare", "Graeng", "True Beauty (webtoon)"],
}


def work_item(w, ratio="ratio-43", href="capabilities.html#work"):
    return f'<a class="work-item" href="{href}">{ph("", w[2], ratio)}<p class="cat">{w[0]}</p><h4>{w[1]}</h4></a>'


# ---------- 01 Main ----------
main_body = f"""<section class="hero">
  {ph("", "Main visual (editable in CMS)", "", dark=True)}
  <div class="wrap">
    <p class="eyebrow">We're ready</p>
    <h1 class="h-display">Moving ideas,<br>meaningful brands.</h1>
    <p class="kr-copy">MI Works is a Seoul-based creative agency designing retail and brand experiences that get attention — and mean something.</p>
    <div class="actions"><a class="btn light arrow" href="capabilities.html">Our capabilities</a><a class="btn outline-light" href="contact.html">Start a project</a></div>
  </div>
  <span class="scroll">SCROLL</span>
</section>

<section>
  <div class="wrap intro-grid">
    <div>
      <p class="eyebrow">About</p>
      <h2 class="h2">Your creative partner<br>for brands that matter</h2>
      <p class="lead">We deliver integrated design solutions that grow brand share and make sure every brand message lands exactly as intended — in store, on stage and on screen.</p>
      <div class="stats">
        <div><b>2013</b><span>Founded in Seoul</span></div>
        <div><b>2014</b><span>Certified design R&amp;D center &amp; venture company</span></div>
        <div><b>4</b><span>Design disciplines</span></div>
        <div><b>150+</b><span>Brand projects</span></div>
      </div>
      <p style="margin-top:48px"><a class="more" href="about.html">More about us</a></p>
    </div>
    {ph("", "Studio / on-site", "ratio-45")}
  </div>
</section>

<section class="bg-2">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">Capabilities</p><h2 class="h2">From retail space to screen —<br>every touchpoint, designed.</h2></div>
      <a class="more" href="capabilities.html">All capabilities</a>
    </div>
    <div class="cap-grid">
      {"".join(f'''<article class="cap-card">{ph("", c[5], "ratio-45")}<p class="num">{c[0]}</p><h3 class="h3">{c[1]}</h3><p class="en-title">{c[2]}</p><p>{c[3]}</p></article>''' for c in CAPS)}
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">Selected work</p><h2 class="h2">Brand experiences we've built</h2></div>
      <a class="more" href="capabilities.html#work">View portfolio</a>
    </div>
    <div class="work-grid feature">{"".join(work_item(w) for w in WORKS_EN[:5])}</div>
  </div>
</section>

<section class="tight bg-2">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow">Partners</p><h2 class="h2">Trusted by prestige brands<br>in beauty, tech and fashion</h2></div>
      <a class="more" href="partners.html">All partners</a>
    </div>
    <div class="marquee">{wordmarks(["Dr.Jart+", "Samsung", "Shiseido", "COSRX", "Adidas", "MONTBLANC", "AHC", "KLAVUU", "Jimmy Choo", "Ferrari", "Guinness", "ANNA SUI"])}</div>
    <p class="small" style="margin-top:16px">Draft: brand names shown as text placeholders. Client logos will be added once usage is approved.</p>
  </div>
</section>

<section class="cta">
  <div class="ph dark"></div>
  <div class="wrap">
    <p class="eyebrow">Contact</p>
    <h2 class="h-display">Let's build something<br>great. Together.</h2>
    <p>Planning a launch, pop-up or showroom in Korea? Tell us about your project.</p>
    <div class="actions"><a class="btn light arrow" href="contact.html">Start a project</a><a class="btn outline-light" href="mailto:design@miws.co.kr">design@miws.co.kr</a></div>
  </div>
</section>"""
page("index.html", "Home", "index.html", main_body, L)


# ---------- 02 About ----------
about_body = page_hero("Minimalist<br>works", "About",
    "A creative agency creating things that get attention — and meaning.", L) + f"""
<section style="padding-top:0">
  <div class="wrap">{ph("", "Key visual — studio or signature project", "ratio-219")}</div>
</section>

<section style="padding-top:20px">
  <div class="wrap about-lede">
    <div><p class="eyebrow">Who we are</p><h2 class="h2" style="margin-top:18px">A creative partner<br>for brand success</h2></div>
    <div>
      <p class="body">MI Works provides integrated design solutions that help companies grow their brand share and deliver the right message to the right audience.</p>
      <p class="body">By truly understanding — and empathizing with — each brand, we create richer, more engaging brands full of meaning and impact, and we build their success together with our clients.</p>
      <div class="en-quote"><b>SOLUTION BY DESIGN</b>Since 2013 we have planned and produced retail VMD and hands-on brand experiences for global and Korean brands in beauty, tech and fashion.</div>
    </div>
  </div>
</section>

<section class="tight" style="padding-top:0">
  <div class="wrap photo-pair">
    {ph("", "Project on-site", "ratio-169")}
    {ph("", "Team at work", "")}
  </div>
</section>

<section class="bg-2">
  <div class="wrap">
    <p class="eyebrow">What we value</p>
    <h2 class="h2" style="margin:18px 0 56px">How we work</h2>
    <div class="values">
      <div><p class="en">01</p><h3 class="h3">Understanding</h3><p>Every project starts by defining what makes a brand different.</p></div>
      <div><p class="en">02</p><h3 class="h3">Integrated solutions</h3><p>Space, graphics, print and motion — connected into one voice and one look.</p></div>
      <div><p class="en">03</p><h3 class="h3">Experience</h3><p>Physical brand experiences people can touch, feel and remember.</p></div>
    </div>
  </div>
</section>

<section>
  <div class="wrap overview">
    <div><p class="eyebrow">Company</p><h2 class="h2" style="margin-top:18px">At a glance</h2></div>
    <table>
      <tr><th>Company</th><td>MI Works corp. (주식회사 엠아이웍스)</td></tr>
      <tr><th>CEO</th><td>Seokyong Kim</td></tr>
      <tr><th>Founded</th><td>July 5, 2013 — Seoul, Korea</td></tr>
      <tr><th>Services</th><td>Retail VMD &amp; spatial design, brand experience design, graphic, editorial and motion design, advertising</td></tr>
      <tr><th>Industries</th><td>Beauty &amp; cosmetics, mobile / IT &amp; electronics, fashion, culture</td></tr>
      <tr><th>Address</th><td>{ADDR_EN}</td></tr>
      <tr><th>Contact</th><td>T. +82-2-511-8615 · F. +82-2-511-8616 · design@miws.co.kr</td></tr>
    </table>
  </div>
</section>

<section style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">History</p><h2 class="h2">Milestones</h2></div></div>
    <div class="timeline">
      <div class="tl-row"><p class="year">2025</p><ul><li><span></span>Registered as an interior construction business</li></ul></div>
      <div class="tl-row todo"><p class="year">2019–24</p><ul><li><span></span>Key milestones and projects to be added<em class="tag-todo">TBC</em></li></ul></div>
      <div class="tl-row"><p class="year">2014</p><ul><li><span>Sep</span>Certified as a venture company</li><li><span>Jun</span>Corporate design R&amp;D center registered</li></ul></div>
      <div class="tl-row"><p class="year">2013</p><ul><li><span>Jul</span>MI Works corp. founded</li></ul></div>
    </div>
  </div>
</section>"""
page("about.html", "About", "about.html", about_body, L)


# ---------- 03 Capabilities ----------
caps_detail = "".join(f"""<div class="cap-detail{' rev' if i % 2 else ''}">
  {ph("", c[5], "ratio-43")}
  <div><p class="num">{c[0]}</p><h2 class="h2">{c[1]}</h2><p class="en-title">{c[2]}</p><p>{c[3]}</p>
  <div class="chips">{"".join(f'<span class="chip">{t}</span>' for t in c[4])}</div></div>
</div>""" for i, c in enumerate(CAPS))

PROCESS = [
    ("01", "Seed", "Find the creative seed", "We look for the essence of the brand — what sets it apart — to unlock its true value."),
    ("02", "Idea", "Extract the best ideas", "From the strongest strategic and creative ideas we extract the seeds of the experience. From one seed, every possibility opens up."),
    ("03", "Brand tree", "Grow the brand tree", "Story, communication, look and feel grow into one voice and one image — a systematic design experience."),
    ("04", "Experience", "Engage your audience", "Engaging experiences that establish your brand's value and symbolism in people's minds — and keep it meaningful."),
]

caps_body = page_hero("Craft &amp;<br>expertise", "Capabilities",
    "For prestige brands in beauty, tech and fashion, we plan and produce in-store VMD and hands-on brand experiences — from concept to installation.", L) + f"""
<section style="padding-top:0">
  <div class="wrap">{caps_detail}</div>
</section>

<section class="bg-ink">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">MIWS design process</p><h2 class="h2">From idea to brand experience</h2></div></div>
    <div class="process">
      {"".join(f'<div><p class="step">{p[0]}</p><p class="en">{p[1]}</p><h3>{p[2]}</h3><p>{p[3]}</p></div>' for p in PROCESS)}
    </div>
  </div>
</section>

<section id="work">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">Portfolio</p><h2 class="h2">Selected work</h2></div><p class="small">VMD · Pop-up stores · Showrooms · Power packs · Experience kits · POSM</p></div>
    <div class="filter-row"><div class="chips"><span class="chip on">All</span><span class="chip">Cosmetic</span><span class="chip">Fashion</span><span class="chip">IT</span><span class="chip">Other</span></div><span class="small">150+ projects</span></div>
    <div class="work-grid">{"".join(work_item(w, href="#") for w in WORKS_EN)}</div>
    <p style="text-align:center;margin-top:64px"><a class="btn ghost" href="#">Load more</a></p>
  </div>
</section>"""
page("capabilities.html", "Capabilities", "capabilities.html", caps_body, L)


# ---------- 04 Partners ----------
groups = "".join(f"""<div class="partner-group">
  <div><p class="en">{str(i + 1).zfill(2)}</p><h3 class="h3">{name}</h3><p class="count">{len(names)} brands</p></div>
  <div class="marquee">{wordmarks(names)}</div>
</div>""" for i, (name, names) in enumerate(PARTNERS.items()))

partners_body = page_hero("Our<br>partners", "Partners",
    "We have created brand experiences with global and Korean prestige brands across beauty, tech and fashion.", L) + f"""
<section style="padding-top:0">
  <div class="wrap">
    <div class="notice" style="margin-bottom:56px"><b>DRAFT</b><span>Brand names are shown as text placeholders. Official logos (unified in black and white) will replace them once each client approves, and partners since 2020 will be added.</span></div>
    <div class="filter-row"><div class="chips"><span class="chip on">All</span><span class="chip">Beauty &amp; Cosmetics</span><span class="chip">Tech &amp; Electronics</span><span class="chip">Fashion</span><span class="chip">Lifestyle &amp; Culture</span></div><span class="small">28 brands</span></div>
    {groups}
  </div>
</section>

<section class="bg-2">
  <div class="wrap">
    <div class="sec-head"><div><p class="eyebrow">Case studies</p><h2 class="h2">Work with our partners</h2></div><a class="more" href="capabilities.html#work">View portfolio</a></div>
    <div class="case-grid">{"".join(work_item(w, "ratio-45") for w in [WORKS_EN[2], WORKS_EN[3], WORKS_EN[6]])}</div>
  </div>
</section>"""
page("partners.html", "Partners", "partners.html", partners_body, L)


# ---------- 05 Contact ----------
TYPES = ["VMD", "Pop-up store", "Exhibition", "Graphic", "Video", "Other"]
contact_body = page_hero("Let's<br>talk", "Contact",
    "A new project, a partnership, or a question about launching in Korea — tell us and our team will reply by email.", L) + f"""
<section style="padding-top:0">
  <div class="wrap contact-grid">
    <div>
      <p class="eyebrow">Contact info</p>
      <h2 class="h2" style="margin-top:18px">MI Works corp.</h2>
      <dl class="info-list">
        <div><dt>ADDRESS</dt><dd>401, Baewon Bldg.<br>214 Bangbaejungang-ro<small>Seocho-gu, Seoul 06552, Republic of Korea</small></dd></div>
        <div><dt>TEL</dt><dd>+82-2-511-8615</dd></div>
        <div><dt>FAX</dt><dd>+82-2-511-8616</dd></div>
        <div><dt>EMAIL</dt><dd>design@miws.co.kr</dd></div>
        <div><dt>INSTAGRAM</dt><dd>{ig_link("info-ig", INSTAGRAM_HANDLE, L)}</dd></div>
        <div><dt>HOURS</dt><dd>Mon–Fri (KST)<em class="tag-todo">Hours TBC</em></dd></div>
      </dl>
      <div class="map">
        <div class="ph ratio-43 naver-map"><span class="map-pin" aria-hidden="true"></span><span class="ph-label">Map · <span class="kr">Naver Map embed (pending API key)</span></span></div>
        <a class="map-link" href="#">View on Naver Map →</a>
      </div>
    </div>

    <form class="form" onsubmit="return false">
      <h2>Project inquiry</h2>
      <p>Fields marked <b style="color:var(--accent)">*</b> are required.</p>
      <div class="f-row">
        <div class="field"><label>Company</label><input placeholder="Company name"></div>
        <div class="field"><label>Name<i>*</i></label><input placeholder="Your full name"></div>
      </div>
      <div class="f-row">
        <div class="field"><label>Email<i>*</i></label><input placeholder="We'll reply to this address"></div>
        <div class="field"><label>Phone<i>*</i></label><input placeholder="+1 000 000 0000"></div>
      </div>
      <div class="f-row">
        <div class="field"><label>Country / Region</label><input placeholder="e.g. Singapore"></div>
        <div class="field"><label>Timeline</label><input placeholder="e.g. Pop-up opening, March 2027"></div>
      </div>
      <div class="field"><label>Inquiry type<i>*</i></label>
        <div class="types">{"".join(f'<label><input type="radio" name="type"{" checked" if t == "VMD" else ""}><span>{t}</span></label>' for t in TYPES)}</div>
      </div>
      <div class="field"><label>Budget</label><select><option>Select a range</option><option>Under USD 10,000</option><option>USD 10,000 – 30,000</option><option>USD 30,000 – 50,000</option><option>Over USD 50,000</option><option>To be discussed</option></select></div>
      <div class="field"><label>Message<i>*</i></label><textarea placeholder="Tell us about your brand, the project, goals and anything we should know."></textarea></div>
      <div class="field"><label>Attachment</label><div class="file"><b>Choose file</b>Brief or reference images (max 20 MB)</div></div>
      <div class="consent"><span class="box"></span><span><b>[Required] I agree to the collection and use of my personal information.</b><br>We collect your name, phone number and email only to respond to your inquiry, and retain them as required by Korean law. <a href="#">Privacy policy</a></span></div>
      <button class="btn arrow" type="submit">Send inquiry</button>
      <p class="after">You'll receive a reference number, and our team will reply from design@miws.co.kr.</p>
    </form>
  </div>
</section>"""
page("contact.html", "Contact", "contact.html", contact_body, L)
