/* Content shim: the reference's components fetch their rows from a Supabase project.
   This serves the same table shapes from local files instead, so every component,
   style and animation stays exactly as the reference's - only the data is ours. */
(function () {
  var TABLES = ['projects', 'certificates', 'experiences', 'education', 'awards', 'gallery_photos', 'portfolio_comments'];
  var cache = {};
  function rows(t) {
    if (!cache[t]) {
      cache[t] = fetch('data/' + t + '.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : []; })
        .catch(function () { return []; });
    }
    return cache[t];
  }
  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = (typeof input === 'string') ? input : ((input && input.url) || '');
    var m = String(url).match(/supabase\.co\/rest\/v1\/([a-z_]+)/i);
    if (m && TABLES.indexOf(m[1].toLowerCase()) >= 0) {
      var t = m[1].toLowerCase();
      return rows(t).then(function (data) {
        var body = ('POST' === ((init && init.method) || 'GET').toUpperCase() && !/select=/i.test(url)) ? {} : data;
        return new Response(JSON.stringify(body), {
          status: 200, statusText: 'OK',
          headers: { 'content-type': 'application/json', 'content-range': '0-' + Math.max(0, (data.length - 1)) + '/' + data.length }
        });
      });
    }
    return origFetch.apply(this, arguments);
  };


  /* TEXT: the reference's copy is Indonesian and its identity strings are literals
     inside the bundle's string table. That table splits every sentence into fragments
     that are re-joined at each call site (4564 tokens, chopped mid-word), so patching it
     entry by entry would produce broken grammar. This layer rewrites the rendered text
     instead: whole sentences after they are joined, so the grammar is ours to get right.
     Structure, classes, animations and layout are untouched. */
  var NAME_FROM = 'Eka Wahyu Maulidan', NAME_TO = 'Youssef Ragab';
  var BIO_FROM = 'Sebagai mahasiswa Fakultas Ilmu Komputer';
  var BIO_TO = 'Front-end developer based in Cairo, studying law at Tanta University. I build clean, responsive interfaces in HTML, CSS and JavaScript: a bilingual hospital platform in Arabic and English, an Arabic cafe menu, and a branch order system for a multi-location dessert business. Currently expanding into React.';
  var RULES = [
    [/PORTOFOLIO/g, 'PORTFOLIO'],
    [/Portofolio/g, 'Portfolio'],
    [/^\s*Tulis Komentar\s*$/g, 'Write a comment'],
    [/^\s*Komentar\s*$/g, 'Comment'],
    [/^\s*Nama\s*$/g, 'Name'],
    [/Tunggu\s+(\d+)\s+detik sebelum kamu komentar lagi\./g, 'Wait $1 seconds before you comment again.'],
    [/Komentar lagi dalam\s+(\d+)s/g, 'Comment again in $1s'],
    /* the comment flow's cooldown and failure strings, and anything a failed post returns */
    [/lagi dalam\s*(\d+)\s*s?/gi, 'again in $1s'],
    [/Tunggu\s*(\d+)\s*s/gi, 'Wait $1s'],
    [/Tunggu/gi, 'Wait'],
    [/detik/gi, 'seconds'],
    [/Bisa komentar/gi, 'You can comment'],
    [/Method Not Allowed/gi, 'Comments are not available right now.'],
    [/Failed to fetch/gi, 'Comments are not available right now.'],
    [/NetworkError[^.]*\.?/gi, 'Comments are not available right now.'],
    [/berhasil/gi, 'successfully'],
    [/Gagal/g, 'Failed'],
    [/gagal/g, 'failed'],
    [/Silakan/gi, 'Please'],
    [/Mohon/gi, 'Please'],
    [/Terjadi kesalahan/gi, 'Something went wrong'],
    [/coba lagi nanti/gi, 'try again later'],
    [/[Tt]erjadi kesalahan/gi, 'Something went wrong'],
    [/Hubungi Saya/g, 'Contact Me'],
    [/Hubungi/g, 'Contact'],
    [/Kirim Pesan/g, 'Send message'],
    [/Kirim Komentar/g, 'Send comment'],
    [/Tinggalkan komentar/gi, 'Leave a comment'],
    [/Komentar Dip/g, 'Comments'],
    [/Komentar\s*\((\d+)\)/g, 'Comments ($1)'],
    [/Komentar/g, 'Comments'],
    [/Nama Anda/g, 'Your name'],
    [/Pesan Anda/g, 'Your message'],
    [/Nama minimal\s*(\d+)\s*karakter\./g, 'Name must be at least $1 characters.'],
    [/Nama tidak valid\./g, 'That name is not valid.'],
    [/Pesan Baru d/g, 'New message from '],
    [/Ada yang mau/g, 'Want to'],
    [/Bisa komentar/g, 'You can comment'],
    [/Silakan cob/g, 'Please try'],
    [/Want to didiskusikan\?[^!]*!/g, 'Want to talk? Just send a message.'],
    [/Email Anda/g, 'Your email'],
    [/Masukkan nama kamu[^"']*/g, 'Your name'],
    [/Write komentar kamu di sini\.*/g, 'Write your comment here...'],
    [/Foto Profil/g, 'Profile photo'],
    [/\(opsional\)/g, '(optional)'],

    [/Foto Profil \(opsional\)/g, 'Profile photo (optional)'],
    [/\bTulis\b/g, 'Write'],
    [/\bNama\b/g, 'Name'],
    [/\bKirim\b/g, 'Send'],
    [/Pinned comment/gi, ''],
    [/@eka\.wahyu\.m\b/g, '@youssef_mohed_ragap'],
    [/@ekawahyu-project/g, '@yousef-ragap'],
    [/@ekawahyumaulidan/g, ''],
    [/Eka Wahyu Maulidan/g, NAME_TO],
    [/Eka Wahyu/g, 'Youssef'],
    [/\bMaulidan\b/g, 'Ragab'],
    [/\bEka\b/g, 'Youssef'],
    [/Universitas Brawijaya/g, 'Tanta University'],
    [/Information Technology Education/g, 'Bachelor of Laws (LL.B.)'],
    [/Faculty of Computer Science \(FILKOM UB\)/g, 'Faculty of Law'],
    [/mahasiswa Fakultas Ilmu Komputer/g, 'front-end developer']
  ];
  function translate(v) {
    var out = v;
    if (out.indexOf(NAME_FROM) >= 0) out = out.split(NAME_FROM).join(NAME_TO);
    if (out.indexOf(BIO_FROM) >= 0) out = BIO_TO;
    for (var i = 0; i < RULES.length; i++) {
      RULES[i][0].lastIndex = 0;
      out = out.replace(RULES[i][0], RULES[i][1]);
    }
    return out;
  }
  /* The Portfolio wordmark is drawn by the reference as an SVG <text> glyph that clips a
     white field, and its horizontal position is baked into a translate() measured for
     their 10-letter spelling. Renaming it to the 9-letter PORTFOLIO shortens the glyph,
     so the baked position leaves it hanging left. Keep their transform and shift only its
     x by the gap between the glyph's measured ink centre and the stage centre. */
  /* Their wordmark is 10 letters (PORTOFOLIO) and fills 85.26% of the stage width at rest,
     which is the only reason for the extra O. Ours is the correct 9-letter PORTFOLIO, so the
     glyph is scaled up until its ink covers the same share of the stage, at any width. */
  function gpRecentre(el) {
    try {
      var svg = el.ownerSVGElement;
      if (!svg || !el.getScreenCTM) return;
      var m = el.getScreenCTM();
      if (!m || !m.a) return;
      var b = el.getBBox();
      var x1 = m.a * b.x + m.c * b.y + m.e;
      var x2 = m.a * (b.x + b.width) + m.c * b.y + m.e;
      var cx = (x1 + x2) / 2;
      var r = svg.getBoundingClientRect();
      var target = r.left + r.width / 2;
      var diff = target - cx;
      if (!isFinite(diff) || Math.abs(diff) < 0.5) return;
      var tr = el.getAttribute('transform') || '';
      var mm = tr.match(/translate\(\s*(-?[\d.]+)/);
      if (!mm) return;
      var x = parseFloat(mm[1]) + diff / m.a;
      if (!isFinite(x)) return;
      el.setAttribute('transform', tr.replace(/translate\(\s*(-?[\d.]+)/, 'translate(' + x));
    } catch (e) {}
  }
  function passText(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var t;
    while ((t = walker.nextNode())) {
      var v = t.nodeValue;
      if (!v || !/[A-Za-z]/.test(v)) continue;
      var par = t.parentElement;
      if (par && par.closest && par.closest('style,script,noscript,textarea,template')) continue;
      /* the wordmark keeps the reference's own spelling and size; only its position is corrected */
      if (par && par.tagName === 'text' && par.hasAttribute && par.hasAttribute('data-gp-glyph')) continue;
      var nv = translate(v);
      if (nv === v) continue;
      t.nodeValue = nv;
    }
    if (root.querySelectorAll) {
      var gl = root.querySelectorAll('text[data-gp-glyph]');
      for (var gi = 0; gi < gl.length; gi++) gpRecentre(gl[gi]);
    }
  }
  var LINKS = [
    [/linkedin\.com\/in\/[^"']*/i, 'https://www.linkedin.com/in/youssef-ragab-209738451'],
    [/github\.com\/[^"']*/i, 'https://github.com/yousef-ragap'],
    [/instagram\.com\/[^"']*/i, 'https://www.instagram.com/youssef_mohed_ragap'],
    [/tiktok\.com\/[^"']*/i, 'https://www.instagram.com/youssef_mohed_ragap']
  ];
  function passLinks(root) {
    if (!root || !root.querySelectorAll) return;
    var as = root.querySelectorAll('a[href]');
    for (var i = 0; i < as.length; i++) {
      var h = as[i].getAttribute('href') || '';
      for (var j = 0; j < LINKS.length; j++) {
        if (LINKS[j][0].test(h)) { if (h !== LINKS[j][1]) as[i].setAttribute('href', LINKS[j][1]); break; }
      }
    }
  }
  function passAttrs(root) {
    if (!root || !root.querySelectorAll) return;
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt]');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      ['placeholder', 'aria-label', 'title', 'alt'].forEach(function (a) {
        var v = e.getAttribute(a);
        if (!v) return;
        var nv = translate(v);
        if (nv !== v) e.setAttribute(a, nv);
      });
    }
  }


  function trimEducation() {
    /* their Education list ships two rows: theirs (the vocational school) and, once the
       shim's data lands, his. Keep only the first row of the list, by position, so no
       text match can take a neighbour with it. Structure read off the live page:
       <div class=""><h4>Education</h4><div class="relative pt-2 ..."><div>[row,row]</div></div></div> */
    var a = document.getElementById('About');
    if (!a) return;
    var heads = a.querySelectorAll('h4,h3');
    for (var i = 0; i < heads.length; i++) {
      if (!/^education$/i.test((heads[i].textContent || '').trim())) continue;
      var box = heads[i].parentElement;
      if (!box) continue;
      var list = box.querySelector('div[class*="pt-2"]');
      if (!list) continue;
      var holder = (list.children.length === 1) ? list.firstElementChild : list;
      if (!holder) continue;
      var rows = [].slice.call(holder.children);
      for (var r = 1; r < rows.length; r++) rows[r].style.display = 'none';
    }
  }

  function hideTheirHistory() {
    var a = document.getElementById('About');
    if (!a) return;
    var BAD = /SMKN|WINONGAN/i;
    var els = a.querySelectorAll('span,div,h5,h4,p');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.children.length > 1) continue;
      var t = (e.textContent || '').trim();
      if (!t || t.length > 80 || !BAD.test(t)) continue;
      var row = e;
      for (var k = 0; k < 1 && row.parentElement; k++) {
        var cls = String(row.className || '');
        var next = row.parentElement;
        if (next && (next.textContent || '').length > 220) break;
        if (/exp-row|flex items-start/.test(cls)) break;
        row = next;
      }
      row.style.display = 'none';
    }
  }

  function hideLeftovers() {
    /* the bundle ships one seeded comment and a TikTok row of its owner's; his comment
       list starts empty and he has no TikTok, so both come out */
    var c = document.getElementById('Contact');
    if (!c) return;
    var as = c.querySelectorAll('a[href]');
    for (var i = 0; i < as.length; i++) {
      var t = (as[i].textContent || '');
      if (/tiktok/i.test(t) || /^\s*$/.test(t)) {
        var row = as[i].closest('a') || as[i].parentElement;
        if (row && /tiktok/i.test((row.textContent || '') + (as[i].getAttribute('href') || ''))) row.style.display = 'none';
      }
    }
    /* the seeded comment row is handled in cleanComments; do not hide the whole card
       here or the empty-but-visible comment section disappears with it */
  }
  /* Folder tiles: the Certificates and Awards counts (6 / 4) are the reference's own
     numbers baked into the bundle, not rows we serve, and the artwork inside those two
     folders is theirs as well. He has none of his own yet, so both folders are hidden
     rather than shown empty with someone else's certificates inside. */
  /* Data-driven, not a deletion: a folder shows only when its own data file has at
     least one row. Set the flag to true to force a folder back regardless of data,
     or just add a certificate / award and it returns on the next load. */
  var GF_FOLDER_FORCE_SHOW = { Certificates: false, Awards: false };
  var gfFolderRows = { Certificates: null, Awards: null };
  (function gfLoadFolderFlags() {
    var pairs = [['Certificates', 'data/certificates.json'], ['Awards', 'data/awards.json']];
    for (var i = 0; i < pairs.length; i++) {
      (function (name, url) {
        try {
          fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (rows) {
            gfFolderRows[name] = Array.isArray(rows) ? rows.length : 0;
          })['catch'](function () {});
        } catch (e) {}
      })(pairs[i][0], pairs[i][1]);
    }
  })();
  function gfGridOf(el) {
    while (el && !/grid-cols-3/.test((el.className || '').toString())) el = el.parentElement;
    return el;
  }
  function hideEmptyFolders() {
    var titles = document.querySelectorAll('.gf-title');
    var firstCell = null;
    for (var i = 0; i < titles.length; i++) {
      var t = (titles[i].textContent || '').trim();
      var card = titles[i].closest('.gf-stage') || titles[i].parentElement.parentElement.parentElement.parentElement;
      if (!card) continue;
      var root = card.parentElement;          /* the card's layout box */
      var cell = root && root.parentElement;  /* the grid cell that holds it */
      if (cell && !firstCell) firstCell = cell;
      if (t !== 'Certificates' && t !== 'Awards') continue;
      var rows = gfFolderRows[t];
      /* null = its data has not been read yet, so keep it hidden rather than flash their artwork */
      var show = GF_FOLDER_FORCE_SHOW[t] || (rows !== 0 && rows !== null);
      if (cell) {
        var want = show ? '' : 'none';
        if ((cell.style.display || '') !== want) cell.style.display = want;
      }
      if (show && card.style.display === 'none') card.style.display = '';
    }
    /* only one folder left in a multi-column row: let it span the row so it sits centred,
       and give the cells back their own columns as soon as a second folder returns */
    var grid = firstCell ? gfGridOf(firstCell) : null;
    if (!grid) return;
    var kids = [].slice.call(grid.children);
    var vis = kids.filter(function (k) { return k.offsetParent !== null; });
    for (var j = 0; j < kids.length; j++) {
      var col = (vis.length === 1 && kids[j] === vis[0]) ? '1 / -1' : '';
      if ((kids[j].style.gridColumn || '') !== col) kids[j].style.gridColumn = col;
    }
  }
  /* The Certificates and Awards tabs in the Portfolio section render the reference
     author's own documents (his name, his university) because those lists are baked
     into the bundle, not served from our data. Same rule as the folder cards: a tab
     appears only when our own data file has at least one row, so both come back the
     moment he adds a certificate or an award. Anything still pointing at a reference
     upload inside the strip is hidden as well, so none of it can surface. */
  function hideTheirDocs() {
    var btns = document.querySelectorAll('button');
    var bar = null, projectsBtn = null, solo = false;
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var t = (b.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length > 24) continue;                             /* skip the marquee letters */
      if (t === 'Projects') { projectsBtn = b; continue; }
      var name = t === 'Certificates' ? 'Certificates' : (t === 'Awards' ? 'Awards' : '');
      if (!name) continue;
      var rows = gfFolderRows[name];
      var show = GF_FOLDER_FORCE_SHOW[name] || (rows !== 0 && rows !== null);
      var want = show ? '' : 'none';
      if ((b.style.display || '') !== want) b.style.display = want;
      if (!show) { solo = true; bar = b.parentElement; }
    }
    if (bar) {
      if (getComputedStyle(bar).justifyContent !== 'center') bar.style.justifyContent = 'center';
      if (projectsBtn) {
        var w = Math.max(120, Math.round((bar.clientWidth - 4) / 3));
        if (projectsBtn.style.flexBasis !== w + 'px') projectsBtn.style.flex = '0 0 ' + w + 'px';
      }
    } else if (projectsBtn && projectsBtn.style.flexBasis) {
      projectsBtn.style.flex = '';
      if (projectsBtn.parentElement) projectsBtn.parentElement.style.justifyContent = '';
    }
    /* any card in the strip still showing a reference upload is theirs: hide it */
    var imgs = document.querySelectorAll('img[src*="uploads/"]');
    for (var k = 0; k < imgs.length; k++) {
      var card = imgs[k].closest('.group') || imgs[k].closest('a');
      if (!card) continue;
      if (!/flex items-stretch gap-5/.test((card.parentElement && card.parentElement.className) || '')) continue;
      if (card.style.display !== 'none') card.style.display = 'none';
    }
  }
  /* Contact: he asked for the comment form to sit a little lower. One modest offset,
     applied to the card that holds the 'Write a comment' heading, so the section's own
     spacing above and below it stays as the reference has it. */
  function nudgeCommentForm() {
    var heads = document.querySelectorAll('h2,h3,h4,div,span');
    for (var i = 0; i < heads.length; i++) {
      var el = heads[i];
      if (el.children.length) continue;
      var tx = (el.textContent || '').trim();
      if (tx === 'Write a comment' || tx === 'Write a Comment') {
        var card = el.parentElement;
        for (var k = 0; k < 3 && card && card.parentElement; k++) {
          if (/rounded/.test(card.className || '')) break;
          card = card.parentElement;
        }
        /* React re-renders this card and resets inline style, so re-apply every pass
           rather than guarding once */
        if (card && card.style.marginTop !== '34px') card.style.marginTop = '34px';
      }
    }
  }
  /* Comments: the reference ships one seeded comment (a pinned 'Admin' row with empty
     fields) and a count in the heading. His list starts empty, so the row is hidden and
     the heading reads 'Comments' with no number. The rows are React-owned: hide them,
     never remove them, or the app's next commit throws and unmounts the tree. */
  function cleanComments() {
    var c = document.getElementById('Contact');
    if (!c) return;
    if (!document.getElementById('y-empty-style')) {
      var st = document.createElement('style');
      st.id = 'y-empty-style';
      st.textContent = '.y-empty{min-height:220px !important}.y-empty > *{display:none !important}.y-empty::after{content:"No comments yet. Be the first to write one.";display:block;padding:2rem 0 0;color:#71717a;font-size:.875rem;line-height:1.5;}';
      document.head.appendChild(st);
    }
    var hs = c.querySelectorAll('h3');
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      if (!/^Comments?\b/.test((h.textContent || '').trim())) continue;
      var first = h.firstChild;
      if (first && first.nodeType === 3 && first.nodeValue !== 'Comments') first.nodeValue = 'Comments';
      var sp = h.querySelector('span');
      if (sp) sp.style.display = 'none';
      var box = h.parentElement && h.parentElement.parentElement;
      var list = box && box.nextElementSibling;
      if (!list) continue;
      var kids = list.children;
      for (var k = 0; k < kids.length; k++) {
        if (kids[k].style.display !== 'none') kids[k].style.display = 'none';
      }
      if (kids.length && list.className.indexOf('y-empty') < 0) list.className += ' y-empty';
    }
  }
  /* Footer credit: the bundle wraps the site owner's name in a link to the author's own
     portfolio (their vercel deployment). The visible name is rewritten to his, but the
     href still points at their project, so a click on the copyright line leaves his site.
     Strip the href and the link affordance on every pass, because React re-renders this
     node, and guard clicks in the capture phase in case a re-render puts it back between
     passes. */
  var THEIR_LINK = /ekawahyu|portofolio-eka|eka-wahyu|hology\.ub\.ac\.id|rujukcepat\.vercel\.app|risetin\.vercel\.app|luma-apps\.vercel\.app/i;
  /* his own project titles: a card that is still the reference author's default can be
     told apart from one of his before the strip's own data lands */
  var OUR_TITLES = {};
  rows('projects').then(function (rs) {
    for (var i = 0; i < rs.length; i++) {
      var t = String((rs[i] && rs[i].title) || '').trim().toLowerCase();
      if (t) OUR_TITLES[t] = 1;
    }
  }).catch(function () {});
  function killTheirLinks() {
    if (!document.getElementById('y-dead-style')) {
      var st = document.createElement('style');
      st.id = 'y-dead-style';
      st.textContent = 'a[data-y-dead],a[data-y-dead]:hover{cursor:default !important;text-decoration:none !important;color:#3f3f46 !important;}';
      document.head.appendChild(st);
    }
    var as = document.querySelectorAll('a[href]');
    for (var i = 0; i < as.length; i++) {
      var h = as[i].getAttribute('href') || '';
      if (!THEIR_LINK.test(h)) continue;
      as[i].removeAttribute('href');
      as[i].removeAttribute('target');
      as[i].setAttribute('data-y-dead', '1');
    }
    /* The project strip renders the reference author's own six cards as its default rows
       and only swaps in his when the strip's data arrives, so before that a visitor could
       see - and click - someone else's projects. Hide any card that is not his until his
       own is in its place, and strip the external links off it meanwhile. His cards keep
       their own links and stay visible. */
    var sec = document.getElementById('Portofolio');
    if (!sec) return;
    /* the card row, not the section: the section's own children are the pinned wordmark
       stage, the gallery and this row, and none of those may be touched */
    var row = null;
    var divs = sec.querySelectorAll('div');
    for (var r = 0; r < divs.length; r++) {
      var rc = String(divs[r].className || '');
      if (rc.indexOf('flex-nowrap') >= 0 && rc.indexOf('w-max') >= 0) { row = divs[r]; break; }
    }
    if (!row) return;
    var haveTitles = false;
    for (var q in OUR_TITLES) { if (Object.prototype.hasOwnProperty.call(OUR_TITLES, q)) { haveTitles = true; break; } }
    var cards = row.children;
    for (var c = 0; c < cards.length; c++) {
      var card = cards[c];
      var h3 = card.querySelector('h3');
      if (!h3) continue;                    /* not a project card: never touch it */
      var title = String(h3.textContent || '').trim().toLowerCase();
      var isOurs = !!(haveTitles && title && OUR_TITLES[title]);
      if (haveTitles) {
        var want = isOurs ? '' : 'hidden';
        if ((card.style.visibility || '') !== want) card.style.visibility = want;
      }
      var aa = card.querySelectorAll('a[href]');
      for (var j = 0; j < aa.length; j++) {
        var hh = aa[j].getAttribute('href') || '';
        if (!/^https?:/i.test(hh)) continue;
        if (isOurs) continue;
        if (!haveTitles && !THEIR_LINK.test(hh)) continue;
        aa[j].removeAttribute('href');
        aa[j].setAttribute('data-y-dead', '1');
      }
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = (t && t.closest) ? t.closest('a[href],[data-y-dead]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (a.getAttribute('data-y-dead') || THEIR_LINK.test(h)) {
      e.preventDefault();
      e.stopPropagation();
      if (h) a.removeAttribute('href');
    }
  }, true);

  /* Footer credit: his own site, his own spelling, opened in a new tab. The bundle's
     anchor points at the reference author's deployment, which killTheirLinks strips;
     this puts a real destination back on the name instead. */
  var HIS_PORTFOLIO = 'https://yousef-ragap.github.io/portfolio/';
  function footerCredit() {
    var f = document.querySelector('footer');
    if (!f) return;
    var as = f.querySelectorAll('a');
    for (var i = 0; i < as.length; i++) {
      var a = as[i];
      var t = String(a.textContent || '').replace(/\s+/g, ' ').trim();
      if (!/^(youssef|eka)/i.test(t)) continue;
      if (t !== 'Youssef Ragap') a.textContent = 'Youssef Ragap';
      if (a.getAttribute('href') !== HIS_PORTFOLIO) a.setAttribute('href', HIS_PORTFOLIO);
      if (a.getAttribute('target') !== '_blank') a.setAttribute('target', '_blank');
      if (a.getAttribute('rel') !== 'noopener noreferrer') a.setAttribute('rel', 'noopener noreferrer');
      if (a.hasAttribute('data-y-dead')) a.removeAttribute('data-y-dead');
    }
  }

  function pass() {
    try {
      if (document.title.indexOf(NAME_FROM) >= 0) document.title = document.title.split(NAME_FROM).join(NAME_TO);
      if (/Portofolio/i.test(document.title)) document.title = document.title.replace(/Portofolio/g, 'Portfolio');
      if (document.documentElement.lang === 'id') document.documentElement.lang = 'en';
      passText(document.body);
      passAttrs(document.body);
      var alts = document.querySelectorAll('img[alt="SMKN WINONGAN"]');
      for (var ai = 0; ai < alts.length; ai++) alts[ai].setAttribute('alt', '');
      passLinks(document.body);
      hideLeftovers();
      killTheirLinks();
      footerCredit();
      hideTheirHistory();
      trimEducation();
      hideEmptyFolders();
      hideTheirDocs();
      cleanComments();
      nudgeCommentForm();
    } catch (e) {}
  }
  document.addEventListener('DOMContentLoaded', pass);
  window.addEventListener('scroll', function(){ pass(); }, { passive: true });
  window.addEventListener('resize', function(){ pass(); });
  setInterval(pass, 120);
  if ('MutationObserver' in window) {
    new MutationObserver(function () { pass(); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }


  /* the project cards ask the storage API for a signed URL before they set img.src; with
     local files there is nothing to sign, so hand back the local path */
  var origFetch2 = window.fetch;
  window.fetch = function (input, init) {
    var url = (typeof input === 'string') ? input : ((input && input.url) || '');
    var m = String(url).match(/supabase\.co\/storage\/v1\/object\/(?:sign|public|authenticated)\/([^?]+)/);
    if (m) {
      var path = '/' + m[1].replace(/^[^/]+\//, '');   /* drop the bucket name */
      return Promise.resolve(new Response(JSON.stringify({ signedURL: path, signedUrl: path, publicURL: path, publicUrl: path }), {
        status: 200, headers: { 'content-type': 'application/json' }
      }));
    }
    return origFetch2.apply(this, arguments);
  };

  /* the Find Me photo and the About portrait are hard-coded to their storage bucket in
     the bundle; point any of their storage images at ours */
  var MAP = { 'profile-images': 'img/findme.jpg' };
  function fix(im) {
    var s = im.getAttribute('src') || '';
    if (s.indexOf('supabase.co/storage') < 0) return;
    var key = s.indexOf('/profile-images/') >= 0 ? 'profile-images' : null;
    im.setAttribute('src', key ? MAP[key] : 'Photo.webp');
  }
  function scan() {
    var imgs = document.images;
    for (var i = 0; i < imgs.length; i++) fix(imgs[i]);
  }
  if ('MutationObserver' in window) {
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  }
  document.addEventListener('DOMContentLoaded', scan);
  setInterval(scan, 1500);
})();

/* About portrait: the reference only reveals the Spider-Man figure under the mouse
   (a 115px radial mask that follows the pointer), so on a phone it never shows.
   Play it once as a full-figure fade when the portrait scrolls into view.
   Re-asserted every tick because the bundle re-renders this subtree. */
(function () {
  var start = null, finished = false, layer = null;
  function box() {
    var about = document.getElementById('About');
    if (!about) return null;
    var imgs = about.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].alt === 'Profile') return imgs[i].parentElement;
    }
    return null;
  }
  function tick() {
    if (finished) return;
    var b = box();
    if (!b) return;
    var r = b.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    if (start === null) {
      if (r.top < vh * 0.6 && r.bottom > vh * 0.15) start = Date.now();
      else return;
    }
    var t = Date.now() - start;
    if (t > 2500) {
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
      layer = null; finished = true; clearInterval(timer); return;
    }
    var op = t < 600 ? t / 600 : (t < 1800 ? 1 : Math.max(0, 1 - (t - 1800) / 600));
    if (!layer || !layer.parentNode || layer.parentNode !== b) {
      layer = document.createElement('div');
      layer.setAttribute('data-spider-hint', '1');
      layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:20;opacity:0;';
      var sp = document.createElement('img');
      sp.src = 'PhotoSpiderman.webp';
      sp.alt = '';
      sp.decoding = 'async';
      sp.className = 'w-full h-full object-contain object-bottom';
      layer.appendChild(sp);
      b.appendChild(layer);
    }
    layer.style.opacity = String(Math.round(op * 100) / 100);
  }
  var timer = setInterval(tick, 100);
  document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 300); });
})();

