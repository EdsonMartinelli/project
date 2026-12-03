import { Router, type Request, type Response } from "express";

export function createHealthCheckRouter() {
  const healthRouter: Router = Router();

  healthRouter.get("/", (req: Request, res: Response) => {
    res.json({ message: "health check passed!" });
  });

  return healthRouter;
}
