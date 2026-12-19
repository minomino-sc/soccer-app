
import { db } from "./firebase.js";

import {
  doc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import {
  TEAM_B
} from "./players.js";

const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

const form = document.getElementById("supportForm");

let selectedPlayers = [];

function showMessage(message) {
  form.innerHTML = `
    <div class="event-card">${message}</div>
  `;
}

async function loadSupportPlayers() {
  if (!eventId) {
    showMessage("予定IDがありません。");
    return;
  }

  try {
    const eventRef = doc(db, "car_dispatch_events", eventId);
    const eventSnap = await getDoc(eventRef);

    if (!eventSnap.exists()) {
      showMessage("予定が見つかりません。");
      return;
    }

    const data = eventSnap.data();

    if (data.target !== "箕谷A") {
      showMessage("箕谷Aの予定でのみ指定できます。");
      return;
    }

    const savedPlayers = Array.isArray(data.supportPlayers)
      ? data.supportPlayers
      : [];

    selectedPlayers = TEAM_B.filter(name =>
      savedPlayers.includes(name)
    );

    renderForm();

  } catch (error) {
    console.error(error);
    showMessage("応援選手の読み込みに失敗しました。");
  }
}

function renderForm() {
  form.innerHTML = `
    <div class="event-card">
      <div class="event-title">応援参加する箕谷Bの選手を選択</div>
      <div class="event-meta">
        選択した選手は箕谷B所属のまま、今回の箕谷Aの予定に参加します。
      </div>

      <div style="margin-top:16px;">
        ${TEAM_B.map((name, index) => `
          <label style="
            display:flex;
            align-items:center;
            gap:10px;
            padding:12px 8px;
            border-bottom:1px solid #ddd;
          ">
            <input
              type="checkbox"
              class="support-player"
              value="${name}"
              ${selectedPlayers.includes(name) ? "checked" : ""}
            >
            <span>${name}</span>
          </label>
        `).join("")}
      </div>

      <div style="margin-top:18px;">
        <div id="selectedCount">
          選択人数：${selectedPlayers.length}名
        </div>

        <button
          type="button"
          id="saveSupport"
          style="margin-top:12px;"
        >
          応援選手を保存
        </button>
      </div>
    </div>
  `;

  document.querySelectorAll(".support-player").forEach(input => {
    input.addEventListener("change", () => {
      selectedPlayers = Array.from(
        document.querySelectorAll(".support-player:checked")
      ).map(item => item.value);

      document.getElementById("selectedCount").textContent =
        `選択人数：${selectedPlayers.length}名`;
    });
  });

  document.getElementById("saveSupport").addEventListener(
    "click",
    saveSupportPlayers
  );
}

async function saveSupportPlayers() {
  const saveButton = document.getElementById("saveSupport");

  saveButton.disabled = true;
  saveButton.textContent = "保存中...";

  try {
    const eventRef = doc(db, "car_dispatch_events", eventId);

    await updateDoc(eventRef, {
      supportPlayers: TEAM_B.filter(name =>
        selectedPlayers.includes(name)
      )
    });

    alert("応援選手を保存しました。");

    window.location.href = `event.html?id=${eventId}`;

  } catch (error) {
    console.error(error);

    alert("保存に失敗しました。");

    saveButton.disabled = false;
    saveButton.textContent = "応援選手を保存";
  }
}

loadSupportPlayers();
