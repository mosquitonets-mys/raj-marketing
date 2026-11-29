// assets/js/header-footer.js

// 1. Inject Custom Header & Footer CSS
const injectStyles = () => {
    const style = document.createElement('style');
    style.innerHTML = `
        /* --- HEADER STYLES --- */
        .site-header {
            position: sticky; top: 0; z-index: 1000;
            background: linear-gradient(90deg, #111, #222, #111);
            padding: 15px 20px; display: flex; justify-content: space-between; align-items: center;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3); border-bottom: 2px solid #D4AF37;
            font-family: 'Poppins', sans-serif;
        }
        
        .logo-container { display: flex; align-items: center; z-index: 1001; text-decoration: none; }
        
        /* UPGRADED SILVER WITH GOLD SHINE ANIMATION */
        .brand-name {
            font-family: 'Playfair Display', serif; 
            font-size: 24px; 
            font-weight: 700; 
            letter-spacing: 1px;
            
            /* Silver Base with Gold Shine gradient */
            background: linear-gradient(
                -45deg, 
                #bdc3c7 0%, 
                #ffffff 20%, 
                #D4AF37 50%, 
                #ffffff 80%, 
                #bdc3c7 100%
            );
            background-size: 200% auto;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            
            /* Gold Spark/Glow Effect */
            text-shadow: 0 0 8px rgba(212, 175, 55, 0.3);
            
            /* Animation */
            animation: goldShineText 4s linear infinite;
        }

        @keyframes goldShineText {
            0% { background-position: 0% center; }
            100% { background-position: 200% center; }
        }

        /* Header Navigation (Desktop) */
        .header-nav { display: none; align-items: center; }
        .header-nav a {
            color: #ccc; text-decoration: none; font-size: 14px; margin-left: 25px; 
            transition: color 0.3s; font-weight: 500;
        }
        .header-nav a:hover { color: #D4AF37; }

        /* Mobile Hamburger */
        .hamburger { display: flex; flex-direction: column; gap: 5px; cursor: pointer; z-index: 1001; padding: 5px; }
        .hamburger span { display: block; width: 25px; height: 3px; background-color: #D4AF37; transition: all 0.3s ease; }
        .hamburger.active span:nth-child(1) { transform: translateY(8px) rotate(45deg); }
        .hamburger.active span:nth-child(2) { opacity: 0; }
        .hamburger.active span:nth-child(3) { transform: translateY(-8px) rotate(-45deg); }
        
        /* Mobile Menu Overlay */
        .mobile-menu {
            position: fixed; top: 0; left: 100%; width: 100%; height: 100vh; background-color: #111418;
            display: flex; flex-direction: column; justify-content: center; align-items: center;
            transition: left 0.3s ease; z-index: 1000; font-family: 'Poppins', sans-serif;
        }
        .mobile-menu.active { left: 0; }
        .mobile-menu a { color: #ffffff; text-decoration: none; font-size: 24px; margin: 15px 0; transition: color 0.3s; }
        .mobile-menu a:hover { color: #D4AF37; }

        /* --- FOOTER STYLES (Unchanged) --- */
        .site-footer { background-color: #0d1117; color: #c9d1d9; padding: 60px 20px 20px 20px; font-family: 'Poppins', sans-serif; margin-top: 50px; }
        .footer-container { max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: 1fr; gap: 40px; }
        .footer-brand-name { font-family: 'Poppins', sans-serif; font-size: 28px; font-weight: 700; color: #fff; margin-bottom: 15px; }
        .footer-desc { font-size: 14px; color: #8b949e; line-height: 1.8; margin-bottom: 20px; max-width: 400px; }
        .footer-col h4 { color: #fff; font-size: 16px; margin-bottom: 20px; font-weight: 600; position: relative; }
        .footer-col h4::after { content: ''; position: absolute; left: 0; bottom: -8px; width: 30px; height: 2px; background-color: #D4AF37; }
        .footer-col ul { list-style: none; padding: 0; margin: 0; }
        .footer-col ul li { margin-bottom: 12px; }
        .footer-col ul li a { color: #8b949e; text-decoration: none; font-size: 14px; transition: color 0.3s ease, padding-left 0.3s ease; }
        .footer-col ul li a:hover { color: #D4AF37; padding-left: 5px; }
        .contact-info { display: flex; flex-direction: column; gap: 15px; }
        .contact-item { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; color: #8b949e; }
        .contact-item svg { fill: #D4AF37; width: 18px; height: 18px; flex-shrink: 0; margin-top: 3px; }
        .wa-link { display: inline-flex; align-items: center; background-color: #25D366; color: white; text-decoration: none; padding: 10px 20px; border-radius: 25px; font-weight: 600; font-size: 14px; margin-top: 15px; transition: background 0.3s; width: fit-content; }
        .wa-link:hover { background-color: #128C7E; color: white; }
        .footer-bottom { max-width: 1200px; margin: 40px auto 0 auto; padding-top: 20px; border-top: 1px solid #30363d; text-align: center; font-size: 13px; color: #8b949e; }

        @media (min-width: 768px) {
            .footer-container { grid-template-columns: 2fr 1fr 1fr 1.5fr; }
        }
        @media (min-width: 1024px) {
            .header-nav { display: flex; }
            .hamburger, .mobile-menu { display: none; }
        }
    `;
    document.head.appendChild(style);
};

