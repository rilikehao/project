# 学习打卡应用

一个基于HTML/CSS/JavaScript的学习打卡应用，使用ndjson格式存储数据。

## 功能特性
- 每日打卡功能
- 学习计时器
- 自定义学习时长
- 星星币奖励系统
- 幸运转盘游戏
- 数据持久化存储

## 技术栈
- **前端**：HTML5, CSS3, JavaScript
- **后端**：Node.js, Express
- **数据存储**：ndjson格式文件

## 本地开发

### 启动后端服务器
```bash
cd study-tracker-backend
npm install
npm start
```

### 启动前端服务器
```bash
# 使用Python内置服务器
python -m http.server 8000

# 或使用Node.js的http-server
npx http-server -p 8000
```

### 访问应用
- 前端：http://localhost:8000
- 后端API：http://localhost:3001/api/data

## Render部署

### 步骤1：创建Render账户
- 访问 https://render.com 并注册账户

### 步骤2：部署后端
1. 在Render控制台点击"New" -> "Web Service"
2. 选择你的GitHub仓库
3. 配置部署设置：
   - **Name**：study-tracker-backend
   - **Root Directory**：study-tracker-backend
   - **Environment**：Node
   - **Build Command**：npm install
   - **Start Command**：node server.js
4. 点击"Create Web Service"

### 步骤3：部署前端
1. 在Render控制台点击"New" -> "Static Site"
2. 选择你的GitHub仓库
3. 配置部署设置：
   - **Name**：study-tracker-frontend
   - **Root Directory**：.
   - **Build Command**：(留空)
   - **Publish Directory**：.
4. 点击"Create Static Site"

### 步骤4：更新API地址
在 `db.js` 文件中更新后端API地址为Render提供的后端URL。

## 项目结构
```
├── study-tracker-backend/  # 后端服务器
│   ├── data/              # 数据存储目录
│   ├── package.json       # 后端依赖
│   └── server.js          # 后端服务器代码
├── images/               # 图片资源
├── index.html            # 主页面
├── timer.html            # 计时器页面
├── style.css             # 样式文件
├── db.js                 # 数据管理
├── study.js              # 学习功能
├── calendar.js           # 日历功能
├── game.js               # 游戏功能
├── ui.js                 # UI功能
├── utils.js              # 工具函数
└── ndjsonStorage.js      # ndjson存储
```
