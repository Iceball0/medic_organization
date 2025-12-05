import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateAmbulatoryVisitDto } from "./dto/create-ambulatory_visit.dto";
import { UpdateAmbulatoryVisitDto } from "./dto/update-ambulatory_visit.dto";
import { PrismaService, RenderService } from "@app/common";
import { AmbulatoryCardsService } from "@api/ambulatory_cards/ambulatory_cards.service";
import { PatientsService } from "@api/patients/patients.service";
import { CabinetsService } from "@api/cabinets/cabinets.service";
import { formatDate, formatShortName } from "@app/common/utils";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class AmbulatoryVisitsService {
	readonly COLUMNS = ["Дата посещения", "Заключение", "Рецепт", "Пациент", "Кабинет"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly ambulatoryCardsService: AmbulatoryCardsService,
		private readonly patientsService: PatientsService,
		private readonly cabinetsService: CabinetsService,
	) {}

	async create(dto: CreateAmbulatoryVisitDto) {
		await this.ambulatoryCardsService.findOne(dto.ambulatoryCardId);
		await this.patientsService.findOne(dto.patientId);
		await this.cabinetsService.findOne(dto.cabinetId);

		return await this.prisma.ambulatoryVisit.create({ data: { ...dto, date: new Date(dto.date) } });
	}

	async findAll(params: PageParamsDto, req: Request) {
		const ambulatoryVisits = await this.prisma.ambulatoryVisit.findMany({
			include: {
				patient: { select: { lastName: true, firstName: true, patronymic: true } },
				cabinet: { select: { number: true } },
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: ambulatoryVisits.map((ambulatoryVisit) => ({
					id: ambulatoryVisit.id,
					date: formatDate(ambulatoryVisit.date),
					report: ambulatoryVisit.report,
					prescription: ambulatoryVisit.prescription,
					patient: formatShortName(ambulatoryVisit.patient.lastName, ambulatoryVisit.patient.firstName, ambulatoryVisit.patient.patronymic),
					cabinet: ambulatoryVisit.cabinet.number,
				})),
				totalPages: Math.ceil((await this.prisma.ambulatoryVisit.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const ambulatoryVisit = await this.prisma.ambulatoryVisit.findFirst({ where: { id }, include: { cabinet: { select: { polyclinicId: true } } } });
		if (!ambulatoryVisit) throw new NotFoundException(`Посещение c ID ${id} не найдено`);

		return {
			id: ambulatoryVisit.id,
			date: formatDate(ambulatoryVisit.date, "en-CA"),
			report: ambulatoryVisit.report,
			prescription: ambulatoryVisit.prescription,
			ambulatoryCardId: ambulatoryVisit.ambulatoryCardId,
			patientId: ambulatoryVisit.patientId,
			polyclinicId: ambulatoryVisit.cabinet.polyclinicId,
			cabinetId: ambulatoryVisit.cabinetId,
		};
	}

	async update(id: number, dto: UpdateAmbulatoryVisitDto) {
		const ambulatoryVisit = await this.prisma.ambulatoryVisit.findFirst({ select: { id: true }, where: { id } });
		if (!ambulatoryVisit) throw new NotFoundException(`Посещение c ID ${id} не найдено`);

		if (dto.ambulatoryCardId) await this.ambulatoryCardsService.findOne(dto.ambulatoryCardId);
		if (dto.patientId) await this.patientsService.findOne(dto.patientId);
		if (dto.cabinetId) await this.cabinetsService.findOne(dto.cabinetId);

		return await this.prisma.ambulatoryVisit.update({ where: { id }, data: { ...dto, date: dto.date ? new Date(dto.date) : undefined } });
	}

	async remove(id: number) {
		const ambulatoryVisit = await this.prisma.ambulatoryVisit.findFirst({ select: { id: true }, where: { id } });
		if (!ambulatoryVisit) throw new NotFoundException(`Посещение c ID ${id} не найдено`);

		return await this.prisma.ambulatoryVisit.delete({ select: { id: true }, where: { id } });
	}
}
