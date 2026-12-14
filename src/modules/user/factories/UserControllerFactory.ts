import type { DatabaseManager } from "../../../infra/database/DatabaseConfig.ts";
import { UserRepository } from "../../../infra/repositories/UserRepository.ts";
import { Hasher } from "../../../shared/hash/Hasher.ts";
import { UserController } from "../controllers/UserController.ts";
import { CreateUserService } from "../services/CreateUserService.ts";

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
