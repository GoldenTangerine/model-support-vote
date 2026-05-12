# Model Support Vote

模型支持投票和排名网站，采用前后端分离架构：

- `frontend/`：React + TypeScript + Vite
- `backend/`：Java 17 + Spring Boot 3.5

## 本地启动

### 后端

```bash
cd backend
MAVEN_USER_HOME=../.m2 ./mvnw -Dmaven.repo.local=../.m2/repository spring-boot:run
```

默认端口：

```txt
http://localhost:8080
```

健康检查：

```txt
http://localhost:8080/api/health
```

### 前端

```bash
cd frontend
npm_config_cache=../.npm-cache npm install
npm run dev
```

默认端口：

```txt
http://localhost:5173
```

前端 API 地址通过 `VITE_API_BASE_URL` 配置，可参考：

```bash
cp .env.example .env
```

## 当前基线

- Java：17
- Spring Boot：3.5.8
- Node：18 可用，Vite 固定在 5.x 兼容线
- 后端默认不强制连接数据库和 Redis，便于先跑通项目骨架
- 当前机器的全局 `~/.m2`、`~/.npm` 可能有权限限制，命令示例已使用项目内缓存目录

## 后续模块

- 登录与用户身份
- 模型资料管理
- 投票与撤票
- 排名计算
- 防刷票策略
- 管理后台
