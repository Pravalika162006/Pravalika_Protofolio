const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');
const navLinks = navigation ? Array.from(navigation.querySelectorAll('a[href^="#"]')) : [];

const setMenuOpen = (open) => {
  if (!menuButton || !navigation) return;
  navigation.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
};

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    setMenuOpen(!navigation.classList.contains('open'));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (
      navigation.classList.contains('open') &&
      !navigation.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 720 && navigation.classList.contains('open')) {
      setMenuOpen(false);
    }
  });
}

const yearEl = document.querySelector('#year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// GPU-composited scroll progress indicator
const progress = document.querySelector('.scroll-progress');
let scrollTicking = false;

const updateProgress = () => {
  scrollTicking = false;
  if (!progress) return;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  progress.style.transform = `scaleX(${ratio})`;
};

window.addEventListener(
  'scroll',
  () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateProgress);
    }
  },
  { passive: true }
);
updateProgress();

// Active navigation link highlighting
const trackedSections = ['about', 'skills', 'work', 'journey', 'contact']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const setActiveNav = (activeId) => {
  navLinks.forEach((link) => {
    const isMatch = link.getAttribute('href') === `#${activeId}`;
    link.classList.toggle('active', isMatch);
    if (isMatch) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
};

if ('IntersectionObserver' in window && trackedSections.length > 0) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    },
    { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
  );

  trackedSections.forEach((section) => navObserver.observe(section));
}

// Staggered subtle scroll reveals
const revealGroups = [
  '.skill-grid .skill-card',
  '.project-grid .project-card',
  '.timeline .timeline-item',
  '.recognition-panel .recognition-item'
];

revealGroups.forEach((selector) => {
  document.querySelectorAll(selector).forEach((el, idx) => {
    el.style.setProperty('--reveal-delay', `${idx * 75}ms`);
  });
});

const revealTargets = document.querySelectorAll(
  '.section, .contact-section, .skill-card, .project-card, .timeline-item, .recognition-panel, .education-card'
);

revealTargets.forEach((el) => el.classList.add('reveal'));

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add('visible'));
}
