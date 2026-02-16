// 全局变量
let currentDate = new Date();
let checkinRecords = {};
let coins = 0;
let rewards = [];
// 学习时间变量
let todayStudyTime = 0; // 今日学习总时间（秒）

// IndexedDB数据库名称和版本
const DB_NAME = "StudyTrackerDB";
const DB_VERSION = 1;

// 商店商品数据
const storeItemsData = [
  { id: 1, name: "奶茶", icon: "🥤", price: 30, description: "香甜可口的奶茶" },
  { id: 2, name: "美食", icon: "🍔", price: 50, description: "美味的美食" },
  { id: 3, name: "花花", icon: "🌸", price: 100, description: "漂亮的花朵" },
  {
    id: 4,
    name: "惊喜礼物",
    icon: "🎁",
    price: 150,
    description: "可自选0-100星星",
  },
  {
    id: 5,
    name: "高级花花",
    icon: "🌹",
    price: 200,
    description: "高级精美的花朵",
  },
  {
    id: 6,
    name: "超级惊喜礼物",
    icon: "💝",
    price: 300,
    description: "100-500星星奖励",
  },
];

// 转盘奖品数据（权重总和为100）
const wheelPrizes = [
  { name: "亲亲10次", type: "action", weight: 25, color: "#ff6b6b" },
  { name: "爱你呦", type: "action", weight: 30, color: "#4ecdc4" },
  {
    name: "10个星星币",
    type: "coins",
    value: 10,
    weight: 20,
    color: "#45b7d1",
  },
  {
    name: "20个星星币",
    type: "coins",
    value: 20,
    weight: 10,
    color: "#96ceb4",
  },
  { name: "30个星星币", type: "coins", value: 30, weight: 8, color: "#ffeaa7" },
  {
    name: "100个星星币",
    type: "coins",
    value: 100,
    weight: 3,
    color: "#dfe6e9",
  },
  {
    name: "惊喜礼物（0-100元）",
    type: "gift",
    min: 0,
    max: 100,
    weight: 3,
    color: "#f06292",
  },
  { name: "超级惊喜礼物", type: "superGift", weight: 1, color: "#9575cd" },
];

// DOM元素
const coinCountEl = document.getElementById("coinCount");
const checkinBtn = document.getElementById("checkinBtn");
const checkinModal = document.getElementById("checkinModal");
const closeModal = document.getElementById("closeModal");
const submitCheckin = document.getElementById("submitCheckin");
const checkinText = document.getElementById("checkinText");
const currentMonthEl = document.getElementById("currentMonth");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");
const calendarGrid = document.getElementById("calendarGrid");
const checkinDetailModal = document.getElementById("checkinDetailModal");
const closeDetailModal = document.getElementById("closeDetailModal");
const detailTitle = document.getElementById("detailTitle");
const checkinContent = document.getElementById("checkinContent");
const storeBtn = document.getElementById("storeBtn");
const wheelBtn = document.getElementById("wheelBtn");
const storeModal = document.getElementById("storeModal");
const closeStoreModal = document.getElementById("closeStoreModal");
const storeItems = document.getElementById("storeItems");
const wheelModal = document.getElementById("wheelModal");
const closeWheelModal = document.getElementById("closeWheelModal");
const wheel = document.getElementById("wheel");
const spinWheelBtn = document.getElementById("spinWheelBtn");
const wheelResult = document.getElementById("wheelResult");
// 新添加的DOM元素
const successModal = document.getElementById("successModal");
const successTitle = document.getElementById("successTitle");
const successMessage = document.getElementById("successMessage");
const successBtn = document.getElementById("successBtn");
const rewardBtn = document.getElementById("rewardBtn");
const rewardModal = document.getElementById("rewardModal");
const closeRewardModal = document.getElementById("closeRewardModal");
const rewardsContainer = document.getElementById("rewardsContainer");
// 学习时间显示元素
const todayStudyTimeEl = document.getElementById("todayStudyTime");

// 时间格式化函数（秒转HH:MM:SS）
function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

// 更新今日学习时间显示
function updateTodayStudyTimeDisplay() {
  if (todayStudyTimeEl) {
    todayStudyTimeEl.textContent = formatTime(todayStudyTime);
  }
}

