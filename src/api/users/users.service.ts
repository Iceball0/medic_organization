import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { PrismaService, RenderService } from "@app/common";
import * as bcrypt from "bcrypt";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class UsersService {
	readonly COLUMNS = ["Имя пользователя", "Электронная почта", "Роли"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
	) {}

	async create(dto: CreateUserDto) {
		const user = await this.prisma.user.findFirst({ select: { email: true }, where: { email: dto.email } });
		if (user) throw new BadRequestException(`Пользователь с электронной почтой ${user.email} уже существует`);

		const data = { ...dto };
		delete data.roles_ids;
		data.password = await bcrypt.hash(dto.password, 10);

		return await this.prisma.user.create({
			data: {
				...data,
				roles: {
					create: [
						{
							role: {
								connectOrCreate: {
									where: { value: "user" },
									create: { value: "user", title: "Пользователь" },
								},
							},
						},
						...(dto.roles_ids && dto.roles_ids.length
							? dto.roles_ids.map((roleId) => ({
									role: {
										connect: { id: roleId },
									},
								}))
							: []),
					],
				},
			},
		});
	}

	async filters() {
		const roles = await this.prisma.role.findMany({ select: { id: true, title: true }, where: { value: { not: "user" } } });
		return roles.map((el) => ({ value: el.id, text: el.title }));
	}

	async findAll(params: PageParamsDto, req: Request) {
		const users = await this.prisma.user.findMany({
			where: req.user ? { id: { not: req.user.userId } } : {},
			include: { roles: { include: { role: { select: { title: true } } }, where: { role: { value: { not: "user" } } } } },
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: users.map((user) => ({
					id: user.id,
					username: user.username,
					email: user.email,
					roles: user.roles.map((role) => role.role.title).join(", "),
				})),
				totalPages: Math.ceil((await this.prisma.user.count({ where: req.user ? { id: { not: req.user.userId } } : {} })) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const user = await this.prisma.user.findFirst({ where: { id }, include: { roles: { select: { roleId: true }, where: { role: { value: { not: "user" } } } } } });
		if (!user) throw new NotFoundException(`Пользователь c ID ${id} не найден`);

		return {
			id: user.id,
			username: user.username,
			email: user.email,
			password: "",
			roles_ids: user.roles.map((role) => role.roleId),
		};
	}

	async update(id: number, dto: UpdateUserDto) {
		const user = await this.prisma.user.findFirst({ select: { id: true, email: true }, where: { id } });
		if (!user) throw new NotFoundException(`Пользователь c ID ${id} не найден`);

		if (dto.email && dto.email !== user.email) {
			const existing_user = await this.prisma.user.findFirst({ select: { id: true }, where: { email: dto.email } });
			if (existing_user) throw new BadRequestException(`Пользователь с электронной почтой ${user.email} уже существует`);
		}

		const data = { ...dto };
		delete data.roles_ids;
		if (dto.password) data.password = await bcrypt.hash(dto.password, 10);

		if (dto.roles_ids) await this.prisma.rolesOnUsers.deleteMany({ where: { userId: user.id, role: { value: { not: "user" } } } });

		return await this.prisma.user.update({
			where: { id },
			data: {
				...data,
				roles: {
					create: [
						...(dto.roles_ids && dto.roles_ids.length
							? dto.roles_ids.map((roleId) => ({
									role: {
										connect: { id: roleId },
									},
								}))
							: []),
					],
				},
			},
		});
	}

	async remove(id: number) {
		const user = await this.prisma.user.findFirst({ select: { id: true }, where: { id } });
		if (!user) throw new NotFoundException(`Пользователь c ID ${id} не найден`);

		return await this.prisma.user.delete({ select: { id: true }, where: { id } });
	}

	//--------------------------------------------------------------------------------------------------------//

	async hasRoles(userId: number, values: string[]) {
		const userRoles = await this.prisma.user.findFirst({ where: { id: userId }, include: { roles: { select: { role: { select: { value: true } } } } } });
		return userRoles!.roles.some((role) => values.includes(role.role.value));
	}
}