/* The reference grid puts the portrait box 41px right of the About content centre on
   desktop (box centre 841 vs content centre 800), which reads as the figure sitting
   right. Nudge the portrait content left by that amount on desktop only; the box,
   the grid and the sizes stay exactly as the reference. */
(function () {
  if (document.getElementById('gf-about-centre')) return;
  var st = document.createElement('style');
  st.id = 'gf-about-centre';
  st.textContent = '@media (min-width:1024px){#About img[alt="Profile"],#About [data-spider-hint] img,#About .cursor-none > div img{transform:translateX(-5.86%)}}';
  (document.head || document.documentElement).appendChild(st);
})();

/* ---- About: mobile spacing + Experience icon tiles ---- */
(function () {
  var st = document.getElementById('gf-about-tight');
  if (!st) {
    st = document.createElement('style');
    st.id = 'gf-about-tight';
    st.textContent = [
      '#About .gf-exp-icon{display:flex;align-items:center;justify-content:center;border:0!important}',
      '#About .gf-exp-icon svg{width:20px;height:20px;stroke:#fff;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }
  var ICONS = [
    '<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="m9.5 9-2 2 2 2"/><path d="m14.5 9 2 2-2 2"/><path d="M8.5 20.5h7"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="m17 7 5 5-5 5"/><path d="m7 17-5-5 5-5"/></svg>'
  ];
  var TONES = [
    'linear-gradient(140deg,#4ade80 0%,#16a34a 100%)',
    'linear-gradient(140deg,#60a5fa 0%,#2563eb 100%)'
  ];
  function paint() {
    var about = document.getElementById('About');
    if (!about) return;
    var h4 = null, hs = about.querySelectorAll('h4');
    for (var i = 0; i < hs.length; i++) { if (/experience/i.test(hs[i].textContent || '')) { h4 = hs[i]; break; } }
    if (!h4) return;
    var list = h4.parentElement.children[1];
    if (!list) return;
    var rows = list.children;
    for (var r = 0; r < rows.length; r++) {
      var tiles = rows[r].querySelectorAll('div[class*="rounded-xl"]');
      for (var t = 0; t < tiles.length; t++) {
        var tile = tiles[t];
        if (tile.getAttribute('data-gf-icon') === '1') continue;
        if (tile.querySelector('svg')) continue;
        tile.setAttribute('data-gf-icon', '1');
        tile.className = tile.className.replace(/bg-white\/5/g, '') + ' gf-exp-icon';
        tile.style.background = TONES[Math.min(r, TONES.length - 1)];
        tile.style.color = '#fff';
        tile.innerHTML = ICONS[Math.min(r, ICONS.length - 1)];
      }
    }
  }
  /* no tick limit: the rows are React-rendered and can arrive long after load (a phone
     that sits on the page for a minute before scrolling to About used to get the bundle's
     initials fallback because the painter had stopped) */
  setInterval(paint, 400);
  document.addEventListener('DOMContentLoaded', function () { setTimeout(paint, 400); });
  window.addEventListener('scroll', function () { paint(); }, { passive: true });
})();

/* ------------------------------------------------------------------
   Project details view.
   The reference opens each project at /project/<slug> as its own page.
   This build is a static drop, so that deep path 404s at the host.
   Same view and same look, opened in place from the Details button,
   with the slug kept in the hash so back and refresh both work.
   ------------------------------------------------------------------ */
(function () {
  var ROWS = null, CUR = null, PREV_OVERFLOW = '';

  function slugify(s) {
    return (s || '').toString().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function load() {
    if (ROWS) return Promise.resolve(ROWS);
    return fetch('data/projects.json', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (rows) { ROWS = Array.isArray(rows) ? rows : []; return ROWS; })
      .catch(function () { ROWS = []; return ROWS; });
  }
  function findBySlug(slug) {
    return load().then(function (rows) {
      for (var i = 0; i < rows.length; i++) if (slugify(rows[i].title) === slug) return rows[i];
      return null;
    });
  }

  var CSS = [
    '#gf-pv{position:fixed;inset:0;z-index:99999;background:#030014;color:#fff;overflow-y:auto;-webkit-overflow-scrolling:touch}',
    '#gf-pv .gf-wrap{max-width:1280px;margin:0 auto;padding:26px 16px 64px}',
    '@media (min-width:768px){#gf-pv .gf-wrap{padding:44px 24px 80px}}',
    '#gf-pv .gf-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:30px}',
    '#gf-pv .gf-back{position:static!important;inset:auto!important;width:auto!important;height:auto!important;display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:12px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:#fff;font-weight:600;font-size:15px;line-height:1.2;cursor:pointer;font-family:inherit}',
    '#gf-pv .gf-back:hover{background:rgba(255,255,255,.14)}',
    '#gf-pv .gf-crumb{font-size:15px;color:#a1a1aa}',
    '#gf-pv .gf-crumb b{color:#fff;font-weight:500}',
    '#gf-pv .gf-grid{display:grid;gap:28px}',
    '@media (min-width:1024px){#gf-pv .gf-grid{grid-template-columns:1fr 1fr;gap:64px;align-items:start}}',
    '#gf-pv .gf-cat{display:inline-block;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#8b8b96;margin-bottom:12px}',
    '#gf-pv h1.gf-h1{font-size:clamp(30px,5vw,54px);line-height:1.06;font-weight:700;margin:0 0 18px;letter-spacing:-.01em}',
    '#gf-pv .gf-desc{font-size:17px;line-height:1.7;color:#d4d4d8;margin:0 0 14px}',
    '@media (min-width:1024px){#gf-pv .gf-desc{font-size:19px}}',
    '#gf-pv .gf-tech{margin-top:30px}',
    '#gf-pv .gf-lbl{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:600;margin-bottom:14px}',
    '#gf-pv .gf-chips{display:flex;flex-wrap:wrap;gap:10px}',
    '#gf-pv .gf-chip{display:inline-flex;align-items:center;gap:8px;padding:9px 15px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.03);font-size:14px;color:#e4e4e7}',
    '#gf-pv .gf-visit{display:inline-flex;align-items:center;gap:10px;margin-top:28px;padding:12px 20px;border-radius:12px;background:#2c67ed;color:#fff;font-weight:600;font-size:15px;text-decoration:none;transition:background-color .2s,transform .2s}',
    '#gf-pv .gf-visit:hover{background:#1d4ed8;transform:scale(1.02)}',
    '#gf-pv .gf-shot{border-radius:18px;padding:7px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}',
    '#gf-pv .gf-shot img{display:block;width:100%;height:auto;border-radius:13px}'
  ].join('\n');

  function ensureStyle() {
    if (document.getElementById('gf-pv-style')) return;
    var s = document.createElement('style');
    s.id = 'gf-pv-style';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function close() {
    var el = document.getElementById('gf-pv');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    document.body.style.overflow = PREV_OVERFLOW;
    CUR = null;
  }

  function open(p, slug) {
    ensureStyle();
    close();
    PREV_OVERFLOW = document.body.style.overflow || '';
    var chips = (p.tech_stack || []).map(function (t) {
      return '<span class="gf-chip"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>' + t + '</span>';
    }).join('');
    var link = p.link
      ? '<a class="gf-visit" href="' + p.link + '" target="_blank" rel="noopener noreferrer">Visit live site <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg></a>'
      : '';
    var el = document.createElement('div');
    el.id = 'gf-pv';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="gf-wrap">' +
      '<div class="gf-top"><div class="gf-back" role="button" tabindex="0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>Back</div>' +
      '<div class="gf-crumb">Projects <span style="opacity:.5">›</span> <b>' + (p.title || '') + '</b></div></div>' +
      '<div class="gf-grid"><div>' +
      (p.category ? '<span class="gf-cat">' + p.category + '</span>' : '') +
      '<h1 class="gf-h1">' + (p.title || '') + '</h1>' +
      '<p class="gf-desc">' + (p.description || '') + '</p>' +
      (chips ? '<div class="gf-tech"><div class="gf-lbl"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>Technologies Used</div><div class="gf-chips">' + chips + '</div></div>' : '') +
      link +
      '</div><div class="gf-shot"><img alt="' + (p.title || '') + '" src="' + (p.image_url || '') + '"></div></div></div>';
    document.body.appendChild(el);
    document.body.style.overflow = 'hidden';
    CUR = slug;
    var back = el.querySelector('.gf-back');
    function goBack() {
      if (history.state && history.state.gfProject) history.back();
      else { history.replaceState(null, '', location.pathname + location.search); close(); }
    }
    back.addEventListener('click', goBack);
    back.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goBack(); } });
    if (location.hash !== '#/project/' + slug) history.pushState({ gfProject: slug }, '', '#/project/' + slug);
    el.scrollTop = 0;
  }

  function openFromHash() {
    var m = /^#\/project\/(.+)$/.exec(location.hash || '');
    if (!m) { if (CUR) close(); return; }
    var slug = decodeURIComponent(m[1]);
    if (slug === CUR) return;
    findBySlug(slug).then(function (p) { if (p) open(p, slug); });
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="/project/"]') : null;
    if (!a) return;
    var slug = (a.getAttribute('href') || '').replace(/^\/project\//, '').replace(/\/+$/, '');
    if (!slug) return;
    e.preventDefault();
    e.stopPropagation();
    findBySlug(slug).then(function (p) {
      if (p) open(p, slug);
      else { location.hash = '#/project/' + slug; openFromHash(); }
    });
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && CUR) {
      if (history.state && history.state.gfProject) history.back(); else { history.replaceState(null, '', location.pathname + location.search); close(); }
    }
  });

  window.addEventListener('popstate', openFromHash);
  window.addEventListener('hashchange', openFromHash);
  if (/^#\/project\//.test(location.hash || '')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openFromHash);
    else setTimeout(openFromHash, 600);
  }
/* ------------------------------------------------------------------
   Contact form destination.
   The bundle posts the visitor's message to the reference author's own formsubmit address,
   so every enquiry would land in a stranger's inbox. This is the outermost fetch/XHR
   wrapper in the file, so nothing installed before it can put the old address back.
   ------------------------------------------------------------------ */
(function () {
  var HIS_FORM = 'https://formsubmit.co/ym6307779@gmail.com';
  function rewrite(u) {
    var v = String(u || '');
    if (/formsubmit\.co\//i.test(v) && v.indexOf('ym6307779') < 0) return HIS_FORM;
    return null;
  }
  var prev = window.fetch;
  window.fetch = function (input, init) {
    var u = (typeof input === 'string') ? input : ((input && input.url) || '');
    var r = rewrite(u);
    if (r) input = r;
    return prev.call(this, input, init);
  };
  var ox = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, u) {
    var r = rewrite(u);
    return ox.call(this, m, r || u);
  };
  function fixForms() {
    var fs = document.querySelectorAll('form[action]');
    for (var i = 0; i < fs.length; i++) {
      var r = rewrite(fs[i].getAttribute('action'));
      if (r) fs[i].setAttribute('action', r);
    }
  }
  document.addEventListener('DOMContentLoaded', fixForms);
  setInterval(fixForms, 1000);
})();
/* ------------------------------------------------------------------
   Comment form.
   The reference's comment form posts to a backend this static host does not have, so every
   submit failed with a raw server error. The card and its fields stay exactly as the
   reference has them; the submit now delivers the message to his inbox through formsubmit,
   the same route the contact form uses, and reports a plain "thanks" instead of an error.
   ------------------------------------------------------------------ */
(function () {
  var TO = 'https://formsubmit.co/ym6307779@gmail.com';
  var BUSY = false;
  function fields(f) {
    var out = { name: '', comment: '', photo: null };
    var els = f.querySelectorAll('input,textarea');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.type === 'file') { if (el.files && el.files[0]) out.photo = el.files[0]; continue; }
      if (el.tagName === 'TEXTAREA') { if (!out.comment) out.comment = el.value; continue; }
      if (!out.name && el.value) out.name = el.value;
    }
    return out;
  }
  function thanks(f, ok) {
    var btn = f.querySelector('button');
    var note = f.querySelector('[data-y-thanks]');
    if (!note) {
      note = document.createElement('div');
      note.setAttribute('data-y-thanks', '1');
      note.style.cssText = 'margin:8px 0 0;font-size:14px;line-height:1.4;' + (ok ? 'color:#15803d' : 'color:#b91c1c');
      if (btn && btn.parentElement) btn.parentElement.appendChild(note);
      else f.appendChild(note);
    }
    note.textContent = ok ? 'Thanks, your comment was sent.' : 'Something went wrong. Please try again later.';
    if (btn) {
      btn.disabled = !!ok;
      btn.style.opacity = ok ? '.6' : '';
      var span = btn.querySelector('span') || btn;
      if (ok && span && span.textContent !== 'Thanks, your comment was sent.') span.textContent = 'Thanks, your comment was sent.';
    }
  }
  function send(f) {
    if (BUSY) return;
    var v = fields(f);
    if (!v.name.trim() || !v.comment.trim()) { thanks(f, false); return; }
    BUSY = true;
    var fd = new FormData();
    fd.append('name', v.name);
    fd.append('comment', v.comment);
    fd.append('_subject', 'Portfolio comment from ' + v.name);
    if (v.photo) fd.append('attachment', v.photo, v.photo.name);
    fetch(TO, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
      .then(function (r) { thanks(f, r.ok); })
      .catch(function () { thanks(f, false); })
      .then(function () { BUSY = false; });
  }
  function wire() {
    var c = document.getElementById('Contact');
    if (!c) return;
    var forms = c.querySelectorAll('form');
    for (var i = 0; i < forms.length; i++) {
      var f = forms[i];
      if (!/send comment/i.test(f.textContent || '')) continue;
      if (f.getAttribute('data-y-wired') === '1') continue;
      f.setAttribute('data-y-wired', '1');
      f.addEventListener('submit', function (ev) { ev.preventDefault(); ev.stopPropagation(); }, true);
      f.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
        if (!b) return;
        if (!/send comment|thanks/i.test(b.textContent || '')) return;
        ev.preventDefault();
        ev.stopPropagation();
        send(f);
      }, true);
    }
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(wire, 600); });
  setInterval(wire, 700);
})();
/* ------------------------------------------------------------------
   Comments.
   The reference's comment form posts to a backend this static host does not have.
   Comments now live in Supabase (project cawwkmccsefqghdreipv): an anonymous visitor may
   insert and read, and there is no update or delete policy at all. The card and its fields
   stay exactly as the reference has them; the list below it is ours, newest first.
   ------------------------------------------------------------------ */
