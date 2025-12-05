import { formatDate, formatShortName } from "@app/common/utils";
import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateAmbulatoryCardDto } from "./dto/create-ambulatory_card.dto";
import { UpdateAmbulatoryCardDto } from "./dto/update-ambulatory_card.dto";
import { PrismaService, RenderService } from "@app/common";
import { PatientsService } from "@api/patients/patients.service";
import { PolyclinicsService } from "@api/polyclinics/polyclinics.service";
import { PatientConditionEnum } from "@api/hospitalizations/hospitalizations.service";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class AmbulatoryCardsService {
	readonly COLUMNS = ["Температура", "Состояние", "Заключение", "Дата поступления", "Дата выписки", "Пациент", "Поликлиника"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly patientsService: PatientsService,
		private readonly polyclinicsService: PolyclinicsService,
	) {}

	async create(dto: CreateAmbulatoryCardDto) {
		await this.patientsService.findOne(dto.patientId);
		await this.polyclinicsService.findOne(dto.polyclinicId);

		return await this.prisma.ambulatoryCard.create({
			data: { ...dto, admissionDate: new Date(dto.admissionDate), dischargeDate: dto.dischargeDate ? new Date(dto.dischargeDate) : undefined },
		});
	}

	async filters() {
		const cards = await this.prisma.ambulatoryCard.findMany({
			include: { patient: { select: { lastName: true, firstName: true, patronymic: true } } },
		});
		return {
			conditions: [
				{ value: "satisfactory", text: PatientConditionEnum.satisfactory },
				{ value: "moderate_severity", text: PatientConditionEnum.moderate_severity },
				{ value: "severe", text: PatientConditionEnum.severe },
				{ value: "extremely_severe", text: PatientConditionEnum.extremely_severe },
			],
			cards: cards.map((el) => ({ value: el.id, text: `${formatShortName(el.patient.lastName, el.patient.firstName, el.patient.patronymic)} от ${formatDate(el.admissionDate)}` })),
		};
	}

	async findAll(params: PageParamsDto, req: Request) {
		const ambulatoryCards = await this.prisma.ambulatoryCard.findMany({
			include: {
				patient: { select: { lastName: true, firstName: true, patronymic: true } },
				polyclinic: { select: { title: true } },
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: ambulatoryCards.map((ambulatoryCard) => ({
					id: ambulatoryCard.id,
					temperature: ambulatoryCard.temperature,
					condition: PatientConditionEnum[ambulatoryCard.condition],
					report: ambulatoryCard.report,
					admissionDate: formatDate(ambulatoryCard.admissionDate),
					dischargeDate: ambulatoryCard.dischargeDate ? formatDate(ambulatoryCard.dischargeDate) : "",
					patient: formatShortName(ambulatoryCard.patient.lastName, ambulatoryCard.patient.firstName, ambulatoryCard.patient.patronymic),
					polyclinic: ambulatoryCard.polyclinic.title,
				})),
				totalPages: Math.ceil((await this.prisma.ambulatoryCard.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const ambulatoryCard = await this.prisma.ambulatoryCard.findFirst({ where: { id } });
		if (!ambulatoryCard) throw new NotFoundException(`Амбулаторная карточка c ID ${id} не найдена`);

		return {
			id: ambulatoryCard.id,
			temperature: ambulatoryCard.temperature,
			condition: ambulatoryCard.condition,
			report: ambulatoryCard.report,
			admissionDate: formatDate(ambulatoryCard.admissionDate, "en-CA"),
			dischargeDate: ambulatoryCard.dischargeDate ? formatDate(ambulatoryCard.dischargeDate, "en-CA") : "",
			patientId: ambulatoryCard.patientId,
			polyclinicId: ambulatoryCard.polyclinicId,
		};
	}

	async update(id: number, dto: UpdateAmbulatoryCardDto) {
		const ambulatoryCard = await this.prisma.ambulatoryCard.findFirst({ select: { id: true }, where: { id } });
		if (!ambulatoryCard) throw new NotFoundException(`Амбулаторная карточка c ID ${id} не найдена`);

		if (dto.patientId) await this.patientsService.findOne(dto.patientId);
		if (dto.polyclinicId) await this.polyclinicsService.findOne(dto.polyclinicId);

		return await this.prisma.ambulatoryCard.update({
			where: { id },
			data: { ...dto, admissionDate: dto.admissionDate ? new Date(dto.admissionDate) : undefined, dischargeDate: dto.dischargeDate ? new Date(dto.dischargeDate) : undefined },
		});
	}

	async remove(id: number) {
		const ambulatoryCard = await this.prisma.ambulatoryCard.findFirst({ select: { id: true }, where: { id } });
		if (!ambulatoryCard) throw new NotFoundException(`Амбулаторная карточка c ID ${id} не найдена`);

		return await this.prisma.ambulatoryCard.delete({ select: { id: true }, where: { id } });
	}
}
