// 全局变量
let coins = 1314;
let checkinRecords = {};
let rewards = [];
let todayStudyTime = 0;
let totalStudyTime = 0;

// IndexedDB数据库名称和版本
const DB_NAME = "StudyTrackerDB";
const DB_VERSION = 2;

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

      // 创建存储总学习时间的对象存储
      if (!db.objectStoreNames.contains("totalStudyTime")) {
        db.createObjectStore("totalStudyTime", { keyPath: "id" });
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

// 保存总学习时间到IndexedDB
function saveTotalStudyTimeToIndexedDB(totalTime) {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("totalStudyTime", "readwrite");
        const store = transaction.objectStore("totalStudyTime");

        const data = {
          id: "main",
          totalTime: totalTime,
          timestamp: new Date().toISOString(),
        };

        const request = store.put(data);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          console.error("保存总学习时间失败");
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
            resolve(1314); // 默认初始值
          }
        };

        request.onerror = () => {
          console.error("读取星星币失败");
          resolve(1314); // 失败时返回默认值
        };
      })
      .catch(() => {
        resolve(1314); // 数据库初始化失败时返回默认值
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

// 从IndexedDB读取总学习时间
function getTotalStudyTimeFromIndexedDB() {
  return new Promise((resolve, reject) => {
    initIndexedDB()
      .then((db) => {
        const transaction = db.transaction("totalStudyTime", "readonly");
        const store = transaction.objectStore("totalStudyTime");

        const request = store.get("main");

        request.onsuccess = () => {
          if (request.result) {
            resolve(request.result.totalTime);
          } else {
            resolve(0); // 默认初始值
          }
        };

        request.onerror = () => {
          console.error("读取总学习时间失败");
          resolve(0); // 失败时返回默认值
        };
      })
      .catch(() => {
        resolve(0); // 数据库初始化失败时返回默认值
      });
  });
}

// 从后端加载数据
async function loadDataFromBackend() {
  try {
    const response = await fetch("http://localhost:3001/api/data");
    if (!response.ok) {
      throw new Error("加载数据失败");
    }
    return await response.json();
  } catch (error) {
    console.error("从后端加载数据失败:", error);
    throw error;
  }
}

// 保存数据到后端
async function saveDataToBackend(data) {
  try {
    const response = await fetch("http://localhost:3001/api/data", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("保存数据失败");
    }
    return true;
  } catch (error) {
    console.error("保存数据到后端失败:", error);
    throw error;
  }
}

// 从IndexedDB和localStorage加载数据
function loadData() {
  return new Promise((resolve, reject) => {
    // 优先从后端加载数据
    loadDataFromBackend()
      .then((backendData) => {
        // 使用后端数据
        coins = backendData.coins;
        checkinRecords = backendData.checkinRecords;
        rewards = backendData.rewards;
        todayStudyTime = backendData.todayStudyTime;
        totalStudyTime = backendData.totalStudyTime;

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
          todayStudyTime = Math.max(todayStudyTime, timerStudyTime);
        }

        // 更新界面
        if (window.UI) {
          window.UI.updateCoinDisplay();
        }
        if (window.Study) {
          window.Study.updateTodayStudyTimeDisplay();
          window.Study.updateTotalStudyTimeDisplay();
        }

        // 保存数据到本地存储作为备份
        saveDataToLocalStorage();

        resolve();
      })
      .catch(() => {
        console.error("后端加载失败，回退到本地存储");

        // 从IndexedDB加载数据
        Promise.all([
          getCoinsFromIndexedDB(),
          getCheckinRecordsFromIndexedDB(),
          getRewardsFromIndexedDB(),
          getStudyTimeFromIndexedDB(),
          getTotalStudyTimeFromIndexedDB(),
        ])
          .then(
            ([
              dbCoins,
              dbRecords,
              dbRewards,
              dbStudyData,
              dbTotalStudyTime,
            ]) => {
              // 从localStorage读取数据作为备份
              const savedTotalStudyTime =
                localStorage.getItem("totalStudyTime");
              const savedStudyData = localStorage.getItem("studyData");

              // 使用IndexedDB数据，如果localStorage中有更最新的数据，则使用localStorage中的数据
              coins = dbCoins;
              checkinRecords = dbRecords;
              rewards = dbRewards;

              // 优先使用localStorage中的totalStudyTime
              if (savedTotalStudyTime) {
                totalStudyTime = parseInt(savedTotalStudyTime);
              } else {
                totalStudyTime = dbTotalStudyTime;
              }

              // 计算今日学习总时间
              let totalTodayStudyTime = 0;

              // 从localStorage的studyData读取
              if (savedStudyData) {
                const studyData = JSON.parse(savedStudyData);
                const today = new Date().toDateString();
                if (studyData.date === today) {
                  totalTodayStudyTime = studyData.totalTime;
                }
              }
              // 从IndexedDB的学习时间数据读取
              else if (dbStudyData) {
                const today = new Date().toDateString();
                if (dbStudyData.date === today) {
                  totalTodayStudyTime = dbStudyData.totalTime;
                }
              }

              // 从localStorage的计时器数据读取
              const savedTimerSessionTime = localStorage.getItem("sessionTime");
              const savedTimerPausedTime = localStorage.getItem("pausedTime");
              const savedTimerIsRunning =
                localStorage.getItem("isTimerRunning");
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
                totalTodayStudyTime = Math.max(
                  totalTodayStudyTime,
                  timerStudyTime,
                );
              }

              todayStudyTime = totalTodayStudyTime;

              // 更新界面
              if (window.UI) {
                window.UI.updateCoinDisplay();
              }
              if (window.Study) {
                window.Study.updateTodayStudyTimeDisplay();
                window.Study.updateTotalStudyTimeDisplay();
              }

              resolve();
            },
          )
          .catch((err) => {
            console.error("IndexedDB加载失败，使用localStorage数据", err);

            // 回退到localStorage
            const savedRecords = localStorage.getItem("checkinRecords");
            const savedCoins = localStorage.getItem("coins");
            const savedRewards = localStorage.getItem("rewards");
            const savedStudyData = localStorage.getItem("studyData");
            const savedTotalStudyTime = localStorage.getItem("totalStudyTime");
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
              coins = 1314; // 默认初始值
            }

            if (savedRewards) {
              rewards = JSON.parse(savedRewards);
            }

            if (savedTotalStudyTime) {
              totalStudyTime = parseInt(savedTotalStudyTime);
            } else {
              totalStudyTime = 0; // 默认初始值
            }

            // 计算今日学习总时间
            let totalTodayStudyTime = 0;

            // 从主页面的studyData读取
            if (savedStudyData) {
              const studyData = JSON.parse(savedStudyData);
              const today = new Date().toDateString();
              if (studyData.date === today) {
                totalTodayStudyTime = studyData.totalTime;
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
              totalTodayStudyTime = Math.max(
                totalTodayStudyTime,
                timerStudyTime,
              );
            }

            todayStudyTime = totalTodayStudyTime;

            // 更新界面
            if (window.UI) {
              window.UI.updateCoinDisplay();
            }
            if (window.Study) {
              window.Study.updateTodayStudyTimeDisplay();
              window.Study.updateTotalStudyTimeDisplay();
            }

            resolve(); // 即使回退到localStorage也视为成功
          });
      });
  });
}

