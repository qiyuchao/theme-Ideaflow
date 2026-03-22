# 博客主题优化技术设计文档

## 1. 功能描述

本设计针对 theme-Ideaflow 主题进行樱花风格改造和考研调剂资讯功能开发。

**功能名称：** sakura-theme-upgrade

**更新日期：** 2026-03-22

## 2. 架构设计

### 2.1 整体架构

```mermaid
graph TD
    subgraph 前端层
        A[主题模板 HTML] --> B[Alpine.js 组件]
        B --> C[特效模块]
        C --> D1[3D粒子特效]
        C --> D2[樱花飘落动画]
        B --> E[壁纸选择器组件]
        B --> F[调剂资讯组件]
    end
    
    subgraph 样式层
        G[theme.css 樱花主题] --> H[亮色/暗色模式]
    end
    
    subgraph 配置层
        I[settings.yaml] --> J[主题设置表单]
    end
    
    subgraph 数据层
        K[考研调剂API] --> F
    end
```

### 2.2 文件结构

```
theme-Ideaflow/
├── src/
│   ├── styles/
│   │   └── theme/
│   │       └── theme.css          # 新增樱花主题配色
│   └── main.ts                     # 可能需要新增特效初始化
├── templates/
│   ├── modules/
│   │   ├── common/
│   │   │   ├── sakura-fall.html    # 新增：樱花飘落组件
│   │   │   └── particles.html      # 新增：3D粒子容器
│   │   ├── sidebar/
│   │   │   └── transfer-news.html  # 新增：调剂资讯侧边栏组件
│   │   └── sidebar/sidebar.html    # 修改：集成调剂资讯
│   │   └── wallpaper-selector.html # 新增：壁纸选择器
│   ├── transfer.html               # 新增：调剂资讯独立页面
│   └── modules/layout.html         # 修改：集成特效和壁纸
├── settings.yaml                   # 修改：新增设置项
└── theme.yaml                      # 修改：新增自定义模板
```

## 3. 樱花主题配色方案

### 3.1 亮色樱花主题

```css
/* 樱花主题 - 亮色模式 */
[data-theme="sakura"] {
  --scrollbar-track: #FFF0F5;      /* 浅樱花色 */
  --scrollbar-thumb: #EC407A;       /* 主色 */
  --scrollbar-thumb-hover: #D81B60;

  --primary: #EC407A;               /* 主色，樱花粉 */
  --primary-hover: #D81B60;        /* 深粉 */
  --primary-active: #C2185B;
  --secondary: #F8BBD0;             /* 次色，淡粉色 */
  --secondary-hover: #F48FB1;
  --secondary-active: #F06292;
  --accent: #CE93D8;                /* 强调色，紫粉色 */
  --accent-hover: #BA68C8;
  --accent-active: #AB47BC;

  --neutral: #4A5568;
  --neutral-hover: #718096;
  --neutral-active: #2D3748;

  --base-100: #FFFFFF;             /* 主背景 */
  --base-200: #FFF5F7;             /* 次要背景，浅粉白 */
  --base-300: #FFE4EC;             /* 第三级背景 */
  --base-content: #2D3748;

  --info: #EC407A;
  --info-content: #FFFFFF;
  --success: #68D391;
  --success-content: #FFFFFF;
  --warning: #F6AD55;
  --warning-content: #FFFFFF;
  --error: #FC8181;
  --error-content: #FFFFFF;

  --text-base: #2D3748;
  --text-muted: #718096;
  --text-disabled: #CBD5E0;
  --text-placeholder: #A0AEC0;

  --border-base: #FECDD3;
  --border-light: #FFF5F7;

  --shadow-sm: rgba(236, 64, 122, 0.05);
  --shadow-md: rgba(236, 64, 122, 0.1);
  --shadow-lg: rgba(236, 64, 122, 0.15);
}
```

### 3.2 暗色樱花主题

```css
[data-theme="sakura"][data-theme-mode="dark"] {
  --scrollbar-track: #2D1F24;
  --scrollbar-thumb: #EC407A;
  --scrollbar-thumb-hover: #F06292;

  --primary: #F06292;               /* 暗色模式下稍亮的粉色 */
  --primary-hover: #EC407A;
  --primary-active: #D81B60;
  --secondary: #F8BBD0;
  --secondary-hover: #FCE4EC;
  --secondary-active: #F48FB1;
  --accent: #CE93D8;
  --accent-hover: #E1BEE7;
  --accent-active: #BA68C8;

  --neutral: #A0AEC0;
  --neutral-hover: #CBD5E0;
  --neutral-active: #718096;

  --base-100: #1A1014;             /* 深紫黑色背景 */
  --base-200: #2D1F24;
  --base-300: #3D2830;
  --base-content: #F7F7F7;

  --info: #F06292;
  --info-content: #FFFFFF;
  --success: #68D391;
  --success-content: #1A1014;
  --warning: #F6AD55;
  --warning-content: #1A1014;
  --error: #FC8181;
  --error-content: #FFFFFF;

  --text-base: #F7F7F7;
  --text-muted: #CBD5E0;
  --text-disabled: #718096;
  --text-placeholder: #A0AEC0;

  --border-base: #3D2830;
  --border-light: #2D1F24;

  --shadow-sm: rgba(0, 0, 0, 0.3);
  --shadow-md: rgba(0, 0, 0, 0.5);
  --shadow-lg: rgba(0, 0, 0, 0.7);
}
```

