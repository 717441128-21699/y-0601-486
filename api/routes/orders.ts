import { Router, Request, Response } from 'express';
import { mockPurchaseOrders, mockSuppliers, formatDate, generateId } from '../services/mockData.js';
import type { PurchaseOrder, POStatus } from '../../shared/types.js';

const router = Router();

router.get('/purchase-orders', (req: Request, res: Response) => {
  const { status, supplierId } = req.query;
  
  let orders = [...mockPurchaseOrders];
  
  if (status) {
    orders = orders.filter(o => o.status === status);
  }
  
  if (supplierId) {
    orders = orders.filter(o => o.supplierId === supplierId);
  }
  
  orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.json({
    success: true,
    data: orders,
  });
});

router.get('/purchase-orders/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const order = mockPurchaseOrders.find(o => o.id === id);
  
  if (!order) {
    return res.status(404).json({
      success: false,
      error: '采购工单不存在',
    });
  }
  
  res.json({
    success: true,
    data: order,
  });
});

router.post('/purchase-orders', (req: Request, res: Response) => {
  const { recommendationId, supplierId, items, deliveryDeadline } = req.body;
  
  const supplier = mockSuppliers.find(s => s.id === supplierId);
  if (!supplier) {
    return res.status(400).json({
      success: false,
      error: '供应商不存在',
    });
  }
  
  const totalAmount = items.reduce((sum: number, item: any) => sum + item.unitPrice * item.quantity, 0);
  
  const newOrder: PurchaseOrder = {
    id: generateId('po'),
    orderNo: `PO-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${String(mockPurchaseOrders.length + 1).padStart(3, '0')}`,
    recommendationId,
    supplierId,
    supplierName: supplier.name,
    items,
    totalAmount,
    status: 'ordered',
    deliveryDeadline: deliveryDeadline || formatDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
    createdAt: formatDate(new Date()),
    updatedAt: formatDate(new Date()),
  };
  
  mockPurchaseOrders.unshift(newOrder);
  
  res.json({
    success: true,
    data: newOrder,
    message: '采购工单已创建',
  });
});

router.put('/purchase-orders/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const orderIndex = mockPurchaseOrders.findIndex(o => o.id === id);
  
  if (orderIndex === -1) {
    return res.status(404).json({
      success: false,
      error: '采购工单不存在',
    });
  }
  
  const order = mockPurchaseOrders[orderIndex];
  order.status = status as POStatus;
  order.updatedAt = formatDate(new Date());
  
  if (status === 'delivered') {
    order.deliveredAt = formatDate(new Date());
  }
  
  res.json({
    success: true,
    data: order,
    message: '状态已更新',
  });
});

router.get('/suppliers', (req: Request, res: Response) => {
  const { status } = req.query;
  
  let suppliers = [...mockSuppliers];
  
  if (status) {
    suppliers = suppliers.filter(s => s.status === status);
  }
  
  res.json({
    success: true,
    data: suppliers,
  });
});

export default router;
