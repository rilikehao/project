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

// 生成商店商品
function generateStoreItems() {
  const storeItems = document.getElementById("storeItems");
  storeItems.innerHTML = "";

  storeItemsData.forEach((item) => {
    const { coins } = window.DB;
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

  let { coins } = window.DB;
  if (coins >= item.price) {
    window.DB.coins -= item.price;
    window.DB.saveData();
    window.UI.updateCoinDisplay();
    generateStoreItems();

    // 保存奖励
    addReward(item.name, item.icon, -item.price);

    // 显示成功弹窗
    window.UI.showSuccessModal(
      "购买成功",
      `已获得 ${item.name}，花费了 ${item.price} 颗星星。`,
    );
  }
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

  window.DB.rewards.push(reward);
  window.DB.saveData();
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
  const { coins } = window.DB;
  if (coins < 10) {
    alert("星星数量不足，需要10颗星星才能转转盘！");
    return;
  }

  // 消耗10颗星星
  window.DB.coins -= 10;
  window.DB.saveData();
  window.UI.updateCoinDisplay();

  const spinWheelBtn = document.getElementById("spinWheelBtn");
  const wheelResult = document.getElementById("wheelResult");
  const wheel = document.getElementById("wheel");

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
      window.DB.coins += prize.value;
      window.DB.saveData();
      window.UI.updateCoinDisplay();
      rewardValue = prize.value;
      rewardIcon = "⭐";
    } else if (prize.type === "gift") {
      // 惊喜礼物，生成随机金额
      const amount = Math.floor(Math.random() * (prize.max - prize.min + 1)) + prize.min;
      window.DB.coins += amount;
      window.DB.saveData();
      window.UI.updateCoinDisplay();
      resultText = `恭喜！获得了 ${prize.name}！获得 ${amount} 颗星星！`;
      rewardValue = amount;
      rewardIcon = "🎁";
    } else if (prize.type === "superGift") {
      // 超级惊喜礼物，生成100-500星星
      const amount = Math.floor(Math.random() * 401) + 100;
      window.DB.coins += amount;
      window.DB.saveData();
      window.UI.updateCoinDisplay();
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
    window.UI.showSuccessModal("抽奖成功", resultText);

    wheelResult.textContent = resultText;
    spinWheelBtn.disabled = false;
  }, 3000);
}

// 暴露全局函数
window.Game = {
  storeItemsData,
  wheelPrizes,
  generateStoreItems,
  buyItem,
  addReward,
  getRandomPrize,
  spinWheel
};
