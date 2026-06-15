import { Router, Request, Response } from 'express';
import { mockScalingRecommendations, formatDate, generateId, mockAlerts, mockServers } from '../services/mockData.js';
import type { ScalingRecommendation, ScalingStatus, Priority } from '../../shared/types.js';

const router = Router();

router.get('/recommendations', (req: Request, res: Response) => {
  const { status, priority, serverId } = req.query;
  
  let recommendations = [...mockScalingRecommendations];
  
  if (status) {
    recommendations = recommendations.filter(r => r.status === status);
  }
  
  if (priority) {
    recommendations = recommendations.filter(r => r.priority === priority);
  }
  
  if (serverId) {
    recommendations = recommendations.filter(r => r.serverId === serverId);
  }
  
  recommendations.sort((a, b) => {
    const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  
  res.json({
    success: true,
    data: recommendations,
  });
});

router.get('/recommendations/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const recommendation = mockScalingRecommendations.find(r => r.id === id);
  
  if (!recommendation) {
    return res.status(404).json({
      success: false,
      error: '扩容建议不存在',
    });
  }
  
  res.json({
    success: true,
    data: recommendation,
  });
});

router.post('/recommendations/:id/submit', (req: Request, res: Response) => {
  const { id } = req.params;
  
  const recIndex = mockScalingRecommendations.findIndex(r => r.id === id);
  
  if (recIndex === -1) {
    return res.status(404).json({
      success: false,
      error: '扩容建议不存在',
    });
  }
  
  const recommendation = mockScalingRecommendations[recIndex];
  recommendation.status = 'pending_approval';
  recommendation.updatedAt = formatDate(new Date());
  
  res.json({
    success: true,
    data: recommendation,
    message: '已提交审批',
  });
});

router.post('/recommendations/:id/approve', (req: Request, res: Response) => {
  const { id } = req.params;
  const { approver, comment } = req.body;
  
  const recIndex = mockScalingRecommendations.findIndex(r => r.id === id);
  
  if (recIndex === -1) {
    return res.status(404).json({
      success: false,
      error: '扩容建议不存在',
    });
  }
  
  const recommendation = mockScalingRecommendations[recIndex];
  recommendation.status = 'approved';
  recommendation.updatedAt = formatDate(new Date());
  
  res.json({
    success: true,
    data: recommendation,
    message: '审批通过',
  });
});

router.post('/recommendations/:id/reject', (req: Request, res: Response) => {
  const { id } = req.params;
  const { approver, comment } = req.body;
  
  const recIndex = mockScalingRecommendations.findIndex(r => r.id === id);
  
  if (recIndex === -1) {
    return res.status(404).json({
      success: false,
      error: '扩容建议不存在',
    });
  }
  
  const recommendation = mockScalingRecommendations[recIndex];
  recommendation.status = 'rejected';
  recommendation.updatedAt = formatDate(new Date());
  
  res.json({
    success: true,
    data: recommendation,
    message: '审批驳回',
  });
});

router.post('/recommendations/generate', (req: Request, res: Response) => {
  const { alertId } = req.body;
  
  const alert = mockAlerts.find(a => a.id === alertId);
  if (!alert) {
    return res.status(404).json({
      success: false,
      error: '预警不存在',
    });
  }
  
  const server = mockServers.find(s => s.id === alert.serverId);
  
  const specMap: Record<string, { current: string; recommended: string; cost: number }> = {
    cpu: { current: '8核', recommended: '16核', cost: 5200 },
    memory: { current: '16GB', recommended: '32GB', cost: 3200 },
    disk: { current: '2TB', recommended: '8TB', cost: 3900 },
    network: { current: '1Gbps', recommended: '10Gbps', cost: 8500 },
  };
  
  const spec = specMap[alert.metricType] || specMap.cpu;
  
  const newRecommendation: ScalingRecommendation = {
    id: generateId('scale'),
    alertId: alert.id,
    serverId: alert.serverId,
    serverName: alert.serverName,
    metricType: alert.metricType,
    currentSpec: spec.current,
    recommendedSpec: spec.recommended,
    quantity: 1,
    estimatedCost: spec.cost,
    costUnit: alert.metricType === 'disk' ? '元' : '元/月',
    priority: alert.level === 'critical' ? 'high' : alert.level === 'warning' ? 'medium' : 'low',
    description: `基于${alert.level === 'critical' ? '严重' : '警告'}预警生成的扩容建议：${alert.message}`,
    status: 'draft',
    createdAt: formatDate(new Date()),
    updatedAt: formatDate(new Date()),
  };
  
  mockScalingRecommendations.unshift(newRecommendation);
  
  res.json({
    success: true,
    data: newRecommendation,
    message: '扩容建议已生成',
  });
});

export default router;