## 4. 3D粒子特效

### 4.1 组件设计

```typescript
interface ParticleConfig {
  count: number;           // 粒子数量，默认50
  colors: string[];        // 粒子颜色数组
  size: number;           // 粒子大小，默认3
  speed: number;          // 运动速度
  interactive: boolean;    // 是否响应鼠标
  mouseRadius: number;    // 鼠标影响半径
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  alpha: number;
}
```

### 4.2 实现逻辑

1. **初始化**：创建Canvas并获取2D上下文
2. **粒子生成**：在3D空间随机生成粒子，z轴控制大小和透明度
3. **动画循环**：使用requestAnimationFrame更新粒子位置
4. **鼠标交互**：计算机粒与鼠标距离，影响粒子运动方向
5. **主题同步**：粒子颜色与当前主题的primary/secondary色同步
6. **性能优化**：
   - 使用对象池避免GC
   - 粒子数量根据设备性能动态调整
   - 低性能设备自动降级为2D效果

### 4.3 主题颜色映射

| 主题 | 粒子颜色 |
|------|----------|
| 樱花 | #EC407A, #F8BBD0, #F06292 |
| 紫色（默认） | #818CF8, #9F7AEA, #A78BFA |
| 春天 | #88C0A8, #A5D5C3, #FFB5C2 |
| 其他 | 使用主题primary色 |

## 5. 樱花飘落动画

### 5.1 花瓣参数

```typescript
interface SakuraPetal {
  x: number;              // x位置
  y: number;              // y位置
  rotation: number;        // 旋转角度
  rotationSpeed: number;   // 旋转速度
  fallSpeed: number;       // 下落速度
  swayAmplitude: number;  // 摆动幅度
  swayFrequency: number;   // 摆动频率
  size: number;           // 花瓣大小
  color: string;          // 花瓣颜色
  opacity: number;        // 透明度
}
```

### 5.2 花瓣颜色池

```typescript
const SAKURA_COLORS = [
  '#FFB7C5',  // 樱花粉
  '#F8BBD0',  // 淡粉色
  '#FCE4EC',  // 极淡粉
  '#F48FB1',  // 中粉色
  '#EC407A',  // 深樱花粉
  '#FFCDD2',  // 浅红色
];
```

### 5.3 实现逻辑

1. **花瓣生成**：在屏幕顶部随机位置生成花瓣
2. **下落运动**：花瓣以随机速度下落，同时左右摇摆
3. **旋转效果**：花瓣在飘落过程中旋转
4. **消失重生**：花瓣落出屏幕底部后重置到顶部
5. **主题检测**：仅当主题为樱花时显示

## 6. 内置壁纸功能

### 6.1 壁纸分类数据

```typescript
interface WallpaperCategory {
  name: string;
  slug: string;
  wallpapers: Wallpaper[];
}

interface Wallpaper {
  id: string;
  thumbnail: string;  // 缩略图URL
  full: string;       // 完整4K图URL
  credit?: string;    // 图片来源
}

const WALLPAPER_CATEGORIES: WallpaperCategory[] = [
  {
    name: '樱花系列',
    slug: 'sakura',
    wallpapers: [
      // 使用Unsplash API获取精选图片
      { id: 's1', thumbnail: 'https://source.unsplash.com/400x300/?sakura', full: 'https://source.unsplash.com/3840x2160/?sakura' },
      // ... 共20张
    ]
  },
  // ... 其他分类
];
```

### 6.2 壁纸选择器组件

- 分类Tab切换
- 网格预览布局
- 点击选择并预览
- 保存选择到配置

## 7. 考研调剂资讯

### 7.1 数据模型

```typescript
interface TransferInfo {
  id: string;
  university: string;       // 学校名称
  universityType: '985' | '211' | 'normal';  // 学校类型
  major: string;           // 专业
  enrollment: number;      // 招收名额
  admitted: number;        // 录取名额
  difference: number;      // 差值（招收-录取）
  priority: 'high' | 'medium' | 'low';  // 优先级
  sourceUrl: string;       // 来源URL
  publishTime: string;    // 发布时间
  catchTime: string;      // 抓取时间
}

interface TransferFilter {
  schoolType: 'all' | '985' | '211';
  major: string;
  page: number;
  pageSize: number;
}
```

### 7.2 组件结构

