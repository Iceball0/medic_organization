import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateCabinetDto } from "./dto/create-cabinet.dto";
import { UpdateCabinetDto } from "./dto/update-cabinet.dto";
import { PrismaService, RenderService } from "@app/common";
import { FindAllCabinets } from "./dto/cabinets-params.dto";
import { formatShortName, tableResults } from "@app/common/utils";
import { PolyclinicsService } from "@api/polyclinics/polyclinics.service";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class CabinetsService {
	readonly QUERY_COLUMNS = ["Поликлиника", "Номер кабинета", "Специализация", "Доктора", "Кол-во посещений"];
	readonly COLUMNS = ["Номер кабинета", "Специализация", "Поликлиника"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly polyclinicsService: PolyclinicsService,
	) {}

	async create(dto: CreateCabinetDto) {
		await this.polyclinicsService.findOne(dto.polyclinicId);
		return await this.prisma.cabinet.create({ data: dto });
	}

	async filters(polyclinic_id?: number) {
		const cabinets = await this.prisma.cabinet.findMany({ select: { id: true, number: true }, where: polyclinic_id ? { polyclinicId: polyclinic_id } : {} });
		return cabinets.map((el) => ({ value: el.id, text: el.number }));
	}

	async queryAll(params: FindAllCabinets) {
		const cabinets = await this.prisma.cabinet.findMany({
			where: { polyclinicId: params.polyclinic_id },
			include: {
				polyclinic: { select: { title: true } },
				employment: {
					select: { staff: { select: { firstName: true, lastName: true, patronymic: true } }, position: true },
					where: { dismissalDate: null },
				},
				_count: {
					select: {
						ambulatoryVisits:
							params.start_date || params.end_date
								? {
										where: { date: { ...(params.start_date ? { gte: new Date(params.start_date) } : {}), ...(params.end_date ? { lte: new Date(params.end_date) } : {}) } },
									}
								: true,
					},
				},
			},
		});

		const result = cabinets.map((cabinet) => ({
			id: cabinet.id,
			polyclinic: cabinet.polyclinic.title,
			number: cabinet.number,
			specialization: cabinet.specialization,
			doctors: cabinet.employment.map((emp) => `${emp.position} ${formatShortName(emp.staff.lastName, emp.staff.firstName, emp.staff.patronymic)}`).join(", "),
			visitsCount: cabinet._count.ambulatoryVisits,
		}));

		return this.renderService.render("partials/table", {
			data: {
				columns: this.QUERY_COLUMNS,
				data: result,
				result: tableResults(result, { excludeFields: ["id", "number"] }),
			},
		});
	}

	async findAll(params: PageParamsDto, req: Request) {
		const cabinets = await this.prisma.cabinet.findMany({
			include: { polyclinic: { select: { title: true } } },
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: cabinets.map((cabinet) => ({
					id: cabinet.id,
					number: cabinet.number,
					specialization: cabinet.specialization,
					polyclinic: cabinet.polyclinic.title,
				})),
				totalPages: Math.ceil((await this.prisma.cabinet.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const cabinet = await this.prisma.cabinet.findFirst({
			where: { id },
			include: {
				polyclinic: { select: { title: true } },
			},
		});
		if (!cabinet) throw new NotFoundException(`Кабинет c ID ${id} не найден`);

		return {
			id: cabinet.id,
			number: cabinet.number,
			specialization: cabinet.specialization,
			polyclinic: cabinet.polyclinic.title,
		};
	}

	async update(id: number, dto: UpdateCabinetDto) {
		const cabinet = await this.prisma.cabinet.findFirst({ select: { id: true }, where: { id } });
		if (!cabinet) throw new NotFoundException(`Кабинет c ID ${id} не найден`);

		if (dto.polyclinicId) await this.polyclinicsService.findOne(dto.polyclinicId);
		return await this.prisma.cabinet.update({ where: { id }, data: dto });
	}

	async remove(id: number) {
		const cabinet = await this.prisma.cabinet.findFirst({ select: { id: true }, where: { id } });
		if (!cabinet) throw new NotFoundException(`Кабинет c ID ${id} не найден`);

		return await this.prisma.cabinet.delete({ select: { id: true }, where: { id } });
	}
}
