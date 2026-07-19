/**
 * 烧烤店点单收银系统 - 主应用逻辑
 */
const App = {
  currentTab: 'combo',       // 'combo' | 'single'
  currentSingleSub: 'meat',  // 'meat' | 'vegetable' | 'staple' | 'drink'
  currentOrderId: null,      // 当前正在结账的订单ID

  /** 初始化 */
  init() {
    this._bindEvents();
    this._renderMenu();
    this._updateBottomBar();
    this._updatePrinterStatus();
    this._setupPrinterDisconnect();
    this._checkUnpaidOrders();
  },

  /* ========== 事件绑定 ========== */
  _bindEvents() {
    // 主标签切换
    document.getElementById('tab-combo').addEventListener('click', () => this._switchTab('combo'));
    document.getElementById('tab-single').addEventListener('click', () => this._switchTab('single'));

    // 子标签切换
    document.querySelectorAll('.sub-tab').forEach(el => {
      el.addEventListener('click', () => {
        this.currentSingleSub = el.dataset.sub;
        this._renderSingleSubTabs();
        this._renderMenuItems();
      });
    });

    // 购物车按钮
    document.getElementById('btn-cart').addEventListener('click', () => this._toggleCart());

    // 下单打印按钮
    document.getElementById('btn-order').addEventListener('click', () => this._placeOrder());

    // 清空购物车
    document.getElementById('btn-clear-cart').addEventListener('click', () => {
      Cart.clear();
      this._renderCart();
      this._updateBottomBar();
      this._toggleCart();
    });

    // 关闭购物车
    document.getElementById('btn-close-cart').addEventListener('click', () => this._toggleCart());

    // 购物车面板内的下单按钮
    document.getElementById('btn-cart-order').addEventListener('click', () => {
      this._toggleCart();
      this._placeOrder();
    });

    // 连接打印机
    document.getElementById('btn-connect-printer').addEventListener('click', () => this._connectPrinter());

    // 断开打印机
    document.getElementById('btn-disconnect-printer').addEventListener('click', () => this._disconnectPrinter());

    // 关闭弹窗
    document.getElementById('modal-close').addEventListener('click', () => this._closeModal());
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this._closeModal();
    });

    // 加入购物车
    document.getElementById('btn-add-to-cart').addEventListener('click', () => this._addToCart());

    // 数量增减
    document.getElementById('qty-minus').addEventListener('click', () => this._changeQty(-1));
    document.getElementById('qty-plus').addEventListener('click', () => this._changeQty(1));

    // 关闭结账面板
    document.getElementById('btn-close-checkout').addEventListener('click', () => this._closeCheckout());

    // 结账确认
    document.getElementById('btn-confirm-payment').addEventListener('click', () => this._confirmPayment());

    // 关闭 Toast
    document.getElementById('toast-close').addEventListener('click', () => this._hideToast());

    // 未结账提示条的查看按钮
    document.getElementById('btn-view-unpaid').addEventListener('click', () => {
      window.location.href = 'history.html';
    });
  },

  /* ========== 标签切换 ========== */
  _switchTab(tab) {
    this.currentTab = tab;
    document.getElementById('tab-combo').classList.toggle('active', tab === 'combo');
    document.getElementById('tab-single').classList.toggle('active', tab === 'single');

    const subTabs = document.getElementById('sub-tabs');
    if (tab === 'single') {
      subTabs.classList.remove('hidden');
      this._renderSingleSubTabs();
    } else {
      subTabs.classList.add('hidden');
    }

    this._renderMenuItems();
  },

  _renderSingleSubTabs() {
    const container = document.getElementById('sub-tabs');
    const categories = Object.entries(MENU.singleCategories);
    container.innerHTML = categories.map(([key, label]) => `
      <button class="sub-tab ${this.currentSingleSub === key ? 'active' : ''}" data-sub="${key}">
        ${label}
      </button>
    `).join('');

    // 重新绑定事件
    container.querySelectorAll('.sub-tab').forEach(el => {
      el.addEventListener('click', () => {
        this.currentSingleSub = el.dataset.sub;
        this._renderSingleSubTabs();
        this._renderMenuItems();
      });
    });
  },

  /* ========== 菜单渲染 ========== */
  _renderMenu() {
    this._renderMenuItems();
  },

  _renderMenuItems() {
    const container = document.getElementById('menu-items');
    let items = [];

    if (this.currentTab === 'combo') {
      items = MENU.combos;
      container.innerHTML = items.map(item => this._renderComboCard(item)).join('');
    } else {
      items = MENU.singles[this.currentSingleSub] || [];
      container.innerHTML = items.map(item => this._renderSingleCard(item)).join('');
    }

    // 绑定点击事件
    container.querySelectorAll('.menu-card').forEach(card => {
      card.addEventListener('click', () => {
        const itemId = card.dataset.id;
        const category = card.dataset.category;
        this._openItemModal(itemId, category);
      });
    });
  },

  _renderComboCard(item) {
    const itemsPreview = item.items.slice(0, 3).join('、') + (item.items.length > 3 ? '...' : '');
    return `
      <div class="menu-card combo-card" data-id="${item.id}" data-category="combo">
        <div class="menu-card-left">
          <div class="menu-card-badge">套餐</div>
          <div class="menu-card-name">${item.name}</div>
          <div class="menu-card-desc">${itemsPreview}</div>
        </div>
        <div class="menu-card-price">¥${item.price}</div>
      </div>
    `;
  },

  _renderSingleCard(item) {
    return `
      <div class="menu-card" data-id="${item.id}" data-category="${this.currentSingleSub}">
        <div class="menu-card-left">
          <div class="menu-card-name">${item.name}</div>
        </div>
        <div class="menu-card-price">¥${item.price}<span class="menu-card-unit">/${item.unit || ''}</span></div>
      </div>
    `;
  },

  /* ========== 菜品弹窗 ========== */
  _openItemModal(itemId, category) {
    let item;
    this._modalCategory = category;

    if (category === 'combo') {
      item = MENU.combos.find(c => c.id === itemId);
    } else {
      item = MENU.singles[category]?.find(i => i.id === itemId);
    }

    if (!item) return;

    this._modalItem = item;
    this._modalQty = 1;
    this._modalSpice = item.spicy ? MENU.spiceLevels[1] : '';

    // 渲染弹窗内容
    document.getElementById('modal-title').textContent = item.name;

    // 辣度选择
    const spiceSection = document.getElementById('modal-spice-section');
    const spiceOptions = document.getElementById('modal-spice-options');
    if (item.spicy) {
      spiceSection.classList.remove('hidden');
      spiceOptions.innerHTML = MENU.spiceLevels.map((level, idx) => `
        <button class="spice-btn ${idx === 1 ? 'active' : ''}" data-spice="${level}">
          ${level}
        </button>
      `).join('');

      spiceOptions.querySelectorAll('.spice-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          spiceOptions.querySelectorAll('.spice-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this._modalSpice = btn.dataset.spice;
        });
      });
    } else {
      spiceSection.classList.add('hidden');
    }

    // 套餐内容展示
    const comboInfo = document.getElementById('modal-combo-info');
    if (category === 'combo' && item.items) {
      comboInfo.classList.remove('hidden');
      document.getElementById('modal-combo-items').textContent = item.items.join('、');
    } else {
      comboInfo.classList.add('hidden');
    }

    // 数量
    document.getElementById('qty-value').textContent = this._modalQty;

    // 显示弹窗
    document.getElementById('modal-overlay').classList.add('show');
    document.getElementById('item-modal').classList.add('show');
  },

  _closeModal() {
    document.getElementById('modal-overlay').classList.remove('show');
    document.getElementById('item-modal').classList.remove('show');
  },

  _changeQty(delta) {
    this._modalQty = Math.max(1, this._modalQty + delta);
    document.getElementById('qty-value').textContent = this._modalQty;
  },

  _addToCart() {
    const item = this._modalItem;
    const category = this._modalCategory;

    if (category === 'combo') {
      Cart.addCombo(item, this._modalQty);
    } else {
      Cart.addItem(item, this._modalSpice, this._modalQty, category);
    }

    this._closeModal();
    this._updateBottomBar();
    this._showToast(`${item.name} 已加入购物车`);
  },

  /* ========== 购物车面板 ========== */
  _toggleCart() {
    const panel = document.getElementById('cart-panel');
    const overlay = document.getElementById('cart-overlay');
    const isOpen = panel.classList.contains('show');

    if (isOpen) {
      panel.classList.remove('show');
      overlay.classList.remove('show');
    } else {
      this._renderCart();
      panel.classList.add('show');
      overlay.classList.add('show');
    }
  },

  _renderCart() {
    const items = Cart.getItems();
    const list = document.getElementById('cart-items');
    const total = Cart.getTotalPrice();
    const count = Cart.getTotalCount();

    if (items.length === 0) {
      list.innerHTML = '<div class="cart-empty">购物车是空的，请先点选菜品</div>';
    } else {
      list.innerHTML = items.map(item => `
        <div class="cart-item" data-key="${item.cartKey}">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}${item.spice ? `(${item.spice})` : ''}</div>
            <div class="cart-item-price">¥${item.unitPrice} × ${item.quantity}</div>
          </div>
          <div class="cart-item-actions">
            <button class="cart-qty-btn" data-action="minus" data-key="${item.cartKey}">-</button>
            <span class="cart-qty-val">${item.quantity}</span>
            <button class="cart-qty-btn" data-action="plus" data-key="${item.cartKey}">+</button>
            <span class="cart-item-subtotal">¥${item.subtotal}</span>
            <button class="cart-del-btn" data-key="${item.cartKey}">×</button>
          </div>
        </div>
      `).join('');

      // 绑定事件
      list.querySelectorAll('.cart-qty-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const key = btn.dataset.key;
          const item = Cart.items.find(i => i.cartKey === key);
          if (!item) return;
          const delta = btn.dataset.action === 'plus' ? 1 : -1;
          Cart.updateQuantity(key, item.quantity + delta);
          this._renderCart();
          this._updateBottomBar();
        });
      });

      list.querySelectorAll('.cart-del-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          Cart.removeItem(btn.dataset.key);
          this._renderCart();
          this._updateBottomBar();
          if (Cart.isEmpty()) this._toggleCart();
        });
      });
    }

    document.getElementById('cart-total').textContent = `¥${total}`;
    document.getElementById('cart-count').textContent = `${count}件`;
    document.getElementById('btn-cart-order').disabled = items.length === 0;
  },

  /* ========== 底部栏 ========== */
  _updateBottomBar() {
    const count = Cart.getTotalCount();
    const total = Cart.getTotalPrice();
    document.getElementById('bottom-count').textContent = `${count}件`;
    document.getElementById('bottom-total').textContent = `¥${total}`;
    document.getElementById('cart-badge').textContent = count;
    document.getElementById('cart-badge').style.display = count > 0 ? 'flex' : 'none';
    document.getElementById('btn-order').disabled = count === 0;
  },

  /* ========== 下单与打印 ========== */
  async _placeOrder() {
    if (Cart.isEmpty()) {
      this._showToast('请先点选菜品');
      return;
    }

    // 桌号输入
    const table = prompt('请输入桌号（留空默认为"前台"）：', '前台') || '前台';

    // 创建订单对象
    const order = {
      id: 'ord_' + Date.now(),
      table: table,
      items: Cart.getItems().map(i => ({
        menuId: i.menuId,
        name: i.name,
        spice: i.spice,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        subtotal: i.subtotal
      })),
      total: Cart.getTotalPrice(),
      orderTime: new Date().toISOString(),
      status: 'unpaid',
      paymentMethod: '',
      paidTime: ''
    };

    // 尝试蓝牙打印
    let printSuccess = false;
    if (BluetoothPrinter.isConnected) {
      try {
        document.getElementById('btn-order').disabled = true;
        document.getElementById('btn-order').textContent = '打印中...';
        await BluetoothPrinter.print(order);
        printSuccess = true;
        this._showToast('下单成功，小票已打印');
      } catch (e) {
        this._showToast('打印失败: ' + e.message);
        const skipPrint = confirm('打印失败，是否跳过打印直接下单？');
        if (!skipPrint) {
          document.getElementById('btn-order').disabled = false;
          document.getElementById('btn-order').textContent = '下单打印';
          return;
        }
      }
    } else {
      const skipPrint = confirm('打印机未连接，是否跳过打印直接下单？\n\n（可点击顶部"连接打印机"按钮连接设备）');
      if (!skipPrint) return;
    }

    // 保存订单
    const saved = Storage.addOrder(order);
    if (!saved) {
      this._showToast('保存订单失败，请检查存储空间');
      document.getElementById('btn-order').disabled = false;
      document.getElementById('btn-order').textContent = '下单打印';
      return;
    }

    if (!printSuccess && !BluetoothPrinter.isConnected) {
      this._showToast('下单成功（未打印）');
    }

    // 清空购物车
    Cart.clear();
    this._updateBottomBar();
    this._checkUnpaidOrders();

    // 恢复按钮
    document.getElementById('btn-order').disabled = false;
    document.getElementById('btn-order').textContent = '下单打印';
  },

  /* ========== 蓝牙连接 ========== */
  _updatePrinterStatus() {
    const statusEl = document.getElementById('printer-status');
    const connectBtn = document.getElementById('btn-connect-printer');
    const disconnectBtn = document.getElementById('btn-disconnect-printer');

    if (BluetoothPrinter.isConnected) {
      statusEl.textContent = '打印机已连接';
      statusEl.className = 'printer-status connected';
      connectBtn.classList.add('hidden');
      disconnectBtn.classList.remove('hidden');
    } else {
      statusEl.textContent = '打印机未连接';
      statusEl.className = 'printer-status disconnected';
      connectBtn.classList.remove('hidden');
      disconnectBtn.classList.add('hidden');
    }
  },

  _setupPrinterDisconnect() {
    BluetoothPrinter.onDisconnected = () => {
      this._updatePrinterStatus();
      this._showToast('打印机已断开连接');
    };
  },

  async _connectPrinter() {
    if (!BluetoothPrinter.isSupported()) {
      this._showToast('当前浏览器不支持蓝牙，请使用 Chrome 或 Edge');
      return;
    }

    const btn = document.getElementById('btn-connect-printer');
    btn.disabled = true;
    btn.textContent = '连接中...';

    try {
      await BluetoothPrinter.connect();
      this._updatePrinterStatus();
      this._showToast('打印机连接成功');
    } catch (e) {
      this._showToast('连接失败: ' + e.message);
    }

    btn.disabled = false;
    btn.textContent = '连接打印机';
  },

  _disconnectPrinter() {
    BluetoothPrinter.disconnect();
    this._updatePrinterStatus();
    this._showToast('已断开打印机');
  },

  /* ========== 结账 ========== */
  _openCheckout(orderId) {
    const order = Storage.getOrder(orderId);
    if (!order) return;

    this.currentOrderId = orderId;

    document.getElementById('checkout-order-id').textContent = '#' + order.id.slice(-6);
    document.getElementById('checkout-table').textContent = order.table;
    document.getElementById('checkout-time').textContent = this._formatTime(order.orderTime);
    document.getElementById('checkout-total').textContent = '¥' + order.total.toFixed(2);

    // 菜品列表
    const itemsEl = document.getElementById('checkout-items');
    itemsEl.innerHTML = order.items.map(i => `
      <div class="checkout-item">
        <span>${i.name}${i.spice ? `(${i.spice})` : ''} ×${i.quantity}</span>
        <span>¥${i.subtotal}</span>
      </div>
    `).join('');

    // 支付方式
    document.querySelectorAll('.pay-method-btn').forEach(b => b.classList.remove('active'));
    this._selectedPayment = '';

    document.getElementById('checkout-panel').classList.add('show');
    document.getElementById('checkout-overlay').classList.add('show');
  },

  _closeCheckout() {
    document.getElementById('checkout-panel').classList.remove('show');
    document.getElementById('checkout-overlay').classList.remove('show');
    this.currentOrderId = null;
  },

  _confirmPayment() {
    if (!this._selectedPayment) {
      this._showToast('请选择支付方式');
      return;
    }

    if (!this.currentOrderId) return;

    Storage.updateOrder(this.currentOrderId, {
      status: 'paid',
      paymentMethod: this._selectedPayment,
      paidTime: new Date().toISOString()
    });

    this._closeCheckout();
    this._checkUnpaidOrders();
    this._showToast('结账成功');
  },

  /* ========== 未结账订单提醒 ========== */
  _checkUnpaidOrders() {
    const orders = Storage.getOrders();
    const unpaidCount = orders.filter(o => o.status === 'unpaid').length;

    const banner = document.getElementById('unpaid-banner');
    if (unpaidCount > 0) {
      banner.classList.remove('hidden');
      document.getElementById('unpaid-count').textContent = unpaidCount;
    } else {
      banner.classList.add('hidden');
    }
  },

  /* ========== Toast 通知 ========== */
  _showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-msg').textContent = msg;
    toast.classList.add('show');

    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this._hideToast(), 2500);
  },

  _hideToast() {
    document.getElementById('toast').classList.remove('show');
  },

  _formatTime(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    const pad = n => String(n).padStart(2, '0');
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
};

// ---- 支付方式选择 ----
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.pay-method-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pay-method-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      App._selectedPayment = btn.dataset.method;
    });
  });
});

// ---- 启动应用 ----
document.addEventListener('DOMContentLoaded', () => App.init());

// ---- 注册 Service Worker ----
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}