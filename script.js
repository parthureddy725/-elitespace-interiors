document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. THEME TOGGLER (DARK / LIGHT MODE)
       ========================================================================== */
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;

    // Load user theme preference, default to dark-theme for luxury look
    const currentTheme = localStorage.getItem('theme') || 'dark-theme';
    body.className = currentTheme;

    themeToggleBtn.addEventListener('click', () => {
        if (body.classList.contains('dark-theme')) {
            body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('theme', 'light-theme');
        } else {
            body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('theme', 'dark-theme');
        }
    });


    /* ==========================================================================
       2. MOBILE HAMBURGER MENU & SCROLL CLOSE
       ========================================================================== */
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

    const toggleMenu = () => {
        mobileMenuBtn.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        // Prevent body scroll when menu is active
        body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : 'auto';
    };

    mobileMenuBtn.addEventListener('click', toggleMenu);

    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });


    /* ==========================================================================
       3. HEADER SCROLL STATE (SHRINK & SHADOW)
       ========================================================================== */
    const header = document.getElementById('header');
    
    const checkHeaderScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', checkHeaderScroll);
    checkHeaderScroll(); // Trigger check on load


    /* ==========================================================================
       4. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .fade-in');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active-reveal');
                // Once it has revealed, we don't need to observe it again
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px' // Trigger slightly before element is fully in view
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });


    /* ==========================================================================
       5. PORTFOLIO FILTER & LAYOUT SWITCH
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from previous buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                // Add scale-out animation, then toggle display
                item.style.transform = 'scale(0.8)';
                item.style.opacity = '0';
                
                setTimeout(() => {
                    if (filterValue === 'all' || category === filterValue) {
                        item.classList.remove('hide');
                        setTimeout(() => {
                            item.style.transform = 'scale(1)';
                            item.style.opacity = '1';
                        }, 50);
                    } else {
                        item.classList.add('hide');
                    }
                }, 300);
            });
        });
    });


    /* ==========================================================================
       6. LIGHTBOX INTERACTION (PORTFOLIO GALLERY VIEW)
       ========================================================================== */
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.querySelector('.lightbox-close');

    portfolioItems.forEach(item => {
        item.addEventListener('click', () => {
            const img = item.querySelector('.portfolio-img');
            const title = item.querySelector('.project-title').textContent;
            const category = item.querySelector('.project-cat').textContent;

            lightbox.style.display = 'block';
            lightboxImg.src = img.src;
            lightboxCaption.textContent = `${category} — ${title}`;
            body.style.overflow = 'hidden'; // Stop background scrolling
        });
    });

    const closeLightbox = () => {
        lightbox.style.display = 'none';
        body.style.overflow = 'auto'; // Restore background scrolling
    };

    lightboxClose.addEventListener('click', closeLightbox);
    
    // Close lightbox on clicking outside the image
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Close lightbox on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.style.display === 'block') {
            closeLightbox();
        }
    });


    /* ==========================================================================
       7. ACTIVE NAVIGATION LINK ON SCROLL
       ========================================================================== */
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    const checkActiveSection = () => {
        let currentSectionId = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            // Determine active section (header height offset of 100px)
            if (window.scrollY >= (sectionTop - 150)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', checkActiveSection);


    /* ==========================================================================
       8. STATS COUNTER ANIMAION (RUNS ONCE)
       ========================================================================== */
    const statsSection = document.querySelector('.about-stats');
    const statCounters = document.querySelectorAll('.stat-count, .exp-num');
    let countersStarted = false;

    const runCounters = () => {
        statCounters.forEach(counter => {
            const updateCount = () => {
                const target = parseInt(counter.getAttribute('data-target'));
                const count = parseInt(counter.innerText);
                
                // Speed adjustment based on target size
                const speed = target > 100 ? 100 : 30; 
                const increment = Math.ceil(target / speed);

                if (count < target) {
                    counter.innerText = count + increment > target ? target : count + increment;
                    setTimeout(updateCount, 25);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersStarted) {
                runCounters();
                countersStarted = true;
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    if (statsSection) {
        statsObserver.observe(statsSection);
    }


    /* ==========================================================================
       9. PRICING SELECTION SYSTEM (SCROLLS & SELECTS FORM PLAN)
       ========================================================================== */
    const selectPlanButtons = document.querySelectorAll('.select-plan-btn');
    const formPlanSelect = document.getElementById('form-plan');

    selectPlanButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const planName = btn.getAttribute('data-plan');
            
            // Map plan display names to options values
            if (planName === 'Essential Suite') {
                formPlanSelect.value = 'essential';
            } else if (planName === 'Signature Residence') {
                formPlanSelect.value = 'signature';
            } else if (planName === 'Imperial Estate') {
                formPlanSelect.value = 'imperial';
            }
            
            // Focus select label correctly
            formPlanSelect.dispatchEvent(new Event('change'));
        });
    });


    /* ==========================================================================
       10. CONTACT FORM SUBMISSION FEEDBACK
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const submitBtn = contactForm.querySelector('.btn-submit');
    const submitText = submitBtn.querySelector('span');
    const loader = submitBtn.querySelector('.loader');
    const formStatus = document.getElementById('form-status');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Prevent standard page load action
        
        // UI Visual states
        submitText.style.display = 'none';
        loader.style.display = 'block';
        submitBtn.disabled = true;
        
        // Hide previous status messages
        formStatus.classList.remove('success', 'error');
        formStatus.style.display = 'none';

        // Get values
        const clientName = document.getElementById('form-name').value;

        // Simulate API dispatch latency
        setTimeout(() => {
            // Restore buttons
            loader.style.display = 'none';
            submitText.style.display = 'inline-flex';
            submitBtn.disabled = false;

            // Simple validation success trigger simulation
            formStatus.classList.add('success');
            formStatus.innerText = `Thank you, ${clientName}! Your luxury consultation has been booked successfully. Our chief architect will call you shortly.`;
            
            // Reset fields
            contactForm.reset();
        }, 2000);
    });


    /* ==========================================================================
       11. NEWSLETTER FORM SIMULATION
       ========================================================================== */
    const newsletterForm = document.getElementById('newsletter-form');
    const newsletterMsg = document.getElementById('newsletter-msg');

    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        newsletterMsg.classList.remove('success', 'error');
        newsletterMsg.style.display = 'block';
        
        const emailInput = newsletterForm.querySelector('input').value;

        // Simulate fast subscribe response
        newsletterMsg.classList.add('success');
        newsletterMsg.innerText = "Subscribed to design catalog!";
        newsletterForm.reset();
        
        setTimeout(() => {
            newsletterMsg.style.display = 'none';
        }, 4000);
    });

});
