// DOM元素
let coinCountEl, checkinBtn, checkinModal, closeModal, submitCheckin, checkinText;
let currentMonthEl, prevMonthBtn, nextMonthBtn, calendarGrid;
let checkinDetailModal, closeDetailModal, detailTitle, checkinContent;
let storeBtn, wheelBtn, storeModal, closeStoreModal, storeItems;
let wheelModal, closeWheelModal, wheel, spinWheelBtn, wheelResult;
let successModal, successTitle, successMessage, successBtn;
let rewardBtn, rewardModal, closeRewardModal, rewardsContainer;
let todayStudyTimeEl;

// 初始化DOM元素
function initDOMElements() {
  coinCountEl = document.getElementById("coinCount");
  checkinBtn = document.getElementById("checkinBtn");
  checkinModal = document.getElementById("checkinModal");
  closeModal = document.getElementById("closeModal");
  submitCheckin = document.getElementById("submitCheckin");
  checkinText = document.getElementById("checkinText");
  currentMonthEl = document.getElementById("currentMonth");
  prevMonthBtn = document.getElementById("prevMonth");
  nextMonthBtn = document.getElementById("nextMonth");
  calendarGrid = document.getElementById("calendarGrid");
  checkinDetailModal = document.getElementById("checkinDetailModal");
  closeDetailModal = document.getElementById("closeDetailModal");
  detailTitle = document.getElementById("detailTitle");
  checkinContent = document.getElementById("checkinContent");
  storeBtn = document.getElementById("storeBtn");
  wheelBtn = document.getElementById("wheelBtn");
  storeModal = document.getElementById("storeModal");
  closeStoreModal = document.getElementById("closeStoreModal");
  storeItems = document.getElementById("storeItems");
  wheelModal = document.getElementById("wheelModal");
  closeWheelModal = document.getElementById("closeWheelModal");
  wheel = document.getElementById("wheel");
  spinWheelBtn = document.getElementById("spinWheelBtn");
  wheelResult = document.getElementById("wheelResult");
  successModal = document.getElementById("successModal");
  successTitle = document.getElementById("successTitle");
  successMessage = document.getElementById("successMessage");
  successBtn = document.getElementById("successBtn");
  rewardBtn = document.getElementById("rewardBtn");
  rewardModal = document.getElementById("rewardModal");
  closeRewardModal = document.getElementById("closeRewardModal");
  rewardsContainer = document.getElementById("rewardsContainer");
  todayStudyTimeEl = document.getElementById("todayStudyTime");
}

// 显示成功弹窗
function showSuccessModal(title, message) {
  successTitle.textContent = title;
  successMessage.textContent = message;
  successModal.style.display = "block";
  document.body.classList.add("modal-open");
}

// 关闭成功弹窗
function closeSuccessModal() {
  successModal.style.display = "none";
  document.body.classList.remove("modal-open");
}

// 打开奖励页面
function openRewardModal() {
  rewardModal.style.display = "block";
  document.body.classList.add("modal-open");
  generateRewardsList();
}

// 关闭奖励页面
function closeRewardModalFunc() {
  rewardModal.style.display = "none";
  document.body.classList.remove("modal-open");
}

// 生成奖励列表
function generateRewardsList() {
  const { rewards } = window.DB;
  rewardsContainer.innerHTML = "";

  if (rewards.length === 0) {
    rewardsContainer.innerHTML =
      "<p style='text-align: center; color: #999; padding: 20px;'>暂无奖励记录</p>";
    return;
  }

  // 按时间倒序排序
  const sortedRewards = [...rewards].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );

  sortedRewards.forEach((reward) => {
    const rewardEl = document.createElement("div");
    rewardEl.className = "reward-item";

    rewardEl.innerHTML = `
      <div class="reward-item-info">
        <div class="reward-item-icon">${reward.icon}</div>
        <div>
          <div class="reward-item-name">${reward.name}</div>
          <div class="reward-item-date">${reward.date}</div>
        </div>
      </div>
      <div class="reward-item-value">${
        reward.value ? `+${reward.value}⭐` : ""
      }</div>
    `;

    rewardsContainer.appendChild(rewardEl);
  });
}

// 打开打卡模态框
function openCheckinModal() {
  checkinModal.style.display = "block";
  document.body.classList.add("modal-open");
  checkinText.value = "";
  submitCheckin.disabled = true;
  checkinText.focus();
}

// 关闭打卡模态框
function closeCheckinModal() {
  checkinModal.style.display = "none";
  document.body.classList.remove("modal-open");
  checkinText.value = "";
}

// 显示打卡详情
function showCheckinDetail(dateStr, content) {
  detailTitle.textContent = `${dateStr} 打卡内容`;
  checkinContent.textContent = content;
  checkinDetailModal.style.display = "block";
  document.body.classList.add("modal-open");
}

// 关闭打卡详情模态框
function closeCheckinDetailModal() {
  checkinDetailModal.style.display = "none";
  document.body.classList.remove("modal-open");
}

// 打开商店模态框
function openStoreModal() {
  storeModal.style.display = "block";
  document.body.classList.add("modal-open");
  generateStoreItems();
}

// 关闭商店模态框
function closeStoreModalFunc() {
  storeModal.style.display = "none";
  document.body.classList.remove("modal-open");
}

// 打开转盘模态框
function openWheelModal() {
  wheelModal.style.display = "block";
  document.body.classList.add("modal-open");
  wheelResult.textContent = "";
}

// 关闭转盘模态框
function closeWheelModalFunc() {
  wheelModal.style.display = "none";
  document.body.classList.remove("modal-open");
}

// 更新奖励币显示
function updateCoinDisplay() {
  const { coins } = window.DB;
  coinCountEl.textContent = coins;
}

// 添加随机分布的背景图片（已禁用）
function addRandomBackgroundImages() {
  // 清除旧的背景图片
  const oldImages = document.querySelectorAll(".bg-random-img");
  oldImages.forEach((img) => img.remove());
  
  // 不再添加新的背景图片
}

// 暴露全局函数
window.UI = {
  initDOMElements,
  showSuccessModal,
  closeSuccessModal,
  openRewardModal,
  closeRewardModalFunc,
  generateRewardsList,
  openCheckinModal,
  closeCheckinModal,
  showCheckinDetail,
  closeCheckinDetailModal,
  openStoreModal,
  closeStoreModalFunc,
  openWheelModal,
  closeWheelModalFunc,
  updateCoinDisplay,
  addRandomBackgroundImages
};
