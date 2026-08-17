window.UTIL = {
  uid(prefix) {
    return prefix + Date.now() + Math.random().toString(36).slice(2, 6);
  },

  plural(n, word) {
    return word + (n === 1 ? "" : "s");
  },

  byId(arr) {
    return (id) => (typeof arr === "function" ? arr() : arr).find(x => x.id === id);
  },

  placePhrase(loc, fallback) {
    return loc ? "the " + loc : fallback;
  },

  reliabilityByValue(gap, rumor) {
    const byValue = {};
    rumor.claims.filter(c => c.gap === gap && c.collected && !c.noise)
      .forEach(c => { byValue[c.value] = (byValue[c.value] || 0) + c.reliability; });
    return byValue;
  }
};
