import type { DatabaseManager } from "../../../infra/database/DatabaseConfig.ts";
import { Hasher } from "../../../shared/hash/Hasher.ts";
import { UserController } from "../controllers/UserController.ts";
import { UserRepository } from "../repositories/UserRepository.ts";
import { CreateUserService } from "../services/CreateUserService.ts";
import { LoginUserService } from "../../auth/services/LoginUserService.ts";

export class UserControllerFactory {
  private userController: UserController;
  constructor(databaseManager: DatabaseManager) {
    this.userController = new UserController(
      new CreateUserService(new UserRepository(databaseManager), new Hasher()),
    );
  }

  public getController(): UserController {
    return this.userController;
  }
}
