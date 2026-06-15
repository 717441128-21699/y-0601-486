import { Router, Request, Response } from 'express';
import {
  mockServers,
  generateMetrics,
  generateForecast,
  generateBaselines,
} from '../services/mockData.js';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { type, status } = req.query;
  
  let servers = [...mockServers];
  
  if (type) {
    servers = servers.filter(s => s.type === type);
  }
  
  if (status) {
    servers = servers.filter(s => s.status === status);
  }
  
  res.json({
    success: true,
    data: servers,
  });
});

router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const server = mockServers.find(s => s.id === id);
  
  if (!server) {
    return res.status(404).json({
      success: false,
      error: '服务器不存在',
    });
  }
  
  res.json({
    success: true,
    data: server,
  });
});

router.get('/:id/metrics', (req: Request, res: Response) => {
  const { id } = req.params;
  const { days = '30' } = req.query;
  
  const server = mockServers.find(s => s.id === id);
  if (!server) {
    return res.status(404).json({
      success: false,
      error: '服务器不存在',
    });
  }
  
  const metrics = generateMetrics(id, parseInt(days as string));
  
  res.json({
    success: true,
    data: metrics,
  });
});

router.get('/:id/baseline', (req: Request, res: Response) => {
  const { id } = req.params;
  
  const server = mockServers.find(s => s.id === id);
  if (!server) {
    return res.status(404).json({
      success: false,
      error: '服务器不存在',
    });
  }
  
  const baselines = generateBaselines(id);
  
  res.json({
    success: true,
    data: baselines,
  });
});

router.get('/:id/forecast', (req: Request, res: Response) => {
  const { id } = req.params;
  const { metric = 'cpu', days = '7' } = req.query;
  
  const server = mockServers.find(s => s.id === id);
  if (!server) {
    return res.status(404).json({
      success: false,
      error: '服务器不存在',
    });
  }
  
  const forecast = generateForecast(id, metric as string, parseInt(days as string));
  
  res.json({
    success: true,
    data: forecast,
  });
});

export default router;