```
考研调剂资讯
├── 侧边栏小部件 (sidebar/transfer-news.html)
│   ├── 最新5-8条数据
│   ├── 学校类型标签
│   └── 跳转完整列表链接
│
└── 独立页面 (transfer.html)
    ├── 筛选器
    │   ├── 学校类型选择
    │   └── 专业选择
    ├── 资讯列表
    │   ├── 学校名称 + 类型标签
    │   ├── 专业名称
    │   ├── 名额数据（招收/录取/差值）
    │   └── 优先级标识
    └── 分页器
```

### 7.3 API接口（假设）

```
GET /api/transfer/list
Query: { schoolType?, major?, page?, pageSize? }
Response: {
  data: TransferInfo[],
  total: number,
  page: number,
  pageSize: number
}

GET /api/transfer/latest
Response: {
  data: TransferInfo[]  // 最新5-8条
}
```

## 8. 设置项配置

### 8.1 新增settings.yaml配置组

```yaml
- group: sakura
  label: 樱花主题配置
  formSchema:
    - $formkit: select
      name: theme
      label: 主题选择
      value: "purple"  # 默认紫色
      options:
        - label: 优雅紫色
          value: purple
        - label: 浪漫樱花
          value: sakura
        - label: 清新春天
          value: spring
        - label: 夏日海洋
          value: summer
        - label: 秋季枫叶
          value: autumn
        - label: 冬季雪景
          value: winter

    - $formkit: checkbox
      name: enableParticles
      label: 启用3D粒子特效
      value: true

    - $formkit: checkbox
      name: enableSakuraFall
      label: 启用樱花飘落动画
      value: true

- group: wallpaper
  label: 壁纸设置
  formSchema:
    - $formkit: select
      name: wallpaperCategory
      label: 壁纸分类
      value: "none"
      options:
        - label: 不使用壁纸
          value: none
        - label: 樱花系列
          value: sakura
        - label: 浪漫系列
          value: romantic
        - label: 自然风光
          value: nature
        - label: 日落晚霞
          value: sunset
        - label: 星空宇宙
          value: space

- group: transfer
  label: 考研调剂资讯
  formSchema:
    - $formkit: checkbox
      name: enableTransfer
      label: 启用调剂资讯功能
      value: false

    - $formkit: checkbox
      name: showSidebarWidget
      label: 侧边栏显示最新资讯
      value: true

    - $formkit: number
      name: sidebarItemCount
      label: 侧边栏显示条数
      value: 5
      min: 3
      max: 8
```

## 9. 性能优化策略

### 9.1 3D粒子优化

| 优化项 | 策略 |
|--------|------|
| 粒子数量 | 桌面端50，移动端20 |
| 渲染 | 使用Canvas 2D，避免复杂计算 |
| 动画帧率 | requestAnimationFrame，自动降级到30fps |
| 内存 | 对象池复用，避免频繁GC |
| 懒加载 | 首页加载，其他页面按需 |

### 9.2 樱花动画优化

| 优化项 | 策略 |
|--------|------|
| 花瓣数量 | 最多30片，动态调整 |
| 图片 | 使用CSS渐变而非图片 |
| 动画 | transform + opacity，避免重排 |

### 9.3 首屏优化

- 粒子和动画延迟300ms初始化
- 使用Intersection Observer检测可见性
- 不可见时暂停动画

## 10. 正确性属性

1. **主题切换一致性**：切换主题后，所有CSS变量和特效颜色同步更新
2. **设置持久化**：所有设置选项保存后刷新页面应保持
3. **数据真实性**：调剂资讯只展示API返回的真实数据
4. **性能可接受**：Lighthouse性能评分不低于原主题

## 11. 错误处理

| 场景 | 处理方式 |
|------|----------|
| 粒子初始化失败 | 静默失败，不显示粒子 |
| 壁纸加载失败 | 显示纯色背景 |
| 调剂API请求失败 | 显示"数据获取中"，3秒后显示"暂无数据" |
| 低性能设备 | 自动关闭粒子和动画 |

## 12. 测试策略

### 12.1 单元测试
- 粒子运动算法
- 花瓣飘落物理计算
- 数据筛选逻辑

### 12.2 集成测试
- 主题切换功能
- 设置保存和加载
- 组件渲染

### 12.3 性能测试
- 页面加载时间（应<2s）
- 动画帧率（应稳定在50fps+）
- 内存占用（增量<50MB）

## 13. 待实现细节

以下内容需要在实际开发中根据Halo插件系统调整：

1. **考研调剂后端** - 需要确定是使用Halo现有API还是开发新插件
2. **壁纸来源** - 需要确定使用哪些图库API或静态URL
3. **高校数据** - 需要准备30所985+40所211高校的研究生院URL列表

## 14. 参考资料

- [Halo主题开发文档](https://halo.run/docs/2.x/develop/theme)
- [Unsplash API](https://unsplash.com/developers)
- [Tailwind CSS主题配置](https://tailwindcss.com/docs/theme)
