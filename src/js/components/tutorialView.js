function escapeTutorialHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineText(str) {
  return escapeTutorialHtml(str)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
}

function getProgressKey(tutorialId) {
  return `tutorial-progress:${tutorialId}`;
}

function loadCompletedSteps(tutorialId) {
  try {
    const raw = localStorage.getItem(getProgressKey(tutorialId));
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveCompletedSteps(tutorialId, completedSet) {
  try {
    localStorage.setItem(getProgressKey(tutorialId), JSON.stringify([...completedSet]));
  } catch {
    // Ignore storage quota errors
  }
}

function updateProgressUI(tutorialId, totalSteps, completedSet) {
  const doneCount = completedSet.size;
  const pct = totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;

  const textEl = document.getElementById("tutorial-progress-text");
  const fillEl = document.getElementById("tutorial-progress-fill");
  if (textEl) textEl.textContent = `${doneCount} / ${totalSteps} steps completed (${pct}%)`;
  if (fillEl) fillEl.style.width = `${pct}%`;

  document.querySelectorAll(".tutorial-step-toggle[data-step-id]").forEach((btn) => {
    const stepId = Number(btn.dataset.stepId);
    const done = completedSet.has(stepId);
    btn.classList.toggle("is-done", done);
    btn.setAttribute("aria-pressed", String(done));
    btn.textContent = done ? "Completed" : "Mark Complete";
  });

  document.querySelectorAll(".nav-tutorial-link[data-step-id]").forEach((link) => {
    const stepId = Number(link.dataset.stepId);
    link.classList.toggle("is-done", completedSet.has(stepId));
  });
}

function getCourseDisplayName(courseId) {
  const names = {
    express: "Express.js",
    nodejs: "Node.js",
    javascript: "JavaScript",
    html: "HTML",
    css: "CSS",
    postgresql: "SQL and PostgreSQL",
    mongodb: "MongoDB",
    react: "React",
    nextjs: "Next.js",
  };
  return names[courseId] || "Course";
}

export function renderTutorialSidebar(tutorial, categoryId, courseId) {
  const navContainer = document.getElementById("module-list");
  if (!navContainer) return;

  const completed = loadCompletedSteps(tutorial.tutorialId);
  const backLabel = getCourseDisplayName(courseId);
  const backHref = `#${escapeTutorialHtml(categoryId)}/${escapeTutorialHtml(courseId)}`;

  const stepsHtml = (tutorial.steps || [])
    .map((step) => {
      const doneClass = completed.has(step.stepId) ? "is-done" : "";
      return `
        <a href="javascript:void(0)" class="nav-link nav-tutorial-link ${doneClass}" data-step-id="${step.stepId}" data-target="tutorial-step-${step.stepId}" style="min-width:0">
          <span class="chapter-pill tutorial-step-pill">${step.stepId}</span>
          <span class="chapter-title-text">${escapeTutorialHtml(step.title)}</span>
        </a>
      `;
    })
    .join("");

  navContainer.innerHTML = `
    <a href="${backHref}" class="nav-link home-link" style="color: var(--color-accent);">
      ← Back to ${escapeTutorialHtml(backLabel)}
    </a>
    <div style="height: 1px; background: var(--color-border); margin: 0.75rem 0;"></div>
    <a href="javascript:void(0)" class="nav-link nav-tutorial-link active" data-target="tutorial-overview" style="min-width:0">
      <span class="chapter-pill">★</span>
      <span class="chapter-title-text">Overview &amp; Starter</span>
    </a>
    <a href="javascript:void(0)" class="nav-link nav-tutorial-link" data-target="tutorial-blueprint" style="min-width:0">
      <span class="chapter-pill">⌘</span>
      <span class="chapter-title-text">Schema &amp; API</span>
    </a>
    <div style="height: 1px; background: var(--color-border); margin: 0.75rem 0;"></div>
    <div class="nav-projects-label" style="color: var(--color-accent);">
      <span>Steps</span>
    </div>
    ${stepsHtml}
    ${
      tutorial.challenges && tutorial.challenges.length > 0
        ? `
      <div style="height: 1px; background: var(--color-border); margin: 0.75rem 0;"></div>
      <a href="javascript:void(0)" class="nav-link nav-tutorial-link" data-target="tutorial-challenges" style="min-width:0">
        <span class="chapter-pill" style="background:var(--color-success);color:#fff;">+</span>
        <span class="chapter-title-text">Bonus Challenges</span>
      </a>
    `
        : ""
    }
  `;

  navContainer.querySelectorAll(".nav-tutorial-link[data-target]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetEl = document.getElementById(link.dataset.target);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (window.innerWidth <= 768) {
        document.getElementById("sidebar").classList.remove("open");
      }
    });
  });
}

