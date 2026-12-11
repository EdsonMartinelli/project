import { ResultBuilder } from "../../../shared/results/Result.ts";
import { type Request, type Response } from "express";
import type { LoginUserService } from "../../auth/services/LoginUserService.ts";
import { LoginUserServiceDTO } from "../dtos/AuthServiceDTOs.ts";
import type { AuthErrorKind } from "../errors/AuthErrors.ts";

const authErrorStatusMap: Record<AuthErrorKind, number> = {
  INTERNAL: 500,
  INVALID_LOGIN_FIELDS: 400,
  USER_DOES_NOT_EXIST: 400,
};

export class AuthController {
  private loginUserService: LoginUserService;

  constructor(loginUserService: LoginUserService) {
    this.loginUserService = loginUserService;
  }

  public async loginUser(req: Request, res: Response) {
    const result = LoginUserServiceDTO.create(req.body)
      .asynchronous()
      .bind(this.loginUserService.login.bind(this.loginUserService));

    await ResultBuilder.unwrapAsync(result, {
      onSuccess: (data) => {
        res.status(201).json(data);
      },
      onFailure: (er) => {
        res.status(authErrorStatusMap[er.kind]).json(er.message);
      },
    });
  }
}
