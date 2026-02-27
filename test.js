const CategoryTheory = require('./src/category/index');
const VSM = require('./src/vsm/index');
const Integration = require('./src/integration/index');

// 测试范畴学模块
console.log('=== 测试范畴学模块 ===');
try {
    const category = new CategoryTheory.Category('Test Category');
    console.log('创建范畴成功:', category.name);
    
    const obj1 = new CategoryTheory.Object('Object 1');
    const obj2 = new CategoryTheory.Object('Object 2');
    category.addObject(obj1);
    category.addObject(obj2);
    console.log('添加对象成功:', category.objects.length, '个对象');
    
    const morphism = category.addMorphism(obj1, obj2, 'testMorphism', (x) => x * 2);
    console.log('添加态射成功:', morphism.name);
    
    const composedMorphism = category.composeMorphisms(morphism, morphism);
    console.log('组合态射成功:', composedMorphism.name);
    
    console.log('范畴学模块测试通过!');
} catch (error) {
    console.error('范畴学模块测试失败:', error.message);
}

// 测试VSM模块
console.log('\n=== 测试VSM模块 ===');
try {
    const vsm = new VSM.VectorSpaceModel();
    console.log('创建VSM成功');
    
    const doc1 = VSM.textToVector('This is a test document');
    const doc2 = VSM.textToVector('This is another test document');
    vsm.addVector('1', doc1);
    vsm.addVector('2', doc2);
    console.log('添加文档成功:', vsm.vectors.size, '个文档');
    
    const similarity = vsm.cosineSimilarity(doc1, doc2);
    console.log('计算相似度成功:', similarity);
    
    const query = VSM.textToVector('test document');
    const similarDocs = vsm.findMostSimilar(query);
    console.log('查找相似文档成功:', similarDocs.length, '个相似文档');
    
    console.log('VSM模块测试通过!');
} catch (error) {
    console.error('VSM模块测试失败:', error.message);
}

// 测试集成模块
console.log('\n=== 测试集成模块 ===');
try {
    const category = new CategoryTheory.Category('Integration Category');
    const vsm = new VSM.VectorSpaceModel();
    const integration = new Integration.CategoryVSMIntegration(category, vsm);
    console.log('创建集成模块成功');
    
    integration.addDocument('1', 'This is a test document');
    integration.addDocument('2', 'This is another test document');
    console.log('添加文档到集成模块成功');
    
    const similarity = integration.calculateSimilarity('1', '2');
    console.log('计算文档相似度成功:', similarity);
    
    const similarDocs = integration.findSimilarDocuments('test document');
    console.log('查找相似文档成功:', similarDocs.length, '个相似文档');
    
    const objects = integration.getCategoryObjects();
    const morphisms = integration.getCategoryMorphisms();
    console.log('获取范畴对象成功:', objects.length, '个对象');
    console.log('获取范畴态射成功:', morphisms.length, '个态射');
    
    console.log('集成模块测试通过!');
} catch (error) {
    console.error('集成模块测试失败:', error.message);
}

console.log('\n=== 所有测试完成 ===');
