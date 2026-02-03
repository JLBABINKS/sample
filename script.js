class ParticlesBackground {
    constructor() {
        this.canvas = document.getElementById('particles-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 100;
        this.connectionDistance = 150;
        this.resize();
        this.init();
        this.animate();
        window.addEventListener('resize', () => this.resize());
    }
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    init() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1
            });
        }
    }
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.particles.forEach((particle, i) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(99, 102, 241, 0.6)';
            this.ctx.fill();
            this.particles.slice(i + 1).forEach(particle2 => {
                const dx = particle.x - particle2.x;
                const dy = particle.y - particle2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < this.connectionDistance) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(particle.x, particle.y);
                    this.ctx.lineTo(particle2.x, particle2.y);
                    this.ctx.strokeStyle = `rgba(99, 102, 241, ${0.2 * (1 - distance / this.connectionDistance)})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            });
        });
        requestAnimationFrame(() => this.animate());
    }
}
const navbar = document.querySelector('.navbar');
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    lastScroll = currentScroll;
});
const closeBanner = document.querySelector('.close-banner');
const announcementBanner = document.querySelector('.announcement-banner');
if (closeBanner) {
    closeBanner.addEventListener('click', () => {
        announcementBanner.style.display = 'none';
    });
}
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
class CounterAnimation {
    constructor() {
        this.counters = document.querySelectorAll('.stat-number');
        this.options = {
            threshold: 0.5
        };
        this.observer = new IntersectionObserver(this.handleIntersection.bind(this), this.options);
        this.counters.forEach(counter => this.observer.observe(counter));
    }
    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                this.animateCounter(entry.target);
                entry.target.classList.add('counted');
            }
        });
    }
    animateCounter(element) {
        const target = parseFloat(element.getAttribute('data-target'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        const isDecimal = target % 1 !== 0;
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                element.textContent = isDecimal ? target.toFixed(1) : Math.floor(target);
                clearInterval(timer);
            } else {
                element.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
            }
        }, 16);
    }
}
class ProductFilter {
    constructor() {
        this.categoryBtns = document.querySelectorAll('.category-btn');
        this.productCards = document.querySelectorAll('.product-card');
        this.init();
    }
    init() {
        this.categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => this.filterProducts(btn));
        });
    }
    filterProducts(btn) {
        const category = btn.getAttribute('data-category');
        this.categoryBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.productCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            if (category === 'all' || cardCategory === category) {
                card.style.display = 'block';
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            } else {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    }
}
const productFilter = new ProductFilter();
class ShoppingCart {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.cartCount = document.querySelector('.cart-count');
        this.addToCartBtns = document.querySelectorAll('.btn-add-cart');
        this.updateCartCount();
        this.attachEventListeners();
    }
    attachEventListeners() {
        this.addToCartBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productCard = e.target.closest('.product-card');
                const productTitle = productCard.querySelector('.product-title').textContent;
                const productPrice = productCard.querySelector('.price-current').textContent;
                this.addToCart({
                    title: productTitle,
                    price: productPrice
                });
                this.showNotification('âœ… Produit ajoutÃ© au panier !');
            });
        });
    }
    addToCart(product) {
        this.cart.push(product);
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.updateCartCount();
    }
    updateCartCount() {
        if (this.cartCount) {
            this.cartCount.textContent = this.cart.length;
        }
    }
    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 1rem 2rem;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
            z-index: 10000;
            font-weight: 600;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}
class QuickViewModal {
    constructor() {
        this.quickViewBtns = document.querySelectorAll('.btn-quick-view');
        this.modal = null;
        this.quickViewBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productCard = e.target.closest('.product-card');
                this.showModal(productCard);
            });
        });
        this.createStyles();
    }
    createStyles() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    opacity: 0;
                    transform: translateX(100px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            @keyframes slideOut {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(100px);
                }
            }
            @keyframes modalFadeIn {
                from {
                    opacity: 0;
                    transform: scale(0.9);
                }
                to {
                    opacity: 1;
                    transform: scale(1);
                }
            }
        `;
        document.head.appendChild(style);
    }
    showModal(productCard) {
        const title = productCard.querySelector('.product-title').textContent;
        const description = productCard.querySelector('.product-description').textContent;
        const priceItems = productCard.querySelectorAll('.price-item');
        const firstPrice = priceItems[0] ? priceItems[0].querySelector('strong').textContent : '19.99â‚¬';
        const image = productCard.querySelector('.product-image img').src;
        const rating = productCard.querySelector('.product-rating span').textContent;
        const modalHTML = `
            <div class="modal-overlay" style="
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.8);
                backdrop-filter: blur(10px);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                animation: modalFadeIn 0.3s ease;
            ">
                <div class="modal-content" style="
                    background: #1e1e2e;
                    border-radius: 20px;
                    max-width: 800px;
                    width: 90%;
                    max-height: 90vh;
                    overflow-y: auto;
                    position: relative;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                ">
                    <button class="modal-close" style="
                        position: absolute;
                        top: 1rem;
                        right: 1rem;
                        background: rgba(255, 255, 255, 0.1);
                        border: none;
                        color: white;
                        width: 40px;
                        height: 40px;
                        border-radius: 50%;
                        cursor: pointer;
                        font-size: 1.5rem;
                        transition: all 0.3s ease;
                    ">&times;</button>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; padding: 2rem;">
                        <div>
                            <img src="${image}" alt="${title}" style="
                                width: 100%;
                                height: 400px;
                                object-fit: cover;
                                border-radius: 12px;
                            ">
                        </div>
                        <div>
                            <h2 style="font-size: 2rem; margin-bottom: 1rem; font-weight: 800;">${title}</h2>
                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                                <span style="color: #f59e0b;">⭐</span>
                                <span style="font-weight: 600;">${rating}</span>
                                <span style="color: #6b6b7f;">(256 avis)</span>
                            </div>
                            <p style="color: #b4b4c5; line-height: 1.8; margin-bottom: 2rem;">${description}</p>
                            <div style="font-size: 2.5rem; font-weight: 800; color: #6366f1; margin-bottom: 2rem;">${firstPrice}</div>
                            <button class="modal-add-cart" style="
                                width: 100%;
                                padding: 1.25rem;
                                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                                color: white;
                                border: none;
                                border-radius: 12px;
                                font-size: 1.125rem;
                                font-weight: 600;
                                cursor: pointer;
                                transition: all 0.3s ease;
                            ">
                                🛒 Buy Now
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        this.modal = document.createElement('div');
        this.modal.innerHTML = modalHTML;
        document.body.appendChild(this.modal);
        const closeBtn = this.modal.querySelector('.modal-close');
        const overlay = this.modal.querySelector('.modal-overlay');
        closeBtn.addEventListener('click', () => this.closeModal());
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) this.closeModal();
        });
        const addCartBtn = this.modal.querySelector('.modal-add-cart');
        addCartBtn.addEventListener('click', () => {
            this.closeModal();
            setTimeout(() => {
                const productCard = document.querySelector('.product-card');
                const productId = productCard.getAttribute('data-product-id');
                const purchaseModal = new PurchaseModal();
                purchaseModal.open(productId, title);
            }, 300);
        });
    }
    closeModal() {
        if (this.modal) {
            this.modal.remove();
            this.modal = null;
        }
    }
}
class ProductSearch {
    constructor() {
        this.searchInput = document.querySelector('.hero-search input');
        this.searchBtn = document.querySelector('.search-btn');
        if (this.searchInput) {
            this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value, false));
            this.searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSearch(this.searchInput.value, true);
                }
            });
            this.searchBtn.addEventListener('click', () => this.handleSearch(this.searchInput.value, true));
        }
    }
    handleSearch(query, shouldScroll = false) {
        const productCards = document.querySelectorAll('.product-card');
        const lowerQuery = query.toLowerCase().trim();
        if (lowerQuery === '') {
            productCards.forEach(card => {
                card.style.display = 'block';
            });
            return;
        }
        productCards.forEach(card => {
            const title = card.querySelector('.product-title').textContent.toLowerCase();
            const description = card.querySelector('.product-description').textContent.toLowerCase();
            if (title.includes(lowerQuery) || description.includes(lowerQuery)) {
                card.style.display = 'block';
                card.style.animation = 'fadeIn 0.5s ease';
            } else {
                card.style.display = 'none';
            }
        });
        if (shouldScroll) {
            const productsSection = document.getElementById('products');
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }
}
class ScrollReveal {
    constructor() {
        this.elements = document.querySelectorAll('.product-card, .review-card, .feature-card-lg, .stat-card');
        this.options = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };
        this.observer = new IntersectionObserver(this.handleIntersection.bind(this), this.options);
        this.elements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'all 0.6s ease';
            this.observer.observe(el);
        });
    }
    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }
}
class MobileMenu {
    constructor() {
        this.toggle = document.querySelector('.mobile-menu-toggle');
        this.navLinks = document.querySelector('.nav-links');
        if (this.toggle) {
            this.toggle.addEventListener('click', () => this.toggleMenu());
        }
    }
    toggleMenu() {
        this.navLinks.classList.toggle('active');
        if (this.navLinks.classList.contains('active')) {
            this.navLinks.style.cssText = `
                display: flex;
                flex-direction: column;
                position: absolute;
                top: 80px;
                left: 0;
                right: 0;
                background: rgba(10, 10, 15, 0.98);
                backdrop-filter: blur(20px);
                padding: 2rem;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                gap: 1.5rem;
            `;
        } else {
            this.navLinks.style.display = '';
        }
    }
}
document.addEventListener('DOMContentLoaded', () => {
    new ParticlesBackground();
    new CounterAnimation();
    new ProductFilter();
    new ShoppingCart();
    new QuickViewModal();
    new ProductSearch();
    new ScrollReveal();
    new MobileMenu();
    new ReviewsCarousel();
    console.log('ðŸš€ Eclipse Shop initialized successfully!');
});
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});
class CurrencySelector {
    constructor() {
        this.currencySelect = document.getElementById('currencySelect');
        this.currencyIcon = document.getElementById('currencyIcon');
        this.currentCurrency = 'EUR';
        if (this.currencySelect) {
            this.init();
        }
    }
    init() {
        const savedCurrency = localStorage.getItem('selectedCurrency') || 'EUR';
        this.currentCurrency = savedCurrency;
        this.currencySelect.value = savedCurrency;
        this.updateIcon(savedCurrency);
        this.currencySelect.addEventListener('change', (e) => {
            const newCurrency = e.target.value;
            this.changeCurrency(newCurrency);
        });
    }
    changeCurrency(currency) {
        this.currentCurrency = currency;
        localStorage.setItem('selectedCurrency', currency);
        this.updateIcon(currency);
        this.convertPrices(currency);
    }
    updateIcon(currency) {
        const icons = {
            'EUR': 'fa-euro-sign',
            'USD': 'fa-dollar-sign',
            'GBP': 'fa-pound-sign'
        };
        this.currencyIcon.className = `fas ${icons[currency] || 'fa-euro-sign'}`;
    }
    convertPrices(currency) {
        const rates = {
            'EUR': 1,
            'USD': 1.10,
            'GBP': 0.85
        };
        const symbols = {
            'EUR': 'â‚¬',
            'USD': '$',
            'GBP': 'Â£'
        };
        document.querySelectorAll('.price-item strong, .purchase-option-price, .price-current').forEach(priceElement => {
            let priceText = priceElement.textContent;
            let priceMatch = priceText.match(/[\d.,]+/);
            if (priceMatch) {
                let basePrice = parseFloat(priceMatch[0].replace(',', '.'));
                let convertedPrice = basePrice * rates[currency];
                let formattedPrice = convertedPrice.toFixed(2).replace('.', ',');
                priceElement.textContent = formattedPrice + symbols[currency];
            }
        });
        this.showNotification(`Devise changÃ©e en ${currency}`);
    }
    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 1rem 2rem;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
            z-index: 10000;
            font-weight: 600;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}
document.addEventListener('DOMContentLoaded', () => {
    new ParticlesBackground();
    new CounterAnimation();
    new CurrencySelector();
    new ProductFilter();
    new ShoppingCart();
    new QuickViewModal();
    new ProductSearch();
    new ScrollReveal();
    new PurchaseModal();
});
class PurchaseModal {
    constructor() {
        this.modalOverlay = document.getElementById('purchaseModalOverlay');
        this.modalTitle = document.getElementById('purchaseModalTitle');
        this.modalSubtitle = document.getElementById('purchaseModalSubtitle');
        this.modalOptions = document.getElementById('purchaseModalOptions');
        this.closeBtn = document.getElementById('closePurchaseModal');
        this.init();
    }
    init() {
        this.closeBtn.addEventListener('click', () => this.close());
        this.modalOverlay.addEventListener('click', (e) => {
            if (e.target === this.modalOverlay) this.close();
        });
        document.querySelectorAll('.btn-add-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const productCard = e.target.closest('.product-card');
                const productId = productCard.getAttribute('data-product-id');
                const productTitle = productCard.querySelector('.product-title').textContent;
                this.open(productId, productTitle);
            });
        });
    }
    open(productId, productTitle) {
        if (!MYSELLAUTH_LINKS[productId]) {
            alert('Configuration manquante pour ce produit. Veuillez contacter le support.');
            return;
        }
        this.modalTitle.textContent = productTitle;
        this.modalSubtitle.textContent = 'Choose the duration that suits you';
        const links = MYSELLAUTH_LINKS[productId];
        this.modalOptions.innerHTML = Object.entries(links).map(([option, url]) => {
            const productCard = document.querySelector(`[data-product-id="${productId}"]`);
            const priceItems = productCard.querySelectorAll('.price-item');
            let price = '';
            let displayLabel = option;
            if (option === '1 Jour') {
                displayLabel = '1 Day';
            } else if (option === '7 Jours') {
                displayLabel = '7 Days';
            } else if (option === '31 Jours') {
                displayLabel = '31 Days';
            } else if (option === 'Semaine') {
                displayLabel = 'Week';
            } else if (option === 'Mois') {
                displayLabel = 'Month';
            }
            priceItems.forEach(item => {
                const itemText = item.textContent;
                if ((itemText.includes('1 Day') && option === '1 Jour') || 
                    (itemText.includes('7 Days') && option === '7 Jours') || 
                    (itemText.includes('31 Days') && option === '31 Jours') ||
                    (itemText.includes('Week') && option === 'Semaine') || 
                    (itemText.includes('Month') && option === 'Mois') || 
                    (itemText.includes('Lifetime') && option === 'Lifetime')) {
                    price = item.querySelector('strong').textContent;
                }
            });
            return `
                <div class="purchase-option" onclick="window.location.href='${url}'">
                    <div class="purchase-option-info">
                        <div class="purchase-option-label">${displayLabel}</div>
                        <div class="purchase-option-price">${price}</div>
                    </div>
                    <div class="purchase-option-icon">
                        <i class="fas fa-arrow-right"></i>
                    </div>
                </div>
            `;
        }).join('');
        this.modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    close() {
        this.modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}
class ReviewsCarousel {
    constructor() {
        this.carousel = document.querySelector('.reviews-carousel');
        this.prevBtn = document.querySelector('.carousel-prev');
        this.nextBtn = document.querySelector('.carousel-next');
        this.dotsContainer = document.querySelector('.carousel-dots');
        if (!this.carousel) return;
        this.cards = Array.from(this.carousel.querySelectorAll('.review-card'));
        this.currentIndex = 0;
        this.cardsToShow = 3;
        this.autoplayInterval = null;
        this.autoplayDelay = 5000;
        this.init();
    }
    init() {
        this.createDots();
        this.updateCarousel();
        this.attachEvents();
        this.startAutoplay();
        window.addEventListener('resize', () => {
            this.updateCardsToShow();
            this.updateCarousel();
        });
        this.updateCardsToShow();
    }
    updateCardsToShow() {
        if (window.innerWidth < 768) {
            this.cardsToShow = 1;
        } else if (window.innerWidth < 1024) {
            this.cardsToShow = 2;
        } else {
            this.cardsToShow = 3;
        }
    }
    createDots() {
        const totalPages = Math.ceil(this.cards.length / this.cardsToShow);
        this.dotsContainer.innerHTML = '';
        for (let i = 0; i < totalPages; i++) {
            const dot = document.createElement('div');
            dot.classList.add('carousel-dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => this.goToPage(i));
            this.dotsContainer.appendChild(dot);
        }
    }
    attachEvents() {
        this.prevBtn.addEventListener('click', () => {
            this.prev();
            this.resetAutoplay();
        });
        this.nextBtn.addEventListener('click', () => {
            this.next();
            this.resetAutoplay();
        });
        this.carousel.addEventListener('mouseenter', () => this.stopAutoplay());
        this.carousel.addEventListener('mouseleave', () => this.startAutoplay());
    }
    updateCarousel() {
        const containerWidth = this.carousel.parentElement.offsetWidth - 160; // Minus padding
        const cardWidth = containerWidth / this.cardsToShow;
        const gap = 32; // 2rem in pixels
        const totalGap = gap * (this.cardsToShow - 1);
        const adjustedCardWidth = (containerWidth - totalGap) / this.cardsToShow;
        this.cards.forEach(card => {
            card.style.minWidth = `${adjustedCardWidth}px`;
            card.style.maxWidth = `${adjustedCardWidth}px`;
        });
        const offset = -(this.currentIndex * (adjustedCardWidth + gap) * this.cardsToShow);
        this.carousel.style.transform = `translateX(${offset}px)`;
        const dots = this.dotsContainer.querySelectorAll('.carousel-dot');
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentIndex);
        });
    }
    next() {
        const maxIndex = Math.ceil(this.cards.length / this.cardsToShow) - 1;
        this.currentIndex = (this.currentIndex + 1) > maxIndex ? 0 : this.currentIndex + 1;
        this.updateCarousel();
    }
    prev() {
        const maxIndex = Math.ceil(this.cards.length / this.cardsToShow) - 1;
        this.currentIndex = (this.currentIndex - 1) < 0 ? maxIndex : this.currentIndex - 1;
        this.updateCarousel();
    }
    goToPage(pageIndex) {
        this.currentIndex = pageIndex;
        this.updateCarousel();
        this.resetAutoplay();
    }
    startAutoplay() {
        this.autoplayInterval = setInterval(() => {
            this.next();
        }, this.autoplayDelay);
    }
    stopAutoplay() {
        if (this.autoplayInterval) {
            clearInterval(this.autoplayInterval);
            this.autoplayInterval = null;
        }
    }
    resetAutoplay() {
        this.stopAutoplay();
        this.startAutoplay();
    }
}
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
