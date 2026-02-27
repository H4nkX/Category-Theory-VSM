# 范畴学+VSM应用原型

## 项目简介

本项目是一个将范畴学理论与向量空间模型(VSM)相结合的应用原型，旨在探索范畴学在信息检索和文本分析中的应用。

## 项目结构

```
vsm/
├── src/
│   ├── category/          # 范畴学核心实现
│   │   └── index.js
│   ├── vsm/               # 向量空间模型实现
│   │   └── index.js
│   ├── integration/       # 范畴学与VSM的集成模块
│   │   └── index.js
│   └── ui/                # 用户界面
│       ├── index.html
│       ├── styles.css
│       └── script.js
├── index.js              # 主入口文件
├── server.js             # HTTP服务器
├── test.js               # 测试文件
├── package.json          # 项目配置
└── README.md             # 项目文档
```

## 核心功能

1. **范畴学模块**：实现了范畴、对象、态射等核心概念，支持态射的组合。
2. **VSM模块**：实现了向量空间模型的核心功能，包括向量的添加、相似度计算、点积和模长计算等。
3. **集成模块**：将范畴学与VSM相结合，实现了文本到向量的转换、向量到相似度的计算、文档相似度查询等功能。
4. **价值流范畴学建模**：实现了价值流的4大层、21个环的范畴学表示，支持价值流循环的建模。
5. **用户界面**：提供了直观的Web界面，支持文档管理、相似度查询、范畴学结构展示和价值流结构展示。

## 技术栈

- **后端**：Node.js
- **前端**：HTML、CSS、JavaScript
- **HTTP服务器**：Node.js内置http模块

## 快速开始

### 安装依赖

```bash
# 项目使用Node.js内置模块，无需额外安装依赖
```

### 运行应用

1. **启动主应用**：
   ```bash
   node index.js
   ```

2. **启动HTTP服务器**：
   ```bash
   node server.js
   ```
   然后在浏览器中访问 `http://localhost:3000/`

3. **运行测试**：
   ```bash
   node test.js
   ```

## 使用指南

### 1. 文档管理

在Web界面的"文档管理"部分，输入文档ID和内容，点击"添加文档"按钮即可将文档添加到系统中。

### 2. 相似度查询

在"相似度查询"部分，输入查询文本，点击"查找相似文档"按钮，系统会返回与查询文本最相似的文档列表。

### 3. 范畴学结构

点击"显示范畴学结构"按钮，系统会展示当前范畴中的对象和态射。

## 核心概念

### 范畴学

- **范畴**：由对象和态射组成的数学结构。
- **对象**：范畴中的基本元素。
- **态射**：对象之间的映射关系。

### 向量空间模型(VSM)

- **向量**：文本的数学表示。
- **相似度**：通过余弦相似度计算文本之间的相似程度。
- **点积**：两个向量的点积。
- **模长**：向量的长度。

### 集成

- **文本到向量的转换**：将文本转换为向量表示。
- **向量到相似度的计算**：计算两个向量之间的相似度。
- **文档相似度查询**：查找与查询文本最相似的文档。

## 示例代码

### 创建范畴

```javascript
const CategoryTheory = require('./src/category/index');
const category = new CategoryTheory.Category('Example Category');
```

### 创建VSM

```javascript
const VSM = require('./src/vsm/index');
const vsm = new VSM.VectorSpaceModel();
```

### 创建集成模块

```javascript
const Integration = require('./src/integration/index');
const integration = new Integration.CategoryVSMIntegration(category, vsm);
```

### 添加文档

```javascript
integration.addDocument('1', 'This is a test document');
integration.addDocument('2', 'This is another test document');
```

### 计算相似度

```javascript
const similarity = integration.calculateSimilarity('1', '2');
console.log('相似度:', similarity);
```

### 查找相似文档

```javascript
const similarDocs = integration.findSimilarDocuments('test document');
console.log('相似文档:', similarDocs);
```

## 扩展建议

1. **添加更多范畴学概念**：如函子、自然变换等。
2. **优化VSM**：使用TF-IDF、Word2Vec等更高级的向量表示方法。
3. **添加更多相似度计算方法**：如欧几里得距离、曼哈顿距离等。
4. **增强用户界面**：添加更多交互功能，如可视化范畴学结构、相似度热力图等。
5. **添加数据持久化**：使用数据库存储文档和向量。

## 结论

本项目展示了范畴学与向量空间模型的结合应用，为信息检索和文本分析提供了新的思路。通过范畴学的抽象能力和VSM的计算能力，可以构建更加灵活和强大的文本分析系统。
