// Interactive Hero Scene Switcher
function initHeroSwitcher() {
    const layers = Array.from(document.querySelectorAll('.hero-bg-layer'));
    const buttons = Array.from(document.querySelectorAll('.scene-btn'));
    const labelEl = document.getElementById('hero-scene-label');
    if (!layers.length || !buttons.length) return;

    let activeIndex = 0;
    let timer = null;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function selectScene(index) {
        activeIndex = index % layers.length;
        layers.forEach((layer, i) => {
            layer.classList.toggle('is-active', i === activeIndex);
        });
        buttons.forEach((btn, i) => {
            const active = i === activeIndex;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
        if (labelEl) {
            labelEl.textContent = buttons[activeIndex].getAttribute('data-scene-title') || '';
        }
    }

    function startAutoCycle() {
        if (prefersReducedMotion) return;
        stopAutoCycle();
        timer = window.setInterval(() => {
            selectScene(activeIndex + 1);
        }, 7000);
    }

    function stopAutoCycle() {
        if (timer !== null) {
            window.clearInterval(timer);
            timer = null;
        }
    }

    buttons.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
            selectScene(idx);
            startAutoCycle();
        });
    });

    const hero = document.getElementById('hero');
    if (hero) {
        hero.addEventListener('mouseenter', stopAutoCycle);
        hero.addEventListener('mouseleave', startAutoCycle);
    }

    selectScene(0);
    startAutoCycle();
}

// Gallery filter tabs
function initGalleryTabs() {
    const tabs = Array.from(document.querySelectorAll('.gallery-tab'));
    const panels = Array.from(document.querySelectorAll('.gallery-panel'));
    if (!tabs.length || !panels.length) return;

    function activate(tabId) {
        tabs.forEach(tab => {
            const active = tab.getAttribute('data-tab-target') === tabId;
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', String(active));
        });
        panels.forEach(panel => {
            const active = panel.getAttribute('data-tab-panel') === tabId;
            panel.classList.toggle('is-active', active);
            panel.hidden = !active;
        });
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            activate(tab.getAttribute('data-tab-target'));
        });
    });

    activate(tabs[0].getAttribute('data-tab-target'));
}

// Fetch GitHub star counts dynamically
async function updateGitHubStars() {
    const repoElements = document.querySelectorAll('[data-repo]');

    for (const element of repoElements) {
        const repo = element.getAttribute('data-repo');
        try {
            const response = await fetch(`https://api.github.com/repos/${repo}`);
            if (response.ok) {
                const data = await response.json();
                element.textContent = data.stargazers_count.toLocaleString();
            }
        } catch (error) {
            // Keep fallback value silently
        }
    }
}

// Fetch Discord member counts dynamically
async function updateDiscordMembers() {
    const discordElements = document.querySelectorAll('[data-discord-invite]');

    for (const element of discordElements) {
        const inviteCode = element.getAttribute('data-discord-invite');
        try {
            const response = await fetch(`https://discord.com/api/v10/invites/${inviteCode}?with_counts=true`);
            if (response.ok) {
                const data = await response.json();
                const count = data.approximate_member_count;
                const formatted = count >= 1000
                    ? (count / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
                    : count.toString();
                element.textContent = `${formatted} members`;
            }
        } catch (error) {
            // Keep fallback value silently
        }
    }
}

// Mobile menu
function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
        const open = menu.classList.toggle('hidden') === false;
        toggle.setAttribute('aria-expanded', String(open));
    });

    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.add('hidden');
            toggle.setAttribute('aria-expanded', 'false');
        });
    });
}

// Lightbox viewer
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    const img = document.getElementById('lightbox-img');
    const caption = document.getElementById('lightbox-caption');
    const backdrop = document.getElementById('lightbox-backdrop');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    let group = [];
    let index = 0;

    function show(i) {
        index = (i + group.length) % group.length;
        const item = group[index];
        img.src = item.getAttribute('data-full');
        img.alt = item.getAttribute('data-caption') || '';
        caption.textContent = item.getAttribute('data-caption') || '';
        const single = group.length <= 1;
        prevBtn.style.display = single ? 'none' : '';
        nextBtn.style.display = single ? 'none' : '';
    }

    function open(item) {
        const galleryName = item.getAttribute('data-gallery');
        group = Array.from(document.querySelectorAll(`[data-gallery="${galleryName}"][data-full]`));
        show(group.indexOf(item));
        lightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
    }

    function close() {
        lightbox.classList.add('hidden');
        img.src = '';
        document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-full]').forEach(item => {
        item.addEventListener('click', () => open(item));
    });

    backdrop.addEventListener('click', close);
    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', () => show(index - 1));
    nextBtn.addEventListener('click', () => show(index + 1));

    document.addEventListener('keydown', (e) => {
        if (lightbox.classList.contains('hidden')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') show(index - 1);
        if (e.key === 'ArrowRight') show(index + 1);
    });
}

// Copy Litecoin address button
function initCopyAddress() {
    const btn = document.getElementById('copy-ltc-btn');
    const code = document.getElementById('ltc-address');
    if (!btn || !code) return;

    btn.addEventListener('click', async () => {
        const addr = code.textContent.trim();
        try {
            await navigator.clipboard.writeText(addr);
        } catch {
            const range = document.createRange();
            range.selectNodeContents(code);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
            document.execCommand('copy');
            sel.removeAllRanges();
        }
        const original = btn.textContent;
        btn.textContent = 'Copied!';
        window.setTimeout(() => {
            btn.textContent = original;
        }, 1800);
    });
}

// Scroll reveal
function initScrollReveal() {
    const sections = document.querySelectorAll('.reveal');
    if (!sections.length) return;

    if (!('IntersectionObserver' in window)) {
        sections.forEach(s => s.classList.add('revealed'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    sections.forEach(s => observer.observe(s));
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof feather !== 'undefined') {
        feather.replace();
    }

    initHeroSwitcher();
    initGalleryTabs();
    initMobileMenu();
    initLightbox();
    initCopyAddress();
    initScrollReveal();
    updateGitHubStars();
    updateDiscordMembers();
});
