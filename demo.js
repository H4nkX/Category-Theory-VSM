/**
 * 演示：一个真实的制造价值流场景
 *
 * 场景：某零件从"原料"到"成品"有两条工艺路线
 *   路线A（标准/精益）：车削 → 铣削 → 检验 → 出货（全增值）
 *   路线B（现状/冗余）：车削 → 搬运到临时仓 → 等待 → 铣削 → 检验 → 出货
 *   （多出"搬运""等待"两段非增值，构成浪费）
 */

const {
  ValueStreamCategory,
  compareValueStreams,
} = require('./src/engine');

function buildCurrentState() {
  const vs = new ValueStreamCategory('现状价值流');

  // 标准增值路径
  vs.step('车削', '原料', '车削件', { time: 5, cost: 20, valueAdded: true, type: '加工' });
  vs.step('铣削', '车削件', '铣削件', { time: 8, cost: 30, valueAdded: true, type: '加工' });

  // 冗余路径：车削后不直接铣削，而是搬运 + 等待
  vs.step('搬运到临时仓', '车削件', '临时仓', { time: 15, cost: 5, valueAdded: false, type: '搬运' });
  vs.step('等待', '临时仓', '临时仓', { time: 60, cost: 0, valueAdded: false, type: '等待' }); // 物料在临时仓停滞（自环）
  vs.step('运回工位', '临时仓', '车削件', { time: 10, cost: 4, valueAdded: false, type: '搬运' });

  // 汇合
  vs.step('检验', '铣削件', '成品', { time: 3, cost: 10, valueAdded: true, type: '检验' });
  vs.step('出货', '成品', '客户', { time: 2, cost: 8, valueAdded: true, type: '出货' });

  return vs;
}

function buildFutureState() {
  const vs = new ValueStreamCategory('改善后价值流');
  // 消除"搬运到临时仓"和"等待"两步，车削直接铣削
  vs.step('车削', '原料', '车削件', { time: 5, cost: 20, valueAdded: true, type: '加工' });
  vs.step('铣削', '车削件', '铣削件', { time: 7, cost: 28, valueAdded: true, type: '加工' }); // 改善：换刀快1分钟
  vs.step('检验', '铣削件', '成品', { time: 3, cost: 10, valueAdded: true, type: '检验' });
  vs.step('出货', '成品', '客户', { time: 2, cost: 8, valueAdded: true, type: '出货' });
  return vs;
}

function main() {
  const current = buildCurrentState();
  const future = buildFutureState();

  console.log('======== 现状价值流指标 ========');
  const m = current.metrics();
  console.log(`步骤数: ${m.stepCount}, 节点数: ${m.nodeCount}`);
  console.log(`总时间: ${m.totalTime} 分钟, 总成本: ¥${m.totalCost}`);
  console.log(`增值时间: ${m.vaTime} 分钟, 非增值时间: ${m.nvaTime} 分钟`);
  console.log(`增值比: ${(m.vaRatio * 100).toFixed(1)}%`);
  console.log('');

  console.log('======== 浪费检测 ========');
  const { wastes, nvaSteps, selfLoops } = current.detectWaste();
  console.log(`非增值步骤 ${nvaSteps.length} 个: ${nvaSteps.map((s) => s.name).join(', ')}`);
  console.log(`自环浪费 ${selfLoops.length} 处: ${selfLoops.map((s) => `${s.name}(+${s.time}分钟)`).join(', ')}`);
  console.log('');
  for (const w of wastes) {
    console.log(`发现浪费: ${w.from} → ${w.to}`);
    console.log(`  存在 ${w.pathCount} 条路径`);
    console.log(`  最优路径: ${w.bestPath.time} 分钟 (增值比 ${(w.bestPath.vaRatio * 100).toFixed(0)}%)`);
    console.log(`  最差路径: ${w.worstPath.time} 分钟 (增值比 ${(w.worstPath.vaRatio * 100).toFixed(0)}%)`);
    console.log(`  多耗时: ${w.extraTime} 分钟, 多花费: ¥${w.extraCost}`);
    console.log(`  浪费步骤: ${w.wasteSteps.map((s) => s.name).join(', ')}`);
    console.log('');
  }

  console.log('======== 改善前后对比（自然变换）========');
  const diff = compareValueStreams(current, future);
  console.log(`总时间: ${diff.before.totalTime} → ${diff.after.totalTime} 分钟 (省 ${diff.timeSaved} 分钟)`);
  console.log(`总成本: ¥${diff.before.totalCost} → ¥${diff.after.totalCost} (省 ¥${diff.costSaved})`);
  console.log(`增值比: ${(diff.before.vaRatio * 100).toFixed(1)}% → ${(diff.after.vaRatio * 100).toFixed(1)}% (提升 ${(diff.vaRatioImproved * 100).toFixed(1)} 个百分点)`);
  console.log('');
  console.log('步骤级变化:');
  for (const d of diff.stepDiffs) {
    console.log(`  ${d.name}: ${d.beforeTime}→${d.afterTime} 分钟 (省 ${d.timeSaved}), 成本省 ¥${d.costSaved}`);
  }
  for (const r of diff.removedSteps) {
    console.log(`  [消除] ${r.name}: 原耗时 ${r.time} 分钟`);
  }
  for (const a of diff.addedSteps) {
    console.log(`  [新增] ${a.name}: ${a.time} 分钟`);
  }
}

main();
