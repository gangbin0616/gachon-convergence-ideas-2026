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
          <div class="idea-actions">
            <a class="pdf-link" href="#mvp-demo" data-open-demo="${idea.id}">MVP 실행</a>
            <a class="pdf-link" href="./briefs/${idea.id}.pdf">PDF</a>
          </div>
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

document
  .querySelectorAll(".idea-panel, .shooting-plan, .contest-frame, .demo-studio")
  .forEach((node) => observer.observe(node));

const demoTabs = [...document.querySelectorAll(".demo-tab")];
const demoPanels = [...document.querySelectorAll("[data-demo-panel]")];

function openDemo(id) {
  demoTabs.forEach((tab) => tab.classList.toggle("is-active", tab.dataset.demo === id));
  demoPanels.forEach((panel) => panel.classList.toggle("is-active", panel.dataset.demoPanel === id));
  document.querySelector(".demo-shell").dataset.activeDemo = id;
}

demoTabs.forEach((tab) => tab.addEventListener("click", () => openDemo(tab.dataset.demo)));
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-open-demo]");
  if (!trigger) return;
  openDemo(trigger.dataset.openDemo);
});

const friendState = {
  selected: new Set(["민서", "준호", "서연"]),
  sent: 0,
};
const friends = ["민서", "준호", "서연", "지우", "현우", "예린"];
const friendList = document.querySelector("#friendList");
const snsMinutes = document.querySelector("#snsMinutes");
const talkMinutes = document.querySelector("#talkMinutes");

function renderFriends() {
  friendList.innerHTML = friends
    .map(
      (name) => `
        <button type="button" class="${friendState.selected.has(name) ? "is-selected" : ""}" data-friend="${name}">
          ${name}
        </button>
      `,
    )
    .join("");
}

function renderRelation() {
  const sns = Number(snsMinutes.value);
  const talk = Number(talkMinutes.value) + friendState.sent * 5;
  const focus = friendState.selected.size * 8;
  const score = Math.max(12, Math.min(98, Math.round(35 + talk * 0.55 + focus - sns * 0.16)));
  document.querySelector("#snsMinutesText").textContent = `${sns}분`;
  document.querySelector("#talkMinutesText").textContent = `${talk}분`;
  document.querySelector("#relationScore").textContent = score;
  document.querySelector("#relationAdvice").textContent =
    score >= 70
      ? "피드 소비보다 실제 안부 행동이 앞서고 있습니다."
      : "핵심 친구 3명에게 먼저 연락하면 피드 체류를 줄일 수 있습니다.";
}

friendList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-friend]");
  if (!button) return;
  const name = button.dataset.friend;
  if (friendState.selected.has(name)) friendState.selected.delete(name);
  else if (friendState.selected.size < 3) friendState.selected.add(name);
  renderFriends();
  renderRelation();
});
snsMinutes.addEventListener("input", renderRelation);
talkMinutes.addEventListener("input", renderRelation);
document.querySelector("#sendCheckin").addEventListener("click", () => {
  friendState.sent += 1;
  renderRelation();
});
renderFriends();
renderRelation();

const trashItems = [
  {
    name: "페트병",
    bin: "플라스틱",
    action: "내용물을 비우고 라벨을 제거하세요.",
    reason: "오염이 남으면 재활용 선별 과정에서 일반 폐기물로 전환될 수 있습니다.",
    seconds: 8,
  },
  {
    name: "종이컵",
    bin: "일반 또는 종이",
    action: "코팅 컵은 일반 쓰레기, 깨끗한 종이컵은 별도 수거함에 넣으세요.",
    reason: "액체와 코팅층 때문에 일반 종이와 섞이면 재활용 품질이 떨어집니다.",
    seconds: 11,
  },
  {
    name: "배달 용기",
    bin: "플라스틱",
    action: "기름과 음식물을 닦은 뒤 배출하세요.",
    reason: "음식물이 묻은 용기는 같은 봉투의 다른 재활용품까지 오염시킵니다.",
    seconds: 9,
  },
  {
    name: "영수증",
    bin: "일반 쓰레기",
    action: "감열지는 종이류가 아니라 일반 쓰레기로 버리세요.",
    reason: "감열 코팅 성분 때문에 일반 종이 재활용 공정에 적합하지 않습니다.",
    seconds: 6,
  },
];
let cleanCount = 1;
const trashButtons = document.querySelector("#trashButtons");
trashButtons.innerHTML = trashItems.map((item, index) => `<button type="button" data-trash="${index}">${item.name}</button>`).join("");
trashButtons.addEventListener("click", (event) => {
  const button = event.target.closest("[data-trash]");
  if (!button) return;
  const item = trashItems[Number(button.dataset.trash)];
  cleanCount += 1;
  document.querySelector("#trashItemName").textContent = item.name;
  document.querySelector("#trashBin").textContent = item.bin;
  document.querySelector("#trashAction").textContent = item.action;
  document.querySelector("#trashReason").textContent = item.reason;
  document.querySelector("#cleanCount").textContent = `${cleanCount}건`;
  document.querySelector("#sortTime").textContent = `${item.seconds}초`;
});

