(function() {
    const navbar = document.getElementById("navbar");
    if (!navbar) return;

    // Detect if initial page is inside the 'menu' subfolder
    const initialIsInMenuDir = window.location.pathname.includes("/menu/");
    const prefix = initialIsInMenuDir ? "../" : "";

    // Convert relative stylesheet & script links in head to absolute URLs immediately on load
    // to prevent path depth resolution mismatches during SPA/PJAX navigation.
    const rootUrl = new URL(initialIsInMenuDir ? "../" : "./", window.location.href).href;
    
    const stylesLink = document.querySelector("link[href*='styles.css']");
    if (stylesLink) stylesLink.setAttribute("href", rootUrl + "styles.css");

    const mobileLink = document.querySelector("link[href*='mobile.css']");
    if (mobileLink) mobileLink.setAttribute("href", rootUrl + "mobile.css");

    // Fetch and initialize the shared header HTML content
    // Fetch and initialize the shared header HTML content
    fetch(prefix + "header/header.html")
        .then(response => {
            if (!response.ok) throw new Error("HTTP error " + response.status);
            return response.text();
        })
        .then(html => {
            navbar.innerHTML = html;
            const currentIsInMenuDir = window.location.pathname.includes("/menu/");
            updateNavbarPaths(currentIsInMenuDir);
            highlightActiveLink();
            bindHeaderEvents(currentIsInMenuDir);
        })
        .catch(err => {
            console.error("Error loading shared header:", err);
        });

    // Fetch and initialize the shared mobile footer HTML content
    fetch(rootUrl + "footer/footer.html")
        .then(response => {
            if (!response.ok) throw new Error("HTTP error " + response.status);
            return response.text();
        })
        .then(footerHtml => {
            let mobileFooter = document.getElementById("mobile-footer");
            if (!mobileFooter) {
                mobileFooter = document.createElement("div");
                mobileFooter.id = "mobile-footer";
                document.body.appendChild(mobileFooter);
            }
            mobileFooter.innerHTML = footerHtml;
            const currentIsInMenuDir = window.location.pathname.includes("/menu/");
            updateFooterPaths(currentIsInMenuDir);
            highlightActiveFooterLink();
        })
        .catch(err => {
            console.error("Error loading shared footer:", err);
        });

    // ==========================================================================
    // PJAX (Fetch + pushState) Page Transition Logic
    // ==========================================================================
    
    // Global Event Delegation for mobile submenu toggles
    document.addEventListener("click", (e) => {
        const trigger = e.target.closest(".mobile-submenu-trigger");
        if (!trigger) {
            // Clicked outside any mobile submenu trigger, close all submenus
            closeAllMobileSubmenus();
            return;
        }

        const submenu = trigger.querySelector(".mobile-submenu");
        if (!submenu) return;

        // If clicked inside the submenu itself (on a link), do not close or toggle here,
        // let the link click handler handle navigation and it will close automatically
        if (e.target.closest(".mobile-submenu")) {
            return;
        }

        e.preventDefault();
        e.stopPropagation();

        const isOpen = submenu.classList.contains("open");

        // Close all other submenus first
        closeAllMobileSubmenus();

        if (!isOpen) {
            // Open and position dynamically above the trigger button
            submenu.classList.add("open");
            trigger.classList.add("open");

            const rect = trigger.getBoundingClientRect();
            submenu.style.position = "fixed";
            submenu.style.bottom = `${window.innerHeight - rect.top + 10}px`;
            submenu.style.left = `${rect.left + rect.width / 2}px`;
            submenu.style.transform = "translate(-50%, 0)";
        }
    });

    // Close submenus on scroll
    window.addEventListener("scroll", closeAllMobileSubmenus, { passive: true });

    // Intercept clicks globally on internal links
    document.addEventListener("click", (e) => {
        const link = e.target.closest("a");
        if (!link) return;

        const href = link.getAttribute("href");
        if (!href) return;

        // Skip absolute URLs to other domains, anchors, tel/mail, target blank
        if (
            href.startsWith("http://") || 
            href.startsWith("https://") || 
            href.startsWith("#") || 
            href.startsWith("javascript:") || 
            href.startsWith("mailto:") || 
            href.startsWith("tel:") || 
            link.getAttribute("target") === "_blank"
        ) {
            return;
        }

        e.preventDefault();
        const absoluteUrl = new URL(href, window.location.href).href;
        loadPage(absoluteUrl);
    });

    // Intercept browser back/forward buttons
    window.addEventListener("popstate", () => {
        loadPage(window.location.href, false);
    });

    // Core function to load page dynamically
    function loadPage(url, pushState = true) {
        const mainElement = document.querySelector("main");
        if (!mainElement) return;

        closeAllMobileSubmenus();

        // Determine destination folder depth
        const urlObj = new URL(url, window.location.href);
        const targetPathname = urlObj.pathname;
        const isTargetInMenuDir = targetPathname.includes("/menu/");

        // 1. Fade out current main content (accelerated transition to 0.1s for snappy feel)
        mainElement.style.transition = "opacity 0.1s ease";
        mainElement.style.opacity = "0";

        const fadeStartTime = Date.now();

        // 2. Fetch the target page HTML
        fetch(url)
            .then(response => {
                if (!response.ok) throw new Error("Load failed");
                return response.text();
            })
            .then(html => {
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, "text/html");
                const newMain = doc.querySelector("main");
                const newTitle = doc.querySelector("title");

                if (!newMain) {
                    window.location.href = url;
                    return;
                }

                // Wait until at least 100ms has elapsed since fade-out start to keep transitions smooth
                const elapsed = Date.now() - fadeStartTime;
                const remainingTime = Math.max(0, 100 - elapsed);

                setTimeout(() => {
                    // 3. Clean up GSAP triggers from the previous page to avoid memory leaks
                    if (typeof ScrollTrigger !== 'undefined') {
                        ScrollTrigger.getAll().forEach(trigger => trigger.kill());
                    }

                    // 4. Remove previous custom styles
                    document.querySelectorAll(".pjax-custom-style").forEach(el => el.remove());

                    // 5. Ingest new page custom styles (only internal style blocks, avoiding font/icon CSS reloading)
                    const customStyles = doc.querySelectorAll("style");
                    customStyles.forEach(style => {
                        const clone = style.cloneNode(true);
                        clone.classList.add("pjax-custom-style");
                        document.head.appendChild(clone);
                    });

                    // 7. Update browser history & document title first to establish the correct base URL
                    if (pushState) {
                        history.pushState(null, "", url);
                    }
                    if (newTitle) {
                        document.title = newTitle.innerText;
                    }

                    // 6. Swap <main> content & attributes
                    mainElement.innerHTML = newMain.innerHTML;
                    mainElement.className = newMain.className;
                    mainElement.setAttribute("style", newMain.getAttribute("style") || "");

                    // Swap body classes & attributes
                    if (doc.body) {
                        document.body.className = doc.body.className;
                        document.body.setAttribute("style", doc.body.getAttribute("style") || "");
                    }

                    // Reset transition state on new main
                    mainElement.style.transition = "opacity 0.1s ease";
                    mainElement.style.opacity = "0";

                    // 8. Scroll to top immediately
                    window.scrollTo({ top: 0, behavior: 'instant' });

                    // 9. Recalculate navbar paths & active highlighting for the new URL
                    updateNavbarPaths(isTargetInMenuDir);
                    updateFooterPaths(isTargetInMenuDir);
                    highlightActiveLink();
                    highlightActiveFooterLink();
                    bindHeaderEvents(isTargetInMenuDir);

                    // 10. Execute the page specific script elements
                    executePageScripts(doc, isTargetInMenuDir);

                    // 11. Fade content back in
                    setTimeout(() => {
                        mainElement.style.opacity = "1";
                    }, 20);

                }, remainingTime);
            })
            .catch(err => {
                console.error("AJAX load failed, falling back:", err);
                window.location.href = url;
            });
    }

    // Adapt navbar paths depending on folder depth
    function updateNavbarPaths(isInMenuDir) {
        const links = navbar.querySelectorAll("a");
        links.forEach(link => {
            const href = link.getAttribute("href");
            if (!href) return;

            let cleanHref = href;
            if (cleanHref.startsWith("../")) {
                cleanHref = cleanHref.substring(3);
            }
            if (cleanHref.startsWith("menu/")) {
                cleanHref = cleanHref.substring(5);
            }

            if (isInMenuDir) {
                if (cleanHref === "index.html" || cleanHref === "recovered_loker.html") {
                    link.setAttribute("href", "../" + cleanHref);
                } else {
                    link.setAttribute("href", cleanHref);
                }
            } else {
                if (cleanHref === "index.html" || cleanHref === "recovered_loker.html") {
                    link.setAttribute("href", cleanHref);
                } else {
                    link.setAttribute("href", "menu/" + cleanHref);
                }
            }
        });

        // Setup logo click transition
        const logo = navbar.querySelector(".cursor-pointer.gs-reveal");
        if (logo) {
            logo.removeAttribute("onclick");
        }
    }

    // Highlight active link with underline and red accent
    function highlightActiveLink() {
        const currentPath = window.location.pathname;
        const links = navbar.querySelectorAll("a.nav-link");

        links.forEach(link => {
            const href = link.getAttribute("href");
            if (!href) return;

            const linkUrl = new URL(href, window.location.href);
            const textSpan = link.querySelector("span:first-child");
            const lineSpan = link.querySelector("span:last-child");

            if (linkUrl.pathname === currentPath) {
                if (textSpan) {
                    textSpan.classList.add("text-red-600", "dark:text-red-500");
                    textSpan.classList.remove("group-hover/nav:text-red-600", "dark:group-hover/nav:text-red-500");
                }
                if (lineSpan) {
                    lineSpan.classList.add("w-1/2");
                    lineSpan.classList.remove("w-0");
                }
            } else {
                if (textSpan) {
                    textSpan.classList.remove("text-red-600", "dark:text-red-500");
                    textSpan.classList.add("group-hover/nav:text-red-600", "dark:group-hover/nav:text-red-500");
                }
                if (lineSpan) {
                    lineSpan.classList.remove("w-1/2");
                    lineSpan.classList.add("w-0");
                }
            }
        });
    }

    // Adapt mobile footer paths depending on folder depth
    function updateFooterPaths(isInMenuDir) {
        const footer = document.getElementById("mobile-footer");
        if (!footer) return;

        const links = footer.querySelectorAll("a");
        links.forEach(link => {
            const href = link.getAttribute("href");
            if (!href) return;

            let cleanHref = href;
            if (cleanHref.startsWith("../")) {
                cleanHref = cleanHref.substring(3);
            }
            if (cleanHref.startsWith("menu/")) {
                cleanHref = cleanHref.substring(5);
            }

            if (isInMenuDir) {
                if (cleanHref === "index.html" || cleanHref === "recovered_loker.html") {
                    link.setAttribute("href", "../" + cleanHref);
                } else {
                    link.setAttribute("href", cleanHref);
                }
            } else {
                if (cleanHref === "index.html" || cleanHref === "recovered_loker.html") {
                    link.setAttribute("href", cleanHref);
                } else {
                    link.setAttribute("href", "menu/" + cleanHref);
                }
            }
        });
    }

    // Highlight active link inside the mobile footer
    function highlightActiveFooterLink() {
        const footer = document.getElementById("mobile-footer");
        if (!footer) return;

        const currentPath = window.location.pathname;

        // Reset active classes first
        footer.querySelectorAll(".active").forEach(el => el.classList.remove("active"));

        // Helper to check if URL paths match or represent parent-child mapping
        function isPathMatch(href) {
            if (!href) return false;
            try {
                // Resolve relative path to full absolute URL to make pathname matching exact
                const linkUrl = new URL(href, window.location.href);
                const path = linkUrl.pathname;

                if (path === currentPath) return true;

                // Parent subpage mapping (e.g. kesiswaan -> profil, loker -> bkk, galeri/alumni -> berita)
                if (path.includes("menu/profil.html") && currentPath.includes("menu/kesiswaan.html")) {
                    return true;
                }
                if (path.includes("menu/bkk.html") && currentPath.includes("menu/loker.html")) {
                    return true;
                }
                if (path.includes("menu/berita.html") && (currentPath.includes("menu/galeri.html") || currentPath.includes("menu/alumni.html"))) {
                    return true;
                }

                return false;
            } catch (e) {
                return false;
            }
        }

        // 1. Check simple nav links
        const navLinks = footer.querySelectorAll("a.mobile-nav-link");
        navLinks.forEach(link => {
            if (isPathMatch(link.getAttribute("href"))) {
                link.classList.add("active");
            }
        });

        // 2. Check submenu links and highlight parent trigger
        const triggers = footer.querySelectorAll(".mobile-submenu-trigger");
        triggers.forEach(trigger => {
            const subLinks = trigger.querySelectorAll(".mobile-submenu a");
            let hasActiveSubLink = false;
            subLinks.forEach(link => {
                if (isPathMatch(link.getAttribute("href"))) {
                    link.classList.add("active");
                    hasActiveSubLink = true;
                }
            });
            if (hasActiveSubLink) {
                trigger.classList.add("active");
            }
        });
    }

    // Helper to close all mobile submenus and reset chevrons
    function closeAllMobileSubmenus() {
        const footer = document.getElementById("mobile-footer");
        if (!footer) return;
        footer.querySelectorAll(".mobile-submenu.open").forEach(menu => {
            menu.classList.remove("open");
        });
        footer.querySelectorAll(".mobile-submenu-trigger.open").forEach(trigger => {
            trigger.classList.remove("open");
        });
    }

    // Bind event listeners for mobile toggle & logo clicks
    function bindHeaderEvents(isInMenuDir) {
        const mobileBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');

        if (mobileBtn && mobileMenu) {
            // Remove previous event listeners by cloning
            const newMobileBtn = mobileBtn.cloneNode(true);
            mobileBtn.parentNode.replaceChild(newMobileBtn, mobileBtn);

            newMobileBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                mobileMenu.classList.toggle('hidden');
            });

            // Close mobile menu on clicking any link inside it
            document.querySelectorAll('#mobile-menu a').forEach(link => {
                link.addEventListener('click', () => {
                    mobileMenu.classList.add('hidden');
                });
            });

            // Close mobile menu on click outside navbar
            document.addEventListener('click', (e) => {
                if (!navbar.contains(e.target)) {
                    mobileMenu.classList.add('hidden');
                }
            });
        }

        // Connect logo click with PJAX loading
        const logo = navbar.querySelector(".cursor-pointer.gs-reveal");
        if (logo) {
            logo.addEventListener("click", () => {
                const targetUrl = isInMenuDir ? "../index.html" : "index.html";
                const absoluteUrl = new URL(targetUrl, window.location.href).href;
                loadPage(absoluteUrl);
            });
        }
    }

    // Extract and run Javascript tags from dynamically fetched page
    function executePageScripts(doc, isInMenuDir) {
        const originalAddEventListener = window.addEventListener;
        const originalDocAddEventListener = document.addEventListener;

        // Force DOMContentLoaded / load listener callbacks to run immediately
        window.addEventListener = function(type, listener, options) {
            if (type === 'DOMContentLoaded' || type === 'load') {
                try { listener(); } catch(e) { console.error("Immediate load trigger error:", e); }
            } else {
                originalAddEventListener.call(window, type, listener, options);
            }
        };

        document.addEventListener = function(type, listener, options) {
            if (type === 'DOMContentLoaded' || type === 'readystatechange') {
                try { listener(); } catch(e) { console.error("Immediate DOMContentLoaded trigger error:", e); }
            } else {
                originalDocAddEventListener.call(document, type, listener, options);
            }
        };

        const scripts = doc.querySelectorAll("script");
        scripts.forEach(script => {
            const src = script.getAttribute("src");

            // Skip theme configuration scripts to prevent resetting the Tailwind CDN theme colors/engine
            if (!src && (script.text.includes("tailwind.config") || script.text.includes("colorPresets"))) {
                return;
            }

            // Skip core globally loaded frameworks
            if (src && (
                src.includes("gsap") || 
                src.includes("typed.js") || 
                src.includes("particles.min.js") || 
                src.includes("vanilla-tilt") ||
                src.includes("db.js") ||
                src.includes("header.js") ||
                src.includes("tailwind")
            )) {
                return;
            }

            // Exclude main.js execution to prevent duplicating core listeners
            if (src && src.includes("main.js")) {
                const isHome = !window.location.pathname.includes("/menu/");
                if (isHome && typeof window.initAnimations === "function") {
                    window.initAnimations();
                }
                return;
            }

            const scriptTag = document.createElement("script");
            if (src) {
                scriptTag.src = src;
                scriptTag.async = false;
                document.body.appendChild(scriptTag);
            } else {
                // Find all top-level or nested function declarations to export them to window
                const functionNames = [];
                let match;
                const functionRegex = /^\s*(?:async\s+)?function\s+([a-zA-Z0-9_]+)\s*\(/gm;
                
                functionRegex.lastIndex = 0;
                while ((match = functionRegex.exec(script.text)) !== null) {
                    functionNames.push(match[1]);
                }
                
                // Deduplicate function names
                const uniqueNames = [...new Set(functionNames)];
                
                // Generate code to safely attach functions to window
                const exportCode = uniqueNames
                    .map(name => `if (typeof ${name} !== 'undefined') window.${name} = ${name};`)
                    .join('\n');
                
                // Wrap in IIFE to protect const/let scope and avoid SyntaxErrors on re-declaration.
                // We run theme configurations (tailwind.config) safely now since we are in local IIFE scope.
                scriptTag.text = "(function(){\n" + script.text + "\n" + exportCode + "\n})();";
                document.body.appendChild(scriptTag);
            }
        });

        // Restore default events
        setTimeout(() => {
            window.addEventListener = originalAddEventListener;
            document.addEventListener = originalDocAddEventListener;
        }, 150);
    }

})();
