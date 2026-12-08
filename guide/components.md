# Component catalog

Every component is already styled in `template/book.html` and references theme variables, so all of them reskin automatically. This file is the menu: what each component is for, when to reach for it, and the exact HTML. Compose each chapter as: chapter-open, wide illustration, prose, ONE figure, close. Vary the figure type chapter to chapter.

All inner copy must be ASCII + HTML entities (`&mdash;` is fine inside content, but never a raw em dash; no raw UTF-8 anywhere).

---

## Layout primitives

- `.wrap` - 720px reading column for prose.
- `.wrap-wide` - 1080px column for figures and illustrations.
- `.band` / `.band--p2` - full-width section; alternate `band--p2` (tinted) every other section for rhythm.
- Spacing helpers: `.mt-s .mt-m .mt-l`.

---

## Cover
The first screen. One emphasizable word in the title (`<em>`). Optional overline (`.days`), kicker, deck. Keep the title short; for long titles, put the lead-in in `.days` and the punch in `<h1>`.

## Table of contents
`.toc-list` of `.toc-row` items: number, title (one word italicizable), and a teaser (shown >= 720px). Write this before the prose; it is your outline.

## Opening
Direct address to the reader before the story starts. `.eyebrow` label, a `.lead-cap` first paragraph, then a `.statband` to set the stakes with four numbers.

---

## Figure components

### statband - four headline metrics
Use for: stakes, results, a "what you'll have" summary. Numbers can be symbols (`&infin;`, `0`, `30`).
```html
<div class="statband">
  <div class="statcell"><div class="v">30</div><div class="k">Days</div></div>
  <div class="statcell"><div class="v">1</div><div class="k">Machine</div></div>
  <div class="statcell"><div class="v">0</div><div class="k">Subscriptions</div></div>
  <div class="statcell"><div class="v">&infin;</div><div class="k">Tokens</div></div>
</div>
```

### compare - before / after, two columns
Use for: a transformation, old-way vs new-way, problem vs resolution. The `before` cell renders in red, `after` in green.
```html
<div class="compare">
  <div class="ch"><span class="cl mono">left label</span><span class="cl mono" style="color:var(--accent-deep)">right label</span></div>
  <div class="row">
    <div class="cell before"><div class="lab mono">before</div><div class="big">the meter</div><div class="note mono">billed, capped</div></div>
    <div class="cell after"><div class="lab mono">after</div><div class="big">no meter</div><div class="note mono">paid once, yours</div></div>
  </div>
</div>
```

### spec - itemized list / parts list / breakdown
Use for: a kit, a stack, a pricing breakdown, "what's inside". Each row: term, description, trailing value.
```html
<div class="spec">
  <div class="sh"><span class="st">What it includes</span><span class="sc mono">paid once</span></div>
  <div class="srow"><span class="pt">The brain</span><span class="pd">Plain-English description of the item.</span><span class="pp">~$2,500</span></div>
  <div class="srow"><span class="pt">The storage</span><span class="pd">Another item.</span><span class="pp">~$300</span></div>
</div>
```

### ladder - tiers / stages / a climb
Use for: a tier system, a roadmap, levels of commitment. Add `.dim` to de-emphasize a rung, `.here` to highlight where the subject lands.
```html
<div class="ladder">
  <div class="rung dim"><span class="tg mono">Tier 0</span><span class="rn">Renting everything<small>where most people live</small></span><span class="rp mono">$/mo forever</span></div>
  <div class="rung here"><span class="tg mono">Tier 2</span><span class="rn">Owns the machine<small>where the subject lands</small></span><span class="rp mono">~$3k once</span></div>
</div>
```

### diagram - SVG flow (boxes + arrows)
Use for: a pipeline, a loop, a process. Use the `dg-*` classes so it themes. Keep to 3-5 nodes. Define the arrow marker once.
```html
<div class="diagram">
  <svg viewBox="0 0 980 150" role="img" aria-label="describe the flow">
    <defs><marker id="a1" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path class="dg-arw" d="M0,0 L9,4.5 L0,9 Z"></path></marker></defs>
    <g><rect class="dg-node dg-stroke" x="14" y="44" width="170" height="62" rx="12" stroke-width="1.5"></rect><text class="dg-lbl" x="99" y="72" text-anchor="middle">Step One</text><text class="dg-sub" x="99" y="90" text-anchor="middle">subtext</text></g>
    <g><rect class="dg-node dg-stroke" x="244" y="44" width="170" height="62" rx="12" stroke-width="1.5"></rect><text class="dg-lbl" x="329" y="72" text-anchor="middle">Step Two</text><text class="dg-sub" x="329" y="90" text-anchor="middle">subtext</text></g>
    <path class="dg-flow" d="M184,75 L238,75" marker-end="url(#a1)"></path>
  </svg>
</div>
```

### terminal - console / code mockup
Use for: anything technical, a build log, a command. Dark chrome via theme vars. Color spans: `.g` green, `.p` accent, `.d` dim, `.a` amber.
```html
<div class="terminal">
  <div class="tbar"><span class="dot r" style="background:#e8736a"></span><span class="dot y" style="background:#e7b94e"></span><span class="dot g" style="background:#5fb878"></span><span class="lbl mono">label</span><span class="off mono">status</span></div>
  <div class="tbody">
    <div class="l"><span class="d">$</span> a command here</div>
    <div class="l"><span class="p">[tag]</span> a step <span class="g">done</span></div>
    <div class="l"><span class="d"># a wry closing comment</span></div>
  </div>
</div>
```

### phone - chat / messaging mockup
Use for: a conversation, a product interaction, a text exchange. `.bubble.me` (sender, accent) and `.bubble.bot` (reply).
```html
<div class="phone"><div class="ph-screen">
  <div class="ph-head"><div class="av">H</div><div><div class="nm">Name</div><div class="st mono">online</div></div></div>
  <div class="ph-body">
    <div class="bubble me">a message from the user</div>
    <div class="bubble bot">a reply from the system</div>
  </div>
</div></div>
```

### device - generic browser / app UI shell
Use for: a dashboard, a webpage, a status screen. Put any markup inside `.device` after the `.device-bar`.
```html
<div class="device">
  <div class="device-bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><span class="url mono">app.example.com</span><span class="live mono">Live</span></div>
  <div style="padding:24px 26px"> ...custom UI... </div>
</div>
```

### pull - a centered pull quote
Use sparingly, one per chapter at most, for the line you want remembered. Emphasize the back half with `.accent`.
```html
<div class="pull">"The line worth remembering, <span class="accent">with the punch in accent.</span>"</div>
```

### witness - a recurring quoted voice
Use for: a testimonial, a narrator aside, or a recurring character/voice that comments each chapter (a strong device: same speaker, evolving across the book). Bold the key sentence.
```html
<div class="witness">
  <div class="wl mono">Speaker &middot; the role</div>
  <p>The quoted aside. <strong>The one sentence that carries it.</strong> A short tail.</p>
</div>
```

---

## Figure caption
Wrap any figure in `<div class="figure">...<div class="figcap mono">Figure N.N &middot; <b>Title.</b> One descriptive line.</div></div>`. Captions add editorial credibility; use them on most figures.

## CTA + footer
Close with the `.cta` block (eyebrow, headline, body, button to the exact URL, subline), a one-line italic sign-off, and the footer (sign-off line, byline, copyright + link). The CTA should feel earned by the story, not bolted on.
