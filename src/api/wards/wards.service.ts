import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateWardDto } from "./dto/create-ward.dto";
import { UpdateWardDto } from "./dto/update-ward.dto";
import { PrismaService, RenderService } from "@app/common";
import { DepartmentsService } from "@api/departments/departments.service";
import { elPerPage } from "@app/common/constants";
import { PageParamsDto } from "@app/common/dto";
import { Request } from "express";

@Injectable()
export class WardsService {
	readonly COLUMNS = ["Номер палаты", "Кол-во свободных коек", "Вместительность", "Отделение", "Корпус", "Больница"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly departmentsService: DepartmentsService,
	) {}

	async create(dto: CreateWardDto) {
		if (dto.bedsAvailable && dto.bedsAvailable > dto.capacity) throw new BadRequestException(`Число свободных коек не может быть больше вместительности палаты`);

		await this.departmentsService.findOne(dto.departmentId);
		return await this.prisma.ward.create({ data: { ...dto, bedsAvailable: dto.bedsAvailable ?? dto.capacity } });
	}

	async filters(id?: number, field: "hospital" | "department" = "hospital") {
		const wards = await this.prisma.ward.findMany({
			select: { id: true, number: true },
			where: !id ? {} : field === "hospital" ? { department: { building: { hospitalId: id } } } : field === "department" ? { departmentId: id } : {},
		});
		return wards.map((el) => ({ value: el.id, text: el.number }));
	}

	async findAll(params: PageParamsDto, req: Request) {
		const wards = await this.prisma.ward.findMany({
			include: { department: { select: { title: true, building: { select: { title: true, hospital: { select: { title: true } } } } } } },
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: wards.map((ward) => ({
					id: ward.id,
					number: ward.number,
					bedsAvailable: ward.bedsAvailable,
					capacity: ward.capacity,
					department: ward.department.title,
					building: ward.department.building.title,
					hospital: ward.department.building.hospital.title,
				})),
				totalPages: Math.ceil((await this.prisma.ward.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const ward = await this.prisma.ward.findFirst({
			where: { id },
			include: { department: { select: { buildingId: true, building: { select: { hospitalId: true } } } } },
		});
		if (!ward) throw new NotFoundException(`Палата c ID ${id} не найдено`);

		return {
			id: ward.id,
			number: ward.number,
			bedsAvailable: ward.bedsAvailable,
			capacity: ward.capacity,
			departmentId: ward.departmentId,
			buildingId: ward.department.buildingId,
			hospitalId: ward.department.building.hospitalId,
		};
	}

	async update(id: number, dto: UpdateWardDto) {
		const ward = await this.prisma.ward.findFirst({ select: { id: true }, where: { id } });
		if (!ward) throw new NotFoundException(`Палата c ID ${id} не найдено`);

		if (dto.departmentId) await this.departmentsService.findOne(dto.departmentId);
		return await this.prisma.ward.update({ where: { id }, data: dto });
	}

	async remove(id: number) {
		const ward = await this.prisma.ward.findFirst({ select: { id: true }, where: { id } });
		if (!ward) throw new NotFoundException(`Палата c ID ${id} не найдено`);

		return await this.prisma.ward.delete({ select: { id: true }, where: { id } });
	}
}
