import { ideas } from "./ideas.js";

const ideaNav = document.querySelector(".idea-nav");
const detail = document.querySelector(".ideas-detail");

ideaNav.innerHTML = ideas
  .map(
    (idea) => `
      <a class="idea-tile" href="#${idea.id}" style="--accent:${idea.color}">
        <span>${idea.icon}</span>
        <strong>${idea.shortTitle}</strong>
        <small>${idea.mvpName}</small>
      </a>
    `,
  )
  .join("");

detail.innerHTML = ideas
  .map(
    (idea, index) => `
      <article class="idea-panel" id="${idea.id}" style="--accent:${idea.color}">
        <div class="idea-header">
          <div>
            <p class="eyebrow">Idea ${index + 1} · ${idea.owner}</p>
            <h2>${idea.title}</h2>
            <p>${idea.oneLine}</p>
          </div>
          <a class="pdf-link" href="./briefs/${idea.id}.pdf">PDF</a>
        </div>

        <div class="two-column">
          <section>
            <h3>문제 정의</h3>
            <p>${idea.problem}</p>
          </section>
          <section>
            <h3>핵심 관점</h3>
            <p>${idea.insight}</p>
          </section>
        </div>

        <section class="mvp-block">
          <div>
            <span>MVP</span>
            <h3>${idea.mvpName}</h3>
            <p>${idea.mvpType}</p>
          </div>
          <p>${idea.mvp}</p>
        </section>

        <div class="three-column">
          <section>
            <h3>주요 기능</h3>
            <ul>${idea.features.map((item) => `<li>${item}</li>`).join("")}</ul>
          </section>
          <section>
            <h3>영상 촬영 포인트</h3>
            <ul>${idea.video.map((item) => `<li>${item}</li>`).join("")}</ul>
          </section>
          <section>
            <h3>검증 지표</h3>
            <ul>${idea.metrics.map((item) => `<li>${item}</li>`).join("")}</ul>
          </section>
        </div>

        <section class="report-note">
          <h3>보고서에 넣을 문장</h3>
          <p>${idea.report}</p>
        </section>
      </article>
    `,
  )
  .join("");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  },
  { threshold: 0.16 },
);

document.querySelectorAll(".idea-panel, .shooting-plan, .contest-frame").forEach((node) => observer.observe(node));
