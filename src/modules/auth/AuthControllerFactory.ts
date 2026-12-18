import type { DatabaseManager } from "../../infra/database/DatabaseConfig.ts";
import { AuthRepository } from "../../infra/repositories/AuthRepository.ts";
import { Hasher } from "../../infra/hash/Hasher.ts";
import { AuthController } from "./controllers/AuthController.ts";
import { LoginUserService } from "./services/LoginUserService.ts";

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
