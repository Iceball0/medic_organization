import { Public } from "@app/common/decorators";
import { Body, Controller, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { SignupDto } from "./dto/signup.dto";
import { LoginDto } from "./dto/login.dto";

@Controller()
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@Public()
	@Post("signup")
	signup(@Body() dto: SignupDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
		return this.authService.signup(req, res, dto);
	}

	@Public()
	@Post("login")
	login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
		return this.authService.login(req, res, dto);
	}

	@Post("logout")
	logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
		return this.authService.logout(req, res);
	}
}
