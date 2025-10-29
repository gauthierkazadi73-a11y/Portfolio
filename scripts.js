// Initialisation sécurisée après chargement du DOM
document.addEventListener('DOMContentLoaded', () => {
  // --------- 3D animation (Three.js) ----------
  const animEl = document.getElementById('animation3d');
  if (animEl && typeof THREE !== 'undefined') {
    // Création de la scène, caméra et renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / 300, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, 300);
    animEl.appendChild(renderer.domElement);

    // Cube simple
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshNormalMaterial();
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);

    camera.position.z = 3;

    // Animation
    function animate() {
      requestAnimationFrame(animate);
      cube.rotation.x += 0.01;
      cube.rotation.y += 0.01;
      renderer.render(scene, camera);
    }
    animate();

    // Responsive
    window.addEventListener('resize', () => {
      renderer.setSize(window.innerWidth, 300);
      camera.aspect = window.innerWidth / 300;
      camera.updateProjectionMatrix();
    });
  }

  // --------- Menu burger pour le mobile (animation) ----------
  const burgerBtn = document.getElementById('burgerBtn');
  const navbar = document.getElementById('navbar');
  if (burgerBtn && navbar) {
    // ajoute aria-controls si absent
    if (!burgerBtn.hasAttribute('aria-controls')) burgerBtn.setAttribute('aria-controls', 'navbar');
    // click handler
    burgerBtn.addEventListener('click', () => {
      navbar.classList.toggle('active');
      burgerBtn.classList.toggle('open');
      // accessibilité
      const expanded = burgerBtn.classList.contains('open');
      burgerBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      navbar.setAttribute('aria-hidden', expanded ? 'false' : 'true');
    });
    // clavier : Enter ou Space ouvre/ferme
    burgerBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        burgerBtn.click();
      }
    });
  }

  // --------- Theme toggle (dark / light) ----------
  (function setupThemeToggle() {
    const headerEl = document.querySelector('header');
    if (!headerEl) return;
    // create toggle button if not present
    if (!document.getElementById('themeToggleBtn')) {
      const btn = document.createElement('button');
      btn.id = 'themeToggleBtn';
      btn.className = 'theme-toggle-btn';
      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', 'Basculer thème sombre / clair');
      btn.textContent = '☀️';
      // insert before burger if exists, otherwise append
      const ref = headerEl.querySelector('.burger');
      if (ref) headerEl.insertBefore(btn, ref);
      else headerEl.appendChild(btn);

      const root = document.documentElement;
      function applyTheme(theme) {
        if (theme === 'light') {
          root.setAttribute('data-theme', 'light');
          btn.textContent = '🌙';
          btn.setAttribute('aria-pressed', 'true');
        } else {
          root.removeAttribute('data-theme');
          btn.textContent = '☀️';
          btn.setAttribute('aria-pressed', 'false');
        }
      }

      // read stored preference or system preference
      const stored = localStorage.getItem('theme');
      if (stored) applyTheme(stored);
      else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) applyTheme('light');

      btn.addEventListener('click', () => {
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        const next = isLight ? 'dark' : 'light';
        applyTheme(next === 'light' ? 'light' : null);
        localStorage.setItem('theme', next === 'light' ? 'light' : 'dark');
      });
    }
  })();

  // --------- Smooth scroll pour ancres ----------
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href.length > 1) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
          // fermer le menu mobile si ouvert
          if (navbar && navbar.classList.contains('active')) {
            navbar.classList.remove('active');
            if (burgerBtn) {
              burgerBtn.classList.remove('open');
              burgerBtn.setAttribute('aria-expanded', 'false');
            }
            navbar.setAttribute('aria-hidden', 'true');
          }
        }
      }
    });
  });

  // --------- Animation on-scroll (fade/slide) ----------
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('in-view');
      else entry.target.classList.remove('in-view');
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.animate-on-scroll').forEach(el => io.observe(el));

  // --------- Animation pour les projets (toggle amélioré) ----------
  window.toggleProject = function (element) {
    element.classList.toggle('active');
    const more = element.querySelector('.more');
    if (!more) return;
    if (element.classList.contains('active')) {
      more.style.display = 'block';
      const height = more.scrollHeight;
      more.style.maxHeight = '0px';
      more.style.opacity = 0;
      requestAnimationFrame(() => {
        more.style.transition = 'max-height 0.35s ease, opacity 0.35s ease';
        more.style.maxHeight = height + 'px';
        more.style.opacity = 1;
      });
    } else {
      more.style.transition = 'max-height 0.35s ease, opacity 0.35s ease';
      more.style.maxHeight = '0px';
      more.style.opacity = 0;
      setTimeout(() => { more.style.display = 'none'; }, 360);
    }
  };

  // --------- Effet machine à écrire pour le titre principal (optionnel) ----------
  const heroTitle = document.getElementById('hero-title');
  if (heroTitle) {
    const full = heroTitle.dataset.text || heroTitle.textContent;
    heroTitle.textContent = '';
    let idx = 0;
    const speed = 60;
    (function type() {
      if (idx <= full.length) {
        heroTitle.textContent = full.slice(0, idx);
        idx++;
        setTimeout(type, speed);
      }
    })();
  }

  // --------- Validation du formulaire de contact (inchangé mais dans DOMContentLoaded) ----------
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();
      const formMsg = document.getElementById('formMessage');

      // Simple validation
      if (!name || !email || !message) {
        formMsg.textContent = "Tous les champs sont requis.";
        formMsg.style.color = "red";
        return;
      }

      // Compose mailto to open user's email client with prefilled subject and body
      const to = 'gauthierkazadi73@gmail.com';
      const subject = `Contact depuis portfolio : ${name}`;
      const bodyParts = [];
      bodyParts.push(`Nom: ${name}`);
      bodyParts.push(`Email: ${email}`);
      bodyParts.push('');
      bodyParts.push(message);
      const body = bodyParts.join('\n');
      const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      // Open mail client
      window.location.href = mailto;

      // Optionally show a small confirmation message and reset form
      formMsg.textContent = "Ouverture du client mail...";
      formMsg.style.color = "green";
      this.reset();
      setTimeout(() => { formMsg.textContent = ""; }, 4000);
    });
  }

  // --------- Projects dynamic rendering + modal for design/CM ----------
  const devGrid = document.getElementById('devGrid');
  const designGrid = document.getElementById('designGrid');
  const cmGrid = document.getElementById('cmGrid');

  // Exemple de données — modifie ces tableaux pour ajouter autant de projets que tu veux
  // Projets de type site (développement web). Seuls des sites (pas d'apps de formulaire) sont listés.
  const devProjects = [
    { img: 'Medias/Portfolio.jpg', title: 'Mon Portfolio', desc: 'Site vitrine personnel, responsive et accessible.', link: 'https://www.gauthierkazadi.dev' },
    { img: 'Medias/Agency-Font.jpg', title: 'Given Agency', desc: "En cours d'entretient", link: 'https://www.givenagency.com' }
  ];

  const designProjects = [
    { img: 'Visuels/Campagne.jpg', title: 'Flyer', desc: "Affiche d'une campagne d'évangélisation" },
    { img: 'Visuels/CITATION.jpg', title: 'Flyer', desc: 'Citation de Franck KAYOMBO, Président National de RIJEC RDC' },
    { img: 'Visuels/SK F.jpg', title: 'Flyer', desc: 'Affiche publicitaire de SK BUSINESS' },
    { img: 'Visuels/hbd RICO.jpg', title: 'Flyer', desc: "Affiche d'anniversaire" },
    { img: 'Visuels/Bébé1.jpg', title: 'Flyer', desc: "Affiche d'anniversaire" },
    { img: 'Visuels/Anniversaire ANNA.jpg', title: 'Flyer', desc: "Affiche d'anniversaire" },
    { img: 'Visuels/RIJEC.jpg', title: 'Flyer', desc: 'Affiche publicitaire pour la formation chez RIJEC RDC' },
    { img: 'Visuels/Concert live.jpg', title: 'Flyer', desc: 'Affiche publicitaire pour un concert live' },
    { img: 'Visuels/Flyers deuil.jpg', title: 'Affiche', desc: 'Affiche Deuil' }
  ];

  const cmProjects = [
    { img: 'Medias/CE.png', title: 'Campagne réseaux', desc: 'Calendrier éditorial et créations visuelles.' },
    { img: 'Medias/report-ROI-1.png', title: 'Reporting mensuel', desc: 'Tableau de bord et recommandations.' }
  ];

  // Modal elements
  const modal = document.getElementById('projectModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalImage = document.getElementById('modalImage');
  const modalDesc = document.getElementById('modalDesc');
  const modalClose = modal ? modal.querySelector('.modal-close') : null;

  function openModal(item) {
    if (!modal) return;
    modalTitle.textContent = item.title || '';
    modalImage.src = item.img || '';
    modalImage.alt = item.title || 'Visuel projet';
    modalDesc.textContent = item.desc || '';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    modalImage.src = '';
  }
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  // Renderers
  function renderDev() {
    if (!devGrid) return;
    devGrid.innerHTML = '';
    devProjects.forEach(p => {
      const art = document.createElement('article');
      art.className = 'project-card';
      art.innerHTML = `
        <div class="project-preview"><img src="${p.img}" alt="${p.title}"></div>
        <div class="project-body">
          <h5>${p.title}</h5>
          <p>${p.desc}</p>
          <div class="project-actions"><a class="project-link" href="${p.link}" target="_blank" rel="noopener">${p.link.replace(/^https?:\/\//, '')}</a></div>
        </div>
      `;
      devGrid.appendChild(art);
    });
  }

  function renderDesign() {
    if (!designGrid) return;
    designGrid.innerHTML = '';
    designProjects.forEach((p, idx) => {
      const art = document.createElement('article');
      art.className = 'project-card';
      art.innerHTML = `
        <div class="project-preview"><img src="${p.img}" alt="${p.title}" data-idx="${idx}" class="clickable"></div>
        <div class="project-body">
          <h5>${p.title}</h5>
          <p>${p.desc}</p>
        </div>
      `;
      designGrid.appendChild(art);
      // click to open modal
      art.querySelector('img.clickable').addEventListener('click', () => openModal(p));
    });
  }

  function renderCM() {
    if (!cmGrid) return;
    cmGrid.innerHTML = '';
    cmProjects.forEach((p, idx) => {
      const art = document.createElement('article');
      art.className = 'project-card';
      art.innerHTML = `
        <div class="project-preview"><img src="${p.img}" alt="${p.title}" data-idx="${idx}" class="clickable"></div>
        <div class="project-body">
          <h5>${p.title}</h5>
          <p>${p.desc}</p>
        </div>
      `;
      cmGrid.appendChild(art);
      art.querySelector('img.clickable').addEventListener('click', () => openModal(p));
    });
  }

  // APIs pour ajouter des projets dynamiquement
  window.addDevProject = function (obj) { devProjects.push(obj); renderDev(); };
  window.addDesignProject = function (obj) { designProjects.push(obj); renderDesign(); };
  window.addCMProject = function (obj) { cmProjects.push(obj); renderCM(); };

  // initial render
  renderDev(); renderDesign(); renderCM();

});