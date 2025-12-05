import { LabProfilesService, LabProfileTypeEnum } from "@api/lab_profiles/lab_profiles.service";
import { PatientsService } from "@api/patients/patients.service";
import { PrismaService, RenderService } from "@app/common";
import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateLabTestDto } from "./dto/create-lab_test.dto";
import { UpdateLabTestDto } from "./dto/update-lab_test.dto";
import { formatDate, formatShortName } from "@app/common/utils";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class LabTestsService {
	readonly COLUMNS = ["Дата проведения", "Заключение", "Лаборатория", "Профиль", "Пациент"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly labProfilesService: LabProfilesService,
		private readonly patientsService: PatientsService,
	) {}

	async create(dto: CreateLabTestDto) {
		await this.labProfilesService.findOne(dto.labProfileId);
		await this.patientsService.findOne(dto.patientId);

		return await this.prisma.labTest.create({ data: { ...dto, date: new Date(dto.date) } });
	}

	async findAll(params: PageParamsDto, req: Request) {
		const labTests = await this.prisma.labTest.findMany({
			include: {
				labProfile: { select: { profile_type: true, laboratory: { select: { title: true } } } },
				patient: { select: { firstName: true, lastName: true, patronymic: true } },
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: labTests.map((labTest) => ({
					id: labTest.id,
					date: formatDate(labTest.date),
					report: labTest.report,
					lab: labTest.labProfile.laboratory.title,
					profile: LabProfileTypeEnum[labTest.labProfile.profile_type],
					patient: formatShortName(labTest.patient.lastName, labTest.patient.firstName, labTest.patient.patronymic),
				})),
				totalPages: Math.ceil((await this.prisma.labTest.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const labTest = await this.prisma.labTest.findFirst({
			where: { id },
			include: {
				labProfile: { select: { labId: true } },
			},
		});
		if (!labTest) throw new NotFoundException(`Лабораторный тест c ID ${id} не найден`);

		return {
			id: labTest.id,
			date: formatDate(labTest.date, "en-CA"),
			report: labTest.report,
			labProfileId: labTest.labProfileId,
			labId: labTest.labProfile.labId,
			patientId: labTest.patientId,
		};
	}

	async update(id: number, dto: UpdateLabTestDto) {
		const labTest = await this.prisma.labTest.findFirst({ select: { id: true }, where: { id } });
		if (!labTest) throw new NotFoundException(`Лабораторный тест c ID ${id} не найден`);

		if (dto.labProfileId) await this.labProfilesService.findOne(dto.labProfileId);
		if (dto.patientId) await this.patientsService.findOne(dto.patientId);

		return await this.prisma.labTest.update({ where: { id }, data: { ...dto, date: dto.date ? new Date(dto.date) : undefined } });
	}

	async remove(id: number) {
		const labTest = await this.prisma.labTest.findFirst({ select: { id: true }, where: { id } });
		if (!labTest) throw new NotFoundException(`Лабораторный тест c ID ${id} не найден`);

		return await this.prisma.labTest.delete({ select: { id: true }, where: { id } });
	}
}
