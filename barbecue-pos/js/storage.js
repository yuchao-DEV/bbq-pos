/**
 * LocalStorage 读写封装
 */
const Storage = {
  ORDERS_KEY: 'bbq_orders',
  PRINTER_KEY: 'bbq_last_printer',

  /** 获取所有订单 */
  getOrders() {
    try {
      const data = localStorage.getItem(this.ORDERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('读取订单失败', e);
      return [];
    }
  },

  /** 保存所有订单 */
  saveOrders(orders) {
    try {
      localStorage.setItem(this.ORDERS_KEY, JSON.stringify(orders));
      return true;
    } catch (e) {
      console.error('保存订单失败，存储可能已满', e);
      return false;
    }
  },

  /** 添加单个订单 */
  addOrder(order) {
    const orders = this.getOrders();
    orders.unshift(order);
    return this.saveOrders(orders);
  },

  /** 更新单个订单 */
  updateOrder(orderId, updates) {
    const orders = this.getOrders();
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return false;
    orders[idx] = { ...orders[idx], ...updates };
    return this.saveOrders(orders);
  },

  /** 获取单个订单 */
  getOrder(orderId) {
    const orders = this.getOrders();
    return orders.find(o => o.id === orderId) || null;
  },

  /** 保存上次连接的打印机 ID */
  savePrinterId(deviceId) {
    try {
      localStorage.setItem(this.PRINTER_KEY, deviceId);
    } catch (e) {
      console.error('保存打印机ID失败', e);
    }
  },

  /** 获取上次连接的打印机 ID */
  getPrinterId() {
    try {
      return localStorage.getItem(this.PRINTER_KEY) || null;
    } catch (e) {
      return null;
    }
  }
};