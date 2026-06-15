import { Router, Request, Response } from 'express';
import { mockAlerts, formatDate, generateId } from '../services/mockData.js';
import type { Alert, AlertStatus, AlertLevel } from '../../shared/types.js';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { level, status, serverId } = req.query;
  
  let alerts = [...mockAlerts];
  
  if (level) {
    alerts = alerts.filter(a => a.level === level);
  }
  
  if (status) {
    alerts = alerts.filter(a => a.status === status);
  }
  
  if (serverId) {
    alerts = alerts.filter(a => a.serverId === serverId);
  }
  
  alerts.sort((a, b) => {
    const levelOrder: Record<string, number> = { critical: 0, warning: 1, info: 2 };
    if (levelOrder[a.level] !== levelOrder[b.level]) {
      return levelOrder[a.level] - levelOrder[b.level];
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  
  res.json({
    success: true,
    data: alerts,
  });
});

router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const alert = mockAlerts.find(a => a.id === id);
  
  if (!alert) {
    return res.status(404).json({
      success: false,
      error: '预警不存在',
    });
  }
  
  res.json({
    success: true,
    data: alert,
  });
});

router.post('/:id/handle', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, assignee, remark } = req.body;
  
  const alertIndex = mockAlerts.findIndex(a => a.id === id);
  
  if (alertIndex === -1) {
    return res.status(404).json({
      success: false,
      error: '预警不存在',
    });
  }
  
  const alert = mockAlerts[alertIndex];
  
  if (status) {
    alert.status = status as AlertStatus;
    if (status === 'resolved') {
      alert.resolvedAt = formatDate(new Date());
    }
  }
  
  if (assignee) {
    alert.assignee = assignee;
  }
  
  res.json({
    success: true,
    data: alert,
    message: '预警处理成功',
  });
});

export default router;
