// 模拟后端API调用
const api = {
    // 添加文档
    addDocument: (id, content) => {
        console.log(`添加文档: ${id}`, content);
        return Promise.resolve({ success: true, id, content });
    },
    
    // 查找相似文档
    findSimilarDocuments: (query) => {
        console.log(`查找相似文档:`, query);
        // 模拟返回结果
        return Promise.resolve({
            success: true,
            results: [
                { id: '1', similarity: 0.95 },
                { id: '2', similarity: 0.87 },
                { id: '3', similarity: 0.72 }
            ]
        });
    },
    
    // 获取范畴学结构
    getCategoryStructure: () => {
        console.log('获取范畴学结构');
        // 模拟返回结果
        return Promise.resolve({
            success: true,
            objects: [
                { name: 'Text' },
                { name: 'Vector' },
                { name: 'Similarity' }
            ],
            morphisms: [
                { name: 'textToVector', source: 'Text', target: 'Vector' },
                { name: 'vectorToSimilarity', source: 'Vector', target: 'Similarity' }
            ]
        });
    },
    
    // 获取价值流结构
    getValueStreamStructure: () => {
        console.log('获取价值流结构');
        // 模拟返回结果
        return Promise.resolve({
            success: true,
            universalCategory: {
                name: 'ValueStreamUniversalCategory',
                objectCount: 22,
                morphismCount: 25
            },
            subcategories: [
                {
                    name: 'C1: OperationSubcategory',
                    objects: ['工序', '设备', '人', '物料', '工位', '质量点'],
                    morphisms: ['加工', '搬运', '等待', '动作', '检测', '报警']
                },
                {
                    name: 'C2: LogisticsSubcategory',
                    objects: ['库存', '料箱', '超市', '供应商', '仓库'],
                    morphisms: ['领料', '送料', '消耗', '补给', '搬运']
                },
                {
                    name: 'C3: InformationSubcategory',
                    objects: ['订单', '计划', 'MES', 'WMS', 'SCADA', '数据'],
                    morphisms: ['下达', '传输', '采集', '计算', '反馈']
                },
                {
                    name: 'C4: ManagementSubcategory',
                    objects: ['目标', '问题', '成本', '标准', '人员'],
                    morphisms: ['分析', '对策', '复盘', '降本', '固化']
                }
            ],
            layers: [
                {
                    name: '现场作业环（最底层）',
                    functors: ['作业环', '工序环', '节拍环', '换模环', '点检环', '5S环', '质量环', '安灯环']
                },
                {
                    name: '物流 & 供应链环（中间层）',
                    functors: ['物料环', '拉动环', '仓储环', '配送环', '供应链环']
                },
                {
                    name: '信息流 & 数字化环（顶层流动）',
                    functors: ['信息流环', '价值流环', '数据环', '系统环', '流程环']
                },
                {
                    name: '管理 & 改善 & 经营环（架构层）',
                    functors: ['PDCA环', '改善环', '成本环']
                }
            ],
            cycle: [
                {
                    description: '现场作业驱动物流需求',
                    functor: '作业到物流'
                },
                {
                    description: '物流数据驱动信息流动',
                    functor: '物流到信息'
                },
                {
                    description: '信息分析支持管理决策',
                    functor: '信息到管理'
                },
                {
                    description: '管理决策指导现场作业',
                    functor: '管理到作业'
                }
            ],
            commutativeCheck: {
                commutative: true,
                message: '价值流交换图可交换，没有浪费'
            }
        });
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 添加文档按钮点击事件
    document.getElementById('addDocBtn').addEventListener('click', function() {
        const docId = document.getElementById('docId').value;
        const docContent = document.getElementById('docContent').value;
        
        if (!docId || !docContent) {
            alert('请输入文档ID和内容');
            return;
        }
        
        api.addDocument(docId, docContent)
            .then(response => {
                if (response.success) {
                    alert('文档添加成功');
                    // 清空表单
                    document.getElementById('docId').value = '';
                    document.getElementById('docContent').value = '';
                } else {
                    alert('文档添加失败');
                }
            })
            .catch(error => {
                console.error('添加文档失败:', error);
                alert('添加文档失败');
            });
    });
    
    // 查找相似文档按钮点击事件
    document.getElementById('searchBtn').addEventListener('click', function() {
        const queryText = document.getElementById('queryText').value;
        
        if (!queryText) {
            alert('请输入查询文本');
            return;
        }
        
        api.findSimilarDocuments(queryText)
            .then(response => {
                if (response.success) {
                    const resultsDiv = document.getElementById('results');
                    resultsDiv.innerHTML = '';
                    
                    if (response.results.length === 0) {
                        resultsDiv.innerHTML = '<p>没有找到相似文档</p>';
                    } else {
                        response.results.forEach(result => {
                            const resultItem = document.createElement('div');
                            resultItem.className = 'result-item';
                            resultItem.innerHTML = `
                                <strong>文档ID:</strong> ${result.id}<br>
                                <strong>相似度:</strong> ${(result.similarity * 100).toFixed(2)}%
                            `;
                            resultsDiv.appendChild(resultItem);
                        });
                    }
                } else {
                    alert('查询失败');
                }
            })
            .catch(error => {
                console.error('查询失败:', error);
                alert('查询失败');
            });
    });
    
    // 显示范畴学结构按钮点击事件
    document.getElementById('showCategoryBtn').addEventListener('click', function() {
        api.getCategoryStructure()
            .then(response => {
                if (response.success) {
                    const structureDiv = document.getElementById('categoryStructure');
                    structureDiv.innerHTML = '';
                    
                    // 显示对象
                    const objectsHeading = document.createElement('h3');
                    objectsHeading.textContent = '对象:';
                    structureDiv.appendChild(objectsHeading);
                    
                    response.objects.forEach(obj => {
                        const objDiv = document.createElement('div');
                        objDiv.className = 'category-object';
                        objDiv.textContent = obj.name;
                        structureDiv.appendChild(objDiv);
                    });
                    
                    // 显示态射
                    const morphismsHeading = document.createElement('h3');
                    morphismsHeading.textContent = '态射:';
                    structureDiv.appendChild(morphismsHeading);
                    
                    response.morphisms.forEach(morphism => {
                        const morphismDiv = document.createElement('div');
                        morphismDiv.className = 'category-morphism';
                        morphismDiv.innerHTML = `
                            <strong>名称:</strong> ${morphism.name}<br>
                            <strong>源:</strong> ${morphism.source} → <strong>目标:</strong> ${morphism.target}
                        `;
                        structureDiv.appendChild(morphismDiv);
                    });
                } else {
                    alert('获取范畴学结构失败');
                }
            })
            .catch(error => {
                console.error('获取范畴学结构失败:', error);
                alert('获取范畴学结构失败');
            });
    });
    
    // 显示价值流结构按钮点击事件
    document.getElementById('showValueStreamBtn').addEventListener('click', function() {
        api.getValueStreamStructure()
            .then(response => {
                if (response.success) {
                    const structureDiv = document.getElementById('valueStreamStructure');
                    structureDiv.innerHTML = '';
                    
                    // 显示价值流全域范畴
                    const universalHeading = document.createElement('h3');
                    universalHeading.textContent = '价值流全域范畴 V';
                    structureDiv.appendChild(universalHeading);
                    
                    const universalDiv = document.createElement('div');
                    universalDiv.className = 'category-object';
                    universalDiv.innerHTML = `
                        <strong>名称:</strong> ${response.universalCategory.name}<br>
                        <strong>对象数量:</strong> ${response.universalCategory.objectCount}<br>
                        <strong>态射数量:</strong> ${response.universalCategory.morphismCount}
                    `;
                    structureDiv.appendChild(universalDiv);
                    
                    // 显示4个子范畴
                    const subcategoriesHeading = document.createElement('h3');
                    subcategoriesHeading.textContent = '4个子范畴';
                    structureDiv.appendChild(subcategoriesHeading);
                    
                    response.subcategories.forEach(subcategory => {
                        const subcategoryDiv = document.createElement('div');
                        subcategoryDiv.className = 'category-object';
                        subcategoryDiv.innerHTML = `
                            <strong>${subcategory.name}</strong><br>
                            <strong>对象:</strong> ${subcategory.objects.join(', ')}<br>
                            <strong>态射:</strong> ${subcategory.morphisms.join(', ')}
                        `;
                        structureDiv.appendChild(subcategoryDiv);
                    });
                    
                    // 显示21个自函子（环）
                    const functorsHeading = document.createElement('h3');
                    functorsHeading.textContent = '21个自函子（环）';
                    structureDiv.appendChild(functorsHeading);
                    
                    response.layers.forEach(layer => {
                        const layerHeading = document.createElement('h4');
                        layerHeading.textContent = layer.name;
                        structureDiv.appendChild(layerHeading);
                        
                        const layerDiv = document.createElement('div');
                        layerDiv.className = 'value-stream-layer';
                        
                        layer.functors.forEach(functor => {
                            const functorDiv = document.createElement('div');
                            functorDiv.className = 'category-object';
                            functorDiv.textContent = functor;
                            layerDiv.appendChild(functorDiv);
                        });
                        
                        structureDiv.appendChild(layerDiv);
                    });
                    
                    // 显示价值流循环（交换图）
                    const cycleHeading = document.createElement('h3');
                    cycleHeading.textContent = '价值流循环（交换图）';
                    structureDiv.appendChild(cycleHeading);
                    
                    const cycleDiv = document.createElement('div');
                    cycleDiv.className = 'value-stream-cycle';
                    
                    response.cycle.forEach((step, index) => {
                        const stepDiv = document.createElement('div');
                        stepDiv.className = 'category-morphism';
                        stepDiv.innerHTML = `<strong>${index + 1}.</strong> ${step.description} (${step.functor})`;
                        cycleDiv.appendChild(stepDiv);
                    });
                    
                    structureDiv.appendChild(cycleDiv);
                    
                    // 显示交换图检查
                    const commutativeHeading = document.createElement('h3');
                    commutativeHeading.textContent = '交换图检查';
                    structureDiv.appendChild(commutativeHeading);
                    
                    const commutativeDiv = document.createElement('div');
                    commutativeDiv.className = 'category-object';
                    commutativeDiv.textContent = response.commutativeCheck.message;
                    structureDiv.appendChild(commutativeDiv);
                } else {
                    alert('获取价值流结构失败');
                }
            })
            .catch(error => {
                console.error('获取价值流结构失败:', error);
                alert('获取价值流结构失败');
            });
    });
});
