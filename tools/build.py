#!/usr/bin/env python3
"""Generates the static portfolio pages with a shared header and footer.

Run from the repository root:  python3 tools/build.py .
Edit page content HERE, not in the generated *.html files."""
import pathlib, sys

OUT = pathlib.Path(sys.argv[1])
V = "26"  # cache-busting version for CSS/JS

EMAIL = "mmmalik1707@gmail.com"
LINKEDIN = "https://www.linkedin.com/in/mmahad-malik"

ICON = {
    "mail": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    "in": '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.6c0-1.33-.02-3.05-1.86-3.05-1.86 0-2.15 1.45-2.15 2.95V21H9z"/></svg>',
    "doc": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
}

CHIP = '''<svg viewBox="0 0 48 36" aria-hidden="true"><g stroke="#e8a75a" stroke-width="2" stroke-linecap="round">
<path d="M14 2v5M20 2v5M28 2v5M34 2v5M14 29v5M20 29v5M28 29v5M34 29v5"/></g>
<rect x="8" y="7" width="32" height="22" rx="3" fill="#111b17" stroke="#e8a75a" stroke-width="2"/>
<circle cx="13" cy="12" r="1.6" fill="#e8a75a"/>
<text x="24" y="23" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#e6ece9">MM</text></svg>'''

NAV = [("index.html", "Home"), ("projects.html", "Projects"), ("research.html", "Research"), ("index.html#experience", "Experience"), ("index.html#education", "Education")]


SITE = "https://mahadmalik1707.github.io/"

def head(title, desc, path="", og_title=None):
    og_title = og_title or title
    url = SITE + ("" if path == "index.html" else path)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{title}</title>
<meta name="description" content="{desc}" />
<meta name="theme-color" content="#0a100e" />
<link rel="canonical" href="{url}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Muhammad Mahad Malik · Portfolio" />
<meta property="og:title" content="{og_title}" />
<meta property="og:description" content="{desc}" />
<meta property="og:url" content="{url}" />
<meta property="og:image" content="{SITE}assets/og-image.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Muhammad Mahad Malik, Electrical Engineering, University of Waterloo: portfolio" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{og_title}" />
<meta name="twitter:description" content="{desc}" />
<meta name="twitter:image" content="{SITE}assets/og-image.png" />
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='5' y='7' width='22' height='18' rx='3' fill='%23111b17' stroke='%23e8a75a' stroke-width='2'/%3E%3Cpath d='M10 3v4M16 3v4M22 3v4M10 25v4M16 25v4M22 25v4' stroke='%23e8a75a' stroke-width='2'/%3E%3C/svg%3E" />
<link rel="stylesheet" href="styles.css?v={V}" />
</head>
<body>
'''


def nav(active):
    items = []
    for href, label in NAV:
        cls = ' class="active"' if label == active else ""
        items.append(f'<li><a href="{href}"{cls}>{label}</a></li>')
    items.append(f'<li><a href="assets/Resume.pdf" target="_blank" rel="noopener">Resume</a></li>')
    items.append(f'<li><a class="nav-cta" href="index.html#contact">Contact</a></li>')
    return f'''<header class="nav">
  <div class="container">
    <a href="index.html" class="brand" aria-label="Home">{CHIP}<span>M. Malik<small>ELECTRICAL ENG · UWATERLOO</small></span></a>
    <button class="nav-toggle" aria-expanded="false" aria-label="Menu">☰</button>
    <ul class="nav-links">{"".join(items)}</ul>
  </div>
</header>
'''


def footer(sheet, scripts=""):
    return f'''<footer>
  <div class="container">
    <div class="title-block">
      <div><small>TITLE</small><span>Portfolio · Muhammad Mahad Malik</span></div>
      <div><small>DRAWN BY</small><span>M. Malik</span></div>
      <div><small>CONTACT</small><span><a href="mailto:{EMAIL}">Email</a> · <a href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a></span></div>
      <div><small>REV</small><span>C · <span data-year>2026</span></span></div>
      <div><small>SHEET</small><span>{sheet}</span></div>
    </div>
    <p class="foot-note">Hand-built with HTML, CSS and JavaScript · Hosted on GitHub Pages</p>
  </div>
</footer>
<script src="site.js?v={V}"></script>
{scripts}
</body>
</html>
'''


def sec_head(ref, title):
    return f'<div class="sec-head"><span class="ref">{ref}</span><h2>{title}</h2><span class="wire"></span></div>'


# ------------------------------------------------------------------ data
PROJECTS = [
    dict(slug="optical-link.html", ref="P-01", title="Free-Space Optical Data Link",
         status=("amber", "V1 complete · V2 in progress"), date="Nov 2026 – Present",
         thumb='<div class="proj-thumb dark"><img src="assets/thumb-optical-3d.webp" alt="3D model of the optical data link V1 bench setup: Arduino Nano on a breadboard, laser beam aimed at the photoresistor, and rotary encoder" loading="lazy" /></div>',
         summary="Sends data through the air on a laser beam. I built it, wrote the firmware, drew it in AutoCAD Electrical and wrote a five-test C++ suite that found the receiver's speed limit.",
         tags=["C++", "Arduino Nano", "AutoCAD Electrical", "Optoelectronics", "Test automation"]),
    dict(slug="rep-tracker.html", ref="P-02", title="Wearable Exercise Rep Tracker",
         status=("green", "Built & demoed · ECE 198"), date="Fall 2026",
         thumb='<div class="proj-thumb dark"><img src="assets/thumb-case-3d.webp" alt="3D model of the rep tracker enclosure with the lid on" /></div>',
         summary="Team of four. Wearable bands that count reps and check form in CCCARE exercise classes, with a live instructor dashboard. I wrote the ESP32 band and hub firmware, the dashboard, and designed the 3D-printed enclosure.",
         tags=["ESP32", "C++", "MPU-6050 · I2C", "ESP-NOW", "Sensor fusion", "Autodesk Fusion"]),
    dict(slug="motor-control.html", ref="P-03", title="Start/Stop Motor Control Circuit",
         status=("green", "Drawing complete"), date="Nov 2026",
         thumb='<div class="proj-thumb"><img class="contain" src="assets/motor-starter-schematic.png" alt="Ladder diagram of a start/stop motor circuit" /></div>',
         summary="A 3-wire start/stop circuit for a conveyor motor with a seal-in contact and overload protection, drawn as an AutoCAD Electrical ladder diagram with Allen-Bradley catalog parts.",
         tags=["AutoCAD Electrical", "Ladder logic", "Motor control", "BOM"]),
    dict(slug=None, ref="P-04", title="Circuits & Instrumentation Labs",
         status=("green", "Complete"), date="Aug 2024 – Jun 2026",
         thumb='''<div class="proj-thumb board"><svg viewBox="0 0 320 160" width="78%" aria-hidden="true"><g fill="none" stroke="#e8a75a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
<path d="M20 80h50l8-18 14 36 14-36 14 36 14-36 8 18h40"/><path d="M182 80h30"/><path d="M212 58v44M224 66v28"/><path d="M224 80h76"/>
<circle cx="20" cy="80" r="5" fill="#0d1a15"/><circle cx="300" cy="80" r="5" fill="#0d1a15"/></g>
<text x="106" y="125" fill="#93a59d" font-family="JetBrains Mono, monospace" font-size="13" text-anchor="middle">R</text>
<text x="218" y="125" fill="#93a59d" font-family="JetBrains Mono, monospace" font-size="13" text-anchor="middle">ε, r</text></svg></div>''',
         summary="A Level Physics core practicals. I designed and built test circuits to measure internal resistance, resistivity and component characteristics, then analysed the response curves in Excel with best-fit parameters, percentage errors and uncertainties in formal lab reports.",
         tags=["Circuit design", "Excel curve fitting", "Uncertainty analysis"]),
]

# Research lives in its own tab, separate from the build projects.
RESEARCH = [
    dict(slug="glass-weave-skew.html", ref="R-01", title="Glass-Weave Skew in High-Speed PCBs",
         status=("amber", "Research in progress"), date="Oct 2026 – Present",
         thumb='<div class="proj-thumb dark"><img src="assets/research/weave-cross-section.webp" style="object-position:center 12%" alt="Microscope cross-section of a circuit board: one trace of a differential pair sits over a glass weave bundle and the other over epoxy" loading="lazy" /></div>',
         summary="How the woven fibreglass inside a circuit board makes the two halves of a high-speed differential pair arrive at different times, how large the effect is, and five published fixes compared across eight sources.",
         tags=["Signal integrity", "High-speed PCB", "Differential pairs", "Literature review"]),
]


def proj_card(p, i):
    led, label = p["status"]
    tags = "".join(f'<span class="tag">{t}</span>' for t in p["tags"])
    if not p.get("slug"):
        return f'''<div class="proj-card static reveal" style="--d:{i*0.08}s">
  {p["thumb"]}
  <div class="proj-body">
    <div class="proj-top"><span class="ref">{p["ref"]}</span><span class="state"><span class="led"></span>{label}</span></div>
    <h3>{p["title"]}</h3>
    <p>{p["summary"]}</p>
    <div class="tags">{tags}</div>
  </div>
</div>'''
    return f'''<a class="proj-card reveal" style="--d:{i*0.08}s" href="{p["slug"]}">
  {p["thumb"]}
  <div class="proj-body">
    <div class="proj-top"><span class="ref">{p["ref"]}</span><span class="state"><span class="led {"amber" if led=="amber" else ""}"></span>{label}</span></div>
    <h3>{p["title"]}</h3>
    <p>{p["summary"]}</p>
    <div class="tags">{tags}</div>
    <span class="proj-link">{"Read the research" if p["ref"].startswith("R") else "Open project"} <span class="arrow">→</span></span>
  </div>
</a>'''


def pager(idx):
    paged = [p for p in PROJECTS if p.get("slug")]
    prev_p = paged[idx - 1] if idx > 0 else None
    next_p = paged[idx + 1] if idx < len(paged) - 1 else None
    left = f'<a href="{prev_p["slug"]}"><small>← PREVIOUS · {prev_p["ref"]}</small>{prev_p["title"]}</a>' if prev_p else '<a href="projects.html"><small>← BACK</small>All projects</a>'
    right = f'<a class="next" href="{next_p["slug"]}"><small>NEXT · {next_p["ref"]} →</small>{next_p["title"]}</a>' if next_p else '<a class="next" href="projects.html"><small>BACK →</small>All projects</a>'
    return f'<div class="pager">{left}{right}</div>'


def page_head(p, lead, meta, section=("projects.html", "projects")):
    led, label = p["status"]
    tags = "".join(f'<span class="tag">{t}</span>' for t in p["tags"])
    meta_html = "".join(f"<span>{k} <b>{v}</b></span>" for k, v in meta)
    return f'''<div class="page-head">
  <div class="container">
    <p class="crumbs"><a href="index.html">home</a> / <a href="{section[0]}">{section[1]}</a> / {p["ref"].lower()}</p>
    <div class="proj-top" style="justify-content:flex-start;gap:14px"><span class="ref">{p["ref"]}</span><span class="state"><span class="led {"amber" if led=="amber" else ""}"></span>{label}</span></div>
    <h1>{p["title"]}</h1>
    <p class="lead">{lead}</p>
    <div class="meta-row">{meta_html}</div>
    <div class="tags">{tags}</div>
  </div>
</div>
'''


def doc(toc, body):
    links = "".join(f'<li><a href="#{a}">{t}</a></li>' for a, t in toc)
    return f'''<div class="container doc">
  <nav class="toc" aria-label="On this page"><p>ON THIS PAGE</p><ol>{links}</ol></nav>
  <div class="doc-body">
{body}
  </div>
</div>
'''


def spec(title, rows, ref):
    trs = "".join(f"<tr><td>{k}</td><td class=\"v\">{v}</td></tr>" for k, v in rows)
    return f'''<div class="spec reveal"><div class="spec-title"><span>{title}</span><span>{ref}</span></div>