// 计算学习时长奖励的星星币
function calculateStudyReward() {
  // 每半小时奖励1个星星币，不足半小时不计
  const rewardCoins = Math.floor(todayStudyTime / 1800); // 1800秒 = 30分钟
  return rewardCoins;
}

// 初始化IndexedDB数据库
function initIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error("IndexedDB打开失败");
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // 创建存储星星币的对象存储
      if (!db.objectStoreNames.contains("coins")) {
        db.createObjectStore("coins", { keyPath: "id" });
      }

      // 创建存储打卡记录的对象存储
      if (!db.objectStoreNames.contains("checkinRecords")) {
        db.createObjectStore("checkinRecords", { keyPath: "id" });
      }

      // 创建存储奖励的对象存储
      if (!db.objectStoreNames.contains("rewards")) {
        db.createObjectStore("rewards", { keyPath: "id" });
      }

      // 创建存储学习时间的对象存储
      if (!db.objectStoreNames.contains("studyTime")) {
        db.createObjectStore("studyTime", { keyPath: "id" });
      }
    };
  });
}

// 保存星星币到IndexedDB
function saveCoinsToIndexedDB(coinsValue) {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("coins", "readwrite");
        const store = transaction.objectStore("coins");

        const coinData = {
          id: "main",
          coins: coinsValue,
          timestamp: new Date().toISOString(),
        };

        const request = store.put(coinData);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          console.error("保存星星币失败");
          reject(request.error);
        };
      })
      .catch(reject);
  });
}

// 保存打卡记录到IndexedDB
function saveCheckinRecordsToIndexedDB(records) {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("checkinRecords", "readwrite");
        const store = transaction.objectStore("checkinRecords");

        const checkinData = {
          id: "main",
          records: records,
          timestamp: new Date().toISOString(),
        };

        const request = store.put(checkinData);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          console.error("保存打卡记录失败");
          reject(request.error);
        };
      })
      .catch(reject);
  });
}

// 保存奖励到IndexedDB
function saveRewardsToIndexedDB(rewardsList) {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("rewards", "readwrite");
        const store = transaction.objectStore("rewards");

        const rewardsData = {
          id: "main",
          rewards: rewardsList,
          timestamp: new Date().toISOString(),
        };

        const request = store.put(rewardsData);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          console.error("保存奖励失败");
          reject(request.error);
        };
      })
      .catch(reject);
  });
}

// 保存学习时间到IndexedDB
function saveStudyTimeToIndexedDB(studyTimeData) {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("studyTime", "readwrite");
        const store = transaction.objectStore("studyTime");

        const data = {
          id: "main",
          studyData: studyTimeData,
          timestamp: new Date().toISOString(),
        };

        const request = store.put(data);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          console.error("保存学习时间失败");
          reject(request.error);
        };
      })
      .catch(reject);
  });
}

// 从IndexedDB读取星星币
function getCoinsFromIndexedDB() {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("coins", "readonly");
        const store = transaction.objectStore("coins");

        const request = store.get("main");

        request.onsuccess = () => {
          if (request.result) {
            resolve(request.result.coins);
          } else {
            resolve(500); // 默认初始值
          }
        };

        request.onerror = () => {
          console.error("读取星星币失败");
          resolve(500); // 失败时返回默认值
        };
      })
      .catch(() => {
        resolve(500); // 数据库初始化失败时返回默认值
      });
  });
}

// 从IndexedDB读取打卡记录
function getCheckinRecordsFromIndexedDB() {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("checkinRecords", "readonly");
        const store = transaction.objectStore("checkinRecords");

        const request = store.get("main");

        request.onsuccess = () => {
          if (request.result) {
            resolve(request.result.records);
          } else {
            resolve({}); // 默认初始值
          }
        };

        request.onerror = () => {
          console.error("读取打卡记录失败");
          resolve({}); // 失败时返回默认值
        };
      })
      .catch(() => {
        resolve({}); // 数据库初始化失败时返回默认值
      });
  });
}

