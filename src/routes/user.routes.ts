import { Router, type Request, type Response } from "express";
import { UserControllerFactory } from "../modules/user/factories/UserControllerFactory.ts";
import type { UserController } from "../modules/user/controllers/UserController.ts";
import type { DatabaseManager } from "../infra/database/DatabaseConfig.ts";
import type { AuthController } from "../modules/auth/controllers/AuthController.ts";
import { AuthControllerFactory } from "../modules/auth/factories/AuthControllerFactory.ts";

export function createUserRoutes(databaseManager: DatabaseManager) {
  const userRouter: Router = Router();

  const userController: UserController = new UserControllerFactory(
    databaseManager,
  ).getController();

  const authController: AuthController = new AuthControllerFactory(
    databaseManager,
  ).getController();

  userRouter.post("/create", (req: Request, res: Response) => {
    userController.createUser(req, res);
  });

  userRouter.post("/login", (req: Request, res: Response) => {
    authController.loginUser(req, res);
  });
  return userRouter;
}