<div class="table-wrap"><table><thead><tr><th>Parameter</th><th>Value</th></tr></thead><tbody>{trs}</tbody></table></div></div>'''



# ------------------------------------------------------------------ code snippets
import html as _html, re as _re
CODE_DIR = OUT / "code" / "optical_test_bench"
_KW = r"\b(const|int|byte|bool|for|if|else|return|while|unsigned|long|void|float|true|false)\b"
def _hl_line(line):
    code, sep, comment = line.partition("//")
    code = _html.escape(code)
    code = _re.sub(r"\b(0x[0-9A-Fa-f]+|\d+(?:\.\d+)?(?:UL)?)\b", r'<span class="n">\1</span>', code)
    code = _re.sub(_KW, r'<span class="k">\1</span>', code)
    code = _re.sub(r"\b([a-zA-Z_]\w*)(?=\()", r'<span class="f">\1</span>', code)
    if sep:
        code += '<span class="c">' + _html.escape(sep + comment) + "</span>"
    return code
def snippet(fname, start_marker, end_marker, title, extra=0, folder="optical_test_bench"):
    src = (OUT / "code" / folder / fname).read_text(encoding="utf-8").splitlines()
    i = next(k for k, l in enumerate(src) if start_marker in l)
    j = next(k for k in range(i, len(src)) if end_marker in src[k]) + extra
    import textwrap as _tw
    body = "\n".join(_hl_line(l) for l in _tw.dedent("\n".join(src[i:j + 1])).splitlines())
    gh = f"https://github.com/MahadMalik1707/mahadmalik1707.github.io/blob/main/code/{folder}/{fname}#L{i+1}-L{j+1}"
    return f'''<figure class="code reveal"><figcaption><span>{title}</span><a href="{gh}" target="_blank" rel="noopener">{fname.split("/")[-1]} · lines {i+1}–{j+1} ↗</a></figcaption><pre><code>{body}</code></pre></figure>'''

# ------------------------------------------------------------------ HOME
HERO_BG = '''<svg class="hero-bg" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <path id="t1" class="trace" d="M1200 70 H900 L860 110 H700 L670 140 H560"/>
  <path id="t2" class="trace" style="animation-delay:.2s" d="M1200 150 H980 L940 190 H820"/>
  <path id="t3" class="trace" style="animation-delay:.4s" d="M1200 260 H1010 L970 300 H860 L830 330 H720"/>
  <path id="t4" class="trace" style="animation-delay:.6s" d="M1200 380 H940 L900 420 H780"/>
  <path id="t5" class="trace" style="animation-delay:.8s" d="M1200 470 H1050 L1020 440 H880"/>
  <path class="trace" style="animation-delay:1s" d="M0 470 H160 L200 430 H330"/>
  <path class="trace" style="animation-delay:1.1s" d="M0 30 H120 L150 60 H240"/>
  <circle class="via" style="animation-delay:1.6s" cx="560" cy="140" r="7"/>
  <circle class="via" style="animation-delay:1.7s" cx="820" cy="190" r="7"/>
  <circle class="via" style="animation-delay:1.8s" cx="720" cy="330" r="7"/>
  <circle class="via" style="animation-delay:1.9s" cx="780" cy="420" r="7"/>
  <circle class="via" style="animation-delay:2s" cx="880" cy="440" r="7"/>
  <circle class="via" style="animation-delay:2s" cx="330" cy="430" r="7"/>
  <circle class="via" style="animation-delay:2s" cx="240" cy="60" r="7"/>
  <circle class="pulse" r="3.5"><animateMotion dur="4.5s" repeatCount="indefinite" begin="2.4s" keyPoints="0;1" keyTimes="0;1" calcMode="linear"><mpath href="#t1"/></animateMotion></circle>
  <circle class="pulse" r="3.5"><animateMotion dur="3.6s" repeatCount="indefinite" begin="3s"><mpath href="#t2"/></animateMotion></circle>
  <circle class="pulse" r="3.5"><animateMotion dur="5s" repeatCount="indefinite" begin="2.7s"><mpath href="#t3"/></animateMotion></circle>
  <circle class="pulse" r="3.5"><animateMotion dur="4s" repeatCount="indefinite" begin="3.4s"><mpath href="#t4"/></animateMotion></circle>
  <circle class="pulse" r="3.5"><animateMotion dur="3.2s" repeatCount="indefinite" begin="2.9s"><mpath href="#t5"/></animateMotion></circle>
</svg>'''

home_body = f'''
<section class="hero">
  {HERO_BG}
  <div class="container hero-inner">
    <div>
      <p class="terminal-line" data-loop data-type="&gt; Electrical Engineering Co-op · University of Waterloo|&gt; Embedded C++ · AutoCAD Electrical · Fusion CAD|&gt; Now building: Optical Data Link V2"></p>
      <h1>Muhammad <span class="hl">Mahad Malik</span></h1>
      <p class="lead">First-year Honours Electrical Engineering student. I build embedded hardware in C++, draw schematics in AutoCAD Electrical, and design 3D-printed enclosures in Autodesk Fusion. I test what I build and write down what the tests show.</p>
      <div class="btns">
        <a class="btn primary" href="projects.html">View projects {ICON["arrow"]}</a>
        <a class="btn" href="assets/Resume.pdf" target="_blank" rel="noopener">{ICON["doc"]} Resume (PDF)</a>
      </div>
      <a class="now" href="optical-link.html#v2"><span class="now-tag"><span class="led amber"></span>NOW</span><span>Building <b>Optical Data Link V2</b>: two-Nano link with a BPW34 photodiode and transimpedance-amp receiver</span><span class="arrow">→</span></a>
    </div>
    <div class="pinout reveal" style="--d:.3s" aria-label="Contact details">
      <div class="pinout-title"><span>J1 · CONTACT</span><span>4-PIN</span></div>
      <div class="pin"><span class="pin-no">1</span><div><span class="pin-label">EMAIL</span><a href="mailto:{EMAIL}">{EMAIL}</a></div></div>
      <div class="pin"><span class="pin-no">2</span><div><span class="pin-label">LINKEDIN</span><a href="{LINKEDIN}" target="_blank" rel="noopener">linkedin.com/in/mmahad-malik</a></div></div>
      <div class="pin"><span class="pin-no">3</span><div><span class="pin-label">RESUME</span><a href="assets/Resume.pdf" target="_blank" rel="noopener">Download PDF</a></div></div>
      <div class="pin"><span class="pin-no">4</span><div><span class="pin-label">LOCATION</span><span class="val">Waterloo, Ontario, Canada</span></div></div>
    </div>
  </div>
</section>

<section id="about">
  <div class="container">
    {sec_head("U1", "About me")}
    <p class="section-sub">Waterloo, Ontario · Originally from Abu Dhabi, UAE</p>
    <div class="two-col">
      <div class="reveal">
        <p>I'm in the Honours Electrical Engineering Co-op program at the University of Waterloo (class of 2031). I finished A Levels with an <strong>A*</strong> in Physics and A grades in Mathematics and Chemistry, and I came in with a University of Waterloo International Student Entrance Scholarship.</p>
        <br />
        <p>Outside class I study AC circuit theory, transformers and motors, impedance, op-amps and photonics. I like projects where I can build the hardware, write the firmware and test it myself. My <a href="optical-link.html">free-space optical data link</a> is a good example: I wrote a test suite that showed the receiver was the bottleneck, and that result is what Version 2 is built around.</p>
      </div>
      <div class="grid g2" data-stagger>
        <div class="card"><strong>Embedded C++</strong><span class="sub">Arduino Nano (ATmega328P), ESP32, I2C sensors, ADC sampling</span></div>
        <div class="card"><strong>Electrical CAD</strong><span class="sub">AutoCAD Electrical: schematics, custom symbols, BOM and wire reports</span></div>
        <div class="card"><strong>Mechanical CAD</strong><span class="sub">Autodesk Fusion: 3D-printed wearable enclosure</span></div>
        <div class="card"><strong>Test &amp; measurement</strong><span class="sub">Oscilloscopes, signal generators, multimeters, power supplies</span></div>
      </div>
    </div>
  </div>
</section>

<section id="projects" class="alt">
  <div class="container">
    {sec_head("U2", "Featured projects")}
    <p class="section-sub">Hardware, firmware, CAD and test work. Each project has its own page with the full write-up.</p>
    <div class="proj-grid">
      {"".join(proj_card(p, i) for i, p in enumerate(PROJECTS[:2]))}
    </div>
    <div class="btns reveal" style="margin-top:28px;justify-content:center"><a class="btn" href="projects.html">See all {len(PROJECTS)} projects {ICON["arrow"]}</a></div>
  </div>
</section>

<section id="research">
  <div class="container">
    {sec_head("U3", "Research")}
    <p class="section-sub">Reading the published work on a problem, checking the sources, and comparing the fixes.</p>
    <div class="proj-grid">
      {"".join(proj_card(p, i) for i, p in enumerate(RESEARCH))}
    </div>
    <div class="btns reveal" style="margin-top:28px;justify-content:center"><a class="btn" href="research.html">All research {ICON["arrow"]}</a></div>
  </div>
</section>

<section id="skills">
  <div class="container">
    {sec_head("U4", "Technical skills")}
    <p class="section-sub">Tools and topics I've used in projects and coursework.</p>
    <div class="grid g3" data-stagger>
      <div class="card skill"><h3><span class="ref">S1</span>Programming</h3><div class="tags"><span class="tag">C++ (Arduino, ESP32)</span><span class="tag">ECE 150 (in progress)</span><span class="tag">Python</span></div></div>
      <div class="card skill"><h3><span class="ref">S2</span>Embedded &amp; optoelectronics</h3><div class="tags"><span class="tag">Arduino Nano (ATmega328P)</span><span class="tag">ESP32</span><span class="tag">MPU-6050 IMU (I2C)</span><span class="tag">ADC sampling</span><span class="tag">Serial debugging</span></div></div>
      <div class="card skill"><h3><span class="ref">S3</span>Design &amp; CAD</h3><div class="tags"><span class="tag">AutoCAD Electrical</span><span class="tag">Custom symbols</span><span class="tag">BOM / wire reports</span><span class="tag">Autodesk Fusion</span><span class="tag">3D printing</span></div></div>
      <div class="card skill"><h3><span class="ref">S4</span>Electrical theory</h3><div class="tags"><span class="tag">AC theory</span><span class="tag">Impedance / reactance</span><span class="tag">Transformers</span><span class="tag">AC &amp; synchronous motors</span><span class="tag">Op-amps</span><span class="tag">Semiconductors &amp; photonics</span></div></div>
      <div class="card skill"><h3><span class="ref">S5</span>Lab &amp; measurement</h3><div class="tags"><span class="tag">Oscilloscopes</span><span class="tag">Signal generators</span><span class="tag">Multimeters</span><span class="tag">Power supplies</span><span class="tag">Micrometers</span></div></div>
      <div class="card skill"><h3><span class="ref">S6</span>Data analysis</h3><div class="tags"><span class="tag">CERN / LHC event data</span><span class="tag">Excel curve fitting</span><span class="tag">Uncertainty analysis</span></div></div>
    </div>
  </div>
</section>

<section id="experience" class="alt">
  <div class="container">
    <div class="two-col">
      <div>
        {sec_head("U5", "Experience")}
        <p class="section-sub">Workshops and programs</p>
        <div class="timeline" data-stagger>
          <div class="tl-item"><span class="when">Sep 2026</span><h3>EngSkills Microcontroller Workshop</h3><span class="org">Pearl Sullivan Engineering IDEAs Clinic, University of Waterloo</span><p>Hands-on workshop on embedded systems basics, Arduino programming, and connecting sensors and actuators (LEDs, buttons, temperature sensors, motors). It ended with a team-built mechatronics prototype.</p></div>
          <div class="tl-item"><span class="when">2025</span><h3>CERN Particle Physics Masterclass</h3><span class="org">Khalifa University · Abu Dhabi, UAE</span><p>Analysed real LHC data with other participants, looking for signals of fundamental particles including the Z boson.</p></div>
        </div>
      </div>
      <div>
        {sec_head("U6", "Leadership")}
        <p class="section-sub">Volunteering and leadership</p>
        <div class="timeline" data-stagger>
          <div class="tl-item"><span class="when">Aug 2024 – Jun 2025</span><h3>Head of Charity Committee</h3><span class="org">School Leadership</span><p>Led a school-wide book donation drive, coordinating teachers, collection points and committee members, to set up a small library for underprivileged children. Tutored underprivileged students in mathematics and English.</p></div>
          <div class="tl-item"><span class="when">Jan 2025 – Mar 2025</span><h3>Chemistry Ambassador &amp; Women in STEM Volunteer</h3><span class="org">School Activities</span><p>Helped younger students with exam revision and practical technique. Helped coordinate Women in STEM events with professionals from engineering, medicine and other STEM fields.</p></div>
        </div>
      </div>
    </div>
  </div>
</section>

<section id="education">
  <div class="container">
    {sec_head("U7", "Education &amp; awards")}
    <p class="section-sub">&nbsp;</p>
    <div class="two-col">
      <div class="timeline" data-stagger>
        <div class="tl-item"><span class="when">Sep 2026 – Expected 2031</span><h3>University of Waterloo</h3><span class="org">Honours Electrical Engineering, Co-op · Faculty of Engineering</span></div>
        <div class="tl-item"><span class="when">Aug 2024 – Jul 2026</span><h3>The British School Al Khubairat</h3><span class="org">GCE A Levels (Pearson Edexcel) · Physics A* · Mathematics A · Chemistry A</span></div>
        <div class="tl-item"><span class="when">Completed Jun 2024</span><h3>Cranleigh School Abu Dhabi</h3><span class="org">Pearson Edexcel International GCSEs: 7 subjects, including Mathematics, Physics, Chemistry and English Language</span></div>
      </div>
      <div class="grid g2" data-stagger style="align-content:start">
        <div class="card"><strong>International Student Entrance Scholarship</strong><span class="sub">University of Waterloo · CAD <span data-count="10000" data-prefix="" data-dec="0">10000</span></span></div>
        <div class="card"><strong>President's Scholarship</strong><span class="sub">University of Waterloo · CAD <span data-count="2000" data-dec="0">2000</span></span></div>
        <div class="card"><strong>Cisco Networking Academy</strong><span class="sub">IT Essentials · Intro to Data Science · Programming Essentials in Python</span></div>
        <div class="card"><strong>Languages</strong><span class="sub">English, Urdu</span></div>
      </div>
    </div>
  </div>
</section>

<section id="contact" class="alt">
  <div class="container contact-box">
    <div class="sec-head" style="justify-content:center"><span class="ref">J1</span><h2>Get in touch</h2></div>
    <p class="reveal">Want to talk about any of my projects? Email or LinkedIn is the best way to reach me.</p>
    <div class="btns reveal">
      <a class="btn primary" href="mailto:{EMAIL}">{ICON["mail"]} {EMAIL}</a>
      <a class="btn" href="{LINKEDIN}" target="_blank" rel="noopener">{ICON["in"]} LinkedIn</a>
      <a class="btn" href="assets/Resume.pdf" target="_blank" rel="noopener">{ICON["doc"]} Resume (PDF)</a>
    </div>
  </div>
</section>
'''

# ------------------------------------------------------------------ PROJECTS INDEX
projects_body = f'''
<div class="page-head">
  <div class="container">
    <p class="crumbs"><a href="index.html">home</a> / projects</p>
    <p class="terminal-line" data-type="&gt; ls ./projects --all"></p>
    <h1>Projects</h1>
    <p class="lead">Hardware I've built, circuits I've drawn and tests I've run. Pick a project to see the full write-up: schematics, CAD, test data and what I learned.</p>
    <div class="meta-row"><span>Projects <b>{len(PROJECTS)}</b></span><span>Hardware builds <b>2</b></span><span>AutoCAD Electrical drawings <b>2</b></span></div>
  </div>