(function () {
  var API = 'https://cawwkmccsefqghdreipv.supabase.co';
  var KEY = 'sb_publishable_Qecw882BAPu-qQmkMmauyg_kZ1JScxP';
  var HDR = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  var BUSY = false, PHOTO = null;

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ago(iso) {
    var d = (Date.now() - new Date(iso).getTime()) / 1000;
    if (isNaN(d) || d < 60) return 'just now';
    if (d < 3600) return Math.floor(d / 60) + 'm ago';
    if (d < 86400) return Math.floor(d / 3600) + 'h ago';
    return Math.floor(d / 86400) + 'd ago';
  }
  function card() {
    var c = document.getElementById('Contact');
    if (!c) return null;
    var hs = c.querySelectorAll('h3');
    for (var i = 0; i < hs.length; i++) {
      if (/^Comments?\b/.test((hs[i].textContent || '').trim())) {
        var row = hs[i].parentElement && hs[i].parentElement.parentElement;
        var cd = row ? row.parentElement : null;
        if (!cd) return null;
        return { card: cd, row: row, list: row.nextElementSibling, head: hs[i] };
      }
    }
    return null;
  }
  function host() {
    var h = document.getElementById('y-comments');
    if (h) return h;
    var k = card();
    if (!k) return null;
    if (k.list) k.list.style.display = 'none';
    h = document.createElement('div');
    h.id = 'y-comments';
    h.style.cssText = 'padding:2px 0 0';
    k.card.appendChild(h);
    return h;
  }
  function paint(rows) {
    var h = host();
    if (!h) return;
    if (!rows || !rows.length) {
      h.innerHTML = '<div style="padding:18px 0 6px;font-size:14px;color:#71717a">No comments yet. Be the first to write one.</div>';
      return;
    }
    var out = '';
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i] || {};
      var av = r.avatar_url
        ? '<img src="' + esc(r.avatar_url) + '" alt="" style="width:36px;height:36px;border-radius:9999px;object-fit:cover;flex:0 0 auto">'
        : '<div style="width:36px;height:36px;border-radius:9999px;background:#f4f4f5;color:#52525b;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;flex:0 0 auto">' + esc((r.name || '?').trim().charAt(0).toUpperCase()) + '</div>';
      out += '<div style="padding:14px 0;border-bottom:1px solid rgba(228,228,231,.8)">' +
        '<div style="display:flex;align-items:flex-start;gap:12px">' + av +
        '<div style="flex:1 1 auto;min-width:0">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
        '<span style="font-size:14px;font-weight:600;color:#18181b">' + esc(r.name) + '</span>' +
        '<span style="font-size:12px;color:#52525b;white-space:nowrap">' + ago(r.created_at) + '</span>' +
        (window.__yOwner ? '<button data-y-del="' + r.id + '" title="Delete comment" aria-label="Delete comment" style="background:none;border:0;padding:2px 0 0 8px;margin:0;cursor:pointer;color:#a1a1aa;line-height:0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button>' : '') +
        '</div>' +
        '<p style="margin:2px 0 0;font-size:14px;line-height:1.45;color:#3f3f46;word-break:break-word">' + esc(r.comment) + '</p>' +
        '</div></div></div>';
    }
    h.innerHTML = out;
  }
  function load() {
    fetch(API + '/rest/v1/comments?select=id,name,comment,avatar_url,created_at&order=created_at.desc&limit=50', { headers: HDR })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(paint)
      .catch(function () { paint([]); });
  }
  function shrink(file, cb) {
    try {
      var img = new Image(), fr = new FileReader();
      fr.onload = function () {
        img.onload = function () {
          var s = Math.min(img.width, img.height), c = document.createElement('canvas');
          c.width = c.height = 96;
          c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 96, 96);
          cb(c.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = function () { cb(null); };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    } catch (e) { cb(null); }
  }
  function note(f, text, ok) {
    var n = f.querySelector('[data-y-note]');
    if (!n) {
      n = document.createElement('div');
      n.setAttribute('data-y-note', '1');
      n.style.cssText = 'margin:8px 0 0;font-size:14px;line-height:1.4';
      var b = f.querySelector('button');
      (b && b.parentElement ? b.parentElement : f).appendChild(n);
    }
    n.style.color = ok ? '#15803d' : '#b91c1c';
    n.textContent = text;
  }
  function send(f) {
    if (BUSY) return;
    var name = '', text = '';
    var els = f.querySelectorAll('input,textarea');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.type === 'file') continue;
      if (el.tagName === 'TEXTAREA') { if (!text) text = el.value; continue; }
      if (!name && el.value) name = el.value;
    }
    name = (name || '').trim(); text = (text || '').trim();
    if (!name || !text) { note(f, 'Add your name and a comment first.', false); return; }
    BUSY = true;
    var body = { name: name.slice(0, 80), comment: text.slice(0, 2000) };
    if (PHOTO) body.avatar_url = PHOTO;
    fetch(API + '/rest/v1/comments', { method: 'POST', headers: HDR, body: JSON.stringify(body) })
      .then(function (r) {
        if (!r.ok) throw new Error('bad');
        note(f, 'Thanks, your comment was sent.', true); if (window.yStartCooldown) window.yStartCooldown('comment');
        for (var i = 0; i < els.length; i++) { if (els[i].tagName === 'TEXTAREA' || els[i].type === 'text') els[i].value = ''; }
        PHOTO = null;
        load();
      })
      .catch(function () { note(f, 'Something went wrong. Please try again later.', false); })
      .then(function () { BUSY = false; });
  }
  function wire() {
    var c = document.getElementById('Contact');
    if (!c) return;
    var forms = c.querySelectorAll('form');
    for (var i = 0; i < forms.length; i++) {
      var f = forms[i];
      if (!/send comment/i.test(f.textContent || '')) continue;
      if (f.getAttribute('data-y-wired') === '1') continue;
      f.setAttribute('data-y-wired', '1');
      f.addEventListener('submit', function (ev) { ev.preventDefault(); ev.stopPropagation(); }, true);
      f.addEventListener('change', function (ev) {
        var t = ev.target;
        if (t && t.type === 'file' && t.files && t.files[0]) shrink(t.files[0], function (d) { PHOTO = d; });
      }, true);
      f.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
        if (!b || !/send comment/i.test(b.textContent || '')) return;
        ev.preventDefault();
        ev.stopPropagation();
        send(f);
      }, true);
    }
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { wire(); load(); }, 700); });
  window.addEventListener('y-comments-refresh', function () { load(); });
  setInterval(function () { wire(); host(); }, 900);
  setInterval(load, 20000);
})();
})();

