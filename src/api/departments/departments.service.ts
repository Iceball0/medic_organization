import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateDepartmentDto } from "./dto/create-department.dto";
import { UpdateDepartmentDto } from "./dto/update-department.dto";
import { PrismaService, RenderService } from "@app/common";
import { FindAllDepartments } from "./dto/departments-params.dto";
import { tableResults } from "@app/common/utils";
import { BuildingsService } from "@api/buildings/buildings.service";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class DepartmentsService {
	readonly QUERY_COLUMNS = ["Отделение", "Специализация", "Корпус", "Кол-во палат", "Кол-во пустых палат", "Кол-во коек", "Свободные койки"];
	readonly COLUMNS = ["Отделение", "Специализация", "Корпус", "Больница"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly buildingsService: BuildingsService,
	) {}

	async create(dto: CreateDepartmentDto) {
		await this.buildingsService.findOne(dto.buildingId);
		return await this.prisma.department.create({ data: dto });
	}

	async queryAll(params: FindAllDepartments) {
		const departments = await this.prisma.department.findMany({
			where: {
				building: params.hospital_id ? { hospital: { id: params.hospital_id } } : undefined,
			},
			include: {
				building: { select: { title: true } },
				_count: { select: { wards: true } },
				wards: { select: { bedsAvailable: true, capacity: true } },
			},
		});

		const result = departments.map((department) => ({
			id: department.id,
			title: department.title,
			specialization: department.specialization,
			building: department.building.title,
			wardsCount: department._count.wards,
			emptyWards: department.wards.filter((el) => el.bedsAvailable === el.capacity).length,
			wardsCapacity: department.wards.reduce((sum, b) => sum + b.capacity, 0),
			bedsAvailable: department.wards.reduce((sum, b) => sum + b.bedsAvailable, 0),
		}));

		return this.renderService.render("partials/table", {
			data: {
				columns: this.COLUMNS,
				data: result,
				result: tableResults(result),
			},
		});
	}

	async filters(id?: number, field: "hospital" | "building" = "hospital") {
		const departments = await this.prisma.department.findMany({
			select: { id: true, title: true },
			where: !id ? {} : field === "hospital" ? { building: { hospitalId: id } } : field === "building" ? { buildingId: id } : {},
		});
		return departments.map((el) => ({ value: el.id, text: el.title }));
	}

	async findAll(params: PageParamsDto, req: Request) {
		const departments = await this.prisma.department.findMany({
			include: {
				building: { select: { title: true, hospital: { select: { title: true } } } },
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: departments.map((department) => ({
					id: department.id,
					title: department.title,
					specialization: department.specialization,
					building: department.building.title,
					hospital: department.building.hospital.title,
				})),
				totalPages: Math.ceil((await this.prisma.department.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const department = await this.prisma.department.findFirst({
			where: { id },
			include: {
				building: { select: { hospitalId: true } },
			},
		});
		if (!department) throw new NotFoundException(`Отделение c ID ${id} не найдено`);

		return {
			id: department.id,
			title: department.title,
			specialization: department.specialization,
			buildingId: department.buildingId,
			hospitalId: department.buildingId,
		};
	}

	async update(id: number, dto: UpdateDepartmentDto) {
		const department = await this.prisma.department.findFirst({ select: { id: true }, where: { id } });
		if (!department) throw new NotFoundException(`Отделение c ID ${id} не найдено`);

		if (dto.buildingId) await this.buildingsService.findOne(dto.buildingId);

		return await this.prisma.department.update({ where: { id }, data: dto });
	}

	async remove(id: number) {
		const department = await this.prisma.department.findFirst({ select: { id: true }, where: { id } });
		if (!department) throw new NotFoundException(`Отделение c ID ${id} не найдено`);

		return await this.prisma.department.delete({ select: { id: true }, where: { id } });
	}
}