// 从IndexedDB读取奖励
function getRewardsFromIndexedDB() {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("rewards", "readonly");
        const store = transaction.objectStore("rewards");

        const request = store.get("main");

        request.onsuccess = () => {
          if (request.result) {
            resolve(request.result.rewards);
          } else {
            resolve([]); // 默认初始值
          }
        };

        request.onerror = () => {
          console.error("读取奖励失败");
          resolve([]); // 失败时返回默认值
        };
      })
      .catch(() => {
        resolve([]); // 数据库初始化失败时返回默认值
      });
  });
}

// 从IndexedDB读取学习时间
function getStudyTimeFromIndexedDB() {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("studyTime", "readonly");
        const store = transaction.objectStore("studyTime");

        const request = store.get("main");

        request.onsuccess = () => {
          if (request.result) {
            resolve(request.result.studyData);
          } else {
            resolve({ date: new Date().toDateString(), totalTime: 0 }); // 默认初始值
          }
        };

        request.onerror = () => {
          console.error("读取学习时间失败");
          resolve({ date: new Date().toDateString(), totalTime: 0 }); // 失败时返回默认值
        };
      })
      .catch(() => {
        resolve({ date: new Date().toDateString(), totalTime: 0 }); // 数据库初始化失败时返回默认值
      });
  });
}

// 重置所有数据
function resetData() {
  // 清除所有本地存储数据
  localStorage.removeItem("checkinRecords");
  localStorage.removeItem("coins");
  localStorage.removeItem("rewards");
  localStorage.removeItem("studyData");
  localStorage.removeItem("sessionTime");
  localStorage.removeItem("isTimerRunning");
  localStorage.removeItem("startTime");
  localStorage.removeItem("pausedTime");

  // 重置全局变量
  checkinRecords = {};
  coins = 500; // 初始星星币数量设为500
  rewards = [];
  todayStudyTime = 0;

  // 保存初始数据
  saveData();

  // 更新界面
  updateCoinDisplay();
  generateCalendar(currentDate.getFullYear(), currentDate.getMonth());
  updateCheckinBtn();
  updateTodayStudyTimeDisplay();
}

// 初始化
function init() {
  // 加载数据（优先从IndexedDB）
  loadData()
    .catch(() => {
      console.error("加载数据失败，使用默认值");
      // 如果加载失败，使用默认值
      coins = 500;
      checkinRecords = {};
      rewards = [];
      todayStudyTime = 0;
      saveData();
    })
    .finally(() => {
      // 显示当前奖励币数量
      updateCoinDisplay();

      // 生成日历
      generateCalendar(currentDate.getFullYear(), currentDate.getMonth());

      // 更新打卡按钮状态
      updateCheckinBtn();

      // 初始化学习时间显示
      updateTodayStudyTimeDisplay();

      // 添加事件监听器
      addEventListeners();

      // 添加随机背景图片
      addRandomBackgroundImages();
    });
}

// 加载本地存储数据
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

// 添加奖励
function addReward(name, icon, value = 0) {
  const reward = {
    id: Date.now(),
    name: name,
    icon: icon,
    value: value,
    date: new Date().toLocaleString("zh-CN"),
  };

  rewards.push(reward);
  saveData();
}

