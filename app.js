/* =============================================
   ITATS CLASSROOM — app.js
   All interactivity & animations
============================================= */

// ---- DOM refs ----
const cursor = document.getElementById('cursor');
const cursorFollow = document.getElementById('cursorFollower');
const navbar = document.getElementById('navbar');
const avatarWrap = document.getElementById('avatarWrap');
const gridViewBtn = document.getElementById('gridView');
const listViewBtn = document.getElementById('listView');
const matkulGrid = document.getElementById('matkulGrid');
const filterTabs = document.querySelectorAll('.filter-tab');
const cards = document.querySelectorAll('.matkul-card');
const notifBtn = document.getElementById('notifBtn');

// ============================================================
// 1. CUSTOM CURSOR
// ============================================================
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
});

// Follower with lerp
function animateCursor() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    cursorFollow.style.left = followerX + 'px';
    cursorFollow.style.top = followerY + 'px';
    requestAnimationFrame(animateCursor);
}
animateCursor();

// Cursor hover states
document.querySelectorAll('button, a, .matkul-card, select, .filter-tab, .stat-pill, .slot').forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(2)';
        cursorFollow.style.transform = 'translate(-50%, -50%) scale(1.4)';
        cursorFollow.style.borderColor = 'rgba(99,102,241,0.8)';
    });
    el.addEventListener('mouseleave', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(1)';
        cursorFollow.style.transform = 'translate(-50%, -50%) scale(1)';
        cursorFollow.style.borderColor = 'rgba(99,102,241,0.5)';
    });
});

// ============================================================
// 2. NAVBAR SCROLL EFFECT
// ============================================================
window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
}, { passive: true });

// ============================================================
// 3. AVATAR DROPDOWN
// ============================================================
avatarWrap.addEventListener('click', e => {
    e.stopPropagation();
    avatarWrap.classList.toggle('open');
});

document.addEventListener('click', () => {
    avatarWrap.classList.remove('open');
});

// ============================================================
// 4. VIEW TOGGLE (Grid / List)
// ============================================================
gridViewBtn.addEventListener('click', () => {
    gridViewBtn.classList.add('active');
    listViewBtn.classList.remove('active');
    matkulGrid.classList.remove('list-mode');
});

listViewBtn.addEventListener('click', () => {
    listViewBtn.classList.add('active');
    gridViewBtn.classList.remove('active');
    matkulGrid.classList.add('list-mode');
});

// ============================================================
// 5. FILTER TABS
// ============================================================
filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const filter = tab.dataset.filter;

        cards.forEach(card => {
            const type = card.dataset.type;
            if (filter === 'all' || type === filter) {
                card.classList.remove('hidden');
                // re-trigger fade
                card.classList.remove('visible');
                void card.offsetWidth;
                setTimeout(() => card.classList.add('visible'), 50);
            } else {
                card.classList.add('hidden');
                card.classList.remove('visible');
            }
        });
    });
});

// ============================================================
// 6. CARD ENTRANCE ANIMATION (IntersectionObserver)
// ============================================================
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            const card = entry.target;
            const idx = Array.from(cards).indexOf(card);
            setTimeout(() => {
                card.classList.add('visible');
            }, idx * 60);
            observer.unobserve(card);
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
});

cards.forEach(card => observer.observe(card));

