import { PrismaService, RenderService } from "@app/common";
import { formatDate, formatShortName } from "@app/common/utils";
import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateHospitalizationDto } from "./dto/create-hospitalization.dto";
import { FindAllHospitalizations } from "./dto/hospitalizations-params.dto";
import { UpdateHospitalizationDto } from "./dto/update-hospitalization.dto";
import { PatientsService } from "@api/patients/patients.service";
import { WardsService } from "@api/wards/wards.service";
import { DoctorsService } from "@api/doctors/doctors.service";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

export enum PatientConditionEnum {
	satisfactory = "Удовлетворительное",
	moderate_severity = "Средней тяжести",
	severe = "Тяжёлое",
	extremely_severe = "Крайне тяжёлое",
}

@Injectable()
export class HospitalizationsService {
	readonly QUERY_COLUMNS = ["Пациент", "Палата", "Состояние", "Температура", "Лечащий врач", "Дата поступления"];
	readonly COLUMNS = ["Температура", "Состояние", "Дата поступления", "Дата выписки", "Заключение", "Выписан ли", "Пациент", "Палата", "Лечащий врач"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly patientsService: PatientsService,
		private readonly wardsService: WardsService,
		private readonly doctorsService: DoctorsService,
	) {}

	async create(dto: CreateHospitalizationDto) {
		await this.patientsService.findOne(dto.patientId);
		await this.wardsService.findOne(dto.wardId);
		await this.doctorsService.findOne(dto.doctorId);

		return await this.prisma.hospitalization.create({
			data: { ...dto, admissionDate: new Date(dto.admissionDate), dischargeDate: dto.dischargeDate ? new Date(dto.dischargeDate) : undefined },
		});
	}

	async queryAll(params: FindAllHospitalizations) {
		const hospitalizations = await this.prisma.hospitalization.findMany({
			where: {
				ward: {
					...(params.ward_id ? { id: params.ward_id } : {}),
					...(params.department_id || params.hospital_id
						? {
								department: {
									...(params.department_id ? { id: params.department_id } : {}),
									...(params.hospital_id ? { building: { hospitalId: params.hospital_id } } : {}),
								},
							}
						: {}),
				},
				doctorId: params.doctor_id,
				...(params.end_date ? { admissionDate: { lte: new Date(params.end_date) } } : {}),
				...(params.start_date ? { OR: [{ dischargeDate: { gte: new Date(params.start_date) } }, { dischargeDate: null }] } : {}),
			},
			include: {
				patient: { select: { firstName: true, lastName: true, patronymic: true } },
				ward: { select: { number: true } },
				doctor: { include: { staff: { select: { firstName: true, lastName: true, patronymic: true } } } },
			},
		});

		const result = hospitalizations.map((hospitalization) => ({
			id: hospitalization.id,
			patient: formatShortName(hospitalization.patient.lastName, hospitalization.patient.firstName, hospitalization.patient.patronymic),
			ward: hospitalization.ward.number,
			condition: PatientConditionEnum[hospitalization.condition],
			temperature: hospitalization.temperature,
			doctor: formatShortName(hospitalization.doctor.staff.lastName, hospitalization.doctor.staff.firstName, hospitalization.doctor.staff.patronymic),
			admissionDate: formatDate(hospitalization.admissionDate),
		}));

		return this.renderService.render("partials/table", {
			data: {
				columns: this.QUERY_COLUMNS,
				data: result,
				result: {},
			},
		});
	}

	async filters() {
		const hospitalizations = await this.prisma.hospitalization.findMany({
			include: { patient: { select: { lastName: true, firstName: true, patronymic: true } } },
		});
		return {
			conditions: [
				{ value: "satisfactory", text: PatientConditionEnum.satisfactory },
				{ value: "moderate_severity", text: PatientConditionEnum.moderate_severity },
				{ value: "severe", text: PatientConditionEnum.severe },
				{ value: "extremely_severe", text: PatientConditionEnum.extremely_severe },
			],
			hospitalizations: hospitalizations.map((el) => ({
				value: el.id,
				text: `${formatShortName(el.patient.lastName, el.patient.firstName, el.patient.patronymic)} от ${formatDate(el.admissionDate)}`,
			})),
		};
	}

	async findAll(params: PageParamsDto, req: Request) {
		const hospitalizations = await this.prisma.hospitalization.findMany({
			include: {
				patient: { select: { firstName: true, lastName: true, patronymic: true } },
				ward: { select: { number: true } },
				doctor: { include: { staff: { select: { firstName: true, lastName: true, patronymic: true } } } },
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: hospitalizations.map((hospitalization) => ({
					id: hospitalization.id,
					temperature: hospitalization.temperature,
					condition: PatientConditionEnum[hospitalization.condition],
					admissionDate: formatDate(hospitalization.admissionDate),
					dischargeDate: hospitalization.dischargeDate ? formatDate(hospitalization.dischargeDate) : "",
					report: hospitalization.report,
					isDischarged: hospitalization.isDischarged ? "Да" : "Нет",
					patient: formatShortName(hospitalization.patient.lastName, hospitalization.patient.firstName, hospitalization.patient.patronymic),
					ward: hospitalization.ward.number,
					doctor: formatShortName(hospitalization.doctor.staff.lastName, hospitalization.doctor.staff.firstName, hospitalization.doctor.staff.patronymic),
				})),
				totalPages: Math.ceil((await this.prisma.hospitalization.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const hospitalization = await this.prisma.hospitalization.findFirst({
			where: { id },
			include: {
				ward: { select: { departmentId: true, department: { select: { building: { select: { hospitalId: true } } } } } },
			},
		});
		if (!hospitalization) throw new NotFoundException(`Госпитализация c ID ${id} не найдена`);

		return {
			id: hospitalization.id,
			temperature: hospitalization.temperature,
			condition: hospitalization.condition,
			admissionDate: formatDate(hospitalization.admissionDate, "en-CA"),
			dischargeDate: hospitalization.dischargeDate ? formatDate(hospitalization.dischargeDate, "en-CA") : "",
			report: hospitalization.report,
			isDischarged: hospitalization.isDischarged,
			patientId: hospitalization.patientId,
			wardId: hospitalization.wardId,
			departmentId: hospitalization.ward.departmentId,
			hospitalId: hospitalization.ward.department.building.hospitalId,
			doctorId: hospitalization.doctorId,
		};
	}

	async update(id: number, dto: UpdateHospitalizationDto) {
		const hospitalization = await this.prisma.hospitalization.findFirst({ select: { id: true }, where: { id } });
		if (!hospitalization) throw new NotFoundException(`Госпитализация c ID ${id} не найдена`);

		if (dto.patientId) await this.patientsService.findOne(dto.patientId);
		if (dto.wardId) await this.wardsService.findOne(dto.wardId);
		if (dto.doctorId) await this.doctorsService.findOne(dto.doctorId);

		return await this.prisma.hospitalization.update({
			where: { id },
			data: { ...dto, admissionDate: dto.admissionDate ? new Date(dto.admissionDate) : undefined, dischargeDate: dto.dischargeDate ? new Date(dto.dischargeDate) : undefined },
		});
	}

	async remove(id: number) {
		const hospitalization = await this.prisma.hospitalization.findFirst({ select: { id: true }, where: { id } });
		if (!hospitalization) throw new NotFoundException(`Госпитализация c ID ${id} не найдена`);

		return await this.prisma.hospitalization.delete({ select: { id: true }, where: { id } });
	}
}