/* ------------------------------------------------------------------
   Contact form -> Supabase messages, with the sent messages listed
   under the form in the same styling as the comments list.
   ------------------------------------------------------------------ */
(function () {
  var API = 'https://cawwkmccsefqghdreipv.supabase.co';
  var KEY = 'sb_publishable_Qecw882BAPu-qQmkMmauyg_kZ1JScxP';
  var HDR = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  var BUSY = false;
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function ago(iso) {
    var t = Date.parse(iso || '');
    if (!t) return '';
    var s = Math.max(1, Math.floor((Date.now() - t) / 1000));
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    return Math.floor(s / 86400) + ' d ago';
  }
  function host(f) {
    var box = document.getElementById('y-messages');
    if (box && box.parentElement) return box;
    box = document.createElement('div');
    box.id = 'y-messages';
    box.style.cssText = 'margin-top:18px';
    var anchor = f.parentElement || f;
    anchor.appendChild(box);
    return box;
  }
  function rowHtml(r) {
    var initial = esc((r.name || '?').trim().charAt(0).toUpperCase());
    return '<div style="padding:14px 0;border-bottom:1px solid rgba(228,228,231,.8)">' +
      '<div style="display:flex;align-items:flex-start;gap:12px">' +
      '<div style="width:36px;height:36px;border-radius:9999px;background:#f4f4f5;color:#52525b;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;flex:0 0 auto">' + initial + '</div>' +
      '<div style="flex:1 1 auto;min-width:0">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
      '<span style="font-size:14px;font-weight:600;color:#18181b">' + esc(r.name) + '</span>' +
      '<span style="font-size:12px;color:#52525b;white-space:nowrap">' + ago(r.created_at) + '</span>' +
      '</div>' +
      '<p style="margin:2px 0 0;font-size:14px;line-height:1.45;color:#3f3f46;word-break:break-word">' + esc(r.message) + '</p>' +
      '</div></div></div>';
  }
  function prepend(row) {
    var f = document.querySelector('form textarea[name="message"]');
    if (!f) return;
    f = f.closest('form') || f;
    var box = host(f);
    var first = box.firstElementChild;
    if (first && /No messages yet/.test(first.textContent || '')) box.innerHTML = '';
    var tmp = document.createElement('div');
    tmp.innerHTML = rowHtml(row);
    box.insertBefore(tmp.firstChild, box.firstChild);
  }
  function paint(rows) {
    var f = document.querySelector('form textarea[name="message"]');
    if (!f) return;
    f = f.closest('form') || f;
    var box = host(f);
    if (!rows || !rows.length) {
      box.innerHTML = '<div style="padding:14px 0 4px;font-size:14px;color:#71717a">No messages yet.</div>';
      return;
    }
    var out = '';
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i] || {};
      var initial = esc((r.name || '?').trim().charAt(0).toUpperCase());
      out += '<div style="padding:14px 0;border-bottom:1px solid rgba(228,228,231,.8)">' +
        '<div style="display:flex;align-items:flex-start;gap:12px">' +
        '<div style="width:36px;height:36px;border-radius:9999px;background:#f4f4f5;color:#52525b;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;flex:0 0 auto">' + initial + '</div>' +
        '<div style="flex:1 1 auto;min-width:0">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
        '<span style="font-size:14px;font-weight:600;color:#18181b">' + esc(r.name) + '</span>' +
        '<span style="font-size:12px;color:#52525b;white-space:nowrap">' + ago(r.created_at) + '</span>' +
        '</div>' +
        '<p style="margin:2px 0 0;font-size:14px;line-height:1.45;color:#3f3f46;word-break:break-word">' + esc(r.message) + '</p>' +
        '</div></div></div>';
    }
    box.innerHTML = out;
  }
  function load() {
    /* messages are stored for the owner only; nothing is listed on the page */
  }
  function note(f, msg, ok) {
    var b = f.querySelector('button');
    var el = f.querySelector('[data-y-msg-note]');
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('data-y-msg-note', '1');
      el.style.cssText = 'margin:8px 0 0;font-size:14px;line-height:1.4;' + (ok ? 'color:#15803d' : 'color:#b91c1c');
      if (b && b.parentElement) b.parentElement.appendChild(el); else f.appendChild(el);
    }
    el.textContent = msg;
  }
  document.addEventListener('submit', function (ev) {
    var f = ev.target;
    if (!f || f.tagName !== 'FORM') return;
    var mEl = f.querySelector('textarea[name="message"]');
    var eEl = f.querySelector('input[name="email"]');
    if (!mEl || !eEl) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (window.__yLockScroll) window.__yLockScroll();
    if (BUSY) return;
    var nEl = f.querySelector('input[name="name"]');
    var name = (nEl && nEl.value || '').trim();
    var email = (eEl.value || '').trim();
    var message = (mEl.value || '').trim();
    if (!name || !message) { note(f, 'Add your name and a message first.', false); return; }
    BUSY = true;
    fetch(API + '/rest/v1/messages', {
      method: 'POST', headers: HDR,
      body: JSON.stringify({ name: name.slice(0, 80), email: email.slice(0, 120), message: message.slice(0, 2000) })
    }).then(function (r) {
      if (!r.ok) throw new Error('bad');
      if (window.__ySwal) window.__ySwal('Thanks!', 'Your message was sent successfully.'); if (window.yStartCooldown) window.yStartCooldown('msg');
      [nEl, eEl, mEl].forEach(function (el) { if (el) el.value = ''; });
      /* stored only; no list on the page */
    }).catch(function () {
      note(f, 'Something went wrong. Please try again later.', false);
    }).then(function () { BUSY = false; });
  }, true);
  /* no messages list on the page */
})();

