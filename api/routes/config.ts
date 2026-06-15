import { Router, Request, Response } from 'express';
import { mockSystemConfig, formatDate } from '../services/mockData.js';
import type { SystemConfig } from '../../shared/types.js';

const router = Router();

let systemConfig: SystemConfig = { ...mockSystemConfig };

router.get('/config', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: systemConfig,
  });
});

router.put('/config', (req: Request, res: Response) => {
  const { thresholds, baseline, notification } = req.body;
  
  if (thresholds) {
    systemConfig.thresholds = { ...systemConfig.thresholds, ...thresholds };
  }
  
  if (baseline) {
    systemConfig.baseline = { ...systemConfig.baseline, ...baseline };
  }
  
  if (notification) {
    systemConfig.notification = { ...systemConfig.notification, ...notification };
  }
  
  res.json({
    success: true,
    data: systemConfig,
    message: '配置已更新',
  });
});

export default router;
