// 范畴学核心概念实现
class Category {
  constructor(name) {
    this.name = name;
    this.objects = [];
    this.morphisms = [];
  }

  addObject(obj) {
    this.objects.push(obj);
    return obj;
  }

  addMorphism(source, target, name, func) {
    const morphism = {
      name,
      source,
      target,
      func
    };
    this.morphisms.push(morphism);
    return morphism;
  }

  composeMorphisms(m1, m2) {
    if (m1.target !== m2.source) {
      throw new Error('Morphisms cannot be composed: target of first does not match source of second');
    }

    return {
      name: `${m1.name} ∘ ${m2.name}`,
      source: m2.source,
      target: m1.target,
      func: (x) => m1.func(m2.func(x))
    };
  }
}

class Object {
  constructor(name) {
    this.name = name;
  }
}

class Morphism {
  constructor(name, source, target, func) {
    this.name = name;
    this.source = source;
    this.target = target;
    this.func = func;
  }
}

module.exports = {
  Category,
  Object,
  Morphism
};