// 从IndexedDB和localStorage加载数据
function loadData() {
  return new Promise((resolve, reject) => {
    // 优先从IndexedDB加载数据
    Promise.all([
      getCoinsFromIndexedDB(),
      getCheckinRecordsFromIndexedDB(),
      getRewardsFromIndexedDB(),
      getStudyTimeFromIndexedDB(),
    ])
      .then(([dbCoins, dbRecords, dbRewards, dbStudyData]) => {
        // 使用IndexedDB数据
        coins = dbCoins;
        checkinRecords = dbRecords;
        rewards = dbRewards;

        // 计算今日学习总时间
        let totalStudyTime = 0;

        // 从IndexedDB的学习时间数据读取
        const today = new Date().toDateString();
        if (dbStudyData && dbStudyData.date === today) {
          totalStudyTime = dbStudyData.totalTime;
        }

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

          // 使用较大的学习时间值
          totalStudyTime = Math.max(totalStudyTime, timerStudyTime);
        }

        todayStudyTime = totalStudyTime;

        // 更新界面
        updateCoinDisplay();
        updateTodayStudyTimeDisplay();

        resolve();
      })
      .catch((err) => {
        console.error("IndexedDB加载失败，回退到localStorage", err);

        // 回退到localStorage
        const savedRecords = localStorage.getItem("checkinRecords");
        const savedCoins = localStorage.getItem("coins");
        const savedRewards = localStorage.getItem("rewards");
        const savedStudyData = localStorage.getItem("studyData");
        const savedTimerSessionTime = localStorage.getItem("sessionTime");
        const savedTimerPausedTime = localStorage.getItem("pausedTime");
        const savedTimerIsRunning = localStorage.getItem("isTimerRunning");
        const savedTimerStartTime = localStorage.getItem("startTime");

        if (savedRecords) {
          checkinRecords = JSON.parse(savedRecords);
        }

        if (savedCoins) {
          coins = parseInt(savedCoins);
        } else {
          coins = 500; // 默认初始值
        }

        if (savedRewards) {
          rewards = JSON.parse(savedRewards);
        }

        // 计算今日学习总时间
        let totalStudyTime = 0;

        // 从主页面的studyData读取
        if (savedStudyData) {
          const studyData = JSON.parse(savedStudyData);
          const today = new Date().toDateString();
          if (studyData.date === today) {
            totalStudyTime = studyData.totalTime;
          }
        }

        // 从计时器页面的存储读取
        if (savedTimerSessionTime && savedTimerPausedTime) {
          let timerStudyTime = parseInt(savedTimerPausedTime);

          // 如果计时器正在运行，计算从开始到现在的时间差
          if (savedTimerIsRunning === "true" && savedTimerStartTime) {
            const startTime = parseInt(savedTimerStartTime);
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            timerStudyTime += elapsed;
          }

          // 使用较大的学习时间值
          totalStudyTime = Math.max(totalStudyTime, timerStudyTime);
        }

        todayStudyTime = totalStudyTime;

        // 更新界面
        updateCoinDisplay();
        updateTodayStudyTimeDisplay();

        resolve(); // 即使回退到localStorage也视为成功
      });
  });
}

// 保存数据到本地存储和IndexedDB
function saveData() {
  // 保存到localStorage作为备份
  localStorage.setItem("checkinRecords", JSON.stringify(checkinRecords));
  localStorage.setItem("rewards", JSON.stringify(rewards));

  // 保存学习时间数据
  const studyData = {
    date: new Date().toDateString(),
    totalTime: todayStudyTime,
  };
  localStorage.setItem("studyData", JSON.stringify(studyData));
  localStorage.setItem("coins", coins.toString());

  // 保存到IndexedDB（持久化存储）
  Promise.all([
    saveCoinsToIndexedDB(coins),
    saveCheckinRecordsToIndexedDB(checkinRecords),
    saveRewardsToIndexedDB(rewards),
    saveStudyTimeToIndexedDB(studyData),
  ]).catch((err) => {
    console.error("IndexedDB保存失败，已回退到localStorage", err);
  });
}

// 更新奖励币显示
function updateCoinDisplay() {
  coinCountEl.textContent = coins;
}

