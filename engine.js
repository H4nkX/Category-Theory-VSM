/**
 * 价值流范畴学引擎（核心库）
 *
 * 核心洞察：制造流程里的"浪费"，在范畴学里 = "交换图不交换"。
 * 如果从原料到成品存在两条路径，它们结果不等价，那条绕远/多出来的路径就是浪费。
 *
 * 本引擎做三件现有 VSM 工具做不到的事：
 *   1. 态射携带真实数据（时间/成本/增值标记），不是字符串摆设
 *   2. 路径组合可计算，交换性可验证 => 自动定位浪费
 *   3. 改善前后两个价值流 = 一个自然变换 => 自动算出改善收益
 */

// ---------------- 基本对象 ----------------

// 流程节点（范畴的对象）：一个状态点，比如"原料""半成品""成品"
class Node {
  constructor(name) {
    this.name = name;
  }
}

// 流程步骤（范畴的态射）：一次加工/搬运/等待/检验
// 携带真实数据：时间、成本、是否增值
class Step {
  /**
   * @param {string} name      步骤名，如"车削""搬运""等待"
   * @param {Node} source      起始状态
   * @param {Node} target      结束状态
   * @param {object} data      真实数据
   *   data.time       分钟
   *   data.cost       元
   *   data.valueAdded true=增值(客户愿意付费) / false=非增值(浪费)
   */
  constructor(name, source, target, data = {}) {
    this.name = name;
    this.source = source;
    this.target = target;
    this.data = {
      time: data.time ?? 0,
      cost: data.cost ?? 0,
      valueAdded: data.valueAdded ?? false,
      type: data.type ?? '其他', // 加工/搬运/等待/检验/存储
    };
  }

  // 组合两个态射：this ∘ other（先走 other，再走 this）
  compose(other) {
    if (this.source.name !== other.target.name) {
      throw new Error(
        `无法组合 "${other.name}" 与 "${this.name}"：前者终点 ${other.target.name} 与后者起点 ${this.source.name} 不一致`
      );
    }
    return new Step(
      `${other.name} → ${this.name}`,
      other.source,
      this.target,
      {
        time: other.data.time + this.data.time,
        cost: other.data.cost + this.data.cost,
        valueAdded: other.data.valueAdded && this.data.valueAdded, // 全链路增值才算增值
        type: '复合',
      }
    );
  }
}

// ---------------- 价值流范畴 ----------------

class ValueStreamCategory {
  constructor(name) {
    this.name = name;
    this.nodes = [];
    this.steps = [];
    this._nodeMap = new Map();
    this._stepMap = new Map();
  }

  node(name) {
    if (!this._nodeMap.has(name)) {
      const n = new Node(name);
      this._nodeMap.set(name, n);
      this.nodes.push(n);
    }
    return this._nodeMap.get(name);
  }

  step(name, sourceName, targetName, data) {
    const source = this.node(sourceName);
    const target = this.node(targetName);
    const s = new Step(name, source, target, data);
    this.steps.push(s);
    this._stepMap.set(name, s);
    return s;
  }

  // 找到从 start 到 end 的所有简单路径（DFS，态射按连接关系遍历）
  findAllPaths(startName, endName, maxDepth = 12) {
    const start = this._nodeMap.get(startName);
    const end = this._nodeMap.get(endName);
    if (!start || !end) return [];

    // 邻接表
    const adj = new Map(); // nodeName -> [{step, toName}]
    for (const s of this.steps) {
      const from = s.source.name;
      if (!adj.has(from)) adj.set(from, []);
      adj.get(from).push({ step: s, to: s.target.name });
    }

    const results = [];
    const visited = new Set();

    const dfs = (nodeName, path) => {
      if (nodeName === endName) {
        results.push(path.slice());
        return;
      }
      if (path.length >= maxDepth) return; // 深度上限，防环爆炸
      if (visited.has(nodeName)) return;
      visited.add(nodeName);
      const edges = adj.get(nodeName) || [];
      for (const e of edges) {
        path.push(e.step);
        dfs(e.to, path);
        path.pop();
      }
      visited.delete(nodeName);
    };

    dfs(startName, []);
    return results;
  }

  // 检测"自环"态射：起点 == 终点，代表"绕一圈又回到原点"的浪费（如等待、返工）
  detectSelfLoops() {
    const loops = [];
    for (const s of this.steps) {
      if (s.source.name === s.target.name) {
        loops.push({
          name: s.name,
          node: s.source.name,
          time: s.data.time,
          cost: s.data.cost,
          valueAdded: s.data.valueAdded,
        });
      }
    }
    return loops;
  }

  // 把一条路径（Step 数组）组合成一个总态射
  composePath(path) {
    if (path.length === 0) return null;
    let acc = path[0];
    for (let i = 1; i < path.length; i++) {
      acc = path[i].compose(acc);
    }
    return acc;
  }

  // 汇总一条路径的关键指标
  summarizePath(path) {
    let time = 0, cost = 0;
    let vaTime = 0, nvaTime = 0;
    const steps = path.map((s) => ({
      name: s.name,
      time: s.data.time,
      cost: s.data.cost,
      valueAdded: s.data.valueAdded,
      type: s.data.type,
    }));
    for (const s of path) {
      time += s.data.time;
      cost += s.data.cost;
      if (s.data.valueAdded) vaTime += s.data.time;
      else nvaTime += s.data.time;
    }
    return {
      steps,
      time,
      cost,
      vaTime,
      nvaTime,
      // 增值比：增值时间 / 总时间，是精益最核心的浪费指标
      vaRatio: time > 0 ? vaTime / time : 0,
    };
  }

