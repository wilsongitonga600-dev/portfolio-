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
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('The PDF generator could not load. Please check your internet connection and try again.');
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 18;
    const textWidth = pageWidth - margin * 2;
    let y = 18;
    const isCv = kind === 'cv';
    const title = isCv ? 'CURRICULUM VITAE' : 'DEVELOPER & IT RESUME';
    const accent = [112, 45, 70];

    doc.setFillColor(35, 35, 39);
    doc.rect(0, 0, pageWidth, 43, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(21);
    doc.text('WILSON GITONGA', margin, 19);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(224, 216, 220);
    doc.text(title, margin, 27);
    doc.setFontSize(8.5);
    doc.text('Kasarani, Nairobi, Kenya  |  0746 977 600  |  wilsongitonga600@gmail.com', margin, 35);
    y = 53;

    const ensureSpace = (height) => {
      if (y + height > pageHeight - 17) {
        doc.addPage();
        y = 20;
      }
    };
    const section = (heading, entries) => {
      ensureSpace(13);
      doc.setTextColor(...accent);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text(heading.toUpperCase(), margin, y);
      y += 2.5;
      doc.setDrawColor(218, 207, 211);
      doc.setLineWidth(0.35);
      doc.line(margin, y, pageWidth - margin, y);
      y += 6;
      entries.forEach((entry) => {
        const item = typeof entry === 'string' ? { text: entry } : entry;
        doc.setFont('helvetica', item.bold ? 'bold' : 'normal');
        doc.setFontSize(item.small ? 8.5 : 9);
        doc.setTextColor(48, 49, 53);
        const prefix = item.bullet ? '- ' : '';
        const lines = doc.splitTextToSize(prefix + item.text, textWidth - (item.bullet ? 2 : 0));
        const lineHeight = item.small ? 4 : 4.3;
        ensureSpace(lines.length * lineHeight + 2);
        doc.text(lines, margin + (item.bullet ? 1 : 0), y);
        y += lines.length * lineHeight + 2;
      });
      y += 2;
    };

    section(isCv ? 'Professional Profile' : 'Professional Summary', [
      'Computer Science undergraduate at Machakos University with hands-on, project-based experience building web applications and working with Linux-based server environments.',
      'Familiar with JavaScript, Node.js, Express.js, PHP, HTML, CSS, SQL, PostgreSQL, SQLite, Linux/Ubuntu, Nginx, Git and GitHub.',
      'Built a shift reconciliation website while working for six months as a Shell petrol station pump attendant. Seeking junior opportunities in web/software development and IT support or Linux administration.'
    ]);
    section('Technical Skills', [
      { text: 'Web development: HTML, CSS, JavaScript, PHP, Node.js and Express.js', bullet: true },
      { text: 'Databases: PostgreSQL, SQLite, SQL and Supabase', bullet: true },
      { text: 'Systems and infrastructure: Linux/Ubuntu, VPS administration, Nginx, reverse proxy and application hosting', bullet: true },
      { text: 'Development workflow: Git and GitHub', bullet: true }
    ]);
    section('Selected Projects', [
      { text: 'Shift Reconciliation Website - Created while working at Shell to support shift reconciliation. Portfolio-listed technologies: JavaScript, Supabase and SQL.', bullet: true },
      { text: 'NOOK VPS MONITORING DASHBOARD - Building a lightweight self-hosted dashboard for VPS monitoring and website logs using Node.js, Linux/Ubuntu and Nginx.', bullet: true },
      { text: 'Dante Auto Spares - Web application hosted on a Linux VPS, with Nginx configured as a reverse proxy to the Node.js application.', bullet: true },
      { text: 'Personal Developer Portfolio - Designed and built a responsive portfolio using HTML, CSS and JavaScript.', bullet: true }
    ]);
    section('Work Experience', [
      { text: 'Petrol Station Pump Attendant - Shell (6 months). Served customers, handled pump operations and shift duties, and created a shift reconciliation website during the role.', bullet: true },
      { text: 'Construction Site Worker - Practical site work in a team environment.', bullet: true },
      { text: 'Nature Conservancy Worker - Field-based conservation work.', bullet: true }
    ]);
    section('Education', [
      { text: 'Undergraduate studies in Computer Science - Machakos University (ongoing).', bullet: true },
      { text: 'Kenya Certificate of Secondary Education (KCSE) - Mweiga High School, 2019.', bullet: true }
    ]);
    section(isCv ? 'Core Competencies' : 'Strengths', [
      { text: 'Customer service, communication, teamwork, honesty, cash handling, working under pressure, adaptability and willingness to learn.', bullet: true },
      { text: 'Interested in practical technology, computers, electronics and design.', bullet: true }
    ]);
    section('Languages', [
      'English - Fluent',
      'Swahili - Fluent'
    ]);
    section('Online Portfolio', [
      'Portfolio: https://wilsongitonga600-dev.github.io/portfolio-/',
      'GitHub: https://github.com/wilsongitonga600-dev'
    ]);

    const pageCount = doc.internal.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      doc.setDrawColor(224, 218, 220);
      doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(115, 111, 115);
      doc.text('WILSON GITONGA  |  ' + (isCv ? 'CV' : 'DEVELOPER & IT RESUME'), margin, pageHeight - 7);
      doc.text('Page ' + page + ' of ' + pageCount, pageWidth - margin, pageHeight - 7, { align: 'right' });
    }
    doc.save(isCv ? 'Wilson_Gitonga_CV.pdf' : 'Wilson_Gitonga_Developer_IT_Resume.pdf');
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
})();