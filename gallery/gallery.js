// Gallery & shared functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS only if library is loaded (e.g. on gallery subpages)
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 1000, once: true, offset: 100 });
    }


    // Gallery lightbox
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeBtn = document.querySelector('.close');

    if (galleryItems.length > 0 && lightbox) {
        galleryItems.forEach(item => {
            item.addEventListener('click', function() {
                const img = this.querySelector('img');
                lightboxImg.src = img.src;
                lightbox.style.display = 'block';
                document.body.style.overflow = 'hidden';
            });
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', closeLightbox);
        }

        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeLightbox();
            }
        });

        function closeLightbox() {
            lightbox.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    // Contact form validation and submission (id contact-form or contactForm)
    const contactForm = document.getElementById('contact-form') || document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(contactForm);
            const formObj = Object.fromEntries(formData);
            
            // Basic validation – required fields (support both naming conventions)
            let isValid = true;
            const requiredFields = ['email', 'phone', 'message'];
            const optionalButNamed = ['bride_name', 'groom_name', 'event_type', 'wedding_date', 'guest_count'];
            const allFields = [...requiredFields, ...optionalButNamed];
            allFields.forEach(field => {
                const fieldElement = contactForm.querySelector(`[name="${field}"]`);
                if (!fieldElement) return;
                const formGroup = fieldElement.closest('.form-group');
                const value = (formObj[field] || '').toString().trim();
                if (requiredFields.includes(field) && !value) {
                    showFieldError(formGroup, field === 'message' ? 'Message is required' : `${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
                    isValid = false;
                } else if (formGroup) {
                    clearFieldError(formGroup);
                }
            });

            // Email validation
            const emailField = contactForm.querySelector('[name="email"]');
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (formObj.email && !emailRegex.test(formObj.email)) {
                showFieldError(emailField.closest('.form-group'), 'Please enter a valid email address');
                isValid = false;
            }

            // Phone validation
            const phoneField = contactForm.querySelector('[name="phone"]');
            const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
            if (formObj.phone && !phoneRegex.test(formObj.phone.replace(/\s/g, ''))) {
                showFieldError(phoneField.closest('.form-group'), 'Please enter a valid phone number');
                isValid = false;
            }

            if (isValid) {
                const submitBtn = contactForm.querySelector('button[type="submit"]');
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<span class="loading"></span> Sending...';
                submitBtn.disabled = true;

                fetch(contactForm.action, {
                    method: 'POST',
                    body: new FormData(contactForm)
                })
                .then(function(r) { return r.json(); })
                .then(function(data) {
                    if (data.success) {
                        showSuccessMessage('Thank you! Your message has been sent successfully. We will get back to you soon.');
                        contactForm.reset();
                    } else {
                        showSuccessMessage('Something went wrong. Please call us or email directly.');
                    }
                })
                .catch(function() {
                    showSuccessMessage('Something went wrong. Please call us or email directly.');
                })
                .finally(function() {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                });
            }
        });
    }

    // Newsletter subscription
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value.trim();
            
            if (!email) {
                alert('Please enter your email address');
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Please enter a valid email address');
                return;
            }

            // Show success message
            alert('Thank you for subscribing to our newsletter!');
            emailInput.value = '';
        });
    }

    // Animate numbers in stats section
    const statNumbers = document.querySelectorAll('.stat-number');
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateNumber(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    statNumbers.forEach(number => {
        observer.observe(number);
    });

    function animateNumber(element) {
        const target = parseInt(element.innerText.replace(/\D/g, ''));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        const suffix = element.innerText.replace(/\d/g, '');
        
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.innerText = Math.floor(current) + suffix;
        }, 16);
    }

    // Helper functions for form validation
    function showFieldError(formGroup, message) {
        formGroup.classList.add('error');
        let errorElement = formGroup.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            formGroup.appendChild(errorElement);
        }
        errorElement.textContent = message;
    }

    function clearFieldError(formGroup) {
        formGroup.classList.remove('error');
        const errorElement = formGroup.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }

    function showSuccessMessage(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message show';
        successDiv.textContent = message;
        
        const form = document.getElementById('contact-form');
        form.insertBefore(successDiv, form.firstChild);
        
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }

    // Parallax effect for hero section
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            hero.style.transform = `translateY(${rate}px)`;
        });
    }

    // Service card hover effect
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-15px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
});