import os
import re

HEADER_TEMPLATE = """  <header class="header">
    <div class="container nav-wrapper">
      <a href="home-1.html" class="logo">
        <i data-lucide="graduation-cap"></i>
        Edu<span>Forge</span>
      </a>
      <nav>
        <ul class="nav-menu" id="navMenu">
          <li class="dropdown">
            <a href="#" class="nav-link">Home <i data-lucide="chevron-down" style="width:16px;height:16px;"></i></a>
            <div class="dropdown-menu">
              <a href="home-1.html" class="dropdown-item">
                <div class="dropdown-icon primary-light"><i data-lucide="cpu"></i></div>
                <div class="dropdown-content">
                  <div class="dropdown-title">Home 1 (AI Platform)</div>
                  <div class="dropdown-desc">AI-powered course creator &amp; engine</div>
                </div>
              </a>
              <a href="home-2.html" class="dropdown-item">
                <div class="dropdown-icon secondary-light"><i data-lucide="users"></i></div>
                <div class="dropdown-content">
                  <div class="dropdown-title">Home 2 (Creator Economy)</div>
                  <div class="dropdown-desc">Monetize content &amp; scale learning</div>
                </div>
              </a>
            </div>
          </li>
          <li><a href="about.html" class="nav-link">About</a></li>
          <li><a href="services.html" class="nav-link">Services</a></li>
          <li><a href="courses.html" class="nav-link">Courses</a></li>
          <li><a href="blog.html" class="nav-link">Blog</a></li>
          <li><a href="contact.html" class="nav-link">Contact</a></li>
          <li class="dropdown">
            <a href="#" class="nav-link">Dashboards <i data-lucide="chevron-down" style="width:16px;height:16px;"></i></a>
            <div class="dropdown-menu">
              <a href="admin-dashboard.html" class="dropdown-item">
                <div class="dropdown-icon accent-light"><i data-lucide="shield"></i></div>
                <div class="dropdown-content">
                  <div class="dropdown-title">Admin Dashboard</div>
                  <div class="dropdown-desc">Manage users, metrics &amp; billing</div>
                </div>
              </a>
              <a href="learner-dashboard.html" class="dropdown-item">
                <div class="dropdown-icon primary-light"><i data-lucide="book-open"></i></div>
                <div class="dropdown-content">
                  <div class="dropdown-title">Learner Dashboard</div>
                  <div class="dropdown-desc">Track progress, certificates &amp; quizzes</div>
                </div>
              </a>
            </div>
          </li>
          <li class="nav-actions mobile-active" id="navActions">
            <div class="mobile-actions-grid">
              <button class="toggle-btn rtl-toggle" id="mobileRtlToggle" title="Toggle Layout Direction"><i data-lucide="arrow-left-right"></i><span class="toggle-text">RTL</span></button>
              <button class="toggle-btn dark-mode-toggle" id="mobileDarkModeToggle" title="Toggle Dark Mode"><i data-lucide="moon"></i><span class="toggle-text">Dark Mode</span></button>
            </div>
            <div class="mobile-auth-grid">
              <a href="login.html" class="btn btn-secondary btn-sm text-center">Login</a>
              <a href="register.html" class="btn btn-primary btn-sm text-center">Register</a>
            </div>
          </li>
        </ul>
      </nav>
      <div class="nav-actions">
        <button class="toggle-btn rtl-toggle" id="rtlToggle" title="Toggle Layout Direction"><i data-lucide="arrow-left-right"></i><span class="toggle-text">RTL</span></button>
        <button class="toggle-btn dark-mode-toggle" id="darkModeToggle" title="Toggle Dark Mode"><i data-lucide="moon"></i><span class="toggle-text">Dark Mode</span></button>
        <a href="login.html" class="btn btn-secondary btn-sm">Login</a>
        <a href="register.html" class="btn btn-primary btn-sm">Register</a>
      </div>
      <button class="toggle-btn mobile-toggle" id="mobileToggle" aria-label="Toggle Menu">
        <i data-lucide="menu"></i>
      </button>
    </div>
  </header>"""

