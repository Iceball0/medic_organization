import { AuthService } from "@api/auth/auth.service";
import { IS_PUBLIC_KEY } from "@app/common/decorators";
import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request, Response } from "express";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class SessionAuthGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly authService: AuthService,
		private readonly prisma: PrismaService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const req = context.switchToHttp().getRequest<Request>();
		const res = context.switchToHttp().getResponse<Response>();

		if (req.session?.userId) {
			await this.loadUser(req, res);
			return true;
		}

		const refreshedUser = await this.authService.refresh(req);
		if (refreshedUser) {
			req.user = { userId: refreshedUser.id, username: refreshedUser.username, roles: refreshedUser.roles.map((role) => role.role.value) };
			return true;
		}

		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
		if (isPublic) return true;

		res.redirect("/");
		return false;
	}

	private async loadUser(req: Request, res: Response) {
		const id = req.session?.userId;
		if (!id) return;

		const user = await this.prisma.user.findFirst({ where: { id }, include: { roles: { include: { role: { select: { value: true } } } } } });
		if (!user) return res.redirect("/");

		req.user = { userId: user.id, username: user.username, roles: user.roles.map((role) => role.role.value) };
	}
}