</div>
<section>
  <div class="container">
    <div class="proj-grid">
      {"".join(proj_card(p, i) for i, p in enumerate(PROJECTS))}
    </div>
  </div>
</section>
'''

# ------------------------------------------------------------------ RESEARCH INDEX
research_body = f'''
<div class="page-head">
  <div class="container">
    <p class="crumbs"><a href="index.html">home</a> / research</p>
    <p class="terminal-line" data-type="&gt; ls ./research"></p>
    <h1>Research</h1>
    <p class="lead">Topics I've researched in depth: what the published papers say, how reliable each source is, and how the proposed fixes compare. Every claim links to its source.</p>
    <div class="meta-row"><span>Topics <b>{len(RESEARCH)}</b></span><span>Sources reviewed <b>8</b></span></div>
  </div>
</div>
<section>
  <div class="container">
    <div class="proj-grid">
      {"".join(proj_card(p, i) for i, p in enumerate(RESEARCH))}
    </div>
  </div>
</section>
'''

# ------------------------------------------------------------------ OPTICAL LINK
P = PROJECTS[0]
optical_sections = f'''
<section id="overview">
  <h2><span class="ref">1</span>Overview</h2>
  <p class="reveal">This link sends data through the air on a laser beam. In Version 1 a single Arduino Nano switches a KY-008 laser diode on and off to transmit bits. A KY-018 photoresistor (LDR) module reads the beam on an analog input. To show it working, I sent live positions from a KY-040 rotary encoder across the beam, with a check that flags any transfer that fails.</p>
  <figure class="dark photo reveal"><a href="assets/v1-build-overview.webp" data-lightbox="v1" data-caption="The V1 build: Arduino Nano on the breadboard, wired to the photoresistor module (left), laser module (centre) and rotary encoder (right)."><img src="assets/v1-build-overview.webp" alt="The optical data link V1 build: Arduino Nano on a breadboard wired to a photoresistor module, laser module and rotary encoder" /></a>
    <figcaption>The V1 build: Arduino Nano on the breadboard, wired to the photoresistor module (left), laser module (centre) and rotary encoder (right). Click to enlarge.</figcaption></figure>
  <h4>Key specifications (V1, measured)</h4>
  {spec("OPTICAL LINK V1 · CHARACTERISTICS", [
      ("Max error-free bit rate", "33 bit/s (30 ms/bit)"),
      ("Operating bit time", "60 ms/bit (2× margin)"),
      ("Receiver turn-on response", "0.2 ms"),
      ("Receiver turn-off response", "154.8 ms avg (149.3–161.5)"),
      ("Receiver ADC levels", "on ≈ 25 · off ≈ 980 (of 1023)"),
      ("Failed transfers in encoder demo", "0"),
      ("Controller", "Arduino Nano · ATmega328P"),
      ("Transmitter / receiver", "KY-008 laser / KY-018 LDR on A0"),
  ], "DS-01")}
</section>

<section id="how" class="story-wrap">
  <h2><span class="ref">2</span>How it works</h2>
  <p class="reveal">Scroll through one transfer, from turning the knob to the value arriving on the other side of the beam. It's a digital model of my V1 circuit, and the timing and ADC levels come from my measurements.</p>
  <div class="story" id="story">
    <div class="story-sticky">
      <div class="story-stage">
        <svg viewBox="0 0 1000 560" id="story-svg" aria-hidden="true">
          <defs>
            <radialGradient id="glowR" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff5a5a" stop-opacity="0.9"/><stop offset="1" stop-color="#ff5a5a" stop-opacity="0"/></radialGradient>
            <radialGradient id="glowC" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#e8a75a" stop-opacity="0.8"/><stop offset="1" stop-color="#e8a75a" stop-opacity="0"/></radialGradient>
            <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="rgba(232,167,90,0.12)"/></pattern>
            <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
          </defs>
          <rect width="1000" height="560" fill="url(#dots)"/>
          <g id="cam">
            <!-- wires (copper traces) -->
            <g class="st-wires">
              <path id="w-enc" class="st-wire" d="M190 395 H240 L260 375 V315 H290"/>
              <path class="st-wire" d="M190 410 H252 L272 390 V330 H290"/>
              <path class="st-wire" d="M190 425 H264 L284 405 V345 H290"/>
              <path id="w-las" class="st-wire" d="M470 270 H540 L560 250 H600"/>
              <path id="w-ldr" class="st-wire" d="M905 330 V470 H420 L400 450 V370"/>
            </g>
            <circle class="st-pulse" id="p-enc" r="4"/>
            <circle class="st-pulse" id="p-las" r="4"/>
            <circle class="st-pulse" id="p-ldr" r="4"/>

            <!-- encoder -->
            <g id="g-enc" class="st-part">
              <rect x="80" y="350" width="110" height="110" rx="8" class="pcb"/>
              <circle cx="135" cy="405" r="34" fill="#2b2f33" stroke="#4a5156" stroke-width="2"/>
              <g id="knob"><circle cx="135" cy="405" r="22" fill="#9aa3a8"/><rect x="132" y="385" width="6" height="22" rx="3" fill="#2b2f33"/></g>
              <text x="135" y="482" class="st-lbl">ENC101 · KY-040</text>
              <text x="135" y="340" class="st-val" id="enc-val">0</text>
            </g>

            <!-- nano -->
            <g id="g-nano" class="st-part">
              <rect x="290" y="230" width="180" height="140" rx="8" fill="#1d4fa8" stroke="#3a6fd0" stroke-width="2"/>
              <rect id="chip" x="350" y="270" width="60" height="60" rx="4" fill="#15171a" stroke="#333" stroke-width="2"/>
              <circle cx="362" cy="282" r="3" fill="#444"/>
              <rect x="300" y="236" width="26" height="16" rx="2" fill="#c9ced2"/>
              <g fill="#e2c06b">
                <rect x="296" y="358" width="6" height="8"/><rect x="314" y="358" width="6" height="8"/><rect x="332" y="358" width="6" height="8"/><rect x="350" y="358" width="6" height="8"/><rect x="368" y="358" width="6" height="8"/><rect x="386" y="358" width="6" height="8"/><rect x="404" y="358" width="6" height="8"/><rect x="422" y="358" width="6" height="8"/><rect x="440" y="358" width="6" height="8"/><rect x="458" y="358" width="6" height="8"/>
              </g>
              <circle id="chip-glow" cx="380" cy="300" r="60" fill="url(#glowC)" opacity="0"/>
              <text x="380" y="222" class="st-lbl">A101 · ARDUINO NANO</text>
            </g>

            <!-- bit frame strip -->
            <g id="g-bits" opacity="0">
              <text x="290" y="98" class="st-lbl" style="text-anchor:start">BIT FRAME · 60 ms PER BIT</text>
              <g id="bits"></g>
              <rect id="bit-cursor" x="290" y="110" width="40" height="40" rx="4" fill="none" stroke="#e6ece9" stroke-width="2" opacity="0"/>
              <g id="rbits"></g>
            </g>

            <!-- laser -->
            <g id="g-las" class="st-part">
              <rect x="600" y="235" width="80" height="70" rx="6" class="pcb"/>
              <rect x="650" y="257" width="44" height="26" rx="4" fill="#c9a24a" stroke="#e6c46c" stroke-width="2"/>
              <circle id="las-dot" cx="694" cy="270" r="14" fill="url(#glowR)" opacity="0"/>
              <text x="645" y="322" class="st-lbl">LSR104 · KY-008</text>
            </g>

            <!-- beam -->
            <line id="beam" x1="696" y1="270" x2="880" y2="270" stroke="#ff5a5a" stroke-width="4" stroke-linecap="round" opacity="0"/>
            <line id="beam-glow" x1="696" y1="270" x2="880" y2="270" stroke="#ff5a5a" stroke-width="14" opacity="0" filter="url(#soft)"/>

            <!-- LDR -->
            <g id="g-ldr" class="st-part">
              <rect x="870" y="225" width="70" height="105" rx="6" class="pcb"/>
              <circle id="ldr-glow" cx="885" cy="270" r="26" fill="url(#glowR)" opacity="0"/>
              <circle cx="885" cy="270" r="11" fill="#d98a6a" stroke="#f0b090" stroke-width="2"/>
              <path d="M879 266 h12 M879 270 h12 M879 274 h12" stroke="#8a4a35" stroke-width="1.5"/>
              <text x="905" y="346" class="st-lbl">PE106 · KY-018</text>
            </g>

            <!-- ADC meter -->
            <g id="g-adc" opacity="0">
              <rect x="955" y="160" width="26" height="200" rx="4" fill="#0b120f" stroke="#2a4238" stroke-width="2"/>
              <rect id="adc-bar" x="958" y="163" width="20" height="194" rx="2" fill="#f2d94e"/>
              <line x1="950" y1="260" x2="986" y2="260" stroke="#e6ece9" stroke-dasharray="4 3"/>
              <text x="968" y="150" class="st-lbl">A0 ADC</text>
              <text x="968" y="400" class="st-lbl">- - threshold</text>
              <text x="968" y="385" class="st-val sm" id="adc-val">980</text>
            </g>

            <!-- serial -->
            <g id="g-ser" opacity="0">
              <rect x="560" y="400" width="320" height="56" rx="8" fill="#060b09" stroke="#2a4238" stroke-width="2"/>
              <text x="576" y="422" class="st-lbl" text-anchor="start">SERIAL MONITOR</text>
              <text x="576" y="444" class="st-mono" id="ser-line"></text>
            </g>
          </g>
        </svg>
      </div>
      <div class="story-text">
        <div class="story-progress" id="story-progress"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="step" data-step="0"><span class="ref">00</span><h3>The system</h3><p>An Arduino Nano in the middle, a rotary encoder as the input, a laser to transmit and a photoresistor to receive. One copper trace in this model stands for each wire in my schematic.</p></div>
        <div class="step" data-step="1"><span class="ref">01 · INPUT</span><h3>Turn the knob</h3><p>The KY-040 encoder sends quadrature pulses on CLK and DT to pins D2 and D4. The Nano counts them to track the knob's position. Here it lands on <b>12</b>.</p></div>
        <div class="step" data-step="2"><span class="ref">02 · ENCODE</span><h3>Turn the value into bits</h3><p>Each transfer is a <b>24-bit frame</b>: the value as two bytes, most significant bit first, plus an XOR checksum byte. Each bit gets a fixed <b>60 ms</b> slot, double the fastest error-free speed from my sweep. (Only the low byte is drawn here.)</p></div>
        <div class="step" data-step="3"><span class="ref">03 · TRANSMIT</span><h3>Send it as light</h3><p>The Nano switches the KY-008 laser: on for a 1, off for a 0. The data crosses the gap as pulses of light, with no wire between transmitter and receiver.</p></div>
        <div class="step" data-step="4"><span class="ref">04 · RECEIVE</span><h3>Read the beam</h3><p>The photoresistor's reading on A0 drops to about <b>25</b> the instant the beam hits it. When the beam goes off it climbs back to about <b>980</b> slowly (~155 ms turn-off vs 0.2 ms turn-on), so each bit needs a long slot.</p></div>
        <div class="step" data-step="5"><span class="ref">05 · VERIFY</span><h3>Decode and check</h3><p>At the end of each bit the Nano reads A0 and decides whether it's closer to the calibrated "on" or "off" level. It rebuilds the bytes, checks the checksum, and prints the value next to what was sent. In my logged run: <b>0 failed transfers</b>.</p></div>
      </div>
    </div>
  </div>
</section>

<section id="build">
  <h2><span class="ref">3</span>Hardware build</h2>
  <p class="reveal">Version 1 is built on a single breadboard. The Nano clone sits on the board, and each module connects to it with jumper wires, matching the wire numbers in the schematic below. Click any photo to enlarge it.</p>
  <div class="m3 reveal" id="model3d" data-module="model3d.js?v={V}">
    <div class="m3-bar"><span class="ref">3D</span><span>Bench setup · drag to rotate, scroll to zoom, hover a part</span>
      <span class="m3-btns"><button type="button" data-act="beam">Laser: on</button><button type="button" data-act="rotate">Auto-rotate: on</button><button type="button" data-act="reset">Reset view</button></span></div>
    <div class="m3-stage"><div class="m3-loading">Loading 3D model…</div></div>
    <div class="m3-tip"></div>
    <p class="m3-note">A 3D model of my V1 bench setup. Part sizes are <b>estimates</b> based on the standard dimensions of these parts (830-point breadboard ≈ 165 × 55 mm, Arduino Nano ≈ 45 × 18 mm, KY modules ≈ 15–26 mm), not measurements. The layout follows my photos.</p>
  </div>
  <div class="gallery" data-stagger>
    <a class="g-item wide" href="assets/v1-laser-to-ldr.webp" data-lightbox="v1" data-caption="The optical link itself: the KY-008 laser module (right) aimed across the gap at the KY-018 photoresistor (left)."><img src="assets/v1-laser-to-ldr.webp" alt="KY-008 laser module aimed across a gap at a KY-018 photoresistor module" loading="lazy" /><span>Laser → photoresistor: the link itself</span></a>
    <a class="g-item tall" href="assets/v1-top-view.webp" data-lightbox="v1" data-caption="Top-down layout: wires run from the Nano to the photoresistor module at the top and to the laser and encoder at the bottom."><img src="assets/v1-top-view.webp" alt="Top-down view of the breadboard with the Nano and wires running to the three modules" loading="lazy" /><span>Top-down layout</span></a>
    <a class="g-item" href="assets/v1-modules.webp" data-lightbox="v1" data-caption="The three modules: KY-040 rotary encoder (left), KY-008 laser (centre) and KY-018 photoresistor (right), with the Nano on the breadboard behind."><img src="assets/v1-modules.webp" alt="Close-up of the rotary encoder, laser and photoresistor modules" loading="lazy" /><span>Encoder, laser and photoresistor modules</span></a>
    <a class="g-item" href="assets/v1-side-view.webp" data-lightbox="v1" data-caption="Side view of the breadboard and the Nano clone (USB-C), with jumpers to the power rails."><img src="assets/v1-side-view.webp" alt="Side view of the breadboard with the Arduino Nano clone and jumper wires" loading="lazy" /><span>Side view: Nano and power rails</span></a>
  </div>
