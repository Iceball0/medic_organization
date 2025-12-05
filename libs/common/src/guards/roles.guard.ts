import { IS_PUBLIC_KEY, IS_ROLE_KEY } from "@app/common/decorators";
import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { UsersService } from "@api/users/users.service";

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(
		private reflector: Reflector,
		private readonly usersService: UsersService,
	) {}

	async canActivate(context: ExecutionContext) {
		const requiredRoles = this.reflector.getAllAndOverride<string[]>(IS_ROLE_KEY, [context.getHandler(), context.getClass()]);
		if (!requiredRoles) return true;

		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
		if (isPublic) return true;

		const req = context.switchToHttp().getRequest<{ user: { userId: number } }>();
		const user = req.user;

		const hasRoles = await this.usersService.hasRoles(user.userId, requiredRoles);
		return hasRoles;
	}
}
