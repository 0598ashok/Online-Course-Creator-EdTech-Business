/**
 * Dashboards Control System
 * Admin & Learner Dashboard Interactive Engines
 */

document.addEventListener("DOMContentLoaded", () => {
  // Check if we are on a dashboard page
  const isAdminDashboard = document.getElementById("adminDashboardLayout") !== null;
  const isLearnerDashboard = document.getElementById("learnerDashboardLayout") !== null;

  if (!isAdminDashboard && !isLearnerDashboard) return;

  // --- Dynamic Tab Switcher ---
  const sidebarLinks = document.querySelectorAll(".sidebar-link[data-tab]");
  const tabPanes = document.querySelectorAll(".tab-pane");

  sidebarLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const tabTarget = link.getAttribute("data-tab");

      // Set active link
      sidebarLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");

      // Swap panes
      tabPanes.forEach(pane => {
        pane.classList.remove("active");
        if (pane.id === tabTarget) {
          pane.classList.add("active");
        }
      });

      // Special initializers when swapping to specific tabs
      if (isAdminDashboard && tabTarget === "overview") {
        initAdminCharts();
      }
      
      if (typeof lucide !== "undefined") {
        lucide.createIcons();
      }
    });
  });

  // ==========================================================================
  // ADMIN DASHBOARD MODULES
  // ==========================================================================
  if (isAdminDashboard) {
    // Render initial charts
    initAdminCharts();

    // Student Management Actions
    const studentsListTable = document.getElementById("studentsListTable");
    if (studentsListTable) {
      studentsListTable.addEventListener("click", (e) => {
        const target = e.target.closest("button");
        if (!target) return;
        
        const action = target.getAttribute("data-action");
        const studentId = target.getAttribute("data-id");
        const row = target.closest("tr");
        
        if (action === "toggle-status") {
          const statusBadge = row.querySelector(".student-status");
          if (statusBadge.classList.contains("badge-success")) {
            statusBadge.className = "badge student-status badge-accent";
            statusBadge.textContent = "Suspended";
            target.innerHTML = `<i data-lucide="play-circle"></i> Activate`;
          } else {
            statusBadge.className = "badge student-status badge-success";
            statusBadge.textContent = "Active";
            target.innerHTML = `<i data-lucide="pause-circle"></i> Suspend`;
          }
          lucide.createIcons();
        } else if (action === "delete") {
          if (confirm("Are you sure you want to delete this student profile?")) {
            row.remove();
          }
        }
      });
    }

    // Instructor Management Approval
    const instructorsListTable = document.getElementById("instructorsListTable");
    if (instructorsListTable) {
      instructorsListTable.addEventListener("click", (e) => {
        const target = e.target.closest("button");
        if (!target) return;

        const action = target.getAttribute("data-action");
        const row = target.closest("tr");

        if (action === "approve") {
          const statusBadge = row.querySelector(".instructor-status");
          statusBadge.className = "badge instructor-status badge-success";
          statusBadge.textContent = "Approved";
          target.remove();
        } else if (action === "reject") {
          if (confirm("Are you sure you want to decline this instructor application?")) {
            row.remove();
          }
        }
      });
    }

    // Course Creation Drawer Toggle
    const addCourseBtn = document.getElementById("addCourseBtn");
    const addCourseModal = document.getElementById("addCourseModal");
    const cancelModalBtn = document.getElementById("cancelModalBtn");
    const saveCourseForm = document.getElementById("saveCourseForm");

    if (addCourseBtn && addCourseModal) {
      addCourseBtn.addEventListener("click", () => addCourseModal.style.display = "flex");
      cancelModalBtn.addEventListener("click", () => addCourseModal.style.display = "none");

      saveCourseForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("mCourseTitle").value;
        const category = document.getElementById("mCourseCategory").value;
        const instructor = document.getElementById("mCourseInstructor").value;
        const price = document.getElementById("mCoursePrice").value;

        // Insert new course row into courses catalog table
        const courseTableBody = document.querySelector("#adminCoursesTable tbody");
        if (courseTableBody) {
          const newRow = document.createElement("tr");
          newRow.innerHTML = `
            <td>
              <div style="display:flex; align-items:center; gap:0.75rem;">
                <div style="width:50px; height:30px; background-color:var(--primary); border-radius:4px;"></div>
                <div><strong>${title}</strong></div>
              </div>
            </td>
            <td>${category}</td>
            <td>${instructor}</td>
            <td>0</td>
            <td>$${price}</td>
            <td><span class="badge badge-primary">Published</span></td>
            <td>
              <button class="btn btn-sm btn-secondary" style="padding:0.25rem 0.5rem;"><i data-lucide="edit-3"></i></button>
            </td>
          `;
          courseTableBody.insertBefore(newRow, courseTableBody.firstChild);
        }

        addCourseModal.style.display = "none";
        saveCourseForm.reset();
        lucide.createIcons();
      });
    }

    // Interactive Certificate Template Configurator
    const certPreviewTitle = document.getElementById("certPreviewTitle");
    const certPreviewSubtitle = document.getElementById("certPreviewSubtitle");
    const certInputTitle = document.getElementById("certInputTitle");
    const certInputSubtitle = document.getElementById("certInputSubtitle");

    if (certInputTitle && certPreviewTitle) {
      certInputTitle.addEventListener("input", (e) => certPreviewTitle.textContent = e.target.value);
      certInputSubtitle.addEventListener("input", (e) => certPreviewSubtitle.textContent = e.target.value);
    }
  }

  // ==========================================================================
  // LEARNER DASHBOARD MODULES
  // ==========================================================================
  if (isLearnerDashboard) {
    // --- Continue Learning Video Playlists ---
    const lessonItems = document.querySelectorAll(".lesson-item");
    const activeVideoPlayer = document.getElementById("activeVideoPlayer");
    const activeLessonTitle = document.getElementById("activeLessonTitle");
    const activeLessonIndex = document.getElementById("activeLessonIndex");

    lessonItems.forEach(item => {
      item.addEventListener("click", () => {
        lessonItems.forEach(i => i.classList.remove("active"));
        item.classList.add("active");

        const videoSrc = item.getAttribute("data-video");
        const lessonTitle = item.querySelector(".lesson-title-text").textContent;
        const lessonIndex = item.querySelector(".lesson-number").textContent;

        if (activeVideoPlayer) activeVideoPlayer.src = videoSrc;
        if (activeLessonTitle) activeLessonTitle.textContent = lessonTitle;
        if (activeLessonIndex) activeLessonIndex.textContent = lessonIndex;
      });
    });

    // --- Interactive Quiz Module ---
    const quizStartBtn = document.getElementById("quizStartBtn");
    const quizCard = document.getElementById("quizCard");
    const quizPrep = document.getElementById("quizPrep");
    const quizQuestionEl = document.getElementById("quizQuestion");
    const quizOptionsBox = document.getElementById("quizOptions");
    const quizProgress = document.getElementById("quizProgress");
    const quizTimer = document.getElementById("quizTimer");
    const quizScoreBox = document.getElementById("quizScoreBox");

    const quizQuestions = [
      {
        q: "Which CSS layout engine is ideal for building equal-height card grids and advanced responsiveness?",
        o: ["Floats", "Flexbox & Grid", "Table-Layout", "Relative Positioning"],
        a: 1
      },
      {
        q: "What does the HSL styling pattern represent in standard CSS typography setups?",
        o: ["Heavy Simple Layers", "Heading Style Language", "Hue, Saturation, Lightness", "Hover System Library"],
        a: 2
      },
      {
        q: "Why are sticky headers with backdrop-filter blurs popular in premium SaaS applications?",
        o: ["They speed up page loads", "They improve accessibility contrast while keeping focus smooth", "They disable animations on mobile devices", "They decrease layout shifting index metrics"],
        a: 1
      }
    ];

    let currentQuestionIdx = 0;
    let quizScore = 0;
    let quizInterval = null;
    let timeRemaining = 45;

    if (quizStartBtn && quizCard) {
      quizStartBtn.addEventListener("click", () => {
        quizPrep.style.display = "none";
        quizCard.style.display = "block";
        startQuiz();
      });
    }

    function startQuiz() {
      currentQuestionIdx = 0;
      quizScore = 0;
      timeRemaining = 45;
      quizScoreBox.style.display = "none";
      
      renderQuizQuestion();
      
      quizInterval = setInterval(() => {
        timeRemaining--;
        if (quizTimer) quizTimer.textContent = `Time Remaining: ${timeRemaining}s`;
        if (timeRemaining <= 0) {
          endQuiz();
        }
      }, 1000);
    }

    function renderQuizQuestion() {
      if (currentQuestionIdx >= quizQuestions.length) {
        endQuiz();
        return;
      }

      const currentQ = quizQuestions[currentQuestionIdx];
      quizQuestionEl.textContent = currentQ.q;
      quizOptionsBox.innerHTML = "";

      // Progress bar
      const progressPercent = ((currentQuestionIdx) / quizQuestions.length) * 100;
      if (quizProgress) quizProgress.style.width = `${progressPercent}%`;

      currentQ.o.forEach((option, idx) => {
        const btn = document.createElement("button");
        btn.className = "btn btn-outline text-left transition-all-ease";
        btn.style.width = "100%";
        btn.style.justifyContent = "flex-start";
        btn.textContent = `${idx + 1}. ${option}`;
        btn.addEventListener("click", () => selectQuizAnswer(idx));
        quizOptionsBox.appendChild(btn);
      });
    }

    function selectQuizAnswer(selectedIndex) {
      const currentQ = quizQuestions[currentQuestionIdx];
      const buttons = quizOptionsBox.querySelectorAll("button");
      
      // Disable buttons
      buttons.forEach(btn => btn.disabled = true);

      if (selectedIndex === currentQ.a) {
        buttons[selectedIndex].style.backgroundColor = "#10b981";
        buttons[selectedIndex].style.color = "#ffffff";
        quizScore++;
      } else {
        buttons[selectedIndex].style.backgroundColor = "#ef4444";
        buttons[selectedIndex].style.color = "#ffffff";
        buttons[currentQ.a].style.backgroundColor = "#10b981";
        buttons[currentQ.a].style.color = "#ffffff";
      }

      setTimeout(() => {
        currentQuestionIdx++;
        renderQuizQuestion();
      }, 1200);
    }

    function endQuiz() {
      clearInterval(quizInterval);
      quizCard.style.display = "none";
      quizScoreBox.style.display = "block";
      
      const finalScoreEl = document.getElementById("quizFinalScore");
      if (finalScoreEl) {
        finalScoreEl.innerHTML = `You scored <strong>${quizScore}</strong> out of <strong>${quizQuestions.length}</strong> questions!`;
      }
    }

    // --- Student Discussion Board ---
    const forumSubmitBtn = document.getElementById("forumSubmitBtn");
    const forumPostInput = document.getElementById("forumPostInput");
    const forumPostsContainer = document.getElementById("forumPostsContainer");

    if (forumSubmitBtn && forumPostInput && forumPostsContainer) {
      forumSubmitBtn.addEventListener("click", () => {
        const text = forumPostInput.value.trim();
        if (!text) return;

        const newComment = document.createElement("div");
        newComment.className = "card";
        newComment.style.padding = "1.25rem";
        newComment.style.marginBottom = "1rem";
        newComment.innerHTML = `
          <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.75rem;">
            <div style="width:40px; height:40px; border-radius:50%; background-color:var(--primary); display:flex; align-items:center; justify-content:center; color:#ffffff; font-weight:700;">JD</div>
            <div>
              <div style="font-weight:600;">Jane Doe (You)</div>
              <div style="font-size:0.8rem; color:var(--text-muted);">Just now</div>
            </div>
          </div>
          <p style="margin:0; font-size:0.95rem;">${text}</p>
        `;

        forumPostsContainer.insertBefore(newComment, forumPostsContainer.firstChild);
        forumPostInput.value = "";
      });
    }

    // Wishlist Toggles
    document.addEventListener("click", (e) => {
      const wishlistTrigger = e.target.closest(".wishlist-toggle-btn");
      if (wishlistTrigger) {
        e.preventDefault();
        const icon = wishlistTrigger.querySelector("i");
        if (icon) {
          const currentIcon = icon.getAttribute("data-lucide");
          if (currentIcon === "heart") {
            icon.setAttribute("data-lucide", "heart-off");
            wishlistTrigger.style.color = "var(--text-muted)";
          } else {
            icon.setAttribute("data-lucide", "heart");
            wishlistTrigger.style.color = "var(--accent)";
          }
          lucide.createIcons();
        }
      }
    });

    // Simulated Certificate Downloader
    const certDownloadBtn = document.getElementById("certDownloadBtn");
    if (certDownloadBtn) {
      certDownloadBtn.addEventListener("click", () => {
        certDownloadBtn.textContent = "Generating PDF...";
        certDownloadBtn.disabled = true;
        setTimeout(() => {
          alert("Your graduation certificate PDF downloaded successfully!");
          certDownloadBtn.textContent = "Download PDF";
          certDownloadBtn.disabled = false;
        }, 1500);
      });
    }
  }

  // --- Chart.js Initialize Handler ---
  function initAdminCharts() {
    const revenueCtx = document.getElementById("adminRevenueChart");
    const categoryCtx = document.getElementById("adminCategoryChart");

    if (revenueCtx && typeof Chart !== "undefined") {
      // Clear existing chart if re-navigating
      if (window.adminRevChartInstance) window.adminRevChartInstance.destroy();
      
      window.adminRevChartInstance = new Chart(revenueCtx, {
        type: "line",
        data: {
          labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
          datasets: [{
            label: "Monthly Revenue ($)",
            data: [12000, 15000, 18000, 14000, 22000, 26000, 31000, 28000, 35000, 38000, 45000, 52000],
            borderColor: "#4F46E5",
            backgroundColor: "rgba(79, 70, 229, 0.1)",
            fill: true,
            tension: 0.4,
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { grid: { color: "rgba(226, 232, 240, 0.05)" } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    if (categoryCtx && typeof Chart !== "undefined") {
      // Clear existing chart if re-navigating
      if (window.adminCatChartInstance) window.adminCatChartInstance.destroy();
      
      window.adminCatChartInstance = new Chart(categoryCtx, {
        type: "bar",
        data: {
          labels: ["Dev", "Design", "Business", "Marketing", "Music", "Photography"],
          datasets: [{
            label: "Course Enrollment",
            data: [450, 320, 290, 180, 120, 85],
            backgroundColor: [
              "#4F46E5", "#06B6D4", "#F59E0B", "#10B981", "#8B5CF6", "#EC4899"
            ],
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { grid: { color: "rgba(226, 232, 240, 0.05)" } },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }
});
