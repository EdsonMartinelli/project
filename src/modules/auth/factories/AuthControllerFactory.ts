import type { DatabaseManager } from "../../../infra/database/DatabaseConfig.ts";
import { Hasher } from "../../../shared/hash/Hasher.ts";

import { LoginUserService } from "../../auth/services/LoginUserService.ts";
import { AuthController } from "../controllers/AuthController.ts";
import { AuthRepository } from "../../../infra/repositories/AuthRepository.ts";

export class AuthControllerFactory {
  private authController: AuthController;
  constructor(databaseManager: DatabaseManager) {
    this.authController = new AuthController(
      new LoginUserService(new AuthRepository(databaseManager), new Hasher()),
    );
  }

  public getController(): AuthController {
    return this.authController;
  }
}