/* ------------------------------------------------------------------
   Comment form: capture-phase submit so the bundle's own formsubmit
   post never runs, even after React swaps the form node.
   ------------------------------------------------------------------ */
(function () {
  var API = 'https://cawwkmccsefqghdreipv.supabase.co';
  var KEY = 'sb_publishable_Qecw882BAPu-qQmkMmauyg_kZ1JScxP';
  var HDR = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  var BUSY = false;
  function note(f, msg, ok) {
    var b = f.querySelector('button');
    var el = f.querySelector('[data-y-cnote]');
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('data-y-cnote', '1');
      el.style.cssText = 'margin:8px 0 0;font-size:14px;line-height:1.4;' + (ok ? 'color:#15803d' : 'color:#b91c1c');
      if (b && b.parentElement) b.parentElement.appendChild(el); else f.appendChild(el);
    }
    el.textContent = msg;
  }
  function isCommentForm(f) {
    var ta = f.querySelector('textarea');
    if (!ta) return false;
    return /comment/i.test(ta.placeholder || '') || !!f.querySelector('input[type=file]');
  }
  function handle(f) {
    if (BUSY) return;
    var ta = f.querySelector('textarea');
    var ins = f.querySelectorAll('input[type=text]');
    var name = '';
    for (var i = 0; i < ins.length; i++) {
      if (ins[i].name === 'website') continue;
      if ((ins[i].value || '').trim()) { name = ins[i].value.trim(); break; }
    }
    var comment = (ta.value || '').trim();
    if (!name || !comment) { note(f, 'Add your name and a comment first.', false); return; }
    BUSY = true;
    fetch(API + '/rest/v1/comments', {
      method: 'POST', headers: HDR,
      body: JSON.stringify({ name: name.slice(0, 80), comment: comment.slice(0, 2000) })
    }).then(function (r) {
      if (!r.ok) throw new Error('bad');
      note(f, 'Thanks, your comment was sent.', true); if (window.yStartCooldown) window.yStartCooldown('comment');
      ta.value = '';
      for (var j = 0; j < ins.length; j++) { if (ins[j].name !== 'website') ins[j].value = ''; }
      window.dispatchEvent(new Event('y-comments-refresh'));
    }).catch(function () {
      note(f, 'Something went wrong. Please try again later.', false);
    }).then(function () { BUSY = false; });
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var b = t && t.closest ? t.closest('button') : null;
    if (!b || !/send comment/i.test(b.textContent || '')) return;
    var f = b.closest('form');
    if (!f || !isCommentForm(f)) return;
    ev.preventDefault();
    ev.stopPropagation();
    handle(f);
  }, true);
  document.addEventListener('submit', function (ev) {
    var f = ev.target;
    if (!f || f.tagName !== 'FORM' || !isCommentForm(f)) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (window.__yLockScroll) window.__yLockScroll();
    if (BUSY) return;
    var ta = f.querySelector('textarea');
    var ins = f.querySelectorAll('input[type=text]');
    var name = '';
    for (var i = 0; i < ins.length; i++) {
      if (ins[i].name === 'website') continue;
      if ((ins[i].value || '').trim()) { name = ins[i].value.trim(); break; }
    }
    var comment = (ta.value || '').trim();
    if (!name || !comment) { note(f, 'Add your name and a comment first.', false); return; }
    BUSY = true;
    fetch(API + '/rest/v1/comments', {
      method: 'POST', headers: HDR,
      body: JSON.stringify({ name: name.slice(0, 80), comment: comment.slice(0, 2000) })
    }).then(function (r) {
      if (!r.ok) throw new Error('bad');
      note(f, 'Thanks, your comment was sent.', true); if (window.yStartCooldown) window.yStartCooldown('comment');
      ta.value = '';
      for (var j = 0; j < ins.length; j++) { if (ins[j].name !== 'website') ins[j].value = ''; }
      window.dispatchEvent(new Event('y-comments-refresh'));
    }).catch(function () {
      note(f, 'Something went wrong. Please try again later.', false);
    }).then(function () { BUSY = false; });
  }, true);
})();

