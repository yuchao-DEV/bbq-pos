/**
 * 购物车逻辑
 */
const Cart = {
  items: [],

  /** 添加菜品到购物车 */
  addItem(menuItem, spice, quantity, category) {
    // 生成唯一 cart key: menuId + spice
    const cartKey = spice ? `${menuItem.id}_${spice}` : menuItem.id;
    const existing = this.items.find(i => i.cartKey === cartKey);

    if (existing) {
      existing.quantity += quantity;
      existing.subtotal = existing.quantity * existing.unitPrice;
    } else {
      this.items.push({
        cartKey,
        menuId: menuItem.id,
        name: menuItem.name,
        spice: spice || '',
        quantity: quantity,
        unitPrice: menuItem.price,
        subtotal: menuItem.price * quantity,
        category: category || 'single'
      });
    }
  },

  /** 添加套餐到购物车 */
  addCombo(combo, quantity) {
    const cartKey = combo.id;
    const existing = this.items.find(i => i.cartKey === cartKey);

    if (existing) {
      existing.quantity += quantity;
      existing.subtotal = existing.quantity * existing.unitPrice;
    } else {
      this.items.push({
        cartKey,
        menuId: combo.id,
        name: combo.name,
        spice: '',
        quantity: quantity,
        unitPrice: combo.price,
        subtotal: combo.price * quantity,
        category: 'combo',
        comboItems: combo.items
      });
    }
  },

  /** 更新数量 */
  updateQuantity(cartKey, quantity) {
    const item = this.items.find(i => i.cartKey === cartKey);
    if (!item) return;
    if (quantity <= 0) {
      this.removeItem(cartKey);
      return;
    }
    item.quantity = quantity;
    item.subtotal = item.quantity * item.unitPrice;
  },

  /** 移除菜品 */
  removeItem(cartKey) {
    this.items = this.items.filter(i => i.cartKey !== cartKey);
  },

  /** 清空购物车 */
  clear() {
    this.items = [];
  },

  /** 获取总数量 */
  getTotalCount() {
    return this.items.reduce((sum, i) => sum + i.quantity, 0);
  },

  /** 获取总金额 */
  getTotalPrice() {
    return this.items.reduce((sum, i) => sum + i.subtotal, 0);
  },

  /** 获取购物车列表 */
  getItems() {
    return [...this.items];
  },

  /** 是否为空 */
  isEmpty() {
    return this.items.length === 0;
  }
};