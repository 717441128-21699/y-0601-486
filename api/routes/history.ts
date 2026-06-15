import { Router, Request, Response } from 'express';
import {
  mockAlerts,
  mockScalingRecommendations,
  mockOperationLogs,
  generateTrendData,
  getDashboardSummary,
} from '../services/mockData.js';

const router = Router();

router.get('/history/alerts', (req: Request, res: Response) => {
  const { serverId, level, status, startDate, endDate, page = '1', pageSize = '20' } = req.query;
  
  let alerts = [...mockAlerts];
  
  if (serverId) {
    alerts = alerts.filter(a => a.serverId === serverId);
  }
  
  if (level) {
    alerts = alerts.filter(a => a.level === level);
  }
  
  if (status) {
    alerts = alerts.filter(a => a.status === status);
  }
  
  if (startDate) {
    alerts = alerts.filter(a => new Date(a.createdAt) >= new Date(startDate as string));
  }
  
  if (endDate) {
    alerts = alerts.filter(a => new Date(a.createdAt) <= new Date(endDate as string));
  }
  
  const total = alerts.length;
  const pageNum = parseInt(page as string);
  const pageSizeNum = parseInt(pageSize as string);
  const start = (pageNum - 1) * pageSizeNum;
  const end = start + pageSizeNum;
  const pagedData = alerts.slice(start, end);
  
  res.json({
    success: true,
    data: {
      list: pagedData,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
    },
  });
});

router.get('/history/scaling', (req: Request, res: Response) => {
  const { serverId, status, priority, startDate, endDate, page = '1', pageSize = '20' } = req.query;
  
  let recommendations = [...mockScalingRecommendations];
  
  if (serverId) {
    recommendations = recommendations.filter(r => r.serverId === serverId);
  }
  
  if (status) {
    recommendations = recommendations.filter(r => r.status === status);
  }
  
  if (priority) {
    recommendations = recommendations.filter(r => r.priority === priority);
  }
  
  if (startDate) {
    recommendations = recommendations.filter(r => new Date(r.createdAt) >= new Date(startDate as string));
  }
  
  if (endDate) {
    recommendations = recommendations.filter(r => new Date(r.createdAt) <= new Date(endDate as string));
  }
  
  const total = recommendations.length;
  const pageNum = parseInt(page as string);
  const pageSizeNum = parseInt(pageSize as string);
  const start = (pageNum - 1) * pageSizeNum;
  const end = start + pageSizeNum;
  const pagedData = recommendations.slice(start, end);
  
  res.json({
    success: true,
    data: {
      list: pagedData,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
    },
  });
});

router.get('/history/logs', (req: Request, res: Response) => {
  const { module, operationType, operator, startDate, endDate, page = '1', pageSize = '20' } = req.query;
  
  let logs = [...mockOperationLogs];
  
  if (module) {
    logs = logs.filter(l => l.module === module);
  }
  
  if (operationType) {
    logs = logs.filter(l => l.operationType === operationType);
  }
  
  if (operator) {
    logs = logs.filter(l => l.operator.includes(operator as string));
  }
  
  if (startDate) {
    logs = logs.filter(l => new Date(l.createdAt) >= new Date(startDate as string));
  }
  
  if (endDate) {
    logs = logs.filter(l => new Date(l.createdAt) <= new Date(endDate as string));
  }
  
  logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  const total = logs.length;
  const pageNum = parseInt(page as string);
  const pageSizeNum = parseInt(pageSize as string);
  const start = (pageNum - 1) * pageSizeNum;
  const end = start + pageSizeNum;
  const pagedData = logs.slice(start, end);
  
  res.json({
    success: true,
    data: {
      list: pagedData,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
    },
  });
});

router.get('/dashboard/summary', (req: Request, res: Response) => {
  const summary = getDashboardSummary();
  
  res.json({
    success: true,
    data: summary,
  });
});

router.get('/dashboard/trends', (req: Request, res: Response) => {
  const { days = '30' } = req.query;
  
  const trends = generateTrendData(parseInt(days as string));
  
  res.json({
    success: true,
    data: trends,
  });
});

export default router;
