import { UsersService } from "@api/users/users.service";
import { PrismaService } from "@app/common";
import { ForbiddenException, Injectable } from "@nestjs/common";
import { SignupDto } from "./dto/signup.dto";
import { LoginDto } from "./dto/login.dto";
import * as bcrypt from "bcrypt";
import * as crypto from "crypto";
import { Request, Response } from "express";

@Injectable()
export class AuthService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly usersService: UsersService,
	) {}

	async signup(req: Request, res: Response, dto: SignupDto) {
		const data = { ...dto };
		delete data.passwordConfirm;

		const new_user = await this.usersService.create(data);
		req.session.userId = new_user.id;

		const token = crypto.randomBytes(32).toString("hex");
		await this.prisma.user.update({ where: { id: new_user.id }, data: { u_hash: token } });

		res.cookie("token", token, {
			httpOnly: true,
			maxAge: 1000 * 60 * 60 * 24 * 30,
		});

		req.session.cookie.maxAge = 1000 * 60 * 60 * 24 * 30;

		return {};
	}

	async login(req: Request, res: Response, dto: LoginDto) {
		const user = await this.prisma.user.findFirst({ where: { email: dto.login } });
		if (!user) throw new ForbiddenException("Неверный логин или пароль");

		const isValidPassword = await bcrypt.compare(dto.password, user.password);
		if (!isValidPassword) throw new ForbiddenException("Неверный логин или пароль");

		req.session.userId = user.id;

		if (dto.remember) {
			const token = crypto.randomBytes(32).toString("hex");
			await this.prisma.user.update({ where: { id: user.id }, data: { u_hash: token } });

			res.cookie("auth_token", token, {
				httpOnly: true,
				maxAge: 1000 * 60 * 60 * 24 * 30,
			});

			req.session.cookie.maxAge = 1000 * 60 * 60 * 24 * 30;
		}

		return {};
	}

	logout(req: Request, res: Response) {
		req.session.destroy((err) => {
			if (err) console.error(err);
		});
		res.clearCookie("auth_token");
		return {};
	}

	async refresh(req: Request) {
		const token = (req.cookies as { auth_token?: string })?.auth_token;
		if (!token) return null;

		const user = await this.prisma.user.findFirst({ where: { u_hash: token }, include: { roles: { include: { role: { select: { value: true } } } } } });
		if (!user) return null;

		req.session.userId = user.id;
		return user;
	}
}
