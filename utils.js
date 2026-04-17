// 添加事件监听器
function addEventListeners() {
  // 打卡按钮点击事件
  const checkinBtn = document.getElementById("checkinBtn");
  checkinBtn.addEventListener("click", window.UI.openCheckinModal);

  // 关闭模态框事件
  const closeModal = document.getElementById("closeModal");
  closeModal.addEventListener("click", window.UI.closeCheckinModal);

  // 点击模态框外部关闭
  window.addEventListener("click", (e) => {
    const checkinModal = document.getElementById("checkinModal");
    const checkinDetailModal = document.getElementById("checkinDetailModal");
    const storeModal = document.getElementById("storeModal");
    const wheelModal = document.getElementById("wheelModal");
    
    if (e.target === checkinModal) {
      window.UI.closeCheckinModal();
    } else if (e.target === checkinDetailModal) {
      window.UI.closeCheckinDetailModal();
    } else if (e.target === storeModal) {
      window.UI.closeStoreModalFunc();
    } else if (e.target === wheelModal) {
      window.UI.closeWheelModalFunc();
    }
  });

  // 提交打卡事件
  const submitCheckin = document.getElementById("submitCheckin");
  submitCheckin.addEventListener("click", window.Calendar.submitCheckinData);

  // 月份切换事件
  const prevMonthBtn = document.getElementById("prevMonth");
  const nextMonthBtn = document.getElementById("nextMonth");
  
  prevMonthBtn.addEventListener("click", () => {
    window.Calendar.currentDate.setMonth(window.Calendar.currentDate.getMonth() - 1);
    window.Calendar.generateCalendar(window.Calendar.currentDate.getFullYear(), window.Calendar.currentDate.getMonth());
  });

  nextMonthBtn.addEventListener("click", () => {
    window.Calendar.currentDate.setMonth(window.Calendar.currentDate.getMonth() + 1);
    window.Calendar.generateCalendar(window.Calendar.currentDate.getFullYear(), window.Calendar.currentDate.getMonth());
  });

  // 输入框内容变化事件
  const checkinText = document.getElementById("checkinText");
  checkinText.addEventListener("input", () => {
    submitCheckin.disabled = checkinText.value.trim() === "";
  });

  // 关闭打卡详情模态框事件
  const closeDetailModal = document.getElementById("closeDetailModal");
  closeDetailModal.addEventListener("click", window.UI.closeCheckinDetailModal);

  // 商店按钮事件
  const storeBtn = document.getElementById("storeBtn");
  const closeStoreModal = document.getElementById("closeStoreModal");
  
  storeBtn.addEventListener("click", window.UI.openStoreModal);
  closeStoreModal.addEventListener("click", window.UI.closeStoreModalFunc);

  // 转盘按钮事件
  const wheelBtn = document.getElementById("wheelBtn");
  const closeWheelModal = document.getElementById("closeWheelModal");
  const spinWheelBtn = document.getElementById("spinWheelBtn");
  
  wheelBtn.addEventListener("click", window.UI.openWheelModal);
  closeWheelModal.addEventListener("click", window.UI.closeWheelModalFunc);
  spinWheelBtn.addEventListener("click", window.Game.spinWheel);

  // 奖励按钮事件
  const rewardBtn = document.getElementById("rewardBtn");
  const closeRewardModal = document.getElementById("closeRewardModal");
  
  rewardBtn.addEventListener("click", window.UI.openRewardModal);
  closeRewardModal.addEventListener("click", window.UI.closeRewardModalFunc);

  // 成功弹窗事件
  const successBtn = document.getElementById("successBtn");
  successBtn.addEventListener("click", window.UI.closeSuccessModal);

  // 点击模态框外部关闭成功弹窗
  window.addEventListener("click", (e) => {
    const successModal = document.getElementById("successModal");
    const rewardModal = document.getElementById("rewardModal");
    
    if (e.target === successModal) {
      window.UI.closeSuccessModal();
    } else if (e.target === rewardModal) {
      window.UI.closeRewardModalFunc();
    }
  });

  // 自定义学习时长事件
  const addTimeBtn = document.getElementById("addTimeBtn");
  if (addTimeBtn) {
    addTimeBtn.addEventListener("click", window.Study.addCustomStudyTime);
  }
}

// 初始化应用
function initApp() {
  // 初始化DOM元素
  window.UI.initDOMElements();

  // 加载数据（优先从IndexedDB）
  window.DB.loadData()
    .catch(() => {
      console.error("加载数据失败，使用默认值");
      // 如果加载失败，使用默认值
      window.DB.coins = 1314;
      window.DB.checkinRecords = {};
      window.DB.rewards = [];
      window.DB.todayStudyTime = 0;
      window.DB.totalStudyTime = 0;
      window.DB.saveData();
    })
    .finally(() => {
      // 显示当前奖励币数量
      window.UI.updateCoinDisplay();

      // 生成日历
      window.Calendar.generateCalendar(window.Calendar.currentDate.getFullYear(), window.Calendar.currentDate.getMonth());

      // 更新打卡按钮状态
      window.Calendar.updateCheckinBtn();

      // 更新添加时间按钮状态（如果今日已打卡则禁用）
      window.Calendar.updateAddTimeBtn();

      // 初始化学习时间显示
      window.Study.updateTodayStudyTimeDisplay();
      window.Study.updateTotalStudyTimeDisplay();

      // 添加事件监听器
      addEventListeners();

      // 添加随机背景图片
      window.UI.addRandomBackgroundImages();
    });
}

// 暴露全局函数
window.Utils = {
  addEventListeners,
  initApp
};
