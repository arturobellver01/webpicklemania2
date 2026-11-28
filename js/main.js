const TEAM_FALLBACK = [
    {
        name: 'Mamen Morales',
        city: 'Sevilla',
        style: 'Control',
        phrase: 'Constancia, juego en equipo y pasión por mejorar.',
        discountCode: 'MAMEN10',
        image: 'img/JugadorMamen.png',
        instagram: 'https://www.instagram.com/mamen28f/',
        placeholder: false
    },
    {
        name: 'Mariana Romero',
        city: 'Madrid',
        style: 'Táctico',
        phrase: 'El crecimiento viene de competir y compartir pista.',
        discountCode: 'MARIANA10',
        image: 'img/JugadorMariana.jpg',
        instagram: 'https://www.instagram.com/mariana.r.kretschmer/',
        placeholder: false
    },
    {
        name: 'Próximo jugador',
        city: 'Barcelona',
        style: 'Agresivo',
        phrase: '¿Quieres ser el próximo jugador destacado? Contáctanos para formar parte del Team Picklemania.',
        discountCode: 'TEAMNEXT',
        image: 'img/JugadorJavier.png',
        instagram: '',
        placeholder: true
    }
];

document.addEventListener('DOMContentLoaded', () => {
    const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname) || window.location.protocol === 'file:';

    const cleanUrl = (path) => {
        const [rawPath, hash = ''] = String(path || '').split('#');
        if (!rawPath) return '#';

        const normalized = rawPath === '/' ? '' : rawPath.replace(/^\/+/, '').replace(/\.html$/i, '');
        if (!normalized) return `/${hash ? `#${hash}` : ''}`;

        const localPath = normalized === 'index'
            ? '/index.html'
            : normalized.startsWith('guias/')
                ? `/${normalized}.html`
                : `/${normalized}.html`;

        const productionPath = normalized === 'index' ? '/' : `/${normalized}`;
        const resolvedPath = isLocal ? localPath : productionPath;

        return `${resolvedPath}${hash ? `#${hash}` : ''}`;
    };

    window.PicklemaniaUrl = {
        isLocal,
        cleanUrl
    };

    const topBarMessages = [
        'Designed in Spain · Envíos gratis en España y Baleares +60€',
        'Descubre la colección Black & White',
        'Built for the modern game',
        'Play Balanced',
        'El juego europeo empieza aquí'
    ];

    const header = document.querySelector('header');
    if (header) {
        let topBar = document.getElementById('site-top-bar');
        if (!topBar) {
            topBar = document.createElement('div');
            topBar.id = 'site-top-bar';
            topBar.className = 'fixed inset-x-0 top-0 z-[60] h-8 md:h-9 bg-brand-black text-white border-b border-white/10 backdrop-blur-sm transition-all duration-500 ease-out';
            topBar.innerHTML = `
          <div class="container mx-auto px-4 h-full flex items-center justify-center">
            <p id="top-bar-message" class="w-full text-[10px] md:text-[9px] font-medium uppercase tracking-[0.3em] text-white/95 text-center whitespace-nowrap truncate overflow-hidden transition-all duration-300 ease-out will-change-transform">Designed in Spain · Envíos gratis en España y Baleares +60€</p>
          </div>
        `;
            header.parentNode?.insertBefore(topBar, header);
        }

        const topBarMessage = topBar.querySelector('#top-bar-message');
        if (topBarMessage && !window.__picklemaniaTopBarRotationInit) {
            window.__picklemaniaTopBarRotationInit = true;
            if (window.__picklemaniaTopBarRotationInterval) {
                window.clearInterval(window.__picklemaniaTopBarRotationInterval);
            }
            let currentMessageIndex = 0;
            const rotateTopBarMessage = () => {
                topBarMessage.classList.add('opacity-0', 'translate-y-0.5');
                setTimeout(() => {
                    currentMessageIndex = (currentMessageIndex + 1) % topBarMessages.length;
                    topBarMessage.textContent = topBarMessages[currentMessageIndex];
                    topBarMessage.classList.remove('opacity-0', 'translate-y-0.5');
                }, 250);
            };
            window.__picklemaniaTopBarRotationInterval = window.setInterval(rotateTopBarMessage, 3500);
        }

        header.className = 'sticky top-8 md:top-9 z-50 bg-white/90 backdrop-blur-md border-b border-black/5 transition-all duration-500 ease-out';
        header.innerHTML = `
    <div class="container mx-auto px-4 h-20 flex items-center justify-between">
      <a href="${cleanUrl('index')}" class="flex items-center">
        <img src="/img/LogoPicklemania3.svg" alt="Picklemania" class="logo">
      </a>
      <nav class="hidden md:flex items-center gap-8">
        <a href="${cleanUrl('index')}" class="text-sm font-medium text-brand-gray hover:text-brand-black transition-colors">Inicio</a>
        <a href="${cleanUrl('marca')}" class="text-sm font-medium text-brand-gray hover:text-brand-black transition-colors">La Marca</a>
        <a href="${cleanUrl('coleccion')}" class="text-sm font-medium text-brand-gray hover:text-brand-black transition-colors">Colecciones</a>
        <a href="${cleanUrl('ropa-deportiva')}" class="text-sm font-semibold text-brand-black hover:text-brand-accent transition-colors">Ropa deportiva</a>
        <a href="${cleanUrl('team')}" class="text-sm font-medium text-brand-gray hover:text-brand-black transition-colors">Team</a>
        <a href="${cleanUrl('aprende')}" class="text-sm font-medium text-brand-gray hover:text-brand-black transition-colors">Aprende</a>
        <a href="${cleanUrl('donde-jugar')}" class="text-sm font-medium text-brand-gray hover:text-brand-black transition-colors">Dónde Jugar</a>
        <a href="${cleanUrl('colabora')}" class="text-sm font-medium text-brand-gray hover:text-brand-black transition-colors">Colabora</a>
        <a href="${cleanUrl('carrito')}" class="text-sm font-medium text-brand-gray hover:text-brand-black transition-colors inline-flex items-center gap-2">
          Carrito
          <span id="cart-count" class="hidden min-w-[1.35rem] h-[1.35rem] rounded-full bg-brand-black text-white text-[11px] font-bold leading-none inline-flex items-center justify-center px-1">0</span>
        </a>
        <a href="${cleanUrl('colabora#contacto')}" class="bg-brand-black text-white px-5 py-2.5 rounded-full text-sm font-bold">Contacto</a>
      </nav>
      <button id="mobile-menu-toggle" class="md:hidden p-2" aria-label="Abrir menú">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
    </div>
    <div id="mobile-menu" class="hidden md:hidden bg-white border-t border-black/5 p-4 space-y-3">
      <a href="${cleanUrl('index')}" class="block text-lg font-semibold">Inicio</a>
      <a href="${cleanUrl('marca')}" class="block text-lg font-semibold">La Marca</a>
      <a href="${cleanUrl('coleccion')}" class="block text-lg font-semibold">Colecciones</a>
      <a href="${cleanUrl('ropa-deportiva')}" class="block text-lg font-semibold">Ropa deportiva</a>
      <a href="${cleanUrl('team')}" class="block text-lg font-semibold">Team</a>
      <a href="${cleanUrl('aprende')}" class="block text-lg font-semibold">Aprende</a>
      <a href="${cleanUrl('donde-jugar')}" class="block text-lg font-semibold">Dónde Jugar</a>
      <a href="${cleanUrl('colabora')}" class="block text-lg font-semibold">Colabora</a>
      <a href="${cleanUrl('carrito')}" class="block text-lg font-semibold inline-flex items-center gap-2">
        Carrito
        <span id="cart-count-mobile" class="hidden min-w-[1.35rem] h-[1.35rem] rounded-full bg-brand-black text-white text-[11px] font-bold leading-none inline-flex items-center justify-center px-1">0</span>
      </a>
    </div>`;
    }

    const footer = document.querySelector('footer');
    if (footer) {
        footer.className = 'bg-white border-t border-black/5 pt-20 pb-10';
        footer.innerHTML = `
    <div class="container mx-auto px-4">
      <div class="grid md:grid-cols-4 gap-10 mb-12">
        <div class="space-y-4">
          <a href="${cleanUrl('index')}" class="flex items-center"><img src="/img/LogoPicklemania.svg" alt="Picklemania" class="h-8 w-auto"></a>
          <p class="text-sm text-brand-gray">Diseñado en España · Fabricado en Europa. Una marca que construye el juego con identidad y proximidad.</p>
        </div>
        <div><h4 class="font-semibold mb-4">Explorar</h4><ul class="space-y-2 text-sm text-brand-gray"><li><a href="${cleanUrl('index')}">Inicio</a></li><li><a href="${cleanUrl('marca')}">La Marca</a></li><li><a href="${cleanUrl('coleccion')}">Colecciones</a></li><li><a href="${cleanUrl('team')}">Team</a></li><li><a href="${cleanUrl('aprende')}">Aprende</a></li><li><a href="${cleanUrl('donde-jugar')}">Dónde Jugar</a></li><li><a href="${cleanUrl('colabora')}">Colabora</a></li><li><a href="${cleanUrl('carrito')}">Carrito</a></li></ul></div>
        <div><h4 class="font-semibold mb-4">Origen europeo</h4><ul class="space-y-2 text-sm text-brand-gray"><li>Diseñado en España</li><li>Fabricado en Europa / Portugal</li><li>Control de calidad cercano</li><li>Comunidad temprana</li></ul></div>
        <div id="newsletter"><h4 class="font-semibold mb-4">Newsletter</h4><p class="text-sm text-brand-gray mb-3">Sigue la evolución del juego.</p><form class="flex gap-2"><input type="email" aria-label="Email" placeholder="Tu email" class="flex-1 bg-brand-light rounded-xl px-3 py-2 text-sm"><button class="bg-brand-black text-white rounded-xl px-3 py-2 text-sm font-semibold">Unirme</button></form></div>
      </div>
      <div class="border-t border-black/5 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-brand-gray">
        <p>© Picklemania. El juego sigue.</p>
        <div class="flex gap-4"><a href="#">Privacidad</a><a href="#">Aviso legal</a><a href="${cleanUrl('colabora#contacto')}">Contacto profesional</a></div>
      </div>
    </div>`;
    }

    const yearNodes = document.querySelectorAll('[data-current-year]');
    yearNodes.forEach((n) => (n.textContent = new Date().getFullYear()));

    const menuToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
        mobileMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
        });
    }

    const updateNavbarCartBadges = () => {
        const count = window.PicklemaniaCart?.getCartCount
            ? window.PicklemaniaCart.getCartCount()
            : (() => {
                try {
                    const parsed = JSON.parse(localStorage.getItem('picklemania_cart') || '[]');
                    return Array.isArray(parsed)
                        ? parsed.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0)
                        : 0;
                } catch {
                    return 0;
                }
            })();
        const labels = [
            document.getElementById('cart-count'),
            document.getElementById('cart-count-mobile')
        ];
        labels.forEach((badge) => {
            if (!badge) return;
            badge.textContent = count > 99 ? '99+' : String(count);
            badge.classList.toggle('hidden', count === 0);
        });
    };
    updateNavbarCartBadges();
    window.addEventListener('storage', updateNavbarCartBadges);

    const progress = document.getElementById('scroll-progress');
    const setProgress = () => {
        if (!progress) return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const value = max > 0 ? (window.scrollY / max) * 100 : 0;
        progress.style.width = `${value}%`;
    };
    window.addEventListener('scroll', setProgress, { passive: true });
    setProgress();

    const revealNow = () => {
        const trigger = window.innerHeight * 0.92;
        document.querySelectorAll('.reveal').forEach((el) => {
            if (el.getBoundingClientRect().top < trigger) el.classList.add('active');
        });
    };
    window.addEventListener('scroll', revealNow, { passive: true });
    revealNow();

    const teamGrid = document.getElementById('team-grid');
    const teamData = Array.isArray(window.PICKLEMANIA_TEAM) && window.PICKLEMANIA_TEAM.length
        ? window.PICKLEMANIA_TEAM
        : TEAM_FALLBACK;

    if (teamGrid) {
    teamGrid.innerHTML = teamData.map((player) => `
        <article class="card-soft overflow-hidden reveal">
            <div class="relative aspect-[4/5]">
                <img
                    src="${player.image}"
                    alt="${player.name}"
                    class="w-full h-full object-cover"
                />
                <div class="absolute inset-x-0 bottom-0 p-6">
                    <div class="bg-black/55 backdrop-blur-sm text-white p-4 rounded-2xl w-full">
                        <p class="text-[11px] uppercase tracking-[0.18em] text-white/70">${player.city}</p>
                        <h3 class="text-2xl font-display font-black">${player.name}</h3>
                        <p class="text-sm text-white/80">${player.style}</p>
                    </div>
                </div>
            </div>
            <div class="p-8 space-y-3">
                <p class="text-brand-gray italic">“${player.phrase}”</p>
                <p class="text-sm text-brand-gray"><strong>Estilo:</strong> ${player.style}</p>
                <p class="text-sm text-brand-gray"><strong>Código personal:</strong> ${player.discountCode || 'Pendiente'}</p>
                ${player.instagram ? `<a href="${player.instagram}" target="_blank" rel="noopener noreferrer" class="inline-block text-sm font-medium underline">Instagram</a>` : ''}
                ${player.placeholder ? '<p class="text-xs text-brand-gray">Foto y perfil pendientes de actualización con material real de pista.</p>' : ''}
            </div>
        </article>
    `).join('');
        revealNow();
    }

    const articlesGrid = document.getElementById('articles-grid');
    const filters = document.getElementById('article-filters');

    const normalize = (value) => (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const renderArticles = (filter = 'all') => {
        if (!articlesGrid || !window.PICKLEMANIA_ARTICLES) return;
        const items = window.PICKLEMANIA_ARTICLES.filter((a) => filter === 'all' || normalize(a.category) === filter);
        if (!items.length) {
            articlesGrid.innerHTML = '<p class="text-brand-gray">Próximamente nuevos artículos.</p>';
            return;
        }
        articlesGrid.innerHTML = items.map((article) => `
            <article class="card-soft p-8 reveal flex flex-col h-full">
                <p class="eyebrow mb-3">${article.category}</p>
                <h3 class="text-2xl font-display font-bold leading-tight mb-3">${article.title}</h3>
                <p class="text-sm text-brand-gray mb-5">${article.description}</p>
                                <a href="${cleanUrl(article.url)}" class="brand-btn brand-btn-primary mt-auto">Leer artículo</a>
            </article>
        `).join('');
        revealNow();
    };

    if (filters) {
        const buttons = filters.querySelectorAll('button');
        buttons.forEach((btn) => btn.addEventListener('click', () => {
            buttons.forEach((b) => b.classList.remove('bg-brand-black', 'text-white'));
            btn.classList.add('bg-brand-black', 'text-white');
            renderArticles(btn.dataset.filter);
        }));
    }

    const contactForm = document.getElementById('contact-form');
if (contactForm && !contactForm.dataset.listenerAttached) {
  contactForm.dataset.listenerAttached = 'true';

  const contactStatus = document.getElementById('contact-form-status');
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const defaultButtonText = submitButton ? submitButton.textContent.trim() : 'Enviar mensaje';

  const endpoint = 'https://script.google.com/macros/s/AKfycbzsEb5LaUDRSP6UoMwC4vxWz4k2fH2hI9ZcQIg37IGTMRFMye3VzcNGN3CYa5WEJ_Fs/exec';

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    formData.append('page', window.location.href);
    formData.append('userAgent', navigator.userAgent);

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Enviando...';
    }

    if (contactStatus) {
      contactStatus.textContent = 'Enviando mensaje...';
    }

    try {
      await fetch(endpoint, {
        method: 'POST',
        body: formData
      });

      if (contactStatus) {
        contactStatus.textContent = 'Mensaje enviado correctamente. Te responderemos pronto.';
      }

      contactForm.reset();

    } catch (error) {
      console.error('Error enviando formulario:', error);

      if (contactStatus) {
        contactStatus.textContent = 'No se ha podido enviar el mensaje. Inténtalo de nuevo.';
      }

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = defaultButtonText || 'Enviar mensaje';
      }
    }
  });
}

    renderArticles();
});
