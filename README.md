# 组件实例与变体编辑器

基于 React 18 + TypeScript + Vite + Zustand 开发的组件实例与变体编辑器，模拟设计工具中的组件实例管理。

## 目录

- [功能特性](#功能特性)
- [技术栈](#技术栈)
- [数据结构设计](#数据结构设计)
- [项目结构](#项目结构)
- [运行命令](#运行命令)
- [关键交互说明](#关键交互说明)
- [响应式布局](#响应式布局)

---

## 功能特性

- ✅ **组件库**：左侧展示按钮、标签、卡片三类组件
- ✅ **拖拽创建**：从组件库拖拽组件到画布生成实例
- ✅ **属性编辑**：组件实例支持修改文本、颜色、尺寸和状态
- ✅ **变体保存**：支持将某个实例保存为组件变体
- ✅ **变体状态**：展示不同组件状态（primary、secondary、disabled、success、warning、error）
- ✅ **同步更新**：修改组件变体后，选择是否同步更新已有实例
- ✅ **变体关联**：支持实例和变体之间的关系标记
- ✅ **实例重置**：支持重置实例为所属变体默认属性
- ✅ **历史撤销**：支持撤销变体修改
- ✅ **数据持久化**：组件库和画布状态保存到 localStorage

---

## 技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| React | 18.2.0 | 前端框架 |
| TypeScript | 5.3.3 | 类型系统 |
| Vite | 5.0.8 | 构建工具 |
| Zustand | 4.4.7 | 状态管理 |
| uuid | 9.0.1 | ID 生成 |

---

## 数据结构设计

### 核心概念

编辑器的数据模型分为三个核心层级：

```
组件定义 (ComponentDefinition)
    ↓
组件变体 (ComponentVariant)
    ↓
组件实例 (ComponentInstance)
```

### 1. 组件定义 (ComponentDefinition)

组件库中的基础组件模板，定义了组件的类型和默认属性。

```typescript
interface ComponentDefinition {
  id: string;                    // 唯一标识符
  type: ComponentType;           // 组件类型: 'button' | 'label' | 'card'
  name: string;                  // 组件名称
  defaultProps: ComponentSpecificProps;  // 默认属性
  createdAt: number;             // 创建时间戳
}
```

**内置组件定义**：
- 按钮 (Button)
- 标签 (Label)
- 卡片 (Card)

---

### 2. 组件变体 (ComponentVariant)

基于组件定义的变种，保存特定状态下的完整属性配置。

```typescript
interface ComponentVariant {
  id: string;                         // 唯一标识符
  componentDefinitionId: string;      // 关联的组件定义 ID
  componentType: ComponentType;       // 组件类型
  name: string;                       // 变体名称
  state: ComponentState;              // 状态类型
  props: ComponentSpecificProps;      // 完整属性
  description?: string;               // 可选描述
  createdAt: number;                  // 创建时间戳
  updatedAt: number;                  // 更新时间戳
}
```

**状态类型 (ComponentState)**：
| 状态 | 说明 |
|------|------|
| `primary` | 主要（默认蓝色） |
| `secondary` | 次要（灰色） |
| `disabled` | 禁用（置灰） |
| `success` | 成功（绿色） |
| `warning` | 警告（橙色） |
| `error` | 错误（红色） |

---

### 3. 组件实例 (ComponentInstance)

画布上的实际组件，可以独立存在或关联到某个变体。

```typescript
interface ComponentInstance {
  id: string;                             // 唯一标识符
  componentDefinitionId: string;          // 关联的组件定义 ID
  componentType: ComponentType;           // 组件类型
  variantId?: string;                      // 关联的变体 ID（可选）
  props: ComponentSpecificProps;           // 当前生效的完整属性
  overriddenProps: Partial<ComponentSpecificProps>;  // 用户覆盖的属性
  createdAt: number;                       // 创建时间戳
  updatedAt: number;                       // 更新时间戳
}
```

---

### 4. 属性设计 (ComponentSpecificProps)

不同组件类型有不同的属性集合：

#### 基础属性 (BaseComponentProps)
```typescript
interface BaseComponentProps {
  text: string;              // 文本内容
  backgroundColor: string;   // 背景颜色
  textColor: string;         // 文字颜色
  width: string;             // 宽度
  height: string;            // 高度
  fontSize: string;          // 字体大小
  borderRadius: string;      // 圆角
}
```

#### 按钮特有属性 (ButtonComponentProps)
```typescript
interface ButtonComponentProps extends BaseComponentProps {
  borderColor: string;       // 边框颜色
  borderWidth: string;       // 边框宽度
}
```

#### 标签特有属性 (LabelComponentProps)
```typescript
interface LabelComponentProps extends BaseComponentProps {
  borderColor: string;       // 边框颜色
}
```

#### 卡片特有属性 (CardComponentProps)
```typescript
interface CardComponentProps extends BaseComponentProps {
  title: string;             // 标题
  content: string;           // 内容
  borderColor: string;       // 边框颜色
  borderWidth: string;       // 边框宽度
  shadow: boolean;           // 是否显示阴影
}
```

---

### 5. 属性关系设计 (核心设计思想)

**关键点：通过 `overriddenProps` 字段区分实例属性和变体属性**

```
┌─────────────────────────────────────────────────────────────┐
│                        属性继承关系                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  组件定义 (ComponentDefinition)                              │
│  └── defaultProps: { backgroundColor: '#1976d2', ... }    │
│           ↓                                                  │
│  组件变体 (ComponentVariant)  [可选]                         │
│  └── props: { backgroundColor: '#4caf50', ... }           │
│           ↓                                                  │
│  组件实例 (ComponentInstance)                                │
│  ├── props: 最终生效属性 = 变体属性/定义属性 + 覆盖属性    │
│  └── overriddenProps: { backgroundColor: '#ff9800', ... }  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**规则说明**：

1. **未关联变体的实例**：
   - `props = defaultProps + overriddenProps`

2. **关联变体的实例**：
   - `props = variant.props + overriddenProps`

3. **同步更新时**：
   - 变体属性改变后，关联实例的 `props` 会更新
   - **但** `overriddenProps` 中覆盖的属性**保持不变**

4. **重置实例**：
   - 清空 `overriddenProps`
   - `props` 恢复为变体属性（或定义属性）

**设计优势**：
- ✅ 避免实例属性和变体属性混淆
- ✅ 支持"部分覆盖"模式
- ✅ 同步更新时保留用户自定义修改
- ✅ 可随时恢复到默认状态

---

### 6. 变体历史记录 (VariantHistoryEntry)

用于支持撤销变体修改功能。

```typescript
interface VariantHistoryEntry {
  id: string;                 // 历史记录 ID
  variantId: string;          // 关联的变体 ID
  props: ComponentSpecificProps;  // 该版本的属性快照
  timestamp: number;          // 时间戳
}
```

---

## 项目结构

```
vite-react-app/
├── src/
│   ├── components/
│   │   ├── CustomButton.tsx        # 自定义按钮组件
│   │   ├── CustomLabel.tsx         # 自定义标签组件
│   │   ├── CustomCard.tsx          # 自定义卡片组件
│   │   ├── ComponentRenderer.tsx   # 组件渲染器（根据类型渲染）
│   │   ├── Sidebar.tsx             # 左侧面板（组件库 + 变体列表）
│   │   ├── Canvas.tsx              # 画布区域
│   │   ├── PropertyPanel.tsx       # 属性编辑器面板
│   │   ├── ConfirmDialog.tsx       # 确认对话框
│   │   └── index.ts                # 组件导出
│   │
│   ├── store/
│   │   └── index.ts                # Zustand 状态管理 + localStorage 持久化
│   │
│   ├── types/
│   │   └── index.ts                # TypeScript 类型定义
│   │
│   ├── utils/
│   │   └── index.ts                # 工具函数（默认属性、状态转换）
│   │
│   ├── App.tsx                      # 主应用组件
│   ├── main.tsx                     # 入口文件
│   └── index.css                    # 全局样式（含响应式布局）
│
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── index.html
└── README.md                        # 本文档
```

---

## 运行命令

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

启动后访问：**http://localhost:5173**

### 构建生产版本

```bash
npm run build
```

构建产物输出到 `dist` 目录。

### 预览生产版本

```bash
npm run preview
```

### TypeScript 类型检查

```bash
npx tsc --noEmit
```

---

## 关键交互说明

### 1. 拖拽生成实例

**操作步骤**：

1. **从左侧组件库拖拽**
   - 在左侧"组件定义"区域，找到想要的组件（按钮、标签、卡片）
   - 按住鼠标左键，将组件拖拽到中间画布区域
   - 释放鼠标，即可创建一个新的组件实例

2. **从变体列表拖拽**
   - 在左侧"组件变体"区域，找到保存的变体
   - 拖拽变体到画布
   - 新创建的实例会**自动关联**该变体

3. **双击快速创建**
   - 在变体列表中双击某个变体
   - 直接在画布上创建该变体的实例

**创建后的行为**：
- 新实例会被自动选中
- 右侧属性面板显示该实例的可编辑属性

---

### 2. 保存为变体

**操作步骤**：

1. **选择实例**
   - 在画布上点击想要保存的组件实例
   - 右侧属性面板显示"实例属性"

2. **点击保存按钮**
   - 在属性面板底部找到"操作"区域
   - 点击 **"保存为新变体"** 按钮

3. **填写变体信息**
   - 在弹出的对话框中填写：
     - **变体名称**：如 "Primary Success Button"
     - **状态类型**：选择预设状态（primary/secondary/disabled/success/warning/error）
     - **描述**（可选）：添加变体说明

4. **确认保存**
   - 点击 **"保存"** 按钮
   - 新变体出现在左侧"组件变体"列表中

**保存的内容**：
- 保存时实例的**所有当前属性**（包括用户覆盖的属性）
- 保存后，该变体可以被其他实例关联使用

---

### 3. 同步更新实例

**场景**：当修改一个变体时，是否要更新所有关联该变体的实例？

**操作步骤**：

1. **选择变体**
   - 在左侧"组件变体"列表中点击某个变体
   - 右侧属性面板显示"变体属性"

2. **修改变体属性**
   - 在属性面板中修改任何属性（颜色、文本、尺寸等）

3. **触发同步确认**
   - 如果该变体有关联的实例，会弹出确认对话框
   - 对话框显示："此变体有 X 个关联实例。是否同步更新这些实例的属性？"

4. **选择同步策略**：
   - **同步更新**：所有关联实例的属性会更新
     - 变体属性改变 → 实例基础属性改变
     - **但实例自己覆盖的属性（`overriddenProps`）保持不变**
   - **不同步**：只更新变体本身，不影响任何实例

**示例场景**：

```
初始状态：
├── 变体: Primary Button
│   └── props: { backgroundColor: '#1976d2', text: '按钮' }
│
└── 实例 A（关联变体）
    ├── props: { backgroundColor: '#ff9800', text: '自定义' }
    └── overriddenProps: { backgroundColor: '#ff9800', text: '自定义' }

修改变体：
├── 将变体的 text 改为 '新按钮'
├── 将变体的 backgroundColor 改为 '#4caf50'
└── 选择"同步更新"

结果：
├── 变体: Primary Button
│   └── props: { backgroundColor: '#4caf50', text: '新按钮' }
│
└── 实例 A（关联变体）
    ├── props: { backgroundColor: '#ff9800', text: '自定义' }  ← 覆盖属性保持不变！
    └── overriddenProps: { backgroundColor: '#ff9800', text: '自定义' }
```

**注意**：如果实例没有覆盖任何属性，同步更新会完全反映变体的变化。

---

### 4. 关联/取消关联变体

**关联变体**：

1. 选择画布上的某个实例
2. 在属性面板找到"变体关联"下拉框
3. 从列表中选择一个变体
4. 实例属性会更新为变体属性 + 实例已覆盖的属性

**取消关联变体**：

1. 选择已关联变体的实例
2. 在"变体关联"下拉框中选择"无 (不关联)"
3. 实例变为独立状态，属性基于组件定义

---

### 5. 重置实例

**场景**：将实例的属性恢复为所属变体（或组件定义）的默认值。

**操作步骤**：

1. **选择实例**
   - 点击画布上的实例
   - 确保该实例**关联了某个变体**（否则"重置"按钮不可用）

2. **查看覆盖状态**
   - 如果实例有覆盖属性，会显示 **"⚠️ 已覆盖默认属性"** 提示

3. **执行重置**
   - 点击 **"重置为变体默认值"** 按钮
   - 实例的 `overriddenProps` 被清空
   - 实例属性恢复为变体的原始属性

**重置效果**：
```
重置前：
实例 props = 变体 props + { text: '自定义', backgroundColor: '#ff9800' }

重置后：
实例 props = 变体 props（原始值）
overriddenProps = {}（空）
```

---

### 6. 撤销变体修改

**场景**：变体有修改历史，可以恢复到之前的某个版本。

**操作步骤**：

1. **选择变体**
   - 在左侧"组件变体"列表中点击某个变体

2. **查看历史记录**
   - 在右侧属性面板底部找到"历史记录"区域
   - 显示该变体的所有修改版本（按时间倒序）

3. **恢复到历史版本**
   - 在想要恢复的版本上点击 **"恢复到此版本"**
   - 变体属性立即恢复为该历史版本的属性
   - 此操作**不会**自动同步关联实例（需要用户手动确认）

**历史记录说明**：
- 每次修改变体属性都会创建一条历史记录
- 历史记录包含：版本号、时间戳、属性快照
- 至少需要 2 条历史记录才会显示"历史记录"区域

---

### 7. 其他常用操作

#### 删除实例
1. 选择画布上的实例
2. 在属性面板点击 **"删除实例"**
3. 确认删除（操作无法撤销）

#### 删除变体
1. 在左侧变体列表选择变体
2. 在属性面板点击 **"删除变体"**
3. 确认删除
4. **注意**：关联该变体的所有实例会自动取消关联

#### 快速状态切换
1. 选择实例
2. 在属性面板"快速状态"区域
3. 点击预设状态按钮（主要/次要/禁用/成功/警告/错误）
4. 实例属性立即切换到对应预设

#### 重置所有数据
1. 点击顶部工具栏 **"重置所有"** 按钮
2. 确认操作
3. 所有数据（实例、变体）被清空
4. 恢复到初始状态

---

## 响应式布局

编辑器支持从手机到大屏幕的全响应式布局。

### 布局断点

| 屏幕宽度 | 布局模式 |
|----------|----------|
| **> 960px** | 三栏固定布局 |
| **769px - 960px** | 两栏 + 浮动属性面板 |
| **≤ 768px** | 顶部组件库 + 画布 + 浮动属性面板 |

### 三栏布局（> 960px）

```
┌──────────────┬──────────────────────┬────────────────┐
│              │                      │                │
│   组件库     │        画布          │   属性面板     │
│  (280px)    │      (自适应)        │   (300px)     │
│              │                      │                │
│  ┌────────┐  │   ┌──────────────┐  │  ┌──────────┐ │
│  │ 按钮   │  │   │ 拖拽到此处   │  │  │ 文本:    │ │
│  ├────────┤  │   │ 创建实例     │  │  │ 颜色:    │ │
│  │ 标签   │  │   └──────────────┘  │  │ 尺寸:    │ │
│  ├────────┤  │                     │  └──────────┘ │
│  │ 卡片   │  │                     │                │
│  └────────┘  │                     │                │
│              │                     │                │
│  变体列表    │                     │                │
│  ┌────────┐  │                     │                │
│  │ 变体1  │  │                     │                │
│  ├────────┤  │                     │                │
│  │ 变体2  │  │                     │                │
│  └────────┘  │                     │                │
│              │                     │                │
└──────────────┴──────────────────────┴────────────────┘
```

### 移动端布局（≤ 768px）

```
┌──────────────────────────────────┐
│  组件定义    │    组件变体        │  ← 顶部水平滚动
│  [按钮]      │    [变体1]         │
│  [标签]      │    [变体2]         │
│  [卡片]      │    ...             │
├──────────────────────────────────┤
│                                  │
│           画布区域                │
│                                  │
│    ┌──────────────────────┐      │
│    │   实例1              │      │
│    ├──────────────────────┤      │
│    │   实例2              │      │
│    └──────────────────────┘      │
│                                  │
├──────────────────────────────────┤
│  [显示属性]  [实例:2] [重置所有] │  ← 底部工具栏
└──────────────────────────────────┘

点击 [显示属性] 后：
┌─────────────┬────────────────────┐
│             │                    │
│   画布      │    属性面板        │  ← 从右侧滑入
│   (剩余)    │                    │
│             │  ┌──────────────┐  │
│             │  │ 属性编辑...  │  │
│             │  └──────────────┘  │
│             │                    │
└─────────────┴────────────────────┘
```

### 移动端操作说明

**组件库**：
- 位于顶部，分为"组件定义"和"组件变体"两栏
- 可左右滑动浏览更多组件

**属性面板**：
- 默认隐藏
- 点击工具栏 **"显示属性"** 按钮滑出
- 点击遮罩区域或 **"隐藏属性"** 按钮关闭

---

## 数据持久化

### localStorage 存储

编辑器使用 Zustand 的 `persist` 中间件实现数据持久化。

**存储位置**：
- Key: `component-editor-storage`

**存储内容**：
```javascript
{
  componentDefinitions: [...],   // 组件定义
  variants: [...],               // 变体列表
  instances: [...],              // 画布实例
  variantHistories: {...}        // 变体历史记录
}
```

**行为说明**：
- 页面刷新后数据自动恢复
- 关闭浏览器标签页后数据保留
- 清除浏览器缓存/使用隐身窗口会丢失数据

**手动重置**：
- 点击工具栏 **"重置所有"** 按钮
- 或者在开发者工具中清除 `localStorage`

---

## 开发说明

### 修改组件默认属性

位置：`src/utils/index.ts`

```typescript
// 修改按钮默认属性
export const getDefaultButtonProps = (): ButtonComponentProps => ({
  text: '按钮',
  backgroundColor: '#1976d2',  // 修改默认蓝色
  textColor: '#ffffff',
  // ...
});
```

### 新增组件类型

1. 在 `src/types/index.ts` 中定义新类型
2. 在 `src/utils/index.ts` 中添加默认属性
3. 在 `src/components/` 中创建新组件
4. 在 `ComponentRenderer.tsx` 中添加渲染逻辑
5. 在 `store/index.ts` 中更新默认组件定义

### 自定义主题颜色

位置：`src/index.css` 的 `:root` 部分

```css
:root {
  --primary-color: #1976d2;      /* 主色调 */
  --danger-color: #d32f2f;       /* 危险色 */
  --success-color: #388e3c;      /* 成功色 */
  /* ... */
}
```

---

## 许可证

MIT License

---

*文档生成时间: 2026-04-28*