</section>

<section id="schematic">
  <h2><span class="ref">4</span>AutoCAD Electrical schematic</h2>
  <p class="reveal">Hover over a component (or tap it on a phone) to highlight it and see its pins, the wire numbers it connects to, and its job in the circuit.</p>
  <figure class="schem reveal" id="schem" data-schem="optical">
    <div class="schem-stage">
      <img src="assets/optical-link-schematic.png" alt="AutoCAD Electrical schematic of the Optical Data Link V1 showing the Arduino Nano, KY-040 rotary encoder, KY-008 laser and KY-018 LDR, with a bill of materials and a wire from/to table" />
      <button type="button" class="hs rail" data-part="R100" style="left:5.1%;top:4.5%;width:2%;height:89.5%" aria-label="Wire 100, +5 V rail"></button>
      <button type="button" class="hs rail" data-part="R100A" style="left:56%;top:4.5%;width:2%;height:89.5%" aria-label="Wire 100A, ground rail"></button>
      <button type="button" class="hs" data-part="A101" style="left:13.4%;top:16.2%;width:11.4%;height:55.6%" aria-label="A101 Arduino Nano"><i></i></button>
      <button type="button" class="hs" data-part="ENC101" style="left:39.5%;top:17.4%;width:11.4%;height:33.4%" aria-label="ENC101 rotary encoder"><i></i></button>
      <button type="button" class="hs" data-part="LSR104" style="left:29.1%;top:49.2%;width:5.8%;height:11.3%" aria-label="LSR104 laser"><i></i></button>
      <button type="button" class="hs" data-part="PE106" style="left:28.6%;top:71.4%;width:5.8%;height:11.4%" aria-label="PE106 photoresistor module"><i></i></button>
    </div>
    <div class="schem-panel" id="schem-panel" aria-live="polite"></div>
    <figcaption>Drawing "Optical Data Link V1 – System Wiring". Ladder-style layout with numbered rungs (100–107), custom component symbols, and auto-generated BOM and wire from/to reports. <a href="assets/Optical_Link_V1_Schematic.pdf" target="_blank" rel="noopener">Open the full title-blocked PDF ↗</a></figcaption>
  </figure>
  <div class="grid-2">
    <div class="reveal">
      <p><strong>What the drawing shows:</strong></p>
      <ul>
        <li><strong>Power rails:</strong> wire <code>100</code> (5 V from the Nano) and <code>100A</code> (GND) as the two vertical rails, with every module tied across them.</li>
        <li><strong>Encoder input:</strong> <code>D2</code> to CLK, <code>D4</code> to DT, <code>D5</code> to SW (wires 101–103).</li>
        <li><strong>Transmitter:</strong> wire 104 runs from the Nano to the laser's signal pin.</li>
        <li><strong>Receiver:</strong> the LDR signal goes to analog pin <code>A0</code> (wire 106) and is read with the ADC.</li>
        <li><strong>Custom symbols</strong> for each module, so tags, catalog numbers and pins carry through into the reports.</li>
      </ul>
    </div>
    <div class="spec reveal" style="--d:.1s" data-bom="optical"><div class="spec-title"><span>BILL OF MATERIALS</span><span>BOM-01</span></div>
      <div class="table-wrap"><table><thead><tr><th>Tag</th><th>Part</th><th>Description</th></tr></thead><tbody>
        <tr data-tag="A101"><td><code>A101</code></td><td>Nano Type-C</td><td>MCU module</td></tr>
        <tr data-tag="ENC101"><td><code>ENC101</code></td><td>KY-040</td><td>Rotary encoder</td></tr>
        <tr data-tag="LSR104"><td><code>LSR104</code></td><td>KY-008</td><td>Laser diode</td></tr>
        <tr data-tag="PE106"><td><code>PE106</code></td><td>KY-018</td><td>LDR module</td></tr>
      </tbody></table></div></div>
  </div>
</section>

<section id="testing">
  <h2><span class="ref">5</span>Testing &amp; characterization</h2>
  <p class="reveal">I wrote a menu-driven C++ test suite that runs on the Nano. I pick a test by typing its number into the serial monitor, and the results stream back with timestamps. Each test answers one question about the link, and each one's result sets up the next. The charts below are plotted from my logged serial output, and you can open the raw log under each test.</p>

  <div class="test-card reveal" id="test-1">
    <div class="test-head"><span class="test-num">TEST 1</span><h3>Live readings</h3></div>
    <div class="test-why">
      <p><b>What it does:</b> switches the laser on and off and streams the laser state and the raw ADC value (0–1023) from the photoresistor on <code>A0</code>.</p>
      <p><b>Why:</b> to check the beam is aligned, find the "light" and "dark" levels so I can set a detection threshold, and see how the sensor behaves when the beam changes.</p>
    </div>
    <div class="scope reveal" id="scope-live" role="img" aria-label="Oscilloscope-style plot of the logged photoresistor reading (channel 1) and laser state (channel 2). When the laser turns on, the reading falls from about 933 to 24 within one sample. When it turns off, the reading climbs slowly back towards 933 over about 29 samples.">
      <div class="scope-top"><span class="ch ch1">CH1</span><span>sensor · A0 · 128 counts/div</span><span class="ch ch2">CH2</span><span>laser · on/off</span><span class="tb">H ≈ 59 ms/div</span><span class="run"><i></i>LOG</span></div>
      <div class="scope-screen"></div>
      <div class="scope-meas"><span>CH1 min <b>24</b></span><span>CH1 max <b>933</b></span><span>fall <b>1 sample (≈10 ms)</b></span><span>rise <b>≈29 samples (≈290 ms)</b></span><span class="cur">cursor <b>—</b></span></div>
    </div>
    <p class="chart-note">Drawn like an oscilloscope screen from my logged ADC samples (58 samples over 587 ms, about 10 ms apart); it is not a capture from a real scope. Lower ADC means more light: the module reads low when the beam hits it. Hover to move the cursor.</p>
    <div class="callout"><b>What it showed:</b> when the laser turns on, the reading drops to about 24 almost immediately. When it turns off, the reading climbs back slowly, taking around 29 samples to settle near 930. The sensor turns on fast and turns off slowly, so I measured that properly in Test 2.</div>
    <details><summary>View raw serial log</summary><a href="assets/log-live-readings.png" target="_blank" rel="noopener"><img src="assets/log-live-readings.png" alt="Serial monitor output of the live readings test" class="log-img narrow" /></a></details>
  </div>

  <div class="test-card reveal" id="test-2">
    <div class="test-head"><span class="test-num">TEST 2</span><h3>Response timing</h3></div>
    <div class="test-why">
      <p><b>What it does:</b> calibrates the "on" and "off" ADC levels, then switches the laser and times how long the reading takes to move from <b>10% to 90%</b> of the way to its new level, once for turning on and once for turning off. It repeats this every few seconds and prints each round.</p>
      <p><b>Why:</b> to put a number on the slow turn-off seen in Test 1. The slower response sets the shortest time a bit can last, which sets the maximum speed of the link.</p>
    </div>
    <div class="stats">
      <div class="stat"><span class="stat-label">Turn-on response</span><span class="stat-value" data-count="0.2" data-dec="1" data-suffix=" ms">0.2 ms</span><span class="stat-sub">every one of the 24 trials</span></div>
      <div class="stat"><span class="stat-label">Turn-off response (mean)</span><span class="stat-value" data-count="154.8" data-dec="1" data-suffix=" ms">154.8 ms</span><span class="stat-sub">range 149.3–161.5 ms</span></div>
      <div class="stat"><span class="stat-label">Turn-off vs. turn-on</span><span class="stat-value" data-count="770" data-dec="0" data-prefix="~" data-suffix="× slower">~770× slower</span><span class="stat-sub">ADC on ≈ 25–36 · off ≈ 975–981</span></div>
    </div>
    <div class="scope reveal" id="scope-response" role="img" aria-label="Oscilloscope trend display of turn-off response time over 24 trials. All values are between 149.3 and 161.5 milliseconds and drift slowly downward.">
      <div class="scope-top"><span class="ch ch1">CH1</span><span>turn-off time · 25 ms/div</span><span class="tb">TREND · 24 trials</span><span class="run"><i></i>LOG</span></div>
      <div class="scope-screen"></div>
      <div class="scope-meas"><span>rise (turn-on) <b>0.2 ms</b></span><span>fall mean <b>154.8 ms</b></span><span>min <b>149.3</b></span><span>max <b>161.5</b></span><span>std dev <b>2.8 ms</b></span><span class="cur">cursor <b>—</b></span></div>
    </div>
    <p class="chart-note">Scope-style trend of the turn-off time measured in each trial, plotted from my logged results. Turn-on was 0.2 ms every time, too small to show at this scale.</p>
    <div class="callout"><b>What it showed:</b> turn-on is essentially instant, but turn-off takes about 155 ms. The results were consistent across 24 trials, so the slow turn-off is a property of the photoresistor itself and not noise. This is the bottleneck of the V1 link.</div>
    <details><summary>View raw serial log</summary><a href="assets/log-response-timing.png" target="_blank" rel="noopener"><img src="assets/log-response-timing.png" alt="Serial monitor output of the response timing test" class="log-img" /></a></details>
  </div>

  <div class="test-card reveal" id="test-3">
    <div class="test-head"><span class="test-num">TEST 3</span><h3>Bit-rate sweep with error counting</h3></div>
    <div class="test-why">
      <p><b>What it does:</b> sends the same 500 pseudo-random bits at each speed, from 50 ms per bit (20 bit/s) down to 0.5 ms per bit (~1,400 bit/s), reading each bit at the end of its slot and counting how many arrive wrong. It re-calibrates before every speed, and the bit rates shown are measured, including code overhead.</p>
      <p><b>Why:</b> to find the fastest speed the link can run with zero errors, measured directly instead of estimated from the timing numbers.</p>
    </div>
    <div class="chart" id="chart-sweep" role="img" aria-label="Column chart of bit error rate against bit rate. 20 and 33 bit/s have 0 percent errors. 40 to 66 bit/s have 25 percent errors, rising to 49 percent at 312 bit/s and above, which is the same as random guessing."></div>
    <p class="chart-note">Bit errors out of 500 at each bit rate. The dashed line at 50% is what random guessing would score.</p>
    <div class="callout"><b>What it showed:</b> the link is error-free up to <b>33 bit/s (30 ms per bit)</b>. At 40 bit/s, a quarter of the bits fail. From about 300 bit/s the error rate sits at 49%, the same as guessing, so the receiver can no longer follow the beam at all. The suite then set the demo to <b>60 ms per bit</b>, double the fastest error-free bit time, to leave a safety margin.</div>
    <details><summary>View raw serial log</summary><a href="assets/log-bitrate-sweep.png" target="_blank" rel="noopener"><img src="assets/log-bitrate-sweep.png" alt="Serial monitor output of the bit-rate sweep test" class="log-img" /></a></details>
  </div>

  <div class="test-card reveal" id="test-4">
    <div class="test-head"><span class="test-num">TEST 4</span><h3>Encoder demo: live data across the beam</h3></div>
    <div class="test-why">
      <p><b>What it does:</b> decodes the KY-040's quadrature signals to count clicks, then sends the count as a <b>24-bit frame</b> (two bytes plus an XOR checksum byte) at 60 ms per bit. It keeps counting clicks even while bits are being sent. If the checksum fails, it keeps showing the last good value and adds one to the failed count.</p>
      <p><b>Why:</b> the end-to-end proof that the link carries real data reliably at the speed chosen in Test 3.</p>
    </div>
    <div class="replay" id="replay">
      <div class="replay-bar"><span class="dots"><i></i><i></i><i></i></span><span id="rp-mode-label">serial monitor · replay of logged run</span>
        <span class="rp-modes" role="group" aria-label="Demo mode"><button type="button" id="rp-mode-replay" class="on">Replay my run</button><button type="button" id="rp-mode-live">Try it yourself</button></span>
        <button type="button" id="rp-btn">Pause</button></div>
      <div class="replay-stage">
        <div class="enc-wrap">
          <svg class="enc" id="rp-enc" viewBox="0 0 160 160" role="slider" tabindex="0" aria-label="Rotary encoder. Drag, scroll or use the arrow keys to turn it." aria-valuemin="-99" aria-valuemax="99" aria-valuenow="0">
            <rect x="8" y="8" width="144" height="144" rx="10" class="enc-pcb"/>
            <circle cx="22" cy="22" r="5" class="enc-hole"/><circle cx="138" cy="138" r="5" class="enc-hole"/>
            <g id="rp-ticks"></g>
            <circle cx="80" cy="80" r="46" class="enc-body"/>
            <g id="rp-knob"><circle cx="80" cy="80" r="34" class="enc-knob"/><circle cx="80" cy="80" r="30" class="enc-knob-top"/><rect x="76" y="52" width="8" height="26" rx="3" class="enc-flat"/></g>
          </svg>
          <span class="replay-label">ENC101 · KY-040</span>
          <span class="replay-val" id="rp-sent">0</span>
          <span class="enc-hint" id="rp-hint">drag, scroll or use arrow keys</span>
        </div>
        <div class="beam-wrap">
          <div class="frame" id="rp-frame" aria-hidden="true"></div>
          <div class="beam" aria-hidden="true"><div class="beam-line"></div><div id="rp-bits"></div></div>
          <div class="frame-label">laser → LDR → A0 · 24-bit frame · 60 ms per bit</div>
        </div>
        <div class="replay-box"><span class="replay-label">PHOTORESISTOR (RECEIVED)</span><span class="replay-val" id="rp-recv">0</span></div>
      </div>
      <div class="serial" id="rp-serial" aria-live="off"></div>
      <div class="replay-foot"><span>transfers <b id="rp-count">0</b></span><span>failed <b class="okc">0</b></span><span>bit time <b>60 ms</b></span><span id="rp-speed">speed <b>~1.5× real time</b></span></div>
    </div>
    <p class="chart-note"><b>Replay my run</b> plays my real logged values and timestamps, with the knob turned to match. <b>Try it yourself</b> lets you turn the knob: it simulates the link with the same 24-bit frame and timing as my code (60 ms bits plus a 200 ms pause, about 1.65 s per transfer), shown at about 1.5× speed. The moving beam is an illustration.</p>
    <div class="callout"><b>What it showed:</b> across this logged run, every value I dialled in, from −6 up to 15 and back to 0, was received exactly as sent, with <b>0 failed transfers</b>. That includes negative values, so the sign is encoded and decoded correctly.</div>
    <details><summary>View raw serial log</summary><a href="assets/log-encoder-demo.png" target="_blank" rel="noopener"><img src="assets/log-encoder-demo.png" alt="Serial monitor output of the encoder demo showing sent and received values matching with zero failures" class="log-img" /></a></details>
  </div>

  <div class="test-card reveal" id="test-5">
    <div class="test-head"><span class="test-num">TEST 5</span><h3>Message transfer: text across the beam</h3></div>
    <div class="test-why">
      <p><b>What it does:</b> I type a message (up to 60 characters) into the serial monitor. The Nano calibrates the on/off levels, then sends each character as <b>8 bits, most significant bit first</b>, followed by one <b>XOR checksum byte</b>. Characters are printed as they arrive. At the end it reports the time taken, characters per second, whether the checksum matched, and how many characters came through wrong.</p>
      <p><b>Why:</b> Test 4 proves the link can carry numbers. This proves it can carry any data, with a checksum to catch errors. It also makes the speed limit easy to feel: at 60 ms per bit, every character takes about half a second.</p>
    </div>
    <div class="msg" id="msgdemo">
      <div class="replay-bar"><span class="dots"><i></i><i></i><i></i></span><span>serial monitor · Test 5 simulation</span>
        <span class="rp-modes" role="group" aria-label="Speed"><button type="button" class="on" data-speed="1">Real speed</button><button type="button" data-speed="4">4× faster</button></span></div>
      <form class="msg-input" id="msg-form" autocomplete="off">
        <span class="msg-prompt">&gt;</span>
        <input id="msg-text" type="text" maxlength="60" value="Hello World" aria-label="Message to send over the laser link" spellcheck="false" />
        <button type="submit" id="msg-send">Send</button>
      </form>
      <div class="msg-stage">
        <div class="msg-tx">
          <span class="replay-label" id="msg-tx-label">TX · LASER</span>
          <span class="msg-char" id="msg-char">·</span>
          <span class="msg-code" id="msg-code">ASCII —</span>
        </div>
        <div class="beam-wrap">
          <div class="frame" id="msg-frame" aria-hidden="true"></div>
          <div class="beam" aria-hidden="true"><div class="beam-line"></div><div id="msg-bits"></div></div>
          <div class="frame-label" id="msg-progress">ready</div>
        </div>
        <div class="msg-rx">
          <span class="replay-label">SERIAL MONITOR</span>
          <div class="msg-screen" id="msg-screen" aria-live="polite"></div>
        </div>
      </div>
      <div class="replay-foot"><span>characters <b id="msg-count">0/0</b></span><span>bits <b id="msg-nbits">0</b></span><span>air time at 60 ms/bit <b id="msg-time">0.00 s</b></span></div>
    </div>
    <p class="chart-note">A simulation that follows my <code>test5_message</code> code: on/off calibration, 8 bits per character (MSB first) at 60 ms per bit, then an XOR checksum byte (starting from 0xA5). <b>Real speed</b> matches how long it takes on the hardware. The output lines are in the same format my code prints. Type your own message and press Send.</p>
  </div>

  <div class="callout reveal"><strong>Conclusion:</strong> the photoresistor turns off about 770× more slowly than it turns on, and that limits V1 to about 33 bit/s with zero errors. Version 2, now in progress, replaces it with a BPW34 photodiode and a transimpedance amplifier, which respond far faster, to raise that limit.</div>
