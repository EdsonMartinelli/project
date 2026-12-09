import { Router, type Request, type Response } from "express";
import { UserControllerFactory } from "../modules/user/factories/UserControllerFactory.ts";
import type { UserController } from "../modules/user/controllers/UserController.ts";
import type { DatabaseManager } from "../infra/database/DatabaseConfig.ts";

export function createUserRoutes(databaseManager: DatabaseManager) {
  const userRouter: Router = Router();

  const userController: UserController = new UserControllerFactory(
    databaseManager,
  ).getController();

  userRouter.post("/create", (req: Request, res: Response) => {
    userController.createUser(req, res);
  });

  userRouter.post("/login", (req: Request, res: Response) => {
    userController.loginUser(req, res);
  });
  return userRouter;
}
