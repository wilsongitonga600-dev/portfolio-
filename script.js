(() => {
  const portrait = document.querySelector('#portraitFlip');
  const flip = (e) => {
    if (e && e.target.closest && e.target.closest('a, button')) return;
    const flipped = portrait.classList.toggle('is-flipped');
    portrait.setAttribute('aria-pressed', String(flipped));
    portrait.setAttribute('aria-label', flipped ? 'Return to profile photo' : 'Flip profile photo');
  };
  if (portrait) {
    portrait.addEventListener('click', flip);
    portrait.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === portrait) { e.preventDefault(); flip(); }
    });
  }
  const themeToggle = document.querySelector('#themeToggle');
  const savedTheme = localStorage.getItem('nook-portfolio-theme');
  if (savedTheme === 'cream') document.documentElement.dataset.theme = 'cream';
  const updateThemeButton = () => {
    if (!themeToggle) return;
    const cream = document.documentElement.dataset.theme === 'cream';
    themeToggle.setAttribute('aria-label', cream ? 'Switch to dark theme' : 'Switch to cream light theme');
    themeToggle.querySelector('.theme-label').textContent = cream ? 'Dark' : 'Cream';
    themeToggle.querySelector('.theme-icon').textContent = cream ? '◐' : '☼';
  };
  if (themeToggle) {
    updateThemeButton();
    themeToggle.addEventListener('click', () => {
      const cream = document.documentElement.dataset.theme !== 'cream';
      if (cream) document.documentElement.dataset.theme = 'cream';
      else delete document.documentElement.dataset.theme;
      localStorage.setItem('nook-portfolio-theme', cream ? 'cream' : 'dark');
      updateThemeButton();
    });
  }

  // Generate downloadable CV and developer/IT resume PDFs in the browser.
  const documentButtons = document.querySelectorAll('[data-download-pdf]');
  const buildDocumentPdf = (kind) => {
    const isCv = kind === 'cv';
    const title = isCv ? 'CURRICULUM VITAE' : 'DEVELOPER & IT RESUME';
    const margin = 52, pageWidth = 595.28, pageHeight = 841.89;
    const pages = [];
    let page = [], y = 690;

    const clean = (value) => String(value)
      .replace(/[–—]/g, '-').replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"').replace(/•/g, '-')
      .replace(/[^\x20-\x7E]/g, '');
    const esc = (value) => clean(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    const addPage = () => { if (page.length) pages.push(page); page = []; y = 780; };
    const text = (value, x, top, size, font, color) => {
      page.push(color + ' rg BT /' + font + ' ' + size + ' Tf 1 0 0 1 ' + x + ' ' + top + ' Tm (' + esc(value) + ') Tj ET');
    };
    const wrap = (value, maxChars) => {
      const words = clean(value).split(/\s+/), lines = [];
      let line = '';
      words.forEach(word => {
        const next = line ? line + ' ' + word : word;
        if (next.length > maxChars && line) { lines.push(line); line = word; }
        else line = next;
      });
      if (line) lines.push(line);
      return lines;
    };
    page.push('0.14 0.14 0.16 rg 0 716 595.28 125 re f');
    text('WILSON GITONGA', margin, 800, 21, 'F2', '1 1 1');
    text(title, margin, 773, 10, 'F1', '0.88 0.85 0.86');
    text('Nairobi, Kenya  |  0746 977 600  |  wilsongitonga600@gmail.com', margin, 750, 8, 'F1', '0.88 0.85 0.86');

    const ensureSpace = (height) => { if (y - height < 55) addPage(); };
    const section = (heading, entries) => {
      ensureSpace(35); y -= 4;
      text(heading.toUpperCase(), margin, y, 10, 'F2', '0.44 0.18 0.27');
      y -= 7;
      page.push('0.85 0.81 0.83 RG 0.7 w ' + margin + ' ' + y + ' m ' + (pageWidth - margin) + ' ' + y + ' l S');
      y -= 17;
      entries.forEach(entry => {
        const item = typeof entry === 'string' ? {text:entry} : entry;
        const lines = wrap((item.bullet ? '- ' : '') + item.text, 94);
        const fontSize = item.small ? 8 : 8.6, lineGap = item.small ? 11 : 12;
        ensureSpace(lines.length * lineGap + 5);
        lines.forEach(line => { text(line, margin + (item.bullet ? 4 : 0), y, fontSize, item.bold ? 'F2' : 'F1', '0.19 0.19 0.21'); y -= lineGap; });
        y -= 3;
      });
      y -= 5;
    };

    section(isCv ? 'Professional Profile' : 'Professional Summary', [
      'Computer Science undergraduate at Machakos University with hands-on, project-based experience building web applications and working with Linux-based server environments.',
      'Familiar with JavaScript, Node.js, Express.js, PHP, HTML, CSS, SQL, PostgreSQL, SQLite, Linux/Ubuntu, Nginx, Git and GitHub.',
      'Built a shift reconciliation website while working for six months as a Shell petrol station pump attendant. Seeking junior opportunities in web/software development and IT support or Linux administration.'
    ]);
    section('Technical Skills', [
      {text:'Web development: HTML, CSS, JavaScript, PHP, Node.js and Express.js',bullet:true},
      {text:'Databases: PostgreSQL, SQLite, SQL and Supabase',bullet:true},
      {text:'Systems and infrastructure: Linux/Ubuntu, VPS administration, Nginx, reverse proxy and application hosting',bullet:true},
      {text:'Development workflow: Git and GitHub',bullet:true}
    ]);
    section('Selected Projects', [
      {text:'Shift Reconciliation Website - Created while working at Shell to support shift reconciliation. Portfolio-listed technologies: JavaScript, Supabase and SQL.',bullet:true},
      {text:'NOOK VPS MONITORING DASHBOARD - Building a lightweight self-hosted dashboard for VPS monitoring and website logs using Node.js, Linux/Ubuntu and Nginx.',bullet:true},
      {text:'Dante Auto Spares - Web application hosted on a Linux VPS, with Nginx configured as a reverse proxy to the Node.js application.',bullet:true},
      {text:'Personal Developer Portfolio - Designed and built a responsive portfolio using HTML, CSS and JavaScript.',bullet:true}
    ]);
    section('Work Experience', [
      {text:'Petrol Station Pump Attendant - Shell (6 months). Served customers, handled pump operations and shift duties, and created a shift reconciliation website during the role.',bullet:true},
      {text:'Construction Site Worker - Practical site work in a team environment.',bullet:true},
      {text:'Nature Conservancy Worker - Field-based conservation work.',bullet:true}
    ]);
    section('Education', [
      {text:'Undergraduate studies in Computer Science - Machakos University (ongoing).',bullet:true},
      {text:'Kenya Certificate of Secondary Education (KCSE) - Mweiga High School, 2019.',bullet:true}
    ]);
    section(isCv ? 'Core Competencies' : 'Strengths', [
      {text:'Customer service, communication, teamwork, honesty, cash handling, working under pressure, adaptability and willingness to learn.',bullet:true},
      {text:'Interested in practical technology, computers, electronics and design.',bullet:true}
    ]);
    section('Languages', ['English - Fluent','Swahili - Fluent']);
    section('Online Portfolio', [
      'Portfolio: https://wilsongitonga600-dev.github.io/portfolio-/',
      'GitHub: https://github.com/wilsongitonga600-dev'
    ]);
    if (page.length) pages.push(page);

    const objects = [];
    const addObject = (body) => { objects.push(body); return objects.length; };
    const catalogId = addObject('');
    const pagesId = addObject('');
    const regularId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const boldId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const pageIds = [];
    pages.forEach((commands, index) => {
      const footer = [
        '0.88 0.85 0.86 RG 0.5 w ' + margin + ' 38 m ' + (pageWidth-margin) + ' 38 l S',
        '0.45 0.44 0.45 rg BT /F1 7 Tf 1 0 0 1 ' + margin + ' 24 Tm (WILSON GITONGA  |  ' + (isCv?'CV':'DEVELOPER & IT RESUME') + ') Tj ET',
        '0.45 0.44 0.45 rg BT /F1 7 Tf 1 0 0 1 ' + (pageWidth-margin-55) + ' 24 Tm (Page ' + (index+1) + ' of ' + pages.length + ') Tj ET'
      ].join('\n');
      const stream = commands.concat([footer]).join('\n');
      const streamId = addObject('<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream');
      const pageId = addObject('<< /Type /Page /Parent ' + pagesId + ' 0 R /MediaBox [0 0 ' + pageWidth + ' ' + pageHeight + '] /Resources << /Font << /F1 ' + regularId + ' 0 R /F2 ' + boldId + ' 0 R >> >> /Contents ' + streamId + ' 0 R >>');
      pageIds.push(pageId);
    });
    objects[catalogId-1] = '<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>';
    objects[pagesId-1] = '<< /Type /Pages /Kids [' + pageIds.map(id => id + ' 0 R').join(' ') + '] /Count ' + pageIds.length + ' >>';
    let pdf = '%PDF-1.4\n', offsets = [0];
    objects.forEach((body,index) => { offsets.push(pdf.length); pdf += (index+1) + ' 0 obj\n' + body + '\nendobj\n'; });
    const xref = pdf.length;
    pdf += 'xref\n0 ' + (objects.length+1) + '\n0000000000 65535 f \n';
    offsets.slice(1).forEach(offset => { pdf += String(offset).padStart(10,'0') + ' 00000 n \n'; });
    pdf += 'trailer\n<< /Size ' + (objects.length+1) + ' /Root ' + catalogId + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    const blob = new Blob([pdf], {type:'application/pdf'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = isCv ? 'Wilson_Gitonga_CV.pdf' : 'Wilson_Gitonga_Developer_IT_Resume.pdf';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  documentButtons.forEach((button) => {
    button.addEventListener('click', () => buildDocumentPdf(button.dataset.downloadPdf));
  });

  const items = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
    }), {threshold: .12, rootMargin: '0px 0px -30px 0px'});
    items.forEach(item => observer.observe(item));
  } else items.forEach(item => item.classList.add('is-visible'));
  // Make each project card open its live project when the card background is clicked.
  // Links and buttons inside the card retain their own behaviour (including GitHub links).
  document.querySelectorAll('.project-card').forEach((card) => {
    const liveLink = card.querySelector('.project-links a[href]');
    if (!liveLink) return;

    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'link');
    card.setAttribute('aria-label', 'Open project: ' + card.querySelector('.project-title-row h3')?.textContent.trim());

    card.addEventListener('click', (event) => {
      if (event.target.closest('a, button')) return;
      window.location.assign(liveLink.href);
    });

    card.addEventListener('keydown', (event) => {
      if (event.target !== card || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      window.location.assign(liveLink.href);
    });
  });

})();