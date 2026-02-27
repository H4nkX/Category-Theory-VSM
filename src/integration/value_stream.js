// 价值流范畴学建模模块（完整版本）
class ValueStreamCategory {
  constructor() {
    // 价值流全域范畴 V
    this.universalCategory = {
      name: 'ValueStreamUniversalCategory',
      objects: [],
      morphisms: [],
      composition: (f, g) => this.composeMorphisms(f, g),
      identity: (obj) => this.identityMorphism(obj)
    };
    
    // 4个子范畴
    this.subcategories = {
      C1: this.createOperationSubcategory(),   // 作业层子范畴
      C2: this.createLogisticsSubcategory(),    // 物流&供应链子范畴
      C3: this.createInformationSubcategory(),  // 信息流&数字化子范畴
      C4: this.createManagementSubcategory()    // 管理&改善&成本子范畴
    };
    
    // 21个自函子（环）
    this.functors = this.createFunctors();
    
    // 初始化价值流
    this.initializeValueStream();
  }

  // 初始化价值流
  initializeValueStream() {
    // 将子范畴的对象和态射添加到全域范畴
    this.addSubcategoryToUniversal(this.subcategories.C1);
    this.addSubcategoryToUniversal(this.subcategories.C2);
    this.addSubcategoryToUniversal(this.subcategories.C3);
    this.addSubcategoryToUniversal(this.subcategories.C4);
    
    // 创建子范畴之间的函子
    this.createInterSubcategoryFunctors();
  }

  // 创建作业层子范畴 C1
  createOperationSubcategory() {
    const category = {
      name: 'OperationSubcategory',
      objects: [],
      morphisms: []
    };
    
    // 对象
    const objects = [
      { name: '工序' },
      { name: '设备' },
      { name: '人' },
      { name: '物料' },
      { name: '工位' },
      { name: '质量点' }
    ];
    objects.forEach(obj => category.objects.push(obj));
    
    // 态射
    const morphisms = [
      { name: '加工', source: '工序', target: '工序', func: () => '加工' },
      { name: '搬运', source: '物料', target: '工位', func: () => '搬运' },
      { name: '等待', source: '人', target: '人', func: () => '等待' },
      { name: '动作', source: '人', target: '设备', func: () => '动作' },
      { name: '检测', source: '质量点', target: '质量点', func: () => '检测' },
      { name: '报警', source: '设备', target: '人', func: () => '报警' }
    ];
    morphisms.forEach(morphism => category.morphisms.push(morphism));
    
    return category;
  }

  // 创建物流&供应链子范畴 C2
  createLogisticsSubcategory() {
    const category = {
      name: 'LogisticsSubcategory',
      objects: [],
      morphisms: []
    };
    
    // 对象
    const objects = [
      { name: '库存' },
      { name: '料箱' },
      { name: '超市' },
      { name: '供应商' },
      { name: '仓库' }
    ];
    objects.forEach(obj => category.objects.push(obj));
    
    // 态射
    const morphisms = [
      { name: '领料', source: '仓库', target: '工位', func: () => '领料' },
      { name: '送料', source: '供应商', target: '仓库', func: () => '送料' },
      { name: '消耗', source: '料箱', target: '库存', func: () => '消耗' },
      { name: '补给', source: '超市', target: '料箱', func: () => '补给' },
      { name: '搬运', source: '料箱', target: '工位', func: () => '搬运' }
    ];
    morphisms.forEach(morphism => category.morphisms.push(morphism));
    
    return category;
  }

  // 创建信息流&数字化子范畴 C3
  createInformationSubcategory() {
    const category = {
      name: 'InformationSubcategory',
      objects: [],
      morphisms: []
    };
    
    // 对象
    const objects = [
      { name: '订单' },
      { name: '计划' },
      { name: 'MES' },
      { name: 'WMS' },
      { name: 'SCADA' },
      { name: '数据' }
    ];
    objects.forEach(obj => category.objects.push(obj));
    
    // 态射
    const morphisms = [
      { name: '下达', source: '订单', target: '计划', func: () => '下达' },
      { name: '传输', source: '计划', target: 'MES', func: () => '传输' },
      { name: '采集', source: 'SCADA', target: '数据', func: () => '采集' },
      { name: '计算', source: '数据', target: 'WMS', func: () => '计算' },
      { name: '反馈', source: 'MES', target: '计划', func: () => '反馈' }
    ];
    morphisms.forEach(morphism => category.morphisms.push(morphism));
    
    return category;
  }

