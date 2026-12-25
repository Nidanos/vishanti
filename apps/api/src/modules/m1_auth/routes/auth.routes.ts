import { Router } from "express";
import { authenticate } from "../../../shared/middlewares/authenticate.js";
import { confirmByIp, forgotByIp, loginByIp, loginFailuresByEmail, loginFailuresByEmailAndIp, refreshByIp, registerByIp, resendByIp, resetByIp } from "../../../shared/middlewares/rate-limit.js";
import { confirmEmail, forgotPassword, login, logout, me, refresh, register, resendConfirmation, resetPassword } from "../controllers/auth.controller.js";

export const authRouter = Router()
  .post("/register", registerByIp, register)
  .post("/confirm-email", confirmByIp, confirmEmail)
  .post("/resend-confirmation", resendByIp, resendConfirmation)
  .post("/login", loginByIp, loginFailuresByEmailAndIp, loginFailuresByEmail, login)
  .post("/refresh", refreshByIp, refresh)
  .post("/logout", logout)
  .get("/me", authenticate, me)
  .post("/forgot-password", forgotByIp, forgotPassword)
  .post("/reset-password", resetByIp, resetPassword);
