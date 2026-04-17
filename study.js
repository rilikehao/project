// 时间格式化函数（秒转HH:MM:SS）
function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

// 更新今日学习时间显示
function updateTodayStudyTimeDisplay() {
  const todayStudyTimeEl = document.getElementById("todayStudyTime");
  if (todayStudyTimeEl) {
    const { todayStudyTime } = window.DB;
    todayStudyTimeEl.textContent = formatTime(todayStudyTime);
  }
}

// 计算学习时长奖励的星星币
function calculateStudyReward() {
  const { totalStudyTime } = window.DB;
  // 每半小时奖励1个星星币，不足半小时不计
  const rewardCoins = Math.floor(totalStudyTime / 1800); // 1800秒 = 30分钟
  return rewardCoins;
}

// 同步学习时间数据
function syncStudyTime() {
  // 从localStorage的计时器数据读取
  const savedTimerSessionTime = localStorage.getItem("sessionTime");
  const savedTimerPausedTime = localStorage.getItem("pausedTime");
  const savedTimerIsRunning = localStorage.getItem("isTimerRunning");
  const savedTimerStartTime = localStorage.getItem("startTime");

  if (savedTimerSessionTime && savedTimerPausedTime) {
    let timerStudyTime = parseInt(savedTimerPausedTime);

    // 如果计时器正在运行，计算从开始到现在的时间差
    if (savedTimerIsRunning === "true" && savedTimerStartTime) {
      const startTime = parseInt(savedTimerStartTime);
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      timerStudyTime += elapsed;
    }

    // 更新学习时间
    window.DB.todayStudyTime = timerStudyTime;
    window.DB.saveData();
    updateTodayStudyTimeDisplay();
    updateTotalStudyTimeDisplay();
  }
}

// 更新学习总时间显示
function updateTotalStudyTimeDisplay() {
  const totalStudyTimeEl = document.getElementById("totalStudyTime");
  if (totalStudyTimeEl) {
    const { totalStudyTime } = window.DB;
    totalStudyTimeEl.textContent = formatTime(totalStudyTime);
  }
}

// 添加自定义学习时长
function addCustomStudyTime() {
  const hoursInput = document.getElementById("hoursInput");
  const minutesInput = document.getElementById("minutesInput");
  const secondsInput = document.getElementById("secondsInput");

  const hours = parseInt(hoursInput.value) || 0;
  const minutes = parseInt(minutesInput.value) || 0;
  const seconds = parseInt(secondsInput.value) || 0;

  // 计算总秒数
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;

  if (totalSeconds > 0) {
    // 更新学习总时间
    window.DB.totalStudyTime += totalSeconds;
    // 同时更新今日学习时间
    window.DB.todayStudyTime += totalSeconds;
    // 保存数据
    window.DB.saveData();
    // 更新显示
    updateTotalStudyTimeDisplay();
    updateTodayStudyTimeDisplay();
    // 清空输入框
    hoursInput.value = "";
    minutesInput.value = "";
    secondsInput.value = "";
    // 显示成功提示
    window.UI.showSuccessModal("添加成功", `已添加 ${formatTime(totalSeconds)} 的学习时间`);
  } else {
    // 显示错误提示
    alert("请输入有效的学习时长");
  }
}

// 暴露全局函数
window.Study = {
  formatTime,
  updateTodayStudyTimeDisplay,
  updateTotalStudyTimeDisplay,
  calculateStudyReward,
  syncStudyTime,
  addCustomStudyTime
};