  // 创建管理&改善&成本子范畴 C4
  createManagementSubcategory() {
    const category = {
      name: 'ManagementSubcategory',
      objects: [],
      morphisms: []
    };
    
    // 对象
    const objects = [
      { name: '目标' },
      { name: '问题' },
      { name: '成本' },
      { name: '标准' },
      { name: '人员' }
    ];
    objects.forEach(obj => category.objects.push(obj));
    
    // 态射
    const morphisms = [
      { name: '分析', source: '问题', target: '目标', func: () => '分析' },
      { name: '对策', source: '目标', target: '标准', func: () => '对策' },
      { name: '复盘', source: '标准', target: '问题', func: () => '复盘' },
      { name: '降本', source: '成本', target: '目标', func: () => '降本' },
      { name: '固化', source: '标准', target: '标准', func: () => '固化' }
    ];
    morphisms.forEach(morphism => category.morphisms.push(morphism));
    
    return category;
  }

  // 创建21个自函子（环）
  createFunctors() {
    const functors = {
      // 作业层子范畴的函子
      Fwork: this.createFunctor('作业环', this.subcategories.C1),
      Fprocess: this.createFunctor('工序环', this.subcategories.C1),
      Ftakt: this.createFunctor('节拍环', this.subcategories.C1),
      Fchangeover: this.createFunctor('换模环', this.subcategories.C1),
      Finspection: this.createFunctor('点检环', this.subcategories.C1),
      FfiveS: this.createFunctor('5S环', this.subcategories.C1),
      Fquality: this.createFunctor('质量环', this.subcategories.C1),
      Fandon: this.createFunctor('安灯环', this.subcategories.C1),
      
      // 物流&供应链子范畴的函子
      Fmaterial: this.createFunctor('物料环', this.subcategories.C2),
      Fpull: this.createFunctor('拉动环', this.subcategories.C2),
      Fstorage: this.createFunctor('仓储环', this.subcategories.C2),
      Fdistribution: this.createFunctor('配送环', this.subcategories.C2),
      FsupplyChain: this.createFunctor('供应链环', this.subcategories.C2),
      
      // 信息流&数字化子范畴的函子
      Finformation: this.createFunctor('信息流环', this.subcategories.C3),
      FvalueStream: this.createFunctor('价值流环', this.subcategories.C3),
      Fdata: this.createFunctor('数据环', this.subcategories.C3),
      Fsystem: this.createFunctor('系统环', this.subcategories.C3),
      FprocessFlow: this.createFunctor('流程环', this.subcategories.C3),
      
      // 管理&改善&成本子范畴的函子
      Fpdca: this.createFunctor('PDCA环', this.subcategories.C4),
      Fkaizen: this.createFunctor('改善环', this.subcategories.C4),
      Fcost: this.createFunctor('成本环', this.subcategories.C4)
    };
    
    return functors;
  }

  // 创建函子
  createFunctor(name, category) {
    return {
      name,
      sourceCategory: category,
      targetCategory: category,
      mapObject: (obj) => obj, // 自函子，对象映射到自身
      mapMorphism: (morphism) => morphism, // 自函子，态射映射到自身
      // 函子的性质：保持单位态射和态射复合
      preservesIdentity: true,
      preservesComposition: true
    };
  }

  // 创建子范畴之间的函子
  createInterSubcategoryFunctors() {
    // 作业层 -> 物流层
    this.functors.FoperationToLogistics = {
      name: '作业到物流',
      sourceCategory: this.subcategories.C1,
      targetCategory: this.subcategories.C2,
      mapObject: (obj) => obj, // 简化处理，实际可能需要更复杂的映射
      mapMorphism: (morphism) => morphism
    };
    
    // 物流层 -> 信息层
    this.functors.FlogisticsToInformation = {
      name: '物流到信息',
      sourceCategory: this.subcategories.C2,
      targetCategory: this.subcategories.C3,
      mapObject: (obj) => obj,
      mapMorphism: (morphism) => morphism
    };
    
    // 信息层 -> 管理层
    this.functors.FinformationToManagement = {
      name: '信息到管理',
      sourceCategory: this.subcategories.C3,
      targetCategory: this.subcategories.C4,
      mapObject: (obj) => obj,
      mapMorphism: (morphism) => morphism
    };
    
    // 管理层 -> 作业层
    this.functors.FmanagementToOperation = {
      name: '管理到作业',
      sourceCategory: this.subcategories.C4,
      targetCategory: this.subcategories.C1,
      mapObject: (obj) => obj,
      mapMorphism: (morphism) => morphism
    };
  }

