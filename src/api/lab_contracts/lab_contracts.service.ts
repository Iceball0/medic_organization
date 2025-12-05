import { HospitalsService } from "@api/hospitals/hospitals.service";
import { LabsService } from "@api/labs/labs.service";
import { PolyclinicsService } from "@api/polyclinics/polyclinics.service";
import { PrismaService, RenderService } from "@app/common";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateLabContractDto } from "./dto/create-lab_contract.dto";
import { UpdateLabContractDto } from "./dto/update-lab_contract.dto";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class LabContractsService {
	readonly COLUMNS = ["Лаборатория", "Больница", "Поликлиника"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly labsService: LabsService,
		private readonly hospitalsService: HospitalsService,
		private readonly polyclinicsService: PolyclinicsService,
	) {}

	async create(dto: CreateLabContractDto) {
		await this.labsService.findOne(dto.labId);
		if (!dto.hospitalId && !dto.polyclinicId) throw new BadRequestException(`Должен быть ID больницы или поликлиники`);

		if (dto.hospitalId) await this.hospitalsService.findOne(dto.hospitalId);
		else if (dto.polyclinicId) await this.polyclinicsService.findOne(dto.polyclinicId);

		return await this.prisma.labContract.create({ data: dto });
	}

	async findAll(params: PageParamsDto, req: Request) {
		const labContracts = await this.prisma.labContract.findMany({
			include: {
				laboratory: { select: { title: true } },
				hospital: { select: { title: true } },
				polyclinic: { select: { title: true } },
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: labContracts.map((labContract) => ({
					id: labContract.id,
					lab: labContract.laboratory.title,
					hospital: labContract.hospital?.title,
					polyclinic: labContract.polyclinic?.title,
				})),
				totalPages: Math.ceil((await this.prisma.labContract.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const labContract = await this.prisma.labContract.findFirst({ where: { id } });
		if (!labContract) throw new NotFoundException(`Контракт c ID ${id} не найден`);

		return {
			id: labContract.id,
			labId: labContract.labId,
			hospitalId: labContract.hospitalId,
			polyclinicId: labContract.polyclinicId,
		};
	}

	async update(id: number, dto: UpdateLabContractDto) {
		const data = { ...dto };
		const labContract = await this.prisma.labContract.findFirst({ where: { id } });
		if (!labContract) throw new NotFoundException(`Контракт c ID ${id} не найден`);

		if (data.hospitalId) {
			if (labContract.polyclinicId) data.polyclinicId = null;
			await this.hospitalsService.findOne(data.hospitalId);
		} else if (data.polyclinicId) {
			if (labContract.hospitalId) data.hospitalId = null;
			await this.polyclinicsService.findOne(data.polyclinicId);
		}

		return await this.prisma.labContract.update({ where: { id }, data });
	}

	async remove(id: number) {
		const labContract = await this.prisma.labContract.findFirst({ select: { id: true }, where: { id } });
		if (!labContract) throw new NotFoundException(`Контракт c ID ${id} не найден`);

		return await this.prisma.labContract.delete({ select: { id: true }, where: { id } });
	}
}
