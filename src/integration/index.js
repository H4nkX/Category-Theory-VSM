// 范畴学与VSM的集成模块
class CategoryVSMIntegration {
  constructor(category, vsm) {
    this.category = category;
    this.vsm = vsm;
    this.initializeIntegration();
  }

  // 初始化集成，创建必要的对象和态射
  initializeIntegration() {
    // 创建文本对象
    this.textObject = this.category.addObject({ name: 'Text' });
    // 创建向量对象
    this.vectorObject = this.category.addObject({ name: 'Vector' });
    // 创建相似度对象
    this.similarityObject = this.category.addObject({ name: 'Similarity' });

    // 创建从文本到向量的态射
    this.textToVectorMorphism = this.category.addMorphism(
      this.textObject,
      this.vectorObject,
      'textToVector',
      (text) => {
        const words = text.toLowerCase().split(/\s+/);
        const vector = {};
        for (const word of words) {
          const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '');
          if (cleanWord) {
            vector[cleanWord] = (vector[cleanWord] || 0) + 1;
          }
        }
        return vector;
      }
    );

    // 创建从向量到相似度的态射
    this.vectorToSimilarityMorphism = this.category.addMorphism(
      this.vectorObject,
      this.similarityObject,
      'vectorToSimilarity',
      (vectors) => {
        const [vec1, vec2] = vectors;
        return this.vsm.cosineSimilarity(vec1, vec2);
      }
    );
  }

  // 添加文档到VSM并在范畴中注册
  addDocument(id, text) {
    const vector = this.textToVectorMorphism.func(text);
    this.vsm.addVector(id, vector);
    return vector;
  }

  // 计算两个文档的相似度
  calculateSimilarity(doc1, doc2) {
    const vec1 = this.vsm.vectors.get(doc1);
    const vec2 = this.vsm.vectors.get(doc2);
    
    if (!vec1 || !vec2) {
      throw new Error('One or both documents not found');
    }
    
    return this.vectorToSimilarityMorphism.func([vec1, vec2]);
  }

  // 查找与查询文本最相似的文档
  findSimilarDocuments(queryText, topK = 5) {
    const queryVector = this.textToVectorMorphism.func(queryText);
    return this.vsm.findMostSimilar(queryVector, topK);
  }

  // 获取范畴中的所有对象
  getCategoryObjects() {
    return this.category.objects;
  }

  // 获取范畴中的所有态射
  getCategoryMorphisms() {
    return this.category.morphisms;
  }

  // 组合态射示例
  composeMorphisms() {
    // 示例：文本 -> 向量 -> 相似度
    // 注意：这里只是示例，实际使用需要根据具体情况调整
    const text1 = "This is a test document";
    const text2 = "This is another test document";
    
    const vec1 = this.textToVectorMorphism.func(text1);
    const vec2 = this.textToVectorMorphism.func(text2);
    
    const similarity = this.vectorToSimilarityMorphism.func([vec1, vec2]);
    
    return similarity;
  }
}

module.exports = {
  CategoryVSMIntegration
};