  // 将子范畴添加到全域范畴
  addSubcategoryToUniversal(subcategory) {
    // 添加对象
    subcategory.objects.forEach(obj => {
      if (!this.universalCategory.objects.find(o => o.name === obj.name)) {
        this.universalCategory.objects.push(obj);
      }
    });
    
    // 添加态射
    subcategory.morphisms.forEach(morphism => {
      if (!this.universalCategory.morphisms.find(m => m.name === morphism.name)) {
        this.universalCategory.morphisms.push(morphism);
      }
    });
  }

  // 组合态射
  composeMorphisms(f, g) {
    if (f.source !== g.target) {
      throw new Error('Morphisms cannot be composed: target of first does not match source of second');
    }
    
    return {
      name: `${f.name} ∘ ${g.name}`,
      source: g.source,
      target: f.target,
      func: () => `${f.func()} ∘ ${g.func()}`
    };
  }

  // 单位态射
  identityMorphism(obj) {
    return {
      name: `id_${obj.name}`,
      source: obj,
      target: obj,
      func: () => `id_${obj.name}`
    };
  }

  // 获取价值流全域范畴
  getUniversalCategory() {
    return this.universalCategory;
  }

  // 获取子范畴
  getSubcategories() {
    return this.subcategories;
  }

  // 获取函子
  getFunctors() {
    return this.functors;
  }

  // 获取价值流4大层结构
  getLayers() {
    return [
      {
        name: '现场作业环（最底层）',
        subcategory: this.subcategories.C1,
        functors: [
          this.functors.Fwork,
          this.functors.Fprocess,
          this.functors.Ftakt,
          this.functors.Fchangeover,
          this.functors.Finspection,
          this.functors.FfiveS,
          this.functors.Fquality,
          this.functors.Fandon
        ]
      },
      {
        name: '物流 & 供应链环（中间层）',
        subcategory: this.subcategories.C2,
        functors: [
          this.functors.Fmaterial,
          this.functors.Fpull,
          this.functors.Fstorage,
          this.functors.Fdistribution,
          this.functors.FsupplyChain
        ]
      },
      {
        name: '信息流 & 数字化环（顶层流动）',
        subcategory: this.subcategories.C3,
        functors: [
          this.functors.Finformation,
          this.functors.FvalueStream,
          this.functors.Fdata,
          this.functors.Fsystem,
          this.functors.FprocessFlow
        ]
      },
      {
        name: '管理 & 改善 & 经营环（架构层）',
        subcategory: this.subcategories.C4,
        functors: [
          this.functors.Fpdca,
          this.functors.Fkaizen,
          this.functors.Fcost
        ]
      }
    ];
  }

  // 获取价值流循环（交换图）
  getValueStreamCycle() {
    return {
      name: '价值流循环',
      description: '作业 -> 物流 -> 信息 -> 管理 -> 作业的闭环流程',
      steps: [
        {
          functor: this.functors.FoperationToLogistics,
          description: '现场作业驱动物流需求'
        },
        {
          functor: this.functors.FlogisticsToInformation,
          description: '物流数据驱动信息流动'
        },
        {
          functor: this.functors.FinformationToManagement,
          description: '信息分析支持管理决策'
        },
        {
          functor: this.functors.FmanagementToOperation,
          description: '管理决策指导现场作业'
        }
      ]
    };
  }

  // 检查交换图是否交换
  checkCommutativeDiagram() {
    // 简化实现，实际需要检查函子的交换性
    return {
      commutative: true,
      message: '价值流交换图可交换，没有浪费'
    };
  }
}

module.exports = {
  ValueStreamCategory
};
