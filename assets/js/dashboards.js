/**
 * Dashboards Control System — v2.0
 * Admin & Learner Dashboard Interactive Engines
 * Premium SaaS-grade interactions, mobile sidebar, toast system, charts
 */

document.addEventListener("DOMContentLoaded", () => {
  const isAdminDashboard   = document.getElementById("adminDashboardLayout") !== null;
  const isLearnerDashboard = document.getElementById("learnerDashboardLayout") !== null;

  if (!isAdminDashboard && !isLearnerDashboard) return;

  // ============================================================
  // 1. INIT ICONS
  // ============================================================
  if (typeof lucide !== "undefined") lucide.createIcons();

  // ============================================================
  // 2. MOBILE SIDEBAR TOGGLE
  // ============================================================
  const sidebar        = document.getElementById("dashSidebar");
  const sidebarToggle  = document.getElementById("sidebarToggle");
  const sidebarOverlay = document.getElementById("sidebarOverlay");

  // Track the body scroll position before locking (iOS Safari workaround)
  let _savedScrollY = 0;

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add("open");
    if (sidebarOverlay) sidebarOverlay.classList.add("active");

    // Lock body scroll to prevent content scrolling behind the overlay.
    // iOS Safari requires position:fixed on body — save Y position first.
    if (window.innerWidth < 993) {
      _savedScrollY = window.scrollY || document.documentElement.scrollTop;
      document.body.classList.add("sidebar-open");
      document.body.style.top = `-${_savedScrollY}px`;
    }

    // Update hamburger aria state
    if (sidebarToggle) {
      sidebarToggle.setAttribute("aria-expanded", "true");
      sidebarToggle.setAttribute("aria-label", "Close sidebar");
    }
  }

  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove("open");
    if (sidebarOverlay) sidebarOverlay.classList.remove("active");

    // Unlock body scroll and restore position
    if (document.body.classList.contains("sidebar-open")) {
      document.body.classList.remove("sidebar-open");
      document.body.style.top = "";
      // Restore scroll position without jumping
      window.scrollTo({ top: _savedScrollY, behavior: "instant" });
    }

    // Update hamburger aria state
    if (sidebarToggle) {
      sidebarToggle.setAttribute("aria-expanded", "false");
      sidebarToggle.setAttribute("aria-label", "Open sidebar");
    }
  }

  // Hamburger toggle click
  if (sidebarToggle) {
    sidebarToggle.setAttribute("aria-expanded", "false");
    sidebarToggle.setAttribute("aria-label", "Open sidebar");
    sidebarToggle.addEventListener("click", () => {
      sidebar && sidebar.classList.contains("open") ? closeSidebar() : openSidebar();
    });
  }

  // Overlay click closes sidebar
  if (sidebarOverlay) sidebarOverlay.addEventListener("click", closeSidebar);

  // Escape key closes sidebar
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar && sidebar.classList.contains("open")) {
      closeSidebar();
      if (sidebarToggle) sidebarToggle.focus(); // return focus to trigger
    }
  });

  // Close sidebar when window resizes to desktop (prevents stuck-open state)
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 993 && sidebar && sidebar.classList.contains("open")) {
      closeSidebar();
    }
  });

  // Close sidebar on nav link click (mobile) — after tab switch completes
  document.querySelectorAll(".sidebar-link[data-tab]").forEach(link => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 993) closeSidebar();
    });
  });

  // ============================================================
  // 3. DYNAMIC TAB SWITCHER
  // ============================================================
  const sidebarLinks = document.querySelectorAll(".sidebar-link[data-tab]");
  const tabPanes     = document.querySelectorAll(".tab-pane");
  const pageTitle    = document.getElementById("currentDashboardViewTitle");

  sidebarLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const tabTarget = link.getAttribute("data-tab");
      const tabLabel  = link.textContent.trim();

      // Update active link
      sidebarLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");

      // Update page title
      if (pageTitle) pageTitle.textContent = tabLabel;

      // Swap panes
      tabPanes.forEach(pane => {
        pane.classList.remove("active");
        if (pane.id === tabTarget) pane.classList.add("active");
      });

      // Special pane initializers
      if (isAdminDashboard && tabTarget === "overview") {
        setTimeout(initAdminCharts, 100);
      }
      if (isAdminDashboard && tabTarget === "courses") {
        setTimeout(() => {
          const activeRow = document.querySelector("#adminCoursesTable tbody tr.active-row");
          if (activeRow) activeRow.click();
        }, 100);
      }

      if (typeof lucide !== "undefined") lucide.createIcons();
    });
  });

  // ============================================================
  // 4. TOAST NOTIFICATION SYSTEM
  // ============================================================
  window.showToast = function(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const iconMap = {
      success: "check-circle",
      error:   "x-circle",
      info:    "info",
      warning: "alert-triangle"
    };

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i data-lucide="${iconMap[type] || 'info'}"></i>
      <span class="toast-message">${message}</span>
    `;
    container.appendChild(toast);

    if (typeof lucide !== "undefined") lucide.createIcons();

    setTimeout(() => {
      toast.classList.add("hiding");
      setTimeout(() => toast.remove(), 320);
    }, 3500);
  };

  // ============================================================
  // 5. TABLE SEARCH FILTER
  // ============================================================
  window.filterTable = function(tableId, query) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    if (!tbody) return;
    const q = query.toLowerCase().trim();
    tbody.querySelectorAll("tr").forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  };

  // ============================================================
  // 6. ADMIN DASHBOARD MODULES
  // ============================================================
  if (isAdminDashboard) {

    // Init charts on load
    setTimeout(initAdminCharts, 150);
    
    // Select first course by default on load
    setTimeout(() => {
      const activeRow = document.querySelector("#adminCoursesTable tbody tr.active-row");
      if (activeRow) activeRow.click();
    }, 150);

    // --- Student Status Toggle & Delete ---
    const studentsListTable = document.getElementById("studentsListTable");
    if (studentsListTable) {
      studentsListTable.addEventListener("click", (e) => {
        const btn    = e.target.closest("button");
        if (!btn) return;
        const action = btn.getAttribute("data-action");
        const row    = btn.closest("tr");

        if (action === "toggle-status") {
          const badge = row.querySelector(".student-status");
          if (!badge) return;
          const isActive = badge.classList.contains("badge-success");
          badge.className = `badge student-status ${isActive ? "badge-accent" : "badge-success"}`;
          badge.textContent = isActive ? "Suspended" : "Active";
          row.setAttribute("data-status", isActive ? "suspended" : "active");
          showToast(isActive ? "Student suspended." : "Student reactivated.", isActive ? "warning" : "success");
          if (typeof lucide !== "undefined") lucide.createIcons();
        }

        if (action === "delete") {
          if (confirm("Permanently delete this student profile?")) {
            row.style.opacity = "0";
            row.style.transition = "opacity 0.35s";
            setTimeout(() => row.remove(), 350);
            showToast("Student deleted.", "error");
          }
        }
      });
    }

    // --- Student Status Filter Dropdown ---
    window.filterStudentsByStatus = function(status) {
      const rows = document.querySelectorAll("#studentsListTable tbody tr");
      rows.forEach(row => {
        const rowStatus = row.getAttribute("data-status") || "";
        row.style.display = (!status || rowStatus === status) ? "" : "none";
      });
    };

    // --- Instructor Approval Queue ---
    const instructorsListTable = document.getElementById("instructorsListTable");
    if (instructorsListTable) {
      instructorsListTable.addEventListener("click", (e) => {
        const btn    = e.target.closest("button");
        if (!btn) return;
        const action = btn.getAttribute("data-action");
        const row    = btn.closest("tr");

        if (action === "approve") {
          const badge = row.querySelector(".instructor-status");
          if (badge) {
            badge.className = "inst-badge approved instructor-status";
            badge.textContent = "Approved";
          }
          row.querySelectorAll("button[data-action]").forEach(b => b.remove());
          showToast("Instructor approved and onboarded.", "success");
        }

        if (action === "reject") {
          if (confirm("Decline this instructor application?")) {
            row.style.opacity = "0";
            row.style.transition = "opacity 0.35s";
            setTimeout(() => row.remove(), 350);
            showToast("Application declined.", "error");
          }
        }
      });
    }

    // --- Add Course Modal ---
    const addCourseBtn   = document.getElementById("addCourseBtn");
    const addCourseModal = document.getElementById("addCourseModal");
    const cancelBtns     = document.querySelectorAll("#cancelModalBtn, #cancelModalBtn2");
    const saveCourseForm = document.getElementById("saveCourseForm");

    function openCourseModal() {
      if (addCourseModal) {
        addCourseModal.classList.add("open");
        // Body stays overflow:hidden — dashboard layout requirement
      }
    }

    function closeCourseModal() {
      if (addCourseModal) {
        addCourseModal.classList.remove("open");
        // Do NOT reset body overflow — dashboard body must remain overflow:hidden
      }
    }

    if (addCourseBtn) addCourseBtn.addEventListener("click", openCourseModal);
    cancelBtns.forEach(btn => btn.addEventListener("click", closeCourseModal));
    if (addCourseModal) addCourseModal.addEventListener("click", (e) => {
      if (e.target === addCourseModal) closeCourseModal();
    });

    if (saveCourseForm) {
      saveCourseForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title      = document.getElementById("mCourseTitle")?.value.trim();
        const category   = document.getElementById("mCourseCategory")?.value;
        const instructor = document.getElementById("mCourseInstructor")?.value.trim();
        const price      = document.getElementById("mCoursePrice")?.value;

        if (!title || !instructor || !price) return;

        const tbody = document.querySelector("#adminCoursesTable tbody");
        if (tbody) {
          const categoryClass = {
            Development: "dev",
            Design:      "design",
            Marketing:   "mkt",
            Business:    "biz"
          }[category] || "dev";

          const id = Date.now();
          const newRow = document.createElement("tr");
          newRow.setAttribute("data-id", id);
          newRow.setAttribute("data-title", title);
          newRow.setAttribute("data-category", category);
          newRow.setAttribute("data-catclass", categoryClass);
          newRow.setAttribute("data-instructor", instructor);
          newRow.setAttribute("data-enrolled", "0");
          newRow.setAttribute("data-revenue", "—");
          newRow.setAttribute("data-status", "Published");
          newRow.setAttribute("data-duration", "12 hours");
          newRow.setAttribute("data-level", "Beginner");
          newRow.setAttribute("data-desc", "This course is newly published to catalog by the administrator.");

          newRow.innerHTML = `
            <td>
              <div class="crs-split-name-cell">
                <div class="crs-split-title">${title}</div>
                <div class="crs-split-meta">By ${instructor}</div>
              </div>
            </td>
            <td><span class="crs-split-category ${categoryClass}">${category}</span></td>
            <td><span class="crs-number">0</span></td>
            <td><span class="crs-split-badge published">Published</span></td>
          `;

          tbody.insertBefore(newRow, tbody.firstChild);
          newRow.click(); // Auto-select newly created course
        }

        closeCourseModal();
        saveCourseForm.reset();
        showToast(`"${title}" published to catalog!`, "success");
      });
    }

    // --- Interactive Course Split-Panel Inspector ---
    const crsTable = document.getElementById("adminCoursesTable");
    if (crsTable) {
      crsTable.addEventListener("click", (e) => {
        const row = e.target.closest("tbody tr");
        if (!row) return;

        // Clear active rows
        crsTable.querySelectorAll("tbody tr").forEach(r => r.classList.remove("active-row"));
        row.classList.add("active-row");

        // Gather attributes
        const title = row.getAttribute("data-title");
        const category = row.getAttribute("data-category");
        const catClass = row.getAttribute("data-catclass") || "dev";
        const instructor = row.getAttribute("data-instructor");
        const enrolled = row.getAttribute("data-enrolled");
        const revenue = row.getAttribute("data-revenue");
        const status = row.getAttribute("data-status");
        const duration = row.getAttribute("data-duration");
        const level = row.getAttribute("data-level");
        const desc = row.getAttribute("data-desc");

        // Bind DOM elements
        const insCategory = document.getElementById("insCategory");
        const insStatus = document.getElementById("insStatus");
        const insTitle = document.getElementById("insTitle");
        const insAvatar = document.getElementById("insAvatar");
        const insInstructor = document.getElementById("insInstructor");
        const insEnrolled = document.getElementById("insEnrolled");
        const insRevenue = document.getElementById("insRevenue");
        const insDetails = document.getElementById("insDetails");
        const insDescription = document.getElementById("insDescription");
        const insToggleStatusBtn = document.getElementById("insToggleStatusBtn");

        if (insCategory) {
          insCategory.textContent = category;
          insCategory.className = "crs-inspect-tag";
        }
        if (insStatus) {
          insStatus.textContent = status;
          insStatus.className = `crs-split-badge ${status.toLowerCase()}`;
        }
        if (insTitle) insTitle.textContent = title;
        if (insAvatar) {
          insAvatar.textContent = instructor ? instructor.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase() : "IN";
        }
        if (insInstructor) insInstructor.textContent = instructor;
        if (insEnrolled) insEnrolled.textContent = enrolled;
        if (insRevenue) {
          insRevenue.textContent = revenue;
          insRevenue.style.color = (revenue === "—") ? "var(--text-muted)" : "#10b981";
        }
        if (insDetails) insDetails.textContent = `Duration: ${duration} • Level: ${level}`;
        if (insDescription) insDescription.textContent = desc;

        if (insToggleStatusBtn) {
          if (status === "Published") {
            insToggleStatusBtn.innerHTML = `<i data-lucide="archive"></i> Unpublish`;
            insToggleStatusBtn.className = "btn btn-secondary btn-sm";
          } else {
            insToggleStatusBtn.innerHTML = `<i data-lucide="send"></i> Publish`;
            insToggleStatusBtn.className = "btn btn-primary btn-sm";
          }
          if (typeof lucide !== "undefined") lucide.createIcons();
        }
      });
    }

    window.toggleInspectStatus = function() {
      const activeRow = document.querySelector("#adminCoursesTable tbody tr.active-row");
      if (!activeRow) return;

      const currentStatus = activeRow.getAttribute("data-status");
      const nextStatus = currentStatus === "Published" ? "Draft" : "Published";

      // Update row
      activeRow.setAttribute("data-status", nextStatus);
      const badge = activeRow.querySelector(".crs-split-badge");
      if (badge) {
        badge.textContent = nextStatus;
        badge.className = `crs-split-badge ${nextStatus.toLowerCase()}`;
      }

      // Update panel view
      const insStatus = document.getElementById("insStatus");
      if (insStatus) {
        insStatus.textContent = nextStatus;
        insStatus.className = `crs-split-badge ${nextStatus.toLowerCase()}`;
      }

      const insToggleStatusBtn = document.getElementById("insToggleStatusBtn");
      if (insToggleStatusBtn) {
        if (nextStatus === "Published") {
          insToggleStatusBtn.innerHTML = `<i data-lucide="archive"></i> Unpublish`;
          insToggleStatusBtn.className = "btn btn-secondary btn-sm";
          showToast("Course published successfully!", "success");
        } else {
          insToggleStatusBtn.innerHTML = `<i data-lucide="send"></i> Publish`;
          insToggleStatusBtn.className = "btn btn-primary btn-sm";
          showToast("Course set to draft mode.", "info");
        }
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
    };

    window.deleteInspectCourse = function() {
      const activeRow = document.querySelector("#adminCoursesTable tbody tr.active-row");
      if (!activeRow) return;

      const title = activeRow.getAttribute("data-title");
      if (confirm(`Are you sure you want to delete "${title}"?`)) {
        const nextRow = activeRow.nextElementSibling || activeRow.previousElementSibling;
        activeRow.remove();
        showToast("Course deleted successfully.", "error");

        if (nextRow) {
          nextRow.click();
        } else {
          // Clear panel view if no courses left
          const panel = document.getElementById("courseInspectPanel");
          if (panel) {
            panel.innerHTML = `
              <div class="crs-inspect-empty">
                <i data-lucide="book-open"></i>
                <p>Select a course from the list to view and manage details.</p>
              </div>
            `;
            if (typeof lucide !== "undefined") lucide.createIcons();
          }
        }
      }
    };

    // --- Certificate Live Preview ---
    const certFields = {
      certInputTitle:     "certPreviewTitle",
      certInputSubtitle:  "certPreviewSubtitle",
      certInputSignature: "certPreviewSignature"
    };

    Object.entries(certFields).forEach(([inputId, previewId]) => {
      const input   = document.getElementById(inputId);
      const preview = document.getElementById(previewId);
      if (input && preview) {
        input.addEventListener("input", e => preview.textContent = e.target.value);
      }
    });

    const colorPicker = document.getElementById("certColorPicker");
    if (colorPicker) {
      colorPicker.addEventListener("input", e => {
        const card = document.getElementById("certPreviewCard");
        if (card) card.style.borderColor = e.target.value;
        const title = document.getElementById("certPreviewTitle");
        if (title) title.style.color = e.target.value;
      });
    }

    // --- Category Tag Manager ---
    window.addCategory = function(e) {
      e.preventDefault();
      const input = document.getElementById("newCategoryInput");
      const val   = input?.value.trim();
      if (!val) return;
      const list  = document.getElementById("categoryTagList");
      if (!list) return;
      const tag   = document.createElement("div");
      tag.className = "tag-item";
      tag.innerHTML = `${val} <button class="tag-remove" onclick="removeTag(this)"><i data-lucide="x"></i></button>`;
      list.appendChild(tag);
      input.value = "";
      if (typeof lucide !== "undefined") lucide.createIcons();
      showToast(`Category "${val}" created!`, "success");
    };

    window.removeTag = function(btn) {
      btn.closest(".tag-item")?.remove();
      showToast("Category removed.", "info");
    };

    // --- Global Search (overview highlight) ---
    const globalSearch = document.getElementById("adminGlobalSearch");
    if (globalSearch) {
      globalSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && globalSearch.value.trim()) {
          showToast(`Searching for "${globalSearch.value.trim()}"...`, "info");
        }
      });
    }

  } // end isAdminDashboard

  // ============================================================
  // 7. LEARNER DASHBOARD MODULES
  // ============================================================
  if (isLearnerDashboard) {

    // --- Video Playlist ---
    const lessonItems       = document.querySelectorAll(".lesson-item[data-video]");
    const activeVideoPlayer = document.getElementById("activeVideoPlayer");
    const activeLessonTitle = document.getElementById("activeLessonTitle");
    const activeLessonIndex = document.getElementById("activeLessonIndex");

    lessonItems.forEach((item, idx) => {
      item.addEventListener("click", () => {
        lessonItems.forEach(i => i.classList.remove("active"));
        item.classList.add("active");

        const videoSrc    = item.getAttribute("data-video");
        const lessonTitle = item.querySelector(".lesson-title")?.textContent;
        const lessonNum   = item.querySelector(".lesson-num")?.textContent;

        if (activeVideoPlayer && videoSrc) activeVideoPlayer.src = videoSrc;
        if (activeLessonTitle && lessonTitle) activeLessonTitle.textContent = lessonTitle;
        if (activeLessonIndex) activeLessonIndex.textContent = `Lesson ${lessonNum} of ${lessonItems.length}`;
      });
    });

    // --- Interactive Quiz Engine ---
    const quizStartBtn   = document.getElementById("quizStartBtn");
    const quizCard       = document.getElementById("quizCard");
    const quizPrep       = document.getElementById("quizPrep");
    const quizQuestionEl = document.getElementById("quizQuestion");
    const quizOptionsBox = document.getElementById("quizOptions");
    const quizProgress   = document.getElementById("quizProgress");
    const quizTimerEl    = document.getElementById("quizTimer");
    const quizScoreBox   = document.getElementById("quizScoreBox");
    const retakeBtn      = document.getElementById("quizRetakeBtn");

    const quizQuestions = [
      {
        q: "Which CSS layout engine is best for building equal-height responsive card grids?",
        o: ["Floats", "Flexbox & Grid", "Table-Layout", "Inline-block"],
        a: 1
      },
      {
        q: "What does HSL stand for in CSS color definitions?",
        o: ["Heavy Simple Layers", "Heading Style Language", "Hue, Saturation, Lightness", "Hover State Library"],
        a: 2
      },
      {
        q: "Why are sticky headers with backdrop-filter popular in premium SaaS apps?",
        o: ["They speed up page loads", "They improve UX while keeping focus smooth", "They disable animations on mobile", "They reduce CLS scores"],
        a: 1
      }
    ];

    let currentIdx    = 0;
    let quizScore     = 0;
    let timeRemaining = 45;
    let quizInterval  = null;

    if (quizStartBtn && quizCard) {
      quizStartBtn.addEventListener("click", startQuiz);
    }

    if (retakeBtn) {
      retakeBtn.addEventListener("click", () => {
        if (quizScoreBox) quizScoreBox.style.display = "none";
        startQuiz();
      });
    }

    function startQuiz() {
      currentIdx    = 0;
      quizScore     = 0;
      timeRemaining = 45;
      clearInterval(quizInterval);
      if (quizPrep) quizPrep.style.display = "none";
      if (quizScoreBox) quizScoreBox.style.display = "none";
      if (quizCard) quizCard.style.display = "block";

      renderQuestion();

      quizInterval = setInterval(() => {
        timeRemaining--;
        if (quizTimerEl) quizTimerEl.textContent = `⏱ ${timeRemaining}s remaining`;
        if (timeRemaining <= 0) endQuiz();
      }, 1000);
    }

    function renderQuestion() {
      if (currentIdx >= quizQuestions.length) { endQuiz(); return; }

      const q = quizQuestions[currentIdx];
      if (quizQuestionEl) quizQuestionEl.textContent = q.q;
      if (quizProgress)   quizProgress.style.width = `${(currentIdx / quizQuestions.length) * 100}%`;
      if (quizOptionsBox) {
        quizOptionsBox.innerHTML = "";
        q.o.forEach((option, idx) => {
          const btn = document.createElement("button");
          btn.className = "btn btn-outline";
          btn.style.cssText = "width:100%;justify-content:flex-start;margin-bottom:0.6rem;text-align:left;font-size:0.9rem;";
          btn.textContent = `${String.fromCharCode(65 + idx)}. ${option}`;
          btn.addEventListener("click", () => selectAnswer(idx));
          quizOptionsBox.appendChild(btn);
        });
      }
    }

    function selectAnswer(selectedIdx) {
      const q       = quizQuestions[currentIdx];
      const buttons = quizOptionsBox?.querySelectorAll("button");
      if (!buttons) return;

      buttons.forEach(btn => btn.disabled = true);

      if (selectedIdx === q.a) {
        buttons[selectedIdx].style.background = "#10b981";
        buttons[selectedIdx].style.borderColor = "#10b981";
        buttons[selectedIdx].style.color = "#fff";
        quizScore++;
      } else {
        buttons[selectedIdx].style.background = "#ef4444";
        buttons[selectedIdx].style.borderColor = "#ef4444";
        buttons[selectedIdx].style.color = "#fff";
        if (buttons[q.a]) {
          buttons[q.a].style.background = "#10b981";
          buttons[q.a].style.borderColor = "#10b981";
          buttons[q.a].style.color = "#fff";
        }
      }

      setTimeout(() => {
        currentIdx++;
        renderQuestion();
      }, 1100);
    }

    function endQuiz() {
      clearInterval(quizInterval);
      if (quizCard) quizCard.style.display = "none";
      if (quizScoreBox) quizScoreBox.style.display = "block";
      const finalScore = document.getElementById("quizFinalScore");
      if (finalScore) {
        const pct = Math.round((quizScore / quizQuestions.length) * 100);
        finalScore.innerHTML = `You scored <strong>${quizScore}</strong> / <strong>${quizQuestions.length}</strong> &nbsp;·&nbsp; <strong>${pct}%</strong>`;
      }
    }

    // --- Forum Post Submission ---
    const forumSubmitBtn      = document.getElementById("forumSubmitBtn");
    const forumPostInput      = document.getElementById("forumPostInput");
    const forumPostsContainer = document.getElementById("forumPostsContainer");

    if (forumSubmitBtn && forumPostInput && forumPostsContainer) {
      forumSubmitBtn.addEventListener("click", () => {
        const text = forumPostInput.value.trim();
        if (!text) return;

        const newPost = document.createElement("div");
        newPost.style.cssText = "background:var(--bg-card);border:1px solid var(--border-color);border-radius:var(--radius-sm);padding:1.1rem;margin-bottom:0.75rem;";
        newPost.innerHTML = `
          <div style="display:flex;align-items:center;gap:0.65rem;margin-bottom:0.65rem;">
            <div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:0.8rem;">JD</div>
            <div>
              <div style="font-weight:600;font-size:0.875rem;color:var(--text-primary);">Jane Doe <span style="font-size:0.75rem;font-weight:400;color:var(--text-muted);">(You)</span></div>
              <div style="font-size:0.73rem;color:var(--text-muted);">Just now</div>
            </div>
          </div>
          <p style="margin:0;font-size:0.9rem;color:var(--text-secondary);line-height:1.5;">${text}</p>
        `;
        forumPostsContainer.insertBefore(newPost, forumPostsContainer.firstChild);
        forumPostInput.value = "";
        showToast("Question posted to forum!", "success");
      });

      forumPostInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          forumSubmitBtn.click();
        }
      });
    }

    // --- Wishlist Toggle ---
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest(".wishlist-toggle-btn");
      if (trigger) {
        e.preventDefault();
        const icon = trigger.querySelector("i");
        if (!icon) return;
        const current = icon.getAttribute("data-lucide");
        if (current === "heart") {
          icon.setAttribute("data-lucide", "heart-off");
          trigger.style.color = "var(--text-muted)";
          showToast("Removed from wishlist.", "info");
        } else {
          icon.setAttribute("data-lucide", "heart");
          trigger.style.color = "var(--accent)";
          showToast("Added to wishlist!", "success");
        }
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
    });

    // --- Certificate Download Simulation ---
    const certDownloadBtn = document.getElementById("certDownloadBtn");
    if (certDownloadBtn) {
      certDownloadBtn.addEventListener("click", () => {
        certDownloadBtn.innerHTML = `<i data-lucide="loader"></i> Generating...`;
        certDownloadBtn.disabled = true;
        if (typeof lucide !== "undefined") lucide.createIcons();
        setTimeout(() => {
          showToast("Certificate PDF downloaded successfully!", "success");
          certDownloadBtn.innerHTML = `<i data-lucide="download"></i> Download PDF`;
          certDownloadBtn.disabled = false;
          if (typeof lucide !== "undefined") lucide.createIcons();
        }, 2000);
      });
    }

    // --- Profile Settings Save ---
    const profileForm = document.getElementById("profileSettingsForm");
    if (profileForm) {
      profileForm.addEventListener("submit", (e) => {
        e.preventDefault();
        showToast("Profile settings updated successfully!", "success");
      });
    }

    // --- Notification Mark Read ---
    document.querySelectorAll(".notif-item.unread").forEach(item => {
      item.addEventListener("click", () => {
        item.classList.remove("unread");
        const dot = item.querySelector(".unread-dot");
        if (dot) dot.remove();
      });
    });

  } // end isLearnerDashboard

  // ============================================================
  // 8. CHART.JS ADMIN CHARTS
  // ============================================================
  function initAdminCharts() {
    const isDark     = document.documentElement.classList.contains("dark");
    const gridColor  = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";
    const labelColor = isDark ? "#64748b" : "#94a3b8";

    // Revenue Line Chart
    const revenueCtx = document.getElementById("adminRevenueChart");
    if (revenueCtx && typeof Chart !== "undefined") {
      if (window._adminRevChart) window._adminRevChart.destroy();
      window._adminRevChart = new Chart(revenueCtx, {
        type: "line",
        data: {
          labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
          datasets: [{
            label: "Revenue ($)",
            data: [12000, 15000, 18000, 14000, 22000, 26000, 31000, 28000, 35000, 38000, 45000, 52000],
            borderColor: "#8e3eea",
            backgroundColor: "rgba(142, 62, 234,0.08)",
            fill: true,
            tension: 0.45,
            borderWidth: 2.5,
            pointBackgroundColor: "#8e3eea",
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: isDark ? "#1e293b" : "#ffffff",
              borderColor: isDark ? "#334155" : "#e2e8f0",
              borderWidth: 1,
              titleColor: isDark ? "#f8fafc" : "#0f172a",
              bodyColor: isDark ? "#94a3b8" : "#475569",
              padding: 12,
              callbacks: {
                label: ctx => ` $${ctx.raw.toLocaleString()}`
              }
            }
          },
          scales: {
            y: {
              grid: { color: gridColor },
              ticks: { color: labelColor, callback: v => "$" + (v/1000) + "k" },
              border: { display: false }
            },
            x: {
              grid: { display: false },
              ticks: { color: labelColor },
              border: { display: false }
            }
          }
        }
      });
    }

    // Category Bar Chart
    const categoryCtx = document.getElementById("adminCategoryChart");
    if (categoryCtx && typeof Chart !== "undefined") {
      if (window._adminCatChart) window._adminCatChart.destroy();
      window._adminCatChart = new Chart(categoryCtx, {
        type: "doughnut",
        data: {
          labels: ["Dev", "Design", "Business", "Marketing", "Music", "Photo"],
          datasets: [{
            data: [450, 320, 290, 180, 120, 85],
            backgroundColor: ["#8e3eea","#997bf4","#cf47eb","#10B981","#997bf4","#EC4899"],
            borderWidth: 0,
            hoverOffset: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "68%",
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                padding: 16,
                color: labelColor,
                font: { size: 11 },
                usePointStyle: true,
                pointStyleWidth: 8
              }
            },
            tooltip: {
              backgroundColor: isDark ? "#1e293b" : "#ffffff",
              borderColor: isDark ? "#334155" : "#e2e8f0",
              borderWidth: 1,
              titleColor: isDark ? "#f8fafc" : "#0f172a",
              bodyColor: isDark ? "#94a3b8" : "#475569",
              padding: 12,
              callbacks: {
                label: ctx => ` ${ctx.label}: ${ctx.raw} students`
              }
            }
          }
        }
      });
    }

    // Revenue Processor Share Chart
    const processorCtx = document.getElementById("revenueProcessorShareChart");
    if (processorCtx && typeof Chart !== "undefined") {
      if (window._revenueProcessorChart) window._revenueProcessorChart.destroy();
      window._revenueProcessorChart = new Chart(processorCtx, {
        type: "doughnut",
        data: {
          labels: ["Stripe Settled", "PayPal Settled", "Pending Reviews"],
          datasets: [{
            data: [72, 21, 7],
            backgroundColor: ["#635bff","#003087","#f59e0b"],
            borderWidth: 0,
            hoverOffset: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "70%",
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                padding: 12,
                color: labelColor,
                font: { size: 10 },
                usePointStyle: true,
                pointStyleWidth: 8
              }
            },
            tooltip: {
              backgroundColor: isDark ? "#1e293b" : "#ffffff",
              borderColor: isDark ? "#334155" : "#e2e8f0",
              borderWidth: 1,
              titleColor: isDark ? "#f8fafc" : "#0f172a",
              bodyColor: isDark ? "#94a3b8" : "#475569",
              padding: 10,
              callbacks: {
                label: ctx => ` ${ctx.label}: ${ctx.raw}%`
              }
            }
          }
        }
      });
    }

    // Learner progress mini chart
    const progressCtx = document.getElementById("learnerProgressChart");
    if (progressCtx && typeof Chart !== "undefined") {
      if (window._learnerPChart) window._learnerPChart.destroy();
      window._learnerPChart = new Chart(progressCtx, {
        type: "bar",
        data: {
          labels: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
          datasets: [{
            label: "Study minutes",
            data: [45, 60, 30, 75, 50, 90, 40],
            backgroundColor: "rgba(142, 62, 234,0.2)",
            hoverBackgroundColor: "rgba(142, 62, 234,0.7)",
            borderRadius: 6,
            borderSkipped: false
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: isDark ? "#1e293b" : "#ffffff",
              borderColor: isDark ? "#334155" : "#e2e8f0",
              borderWidth: 1,
              titleColor: isDark ? "#f8fafc" : "#0f172a",
              bodyColor: isDark ? "#94a3b8" : "#475569",
              padding: 10,
              callbacks: { label: ctx => ` ${ctx.raw} mins` }
            }
          },
          scales: {
            y: {
              grid: { color: gridColor },
              ticks: { color: labelColor },
              border: { display: false }
            },
            x: {
              grid: { display: false },
              ticks: { color: labelColor },
              border: { display: false }
            }
          }
        }
      });
    }
  }

  // Re-init charts on dark mode toggle
  const darkToggle = document.getElementById("darkModeToggle");
  if (darkToggle) {
    darkToggle.addEventListener("click", () => {
      if (isAdminDashboard) setTimeout(initAdminCharts, 200);
      if (isLearnerDashboard) setTimeout(initAdminCharts, 200);
    });
  }

  // ============================================================
  // 9. NOTIFICATION BELL POPOVER
  // ============================================================
  const notifBtn = document.getElementById("notifBtn");
  if (notifBtn) {
    notifBtn.addEventListener("click", () => {
      showToast("3 new notifications — see Notifications pane.", "info");
      const dot = notifBtn.querySelector(".notif-dot");
      if (dot) dot.remove();
    });
  }

  // ============================================================
  // 10. LEARNER SIDEBAR CHARTS INIT
  // ============================================================
  if (isLearnerDashboard) {
    // init the progress chart when on the progress pane
    document.querySelectorAll(".sidebar-link[data-tab]").forEach(link => {
      link.addEventListener("click", () => {
        if (link.getAttribute("data-tab") === "lprogress") {
          setTimeout(initAdminCharts, 100);
        }
      });
    });
  }

});