</section>

<section id="debugging">
  <h2><span class="ref">6</span>Debugging log</h2>
  <div class="debug" data-stagger>
    <div class="card"><span class="fault">FAULT 01</span><strong>Room-light errors</strong><p>Ambient light caused false bits. I recalibrated the detection thresholds and shielded the sensor from stray light.</p></div>
    <div class="card"><span class="fault">FAULT 02</span><strong>Failed uploads to the Nano clone</strong><p>Fixed by installing the CH340 USB-serial driver and selecting the "Old Bootloader" option for the ATmega328P.</p></div>
    <div class="card"><span class="fault">FAULT 03</span><strong>Calculated vs. measured voltage gap</strong><p>My measured voltages didn't match my calculations. I traced the difference to the Nano's 5 V pin supplying less than 5 V, then accounted for it.</p></div>
  </div>
</section>

<section id="firmware">
  <h2><span class="ref">7</span>Firmware</h2>
  <p class="reveal">All five tests are one Arduino sketch with a serial menu. Each test lives in its own tab, and only the main tab has <code>setup()</code> and <code>loop()</code>. The code is public on GitHub.</p>
  <div class="btns reveal" style="margin:14px 0 18px"><a class="btn primary" href="https://github.com/MahadMalik1707/mahadmalik1707.github.io/tree/main/code/optical_test_bench" target="_blank" rel="noopener">View the code on GitHub {ICON["arrow"]}</a></div>
  {snippet("test4_encoder_link.ino", "// Send one bit with the laser", "return in;", "Sending a byte over the laser, one bit at a time (used by Tests 4 and 5)", extra=1)}
  {snippet("optical_test_bench.ino", "// A reading closer to the", "return abs(v - onLevel)", "Deciding whether a bit is 1 or 0 from the calibrated levels", extra=1)}
  {snippet("test3_bitrate_sweep.ino", "for (int i = 0; i < SWEEP_BITS; i++)", "if (readBit() != bit) errors++;", "The core of the bit-rate sweep (Test 3)", extra=1)}
</section>

<section id="lessons">
  <h2><span class="ref">8</span>What I learned &amp; what I'd change</h2>
  <div class="grid g2" data-stagger>
    <div class="card lesson"><span class="ref">LEARNED</span><ul>
      <li><strong>How data is sent through light.</strong> Turning a value into bits, sending each bit as the laser switching on or off, and recovering it on the other side by comparing the sensor reading to a threshold.</li>
      <li><strong>How to make a schematic in AutoCAD Electrical.</strong> Building custom component symbols, numbering wires, and generating the bill of materials and wire from/to reports from the drawing.</li>
    </ul></div>
    <div class="card lesson"><span class="ref">I'D CHANGE</span><ul>
      <li><strong>A proper fix for room-light interference.</strong> In V1 I recalibrated the thresholds, shielded the sensor, and ran my tests in the dark. Next time I'd design the interference out instead, so the link works with the lights on.</li>
    </ul></div>
  </div>
</section>

<section id="v2">
  <h2><span class="ref">9</span>Version 2: in progress</h2>
  <p class="reveal">The V1 tests showed exactly what to fix, and that's what Version 2 is built around. It uses two Nanos, one transmitting and one receiving, so it becomes a true point-to-point link. It replaces the slow photoresistor with a <strong>BPW34 photodiode</strong> and an <strong>MCP6002 transimpedance amplifier</strong>. The amplifier turns the photodiode's small current into a voltage, and the faster sensor should remove the turn-off delay that limited V1. I'll run the same test suite on it to measure the improvement.</p>
  {pager(0)}
</section>
'''
KEY_RESULTS = '''<div class="container"><div class="results" data-stagger aria-label="Key results">
  <a class="result" href="#test-3"><span class="r-k">MAX ERROR-FREE RATE</span><span class="r-v">33<small> bit/s</small></span><span class="r-s">500-bit sweep · Test 3 →</span></a>
  <a class="result" href="#test-2"><span class="r-k">RECEIVER RESPONSE</span><span class="r-v">155<small> ms off</small></span><span class="r-s">vs 0.2 ms on · Test 2 →</span></a>
  <a class="result" href="#test-4"><span class="r-k">FAILED TRANSFERS</span><span class="r-v">0</span><span class="r-s">live encoder data · Test 4 →</span></a>
  <a class="result" href="#build"><span class="r-k">BUILT BY</span><span class="r-v">Solo</span><span class="r-s">every part of V1 →</span></a>
</div></div>
'''
optical_page = page_head(P, "A laser-to-photoresistor data link on an Arduino Nano, with a five-test C++ suite that measured the receiver's limits and set a safe operating speed.",
                         [("Role", "Solo: hardware, firmware, schematic, test"), ("Date", P["date"]), ("Tools", "C++, AutoCAD Electrical")]) + KEY_RESULTS + doc(
    [("overview", "Overview"), ("how", "How it works"), ("build", "Hardware build"), ("schematic", "Schematic"), ("testing", "Testing"), ("debugging", "Debugging"), ("firmware", "Firmware"), ("lessons", "Lessons"), ("v2", "Version 2")], optical_sections)

# ------------------------------------------------------------------ REP TRACKER
P = PROJECTS[1]
rep_sections = f'''
<section id="overview">
  <h2><span class="ref">1</span>Overview</h2>
  <p class="reveal">For ECE 198 (Project Studio), our team of four built and demoed a wearable system for <strong>CCCARE</strong> exercise classes. Each participant wears a band that counts their reps and checks their form, and the instructor sees the whole class live on an iPad, with alerts for anyone who needs help.</p>
  <p class="reveal">I wrote the firmware for the bands and the hub, the instructor dashboard and a sensor test sketch, and I designed the 3D-printed enclosure.</p>
  <h4>System summary</h4>
  {spec("REP TRACKER · SYSTEM", [
      ("Band", "ESP32 + MPU-6050 6-axis IMU (I2C, 400 kHz)"),
      ("Sensor sampling", "100 Hz"),
      ("Band → hub radio", "ESP-NOW broadcast · 10 status packets/s"),
      ("Hub", "ESP32 · own Wi-Fi hotspot + web server"),
      ("Class size", "up to 30 bands per hub"),
      ("Firmware", "C++ (Arduino, esp32 core)"),
      ("Enclosure", "2-part, 3D-printed (Fusion) · 82 × 53.5 × 33.1 mm"),
      ("Team", "4 students · ECE 198"),
      ("My roles", "Band & hub firmware · dashboard · enclosure"),
  ], "DS-02")}
</section>

<section id="system">
  <h2><span class="ref">2</span>How the system fits together</h2>
  <div class="arch reveal" aria-label="System diagram: bands send status over ESP-NOW to the hub, which serves the dashboard to an iPad over its own Wi-Fi">
    <div class="arch-node"><span class="ref">BAND × up to 30</span><strong>ESP32 + MPU-6050</strong><span class="sub">Reads the IMU 100×/s, works out the limb angle, counts and judges every rep</span></div>
    <div class="arch-link"><span>ESP-NOW broadcast</span><i></i><span>status 10×/s →<br>← commands</span></div>
    <div class="arch-node"><span class="ref">HUB</span><strong>ESP32</strong><span class="sub">Collects every band, runs its own Wi-Fi hotspot and serves the dashboard</span></div>
    <div class="arch-link"><span>Wi-Fi hotspot · HTTP</span><i></i><span>live data 4×/s →<br>← commands</span></div>
    <div class="arch-node"><span class="ref">IPAD</span><strong>Instructor dashboard</strong><span class="sub">A live card per participant, with alerts for who needs help</span></div>
  </div>
  <div class="grid g3" data-stagger style="margin-top:16px">
    <div class="card"><strong>No internet needed</strong><span class="sub">The hub makes its own Wi-Fi network, so it works in any room. Bands use ESP-NOW broadcast, so there's no pairing: each band just has an ID from 1 to 30.</span></div>
    <div class="card"><strong>Reliable commands</strong><span class="sub">Calibrate and start-set are sent 3 times with a sequence number, and bands ignore repeats. Each band reports its settings version, and the hub quietly re-sends settings to any band that missed them.</span></div>
    <div class="card"><strong>Feedback on the band</strong><span class="sub">The band's LED blinks short after a good rep and long after a flagged one, so participants get feedback without looking at a screen.</span></div>
  </div>
</section>

<section id="reps">
  <h2><span class="ref">3</span>How a rep is counted and judged</h2>
  <div class="grid g3" data-stagger>
    <div class="card"><span class="ref" style="display:inline-block;margin-bottom:8px">1 · CALIBRATE</span><strong>Record "rest"</strong><span class="sub">Hold still for about 2 s. The band averages 150 readings to record which way gravity points at rest and the gyro's zero offset, and retries if you moved.</span></div>
    <div class="card"><span class="ref" style="display:inline-block;margin-bottom:8px">2 · TRACK</span><strong>Sensor fusion</strong><span class="sub">A complementary filter (98% gyro, 2% accelerometer) tracks gravity's direction. The limb angle is the angle between that and the rest direction, so it works however the band is strapped on.</span></div>
    <div class="card"><span class="ref" style="display:inline-block;margin-bottom:8px">3 · COUNT</span><strong>State machine</strong><span class="sub">A rep starts when the angle passes 30% of the target and ends when it falls below 15%. Using two thresholds (hysteresis) stops small wobbles from counting as reps.</span></div>
  </div>
  <p class="reveal" style="margin-top:16px">Each finished rep is checked against the instructor's settings and flagged as <b>range too small</b> (below 85% of the target angle), <b>too far</b> (more than 40° past it), <b>too fast</b> (too quick or jerky) or <b>too slow</b>. Try it below: the simulation runs the same counting and judging logic as the band firmware.</p>
  <div class="repsim reveal" id="repsim">
    <div class="replay-bar"><span class="dots"><i></i><i></i><i></i></span><span>band firmware · rep logic simulation · target 90°</span><button type="button" id="rs-pause">Pause</button></div>
    <div class="rs-chart" id="rs-chart"></div>
    <div class="rs-controls">
      <label>Height <b id="rs-h-v">90°</b><input type="range" id="rs-h" min="20" max="160" value="90" /></label>
      <label>Time <b id="rs-t-v">3.0 s</b><input type="range" id="rs-t" min="6" max="80" value="30" /></label>
      <button type="button" id="rs-go" class="rs-go">Do this rep</button>
      <span class="rs-tally">reps <b id="rs-reps">0</b> · good <b id="rs-good">0</b></span>
    </div>
    <div class="serial" id="rs-serial" aria-live="polite"></div>
  </div>
  <p class="chart-note">A simulation: the angle traces are generated, but the counting and judging code is a line-for-line port of <code>RepCounter</code> from my <code>motion.h</code>, run at 100 Hz with the default settings (target 90°, 1.2–6 s per rep, max 300°/s). The output lines use the same format the band prints over serial.</p>