/* ------------------------------------------------------------------
   120s cooldown after a successful send, per form, persisted so a
   reload inside the window keeps counting down.
   ------------------------------------------------------------------ */
(function () {
  var SECS = 120;
  function formFor(kind) {
    if (kind === 'msg') {
      var ta = document.querySelector('form textarea[name="message"]');
      return ta ? ta.closest('form') : null;
    }
    var forms = document.querySelectorAll('form');
    for (var i = 0; i < forms.length; i++) {
      var t = forms[i].querySelector('textarea');
      if (t && /comment/i.test(t.placeholder || '')) return forms[i];
    }
    return null;
  }
  function btnFor(kind) {
    var f = formFor(kind);
    if (!f) return null;
    var bs = f.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      if (/send message|send comment|send again|thanks/i.test(bs[i].textContent || '')) return bs[i];
    }
    return null;
  }
  function setLabel(b, txt) {
    var s = b.querySelector('span');
    if (s && s.children.length === 0) s.textContent = txt;
    else b.textContent = txt;
  }
  var mem = {};
  function getTs(kind) {
    try {
      var v = localStorage.getItem('y-cd-' + kind);
      if (v) { mem[kind] = parseInt(v, 10) || 0; }
    } catch (e) {}
    return mem[kind] || 0;
  }
  function setTs(kind, ts) {
    mem[kind] = ts;
    try { localStorage.setItem('y-cd-' + kind, String(ts)); } catch (e) {}
  }
  function left(kind) {
    var last = getTs(kind);
    return Math.ceil((last + SECS * 1000 - Date.now()) / 1000);
  }
  function tick(kind) {
    var b = btnFor(kind);
    if (!b) return;
    var n = left(kind);
    var counting = /send again in/i.test(b.textContent || '');
    if (n > 0) {
      b.disabled = true;
      b.style.opacity = '.6';
      setLabel(b, 'Send again in ' + n + 's');
    } else if (counting) {
      b.disabled = false;
      b.style.opacity = '';
      setLabel(b, kind === 'msg' ? 'Send message' : 'Send comment');
    }
  }
  window.yStartCooldown = function (kind) {
    setTs(kind, Date.now());
    tick(kind);
  };
  setInterval(function () { tick('msg'); tick('comment'); }, 1000);
  window.addEventListener('load', function () { tick('msg'); tick('comment'); });
})();

