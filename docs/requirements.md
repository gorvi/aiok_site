# AIOK 精简小游戏网站 — 需求说明书（V1）

## 一、项目概述
- 目标：参考[4399小游戏网站](https://www.4399.com/)，构建一个精简、可扩展的小游戏门户，聚焦优质精选内容与简洁交互。
- 定位：MVP先上线精选分类与直接开玩，后续逐步加入用户体系、收藏、排行、评论等。
- 受众：轻度娱乐用户、休闲玩家。

## 二、范围（Scope）
### 2.1 MVP（第一阶段，必做）
- 首页：精选推荐、分类入口、最新上架模块
- 分类页：按分类浏览游戏列表（分页）
- 游戏详情页：游戏介绍、封面图、立即开玩（内嵌/跳转）
- 搜索：按标题关键词搜索
- 统计：PV/UV基础埋点、每个游戏的播放量（play_count）

### 2.2 P1（第二阶段，重要）
- 用户系统：注册/登录（邮箱或手机号二选一）、退出登录
- 收藏：用户可收藏/取消收藏
- 排行：按播放量、最近7天热度
- 后台（Admin Lite）：游戏与分类的基础增删改查（后文详述）

### 2.3 P2（第三阶段，可选）
- 评论与评分、举报
- 标签系统（精细检索）
- 多语言、多主题
- CDN加速与图片自适应裁剪

## 三、非目标（Not in Scope for MVP）
- 复杂的社交关系、礼物系统
- 用户间私信、IM
- 游戏上传与自动审核（改为人工后台录入）

## 四、信息架构与导航
- 顶部导航：`首页 | 分类 | 排行 | 搜索 | 我的`
- 页脚：版权、备案、联系我们
- 面包屑：`首页 / 分类名 / 游戏名`

## 五、数据模型（MySQL）
### 5.1 表结构
```sql
-- users（第二阶段启用）
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  icon VARCHAR(100),
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE games (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  category_id INT,
  thumbnail VARCHAR(255),
  game_url VARCHAR(255) NOT NULL,
  play_count INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_category (category_id),
  INDEX idx_featured (is_featured),
  FULLTEXT KEY ft_title_desc (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 第二阶段启用
CREATE TABLE user_favorites (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  game_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  UNIQUE KEY unique_favorite (user_id, game_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 5.2 索引策略
- 列表分页：`games(category_id, created_at)`复合索引（后续补充）
- 搜索：`FULLTEXT(title, description)`（MySQL版本需>=5.6）

## 六、接口设计（REST，JSON）
- 统一返回格式：`{ code, message, data }`；`code=0`成功，非0为错误码

### 6.1 公共接口（MVP）
- `GET /api/categories`：分类列表
- `GET /api/games`：查询游戏（支持分页、keyword、categoryId、isFeatured）
  - 参数：`page, pageSize, keyword, categoryId, isFeatured`
- `GET /api/games/{id}`：游戏详情
- `POST /api/games/{id}/play`：播放计数+1（防刷：基础限流+IP简单防护）

### 6.2 用户与收藏（P1）
- `POST /api/auth/login`：登录
- `POST /api/auth/register`：注册
- `POST /api/users/me/favorites`：添加收藏
- `DELETE /api/users/me/favorites/{gameId}`：取消收藏
- `GET /api/users/me/favorites`：我的收藏

### 6.3 排行（P1）
- `GET /api/rank/hot`：最近7天热度榜
- `GET /api/rank/most-played`：历史播放榜

## 七、后台（Admin）是否需要？
**建议：需要一个精简版Admin（P1）**，原因：
- 需要持续上架与维护游戏元数据（标题、封面、分类、URL）
- 需要运营配置“精选/排序”
- 需要查看基本数据（播放量、上架时间）

### 7.1 Admin 功能范围（Lite）
- 登录（后台管理员）
- 分类管理：增/改/排序
- 游戏管理：增/改/上下架、设置精选
- 数据概览：按日统计新增游戏、总播放量

### 7.2 Admin 技术建议
- 先基于同一后端的简单SPA（如React/Vue Admin模板）
- 权限简化：仅管理员角色（使用JWT + RBAC表留口子）

## 八、非功能性需求
- 性能：TTFB<200ms（API），首页LCP<2.5s（延迟因CDN而定）
- 可用性：核心路径可无账号访问；降级容错（静态推荐数据备份）
- SEO：首页与分类可SSR/静态化，详情页加meta信息
- 安全：
  - XSS/CSRF防护（Cookie SameSite、CSRF Token）
  - 速率限制：`/api/games/*`和`/api/auth/*`
  - 输入校验：所有写接口做schema校验（Joi/Zod）
- 日志监控：接口访问日志、错误日志；关键操作审计

## 九、埋点与统计
- 基础PV/UV埋点；`/api/games/{id}/play`记一次播放
- 可选使用：GA4 / 自建简易埋点服务（隐私合规）

## 十、里程碑与交付
- M1（1周）：数据库与API雏形、首页/分类/详情静态页面
- M2（1-2周）：完善搜索、播放计数、上线10款小游戏
- M3（1-2周）：用户登录收藏、Admin Lite

## 十一、开放问题（待确认）
- 游戏来源：自研HTML5或引入外部iframe（需版权/协议）
- 运营策略：是否需要人工推荐位？更新频率？
- 备案与合规：是否上国内云+域名备案，是否需要内容审核

---
本需求文档用于MVP实施前的范围确认，细节会在实现中迭代。