function renderCodeBlock(block) {
  const isCommand = block.kind === "command";
  const langLabel = block.language ? block.language.toUpperCase() : isCommand ? "SHELL" : "CODE";
  const breakdownHtml =
    block.breakdown && block.breakdown.length > 0
      ? `
        <div class="tutorial-breakdown">
          <div class="tutorial-breakdown-title">Why this? (Quick breakdown)</div>
          <ul class="tutorial-breakdown-list">
            ${block.breakdown
              .map(
                (item) => `
              <li>
                <span class="tutorial-breakdown-term">${escapeTutorialHtml(item.term)}</span>
                <span class="tutorial-breakdown-why">${formatInlineText(item.why)}</span>
              </li>
            `
              )
              .join("")}
          </ul>
        </div>
      `
      : "";
  return `
    <div class="tutorial-code-block ${isCommand ? "tutorial-code-block--cmd" : ""}">
      <div class="tutorial-code-header">
        <div class="tutorial-code-meta">
          <span class="tutorial-code-kind">${escapeTutorialHtml(langLabel)}</span>
          <span class="tutorial-code-path">${escapeTutorialHtml(block.filePath || block.label || "")}</span>
        </div>
        <button type="button" class="tutorial-copy-btn" aria-label="Copy code">Copy</button>
      </div>
      ${block.label ? `<div class="tutorial-code-label">${escapeTutorialHtml(block.label)}</div>` : ""}
      <pre><code>${escapeTutorialHtml(block.code)}</code></pre>
      ${breakdownHtml}
    </div>
  `;
}

function renderStepSection(step, completedSet) {
  const isDone = completedSet.has(step.stepId);
  const explanations = Array.isArray(step.explanation)
    ? step.explanation
    : step.explanation
      ? [step.explanation]
      : [];

  return `
    <section class="chapter-section tutorial-step-section" data-step-id="${step.stepId}" data-nav-target="tutorial-step-${step.stepId}" id="tutorial-step-${step.stepId}">
      <div class="tutorial-step-header">
        <div class="chapter-header-section" style="margin-bottom: 0; flex: 1;">
          <span class="chapter-badge">Step ${step.stepId}</span>
          <h2 class="chapter-title-main tutorial-step-title">${escapeTutorialHtml(step.title)}</h2>
          ${step.goal ? `<p class="tutorial-step-goal">${formatInlineText(step.goal)}</p>` : ""}
        </div>
        <button type="button" class="tutorial-step-toggle ${isDone ? "is-done" : ""}" data-step-id="${step.stepId}" aria-pressed="${isDone}">
          ${isDone ? "Completed" : "Mark Complete"}
        </button>
      </div>

      <div class="topic-card tutorial-step-card">
        ${explanations.map((p) => `<p class="tutorial-prose">${formatInlineText(p)}</p>`).join("")}

        ${(step.blocks || []).map(renderCodeBlock).join("")}

        ${
          step.learned && step.learned.length > 0
            ? `
          <div class="tutorial-callout tutorial-callout--learned">
            <div class="tutorial-callout-title">What you learned</div>
            <ul>
              ${step.learned.map((item) => `<li>${formatInlineText(item)}</li>`).join("")}
            </ul>
          </div>
        `
            : ""
        }

        ${
          step.checkpoint
            ? `
          <div class="tutorial-callout tutorial-callout--checkpoint">
            <div class="tutorial-callout-title">Verify it works</div>
            <p>${formatInlineText(step.checkpoint)}</p>
          </div>
        `
            : ""
        }

        ${
          step.tip
            ? `
          <div class="tutorial-callout tutorial-callout--tip">
            <div class="tutorial-callout-title">Tip &amp; Common Mistake</div>
            <p>${formatInlineText(step.tip)}</p>
          </div>
        `
            : ""
        }
      </div>

      <div class="chapter-divider">
        <span class="divider-icon"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 5l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      </div>
    </section>
  `;
}