FOOTER_TEMPLATE = """  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="home-1.html" class="logo footer-logo">
            <i data-lucide="graduation-cap"></i> Edu<span>Forge</span>
          </a>
          <p style="font-size:0.92rem; line-height:1.7; margin-bottom:1.5rem; color:var(--text-secondary);">
            Premium AI-powered learning platform for skills that matter. Build projects, earn credentials, and accelerate your career.
          </p>
          <div style="display:flex; gap:1rem; font-size:1.15rem; color:var(--text-muted);">
            <a href="#" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-muted)'"><i class="fa-brands fa-x-twitter"></i></a>
            <a href="#" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-muted)'"><i class="fa-brands fa-github"></i></a>
            <a href="#" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-muted)'"><i class="fa-brands fa-discord"></i></a>
            <a href="#" style="transition:color 0.2s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-muted)'"><i class="fa-brands fa-linkedin"></i></a>
          </div>
        </div>
        
        <div>
          <h4 style="margin-bottom:1.5rem; font-weight:700;">Platform</h4>
          <ul class="footer-links">
            <li><a href="courses.html">Course Catalog</a></li>
            <li><a href="pricing.html">Pricing Plans</a></li>
            <li><a href="services.html">Platform Services</a></li>
            <li><a href="success-stories.html">Success Stories</a></li>
          </ul>
        </div>
        
        <div>
          <h4 style="margin-bottom:1.5rem; font-weight:700;">Company</h4>
          <ul class="footer-links">
            <li><a href="about.html">About Us</a></li>
            <li><a href="blog.html">Resources Blog</a></li>
            <li><a href="faq.html">FAQ Help</a></li>
            <li><a href="contact.html">Contact Us</a></li>
          </ul>
        </div>
        
        <div>
          <h4 style="margin-bottom:1.5rem; font-weight:700;">Newsletter</h4>
          <p style="font-size:0.9rem; margin-bottom:1rem; color:var(--text-secondary); line-height:1.6;">
            Get weekly course recommendations and EdTech insights.
          </p>
          <form style="display:flex; flex-direction:column; gap:0.5rem; max-width:240px;" onsubmit="event.preventDefault(); this.innerHTML='<p style=\'color:#10b981;font-size:0.85rem;font-weight:600;\'>✓ Subscribed! Check your inbox.</p>';">
            <input type="email" placeholder="Your email" class="form-control" style="padding:0.45rem 0.75rem; font-size:0.825rem; border-radius:8px; border:1.5px solid var(--border-color);" required>
            <button class="btn btn-primary btn-sm" type="submit" style="justify-content:center; padding:0.45rem 1rem;">Subscribe</button>
          </form>
        </div>
      </div>
      
      <div class="footer-bottom">
        <div>&copy; 2026 EduForge Inc. All rights reserved. Built with high-end SaaS UX layouts.</div>
        <div class="pp" style="display:flex; gap:1.5rem;">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
        </div>
      </div>
    </div>
  </footer>"""

html_files = [
    "about.html", "blog-details.html", "blog.html", "contact.html",
    "courses.html", "faq.html", "home-1.html",
    "home-2.html", "instructors.html",
    "pricing.html", "services.html", "success-stories.html"
]

workspace_dir = r"d:\HTML Pages\Online Course Creator  EdTech Business"

header_pattern = re.compile(r'<header class="header">.*?</header>', re.DOTALL)
footer_pattern = re.compile(r'<footer class="footer">.*?</footer>', re.DOTALL)

for filename in html_files:
    filepath = os.path.join(workspace_dir, filename)
    if not os.path.exists(filepath):
        print(f"Skipping {filename} as it does not exist.")
        continue
    
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    h_matches = header_pattern.findall(content)
    f_matches = footer_pattern.findall(content)
    
    print(f"File: {filename} -> Headers found: {len(h_matches)}, Footers found: {len(f_matches)}")
    
    # Replace header and footer
    new_content = header_pattern.sub(HEADER_TEMPLATE, content)
    new_content = footer_pattern.sub(FOOTER_TEMPLATE, new_content)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print(f"Successfully processed {filename}")
