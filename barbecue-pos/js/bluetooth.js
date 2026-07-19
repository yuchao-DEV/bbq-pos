/**
 * 蓝牙打印机连接与打印
 */
const BluetoothPrinter = {
  device: null,
  server: null,
  characteristic: null,
  isConnected: false,

  /** 检查浏览器是否支持 Web Bluetooth */
  isSupported() {
    return 'bluetooth' in navigator;
  },

  /** 连接蓝牙打印机 */
  async connect() {
    if (!this.isSupported()) {
      throw new Error('当前浏览器不支持蓝牙功能，请使用 Android Chrome 或 Edge 浏览器');
    }

    try {
      this.device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [0x18f0]
      });

      this.device.addEventListener('gattserverdisconnected', () => {
        this.isConnected = false;
        this.onDisconnected && this.onDisconnected();
      });

      this.server = await this.device.gatt.connect();
      const service = await this.server.getPrimaryService(0x18f0);
      this.characteristic = await service.getCharacteristic(0x2af1);

      this.isConnected = true;
      Storage.savePrinterId(this.device.id);
      return { device: this.device, characteristic: this.characteristic };
    } catch (error) {
      this.isConnected = false;
      if (error.name === 'NotFoundError') {
        throw new Error('未找到蓝牙设备，请确保打印机已开启');
      }
      throw error;
    }
  },

  /** 断开连接 */
  disconnect() {
    if (this.server && this.server.connected) {
      this.server.disconnect();
    }
    this.isConnected = false;
    this.device = null;
    this.server = null;
    this.characteristic = null;
  },

  /** 构造打印数据 (ESC/POS) */
  buildPrintData(order) {
    const encoder = new TextEncoder();
    const chunks = [];

    // 初始化
    chunks.push(new Uint8Array([0x1B, 0x40]));

    // 居中标题
    chunks.push(new Uint8Array([0x1B, 0x61, 0x01]));
    chunks.push(encoder.encode('【XX烧烤】\n'));
    chunks.push(encoder.encode(`桌号: ${order.table || '前台'}\n`));
    chunks.push(encoder.encode(`单号: ${order.id.slice(-6)}\n`));
    chunks.push(encoder.encode(`时间: ${this._formatTime(order.orderTime)}\n`));

    // 左对齐分隔线
    chunks.push(new Uint8Array([0x1B, 0x61, 0x00]));
    chunks.push(encoder.encode('--------------------------------\n'));

    // 菜品列表
    order.items.forEach(item => {
      const name = item.spice ? `${item.name}(${item.spice})` : item.name;
      let line = this._padRight(name, 16);
      line += this._padLeft(`x${item.quantity}`, 5);
      line += this._padLeft(`¥${item.unitPrice}`, 5);
      line += this._padLeft(`¥${item.subtotal}`, 6);
      line += '\n';
      chunks.push(encoder.encode(line));
    });

    // 合计
    chunks.push(encoder.encode('--------------------------------\n'));
    chunks.push(new Uint8Array([0x1B, 0x61, 0x02]));
    chunks.push(encoder.encode(`合计: ¥${order.total.toFixed(2)}\n`));
    const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);
    chunks.push(encoder.encode(`件数: ${itemCount} 件\n`));

    // 底部
    chunks.push(new Uint8Array([0x1B, 0x61, 0x01]));
    chunks.push(encoder.encode('谢谢惠顾，欢迎再次光临！\n'));
    chunks.push(encoder.encode('\n\n\n'));

    // 切纸
    chunks.push(new Uint8Array([0x1D, 0x56, 0x00]));

    return chunks;
  },

  /** 发送打印 */
  async print(order) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error('打印机未连接');
    }

    const chunks = this.buildPrintData(order);
    for (let i = 0; i < chunks.length; i++) {
      try {
        await this.characteristic.writeValueWithoutResponse(chunks[i]);
        if (i < chunks.length - 1) {
          await this._sleep(30);
        }
      } catch (e) {
        throw new Error(`打印失败: 第${i + 1}块数据写入出错 - ${e.message}`);
      }
    }
    return true;
  },

  /** 字符串右填充到指定宽度 */
  _padRight(str, len) {
    let width = 0;
    for (const ch of str) {
      width += /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 2 : 1;
    }
    return str + ' '.repeat(Math.max(0, len - width));
  },

  /** 字符串左填充到指定宽度 */
  _padLeft(str, len) {
    let width = 0;
    for (const ch of str) {
      width += /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 2 : 1;
    }
    return ' '.repeat(Math.max(0, len - width)) + str;
  },

  /** 格式化时间 */
  _formatTime(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  },

  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  onDisconnected: null
};