export function renderTutorialView(tutorial, categoryId, courseId) {
  const contentContainer = document.getElementById("content-area");
  if (!contentContainer) return;

  const mobileTitle = document.getElementById("mobile-title");
  if (mobileTitle) mobileTitle.textContent = tutorial.title;

  const completed = loadCompletedSteps(tutorial.tutorialId);
  const totalSteps = (tutorial.steps || []).length;
  const doneCount = completed.size;
  const pct = totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;

  const stackPills = (tutorial.stack || [])
    .map((item) => `<span class="tutorial-stack-pill">${escapeTutorialHtml(item)}</span>`)
    .join("");

  const starter = tutorial.starter || {};
  const starterTree = (starter.tree || []).join("\n");
  const finalTree = (starter.finalTree || []).join("\n");

  const schemaHtml = tutorial.databaseSchema
    ? `
      <div class="topic-card tutorial-blueprint-card">
        <h3 class="tutorial-subsection-heading">${escapeTutorialHtml(tutorial.databaseSchema.engine || "Database")} Schema</h3>
        ${renderCodeBlock({
          kind: "file",
          filePath: `Database: ${tutorial.databaseSchema.database || ""} · Table: ${tutorial.databaseSchema.table || ""}`,
          language: "sql",
          code: tutorial.databaseSchema.sql || "",
        })}
      </div>
    `
    : "";

  const endpointsHtml =
    tutorial.apiEndpoints && tutorial.apiEndpoints.length > 0
      ? `
      <div class="topic-card tutorial-blueprint-card">
        <h3 class="tutorial-subsection-heading">REST API Contract</h3>
        <div class="tutorial-table-wrap">
          <table class="tutorial-api-table">
            <thead>
              <tr>
                <th>Method</th>
                <th>Endpoint</th>
                <th>Request Body</th>
                <th>Success Response</th>
              </tr>
            </thead>
            <tbody>
              ${tutorial.apiEndpoints
                .map(
                  (ep) => `
                <tr>
                  <td><span class="http-badge http-badge--${escapeTutorialHtml(ep.method.toLowerCase())}">${escapeTutorialHtml(ep.method)}</span></td>
                  <td><code>${escapeTutorialHtml(ep.path)}</code></td>
                  <td>${escapeTutorialHtml(ep.body)}</td>
                  <td>${escapeTutorialHtml(ep.success)}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `
      : "";

  const challengesHtml =
    tutorial.challenges && tutorial.challenges.length > 0
      ? `
      <section class="chapter-section tutorial-nav-anchor" data-nav-target="tutorial-challenges" id="tutorial-challenges">
        <div class="chapter-header-section">
          <span class="chapter-badge">Next Level</span>
          <h2 class="chapter-title-main">Bonus Challenges</h2>
          <p class="tutorial-step-goal">Push your Todo App further once all core steps work end-to-end.</p>
        </div>
        <div class="topic-card">
          <ul class="project-features tutorial-challenge-list">
            ${tutorial.challenges.map((c) => `<li>${formatInlineText(c)}</li>`).join("")}
          </ul>
        </div>
      </section>
    `
      : "";

  const backHref = `#${escapeTutorialHtml(categoryId)}/${escapeTutorialHtml(courseId)}`;
  const backLabel = getCourseDisplayName(courseId);

  contentContainer.innerHTML = `
    <div class="continuous-view tutorial-view">
      <section class="chapter-section tutorial-nav-anchor" data-nav-target="tutorial-overview" id="tutorial-overview">
        <div class="tutorial-hero">
          <div class="tutorial-meta-row">
            <span class="chapter-badge">Project Tutorial</span>
            ${tutorial.difficulty ? `<span class="tutorial-difficulty-pill tutorial-difficulty-pill--${escapeTutorialHtml(tutorial.difficulty)}">${escapeTutorialHtml(tutorial.difficulty)}</span>` : ""}
            ${tutorial.estimatedTime ? `<span class="tutorial-time-pill">${escapeTutorialHtml(tutorial.estimatedTime)}</span>` : ""}
          </div>
          <h1 class="chapter-title-main tutorial-main-title">${escapeTutorialHtml(tutorial.title)}</h1>
          <p class="tutorial-subtitle">${formatInlineText(tutorial.subtitle || "")}</p>
          <div class="tutorial-stack-row">${stackPills}</div>

          <div class="tutorial-progress-box">
            <div class="tutorial-progress-head">
              <span id="tutorial-progress-text">${doneCount} / ${totalSteps} steps completed (${pct}%)</span>
            </div>
            <div class="tutorial-progress-track">
              <div class="tutorial-progress-fill" id="tutorial-progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="tutorial-info-grid">
          ${
            tutorial.prerequisites && tutorial.prerequisites.length > 0
              ? `
            <div class="topic-card tutorial-info-card">
              <h3 class="tutorial-subsection-heading">Prerequisites</h3>
              <ul class="tutorial-bullet-list">
                ${tutorial.prerequisites.map((p) => `<li>${formatInlineText(p)}</li>`).join("")}
              </ul>
            </div>
          `
              : ""
          }
          ${
            tutorial.learningOutcomes && tutorial.learningOutcomes.length > 0
              ? `
            <div class="topic-card tutorial-info-card">
              <h3 class="tutorial-subsection-heading">What You Will Build &amp; Learn</h3>
              <ul class="tutorial-bullet-list">
                ${tutorial.learningOutcomes.map((p) => `<li>${formatInlineText(p)}</li>`).join("")}
              </ul>
            </div>
          `
              : ""
          }
        </div>

        ${
          starter.zipPath
            ? `
          <div class="tutorial-starter-card">
            <div class="tutorial-starter-top">
              <div>
                <span class="chapter-badge" style="margin-bottom:0.5rem;">Starter Code</span>
                <h2 class="tutorial-starter-title">Download HTML, CSS &amp; JS Starter</h2>
                <p class="tutorial-starter-desc">${formatInlineText(starter.description || "")}</p>
              </div>
              <a href="${escapeTutorialHtml(starter.zipPath)}" download="${escapeTutorialHtml(starter.zipName || "starter.zip")}" class="tutorial-cta-btn">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v8m0 0l-3-3m3 3l3-3M2.5 12.5h11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                Download ${escapeTutorialHtml(starter.zipName || "Starter ZIP")}
              </a>
            </div>
            ${
              starterTree || finalTree
                ? `
              <div class="tutorial-trees-grid">
                ${
                  starterTree
                    ? `
                  <div class="tutorial-tree-box">
                    <div class="tutorial-tree-label">Starter Folder</div>
                    <pre><code>${escapeTutorialHtml(starterTree)}</code></pre>
                  </div>
                `
                    : ""
                }
                ${
                  finalTree
                    ? `
                  <div class="tutorial-tree-box">
                    <div class="tutorial-tree-label">Final Structure</div>
                    <pre><code>${escapeTutorialHtml(finalTree)}</code></pre>
                  </div>
                `
                    : ""
                }
              </div>
            `
                : ""
            }
          </div>
        `
            : ""
        }
      </section>

      <section class="chapter-section tutorial-nav-anchor" data-nav-target="tutorial-blueprint" id="tutorial-blueprint">
        <div class="chapter-header-section">
          <span class="chapter-badge">Architecture</span>
          <h2 class="chapter-title-main">Database Schema &amp; API Contract</h2>
          <p class="tutorial-step-goal">Agree on the table columns and API response format before writing code.</p>
        </div>
        ${schemaHtml}
        ${endpointsHtml}
        <div class="chapter-divider">
          <span class="divider-icon"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 5l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        </div>
      </section>

      ${(tutorial.steps || []).map((step) => renderStepSection(step, completed)).join("")}

      ${challengesHtml}

      <div class="course-footer-section tutorial-footer">
        <p>Finished building ${escapeTutorialHtml(tutorial.title)}!</p>
        <a href="${backHref}" class="tutorial-back-btn">← Return to ${escapeTutorialHtml(backLabel)} Course</a>
      </div>
    </div>
  `;

  // Bind step completion toggles
  contentContainer.querySelectorAll(".tutorial-step-toggle[data-step-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const stepId = Number(btn.dataset.stepId);
      const next = loadCompletedSteps(tutorial.tutorialId);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      saveCompletedSteps(tutorial.tutorialId, next);
      updateProgressUI(tutorial.tutorialId, totalSteps, next);
    });
  });

  // Bind copy buttons
  contentContainer.querySelectorAll(".tutorial-copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const codeEl = btn.closest(".tutorial-code-block")?.querySelector("pre code");
      if (!codeEl) return;
      const text = codeEl.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied!";
        btn.classList.add("is-copied");
      } catch {
        // Fallback for non-HTTPS / file://
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        btn.textContent = "Copied!";
        btn.classList.add("is-copied");
      }
      setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("is-copied");
      }, 1600);
    });
  });
}
