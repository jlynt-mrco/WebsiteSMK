// 2. Dark Mode Toggle (Disabled - Light Theme Only)
const htmlEl = document.documentElement;
htmlEl.classList.remove('dark');
localStorage.theme = 'light';

// 3. Preloader
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        setTimeout(() => {
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
                if(typeof initAnimations === 'function') initAnimations();
            }, 600);
        }, 1000);
    } else {
        if(typeof initAnimations === 'function') initAnimations();
    }
});

// 4. Mobile Menu
const mobileBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    document.querySelectorAll('#mobile-menu a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
        });
    });
}

// 5. Smooth Scroll handling for internal links
document.querySelectorAll('.nav-link, #mobile-menu a').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if(href && href.startsWith('#')) {
            e.preventDefault();
            const element = document.getElementById(href.substring(1));
            if (element) {
                const navHeight = document.getElementById('navbar') ? document.getElementById('navbar').offsetHeight : 80;
                const elementPosition = element.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - navHeight;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});
// 6. Scroll to Top Button
const scrollTopBtn = document.getElementById('scrollTopBtn');
window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
        scrollTopBtn.classList.remove('opacity-0', 'invisible');
        scrollTopBtn.classList.add('opacity-100', 'visible');
    } else {
        scrollTopBtn.classList.add('opacity-0', 'invisible');
        scrollTopBtn.classList.remove('opacity-100', 'visible');
    }
});
scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// 7. Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');

window.openLightbox = (src) => {
    lightboxImg.src = src;
    lightbox.classList.remove('hidden');
    // Small delay to allow display block to apply before changing opacity
    setTimeout(() => {
        lightbox.classList.remove('opacity-0');
        lightboxImg.classList.remove('scale-95');
        lightboxImg.classList.add('scale-100');
    }, 10);
};

window.closeLightbox = () => {
    lightbox.classList.add('opacity-0');
    lightboxImg.classList.remove('scale-100');
    lightboxImg.classList.add('scale-95');
    setTimeout(() => {
        lightbox.classList.add('hidden');
        lightboxImg.src = '';
    }, 300);
};

// Close lightbox on click outside
lightbox.addEventListener('click', (e) => {
    if(e.target === lightbox) closeLightbox();
});

// 8. Particles.js Configuration
function initParticles(isDark) {
    const color = isDark ? "#ffffff" : "#0f172a";
    if (typeof particlesJS !== 'undefined' && document.getElementById('particles-js')) {
        particlesJS("particles-js", {
            "particles": {
                "number": { "value": 60, "density": { "enable": true, "value_area": 800 } },
                "color": { "value": color },
                "shape": { "type": "circle" },
                "opacity": { "value": 0.3, "random": false },
                "size": { "value": 3, "random": true },
                "line_linked": { "enable": true, "distance": 150, "color": color, "opacity": 0.2, "width": 1 },
                "move": { "enable": true, "speed": 2, "direction": "none", "random": true, "straight": false, "out_mode": "out", "bounce": false }
            },
            "interactivity": {
                "detect_on": "canvas",
                "events": {
                    "onhover": { "enable": true, "mode": "grab" },
                    "onclick": { "enable": true, "mode": "push" },
                    "resize": true
                },
                "modes": {
                    "grab": { "distance": 200, "line_linked": { "opacity": 0.6 } },
                    "push": { "particles_nb": 3 }
                }
            },
            "retina_detect": true
        });
    }
}

function updateParticlesConfig(isDark) {
    // Re-init particles with new color
    const pJS = window.pJSDom;
    if(pJS && pJS.length > 0) {
        pJS[0].pJS.fn.vendors.destroypJS();
        window.pJSDom = [];
    }
    initParticles(isDark);
}

// Initialize animations after preloader
function initAnimations() {
    // Init Particles
    initParticles(false);

    // Init Typed.js
    if (typeof Typed !== 'undefined' && document.querySelector('#typed')) {
        new Typed('#typed', {
            strings: [
                'Generasi Digital Terbaik.', 
                'Pakar Teknologi Masa Depan.', 
                'Lulusan Siap Kerja & Wirausaha.'
            ],
            typeSpeed: 50,
            backSpeed: 30,
            backDelay: 2000,
            loop: true
        });
    }

    // GSAP ScrollTrigger setup
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        
        // Reveal animations
        const revealElements = document.querySelectorAll('.gs-reveal');
        revealElements.forEach((elem) => {
            gsap.fromTo(elem, 
                { y: 50, opacity: 0 },
                { 
                    y: 0, opacity: 1, 
                    duration: 1, 
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: elem,
                        start: "top 85%", // when top of element hits 85% of viewport
                        toggleActions: "play none none none"
                    }
                }
            );
        });


    }
}