// 2. Define Upgraded Header HTML (No CTA button, Full Name)
const headerHTML = `
<header class="site-header">
    <a href="index.html" class="logo-container">
        <span class="brand-name">Raj Marketing Mysore</span>
    </a>
    
    <!-- Right Side: Desktop Menu only -->
    <nav class="header-nav">
        <a href="index.html">Home</a>
        <a href="products.html">Products</a>
        <a href="index.html#calculator">Estimate</a>
        <a href="#footer">Contact</a>
    </nav>

    <!-- Right Side: Mobile Hamburger -->
    <div class="hamburger" id="hamburger">
        <span></span><span></span><span></span>
    </div>
</header>

<!-- Mobile Menu Overlay -->
<div class="mobile-menu" id="mobile-menu">
    <a href="index.html" class="menu-link">Home</a>
    <a href="products.html" class="menu-link">Products</a>
    <a href="index.html#calculator" class="menu-link">Estimate</a>
    <a href="#footer" class="menu-link">Contact</a>
</div>
`;

// 3. Define Footer HTML (Unchanged)
const footerHTML = `
<footer class="site-footer" id="footer">
    <div class="footer-container">
        <div class="footer-brand">
            <h2 class="footer-brand-name">Raj Marketing Mysore</h2>
            <p class="footer-desc">Your trusted local partner for premium, made-to-measure mosquito protection systems. We provide practical, durable, and aesthetically pleasing solutions for windows and doors across Mysore and surrounding areas.</p>
        </div>
        <div class="footer-col">
            <h4>Quick Links</h4>
            <ul>
                <li><a href="index.html">Home</a></li>
                <li><a href="products.html">Products</a></li>
                <li><a href="index.html#calculator">Request Estimate</a></li>
                <li><a href="#footer">Service Areas</a></li>
            </ul>
        </div>
        <div class="footer-col">
            <h4>Products</h4>
            <ul>
                <li><a href="products.html">Velcro Mosquito Nets</a></li>
                <li><a href="products.html">Aluminium Frame Nets</a></li>
                <li><a href="products.html">Pleated Screen Doors</a></li>
                <li><a href="products.html">Sliding Mesh Systems</a></li>
            </ul>
        </div>
        <div class="footer-col">
            <h4>Contact Us</h4>
            <div class="contact-info">
                <div class="contact-item">
                    <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                    <span>123 Main Road, Mysore,<br>Karnataka 570001</span>
                </div>
                <div class="contact-item">
                    <svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
                    <span>+91 98765 43210</span>
                </div>
            </div>
            <a href="https://wa.me/919876543210" target="_blank" class="wa-link">Chat on WhatsApp</a>
        </div>
    </div>
    <div class="footer-bottom">
        <p>&copy; <span id="year"></span> Raj Marketing Mysore. All rights reserved.</p>
    </div>
</footer>
`;

// 4. Inject into DOM and Initialize
document.addEventListener('DOMContentLoaded', () => {
    injectStyles();

    const headerContainer = document.getElementById('siteHeader');
    const footerContainer = document.getElementById('siteFooter');

    if (headerContainer) headerContainer.innerHTML = headerHTML;
    if (footerContainer) footerContainer.innerHTML = footerHTML;

    // Set Dynamic Year
    const yearSpan = document.getElementById('year');
    if (yearSpan) yearSpan.textContent = new Date().getFullYear();

    // Mobile Menu Logic
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuLinks = document.querySelectorAll('.menu-link');

    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobileMenu.classList.toggle('active');
        });

        menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                mobileMenu.classList.remove('active');
            });
        });
    }
});