const dorm = { packages: 54, overflow: 68, reuse: 18 };

function renderDorm() {
  document.querySelector("#packageCount").textContent = `${dorm.packages}건`;
  document.querySelector("#overflowCount").textContent = `${dorm.overflow}%`;
  document.querySelector("#reuseCount").textContent = `${dorm.reuse}개`;
  document.querySelector("#packageBar").style.width = `${Math.min(100, dorm.packages)}%`;
  document.querySelector("#overflowBar").style.width = `${dorm.overflow}%`;
  document.querySelector("#reuseBar").style.width = `${Math.min(100, dorm.reuse * 3)}%`;
  const hour = dorm.overflow > 75 ? "20:30" : dorm.overflow > 45 ? "21:00" : "22:00";
  const boxes = Math.max(8, Math.round(dorm.packages * 0.44));
  document.querySelector("#dormPlan").textContent = `${hour} 공동 수령대를 열고, ${boxes}개 박스를 접이식 박스로 전환하세요.`;
}

document.querySelectorAll("[data-dorm-action]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.dormAction === "add") {
      dorm.packages += 12;
      dorm.overflow = Math.min(100, dorm.overflow + 12);
    }
    if (button.dataset.dormAction === "collect") {
      dorm.packages = Math.max(0, dorm.packages - 18);
      dorm.overflow = Math.max(10, dorm.overflow - 22);
    }
    if (button.dataset.dormAction === "reuse") {
      dorm.reuse += 6;
      dorm.overflow = Math.max(10, dorm.overflow - 8);
    }
    renderDorm();
  });
});
renderDorm();

const bag = {
  selected: "가천마트",
  deposit: 0,
  carbon: 0,
  stores: {
    가천마트: 12,
    정문편의점: 7,
    기숙사매점: 5,
  },
};
const storeSwitch = document.querySelector("#storeSwitch");
storeSwitch.innerHTML = Object.keys(bag.stores)
  .map((store) => `<button type="button" data-store="${store}">${store}</button>`)
  .join("");

function renderBag(message = "장바구니를 잊어도 새 가방을 사지 않아도 됩니다.") {
  document.querySelector("#storeName").textContent = bag.selected;
  document.querySelector("#bagStock").textContent = `${bag.stores[bag.selected]}개`;
  document.querySelector("#deposit").textContent = `${bag.deposit.toLocaleString("ko-KR")}원`;
  document.querySelector("#carbonSaved").textContent = `${bag.carbon.toFixed(1)}kg`;
  document.querySelector("#bagMessage").textContent = message;
  storeSwitch.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.store === bag.selected);
  });
}

storeSwitch.addEventListener("click", (event) => {
  const button = event.target.closest("[data-store]");
  if (!button) return;
  bag.selected = button.dataset.store;
  renderBag(`${bag.selected} 재고를 확인했습니다.`);
});
document.querySelector("#rentBag").addEventListener("click", () => {
  if (bag.stores[bag.selected] <= 0) {
    renderBag("현재 매장 재고가 부족합니다. 다른 반납 지점을 선택하세요.");
    return;
  }
  bag.stores[bag.selected] -= 1;
  bag.deposit += 1000;
  renderBag("RFID 태그가 등록되었습니다. 어느 제휴 매장에서든 반납할 수 있습니다.");
});
document.querySelector("#returnBag").addEventListener("click", () => {
  bag.stores[bag.selected] += 1;
  bag.deposit = Math.max(0, bag.deposit - 1000);
  bag.carbon += 0.12;
  renderBag("반납 완료. 보증금이 정산되고 새 가방 구매를 줄였습니다.");
});
renderBag();
