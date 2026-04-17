// 全局变量
let currentDate = new Date();

// 提交打卡数据
function submitCheckinData() {
  const today = getTodayString();
  const checkinText = document.getElementById("checkinText");
  const content = checkinText.value.trim();

  if (content === "") {
    return;
  }

  // 记录打卡
  window.DB.checkinRecords[today] = content;

  // 基础奖励10颗星星
  let baseReward = 10;
  // 根据学习时长计算额外奖励（每半小时1个星星）
  const studyReward = window.Study.calculateStudyReward();
  // 总奖励
  const totalReward = baseReward + studyReward;

  // 增加奖励币
  window.DB.coins += totalReward;

  // 保存数据
  window.DB.saveData();

  // 更新界面
  window.UI.updateCoinDisplay();
  updateCheckinBtn();
  window.Calendar.updateAddTimeBtn();
  generateCalendar(currentDate.getFullYear(), currentDate.getMonth());

  // 关闭模态框
  window.UI.closeCheckinModal();

  // 显示成功消息
  let successMessage = `打卡成功！获得${baseReward}颗基础星星！`;
  if (studyReward > 0) {
    successMessage += `\n学习时长奖励：${studyReward}颗星星（每半小时1颗）！\n总计：${totalReward}颗星星！`;
  }
  window.UI.showSuccessModal("打卡成功", successMessage);
}

// 更新打卡按钮状态
function updateCheckinBtn() {
  const checkinBtn = document.getElementById("checkinBtn");
  const today = getTodayString();
  const { checkinRecords } = window.DB;
  if (checkinRecords[today]) {
    checkinBtn.disabled = true;
    checkinBtn.textContent = "今日已打卡";
  } else {
    checkinBtn.disabled = false;
    checkinBtn.textContent = "今日打卡";
  }
}

// 更新添加时间按钮状态（打卡后禁用添加时间功能）
function updateAddTimeBtn() {
  const addTimeBtn = document.getElementById("addTimeBtn");
  const today = getTodayString();
  const { checkinRecords } = window.DB;
  if (addTimeBtn) {
    if (checkinRecords[today]) {
      addTimeBtn.disabled = true;
      addTimeBtn.textContent = "今日已打卡";
    } else {
      addTimeBtn.disabled = false;
      addTimeBtn.textContent = "添加时间";
    }
  }
}

// 获取今天的字符串格式 (YYYY-MM-DD)
function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// 生成日历
function generateCalendar(year, month) {
  const currentMonthEl = document.getElementById("currentMonth");
  const calendarGrid = document.getElementById("calendarGrid");
  
  // 更新月份标题
  const monthNames = [
    "一月",
    "二月",
    "三月",
    "四月",
    "五月",
    "六月",
    "七月",
    "八月",
    "九月",
    "十月",
    "十一月",
    "十二月",
  ];
  currentMonthEl.textContent = `${year}年${monthNames[month]}`;

  // 清空日历网格
  calendarGrid.innerHTML = "";

  // 添加星期标题
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  weekdays.forEach((day) => {
    const weekdayEl = document.createElement("div");
    weekdayEl.className = "weekday";
    weekdayEl.textContent = day;
    calendarGrid.appendChild(weekdayEl);
  });

  // 获取当月第一天和最后一天
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // 获取当月第一天是星期几
  const startDay = firstDay.getDay();

  // 获取当月天数
  const daysInMonth = lastDay.getDate();

  // 获取上个月的最后一天
  const prevMonthLastDay = new Date(year, month, 0).getDate();

  // 生成日历格子
  let dayCounter = 1;
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 7; j++) {
      const dayEl = document.createElement("div");
      dayEl.className = "day";

      // 计算日期
      let dayNum = 0;
      let isCurrentMonth = true;

      // 上个月的日期
      if (i === 0 && j < startDay) {
        dayNum = prevMonthLastDay - startDay + j + 1;
        isCurrentMonth = false;
      }
      // 当月的日期
      else if (dayCounter <= daysInMonth) {
        dayNum = dayCounter;
        dayCounter++;
      }
      // 下个月的日期
      else {
        dayNum = dayCounter - daysInMonth;
        dayCounter++;
        isCurrentMonth = false;
      }

      dayEl.textContent = dayNum;

      // 设置日期状态
      if (!isCurrentMonth) {
        dayEl.classList.add("other-month");
      } else {
        const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
          dayNum,
        ).padStart(2, "0")}`;
        const todayStr = getTodayString();
        const { checkinRecords } = window.DB;

        if (checkinRecords[dateStr]) {
          dayEl.classList.add("checked-in");
          // 添加点击事件，显示打卡内容
          dayEl.addEventListener("click", () => {
            window.UI.showCheckinDetail(dateStr, checkinRecords[dateStr]);
          });
        } else if (dateStr < todayStr) {
          dayEl.classList.add("not-checked-in");
        }
      }

      calendarGrid.appendChild(dayEl);
    }
  }
}

// 暴露全局函数
window.Calendar = {
  currentDate,
  submitCheckinData,
  updateCheckinBtn,
  updateAddTimeBtn,
  getTodayString,
  generateCalendar
};
