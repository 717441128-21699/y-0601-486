import { Router, Request, Response } from 'express';
import { mockHealthReports, formatDate, generateId, mockServers, mockAlerts, mockScalingRecommendations } from '../services/mockData.js';
import type { HealthReport, HealthReportSummary, ServerReportDetail } from '../../shared/types.js';

const router = Router();

router.get('/reports', (req: Request, res: Response) => {
  let reports = [...mockHealthReports];
  reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.json({
    success: true,
    data: reports,
  });
});

router.get('/reports/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const report = mockHealthReports.find(r => r.id === id);
  
  if (!report) {
    return res.status(404).json({
      success: false,
      error: '报告不存在',
    });
  }
  
  res.json({
    success: true,
    data: report,
  });
});

router.post('/reports/generate', (req: Request, res: Response) => {
  const { reportDate } = req.body;
  
  const date = reportDate ? new Date(reportDate) : new Date();
  const dateStr = date.toISOString().split('T')[0];
  
  const totalServers = mockServers.length;
  const avgCpuUsage = Math.round(mockServers.reduce((sum, s) => sum + s.cpuUsage, 0) / totalServers * 10) / 10;
  const avgMemoryUsage = Math.round(mockServers.reduce((sum, s) => sum + s.memoryUsage, 0) / totalServers * 10) / 10;
  const avgDiskUsage = Math.round(mockServers.reduce((sum, s) => sum + s.diskUsage, 0) / totalServers * 10) / 10;
  const avgNetworkUsage = Math.round(mockServers.reduce((sum, s) => sum + s.networkUsage, 0) / totalServers * 10) / 10;
  
  const alertCount = mockAlerts.length;
  const criticalAlertCount = mockAlerts.filter(a => a.level === 'critical').length;
  const scalingCount = mockScalingRecommendations.length;
  const completedScaling = mockScalingRecommendations.filter(s => s.status === 'implemented').length;
  const scalingCompletionRate = Math.round(completedScaling / scalingCount * 100);
  
  const criticalServers = mockServers.filter(s => s.status === 'critical').length;
  const warningServers = mockServers.filter(s => s.status === 'warning').length;
  const healthScore = Math.round(
    (100 - (criticalAlertCount * 10 + (mockAlerts.filter(a => a.level === 'warning').length) * 5)) * 
    (1 - (criticalServers / totalServers) * 0.3)
  );
  
  const summary: HealthReportSummary = {
    totalServers,
    avgCpuUsage,
    avgMemoryUsage,
    avgDiskUsage,
    avgNetworkUsage,
    alertCount,
    criticalAlertCount,
    scalingCount,
    scalingCompletionRate,
    healthScore: Math.max(0, Math.min(100, healthScore)),
  };
  
  const serverDetails: ServerReportDetail[] = mockServers.map((s, i) => ({
    serverId: s.id,
    serverName: s.name,
    cpuUsage: s.cpuUsage,
    memoryUsage: s.memoryUsage,
    diskUsage: s.diskUsage,
    networkUsage: s.networkUsage,
    alertCount: mockAlerts.filter(a => a.serverId === s.id).length,
  }));
  
  const newReport: HealthReport = {
    id: generateId('report'),
    reportDate: dateStr,
    title: `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日容量健康报告`,
    summary,
    serverDetails,
    createdAt: formatDate(new Date()),
  };
  
  mockHealthReports.unshift(newReport);
  
  res.json({
    success: true,
    data: newReport,
    message: '报告生成成功',
  });
});

router.get('/reports/:id/export', (req: Request, res: Response) => {
  const { id } = req.params;
  const { format = 'pdf' } = req.query;
  
  const report = mockHealthReports.find(r => r.id === id);
  
  if (!report) {
    return res.status(404).json({
      success: false,
      error: '报告不存在',
    });
  }
  
  res.json({
    success: true,
    data: {
      reportId: id,
      format,
      downloadUrl: `/api/reports/${id}/download?format=${format}`,
      fileName: `${report.title}.${format}`,
    },
    message: '导出任务已创建',
  });
});

export default router;
