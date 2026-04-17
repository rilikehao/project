# 使用 ndjson 存储学习追踪数据的后端实现方案

## 1. 实现架构

### 1.1 系统架构
- **前端**：HTML/CSS/JavaScript 应用，运行在浏览器中
- **后端**：Node.js + Express 服务器，运行在 http://localhost:3001
- **数据存储**：ndjson 格式文件，存储在后端服务器的 `data/study-data.ndjson` 路径

### 1.2 技术栈
- **前端**：原生 JavaScript、HTML5、CSS3
- **后端**：Node.js、Express、CORS
- **数据格式**：ndjson (Newline Delimited JSON)

## 2. 实现细节

### 2.1 后端实现

**文件结构**：
```
study-tracker-backend/
├── data/
│   └── study-data.ndjson  # 存储学习数据的 ndjson 文件
├── package.json           # 项目配置和依赖
└── server.js              # Express 服务器实现
```

**核心功能**：
1. **数据读取**：`GET /api/data` 端点，从 ndjson 文件读取并解析数据
2. **数据写入**：`POST /api/data` 端点，将前端数据转换为 ndjson 格式并写入文件
3. **CORS 配置**：允许前端跨域请求
4. **错误处理**：捕获并处理文件读写错误

**ndjson 数据格式**：
```json
{"type":"coins","value":1314,"timestamp":"2026-04-17T00:00:00.000Z"}
{"type":"checkin","date":"Thursday, April 17, 2026","content":"今天学习了 2 小时","timestamp":"2026-04-17T00:00:00.000Z"}
{"type":"studyTime","date":"Thursday, April 17, 2026","totalTime":7200,"timestamp":"2026-04-17T00:00:00.000Z"}
{"type":"totalStudyTime","value":36000,"timestamp":"2026-04-17T00:00:00.000Z"}
{"type":"reward","id":"1","name":"坚持学习奖","icon":"🏆","value":100,"date":"Thursday, April 17, 2026","timestamp":"2026-04-17T00:00:00.000Z"}
```

### 2.2 前端实现

**核心文件**：`db.js` - 数据管理模块

**主要功能**：
1. **数据加载**：
   - 优先从后端 API 加载数据
   - 后端加载失败时，回退到本地存储（IndexedDB 或 localStorage）
2. **数据保存**：
   - 每次数据变更时，尝试保存到后端 API
   - 同时保存到本地存储作为备份
3. **数据同步**：
   - 页面加载时自动同步数据
   - 数据变更时自动同步到后端

**数据流**：
1. 页面加载 → 调用 `window.DB.loadData()` → 尝试从后端加载数据
2. 数据变更（如打卡、添加学习时间）→ 调用 `window.DB.saveData()` → 保存到后端和本地存储
3. 页面刷新 → 再次调用 `window.DB.loadData()` → 从后端或本地存储加载最新数据

## 3. 测试方法

### 3.1 后端 API 测试

**测试读取数据**：
```bash
# 使用 curl 测试
curl http://localhost:3001/api/data

# 或使用 PowerShell
Invoke-WebRequest -Uri http://localhost:3001/api/data -UseBasicParsing | Select-Object Content
```

**测试写入数据**：
```bash
# 使用 curl 测试
curl -X POST http://localhost:3001/api/data -H "Content-Type: application/json" -d '{"coins": 1500, "checkinRecords": {}, "rewards": [], "todayStudyTime": 3600, "totalStudyTime": 10000}'
```

### 3.2 前端功能测试

1. **数据持久性测试**：
   - 打开应用，进行打卡操作
   - 刷新页面，检查打卡记录是否保留
   - 关闭浏览器，重新打开，检查数据是否仍然存在

2. **跨设备同步测试**：
   - 在一台设备上进行操作（如添加学习时间）
   - 在另一台设备上打开应用，检查数据是否同步

3. **后端故障测试**：
   - 停止后端服务器
   - 进行操作（如添加星星币）
   - 重新启动后端服务器
   - 刷新页面，检查数据是否同步到后端

## 4. 优化和扩展建议

### 4.1 性能优化
1. **数据缓存**：在前端实现数据缓存，减少频繁的后端请求
2. **批量操作**：将多个小的变更合并为一次后端请求
3. **数据压缩**：对传输的数据进行压缩，减少网络传输量

### 4.2 功能扩展
1. **用户认证**：添加用户登录系统，支持多用户数据隔离
2. **数据备份**：实现自动数据备份功能，防止数据丢失
3. **数据分析**：添加数据统计和分析功能，生成学习报告
4. **通知系统**：添加学习提醒和成就通知功能

### 4.3 可靠性提升
1. **错误重试**：实现请求失败后的自动重试机制
2. **数据验证**：在后端添加数据验证，确保数据完整性
3. **日志记录**：添加详细的日志记录，便于问题排查
4. **监控系统**：实现服务器状态监控，及时发现问题

## 5. 部署建议

### 5.1 本地部署
1. **启动后端服务器**：
   ```bash
   cd study-tracker-backend
   npm start
   ```

2. **启动前端服务器**：
   ```bash
   # 使用 Python 内置服务器
   python -m http.server 8000
   
   # 或使用 Node.js 的 http-server
   npx http-server -p 8000
   ```

3. **访问应用**：
   - 打开浏览器，访问 http://localhost:8000

### 5.2 生产部署
1. **后端部署**：
   - 使用 PM2 管理 Node.js 进程
   - 配置 Nginx 作为反向代理
   - 启用 HTTPS

2. **前端部署**：
   - 构建静态文件
   - 部署到 CDN 或静态文件服务器
   - 配置 CORS 允许生产域名访问后端 API

## 6. 总结

本实现方案通过以下方式解决了学习追踪数据的存储和同步问题：

1. **中心化存储**：使用后端服务器存储数据，实现跨设备访问
2. **数据持久化**：使用 ndjson 文件存储数据，确保数据不会丢失
3. **可靠同步**：实现前端与后端的数据自动同步
4. **容错机制**：后端不可用时，回退到本地存储，确保应用正常运行
5. **数据一致性**：优先使用后端数据，确保多设备数据一致

此方案满足了用户对数据持久化、跨设备访问和可靠性的需求，同时为未来的功能扩展提供了良好的基础架构。