// ============================================================
// 7. COUNTDOWN TIMER
// ============================================================
function updateCountdown() {
    const now = new Date();
    const target = new Date();
    target.setHours(23, 0, 0, 0);

    let diff = Math.max(0, target - now);
    const hours = Math.floor(diff / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);
    const secs = Math.floor((diff % 60_000) / 1_000);

    const el = document.getElementById('countdown');
    if (el) {
        const pad = n => String(n).padStart(2, '0');
        el.textContent = `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
    }
}
setInterval(updateCountdown, 1000);
updateCountdown();

// ============================================================
// 8. NOTIFICATION BTN — Ripple feedback
// ============================================================
notifBtn.addEventListener('click', () => {
    notifBtn.style.transform = 'scale(0.92)';
    setTimeout(() => { notifBtn.style.transform = ''; }, 150);

    // Demo: toggle badge
    const badge = notifBtn.querySelector('.notif-badge');
    if (badge) {
        badge.style.transform = 'scale(1.4)';
        setTimeout(() => { badge.style.transform = ''; }, 200);
    }
});

// ============================================================
// 9. CARD BUTTON RIPPLE
// ============================================================
document.querySelectorAll('.btn-goto').forEach(btn => {
    btn.addEventListener('click', function (e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);

        ripple.style.cssText = `
      position: absolute;
      width: ${size}px; height: ${size}px;
      border-radius: 50%;
      background: rgba(99,102,241,0.3);
      transform: translate(-50%, -50%) scale(0);
      animation: rippleAnim 0.5s ease-out forwards;
      left: ${e.clientX - rect.left}px;
      top: ${e.clientY - rect.top}px;
      pointer-events: none;
    `;

        // Add keyframes if not exists
        if (!document.querySelector('#rippleStyle')) {
            const style = document.createElement('style');
            style.id = 'rippleStyle';
            style.textContent = `
        @keyframes rippleAnim {
          to { transform: translate(-50%, -50%) scale(2.5); opacity: 0; }
        }
      `;
            document.head.appendChild(style);
        }

        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 500);
    });
});

// ============================================================
// 10. STAT PILLS — Count-up animation
// ============================================================
function countUp(el, target, duration = 1200) {
    const start = performance.now();
    const isFloat = target % 1 !== 0;
    const suffix = el.textContent.includes('%') ? '%' : '';

    function update(time) {
        const progress = Math.min((time - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        const value = eased * target;
        el.textContent = isFloat
            ? value.toFixed(1) + suffix
            : Math.floor(value) + suffix;
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

// Trigger count-up when hero is in view
const heroStats = document.querySelectorAll('.stat-num');
const heroObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            heroStats.forEach(el => {
                const raw = parseFloat(el.textContent.replace('%', ''));
                if (!isNaN(raw)) countUp(el, raw);
            });
            heroObserver.disconnect();
        }
    });
}, { threshold: 0.5 });

const heroSection = document.querySelector('.hero-section');
if (heroSection) heroObserver.observe(heroSection);

// ============================================================
// 11. FILTER SELECT — Tahun Ajaran change feedback
// ============================================================
document.getElementById('filterTahun')?.addEventListener('change', function () {
    cards.forEach((card, i) => {
        card.classList.remove('visible');
        setTimeout(() => card.classList.add('visible'), i * 50 + 100);
    });
});

// ============================================================
// 12. KEYBOARD SHORTCUTS
// ============================================================
document.addEventListener('keydown', e => {
    // G = grid view, L = list view
    if (e.key === 'g' || e.key === 'G') gridViewBtn.click();
    if (e.key === 'l' || e.key === 'L') listViewBtn.click();

    // Escape = close dropdown
    if (e.key === 'Escape') avatarWrap.classList.remove('open');
});

// ============================================================
// 13. CARD TILT EFFECT
// ============================================================
cards.forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const rx = (e.clientY - cy) / (rect.height / 2) * -5;
        const ry = (e.clientX - cx) / (rect.width / 2) * 5;

        card.style.transform = `translateY(-4px) perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        card.style.boxShadow = `
      ${-ry * 2}px ${rx * 2 + 16}px 48px rgba(0,0,0,0.35),
      0 0 0 1px rgba(255,255,255,0.06)
    `;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.boxShadow = '';
    });
});

// ============================================================
// 14. SMOOTH PAGE LOAD
// ============================================================
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.4s ease';
    requestAnimationFrame(() => {
        document.body.style.opacity = '1';
    });
});