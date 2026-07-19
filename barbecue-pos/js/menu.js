/**
 * 烧烤店菜单数据定义
 * 修改菜品直接编辑此文件
 */
const MENU = {
  combos: [
    {
      id: 'c1',
      name: '双人烤肉套餐',
      price: 88,
      items: ['羊肉串×10', '鸡翅×2', '烤茄子×1', '啤酒×2'],
      spicy: false
    },
    {
      id: 'c2',
      name: '三人聚会套餐',
      price: 138,
      items: ['羊肉串×20', '牛肉串×10', '烤韭菜×2', '大可乐×1'],
      spicy: false
    },
    {
      id: 'c3',
      name: '四人豪华套餐',
      price: 198,
      items: ['羊肉串×30', '牛肉串×15', '鸡翅×4', '烤茄子×2', '啤酒×4'],
      spicy: false
    },
    {
      id: 'c4',
      name: '单人畅享套餐',
      price: 48,
      items: ['羊肉串×5', '鸡翅×1', '烤韭菜×1', '啤酒×1'],
      spicy: false
    }
  ],
  singles: {
    meat: [
      { id: 'm1', name: '羊肉串', price: 3, spicy: true, unit: '串' },
      { id: 'm2', name: '牛肉串', price: 4, spicy: true, unit: '串' },
      { id: 'm3', name: '鸡翅', price: 8, spicy: true, unit: '个' },
      { id: 'm4', name: '鸡胗', price: 3, spicy: true, unit: '串' },
      { id: 'm5', name: '五花肉', price: 5, spicy: true, unit: '串' },
      { id: 'm6', name: '烤排骨', price: 12, spicy: true, unit: '根' },
      { id: 'm7', name: '烤鱿鱼', price: 10, spicy: true, unit: '串' },
      { id: 'm8', name: '烤肠', price: 4, spicy: false, unit: '根' }
    ],
    vegetable: [
      { id: 'v1', name: '烤茄子', price: 10, spicy: true, unit: '份' },
      { id: 'v2', name: '烤韭菜', price: 8, spicy: false, unit: '份' },
      { id: 'v3', name: '金针菇', price: 8, spicy: false, unit: '份' },
      { id: 'v4', name: '烤土豆片', price: 6, spicy: true, unit: '份' },
      { id: 'v5', name: '烤玉米', price: 6, spicy: false, unit: '根' },
      { id: 'v6', name: '烤青椒', price: 5, spicy: false, unit: '份' }
    ],
    staple: [
      { id: 's1', name: '馒头片', price: 2, spicy: false, unit: '串' },
      { id: 's2', name: '蛋炒饭', price: 12, spicy: false, unit: '份' },
      { id: 's3', name: '烤饼', price: 5, spicy: false, unit: '个' },
      { id: 's4', name: '方便面', price: 8, spicy: false, unit: '份' }
    ],
    drink: [
      { id: 'd1', name: '啤酒', price: 6, spicy: false, unit: '瓶' },
      { id: 'd2', name: '大可乐', price: 10, spicy: false, unit: '瓶' },
      { id: 'd3', name: '大雪碧', price: 10, spicy: false, unit: '瓶' },
      { id: 'd4', name: '王老吉', price: 6, spicy: false, unit: '罐' },
      { id: 'd5', name: '矿泉水', price: 2, spicy: false, unit: '瓶' },
      { id: 'd6', name: '酸梅汤', price: 8, spicy: false, unit: '杯' }
    ]
  },
  spiceLevels: ['不辣', '微辣', '中辣', '变态辣'],
  singleCategories: {
    meat: '肉类',
    vegetable: '素菜',
    staple: '主食',
    drink: '酒水'
  }
};