</section>

<section id="dashboard">
  <h2><span class="ref">4</span>Instructor dashboard</h2>
  <p class="reveal">The hub serves this page to the instructor's iPad. Participants who need help are sorted to the top and listed in a red banner, and an optional chime sounds. The instructor can pick an exercise preset, send settings to every band, calibrate everyone, restart a set, and give individual participants their own dose or target angle.</p>
  <div class="dash reveal">
    <div class="replay-bar"><span class="dots"><i></i><i></i><i></i></span><span>live demo · the real dashboard file in its built-in demo mode</span><a href="code/ece198-rep-tracker/dashboard.html?demo" target="_blank" rel="noopener">Open full screen ↗</a></div>
    <iframe src="code/ece198-rep-tracker/dashboard.html?demo" title="CCCARE class monitor dashboard, demo mode with simulated bands" loading="lazy"></iframe>
  </div>
  <p class="chart-note">This is the actual dashboard I wrote, unchanged. Away from the hub it switches to demo mode: 12 simulated participants with made-up names who behave like real bands, including someone with small reps, someone going too fast, one who stops early and one who goes offline. Tap a card to set someone's own dose.</p>
</section>

<section id="firmware">
  <h2><span class="ref">5</span>Firmware</h2>
  <p class="reveal">Three programs: <code>band</code> (one per participant), <code>hub</code> (one per class) and <code>band_uno_test</code>, which runs the same rep maths on an Arduino Uno so the sensor and logic could be tested before the ESP32s arrived. The movement maths lives in <code>motion.h</code>, plain C++ with no Arduino calls, so it can be tested on a laptop.</p>
  <div class="btns reveal" style="margin:14px 0 18px"><a class="btn primary" href="https://github.com/MahadMalik1707/mahadmalik1707.github.io/tree/main/code/ece198-rep-tracker" target="_blank" rel="noopener">View the code on GitHub {ICON["arrow"]}</a></div>
  {snippet("band/motion.h", "  // accelG in g, gyroDps in deg/s", "g = pred;", "Sensor fusion: tracking which way gravity points (complementary filter)", extra=2, folder="ece198-rep-tracker")}
  {snippet("band/motion.h", "    // Back near rest: the rep is over.", "if (dur > cfg.maxRepMs)", "Judging a finished rep", folder="ece198-rep-tracker")}
  {snippet("band/protocol.h", "// Band -> hub, sent 10 times per second.", "} StatusPacket;", "The status packet each band broadcasts 10 times a second", folder="ece198-rep-tracker")}
</section>

<section id="enclosure">
  <h2><span class="ref">6</span>3D enclosure design</h2>
  <p class="reveal">I designed the wearable enclosure that holds the ESP32 and the sensor in Autodesk Fusion, and it was 3D-printed. It has two parts: a base and a separate lid. The model below is loaded straight from my Fusion STL exports, so the geometry and dimensions are exact.</p>
  <div class="m3 reveal" id="case3d" data-module="case3d.js?v={V}">
    <div class="m3-bar"><span class="ref">3D</span><span>Enclosure · drag to rotate, scroll to zoom</span>
      <span class="m3-btns"><button type="button" data-act="lid">Open lid</button><button type="button" data-act="xray">X-ray: off</button><button type="button" data-act="rotate">Auto-rotate: on</button><button type="button" data-act="reset">Reset view</button></span></div>
    <div class="m3-stage"><div class="m3-loading">Loading 3D model…</div></div>
    <p class="m3-note">From my Autodesk Fusion STL files. Case <b>82 × 53.5 × 31.1 mm</b> including the side flanges; lid <b>82 × 33.5 × 5 mm</b>; <b>33.1 mm</b> tall with the lid on. The grid squares are 10 mm.</p>
  </div>
  <h4>Fusion renders</h4>
  <div class="grid-2">
    <figure class="dark reveal"><a href="assets/enclosure-base.webp" target="_blank" rel="noopener"><img src="assets/enclosure-base.webp" alt="Autodesk Fusion model of the rep tracker enclosure base, with internal posts, an end-wall cutout, and side flanges with a slot" /></a><figcaption>Enclosure base: a rectangular shell with internal cylindrical posts, a rectangular cutout in the end wall, and side flanges with a long slot.</figcaption></figure>
    <figure class="dark reveal" style="--d:.12s"><a href="assets/enclosure-lid.webp" target="_blank" rel="noopener"><img src="assets/enclosure-lid.webp" alt="Autodesk Fusion model of the rep tracker enclosure lid with rounded corners and a stepped lip" /></a><figcaption>Lid: rounded-corner plate with a stepped lip that sits inside the base walls.</figcaption></figure>
  </div>
  <h4>Design features</h4>
  <div class="grid g2" data-stagger>
    <div class="card"><strong>Internal posts</strong><span class="sub">Locate and support the electronics inside the shell.</span></div>
    <div class="card"><strong>End-wall cutout</strong><span class="sub">Lets the USB cable through, which powers and programs the ESP32 from a laptop.</span></div>
    <div class="card"><strong>Side flanges with a slot</strong><span class="sub">A strap passes through so the device can be worn.</span></div>
    <div class="card"><strong>Stepped-lip lid</strong><span class="sub">Sits inside the walls, keeping it aligned and closing the enclosure.</span></div>
  </div>
  <p class="reveal" style="margin-top:16px">I kept the shapes simple and printable, with flat bases and no large overhangs.</p>
</section>

<section id="lessons">
  <h2><span class="ref">7</span>What I learned &amp; what I'd change</h2>
  <div class="grid g2" data-stagger>
    <div class="card lesson"><span class="ref">LEARNED</span><ul>
      <li><strong>How to build a 3D model for a real case.</strong> Designing the rep counter's two-part enclosure in Autodesk Fusion around the ESP32 and sensor, then 3D-printing it.</li>
    </ul></div>
    <div class="card lesson"><span class="ref">I'D CHANGE</span><ul>
      <li><strong>Make it smaller.</strong> Shrink the enclosure's dimensions so the wearable is less bulky.</li>
      <li><strong>A snugger lid.</strong> Tighten the lid's fit so it doesn't come off as easily.</li>
      <li><strong>Its own power source.</strong> Add a battery so it doesn't need to be plugged into a laptop.</li>
    </ul></div>
  </div>
  {pager(1)}
</section>
'''
REP_RESULTS = '''<div class="container"><div class="results" data-stagger aria-label="Key facts">
  <a class="result" href="#reps"><span class="r-k">SENSOR SAMPLING</span><span class="r-v">100<small> Hz</small></span><span class="r-s">IMU read and fused on the band →</span></a>
  <a class="result" href="#system"><span class="r-k">CLASS SIZE</span><span class="r-v">30<small> bands</small></span><span class="r-s">per hub, over ESP-NOW →</span></a>
  <a class="result" href="#reps"><span class="r-k">FORM CHECKS</span><span class="r-v">4<small> per rep</small></span><span class="r-s">range, over-extension, speed →</span></a>
  <a class="result" href="#dashboard"><span class="r-k">INTERNET NEEDED</span><span class="r-v">None</span><span class="r-s">hub runs its own Wi-Fi →</span></a>
</div></div>
'''
rep_page = page_head(P, "Wearable bands that count exercise reps and check form, plus a hub and live instructor dashboard for CCCARE classes. Built by a team of four for ECE 198.",
                     [("Role", "Firmware, dashboard & enclosure"), ("Date", P["date"]), ("Team", "4")]) + REP_RESULTS + doc(
    [("overview", "Overview"), ("system", "System"), ("reps", "Rep counting"), ("dashboard", "Dashboard"), ("firmware", "Firmware"), ("enclosure", "3D enclosure"), ("lessons", "Lessons")], rep_sections)

# ------------------------------------------------------------------ GLASS-WEAVE SKEW RESEARCH
P = RESEARCH[0]

def cite(*ns):
    return '<sup class="cite">[' + ", ".join(f'<a href="#ref-{n}">{n}</a>' for n in ns) + ']</sup>'

def src_fig(img, alt, caption, ref, wide=False):
    return f'''<figure class="srcfig{" wide" if wide else ""} reveal"><a href="assets/research/{img}" data-lightbox="gws" data-caption="{_html.escape(caption)}"><img src="assets/research/{img}" alt="{alt}" loading="lazy" /></a>
    <figcaption>{caption} <span class="src">Source: {ref}</span></figcaption></figure>'''

def own_fig(img, alt, caption, basis):
    return f'''<figure class="srcfig own wide reveal"><a href="assets/research/{img}" data-lightbox="gws" data-caption="{_html.escape(caption)}"><img src="assets/research/{img}" alt="{alt}" loading="lazy" /></a>
    <figcaption>{caption} <span class="src">My diagram, based on {basis}</span></figcaption></figure>'''

GWS_RESULTS = '''<div class="container"><div class="results" data-stagger aria-label="Key numbers from the sources">
  <a class="result" href="#size"><span class="r-k">WORST-CASE SKEW</span><span class="r-v">~7<small> ps/inch</small></span><span class="r-s">measured across glass styles [3] →</span></a>
  <a class="result" href="#size"><span class="r-k">GLASS vs RESIN Dk</span><span class="r-v">~6<small> vs ~3.5</small></span><span class="r-s">signals slow down over glass [1] →</span></a>
  <a class="result" href="#fixes"><span class="r-k">ANGLE NEEDED</span><span class="r-v">1–2°<small> in theory</small></span><span class="r-s">10° used in practice [1] →</span></a>
  <a class="result" href="#fixes"><span class="r-k">COST OF ROTATING</span><span class="r-v">~10%</span><span class="r-s">expected cost adder [1] →</span></a>
</div></div>
'''

gws_sections = f'''
<section id="problem">
  <h2><span class="ref">1</span>The problem</h2>
  <p class="reveal">Most circuit boards are made from woven fibreglass cloth held together with epoxy resin. The glass and the epoxy have different dielectric constants (Dk), about <b>6</b> for glass and <b>3.5</b> for epoxy{cite(1)}, and signals travel more slowly through the material with the higher Dk. Published values vary with the material: 4.4–6.1 for glass and about 3.2 for resin in one study{cite(2)}, and about 6.9 and 2.8 in current server-board materials{cite(4)}.</p>
  <p class="reveal">High-speed data travels on a <b>differential pair</b>: two matched copper traces carrying opposite signals. If one trace runs along a glass bundle while its partner runs over resin, half of the signal arrives late, like a relay team with one runner on pavement and the other on sand. This intra-pair <b>skew</b> turns part of the signal into common-mode noise, shrinks the receiver's eye and can add crosstalk and EMI{cite(1)}. Asymmetry between the two halves of a pair is a main cause of common-mode noise{cite(6)}.</p>
  <div class="grid-2">
    {src_fig("weave-styles.webp", "Six woven fibreglass fabric styles under magnification: 106, 1080, 2113, 2116, 1652 and 7628", "Common glass-cloth styles, magnified. Open weaves such as 106 and 1080 leave large resin-only gaps between bundles; tighter styles such as 7628 are more uniform.", "Kuchy &amp; Loyer [1], Fig. 1")}
    {src_fig("weave-cross-section.webp", "Board cross-section: trace D+ sits over epoxy only while trace D− sits over a glass weave bundle", "A real cross-section. The two traces of one pair (D+ and D−) sit over different materials, epoxy only under one and a glass bundle under the other, so they see different Dk and propagate at different speeds.", "Kuchy &amp; Loyer [1], Fig. 2")}
  </div>
  <div class="callout reveal"><b>Why it matters now:</b> high-performance computing needs more than 100 Gb/s per link, and signal integrity on the board and package is named as one of the bottlenecks to reaching it{cite(6)}. Most serial-link specs cap intra-pair skew at about 20% of a bit: roughly <b>20 ps at 10 Gb/s</b> but only <b>8 ps at 28 Gb/s</b>{cite(3)}. Length mismatch is easy to control (about 6 mils of extra length is 1 ps, and layout tools hold pairs within about 5 mils{cite(3, 7)}), so the glass under the traces becomes the skew that's left.</div>
</section>