// 添加事件监听器
function addEventListeners() {
  // 打卡按钮点击事件
  checkinBtn.addEventListener("click", openCheckinModal);

  // 关闭模态框事件
  closeModal.addEventListener("click", closeCheckinModal);

  // 点击模态框外部关闭
  window.addEventListener("click", (e) => {
    if (e.target === checkinModal) {
      closeCheckinModal();
    } else if (e.target === checkinDetailModal) {
      closeCheckinDetailModal();
    } else if (e.target === storeModal) {
      closeStoreModalFunc();
    } else if (e.target === wheelModal) {
      closeWheelModalFunc();
    }
  });

  // 提交打卡事件
  submitCheckin.addEventListener("click", submitCheckinData);

  // 月份切换事件
  prevMonthBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    generateCalendar(currentDate.getFullYear(), currentDate.getMonth());
  });

  nextMonthBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    generateCalendar(currentDate.getFullYear(), currentDate.getMonth());
  });

  // 输入框内容变化事件
  checkinText.addEventListener("input", () => {
    submitCheckin.disabled = checkinText.value.trim() === "";
  });

  // 关闭打卡详情模态框事件
  closeDetailModal.addEventListener("click", closeCheckinDetailModal);

  // 商店按钮事件
  storeBtn.addEventListener("click", openStoreModal);
  closeStoreModal.addEventListener("click", closeStoreModalFunc);

  // 转盘按钮事件
  wheelBtn.addEventListener("click", openWheelModal);
  closeWheelModal.addEventListener("click", closeWheelModalFunc);
  spinWheelBtn.addEventListener("click", spinWheel);

  // 奖励按钮事件
  rewardBtn.addEventListener("click", openRewardModal);
  closeRewardModal.addEventListener("click", closeRewardModalFunc);

  // 成功弹窗事件
  successBtn.addEventListener("click", closeSuccessModal);

  // 点击模态框外部关闭成功弹窗
  window.addEventListener("click", (e) => {
    if (e.target === successModal) {
      closeSuccessModal();
    } else if (e.target === rewardModal) {
      closeRewardModalFunc();
    }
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

// 生成商店商品
function generateStoreItems() {
  storeItems.innerHTML = "";

  storeItemsData.forEach((item) => {
    const itemEl = document.createElement("div");
    itemEl.className = "store-item";

    itemEl.innerHTML = `
      <div class="store-item-icon">${item.icon}</div>
      <div class="store-item-name">${item.name}</div>
      <div class="store-item-price">⭐ ${item.price}</div>
      <button class="store-item-buy" data-id="${item.id}" ${
        coins < item.price ? "disabled" : ""
      }>
        购买
      </button>
    `;

    storeItems.appendChild(itemEl);
  });

  // 添加购买按钮点击事件
  document.querySelectorAll(".store-item-buy").forEach((btn) => {
    btn.addEventListener("click", buyItem);
  });
}

// 购买商品
function buyItem(e) {
  const itemId = parseInt(e.target.dataset.id);
  const item = storeItemsData.find((item) => item.id === itemId);

  if (!item) return;

  if (coins >= item.price) {
    coins -= item.price;
    saveData();
    updateCoinDisplay();
    generateStoreItems();

    // 保存奖励
    addReward(item.name, item.icon, -item.price);

    // 显示成功弹窗
    showSuccessModal(
      "购买成功",
      `已获得 ${item.name}，花费了 ${item.price} 颗星星。`,
    );
  }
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

// 根据权重随机选择奖品
function getRandomPrize() {
  // 计算总权重
  const totalWeight = wheelPrizes.reduce((sum, prize) => sum + prize.weight, 0);

  // 生成随机数
  let random = Math.random() * totalWeight;

  // 根据权重选择奖品
  for (const prize of wheelPrizes) {
    random -= prize.weight;
    if (random <= 0) {
      return prize;
    }
  }

  // 默认返回第一个奖品
  return wheelPrizes[0];
}

// 转盘抽奖
function spinWheel() {
  if (coins < 10) {
    alert("星星数量不足，需要10颗星星才能转转盘！");
    return;
  }

  // 消耗10颗星星
  coins -= 10;
  saveData();
  updateCoinDisplay();

  // 禁用按钮防止重复点击
  spinWheelBtn.disabled = true;
  wheelResult.textContent = "正在抽奖...";

  // 随机旋转角度（3圈以上）
  const angle = Math.floor(Math.random() * 360) + 1080;

  // 执行旋转动画
  wheel.style.transform = `rotate(${angle}deg)`;

  // 旋转结束后显示结果
  setTimeout(() => {
    // 根据权重获取随机奖品
    const prize = getRandomPrize();
    let resultText = `恭喜！获得了 ${prize.name}！`;
    let rewardName = prize.name;
    let rewardValue = 0;
    let rewardIcon = "🎁";

    // 处理不同类型的奖品
    if (prize.type === "coins") {
      // 星星币类型，直接增加
      coins += prize.value;
      saveData();
      updateCoinDisplay();
      rewardValue = prize.value;
      rewardIcon = "⭐";
    } else if (prize.type === "gift") {
      // 惊喜礼物，生成随机金额
      const amount =
        Math.floor(Math.random() * (prize.max - prize.min + 1)) + prize.min;
      coins += amount;
      saveData();
      updateCoinDisplay();
      resultText = `恭喜！获得了 ${prize.name}！获得 ${amount} 颗星星！`;
      rewardValue = amount;
      rewardIcon = "🎁";
    } else if (prize.type === "superGift") {
      // 超级惊喜礼物，生成100-500星星
      const amount = Math.floor(Math.random() * 401) + 100;
      coins += amount;
      saveData();
      updateCoinDisplay();
      resultText = `恭喜！获得了 ${prize.name}！获得 ${amount} 颗星星！`;
      rewardValue = amount;
      rewardIcon = "💝";
    } else if (prize.type === "action") {
      // 动作类型
      rewardIcon = "💖";
    }

    // 保存奖励
    addReward(rewardName, rewardIcon, rewardValue);

    // 显示成功弹窗
    showSuccessModal("抽奖成功", resultText);

    wheelResult.textContent = resultText;
    spinWheelBtn.disabled = false;
  }, 3000);
}

// 提交打卡数据
function submitCheckinData() {
  const today = getTodayString();
  const content = checkinText.value.trim();

  if (content === "") {
    return;
  }

  // 记录打卡
  checkinRecords[today] = content;

  // 基础奖励10颗星星
  let baseReward = 10;
  // 根据学习时长计算额外奖励（每半小时1个星星）
  const studyReward = calculateStudyReward();
  // 总奖励
  const totalReward = baseReward + studyReward;

  // 增加奖励币
  coins += totalReward;

  // 保存数据
  saveData();

  // 更新界面
  updateCoinDisplay();
  updateCheckinBtn();
  generateCalendar(currentDate.getFullYear(), currentDate.getMonth());

  // 关闭模态框
  closeCheckinModal();

  // 显示成功消息
  let successMessage = `打卡成功！获得${baseReward}颗基础星星！`;
  if (studyReward > 0) {
    successMessage += `\n学习时长奖励：${studyReward}颗星星（每半小时1颗）！\n总计：${totalReward}颗星星！`;
  }
  showSuccessModal("打卡成功", successMessage);
}

// 更新打卡按钮状态
function updateCheckinBtn() {
  const today = getTodayString();
  if (checkinRecords[today]) {
    checkinBtn.disabled = true;
    checkinBtn.textContent = "今日已打卡";
  } else {
    checkinBtn.disabled = false;
    checkinBtn.textContent = "今日打卡";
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

        if (checkinRecords[dateStr]) {
          dayEl.classList.add("checked-in");
          // 添加点击事件，显示打卡内容
          dayEl.addEventListener("click", () => {
            showCheckinDetail(dateStr, checkinRecords[dateStr]);
          });
        } else if (dateStr < todayStr) {
          dayEl.classList.add("not-checked-in");
        }
      }

      calendarGrid.appendChild(dayEl);
    }
  }
}

// 更新打卡按钮状态
function updateCheckinBtn() {
  const today = getTodayString();
  if (checkinRecords[today]) {
    checkinBtn.disabled = true;
    checkinBtn.textContent = "今日已打卡";
  } else {
    checkinBtn.disabled = false;
    checkinBtn.textContent = "今日打卡";
  }
}

// 添加随机分布的背景图片
function addRandomBackgroundImages() {
  const images = [
    "images/new_dog1.svg",
    "images/new_dog2.svg",
    "images/new_dog3.svg",
    "images/new_dog4.svg",
  ];

  const body = document.body;

  // 清除旧的背景图片
  const oldImages = document.querySelectorAll(".bg-random-img");
  oldImages.forEach((img) => img.remove());

  // 添加4张新的随机分布图片
  for (let i = 0; i < 4; i++) {
    const img = document.createElement("img");
    img.src = images[Math.floor(Math.random() * images.length)];
    img.alt = `可爱小狗${i + 1}`;
    img.className = "bg-random-img";

    // 随机位置
    const top = Math.random() * 80 + 10; // 10% 到 90%
    const left = Math.random() * 80 + 10; // 10% 到 90%

    img.style.cssText = `
      position: fixed;
      top: ${top}%;
      left: ${left}%;
      width: 120px;
      height: 120px;
      opacity: 0.7;
      pointer-events: none;
      z-index: 1;
      animation: float 6s ease-in-out infinite;
      animation-delay: ${i * 1.5}s;
    `;

    body.appendChild(img);
  }
}

// 页面加载完成后初始化
document.addEventListener("DOMContentLoaded", init);