// 保存数据到本地存储
function saveDataToLocalStorage() {
  // 保存到localStorage作为备份
  localStorage.setItem("checkinRecords", JSON.stringify(checkinRecords));
  localStorage.setItem("rewards", JSON.stringify(rewards));
  localStorage.setItem("coins", coins.toString());
  localStorage.setItem("totalStudyTime", totalStudyTime.toString());

  // 保存学习时间数据
  const studyData = {
    date: new Date().toDateString(),
    totalTime: todayStudyTime,
  };
  localStorage.setItem("studyData", JSON.stringify(studyData));

  // 保存到IndexedDB（持久化存储）
  Promise.all([
    saveCoinsToIndexedDB(coins),
    saveCheckinRecordsToIndexedDB(checkinRecords),
    saveRewardsToIndexedDB(rewards),
    saveStudyTimeToIndexedDB(studyData),
    saveTotalStudyTimeToIndexedDB(totalStudyTime),
  ]).catch((err) => {
    console.error("IndexedDB保存失败，已回退到localStorage", err);
  });
}

// 保存数据到后端和本地存储
function saveData() {
  const data = {
    coins: coins,
    checkinRecords: checkinRecords,
    rewards: rewards,
    todayStudyTime: todayStudyTime,
    totalStudyTime: totalStudyTime,
  };

  // 保存到后端
  saveDataToBackend(data).catch(() => {
    console.error("保存到后端失败，回退到本地存储");
  });

  // 保存到本地存储作为备份
  saveDataToLocalStorage();
}

