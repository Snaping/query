## 1. 架构设计

```mermaid
graph TD
    A["用户界面层 - React 组件"] --> B["状态管理层 - Zustand Store"]
    B --> C["查询引擎层 - SQL 生成器"]
    C --> D["执行引擎层 - Mock 数据查询"]
    B --> E["模板管理层 - LocalStorage 持久化"]
    C --> F["类型生成层 - TS 定义生成"]
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite
- **样式方案**：Tailwind CSS 3
- **状态管理**：Zustand
- **图标库**：lucide-react
- **代码高亮**：Prism.js（SQL 语法高亮）
- **数据持久化**：浏览器 LocalStorage（模板保存）
- **后端**：无（纯前端应用，使用 Mock 数据）
- **模板**：react-ts

## 3. 目录结构

```
src/
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx          # 主布局容器
│   │   ├── Sidebar.tsx             # 左侧数据表面板
│   │   └── Toolbar.tsx             # 顶部工具栏
│   ├── builder/
│   │   ├── SelectFields.tsx        # SELECT 字段配置区
│   │   ├── WhereClause.tsx         # WHERE 条件构建区
│   │   ├── JoinClause.tsx          # JOIN 关联区
│   │   ├── GroupByClause.tsx       # GROUP BY 配置区
│   │   ├── OrderByClause.tsx       # ORDER BY 配置区
│   │   ├── SubqueryBuilder.tsx     # 子查询构造器
│   │   └── ConditionRow.tsx        # 单个条件行
│   ├── sql/
│   │   └── SqlEditor.tsx           # SQL 预览编辑器
│   ├── result/
│   │   ├── ResultTable.tsx         # 结果表格
│   │   └── Pagination.tsx          # 分页控件
│   ├── template/
│   │   ├── TemplateModal.tsx       # 模板管理弹窗
│   │   └── TypeDefinition.tsx      # TS 类型展示
│   └── common/
│       ├── DragHandle.tsx          # 拖拽手柄
│       ├── FieldSelector.tsx       # 字段选择器
│       └── OperatorSelect.tsx      # 运算符选择器
├── store/
│   ├── queryStore.ts              # 查询状态管理
│   ├── templateStore.ts           # 模板状态管理
│   └── dataStore.ts               # Mock 数据状态
├── engine/
│   ├── sqlGenerator.ts            # SQL 生成器
│   ├── queryExecutor.ts           # Mock 查询执行器
│   └── typeGenerator.ts           # TS 类型生成器
├── mock/
│   └── data.ts                    # Mock 数据表定义
├── hooks/
│   ├── useDragField.ts            # 字段拖拽 Hook
│   └── useSqlHighlight.ts         # SQL 高亮 Hook
├── types/
│   └── index.ts                   # TypeScript 类型定义
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 核心类型定义

```typescript
// 数据表定义
interface TableSchema {
  name: string;
  columns: ColumnDef[];
  data: Record<string, unknown>[];
}

interface ColumnDef {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date';
}

// 查询配置
interface QueryConfig {
  selectFields: SelectField[];
  fromTable: string;
  fromSubquery?: QueryConfig;      // 子查询
  whereClause: WhereCondition[];
  joins: JoinClause[];
  groupBy: string[];
  orderBy: OrderByField[];
  limit?: number;
  offset?: number;
}

interface SelectField {
  table: string;
  field: string;
  alias?: string;
  aggregate?: 'COUNT' | 'SUM' | 'AVG' | 'MAX' | 'MIN';
}

interface WhereCondition {
  field: string;
  operator: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'LIKE' | 'IN' | 'BETWEEN';
  value: string;
  logic: 'AND' | 'OR';
}

interface JoinClause {
  type: 'LEFT' | 'INNER';
  table: string;
  leftField: string;
  rightField: string;
}

interface OrderByField {
  field: string;
  direction: 'ASC' | 'DESC';
}

// 模板
interface QueryTemplate {
  id: string;
  name: string;
  config: QueryConfig;
  createdAt: string;
}
```

## 5. 数据流

```mermaid
flowchart LR
    A["用户操作 UI"] --> B["Zustand Store 更新 QueryConfig"]
    B --> C["sqlGenerator 生成 SQL 字符串"]
    C --> D["SqlEditor 显示 SQL"]
    B --> E["queryExecutor 在 Mock 数据上执行"]
    E --> F["ResultTable 展示结果"]
    B --> G["typeGenerator 生成 TS 类型"]
```

## 6. SQL 生成器设计

SQL 生成器根据 `QueryConfig` 递归构建 SQL 语句：

1. **SELECT 子句**：遍历 `selectFields`，处理聚合函数包装
2. **FROM 子句**：优先使用 `fromSubquery`，否则使用 `fromTable`
3. **JOIN 子句**：追加 `LEFT JOIN` / `INNER JOIN` + ON 条件
4. **WHERE 子句**：拼接条件，处理 AND/OR 逻辑
5. **GROUP BY**：拼接分组字段
6. **ORDER BY**：拼接排序字段和方向
7. **LIMIT/OFFSET**：分页

## 7. Mock 查询执行器设计

查询执行器模拟 SQL 执行逻辑：

1. 从 Mock 数据中获取基础表数据
2. 处理 JOIN 关联（内连接/左连接）
3. 应用 WHERE 过滤条件
4. 执行 GROUP BY 聚合
5. 应用 ORDER BY 排序
6. 执行 SELECT 字段投影
7. 应用 LIMIT/OFFSET 分页