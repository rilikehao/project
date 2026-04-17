// ndjson存储模块

// 保存数据到ndjson格式
function saveToNdjson(data) {
  const ndjsonLines = [];
  
  // 添加星星币数据
  ndjsonLines.push(JSON.stringify({
    type: "coins",
    value: data.coins,
    timestamp: new Date().toISOString()
  }));
  
  // 添加打卡记录
  Object.entries(data.checkinRecords).forEach(([date, content]) => {
    ndjsonLines.push(JSON.stringify({
      type: "checkin",
      date: date,
      content: content,
      timestamp: new Date().toISOString()
    }));
  });
  
  // 添加学习时间数据
  ndjsonLines.push(JSON.stringify({
    type: "studyTime",
    date: new Date().toDateString(),
    totalTime: data.todayStudyTime,
    timestamp: new Date().toISOString()
  }));
  
  // 添加总学习时间数据
  ndjsonLines.push(JSON.stringify({
    type: "totalStudyTime",
    value: data.totalStudyTime,
    timestamp: new Date().toISOString()
  }));
  
  // 添加奖励记录
  data.rewards.forEach(reward => {
    ndjsonLines.push(JSON.stringify({
      type: "reward",
      id: reward.id,
      name: reward.name,
      icon: reward.icon,
      value: reward.value,
      date: reward.date,
      timestamp: new Date().toISOString()
    }));
  });
  
  return ndjsonLines.join('\n');
}

// 从ndjson格式读取数据
function loadFromNdjson(ndjsonContent) {
  const lines = ndjsonContent.split('\n').filter(line => line.trim());
  const data = {
    coins: 1314,
    checkinRecords: {},
    todayStudyTime: 0,
    totalStudyTime: 0,
    rewards: []
  };
  
  const today = new Date().toDateString();
  
  lines.forEach(line => {
    try {
      const item = JSON.parse(line);
      
      switch (item.type) {
        case "coins":
          data.coins = item.value;
          break;
        case "checkin":
          data.checkinRecords[item.date] = item.content;
          break;
        case "studyTime":
          if (item.date === today) {
            data.todayStudyTime = item.totalTime;
          }
          break;
        case "totalStudyTime":
          data.totalStudyTime = item.value;
          break;
        case "reward":
          data.rewards.push({
            id: item.id,
            name: item.name,
            icon: item.icon,
            value: item.value,
            date: item.date
          });
          break;
      }
    } catch (error) {
      console.error("解析ndjson行失败:", error);
    }
  });
  
  return data;
}

// 下载ndjson文件
function downloadNdjson(data, filename = 'study-tracker-data.ndjson') {
  const ndjsonContent = saveToNdjson(data);
  const blob = new Blob([ndjsonContent], { type: 'application/x-ndjson' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 上传ndjson文件
function uploadNdjson(callback) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.ndjson,text/plain';
  
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const ndjsonContent = event.target.result;
        const data = loadFromNdjson(ndjsonContent);
        callback(null, data);
      } catch (error) {
        callback(error, null);
      }
    };
    reader.readAsText(file);
  };
  
  input.click();
}

// 暴露全局对象
window.NdjsonStorage = {
  saveToNdjson,
  loadFromNdjson,
  downloadNdjson,
  uploadNdjson
};