// 重置所有数据
function resetData() {
  // 清除所有本地存储数据
  localStorage.removeItem("checkinRecords");
  localStorage.removeItem("coins");
  localStorage.removeItem("rewards");
  localStorage.removeItem("studyData");
  localStorage.removeItem("totalStudyTime");
  localStorage.removeItem("sessionTime");
  localStorage.removeItem("isTimerRunning");
  localStorage.removeItem("startTime");
  localStorage.removeItem("pausedTime");

  // 重置全局变量
  coins = 1314; // 初始星星币数量设为1314
  checkinRecords = {};
  rewards = [];
  todayStudyTime = 0;
  totalStudyTime = 0;

  // 保存初始数据
  saveData();

  // 更新界面
  if (window.UI) {
    window.UI.updateCoinDisplay();
  }
  if (window.Calendar) {
    window.Calendar.generateCalendar(
      new Date().getFullYear(),
      new Date().getMonth(),
    );
    window.Calendar.updateCheckinBtn();
  }
  if (window.Study) {
    window.Study.updateTodayStudyTimeDisplay();
    window.Study.updateTotalStudyTimeDisplay();
  }
}

// 暴露全局对象
window.DB = {
  // 数据属性
  get coins() {
    return coins;
  },
  set coins(value) {
    coins = value;
  },
  get checkinRecords() {
    return checkinRecords;
  },
  set checkinRecords(value) {
    checkinRecords = value;
  },
  get rewards() {
    return rewards;
  },
  set rewards(value) {
    rewards = value;
  },
  get todayStudyTime() {
    return todayStudyTime;
  },
  set todayStudyTime(value) {
    todayStudyTime = value;
  },
  get totalStudyTime() {
    return totalStudyTime;
  },
  set totalStudyTime(value) {
    totalStudyTime = value;
  },

  // 方法
  initIndexedDB,
  saveData,
  loadData,
  resetData,
};

// 确保window.DB对象存在
if (!window.DB) {
  // 如果window.DB不存在，重新创建它，使用getters和setters
  window.DB = {
    // 数据属性
    get coins() {
      return coins;
    },
    set coins(value) {
      coins = value;
    },
    get checkinRecords() {
      return checkinRecords;
    },
    set checkinRecords(value) {
      checkinRecords = value;
    },
    get rewards() {
      return rewards;
    },
    set rewards(value) {
      rewards = value;
    },
    get todayStudyTime() {
      return todayStudyTime;
    },
    set todayStudyTime(value) {
      todayStudyTime = value;
    },
    get totalStudyTime() {
      return totalStudyTime;
    },
    set totalStudyTime(value) {
      totalStudyTime = value;
    },

    // 方法
    initIndexedDB,
    saveData,
    loadData,
    resetData,
  };
}
