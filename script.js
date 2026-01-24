import { db, collection, getDocs, doc, getDoc, addDoc } from './firebase-config.js';

(function () {
  "use strict";

  // Helper function for delays
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Sets the current year in the footer
  const setYear = () => {
    const yearEl = document.getElementById("year");
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  };

  // IntersectionObserver for reveal-on-scroll animations
  const setupRevealAnimations = () => {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("pending"); // Reveal on scroll
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll(".reveal").forEach((el) => {
      el.classList.add("pending"); // Hide initially via JS
      observer.observe(el);
    });
  };

  // Typing animation for quotes
  const typeQuotes = async () => {
    const typingEl = document.getElementById("quoteTyping");
    if (!typingEl) return;

    // Explicitly set visible styles just in case CSS failed
    typingEl.style.opacity = "1";
    typingEl.style.visibility = "visible";

    const quotes = [
      "“Believe you can and you're halfway there.” — Theodore Roosevelt",
      "“Opportunities don’t happen. You create them.” — Chris Grosser",
      "“Success is not final; failure is not fatal: It is the courage to continue that counts.” — Winston Churchill",
      "“Act as if what you do makes a difference. It does.” — William James",
      "“The future belongs to those who learn more skills and combine them in creative ways.” — Robert Greene",
    ];

    const typingSpeed = 60;
    const deletingSpeed = 30;
    const pauseBetweenQuotes = 2000;
    let quoteIndex = 0;

    while (true) {
      const quote = quotes[quoteIndex];
      // Typing
      for (let i = 0; i <= quote.length; i++) {
        if (!typingEl) break;
        typingEl.textContent = quote.substring(0, i);
        await sleep(typingSpeed);
      }

      await sleep(pauseBetweenQuotes);

      // Deleting
      for (let i = quote.length; i >= 0; i--) {
        if (!typingEl) break;
        typingEl.textContent = quote.substring(0, i);
        await sleep(deletingSpeed);
      }

      await sleep(500);
      quoteIndex = (quoteIndex + 1) % quotes.length;
    }
  };

  // Modal functionality
  const setupModal = () => {
    const modalOverlay = document.getElementById("modalOverlay");
    if (!modalOverlay) return;

    const modalImage = document.getElementById("modalImage");
    const modalTitle = document.getElementById("modalTitle");
    const modalSubtitle = document.getElementById("modalSubtitle");
    const modalDescription = document.getElementById("modalDescription");
    const modalLink = document.getElementById("modalLink");
    const modalCloseBtn = document.getElementById("modalCloseBtn");

    const openModal = ({ title, img, subtitle, desc, link }) => {
      modalTitle.textContent = title || "";
      modalImage.src = img || "";
      modalImage.alt = title || "Preview";
      // Hide image if empty
      modalImage.style.display = img ? 'block' : 'none';

      modalSubtitle.textContent = subtitle || "";
      modalDescription.textContent = desc || "";

      if (link && link !== "#" && link !== "") {
        modalLink.href = link;
        modalLink.style.display = "inline-flex";
      } else {
        modalLink.style.display = "none";
      }
      modalOverlay.classList.add("show");
      document.body.classList.add("modal-open");
    };

    const closeModal = () => {
      modalOverlay.classList.remove("show");
      document.body.classList.remove("modal-open");
    };

    // Event delegation for dynamic items
    document.body.addEventListener('click', (e) => {
      const card = e.target.closest('.project-card, .cert-card');
      if (card) {
        openModal({
          title: card.dataset.title,
          img: card.dataset.img,
          subtitle: card.dataset.tech || card.dataset.org,
          desc: card.dataset.desc,
          link: card.dataset.link,
        });
      }
    });

    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  };

  // Fetch and Render Dynamic Content
  const loadDynamicContent = async () => {
    try {
      console.log("Loading dynamic content...");

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.remove("pending");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );

      // 1. Profile / Bio
      const profileSnap = await getDoc(doc(db, 'settings', 'profile'));
      if (profileSnap.exists()) {
        const p = profileSnap.data();
        if (p.heroTitle) document.getElementById('hero-title-text').innerHTML = p.heroTitle;
        if (p.bio) document.getElementById('bio-text').innerHTML = p.bio.replace(/\n/g, '<br>');
        if (p.name) document.getElementById('profile-name-text').textContent = p.name;
        if (p.role) document.getElementById('profile-role-text').textContent = p.role;
        if (p.location) document.getElementById('profile-location-text').textContent = p.location;
        if (p.profileImg) document.getElementById('profile-img').src = p.profileImg;
      }

      // 2. Projects
      try {
        const projectsSnapshot = await getDocs(collection(db, 'projects'));
        const projectsContainer = document.querySelector('#projects .scroll-row');
        const allProjectsGrid = document.getElementById('all-projects-grid');
        const containers = [];
        if (projectsContainer) containers.push(projectsContainer);
        if (allProjectsGrid) containers.push(allProjectsGrid);

        if (!projectsSnapshot.empty) {
          if (containers.length > 0) {
            containers.forEach(c => c.innerHTML = '');

            projectsSnapshot.forEach(doc => {
              const data = doc.data();
              const card = document.createElement('div');
              card.className = 'card project-card reveal pending';
              card.dataset.title = data.title;
              card.dataset.img = data.img || '';
              card.dataset.tech = data.subtitle;
              card.dataset.desc = data.desc;
              card.dataset.link = data.link;

              card.innerHTML = `
                            <div class="card-header">
                                <h3 class="card-title">${data.title}</h3>
                                <span class="card-pill">New</span>
                            </div>
                            <div class="project-thumb-wrap">
                                 <img src="${data.img || 'images/placeholder.jpg'}" alt="${data.title}" class="project-thumb" loading="lazy" decoding="async" onerror="this.style.display='none'">
                            </div>
                            <div class="card-body">${data.desc}</div>
                            <div class="card-tags">
                                <span class="tag">${data.subtitle}</span>
                            </div>
                        `;
              containers.forEach(c => {
                const clone = card.cloneNode(true);
                c.appendChild(clone);
                observer.observe(clone);
              });
            });
          }
        } else {
          // Database is empty - Clear static placeholders on Home too so user knows!
          if (projectsContainer) projectsContainer.innerHTML = '<p class="text-center" style="width:100%">No projects added to database yet.</p>';
          if (allProjectsGrid) allProjectsGrid.innerHTML = '<p style="text-align:center; color: #94a3b8;">No projects found in database.</p>';
        }
      } catch (err) {
        console.error("Projects load error:", err);
        const allProjectsGrid = document.getElementById('all-projects-grid');
        if (allProjectsGrid) allProjectsGrid.innerHTML = '<p style="color: red; text-align:center;">Failed to load projects. Check console.</p>';
      }

      // 3. Certifications
      try {
        const certSnapshot = await getDocs(collection(db, 'certificates'));
        const certContainer = document.querySelector('#certifications .scroll-row');
        const allCertsGrid = document.getElementById('all-certifications-grid');
        const containers = [];
        if (certContainer) containers.push(certContainer);
        if (allCertsGrid) containers.push(allCertsGrid);

        if (!certSnapshot.empty) {
          if (containers.length > 0) {
            containers.forEach(c => c.innerHTML = '');

            certSnapshot.forEach(doc => {
              const data = doc.data();
              const card = document.createElement('div');
              card.className = 'card cert-card reveal pending';
              card.dataset.title = data.title;
              card.dataset.img = data.img || '';
              card.dataset.org = data.subtitle;
              card.dataset.link = data.link;

              card.innerHTML = `
                            <div class="cert-thumb-wrap">
                                <img src="${data.img || 'images/placeholder.jpg'}" alt="${data.title}" class="cert-thumb" loading="lazy" decoding="async" onerror="this.style.display='none'">
                            </div>
                            <div class="card-body">
                                 <strong>${data.title}</strong><br>
                                 ${data.subtitle}
                            </div>
                        `;
              containers.forEach(c => {
                const clone = card.cloneNode(true);
                c.appendChild(clone);
                observer.observe(clone);
              });
            });
          }
        } else {
          // Database is empty - Clear static placeholders
          if (certContainer) certContainer.innerHTML = '<p class="text-center" style="width:100%">No certifications added to database yet.</p>';
          if (allCertsGrid) allCertsGrid.innerHTML = '<p style="text-align:center; color: #94a3b8;">No certifications found in database.</p>';
        }
      } catch (err) {
        console.error("Certifications load error:", err);
        const allCertsGrid = document.getElementById('all-certifications-grid');
        if (allCertsGrid) allCertsGrid.innerHTML = '<p style="color: red; text-align:center;">Failed to load certifications. Check console.</p>';
      }

      // 4. Internships
      const internSnapshot = await getDocs(collection(db, 'internships'));
      if (!internSnapshot.empty) {
        const internContainer = document.getElementById('internships-list');
        if (internContainer) {
          internContainer.innerHTML = '';
          internSnapshot.forEach(doc => {
            const data = doc.data();
            const card = document.createElement('div');
            card.className = 'card reveal pending';
            card.innerHTML = `
              <div class="card-header">
                <h3 class="card-title">${data.title}</h3>
                <span class="card-pill">${data.subtitle}</span>
              </div>
              <div class="card-body">${data.desc}</div>
            `;
            internContainer.appendChild(card);
            observer.observe(card);
          });
        }
      }

      // 5. Education
      const eduSnapshot = await getDocs(collection(db, 'education'));
      if (!eduSnapshot.empty) {
        const eduContainer = document.getElementById('education-list');
        if (eduContainer) {
          eduContainer.innerHTML = '';
          eduSnapshot.forEach(doc => {
            const data = doc.data();
            const card = document.createElement('div');
            card.className = 'card edu-card reveal pending';
            card.innerHTML = `
              <div class="edu-header">
                ${data.img ? `<img src="${data.img}" class="edu-logo" loading="lazy" decoding="async">` : ''}
                <div>
                  <h3 class="card-title">${data.title}</h3>
                  <span class="card-pill">${data.subtitle.split('·')[1] || ''}</span>
                </div>
              </div>
              <div class="card-body">
                ${data.subtitle.split('·')[0]}<br>
                <strong>${data.desc}</strong>
              </div>
            `;
            eduContainer.appendChild(card);
            observer.observe(card);
          });
        }
      }

      // 6. Skills
      const skillsSnapshot = await getDocs(collection(db, 'skills'));
      if (!skillsSnapshot.empty) {
        const skillsContainer = document.getElementById('skills-list');
        if (skillsContainer) {
          skillsContainer.innerHTML = '';
          skillsSnapshot.forEach(doc => {
            const data = doc.data();
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
              <div class="skill-category-title">${data.title}</div>
              <div class="skill-items">${data.subtitle}</div>
            `;
            skillsContainer.appendChild(card);
          });
        }
      }

    } catch (error) {
      console.warn("Firebase fetch failed. Using static content.", error);
    }
  };

  // Fetch Resume Link
  const loadResumeLink = async () => {
    try {
      const resumeDoc = await getDoc(doc(db, 'settings', 'resume'));
      if (resumeDoc.exists()) {
        const url = resumeDoc.data().url;
        document.querySelectorAll('.resume-link').forEach(link => {
          link.href = url;
        });
      }
    } catch (error) {
      console.warn("Failed to catch dynamic resume link:", error);
    }
  };

  // Contact Form Submission
  const setupContactForm = () => {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('contactStatus');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value;
      const email = document.getElementById('contactEmail').value;
      const message = document.getElementById('contactMessage').value;
      const submitBtn = document.getElementById('contactSubmit');

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      status.textContent = '';

      try {
        await addDoc(collection(db, 'messages'), {
          name,
          email,
          message,
          timestamp: Date.now()
        });
        status.textContent = 'Message sent successfully! I will get back to you soon.';
        status.style.color = '#4ade80';
        form.reset();
      } catch (error) {
        console.error("Error sending message:", error);
        status.textContent = 'Failed to send message. Please try again later.';
        status.style.color = '#ef4444';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    });
  };

  // Initialize all functionalities once the DOM is loaded
  document.addEventListener("DOMContentLoaded", () => {
    setYear();
    setupRevealAnimations();
    typeQuotes();
    setupModal();
    loadDynamicContent();
    loadResumeLink();
    setupContactForm();
  });
})();
