import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateStaffDto } from "./dto/create-staff.dto";
import { UpdateStaffDto } from "./dto/update-staff.dto";
import { PrismaService, RenderService } from "@app/common";
import { formatDate, formatShortName } from "@app/common/utils";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

export enum StaffCategoryEnum {
	doctor = "Доктор",
	service = "Обслуживающий персонал",
}

export enum SexEnum {
	male = "Мужской",
	female = "Женский",
}

@Injectable()
export class StaffService {
	readonly COLUMNS = ["Имя", "Фамилия", "Отчество", "Дата рождения", "Пол", "Адрес", "Номер телефона", "Почта", "Зарплата", "Категория"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
	) {}

	async create(dto: CreateStaffDto) {
		if (dto.phone) {
			const staffByPhone = await this.prisma.staff.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (staffByPhone) throw new BadRequestException(`Сотрудник с телефоном ${dto.phone} уже существует`);
		}
		if (dto.email) {
			const staffByEmail = await this.prisma.staff.findFirst({ select: { id: true }, where: { email: dto.email } });
			if (staffByEmail) throw new BadRequestException(`Сотрудник с почтой ${dto.email} уже существует`);
		}

		return await this.prisma.staff.create({ data: { ...dto, birthday: new Date(dto.birthday) } });
	}

	async filters(category?: "doctor" | "service") {
		const staff = await this.prisma.staff.findMany({ select: { id: true, lastName: true, firstName: true, patronymic: true }, where: category ? { category } : {} });
		return {
			sex: [
				{ value: "male", text: SexEnum.male },
				{ value: "female", text: SexEnum.female },
			],
			category: [
				{ value: "doctor", text: StaffCategoryEnum.doctor },
				{ value: "service", text: StaffCategoryEnum.service },
			],
			staff: staff.map((el) => ({ value: el.id, text: formatShortName(el.lastName, el.firstName, el.patronymic) })),
		};
	}

	async findAll(params: PageParamsDto, req: Request) {
		const staff = await this.prisma.staff.findMany({ skip: ((params?.page ?? 1) - 1) * elPerPage, take: elPerPage });

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: staff.map((stf) => ({
					id: stf.id,
					firstName: stf.firstName,
					lastName: stf.lastName,
					patronymic: stf.patronymic,
					birthday: formatDate(stf.birthday),
					sex: SexEnum[stf.sex],
					address: stf.address,
					phone: stf.phone,
					email: stf.email,
					salary: stf.salary,
					category: StaffCategoryEnum[stf.category],
				})),
				totalPages: Math.ceil((await this.prisma.staff.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const staff = await this.prisma.staff.findFirst({ where: { id } });
		if (!staff) throw new NotFoundException(`Сотрудник c ID ${id} не найден`);

		return {
			id: staff.id,
			firstName: staff.firstName,
			lastName: staff.lastName,
			patronymic: staff.patronymic,
			birthday: formatDate(staff.birthday, "en-CA"),
			sex: staff.sex,
			address: staff.address,
			phone: staff.phone,
			email: staff.email,
			salary: staff.salary,
			category: staff.category,
		};
	}

	async update(id: number, dto: UpdateStaffDto) {
		const staff = await this.prisma.staff.findFirst({ select: { id: true, phone: true, email: true }, where: { id } });
		if (!staff) throw new NotFoundException(`Сотрудник c ID ${id} не найден`);

		if (dto.phone && dto.phone !== staff.phone) {
			const staffByPhone = await this.prisma.staff.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (staffByPhone) throw new BadRequestException(`Сотрудник с телефоном ${dto.phone} уже существует`);
		}
		if (dto.email && dto.email !== staff.email) {
			const staffByEmail = await this.prisma.staff.findFirst({ select: { id: true }, where: { email: dto.email } });
			if (staffByEmail) throw new BadRequestException(`Сотрудник с почтой ${dto.email} уже существует`);
		}

		return await this.prisma.staff.update({ where: { id }, data: { ...dto, birthday: dto.birthday ? new Date(dto.birthday) : undefined } });
	}

	async remove(id: number) {
		const staff = await this.prisma.staff.findFirst({ select: { id: true }, where: { id } });
		if (!staff) throw new NotFoundException(`Сотрудник c ID ${id} не найден`);

		return await this.prisma.staff.delete({ select: { id: true }, where: { id } });
	}
}