  // ---------------- 浪费检测 ----------------

  /**
   * 浪费检测：等价性检查。
   *
   * 对每一对 (起点, 终点)，找出所有路径。这些路径在"理想"情况下应该等价
   * （结果状态一致）。若存在两条路径，一条是"标准/增值"路径，另一条是
   * 绕远/冗余路径（耗时更长、或含非增值步骤），则那条冗余路径就是浪费。
   *
   * 这里用增值比作为等价性判据的代理指标：
   *   增值比最低的那条路径 = 浪费最严重的路径。
   */
  detectWaste() {
    const wastes = [];
    const checked = new Set();

    // 对每个可能的起点做 BFS 找终点，找出存在多条路径的节点对
    const starts = this.steps.map((s) => s.source.name);
    const uniqueStarts = [...new Set(starts)];

    for (const startName of uniqueStarts) {
      // 找出从这个起点可达的所有终点
      const reachable = new Set();
      const queue = [startName];
      while (queue.length) {
        const cur = queue.shift();
        for (const s of this.steps) {
          if (s.source.name === cur && !reachable.has(s.target.name)) {
            reachable.add(s.target.name);
            queue.push(s.target.name);
          }
        }
      }

      for (const endName of reachable) {
        if (startName === endName) continue;
        const key = `${startName}->${endName}`;
        if (checked.has(key)) continue;
        checked.add(key);

        const paths = this.findAllPaths(startName, endName);
        if (paths.length < 2) continue; // 只有一条路径，无等价性可言

        const summaries = paths.map((p) => this.summarizePath(p));
        summaries.sort((a, b) => a.time - b.time); // 按耗时升序
        const best = summaries[0];
        const worst = summaries[summaries.length - 1];

        // 最差路径相对最优路径多出来的时间/成本，就是浪费
        if (worst.time > best.time || worst.vaRatio < best.vaRatio) {
          wastes.push({
            from: startName,
            to: endName,
            pathCount: paths.length,
            bestPath: best,
            worstPath: worst,
            extraTime: worst.time - best.time,
            extraCost: worst.cost - best.cost,
            // 定位：最差路径里那些非增值步骤
            wasteSteps: worst.steps.filter((s) => !s.valueAdded),
          });
        }
      }
    }

    // 全局非增值步骤统计（即使没有多条路径，非增值步骤本身就是浪费）
    const nvaSteps = this.steps.filter((s) => !s.data.valueAdded);

    // 自环浪费：绕一圈回到同一节点的非增值步骤（等待、返工、搬运往返）
    const selfLoops = this.detectSelfLoops().filter((l) => !l.valueAdded);

    return { wastes, nvaSteps, selfLoops };
  }

  // 价值流整体指标
  metrics() {
    let totalTime = 0, totalCost = 0, vaTime = 0, nvaTime = 0;
    for (const s of this.steps) {
      totalTime += s.data.time;
      totalCost += s.data.cost;
      if (s.data.valueAdded) vaTime += s.data.time;
      else nvaTime += s.data.time;
    }
    return {
      stepCount: this.steps.length,
      nodeCount: this.nodes.length,
      totalTime,
      totalCost,
      vaTime,
      nvaTime,
      vaRatio: totalTime > 0 ? vaTime / totalTime : 0,
    };
  }
}

// ---------------- 自然变换：改善前后对比 ----------------

/**
 * 精益的"改善"在范畴学里 = 从旧价值流到新价值流的一个自然变换。
 * 这里比较两个价值流范畴，按步骤名对齐，算出每一步省了多少时间/成本。
 */
function compareValueStreams(before, after) {
  const beforeMetrics = before.metrics();
  const afterMetrics = after.metrics();

  const stepDiffs = [];
  const beforeSteps = new Map(before.steps.map((s) => [s.name, s]));
  const afterSteps = new Map(after.steps.map((s) => [s.name, s]));

  for (const [name, bStep] of beforeSteps) {
    const aStep = afterSteps.get(name);
    if (aStep) {
      const timeDelta = bStep.data.time - aStep.data.time;
      const costDelta = bStep.data.cost - aStep.data.cost;
      if (timeDelta !== 0 || costDelta !== 0) {
        stepDiffs.push({
          name,
          beforeTime: bStep.data.time,
          afterTime: aStep.data.time,
          timeSaved: timeDelta,
          costSaved: costDelta,
          beforeValueAdded: bStep.data.valueAdded,
          afterValueAdded: aStep.data.valueAdded,
        });
      }
    }
  }

  // 被删掉的步骤（改善后消失）
  const removedSteps = [];
  for (const [name, bStep] of beforeSteps) {
    if (!afterSteps.has(name)) {
      removedSteps.push({ name, time: bStep.data.time, cost: bStep.data.cost });
    }
  }

  // 新增的步骤
  const addedSteps = [];
  for (const [name, aStep] of afterSteps) {
    if (!beforeSteps.has(name)) {
      addedSteps.push({ name, time: aStep.data.time, cost: aStep.data.cost });
    }
  }

  return {
    before: beforeMetrics,
    after: afterMetrics,
    timeSaved: beforeMetrics.totalTime - afterMetrics.totalTime,
    costSaved: beforeMetrics.totalCost - afterMetrics.totalCost,
    vaRatioImproved:
      afterMetrics.vaRatio - beforeMetrics.vaRatio,
    stepDiffs,
    removedSteps,
    addedSteps,
  };
}

globalThis.Node = Node;
globalThis.Step = Step;
globalThis.ValueStreamCategory = ValueStreamCategory;
globalThis.compareValueStreams = compareValueStreams;
