import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateSpecialtyDto } from "./dto/create-specialty.dto";
import { UpdateSpecialtyDto } from "./dto/update-specialty.dto";
import { PrismaService, RenderService } from "@app/common";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class SpecialtiesService {
	readonly COLUMNS = ["Название", "Коэф вреда", "Доп отпускные", "Может ли оперировать"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
	) {}

	async create(dto: CreateSpecialtyDto) {
		return await this.prisma.specialty.create({ data: dto });
	}

	async filters() {
		const specialties = await this.prisma.specialty.findMany({ select: { id: true, title: true } });
		return specialties.map((el) => ({ value: el.id, text: el.title }));
	}

	async findAll(params: PageParamsDto, req: Request) {
		const specialties = await this.prisma.specialty.findMany({ skip: ((params?.page ?? 1) - 1) * elPerPage, take: elPerPage });

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: specialties.map((specialty) => ({
					id: specialty.id,
					title: specialty.title,
					harmCoef: specialty.harmCoef,
					additionalVacation: specialty.additionalVacation,
					canOperate: specialty.canOperate ? "Да" : "Нет",
				})),
				totalPages: Math.ceil((await this.prisma.specialty.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const specialty = await this.prisma.specialty.findFirst({ where: { id } });
		if (!specialty) throw new NotFoundException(`Специальность c ID ${id} не найдена`);

		return {
			id: specialty.id,
			title: specialty.title,
			harmCoef: specialty.harmCoef,
			additionalVacation: specialty.additionalVacation,
			canOperate: specialty.canOperate,
		};
	}

	async update(id: number, dto: UpdateSpecialtyDto) {
		const specialty = await this.prisma.specialty.findFirst({ select: { id: true }, where: { id } });
		if (!specialty) throw new NotFoundException(`Специальность c ID ${id} не найдена`);

		return await this.prisma.specialty.update({ where: { id }, data: dto });
	}

	async remove(id: number) {
		const specialty = await this.prisma.specialty.findFirst({ select: { id: true }, where: { id } });
		if (!specialty) throw new NotFoundException(`Специальность c ID ${id} не найдена`);

		return await this.prisma.specialty.delete({ select: { id: true }, where: { id } });
	}
}