/* ------------------------------------------------------------------
   Owner mode: ?admin=<token> is remembered in localStorage; while it
   is set, each comment gets a small trash button that calls the
   del_comment RPC with the token. The token is never shipped in the
   page source; it is only what he pastes in the URL once.
   ------------------------------------------------------------------ */
(function () {
  var API = 'https://cawwkmccsefqghdreipv.supabase.co';
  var KEY = 'sb_publishable_Qecw882BAPu-qQmkMmauyg_kZ1JScxP';
  var HDR = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  var tok = null;
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('admin')) localStorage.setItem('y-owner', q.get('admin'));
    tok = localStorage.getItem('y-owner');
  } catch (e) { tok = null; }
  if (!tok) return;
  window.__yOwner = true;
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var b = t && t.closest ? t.closest('[data-y-del]') : null;
    if (!b) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (window.__yLockScroll) window.__yLockScroll();
    var id = parseInt(b.getAttribute('data-y-del'), 10);
    if (!id) return;
    b.style.opacity = '.4';
    fetch(API + '/rest/v1/rpc/del_comment', { method: 'POST', headers: HDR, body: JSON.stringify({ cid: id, tok: tok }) })
      .then(function (r) { return r.ok ? r.json() : 0; })
      .then(function () { window.dispatchEvent(new Event('y-comments-refresh')); })
      .catch(function () { b.style.opacity = ''; });
  }, true);
  setTimeout(function () { window.dispatchEvent(new Event('y-comments-refresh')); }, 1200);
})();

