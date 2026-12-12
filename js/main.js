'use strict';

const header = document.querySelector('.site-header');
const menuButton = header.querySelector('.menu-toggle');
const navigation = document.getElementById(menuButton.getAttribute('aria-controls'));
const compactLayout = matchMedia('(max-width: 940px)');
const navigationLinks = [...navigation.querySelectorAll('a[href^="#"]')];
const sections = navigationLinks.map(link => document.getElementById(link.hash.slice(1)));

function setMenuOpen(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.hidden = compactLayout.matches && !open;
}

function syncMenuLayout() {
    menuButton.hidden = !compactLayout.matches;
    setMenuOpen(false);
}

menuButton.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') === 'false');
});

header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuButton.focus();
    }
});

navigationLinks.forEach((link, index) => {
    link.addEventListener('click', () => {
        if (compactLayout.matches) {
            setMenuOpen(false);
            sections[index].focus({ preventScroll: true });
        }
    });
});

function updateNavigation() {
    const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
    const visibleSection = sections.findLast(section =>
        section.getBoundingClientRect().top <= innerHeight * 0.33
    );
    const activeSection = atBottom ? sections.at(-1) : (visibleSection ?? sections[0]);

    navigationLinks.forEach(link => {
        if (link.hash === '#' + activeSection.id) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

compactLayout.addEventListener('change', syncMenuLayout);
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);

header.classList.add('menu-ready');
syncMenuLayout();
updateNavigation();

const gallery = document.getElementById('solidworks-gallery');
const galleryCards = [...gallery.children];
const galleryControls = document.querySelector('.gallery-controls');
const [previousDesigns, nextDesigns] = galleryControls.querySelectorAll('button');
const galleryRange = document.querySelector('.gallery-range');
const galleryStatus = document.querySelector('.gallery-position');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function galleryPosition() {
    const step = galleryCards[1].offsetLeft - galleryCards[0].offsetLeft;
    const first = Math.round(gallery.scrollLeft / step);
    const visible = Math.max(1, Math.round(gallery.clientWidth / step));
    return { first, visible, step };
}

function updateGallery() {
    const { first, visible } = galleryPosition();
    const last = Math.min(first + visible, galleryCards.length);
    const range = visible === 1 ? 'Design ' + last : 'Designs ' + (first + 1) + '–' + last;
    const position = range + ' of ' + galleryCards.length;
    if (galleryStatus.textContent !== position) {
        galleryStatus.textContent = position;
    }
    galleryRange.max = String(galleryCards.length - visible + 1);
    galleryRange.value = String(first + 1);
    galleryRange.setAttribute('aria-valuetext', position);
    previousDesigns.setAttribute('aria-disabled', String(gallery.scrollLeft <= 1));
    nextDesigns.setAttribute('aria-disabled', String(gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 1));
}

function showDesign(index, step) {
    gallery.scrollTo({
        left: index * step,
        behavior: reducedMotion.matches ? 'instant' : 'smooth'
    });
}

[previousDesigns, nextDesigns].forEach((button, index) => {
    button.addEventListener('click', () => {
        if (button.getAttribute('aria-disabled') === 'true') return;
        const { first, visible, step } = galleryPosition();
        const direction = index === 0 ? -1 : 1;
        showDesign(first + direction * visible, step);
    });
});

gallery.addEventListener('keydown', event => {
    if (event.target !== gallery) return;
    const { first, step } = galleryPosition();
    const destinations = {
        ArrowLeft: first - 1,
        ArrowRight: first + 1,
        Home: 0,
        End: galleryCards.length - 1
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    showDesign(destinations[event.key], step);
});

gallery.addEventListener('scroll', updateGallery, { passive: true });
galleryRange.addEventListener('input', () => {
    const { step } = galleryPosition();
    gallery.scrollTo({ left: (galleryRange.valueAsNumber - 1) * step, behavior: 'instant' });
});
window.addEventListener('resize', updateGallery);
galleryControls.hidden = false;
galleryRange.hidden = false;
gallery.classList.add('has-gallery-range');
updateGallery();

const designViewer = document.getElementById('solidworks-viewer');
const designViewerTitle = document.getElementById('solidworks-viewer-title');
const designViewerImage = designViewer.querySelector('.design-viewer-image');

gallery.querySelectorAll('.design-enlarge').forEach(button => {
    button.addEventListener('click', () => {
        const detail = button.querySelector('.design-crop').cloneNode(true);
        detail.querySelector('img').loading = 'eager';
        designViewerTitle.textContent = button.closest('.portfolio-card').querySelector('h3').textContent;
        designViewerImage.replaceChildren(detail);
        designViewer.showModal();
    });
});
