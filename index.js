const CategoryTheory = require('./src/category/index');
const VSM = require('./src/vsm/index');
const Integration = require('./src/integration/index');
const ValueStream = require('./src/integration/value_stream');

console.log('范畴学+VSM应用原型启动');

// 示例使用
const category = new CategoryTheory.Category('Example Category');
const vsm = new VSM.VectorSpaceModel();
const integration = new Integration.CategoryVSMIntegration(category, vsm);

// 创建价值流范畴
const valueStream = new ValueStream.ValueStreamCategory();

// 测试代码
console.log('创建范畴:', category.name);
console.log('创建向量空间模型:', vsm);
console.log('创建集成模块:', integration);
console.log('创建价值流全域范畴:', valueStream.getUniversalCategory().name);

// 展示价值流全域范畴
console.log('\n=== 价值流全域范畴 ===');
const universalCategory = valueStream.getUniversalCategory();
console.log(`对象数量: ${universalCategory.objects.length}`);
console.log(`态射数量: ${universalCategory.morphisms.length}`);

// 展示4个子范畴
console.log('\n=== 4个子范畴 ===');
const subcategories = valueStream.getSubcategories();
for (const [key, subcategory] of Object.entries(subcategories)) {
  console.log(`\n${key}: ${subcategory.name}`);
  console.log(`  对象: ${subcategory.objects.map(obj => obj.name).join(', ')}`);
  console.log(`  态射: ${subcategory.morphisms.map(m => m.name).join(', ')}`);
}

// 展示21个自函子（环）
console.log('\n=== 21个自函子（环） ===');
const functors = valueStream.getFunctors();
const layerFunctors = valueStream.getLayers();
layerFunctors.forEach(layer => {
  console.log(`\n${layer.name}:`);
  layer.functors.forEach(functor => {
    console.log(`  - ${functor.name}`);
  });
});

// 展示价值流循环（交换图）
console.log('\n=== 价值流循环（交换图） ===');
const valueStreamCycle = valueStream.getValueStreamCycle();
console.log(valueStreamCycle.description);
valueStreamCycle.steps.forEach((step, index) => {
  console.log(`  ${index + 1}. ${step.description} (${step.functor.name})`);
});

// 检查交换图是否交换
console.log('\n=== 交换图检查 ===');
const commutativeCheck = valueStream.checkCommutativeDiagram();
console.log(commutativeCheck.message);

console.log('\n应用原型初始化完成');