// Program Keahlian Tabs Logic
window.switchMajorTab = (majorId) => {
    // 1. Update Buttons
    const allBtns = document.querySelectorAll('.major-tab-btn');
    allBtns.forEach(btn => {
        // Reset to inactive state (white bg, dark text)
        btn.classList.remove('bg-red-600', 'text-white', 'shadow-lg', 'shadow-red-600/30');
        btn.classList.add('bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300', 'hover:bg-slate-100', 'dark:hover:bg-slate-700', 'border', 'border-slate-200', 'dark:border-slate-700');
    });

    // Set active state for clicked button
    const activeBtn = document.getElementById('btn-' + majorId);
    if(activeBtn) {
        activeBtn.classList.add('bg-red-600', 'text-white', 'shadow-lg', 'shadow-red-600/30');
        activeBtn.classList.remove('bg-white', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-300', 'hover:bg-slate-100', 'dark:hover:bg-slate-700', 'border', 'border-slate-200', 'dark:border-slate-700');
    }

    // 2. Update Content
    const allContents = document.querySelectorAll('.major-content');
    allContents.forEach(content => {
        // Hide all
        content.classList.remove('opacity-100', 'z-10');
        content.classList.add('opacity-0', 'pointer-events-none', 'z-0');
    });

    // Show selected content
    const activeContent = document.getElementById('content-' + majorId);
    if(activeContent) {
        activeContent.classList.remove('opacity-0', 'pointer-events-none', 'z-0');
        activeContent.classList.add('opacity-100', 'z-10');
    }
};
// =========================================
// Gallery Infinite Loop Slider
// =========================================
// =========================================
// Gallery Infinite Loop Slider
// =========================================
(function initGalleryInfiniteLoop() {
    // Run after DOM is ready
    const setup = async () => {
        const container = document.getElementById('gallery-container');
        if (!container) return;

        // Expose slide function immediately so it is active even while loading data
        const itemWidth = () => container.firstElementChild ? container.firstElementChild.getBoundingClientRect().width : window.innerWidth / 6;
        window.slideGallery = (direction) => {
            const w = itemWidth();
            const scrollAmount = window.innerWidth > 1024 ? w * 3 : w;

            if (direction === 'left') {
                container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            } else {
                container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            }
        };

        const defaultAlbums = {
            "pameran-karya": {
                title: "Pameran Karya Siswa",
                images: [
                    "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1606761568499-6d2451b23c66?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1516321497487-e288fb19713f?q=80&w=800&auto=format&fit=crop"
                ]
            },
            "omni-sains": {
                title: "OMNI Sains Indonesia",
                images: [
                    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1576086213369-97a306d36557?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1518152006812-edab29b069ac?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1530210124221-d342b1235018?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1445620466293-d731999d714d?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1507413245164-6160d8298b31?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1554475901-4538ddfbccc2?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1579389083046-e3df9c2b3325?q=80&w=800&auto=format&fit=crop"
                ]
            },
            "jambore-aino": {
                title: "Jambore AINO 2025",
                images: [
                    "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1533240332313-0db49b439ad3?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1508873696983-2df519f0397e?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1501555088652-021faa106b9b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=800&auto=format&fit=crop"
                ]
            },
            "pagelaran-budaya": {
                title: "Pagelaran Kebudayaan",
                images: [
                    "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1508962914676-134849a727f0?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1484755560693-a4074577af3a?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1481886107889-be2a7de3fe67?q=80&w=800&auto=format&fit=crop"
                ]
            },
            "hut-pgri": {
                title: "HUT PGRI Ke-79",
                images: [
                    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1544535830-9df3f56fff6a?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1501290791795-1424f0576e4e?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1588072432836-e10032774350?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1510531704581-5b2870972060?q=80&w=800&auto=format&fit=crop"
                ]
            },
            "in-house-training": {
                title: "In House Training 2024",
                images: [
                    "https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1528605248644-14dd04022da1?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1542744094-2ab25be78b90?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1551836022-d5d88e9218df?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-15222071820081-009f0129c71c?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=800&auto=format&fit=crop"
                ]
            },
            "pengurus-osis": {
                title: "Pengurus Osis 2024-2025",
                images: [
                    "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1529070538774-1843cb3265df?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1556761175-b413da4baf72?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1531545514256-b1400bc00f31?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=800&auto=format&fit=crop"
                ]
            },
            "kunjungan-prakerin": {
                title: "Kunjungan Prakerin",
                images: [
                    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1581092921461-eab62e97a780?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1537462715879-360eeb61a0bc?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1563770660941-20978e870e26?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1581092335397-9583fe92d232?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1416339306562-f3d12fefd36f?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1513828742140-ccaa34f3be09?q=80&w=800&auto=format&fit=crop"
                ]
            }
        };

        let albumData = {};
        try {
            if (window.DB && typeof window.DB.load === 'function') {
                albumData = await window.DB.load('albumData', defaultAlbums);
            } else {
                albumData = defaultAlbums;
            }
        } catch(e) {
            console.error("Failed to load album data:", e);
            albumData = defaultAlbums;
        }

        const keys = Object.keys(albumData);
        if (keys.length === 0) return;

        // If there are few albums, duplicate them to ensure smooth horizontal loop scrolling
        let displayKeys = [...keys];
        while (displayKeys.length < 12) {
            displayKeys = displayKeys.concat(keys);
        }

        // Dynamically build children elements of #gallery-container
        container.innerHTML = displayKeys.map((key, idx) => {
            const album = albumData[key];
            const coverImage = album.images && album.images.length > 0 
                ? album.images[0] 
                : 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?q=80&w=800&auto=format&fit=crop';
            return `
                <div class="relative group cursor-pointer h-48 md:h-56 w-[80vw] sm:w-1/2 md:w-1/3 lg:w-1/6 shrink-0 snap-center overflow-hidden">
                    <img src="${coverImage}"
                        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        alt="${album.title}">
                    <div class="absolute inset-0 bg-slate-900/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center">
                        <a href="menu/galeri.html#${key}"
                            class="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center mb-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-lg hover:bg-red-700">
                            <i class="fas fa-link text-lg"></i>
                        </a>
                        <h4 class="text-white font-bold text-sm transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-75 text-center px-2">
                            ${album.title}
                        </h4>
                    </div>
                </div>
            `;
        }).join('');

        const items = Array.from(container.children);
        if (items.length === 0) return;

        // How many items to clone on each side (clone all for seamless feel)
        const cloneCount = items.length;

        // Clone items and append/prepend
        // Prepend: clones of the last N items (reversed)
        const prependClones = items.slice().reverse().map(item => {
            const clone = item.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            return clone;
        });
        prependClones.forEach(clone => container.insertBefore(clone, container.firstChild));

        // Append: clones of the first N items
        const appendClones = items.map(item => {
            const clone = item.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            return clone;
        });
        appendClones.forEach(clone => container.appendChild(clone));

        // Jump to the real first item (after prepended clones) without animation
        const jumpToReal = () => {
            container.style.scrollBehavior = 'auto'; // disable smooth for instant jump
            container.scrollLeft = itemWidth() * cloneCount;
            // re-enable smooth after a tick
            setTimeout(() => { container.style.scrollBehavior = ''; }, 50);
        };

        // Initial position: start at real first item
        jumpToReal();

        // On scroll end, silently reset position if we've reached clone territory
        let scrollTimer = null;
        container.addEventListener('scroll', () => {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => {
                const w = itemWidth();
                const realStart = w * cloneCount;
                const realEnd   = w * cloneCount + w * items.length;

                // If we've gone past the end clones
                if (container.scrollLeft >= realEnd - 5) {
                    container.style.scrollBehavior = 'auto';
                    container.scrollLeft = realStart + (container.scrollLeft - realEnd);
                    setTimeout(() => { container.style.scrollBehavior = ''; }, 50);
                }
                // If we've gone past the beginning clones
                if (container.scrollLeft <= realStart - w * cloneCount + 5) {
                    container.style.scrollBehavior = 'auto';
                    container.scrollLeft = realEnd - w * cloneCount + (container.scrollLeft - (realStart - w * cloneCount));
                    setTimeout(() => { container.style.scrollBehavior = ''; }, 50);
                }
            }, 80); // debounce: wait for scroll to settle
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
})();
