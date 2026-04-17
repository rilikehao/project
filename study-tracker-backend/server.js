const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'data', 'study-data.ndjson');

// 确保数据目录存在
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}

// 确保数据文件存在
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, '');
}

app.use(cors());
app.use(express.json());

// 读取数据
app.get('/api/data', (req, res) => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    const lines = data.split('\n').filter(line => line.trim());
    const parsedData = {
      coins: 1314,
      checkinRecords: {},
      rewards: [],
      todayStudyTime: 0,
      totalStudyTime: 0
    };
    
    lines.forEach(line => {
      try {
        const item = JSON.parse(line);
        switch (item.type) {
          case 'coins':
            parsedData.coins = item.value;
            break;
          case 'checkin':
            parsedData.checkinRecords[item.date] = item.content;
            break;
          case 'studyTime':
            if (item.date === new Date().toDateString()) {
              parsedData.todayStudyTime = item.totalTime;
            }
            break;
          case 'totalStudyTime':
            parsedData.totalStudyTime = item.value;
            break;
          case 'reward':
            parsedData.rewards.push({
              id: item.id,
              name: item.name,
              icon: item.icon,
              value: item.value,
              date: item.date
            });
            break;
        }
      } catch (error) {
        console.error('解析ndjson行失败:', error);
      }
    });
    
    res.json(parsedData);
  } catch (error) {
    console.error('读取数据失败:', error);
    res.status(500).json({ error: '读取数据失败' });
  }
});

// 写入数据
app.post('/api/data', (req, res) => {
  try {
    const data = req.body;
    const ndjsonLines = [];
    
    // 添加星星币数据
    ndjsonLines.push(JSON.stringify({
      type: 'coins',
      value: data.coins,
      timestamp: new Date().toISOString()
    }));
    
    // 添加打卡记录
    Object.entries(data.checkinRecords).forEach(([date, content]) => {
      ndjsonLines.push(JSON.stringify({
        type: 'checkin',
        date: date,
        content: content,
        timestamp: new Date().toISOString()
      }));
    });
    
    // 添加学习时间数据
    ndjsonLines.push(JSON.stringify({
      type: 'studyTime',
      date: new Date().toDateString(),
      totalTime: data.todayStudyTime,
      timestamp: new Date().toISOString()
    }));
    
    // 添加总学习时间数据
    ndjsonLines.push(JSON.stringify({
      type: 'totalStudyTime',
      value: data.totalStudyTime,
      timestamp: new Date().toISOString()
    }));
    
    // 添加奖励记录
    data.rewards.forEach(reward => {
      ndjsonLines.push(JSON.stringify({
        type: 'reward',
        id: reward.id,
        name: reward.name,
        icon: reward.icon,
        value: reward.value,
        date: reward.date,
        timestamp: new Date().toISOString()
      }));
    });
    
    fs.writeFileSync(DATA_FILE, ndjsonLines.join('\n'));
    res.json({ success: true });
  } catch (error) {
    console.error('写入数据失败:', error);
    res.status(500).json({ error: '写入数据失败' });
  }
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
