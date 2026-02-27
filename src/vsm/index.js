// 向量空间模型(VSM)核心实现
class VectorSpaceModel {
  constructor() {
    this.vectors = new Map();
    this.terms = new Set();
  }

  // 添加文档向量
  addVector(id, vector) {
    this.vectors.set(id, vector);
    // 更新词汇表
    Object.keys(vector).forEach(term => this.terms.add(term));
    return vector;
  }

  // 计算两个向量的余弦相似度
  cosineSimilarity(vec1, vec2) {
    const dotProduct = this.calculateDotProduct(vec1, vec2);
    const magnitude1 = this.calculateMagnitude(vec1);
    const magnitude2 = this.calculateMagnitude(vec2);
    
    if (magnitude1 === 0 || magnitude2 === 0) {
      return 0;
    }
    
    return dotProduct / (magnitude1 * magnitude2);
  }

  // 计算点积
  calculateDotProduct(vec1, vec2) {
    let product = 0;
    const commonTerms = Object.keys(vec1).filter(term => term in vec2);
    
    for (const term of commonTerms) {
      product += vec1[term] * vec2[term];
    }
    
    return product;
  }

  // 计算向量的模长
  calculateMagnitude(vec) {
    let sumOfSquares = 0;
    
    for (const value of Object.values(vec)) {
      sumOfSquares += value * value;
    }
    
    return Math.sqrt(sumOfSquares);
  }

  // 查找与查询向量最相似的文档
  findMostSimilar(queryVector, topK = 5) {
    const similarities = [];
    
    for (const [id, vector] of this.vectors.entries()) {
      const similarity = this.cosineSimilarity(queryVector, vector);
      similarities.push({ id, similarity });
    }
    
    // 按相似度降序排序
    similarities.sort((a, b) => b.similarity - a.similarity);
    
    return similarities.slice(0, topK);
  }

  // 获取所有文档的向量
  getAllVectors() {
    return Object.fromEntries(this.vectors);
  }

  // 获取词汇表
  getTerms() {
    return Array.from(this.terms);
  }
}

// 工具函数：从文本生成向量
function textToVector(text) {
  const vector = {};
  const words = text.toLowerCase().split(/\s+/);
  
  for (const word of words) {
    const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '');
    if (cleanWord) {
      vector[cleanWord] = (vector[cleanWord] || 0) + 1;
    }
  }
  
  return vector;
}

module.exports = {
  VectorSpaceModel,
  textToVector
};