<section id="size">
  <h2><span class="ref">2</span>How big is the effect?</h2>
  <div class="table-wrap reveal"><table class="spec-table">
    <thead><tr><th>Finding</th><th>Conditions</th><th>Source</th></tr></thead><tbody>
      <tr><td class="v">~7 ps/inch</td><td>typical worst case measured across many glass styles</td><td>{cite(3)}</td></tr>
      <tr><td class="v">60 ps (≈2.5 ps/inch)</td><td>measured between the p and n lines of a 24-inch backplane channel</td><td>{cite(3)}</td></tr>
      <tr><td class="v">up to 6 ps/inch</td><td>current server-board materials, differential signalling at 64 Gb/s and above</td><td>{cite(4)}</td></tr>
      <tr><td class="v">7.2 ps</td><td>across a 1.2-inch CPU breakout, too tight for zig-zag routing: almost a quarter of a PCIe 6.0 bit</td><td>{cite(4)}</td></tr>
      <tr><td class="v">up to 20% eye margin lost</td><td>PCIe 6.0 (64 Gb/s, PAM4) channel as skew increases</td><td>{cite(4)}</td></tr>
      <tr><td class="v">59 ps (4.2 ps/inch)</td><td>worst case on 3313 glass in uncoupled traces (data from Ritchey et al., DesignCon 2013, as cited in [2])</td><td>{cite(2)}</td></tr>
      <tr><td class="v">~6 ps over 6 inches</td><td>measured worst case for tightly coupled pairs on 3313 glass; 2116-glass board showed skew "nearly undetectable"</td><td>{cite(2)}</td></tr>
      <tr><td class="v">eye 38.3 → 35.4 ps wide<br />0.78 → 0.47 V tall</td><td>modelled 25 Gb/s signal, ±10% resin imbalance between the two traces (loosely coupled)</td><td>{cite(2)}</td></tr>
    </tbody></table></div>
  {src_fig("eye-skew-25g.webp", "Two eye diagrams at 25 Gb/s: with no imbalance the eye is 38.3 ps wide and 0.78 V tall; with imbalance it shrinks to 35.43 ps and 0.47 V", "What skew does to a 25 Gb/s eye: left, a balanced pair; right, the same link with a ±10% resin imbalance between the traces. The eye loses about 3 ps of width and 40% of its height.", "Shlepnev &amp; Nwachukwu [2], slide 14", wide=True)}
  {src_fig("backplane-60ps.webp", "Two step responses, one per line of a differential pair, offset in time by about 60 picoseconds", "Measured on a real 24-inch backplane: the same step arrives on the two lines of one pair about 60 ps apart. Boards like this can look like a channel with excess loss, working with some cards and failing with others.", "Bogatin et al. [3], Fig. 2")}
  <h4>Why reported numbers vary so much</h4>
  <p class="reveal">Measuring the effect is hard in itself. Bogatin et al. built a test board able to resolve about 0.04 ps/inch, and found that the alignment between the lines and the weave dominates the result{cite(3)}. Over a 4-inch line, drifting by just one weave pitch is only <b>0.32°</b>, and a rotation of <b>0.3°</b> completely hides the true skew. Most of their production boards were misaligned by more than 0.5°, which may explain why published skew values for the same glass vary so widely{cite(3)}.</p>
  {src_fig("skew-vs-angle.webp", "Scatter plot of measured skew in picoseconds per inch against angle in radians, falling from about 6.5 at zero angle to under 1 beyond 0.01 radians, with a model curve", "Measured skew (red) against the angle between lines and weave, with their simple model (blue). By 0.01 rad (about 0.6°) the skew has fallen from over 6 ps/inch to under 1.", "Bogatin et al. [3], Fig. 16", wide=True)}
  <p class="reveal">Simulating it is hard too. Full 3D electromagnetic models of the weave are accurate but computationally expensive, and simpler approximations often lack accuracy. Khilkevich and Hinaga proposed a 2D cross-sectional method that keeps a field solver's accuracy at much lower cost, fast enough to model several-inch lines in reasonable time{cite(5)}. They also note that over long enough lines, weave skew can raise insertion loss at frequencies as low as a few GHz{cite(5)}.</p>
  {own_fig("slicing-2d.svg", "Diagram: a trace over the glass weave is cut into thin slices; each slice is solved as a 2D cross-section to get inductance and capacitance per unit length, and the slices are cascaded to get the total delay", "The 2D method in outline: cut the line into thin slices, solve each cross-section for its inductance and capacitance per unit length, then cascade the slices. Their 1000-slice test line took 82 s on 12 parallel workers.", "Khilkevich &amp; Hinaga [5]")}
</section>

<section id="fixes">
  <h2><span class="ref">3</span>Five fixes, compared</h2>
  <p class="reveal">The sources describe five main ways to stop one trace of a pair spending more time over glass than the other. I compared them on how well they work and what they cost to make.</p>
  <div class="table-wrap reveal"><table class="spec-table fixes">
    <thead><tr><th>Fix</th><th>How it works</th><th>Evidence</th><th>Trade-offs</th></tr></thead><tbody>
      <tr><td><b>Glass construction</b></td><td>Choose glass with fewer resin gaps: spread glass, two plies instead of one, or a different glass type, so both traces see a similar mix.</td><td>Two plies of 1067 instead of one cut skew from 6.5–7.6 to 1.23 ps/inch; spread, 2-ply L-glass reached 0.81 ps/inch{cite(3)}. Spread glass alone made no real difference in the one direct test (7.0 vs 6.8 ps/inch){cite(3)}. The more open 3313 performed worse than 1078{cite(4)}, and a 2116 board showed almost no skew{cite(2)}.</td><td>No cost data in the sources.</td></tr>
      <tr><td><b>Angled routing</b></td><td>Run the pair at a small angle to the weave so both traces cross several bundles and the delays average out.</td><td>Crossing two bundles needs θ = tan⁻¹(0.04/L), only 1–2° for typical lengths{cite(1)}. Traces at 7° showed no imbalance and no significant change in the eye at 25 Gb/s{cite(2)}. A model suggests more than about 0.6° keeps skew acceptable at 28 Gb/s{cite(3)}.</td><td>No added fabrication step, and could be low-cost if laminate and fab vendors controlled the alignment{cite(3)}; but small angles may cause Bloch-wave resonances (seen near 35 GHz at 12°){cite(3)}.</td></tr>
      <tr><td><b>Zig-zag routing</b></td><td>Route the traces in a gentle zig-zag so each crosses glass and resin in turn.</td><td>Works in open board areas{cite(4)}.</td><td>Not possible in a CPU breakout, where traces must run straight; longer traces can enlarge the board{cite(4)}.</td></tr>
      <tr><td><b>Rotated layout or glass</b></td><td>Rotate the whole artwork (or the glass) about 10° on the panel.</td><td>Intel test boards showed no manufacturing problems: trace widths, feature positions, solder joints, stiffness and warpage up to 240 °C were all unaffected{cite(1)}.</td><td>Expected ~10% cost adder from larger panels{cite(1)}, because fewer boards fit on each panel{cite(4)}; the supplier "un-rotated" the first boards, so rotation must be on the fab drawing{cite(1)}.</td></tr>
      <tr><td><b>Jogged routing</b></td><td>Split a short trace into two segments and offset the second by half a weave pitch, so its skew cancels the first. Common server glass has a 14–18 mil pitch, so a 7.9-mil offset worked best.</td><td>Over a 1.2-inch breakout, skew fell from 7.2 ps by about 5 ps, roughly two-thirds{cite(4)}. A related trick, extra copper (CuMax) that covers the glass window, cut skew below 1 ps/inch{cite(4)}.</td><td>Cost not discussed. Extra copper adds via-to-line crosstalk{cite(4)}.</td></tr>
    </tbody></table></div>

  <h4>How jogged routing cancels skew</h4>
  <p class="reveal">Near the worst-case position, skew changes with the trace's position across the weave like a sine wave whose period is about one weave pitch, so it can be positive at one position and negative at another{cite(4)}. Splitting the breakout into two segments offset by half a pitch puts the second segment on the opposite sign, and the two partly cancel{cite(4)}.</p>
  {own_fig("jogged-routing.svg", "Diagram: a straight differential pair keeps P over glass and N over resin; a jogged pair shifts by half a weave pitch halfway along so the roles swap; below, a sine curve of skew against position shows the two segments at opposite signs", "Straight vs. jogged breakout. In the jogged version the second segment is shifted half a weave pitch, so its skew has the opposite sign to the first.", "Yan et al. [4], Fig. 8 and Sec. II")}
  {own_fig("skew-mitigation-bars.svg", "Bar chart: worst-case skew over a 1.2-inch breakout is 7.2 ps with no mitigation, about 2.2 ps with jogged routing and under 1.2 ps with extra copper; a dashed line marks a quarter of a PCIe 6.0 unit interval at about 7.8 ps", "The numbers side by side. Without mitigation the skew is close to a quarter of a PCIe 6.0 unit interval. Jogged routing and CuMax values are derived from the reductions the paper reports.", "values reported by Yan et al. [4]")}

  <h4>How much angle is enough?</h4>
  <p class="reveal">If a pair crosses two weave bundles along its length, the fast and slow sections cancel out. With bundles about 20 mils apart, that needs θ = tan⁻¹(0.04/L), where L is the trace length in inches{cite(1)}. The angle needed falls quickly with length, but boards can arrive with the weave itself skewed by up to 5°, which is why Intel chose a conservative 10°{cite(1)}. Try it:</p>
  <div class="anglecalc reveal" id="anglecalc">
    <svg viewBox="0 0 420 200" id="ac-svg" role="img" aria-label="Glass weave bundles with a differential pair drawn at the calculated angle"></svg>
    <div class="ac-side">
      <label>Trace length <b id="ac-l-v">4.0 in</b><input type="range" id="ac-l" min="5" max="250" value="40" /></label>
      <div class="ac-out"><span class="r-k">ANGLE TO CROSS 2 BUNDLES</span><span class="r-v" id="ac-deg">0.57°</span><span class="r-s">θ = tan⁻¹(0.04 / L) · from [1]</span></div>
      <p class="ac-note" id="ac-note"></p>
    </div>
  </div>
  {src_fig("rotation-angle.webp", "Slide showing a 106-style weave with a differential pair at angle theta, the formula theta = arctan(0.04/L), and a graph of required rotation falling from about 2.3 degrees at 1 inch to near 0 at 25 inches", "The source of the angle rule: the pair needs to cross two bundles about 20 mils apart. The graph shows the rotation needed falling below 0.5° beyond about 5 inches.", "Kuchy &amp; Loyer [1], slide &ldquo;How Much Rotation is Enough?&rdquo;", wide=True)}
  {src_fig("trace-placement-3313.webp", "Magnified 3313 glass with test traces drawn in best-case and worst-case positions relative to the bundles", "How the worst case was found: test pairs were placed at offsets across the weave so that one lands with each trace on a different material (worst case) and another with both on the same (best case).", "Shlepnev &amp; Nwachukwu [2], slide 9", wide=True)}
</section>

<section id="takeaways">
  <h2><span class="ref">4</span>What I took away</h2>
  <div class="grid g2" data-stagger>
    <div class="card"><strong>Small angles go a long way</strong><span class="sub">Theory says 1–2° is enough{cite(1)}, a 7° model removed the imbalance{cite(2)}, and measurements show skew collapsing by about 0.6°{cite(3)}. Angled routing looks like the best value, but none of the sources put a cost on it.</span></div>
    <div class="card"><strong>Rotation is proven but costly</strong><span class="sub">Rotating the whole layout works and doesn't hurt manufacturing{cite(1)}, but it costs about 10% more and has to be spelled out on the fab drawing or a supplier may quietly undo it{cite(1)}.</span></div>
    <div class="card"><strong>Material choice matters</strong><span class="sub">Using two plies of glass instead of one gave the biggest measured drop{cite(3)}, and tighter styles helped in other studies{cite(2, 4)}, but I found no cost data to weigh against the other fixes.</span></div>
    <div class="card"><strong>Tight spaces need new tricks</strong><span class="sub">Zig-zag routing doesn't fit a CPU breakout, so jogged routing is the newer option for those last 1–2 inches{cite(4)}.</span></div>
  </div>
</section>

