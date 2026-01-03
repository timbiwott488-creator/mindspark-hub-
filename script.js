// script.js
document.addEventListener('DOMContentLoaded', function () {

    // ============================================
    // MOBILE NAVIGATION TOGGLE
    // ============================================
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function () {
            navMenu.classList.toggle('active');
            // Toggle hamburger to X icon
            const icon = this.querySelector('i');
            if (icon.classList.contains('fa-bars')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });

        // Close menu when clicking outside
        document.addEventListener('click', function (event) {
            if (!navMenu.contains(event.target) && !menuToggle.contains(event.target) && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });

        // Close menu when clicking a link (mobile)
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function () {
                if (window.innerWidth <= 768) {
                    navMenu.classList.remove('active');
                    const icon = menuToggle.querySelector('i');
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            });
        });
    }

    // ============================================
    // STICKY HEADER
    // ============================================
    const navbar = document.querySelector('.navbar');
    let lastScrollTop = 0;

    window.addEventListener('scroll', function () {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > 100) {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            navbar.style.backdropFilter = 'blur(8px)';
            navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.backgroundColor = '';
            navbar.style.backdropFilter = '';
            navbar.style.boxShadow = '';
        }

        // Hide/show on scroll for mobile
        if (window.innerWidth <= 768) {
            if (scrollTop > lastScrollTop && scrollTop > 100) {
                // Scrolling down
                navbar.style.transform = 'translateY(-100%)';
            } else {
                // Scrolling up
                navbar.style.transform = 'translateY(0)';
            }
        }

        lastScrollTop = scrollTop;
    });

    // ============================================
    // MULTI-STEP REGISTRATION FORM
    // ============================================
    const registrationForm = document.getElementById('registrationForm');
    const successMessage = document.getElementById('successMessage');

    if (registrationForm) {
        const formSteps = document.querySelectorAll('.form-step');
        const nextButtons = document.querySelectorAll('.next-step');
        const prevButtons = document.querySelectorAll('.prev-step');
        const steps = document.querySelectorAll('.step');

        // Initialize first step
        showStep(1);

        // Next button functionality
        nextButtons.forEach(button => {
            button.addEventListener('click', function () {
                const currentStep = parseInt(this.closest('.form-step').id.replace('step', ''));
                const nextStep = parseInt(this.getAttribute('data-next'));

                // Validate current step before proceeding
                if (validateStep(currentStep)) {
                    // Update steps indicator
                    steps.forEach(step => {
                        const stepNum = parseInt(step.getAttribute('data-step'));
                        if (stepNum === currentStep) {
                            step.classList.remove('active');
                        }
                        if (stepNum === nextStep) {
                            step.classList.add('active');
                        }
                    });

                    // Show next step
                    showStep(nextStep);
                }
            });
        });

        // Previous button functionality
        prevButtons.forEach(button => {
            button.addEventListener('click', function () {
                const currentStep = parseInt(this.closest('.form-step').id.replace('step', ''));
                const prevStep = parseInt(this.getAttribute('data-prev'));

                // Update steps indicator
                steps.forEach(step => {
                    const stepNum = parseInt(step.getAttribute('data-step'));
                    if (stepNum === currentStep) {
                        step.classList.remove('active');
                    }
                    if (stepNum === prevStep) {
                        step.classList.add('active');
                    }
                });

                // Show previous step
                showStep(prevStep);
            });
        });

        // Form submission
        registrationForm.addEventListener('submit', function (e) {
            e.preventDefault();

            if (validateStep(4)) {
                // Collect form data
                const formData = new FormData(this);
                const data = Object.fromEntries(formData);

                // Update review summary
                updateReviewSummary(data);

                // Show success message
                registrationForm.style.display = 'none';
                successMessage.style.display = 'block';

                // In a real application, you would send data to server here
                console.log('Form data:', data);

                // Scroll to success message
                successMessage.scrollIntoView({ behavior: 'smooth' });

                // Reset form after 5 seconds (for demo purposes)
                setTimeout(() => {
                    registrationForm.reset();
                    showStep(1);
                    steps.forEach((step, index) => {
                        step.classList.toggle('active', index === 0);
                    });
                    registrationForm.style.display = 'block';
                    successMessage.style.display = 'none';
                }, 5000);
            }
        });

        // Real-time form validation
        const formInputs = registrationForm.querySelectorAll('input, select, textarea');
        formInputs.forEach(input => {
            input.addEventListener('blur', function () {
                validateField(this);
            });

            input.addEventListener('input', function () {
                clearError(this);
            });
        });

        // Program selection - update schedule availability
        const programRadios = document.querySelectorAll('input[name="program"]');
        programRadios.forEach(radio => {
            radio.addEventListener('change', function () {
                updateScheduleOptions(this.value);
            });
        });

        // Auto-update review summary
        registrationForm.addEventListener('input', function () {
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            updateReviewSummary(data);
        });
    }

    // ============================================
    // SCHEDULE FILTERS
    // ============================================
    const programFilter = document.getElementById('programFilter');
    const ageFilter = document.getElementById('ageFilter');
    const dayFilter = document.getElementById('dayFilter');
    const resetFilters = document.getElementById('resetFilters');
    const scheduleSessions = document.querySelectorAll('.session');

    if (programFilter) {
        // Program filter
        programFilter.addEventListener('change', function () {
            filterSessions();
        });

        // Age filter
        ageFilter.addEventListener('change', function () {
            filterSessions();
        });

        // Day filter
        dayFilter.addEventListener('change', function () {
            filterSessions();
        });

        // Reset filters
        resetFilters.addEventListener('click', function () {
            programFilter.value = 'all';
            ageFilter.value = 'all';
            dayFilter.value = 'all';
            filterSessions();
        });

        function filterSessions() {
            const selectedProgram = programFilter.value;
            const selectedAge = ageFilter.value;
            const selectedDay = dayFilter.value;

            scheduleSessions.forEach(session => {
                const program = session.getAttribute('data-program');
                const age = session.getAttribute('data-age');
                const day = session.closest('td').getAttribute('data-day') ||
                    session.closest('td').previousElementSibling.textContent.toLowerCase();

                let show = true;

                if (selectedProgram !== 'all' && program !== selectedProgram) {
                    show = false;
                }

                if (selectedAge !== 'all' && age !== selectedAge) {
                    show = false;
                }

                if (selectedDay !== 'all' && !day.includes(selectedDay)) {
                    show = false;
                }

                if (show) {
                    session.style.display = 'block';
                    session.closest('td').style.display = 'table-cell';
                } else {
                    session.style.display = 'none';
                    // Hide the entire cell if empty
                    const cell = session.closest('td');
                    const visibleSessions = cell.querySelectorAll('.session[style*="block"]');
                    if (visibleSessions.length === 0) {
                        cell.style.display = 'none';
                    }
                }
            });
        }
    }

    // ============================================
    // PROGRAM CATEGORY FILTERS
    // ============================================
    const categoryTabs = document.querySelectorAll('.category-tab');
    const programCards = document.querySelectorAll('.program-detail-card');

    if (categoryTabs.length > 0) {
        categoryTabs.forEach(tab => {
            tab.addEventListener('click', function () {
                // Remove active class from all tabs
                categoryTabs.forEach(t => t.classList.remove('active'));

                // Add active class to clicked tab
                this.classList.add('active');

                const category = this.getAttribute('data-category');

                // Filter program cards
                programCards.forEach(card => {
                    const cardCategories = card.getAttribute('data-category').split(',');

                    if (category === 'all' || cardCategories.includes(category)) {
                        card.style.display = 'block';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, 100);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(20px)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });

                // Smooth scroll to programs section
                document.querySelector('.programs-detail').scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            });
        });
    }

    // ============================================
    // RESOURCE CATEGORY NAVIGATION
    // ============================================
    const categoryLinks = document.querySelectorAll('.category-link');

    if (categoryLinks.length > 0) {
        categoryLinks.forEach(link => {
            link.addEventListener('click', function (e) {
                e.preventDefault();

                // Remove active class from all links
                categoryLinks.forEach(l => l.classList.remove('active'));

                // Add active class to clicked link
                this.classList.add('active');

                const targetId = this.getAttribute('href');
                const targetSection = document.querySelector(targetId);

                if (targetSection) {
                    // Smooth scroll to section
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // ============================================
    // FAQ ACCORDION
    // ============================================
    const faqQuestions = document.querySelectorAll('.faq-question');

    if (faqQuestions.length > 0) {
        faqQuestions.forEach(question => {
            question.addEventListener('click', function () {
                const faqItem = this.parentElement;
                const answer = this.nextElementSibling;

                // Toggle active class
                faqItem.classList.toggle('active');

                // Toggle icon rotation
                const icon = this.querySelector('i');
                icon.style.transform = faqItem.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0)';

                // Smoothly expand/collapse answer
                if (faqItem.classList.contains('active')) {
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                    answer.style.padding = '0 20px 20px';
                } else {
                    answer.style.maxHeight = '0';
                    answer.style.padding = '0 20px';
                }

                // Close other FAQ items (optional - for single open at a time)
                // faqQuestions.forEach(otherQuestion => {
                //     const otherItem = otherQuestion.parentElement;
                //     const otherAnswer = otherQuestion.nextElementSibling;
                //     if (otherItem !== faqItem && otherItem.classList.contains('active')) {
                //         otherItem.classList.remove('active');
                //         otherQuestion.querySelector('i').style.transform = 'rotate(0)';
                //         otherAnswer.style.maxHeight = '0';
                //         otherAnswer.style.padding = '0 20px';
                //     }
                // });
            });
        });
    }

    // ============================================
    // TESTIMONIAL CAROUSEL (Basic Implementation)
    // ============================================
    const testimonialGrid = document.querySelector('.testimonial-grid');
    if (testimonialGrid && testimonialGrid.children.length > 1) {
        let currentTestimonial = 0;
        const testimonials = Array.from(testimonialGrid.children);

        // Create navigation dots
        const dotsContainer = document.createElement('div');
        dotsContainer.className = 'testimonial-dots';
        dotsContainer.style.cssText = `
            display: flex;
            justify-content: center;
            gap: 10px;
            margin-top: 30px;
        `;

        testimonials.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.className = 'testimonial-dot';
            dot.setAttribute('data-index', index);
            dot.style.cssText = `
                width: 12px;
                height: 12px;
                border-radius: 50%;
                border: none;
                background: ${index === 0 ? 'var(--primary-color)' : '#ddd'};
                cursor: pointer;
                transition: background 0.3s ease;
            `;
            dot.addEventListener('click', () => {
                goToTestimonial(index);
            });
            dotsContainer.appendChild(dot);
        });

        testimonialGrid.parentElement.appendChild(dotsContainer);

        // Auto-rotate testimonials
        let testimonialInterval = setInterval(() => {
            goToTestimonial((currentTestimonial + 1) % testimonials.length);
        }, 5000);

        function goToTestimonial(index) {
            testimonials.forEach((testimonial, i) => {
                testimonial.style.opacity = '0';
                testimonial.style.transform = 'translateX(20px)';
                testimonial.style.transition = 'all 0.5s ease';

                if (i === index) {
                    setTimeout(() => {
                        testimonial.style.opacity = '1';
                        testimonial.style.transform = 'translateX(0)';
                    }, 50);
                }
            });

            // Update dots
            document.querySelectorAll('.testimonial-dot').forEach((dot, i) => {
                dot.style.background = i === index ? 'var(--primary-color)' : '#ddd';
            });

            currentTestimonial = index;

            // Reset interval
            clearInterval(testimonialInterval);
            testimonialInterval = setInterval(() => {
                goToTestimonial((currentTestimonial + 1) % testimonials.length);
            }, 5000);
        }
    }

    // ============================================
    // STATS COUNTER ANIMATION
    // ============================================
    const statNumbers = document.querySelectorAll('.stat-number');

    if (statNumbers.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    statNumbers.forEach(stat => {
                        const target = parseInt(stat.textContent.replace('+', '').replace('%', ''));
                        const duration = 2000; // 2 seconds
                        const increment = target / (duration / 16); // 60fps
                        let current = 0;

                        const timer = setInterval(() => {
                            current += increment;
                            if (current >= target) {
                                current = target;
                                clearInterval(timer);
                            }

                            const displayValue = stat.textContent.includes('+') ?
                                Math.floor(current) + '+' :
                                stat.textContent.includes('%') ?
                                    Math.floor(current) + '%' :
                                    Math.floor(current);

                            stat.textContent = displayValue;
                        }, 16);
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(document.querySelector('.hero-stats'));
    }

    // ============================================
    // SMOOTH SCROLLING FOR ANCHOR LINKS
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');

            // Skip if it's just "#" or links to other pages
            if (href === '#' || href.includes('.html')) return;

            e.preventDefault();

            const targetElement = document.querySelector(href);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ============================================
    // FORM VALIDATION FUNCTIONS
    // ============================================
    function validateStep(stepNumber) {
        const stepElement = document.getElementById(`step${stepNumber}`);
        const requiredFields = stepElement.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!validateField(field)) {
                isValid = false;
            }
        });

        return isValid;
    }

    function validateField(field) {
        let isValid = true;
        let errorMessage = '';

        // Clear previous error
        clearError(field);

        // Check if field is required and empty
        if (field.hasAttribute('required') && !field.value.trim()) {
            isValid = false;
            errorMessage = 'This field is required';
        }

        // Email validation
        if (field.type === 'email' && field.value.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(field.value)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
        }

        // Age validation
        if (field.id === 'studentAge' && field.value.trim()) {
            const age = parseInt(field.value);
            if (isNaN(age) || age < 10 || age > 18) {
                isValid = false;
                errorMessage = 'Age must be between 10 and 18';
            }
        }

        // Phone validation
        if (field.type === 'tel' && field.value.trim()) {
            const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
            if (!phoneRegex.test(field.value.replace(/[\s\-\(\)]/g, ''))) {
                isValid = false;
                errorMessage = 'Please enter a valid phone number';
            }
        }

        // Show error if invalid
        if (!isValid) {
            showError(field, errorMessage);
        }

        return isValid;
    }

    function showError(field, message) {
        // Create error element
        const errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        errorElement.style.cssText = `
            color: #ef4444;
            font-size: 14px;
            margin-top: 5px;
        `;

        // Add error styling to field
        field.style.borderColor = '#ef4444';

        // Insert error message after field
        field.parentNode.insertBefore(errorElement, field.nextSibling);
    }

    function clearError(field) {
        // Remove error styling
        field.style.borderColor = '';

        // Remove error message
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================
    function showStep(stepNumber) {
        // Hide all steps
        document.querySelectorAll('.form-step').forEach(step => {
            step.style.display = 'none';
        });

        // Show selected step
        const stepToShow = document.getElementById(`step${stepNumber}`);
        if (stepToShow) {
            stepToShow.style.display = 'block';

            // Smooth scroll to form
            stepToShow.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    function updateScheduleOptions(programValue) {
        const scheduleOptions = document.querySelectorAll('.schedule-option');

        scheduleOptions.forEach(option => {
            const label = option.querySelector('label');
            const content = option.querySelector('.option-content');
            const programName = content.querySelector('p:nth-child(2)').textContent.toLowerCase();

            if (programValue === 'trial') {
                // Show all options for trial class
                option.style.display = 'block';
                content.querySelector('p:last-child').textContent = 'Available';
                content.querySelector('p:last-child').className = 'availability available';
            } else if (programName.includes(programValue) || programValue === 'all') {
                option.style.display = 'block';
            } else {
                option.style.display = 'none';
            }
        });

        // Clear selection if hidden
        const selectedSchedule = document.querySelector('input[name="schedule"]:checked');
        if (selectedSchedule && selectedSchedule.closest('.schedule-option').style.display === 'none') {
            selectedSchedule.checked = false;
        }
    }

    function updateReviewSummary(data) {
        // Update program & schedule
        const programLabels = {
            'web': 'Web Development - Ages 13-18 | 8 Weeks | $299',
            'robotics': 'Robotics & AI - Ages 10-18 | 10 Weeks | $349',
            'game': 'Game Development - Ages 10-16 | 6 Weeks | $249',
            'app': 'App Development - Ages 14-18 | 8 Weeks | $299',
            'trial': 'Free Trial Class - Ages 10-18 | 2 Hours | FREE'
        };

        const scheduleLabels = {
            'monday': 'Monday 4-6PM - Web Development',
            'wednesday': 'Wednesday 4-6PM - Game Development (Python)',
            'thursday': 'Thursday 4-6PM - Robotics (Beginner)',
            'saturday-am': 'Saturday 9-11AM - Game Development (Scratch)',
            'saturday-pm': 'Saturday 2-4PM - Robotics (Advanced)'
        };

        const programElement = document.getElementById('reviewProgram');
        const scheduleElement = document.getElementById('reviewSchedule');
        const studentElement = document.getElementById('reviewStudent');
        const parentElement = document.getElementById('reviewParent');

        if (programElement && data.program) {
            programElement.innerHTML = `<strong>Program:</strong> ${programLabels[data.program] || data.program}`;
        }

        if (scheduleElement && data.schedule) {
            scheduleElement.innerHTML = `<strong>Schedule:</strong> ${scheduleLabels[data.schedule] || data.schedule}`;
        }

        if (studentElement) {
            let studentInfo = '';
            if (data.studentFirstName || data.studentLastName) {
                studentInfo += `<strong>Name:</strong> ${data.studentFirstName || ''} ${data.studentLastName || ''}<br>`;
            }
            if (data.studentAge) {
                studentInfo += `<strong>Age:</strong> ${data.studentAge}<br>`;
            }
            if (data.studentGrade) {
                studentInfo += `<strong>Grade:</strong> Grade ${data.studentGrade}<br>`;
            }
            studentElement.innerHTML = studentInfo || '<em>No information provided</em>';
        }

        if (parentElement) {
            let parentInfo = '';
            if (data.parentFirstName || data.parentLastName) {
                parentInfo += `<strong>Name:</strong> ${data.parentFirstName || ''} ${data.parentLastName || ''}<br>`;
            }
            if (data.parentEmail) {
                parentInfo += `<strong>Email:</strong> ${data.parentEmail}<br>`;
            }
            if (data.parentPhone) {
                parentInfo += `<strong>Phone:</strong> ${data.parentPhone}<br>`;
            }
            parentElement.innerHTML = parentInfo || '<em>No information provided</em>';
        }
    }

    // ============================================
    // LAZY LOADING FOR IMAGES
    // ============================================
    const lazyImages = document.querySelectorAll('img[data-src]');

    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.getAttribute('data-src');
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });

        lazyImages.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for older browsers
        lazyImages.forEach(img => {
            img.src = img.getAttribute('data-src');
        });
    }

    // ============================================
    // BACK TO TOP BUTTON
    // ============================================
    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
    scrollTopBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        background: var(--primary-color);
        color: white;
        border: none;
        border-radius: 50%;
        font-size: 20px;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 1000;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    `;
    document.body.appendChild(scrollTopBtn);

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            scrollTopBtn.style.opacity = '1';
            scrollTopBtn.style.visibility = 'visible';
        } else {
            scrollTopBtn.style.opacity = '0';
            scrollTopBtn.style.visibility = 'hidden';
        }
    });

    // ============================================
    // ACTIVE NAV LINK HIGHLIGHTING
    // ============================================
    function highlightActiveNavLink() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const navLinks = document.querySelectorAll('.nav-link');

        navLinks.forEach(link => {
            const linkHref = link.getAttribute('href');
            if (linkHref === currentPage ||
                (currentPage === '' && linkHref === 'index.html') ||
                (currentPage.includes(linkHref.replace('.html', '')) && linkHref !== 'index.html')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    // Call on page load
    highlightActiveNavLink();

    // ============================================
    // FORM DATA PERSISTENCE (using localStorage)
    // ============================================
    if (registrationForm) {
        // Save form data on input
        registrationForm.addEventListener('input', function () {
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            localStorage.setItem('mindsparkRegistration', JSON.stringify(data));
        });

        // Load saved data on page load
        const savedData = localStorage.getItem('mindsparkRegistration');
        if (savedData) {
            const data = JSON.parse(savedData);
            Object.keys(data).forEach(key => {
                const field = registrationForm.querySelector(`[name="${key}"]`);
                if (field) {
                    if (field.type === 'radio' || field.type === 'checkbox') {
                        if (field.value === data[key]) {
                            field.checked = true;
                        }
                    } else {
                        field.value = data[key];
                    }
                }
            });

            // Update review with loaded data
            updateReviewSummary(data);
        }

        // Clear saved data on successful submission
        registrationForm.addEventListener('submit', function () {
            localStorage.removeItem('mindsparkRegistration');
        });
    }

    // ============================================
    // PRINT-FRIENDLY STYLES
    // ============================================
    const printBtn = document.createElement('button');
    printBtn.innerHTML = '<i class="fas fa-print"></i> Print Schedule';
    printBtn.style.cssText = `
        position: fixed;
        bottom: 90px;
        right: 30px;
        padding: 10px 20px;
        background: var(--secondary-color);
        color: white;
        border: none;
        border-radius: 4px;
        font-size: 14px;
        cursor: pointer;
        opacity: 0.9;
        transition: all 0.3s ease;
        z-index: 1000;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
        display: none;
    `;
    document.body.appendChild(printBtn);

    printBtn.addEventListener('click', () => {
        window.print();
    });

    // Show print button on schedule page
    if (window.location.pathname.includes('schedule.html')) {
        printBtn.style.display = 'block';
    }

    // ============================================
    // ACCESSIBILITY IMPROVEMENTS
    // ============================================
    // Add ARIA labels to buttons without text
    document.querySelectorAll('button:not([aria-label])').forEach(button => {
        if (!button.textContent.trim()) {
            const icon = button.querySelector('i');
            if (icon) {
                const iconClass = icon.className.replace('fas fa-', '').replace('fab fa-', '');
                button.setAttribute('aria-label', iconClass.replace('-', ' ') + ' button');
            }
        }
    });

    // Keyboard navigation for dropdowns
    document.addEventListener('keydown', function (e) {
        // Tab through form with better focus handling
        if (e.key === 'Tab') {
            const activeElement = document.activeElement;
            if (activeElement.classList.contains('nav-link') && navMenu.classList.contains('active')) {
                // Close menu when tabbing out
                navMenu.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        }

        // Escape key closes modals/dropdowns
        if (e.key === 'Escape') {
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        }
    });

    // ============================================
    // PERFORMANCE OPTIMIZATIONS
    // ============================================
    // Debounce scroll events
    let scrollTimeout;
    window.addEventListener('scroll', function () {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(function () {
            // Save scroll position
            sessionStorage.setItem('scrollPosition', window.pageYOffset);
        }, 150);
    });

    // Restore scroll position
    const savedScrollPosition = sessionStorage.getItem('scrollPosition');
    if (savedScrollPosition) {
        window.scrollTo(0, parseInt(savedScrollPosition));
        sessionStorage.removeItem('scrollPosition');
    }

    // ============================================
    // INITIALIZE ON PAGE LOAD COMPLETE
    // ============================================
    window.addEventListener('load', function () {
        // Add loaded class for CSS transitions
        document.body.classList.add('loaded');

        // Remove loading animation if present
        const loadingElement = document.getElementById('pxl-loadding');
        if (loadingElement) {
            loadingElement.style.display = 'none';
        }

        // Initialize tooltips
        const tooltips = document.querySelectorAll('[data-tooltip]');
        tooltips.forEach(element => {
            element.addEventListener('mouseenter', function () {
                const tooltip = document.createElement('div');
                tooltip.className = 'tooltip';
                tooltip.textContent = this.getAttribute('data-tooltip');
                tooltip.style.cssText = `
                    position: absolute;
                    background: var(--dark-color);
                    color: white;
                    padding: 5px 10px;
                    border-radius: 4px;
                    font-size: 12px;
                    z-index: 10000;
                    white-space: nowrap;
                `;

                const rect = this.getBoundingClientRect();
                tooltip.style.top = (rect.top - 30) + 'px';
                tooltip.style.left = (rect.left + rect.width / 2) + 'px';
                tooltip.style.transform = 'translateX(-50%)';

                document.body.appendChild(tooltip);
                this._tooltip = tooltip;
            });

            element.addEventListener('mouseleave', function () {
                if (this._tooltip) {
                    this._tooltip.remove();
                    this._tooltip = null;
                }
            });
        });

        console.log('MindSpark Hub initialized successfully!');
    });
});