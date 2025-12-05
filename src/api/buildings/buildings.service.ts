import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateBuildingDto } from "./dto/create-building.dto";
import { UpdateBuildingDto } from "./dto/update-building.dto";
import { PrismaService, RenderService } from "@app/common";
import { HospitalsService } from "@api/hospitals/hospitals.service";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class BuildingsService {
	readonly COLUMNS = ["Название", "Адрес", "Кол-во этажей", "Больница"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly hospitalsService: HospitalsService,
	) {}

	async create(dto: CreateBuildingDto) {
		await this.hospitalsService.findOne(dto.hospitalId);
		return await this.prisma.building.create({ data: dto });
	}

	async filters(hospital_id?: number) {
		const buildings = await this.prisma.building.findMany({ select: { id: true, title: true }, where: hospital_id ? { hospitalId: hospital_id } : {} });
		return buildings.map((el) => ({ value: el.id, text: el.title }));
	}

	async findAll(params: PageParamsDto, req: Request) {
		const buildings = await this.prisma.building.findMany({
			include: { hospital: { select: { title: true } } },
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: buildings.map((building) => ({
					id: building.id,
					title: building.title,
					address: building.address,
					floors: building.floors,
					hospital: building.hospital?.title,
				})),
				totalPages: Math.ceil((await this.prisma.building.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const building = await this.prisma.building.findFirst({ where: { id } });
		if (!building) throw new NotFoundException(`Корпус c ID ${id} не найден`);

		return {
			id: building.id,
			title: building.title,
			address: building.address,
			floors: building.floors,
			hospitalId: building.hospitalId,
		};
	}

	async update(id: number, dto: UpdateBuildingDto) {
		const building = await this.prisma.building.findFirst({ select: { id: true }, where: { id } });
		if (!building) throw new NotFoundException(`Корпус c ID ${id} не найден`);

		if (dto.hospitalId) await this.hospitalsService.findOne(dto.hospitalId);
		return await this.prisma.building.update({ where: { id }, data: dto });
	}

	async remove(id: number) {
		const building = await this.prisma.building.findFirst({ select: { id: true }, where: { id } });
		if (!building) throw new NotFoundException(`Корпус c ID ${id} не найден`);

		return await this.prisma.building.delete({ select: { id: true }, where: { id } });
	}
}
