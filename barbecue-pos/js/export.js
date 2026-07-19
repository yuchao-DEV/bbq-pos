/**
 * CSV 导出逻辑
 */
const ExportUtil = {
  /** 导出今日已结账订单为 CSV */
  exportToday(orders) {
    const today = new Date().toISOString().slice(0, 10);
    const todayOrders = orders.filter(
      o => o.orderTime && o.orderTime.startsWith(today) && o.status === 'paid'
    );

    if (todayOrders.length === 0) {
      return { success: false, message: '今天没有已结账的订单' };
    }

    // 按时间升序
    todayOrders.sort((a, b) => a.orderTime.localeCompare(b.orderTime));

    let csv = '订单号,下单时间,结账时间,菜品明细,总金额,支付方式\n';
    todayOrders.forEach(o => {
      const itemsDesc = o.items
        .map(i => {
          const name = i.spice ? `${i.name}(${i.spice})` : i.name;
          return `${name}×${i.quantity}`;
        })
        .join('; ');

      const paidTime = o.paidTime || '';
      const orderTime = o.orderTime || '';
      csv += `${o.id},${orderTime},${paidTime},"${itemsDesc}",${o.total},${o.paymentMethod}\n`;
    });

    // BOM 处理中文
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `订单记录_${today}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return { success: true, count: todayOrders.length };
  },

  /** 导出指定日期范围 */
  exportByDateRange(orders, startDate, endDate) {
    const filtered = orders.filter(o => {
      if (!o.orderTime || o.status !== 'paid') return false;
      const orderDate = o.orderTime.slice(0, 10);
      return orderDate >= startDate && orderDate <= endDate;
    });

    if (filtered.length === 0) {
      return { success: false, message: '该日期范围没有已结账订单' };
    }

    filtered.sort((a, b) => a.orderTime.localeCompare(b.orderTime));

    let csv = '订单号,下单时间,结账时间,菜品明细,总金额,支付方式\n';
    filtered.forEach(o => {
      const itemsDesc = o.items
        .map(i => {
          const name = i.spice ? `${i.name}(${i.spice})` : i.name;
          return `${name}×${i.quantity}`;
        })
        .join('; ');

      csv += `${o.id},${o.orderTime || ''},${o.paidTime || ''},"${itemsDesc}",${o.total},${o.paymentMethod}\n`;
    });

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `订单记录_${startDate}_${endDate}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return { success: true, count: filtered.length };
  }
};