<section id="sources">
  <h2><span class="ref">5</span>Sources</h2>
  <p class="reveal">I checked each source for who wrote it, whether it was peer reviewed, how recent it is and whether the authors had a reason to favour one fix.</p>
  <ol class="refs reveal">
    <li id="ref-1">J. Kuchy and J. Loyer, "Image rotation to mitigate the fiberweave effect: Its impact on PCB manufacturing," presented at IPC APEX EXPO, 2008. [Online]. Available: <a href="https://www.ipc.org/system/files/technical_resource/E9%26S32_01.pdf" target="_blank" rel="noopener">ipc.org</a>
      <span class="note">Intel engineers, published by IPC (the main standards body for PCB manufacturing). Conference paper, not peer reviewed. Older (evaluated 10 Gb/s links), but faster links make skew worse. Intel sells neither board materials nor rotation, so little reason to favour this fix, and the authors report the downsides.</span></li>
    <li id="ref-2">Y. Shlepnev and C. Nwachukwu, "Modelling skew and jitter induced by fiber weave effect in PCB dielectrics," presented at 2014 IEEE Int. Symp. Electromagn. Compat., Raleigh, NC, USA, Aug. 2014. [Online]. Available: <a href="https://www.isola-group.com/wp-content/uploads/Modelling-Skew-and-Jitter-induced-by-fiber-weave-effect-in-PCB-dielectrics-2.pdf" target="_blank" rel="noopener">isola-group.com</a>
      <span class="note">Co-authored by Isola, a board-material maker, and Simberian, whose software was used, so results that favour their materials or tools are read with care. Combines modelling with measured test boards.</span></li>
    <li id="ref-3">E. Bogatin, B. Hargin, V. S. S. T. Paladugu, D. DeGroot, A. Koul, S. Baek, and M. Sapozhnikov, "New characterization technique for glass-weave skew," <i>Signal Integrity Journal</i>, Mar. 2, 2017. Also presented as Part 2 at DesignCon 2017, Santa Clara, CA, USA. [Online]. Available: <a href="https://www.researchgate.net/publication/327079248_New_Characterization_Technique_for_Glass_Weave_Skew_Part_2" target="_blank" rel="noopener">researchgate.net</a>
      <span class="note">Measurement-focused, with authors from Teledyne LeCroy, the University of Colorado, CCN and Cisco. One co-author works for Nan Ya Plastics, a laminate maker, so material conclusions are read with that in mind. The authors openly report results that didn't match their expectations.</span></li>
    <li id="ref-4">C. Yan et al., "Mitigation of fiber weave induced intra-pair skew for differential signaling at 64Gbps and above," in Proc. 2024 IEEE Int. Symp. Electromagn. Compat., Signal &amp; Power Integrity (EMC+SIPI), Phoenix, AZ, USA, 2024, pp. 575–579. doi: <a href="https://doi.org/10.1109/EMCSIPI49824.2024.10705575" target="_blank" rel="noopener">10.1109/EMCSIPI49824.2024.10705575</a>
      <span class="note">Eight Intel data-centre engineers, IEEE symposium paper, recent. Simulation only and warp direction only, with no cost data. Intel sells no board materials, so little reason to favour one.</span></li>
    <li id="ref-5">V. Khilkevich and S. Hinaga, "Modelling weave effect in PCBs using 2D cross-sectional analysis," in Proc. 2024 IEEE Int. Symp. Electromagn. Compat., Signal &amp; Power Integrity (EMC+SIPI), Phoenix, AZ, USA, 2024, pp. 330–335. doi: <a href="https://doi.org/10.1109/EMCSIPI49824.2024.10705435" target="_blank" rel="noopener">10.1109/EMCSIPI49824.2024.10705435</a>
      <span class="note">Missouri S&amp;T EMC Laboratory and Cisco; IEEE conference paper, also open access on Missouri S&amp;T's Scholars' Mine. A modelling-method paper validated on a simplified structure, used here for how weave skew is simulated.</span></li>
    <li id="ref-6">Y. Zhao, "Research on high-speed PCB design based on signal integrity analysis," in Proc. 2015 Int. Conf. Intell. Syst. Res. Mechatronics Eng. (ISRME), Zhengzhou, China, 2015, pp. 1956–1959. doi: <a href="https://doi.org/10.2991/isrme-15.2015.402" target="_blank" rel="noopener">10.2991/isrme-15.2015.402</a>
      <span class="note">Broad review of signal integrity and EMC; used for background on data-rate demand and common-mode noise.</span></li>
    <li id="ref-7">K. Kumar, "A comprehensive study of signal integrity challenges and solutions in high-speed PCB design," TechRxiv, preprint, Sep. 2025. doi: <a href="https://doi.org/10.36227/techrxiv.175825866.66964328/v1" target="_blank" rel="noopener">10.36227/techrxiv.175825866.66964328/v1</a>
      <span class="note">Recent survey, not peer reviewed; good beginner background on reflections, crosstalk, jitter, TDR and VNA testing. Recommends matching pair lengths within ±5 mils. Doesn't cover glass weave.</span></li>
    <li id="ref-8">M. Anandan, P. Rajeswari, N. Suresh Kumar, A. Gobinath, and L. Andal, "Extensive signal integrity analysis for high-speed printed circuit boards in advanced IoT applications," in Proc. 2024 Int. BIT Conf. (BITCON), Dhanbad, India, 2024, pp. 1–6. doi: <a href="https://doi.org/10.1109/BITCON63716.2024.10984469" target="_blank" rel="noopener">10.1109/BITCON63716.2024.10984469</a>
      <span class="note">Background on crosstalk and ways to reduce it (wider spacing, routing adjacent layers at right angles). No measured data, and many self-citations. Doesn't cover glass weave.</span></li>
  </ol>
  <p class="chart-note reveal">Figures are reproduced from the openly published papers [1], [2] and [3] for commentary and education, with credit in each caption; they remain the property of their authors and publishers.</p>
  <div class="pager"><a href="research.html"><small>← BACK</small>All research</a><a class="next" href="projects.html"><small>SEE ALSO →</small>Projects</a></div>
</section>
'''
gws_page = page_head(P, "How the woven fibreglass inside a circuit board skews high-speed differential pairs, how large the effect is, and what the published fixes cost, from eight sources.",
                     [("Type", "Independent research"), ("Date", P["date"]), ("Sources", "8")], section=("research.html", "research")) + GWS_RESULTS + doc(
    [("problem", "The problem"), ("size", "How big it is"), ("fixes", "Fixes compared"), ("takeaways", "Takeaways"), ("sources", "Sources")], gws_sections)

# ------------------------------------------------------------------ MOTOR CONTROL
P = PROJECTS[2]
motor_sections = f'''
<section id="overview">
  <h2><span class="ref">1</span>Overview</h2>
  <p class="reveal">A standard 3-wire start/stop control circuit for a conveyor motor, drawn as a ladder diagram in AutoCAD Electrical. I used catalog parts so the bill of materials is generated from the drawing.</p>
  <p class="reveal">Hover over a component (or tap it on a phone) to highlight it and see the wires it connects to and its job in the rung.</p>
  <figure class="schem reveal" data-schem="motor">
    <div class="schem-stage">
      <img src="assets/motor-starter-schematic.png" alt="AutoCAD Electrical ladder diagram of a start/stop motor starter with stop pushbutton, start pushbutton, M100 contactor coil with seal-in contact, and OL100 overload, plus a bill of materials" />
      <button type="button" class="hs rail" data-part="R100" style="left:4.9%;top:17%;width:0.9%;height:59%" aria-label="Wire 100, L1 control rail"></button>
      <button type="button" class="hs rail" data-part="R100A" style="left:48.2%;top:17%;width:0.9%;height:59%" aria-label="Wire 100A, return rail"></button>
      <button type="button" class="hs" data-part="PB100" style="left:5.8%;top:14%;width:3.4%;height:22%" aria-label="PB100 stop push button"><i></i></button>
      <button type="button" class="hs" data-part="PB100A" style="left:17.6%;top:12%;width:4.6%;height:24%" aria-label="PB100A start push button"><i></i></button>
      <button type="button" class="hs" data-part="M100AUX" style="left:17.6%;top:54%;width:4.6%;height:30%" aria-label="M100 seal-in auxiliary contact"><i></i></button>
      <button type="button" class="hs" data-part="M100" style="left:32.2%;top:19%;width:4.4%;height:20%" aria-label="M100 contactor coil"><i></i></button>
      <button type="button" class="hs" data-part="OL100" style="left:44.6%;top:21%;width:3.2%;height:16%" aria-label="OL100 overload contact"><i></i></button>
    </div>
    <div class="schem-panel" aria-live="polite"></div>
    <figcaption>Drawing "Start / Stop Motor". <a href="assets/Motor_Starter_Schematic.pdf" target="_blank" rel="noopener">Open the full title-blocked PDF ↗</a></figcaption>
  </figure>
</section>

<section id="operation">
  <h2><span class="ref">2</span>How it works</h2>
  <div class="grid g3" data-stagger>
    <div class="card"><span class="ref" style="display:inline-block;margin-bottom:8px">START</span><strong>Energize</strong><span class="sub">Pressing the normally-open START button (<code>PB100A</code>) energizes the contactor coil <code>M100</code>.</span></div>
    <div class="card"><span class="ref" style="display:inline-block;margin-bottom:8px">HOLD</span><strong>Seal-in</strong><span class="sub">The coil's auxiliary NO contact, wired in parallel with START, keeps it energized after START is released.</span></div>
    <div class="card"><span class="ref" style="display:inline-block;margin-bottom:8px">STOP</span><strong>Drop out</strong><span class="sub">The normally-closed STOP button (<code>PB100</code>) or the overload contact (<code>OL100</code>) breaks the rung and drops out the coil.</span></div>
  </div>
</section>

<section id="bom">
  <h2><span class="ref">3</span>Bill of materials</h2>
  <div class="spec reveal" data-bom="motor"><div class="spec-title"><span>BILL OF MATERIALS · ALLEN-BRADLEY</span><span>BOM-03</span></div>
    <div class="table-wrap"><table><thead><tr><th>Tag</th><th>Catalog</th><th>Description</th></tr></thead><tbody>
      <tr data-tag="M100"><td><code>M100</code></td><td class="v">100-C60KD10</td><td>IEC contactor, 3 power poles, non-reversing, 60 A, 110 VAC coil</td></tr>
      <tr data-tag="PB100A"><td><code>PB100A</code></td><td class="v">800H-BR1A</td><td>Push button, momentary, NEMA 4/4X, 30.5 mm, green, 1 NO 1 NC</td></tr>
      <tr data-tag="PB100"><td><code>PB100</code></td><td class="v">800H-BR6D2</td><td>Push button, momentary, NEMA 4/4X, 30.5 mm, red, 1 NC</td></tr>
    </tbody></table></div></div>
  {pager(2)}
</section>
'''
motor_page = page_head(P, "A conveyor-motor start/stop circuit with seal-in and overload protection, drawn as an AutoCAD Electrical ladder diagram.",
                       [("Type", "Industrial controls drawing"), ("Date", P["date"]), ("Tool", "AutoCAD Electrical")]) + doc(
    [("overview", "Overview"), ("operation", "How it works"), ("bom", "Bill of materials")], motor_sections)

# ------------------------------------------------------------------ 404
notfound_body = f'''
<section class="nf">
  <div class="container">
    <svg class="nf-art" viewBox="0 0 520 140" aria-hidden="true">
      <path class="trace" d="M10 70 H190"/><path class="trace" d="M330 70 H510"/>
      <circle cx="10" cy="70" r="6" class="node"/><circle cx="510" cy="70" r="6" class="node"/>
      <path d="M190 70 L250 36" class="trace sw"/><circle cx="190" cy="70" r="6" class="node"/><circle cx="330" cy="70" r="6" class="node"/>
      <text x="260" y="118" text-anchor="middle">S404 · OPEN</text>
    </svg>
    <p class="terminal-line">&gt; error 404: open circuit</p>
    <h1>This page isn't connected.</h1>
    <p class="lead">The link you followed doesn't lead anywhere. It may have moved, or there may be a typo in the address.</p>
    <div class="btns" style="justify-content:center"><a class="btn primary" href="index.html">Back to home {ICON["arrow"]}</a><a class="btn" href="projects.html">See projects</a></div>
  </div>
</section>
'''

# ------------------------------------------------------------------ WRITE
desc = "Portfolio of Muhammad Mahad Malik, Honours Electrical Engineering Co-op student at the University of Waterloo: embedded C++, AutoCAD Electrical schematics, 3D-printed enclosures and test data."
DESCS = {
    "optical-link.html": "A laser data link on an Arduino Nano: AutoCAD Electrical schematic, hardware photos, and a five-test C++ suite that measured the receiver's limits.",
    "rep-tracker.html": "ECE 198 team project: ESP32 + MPU-6050 bands that count reps and check form, an ESP-NOW hub with its own Wi-Fi, a live instructor dashboard, and a 3D-printed enclosure.",
    "motor-control.html": "A conveyor-motor start/stop circuit with seal-in and overload protection, drawn as an AutoCAD Electrical ladder diagram.",
    "glass-weave-skew.html": "Research on glass-weave skew in high-speed PCBs: why woven fibreglass skews differential pairs, how large the effect is, and five published fixes compared, with sources.",
    "research.html": "Research by Muhammad Mahad Malik: in-depth reviews of published work on high-speed PCB signal integrity, with every source cited.",
}
n = 3 + len([p for p in PROJECTS if p.get("slug")]) + len(RESEARCH)
pages = [
    ("index.html", "Muhammad Mahad Malik | Electrical Engineering Co-op", "Home", home_body, 1, ""),
    ("projects.html", "Projects | Muhammad Mahad Malik", "Projects", projects_body, 2, ""),
    ("optical-link.html", "Free-Space Optical Data Link | Muhammad Mahad Malik", "Projects", optical_page, 3, f'<script src="charts.js?v={V}"></script>\n<script src="schematic.js?v={V}"></script>\n<script src="encdemo.js?v={V}"></script>\n<script src="msgdemo.js?v={V}"></script>\n<script src="story.js?v={V}"></script>\n<script type="importmap">{{"imports":{{"three":"./assets/vendor/three.module.min.js","three/addons/":"./assets/vendor/"}}}}</script>'),
    ("rep-tracker.html", "Wearable Rep Tracker (ECE 198) | Muhammad Mahad Malik", "Projects", rep_page, 4, f'<script src="repsim.js?v={V}"></script>\n<script type="importmap">{{"imports":{{"three":"./assets/vendor/three.module.min.js","three/addons/":"./assets/vendor/"}}}}</script>'),
    ("motor-control.html", "Start/Stop Motor Control | Muhammad Mahad Malik", "Projects", motor_page, 5, f'<script src="schematic.js?v={V}"></script>'),
    ("research.html", "Research | Muhammad Mahad Malik", "Research", research_body, 6, ""),
    ("glass-weave-skew.html", "Glass-Weave Skew Research | Muhammad Mahad Malik", "Research", gws_page, 7, f'<script src="gws.js?v={V}"></script>'),
    ("404.html", "Page not found | Muhammad Mahad Malik", "", notfound_body, "—", ""),
]
import re
from PIL import Image as _Img

def size_images(html):
    """Add width/height to local <img> tags so the layout doesn't jump while images load."""
    def fix(m):
        tag = m.group(0)
        if " width=" in tag:
            return tag
        src = re.search(r'src="(assets/[^"]+)"', tag)
        if not src:
            return tag
        try:
            w, h = _Img.open(OUT / src.group(1)).size
        except Exception:
            return tag
        return tag.replace("<img ", f'<img width="{w}" height="{h}" ', 1)
    return re.sub(r"<img [^>]*>", fix, html)

for fname, title, active, body, sheet, scripts in pages:
    d = DESCS.get(fname, desc)
    html = head(title, d, fname) + nav(active) + "<main>\n" + body + "\n</main>\n" + footer(f"{sheet} OF {n}" if sheet != "—" else "—", scripts)
    if fname == "404.html":
        html = html.replace('<head>', '<head>\n<base href="/" />', 1)
    html = size_images(html)
    (OUT / fname).write_text(html, encoding="utf-8")
    print("wrote", fname)
