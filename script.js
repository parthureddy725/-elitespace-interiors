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
       10. CONTACT FORM DATABASE SUBMISSION
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        const submitBtn = contactForm.querySelector('.btn-submit');
        const submitText = submitBtn ? submitBtn.querySelector('span') : null;
        const loader = submitBtn ? submitBtn.querySelector('.loader') : null;
        const formStatus = document.getElementById('form-status');

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (submitText) submitText.style.display = 'none';
            if (loader) loader.style.display = 'block';
            if (submitBtn) submitBtn.disabled = true;
            
            if (formStatus) {
                formStatus.classList.remove('success', 'error');
                formStatus.style.display = 'none';
            }

            const formData = {
                name: document.getElementById('form-name').value,
                email: document.getElementById('form-email').value,
                phone: document.getElementById('form-phone').value,
                package: document.getElementById('form-plan').value,
                message: document.getElementById('form-message').value
            };

            try {
                const response = await fetch('/api/consultations', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                const data = await response.json();

                if (loader) loader.style.display = 'none';
                if (submitText) submitText.style.display = 'inline-flex';
                if (submitBtn) submitBtn.disabled = false;

                if (formStatus) {
                    formStatus.style.display = 'block';
                    if (response.ok && data.success) {
                        formStatus.classList.add('success');
                        formStatus.innerText = data.message;
                        contactForm.reset();
                    } else {
                        formStatus.classList.add('error');
                        formStatus.innerText = data.message || 'Failed to send request. Please try again.';
                    }
                }
            } catch (err) {
                console.error('Submission error:', err);
                if (loader) loader.style.display = 'none';
                if (submitText) submitText.style.display = 'inline-flex';
                if (submitBtn) submitBtn.disabled = false;
                if (formStatus) {
                    formStatus.style.display = 'block';
                    formStatus.classList.add('error');
                    formStatus.innerText = 'Network error. Please check your connection and try again.';
                }
            }
        });
    }

    /* ==========================================================================
       11. NEWSLETTER DATABASE SUBMISSION
       ========================================================================== */
    const newsletterForm = document.getElementById('newsletter-form');
    const newsletterMsg = document.getElementById('newsletter-msg');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (newsletterMsg) {
                newsletterMsg.classList.remove('success', 'error');
                newsletterMsg.style.display = 'block';
                newsletterMsg.innerText = 'Subscribing...';
            }
            
            const emailInput = newsletterForm.querySelector('input').value;

            try {
                const response = await fetch('/api/subscribe', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: emailInput })
                });
                const data = await response.json();

                if (newsletterMsg) {
                    if (response.ok && data.success) {
                        newsletterMsg.classList.add('success');
                        newsletterMsg.innerText = data.message;
                        newsletterForm.reset();
                    } else {
                        newsletterMsg.classList.add('error');
                        newsletterMsg.innerText = data.message || 'Failed to subscribe.';
                    }
                }
            } catch (err) {
                if (newsletterMsg) {
                    newsletterMsg.classList.add('error');
                    newsletterMsg.innerText = 'Network error.';
                }
            }

            setTimeout(() => {
                if (newsletterMsg) newsletterMsg.style.display = 'none';
            }, 5000);
        });
    }

    /* ==========================================================================
       12. AUTHENTICATION (LOGIN & REGISTRATION) LOGIC
       ========================================================================== */
    const authModal = document.getElementById('auth-modal');
    const openAuthBtn = document.getElementById('open-auth-btn');
    const authCloseBtn = document.getElementById('auth-modal-close');
    const tabLoginBtn = document.getElementById('tab-login-btn');
    const tabRegisterBtn = document.getElementById('tab-register-btn');
    const authLoginForm = document.getElementById('auth-login-form');
    const authRegisterForm = document.getElementById('auth-register-form');
    const loginStatusMsg = document.getElementById('login-status-msg');
    const regStatusMsg = document.getElementById('reg-status-msg');
    const userProfileBadge = document.getElementById('user-profile-badge');
    const userNameDisplay = document.getElementById('user-name-display');
    const adminPortalBtn = document.getElementById('admin-portal-btn');
    const logoutBtn = document.getElementById('logout-btn');

    // State management
    let currentUser = JSON.parse(localStorage.getItem('elitespace_user') || 'null');

    function updateAuthUI() {
        if (currentUser) {
            if (openAuthBtn) openAuthBtn.style.display = 'none';
            if (userProfileBadge) userProfileBadge.style.display = 'flex';
            if (userNameDisplay) userNameDisplay.innerText = currentUser.name.split(' ')[0];
            if (adminPortalBtn) {
                adminPortalBtn.style.display = (currentUser.role === 'admin') ? 'inline-flex' : 'none';
            }
        } else {
            if (openAuthBtn) openAuthBtn.style.display = 'inline-flex';
            if (userProfileBadge) userProfileBadge.style.display = 'none';
        }
    }

    updateAuthUI();

    // Modal Toggle
    if (openAuthBtn) {
        openAuthBtn.addEventListener('click', () => {
            if (authModal) authModal.style.display = 'flex';
        });
    }
    if (authCloseBtn) {
        authCloseBtn.addEventListener('click', () => {
            if (authModal) authModal.style.display = 'none';
        });
    }
    if (authModal) {
        authModal.addEventListener('click', (e) => {
            if (e.target === authModal) authModal.style.display = 'none';
        });
    }

    // Tabs Switch
    if (tabLoginBtn && tabRegisterBtn) {
        tabLoginBtn.addEventListener('click', () => {
            tabLoginBtn.classList.add('active');
            tabRegisterBtn.classList.remove('active');
            if (authLoginForm) authLoginForm.style.display = 'block';
            if (authRegisterForm) authRegisterForm.style.display = 'none';
        });
        tabRegisterBtn.addEventListener('click', () => {
            tabRegisterBtn.classList.add('active');
            tabLoginBtn.classList.remove('active');
            if (authRegisterForm) authRegisterForm.style.display = 'block';
            if (authLoginForm) authLoginForm.style.display = 'none';
        });
    }

    // Handle Login Submit
    if (authLoginForm) {
        authLoginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            loginStatusMsg.className = 'auth-status-msg';
            loginStatusMsg.innerText = 'Signing in...';

            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json();

                if (res.ok && data.success) {
                    loginStatusMsg.classList.add('success');
                    loginStatusMsg.innerText = data.message;
                    currentUser = data.user;
                    localStorage.setItem('elitespace_user', JSON.stringify(currentUser));
                    updateAuthUI();
                    setTimeout(() => {
                        if (authModal) authModal.style.display = 'none';
                        authLoginForm.reset();
                        loginStatusMsg.innerText = '';
                    }, 1200);
                } else {
                    loginStatusMsg.classList.add('error');
                    loginStatusMsg.innerText = data.message || 'Login failed.';
                }
            } catch (err) {
                loginStatusMsg.classList.add('error');
                loginStatusMsg.innerText = 'Network connection error.';
            }
        });
    }

    // Handle Registration Submit
    if (authRegisterForm) {
        authRegisterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;

            regStatusMsg.className = 'auth-status-msg';
            regStatusMsg.innerText = 'Creating account...';

            try {
                const res = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });
                const data = await res.json();

                if (res.ok && data.success) {
                    regStatusMsg.classList.add('success');
                    regStatusMsg.innerText = data.message;
                    currentUser = data.user;
                    localStorage.setItem('elitespace_user', JSON.stringify(currentUser));
                    updateAuthUI();
                    setTimeout(() => {
                        if (authModal) authModal.style.display = 'none';
                        authRegisterForm.reset();
                        regStatusMsg.innerText = '';
                    }, 1200);
                } else {
                    regStatusMsg.classList.add('error');
                    regStatusMsg.innerText = data.message || 'Registration failed.';
                }
            } catch (err) {
                regStatusMsg.classList.add('error');
                regStatusMsg.innerText = 'Network connection error.';
            }
        });
    }

    // Handle Logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            currentUser = null;
            localStorage.removeItem('elitespace_user');
            updateAuthUI();
        });
    }

    /* ==========================================================================
       13. ADMIN DASHBOARD OVERLAY LOGIC
       ========================================================================== */
    const adminModal = document.getElementById('admin-modal');
    const adminCloseBtn = document.getElementById('admin-modal-close');
    const adminTabLeads = document.getElementById('admin-tab-leads');
    const adminTabSubs = document.getElementById('admin-tab-subs');
    const adminLeadsView = document.getElementById('admin-leads-view');
    const adminSubsView = document.getElementById('admin-subs-view');
    const adminLeadsTbody = document.getElementById('admin-leads-tbody');
    const adminSubsTbody = document.getElementById('admin-subs-tbody');
    const leadsCountSpan = document.getElementById('leads-count');
    const subsCountSpan = document.getElementById('subs-count');

    if (adminPortalBtn) {
        adminPortalBtn.addEventListener('click', () => {
            if (adminModal) adminModal.style.display = 'flex';
            loadAdminData();
        });
    }
    if (adminCloseBtn) {
        adminCloseBtn.addEventListener('click', () => {
            if (adminModal) adminModal.style.display = 'none';
        });
    }
    if (adminModal) {
        adminModal.addEventListener('click', (e) => {
            if (e.target === adminModal) adminModal.style.display = 'none';
        });
    }

    if (adminTabLeads && adminTabSubs) {
        adminTabLeads.addEventListener('click', () => {
            adminTabLeads.classList.add('active');
            adminTabSubs.classList.remove('active');
            if (adminLeadsView) adminLeadsView.style.display = 'block';
            if (adminSubsView) adminSubsView.style.display = 'none';
        });
        adminTabSubs.addEventListener('click', () => {
            adminTabSubs.classList.add('active');
            adminTabLeads.classList.remove('active');
            if (adminSubsView) adminSubsView.style.display = 'block';
            if (adminLeadsView) adminLeadsView.style.display = 'none';
        });
    }

    async function loadAdminData() {
        // Fetch Consultations Leads
        try {
            const res = await fetch('/api/consultations');
            const data = await res.json();
            if (data.success && data.data) {
                if (leadsCountSpan) leadsCountSpan.innerText = data.count;
                if (data.data.length === 0) {
                    adminLeadsTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No consultations booked yet.</td></tr>`;
                } else {
                    adminLeadsTbody.innerHTML = data.data.map(item => `
                        <tr>
                            <td>#${item.id}</td>
                            <td>${new Date(item.created_at).toLocaleString()}</td>
                            <td><strong>${item.name}</strong></td>
                            <td>${item.email}<br><small>${item.phone}</small></td>
                            <td><span style="color:var(--accent-gold);">${item.package.toUpperCase()}</span></td>
                            <td>${item.message}</td>
                        </tr>
                    `).join('');
                }
            }
        } catch (err) {
            adminLeadsTbody.innerHTML = `<tr><td colspan="6" style="color:#e74c3c;text-align:center;">Error loading leads.</td></tr>`;
        }

        // Fetch Subscribers
        try {
            const res = await fetch('/api/subscribers');
            const data = await res.json();
            if (data.success && data.data) {
                if (subsCountSpan) subsCountSpan.innerText = data.count;
                if (data.data.length === 0) {
                    adminSubsTbody.innerHTML = `<tr><td colspan="3" style="text-align:center;">No subscribers yet.</td></tr>`;
                } else {
                    adminSubsTbody.innerHTML = data.data.map(item => `
                        <tr>
                            <td>#${item.id}</td>
                            <td>${new Date(item.created_at).toLocaleString()}</td>
                            <td><strong>${item.email}</strong></td>
                        </tr>
                    `).join('');
                }
            }
        } catch (err) {
            adminSubsTbody.innerHTML = `<tr><td colspan="3" style="color:#e74c3c;text-align:center;">Error loading subscribers.</td></tr>`;
        }
    }

});


