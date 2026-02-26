
// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');

mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
    mobileMenuBtn.classList.toggle('active');
});

// Close mobile menu when clicking on a link
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        mobileMenuBtn.classList.remove('active');
    });
});

// Navbar scroll effect – throttle and only update when crossing threshold
const navbar = document.getElementById('navbar');
let scrollThresholdReached = window.scrollY > 50;
if (navbar) {
    if (scrollThresholdReached) navbar.classList.add('scrolled');
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const now = window.scrollY > 50;
            if (now !== scrollThresholdReached) {
                scrollThresholdReached = now;
                navbar.classList.toggle('scrolled', now);
            }
            ticking = false;
        });
    }, { passive: true });
}

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe all sections with fade-in animation
document.addEventListener('DOMContentLoaded', () => {
    const fadeElements = document.querySelectorAll('.section-fade-in');
    fadeElements.forEach(el => observer.observe(el));
});

// Active navigation link highlighting
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
    } else {
        link.classList.remove('active');
    }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Counter animation for stats
const animateCounters = () => {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = parseInt(counter.textContent.replace(/\D/g, ''));
        const suffix = counter.textContent.replace(/[0-9]/g, '');
        let current = 0;
        const increment = target / 100;
        
        const updateCounter = () => {
            if (current < target) {
                current += increment;
                counter.textContent = Math.floor(current) + suffix;
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target + suffix;
            }
        };
        
        updateCounter();
    });
};

// Trigger counter animation when stats section is visible
const statsSection = document.getElementById('stats');
if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters();
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statsObserver.observe(statsSection);
}

// Add loading animation & footer year
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});

// Form validation and submission (for contact forms on contact.html)
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = (phone) => /^[\+]?[1-9][\d]{0,15}$/.test((phone || '').replace(/\s/g, ''));

const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = (contactForm.querySelector('[name="email"]') || {}).value || '';
        const phone = (contactForm.querySelector('[name="phone"]') || {}).value || '';
        const message = (contactForm.querySelector('[name="message"]') || {}).value || '';
        let valid = true;
        document.querySelectorAll('.form-group.error').forEach(el => el.classList.remove('error'));
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        if (!email.trim()) { showFormError(contactForm, 'email', 'Email is required'); valid = false; }
        else if (!validateEmail(email)) { showFormError(contactForm, 'email', 'Please enter a valid email'); valid = false; }
        if (!phone.trim()) { showFormError(contactForm, 'phone', 'Phone is required'); valid = false; }
        else if (!validatePhone(phone)) { showFormError(contactForm, 'phone', 'Please enter a valid phone number'); valid = false; }
        if (!message.trim()) { showFormError(contactForm, 'message', 'Message is required'); valid = false; }
        if (!valid) return;
        const btn = contactForm.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="loading"></span> Sending...';
        btn.disabled = true;
        fetch(contactForm.action, { method: 'POST', body: new FormData(contactForm) })
            .then(r => r.json())
            .then(data => {
                const msg = document.createElement('div');
                msg.className = 'success-message show';
                msg.textContent = data.success ? 'Thank you! We will get back to you within 24 hours.' : 'Something went wrong. Please call or email us.';
                contactForm.insertBefore(msg, contactForm.firstChild);
                if (data.success) contactForm.reset();
                setTimeout(() => msg.remove(), 5000);
            })
            .catch(() => {
                const msg = document.createElement('div');
                msg.className = 'success-message show';
                msg.textContent = 'Something went wrong. Please call or email us directly.';
                contactForm.insertBefore(msg, contactForm.firstChild);
                setTimeout(() => msg.remove(), 5000);
            })
            .finally(() => { btn.innerHTML = originalText; btn.disabled = false; });
    });
}
function showFormError(form, name, text) {
    const field = form.querySelector(`[name="${name}"]`);
    if (!field) return;
    const group = field.closest('.form-group');
    if (group) {
        group.classList.add('error');
        const el = document.createElement('div');
        el.className = 'error-message';
        el.textContent = text;
        group.appendChild(el);
    }
}

// Parallax: one update per frame via rAF (avoids scroll lag)
(function () {
    const heroBg = document.querySelector('.hero-bg');
    if (!heroBg) return;
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            heroBg.style.transform = `translate3d(0, ${window.pageYOffset * -0.3}px, 0)`;
            ticking = false;
        });
    }, { passive: true });
})();
// Service card hover is handled by CSS .card-hover only (no JS) for better performance

// Add click ripple effect for buttons
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            left: ${x}px;
            top: ${y}px;
            transform: scale(0);
            animation: ripple 0.6s ease-out;
            pointer-events: none;
        `;
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Add CSS for ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