/* ------------------------------------------------------------------
   Keep the page still while a form submits: mobile browsers jump or
   reset the scroll when the button's form submits and the card grows.
   This pins the scroll position across the async insert and the list
   repaint, and blocks the native submit path entirely.
   ------------------------------------------------------------------ */
(function () {
  var y = null;
  function pin() {
    if (y === null) return;
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
  }
  function lock() {
    y = window.scrollY;
    requestAnimationFrame(pin);
    [80, 200, 400, 700, 1200, 1800].forEach(function (ms) { setTimeout(pin, ms); });
  }
  window.__yLockScroll = lock;
  /* handlers call window.__yLockScroll() themselves */
})();

/* ------------------------------------------------------------------
   Send confirmation for the contact form, matching the reference site:
   a centred white dialog with a green check, a bold title, a line of
   text and a blue OK button, over a dimmed backdrop.
   ------------------------------------------------------------------ */
(function () {
  window.__ySwal = function (title, text) {
    var old = document.getElementById('y-swal');
    if (old) old.parentNode.removeChild(old);
    var wrap = document.createElement('div');
    wrap.id = 'y-swal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.4);padding:16px;animation:y-fade .15s ease-out';
    var st = document.createElement('style');
    st.textContent = '@keyframes y-fade{from{opacity:0}to{opacity:1}}@keyframes y-pop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}';
    wrap.appendChild(st);
    var card = document.createElement('div');
    card.style.cssText = 'background:#fff;border-radius:5px;width:min(512px,100%);padding:0 0 20px;text-align:center;font-family:inherit;animation:y-pop .18s ease-out';
    card.innerHTML =
      '<div style="display:flex;justify-content:center;padding-top:24px">' +
        '<div style="width:80px;height:80px;border-radius:50%;border:4px solid #a5dc86;display:flex;align-items:center;justify-content:center;box-sizing:border-box">' +
          '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#a5dc86" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg>' +
        '</div>' +
      '</div>' +
      '<h2 style="margin:20px 24px 0;font-size:30px;line-height:1.2;font-weight:600;color:#545454">' + title + '</h2>' +
      '<p style="margin:14px 24px 0;font-size:18px;line-height:1.45;color:#545454">' + text + '</p>' +
      '<button type="button" id="y-swal-ok" style="margin:22px auto 0;display:inline-block;background:#2c67ed;color:#fff;border:0;border-radius:4px;padding:10px 24px;font-size:16px;font-weight:500;cursor:pointer">OK</button>';
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    var close = function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); };
    card.querySelector('#y-swal-ok').addEventListener('click', close);
    wrap.addEventListener('click', function (ev) { if (ev.target === wrap) close(); });
  };
})();
