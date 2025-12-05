import { PrismaService, RenderService } from "@app/common";
import { formatDate, formatShortName } from "@app/common/utils";
import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateOperationDto } from "./dto/create-operation.dto";
import { FindAllOperations } from "./dto/operations-params.dto";
import { UpdateOperationDto } from "./dto/update-operation.dto";
import { HospitalizationsService } from "@api/hospitalizations/hospitalizations.service";
import { PatientsService } from "@api/patients/patients.service";
import { DoctorsService } from "@api/doctors/doctors.service";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class OperationsService {
	readonly QUERY_COLUMNS = ["Пациент", "Доктор", "Дата операции", "Успешно ли"];
	readonly COLUMNS = ["Дата операции", "Заключение", "Успешно ли", "Пациент", "Доктор"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly hospitalizationsService: HospitalizationsService,
		private readonly patientsService: PatientsService,
		private readonly doctorsService: DoctorsService,
	) {}

	async create(dto: CreateOperationDto) {
		await this.hospitalizationsService.findOne(dto.hospitalizationId);
		await this.patientsService.findOne(dto.patientId);
		await this.doctorsService.findOne(dto.doctorId);

		return await this.prisma.operation.create({ data: { ...dto, date: new Date(dto.date) } });
	}

	async queryAll(params: FindAllOperations) {
		const operations = await this.prisma.operation.findMany({
			where: {
				hospitalization: {
					...(params.hospital_id || params.polyclinic_id
						? {
								ward: {
									department: {
										building: {
											hospital: {
												...(params.hospital_id ? { id: params.hospital_id } : {}),
												...(params.polyclinic_id ? { polyclinics: { some: { id: params.polyclinic_id } } } : {}),
											},
										},
									},
								},
							}
						: {}),
				},
				doctorId: params.doctor_id,
				...(params.start_date || params.end_date
					? {
							date: {
								...(params.start_date ? { gte: new Date(params.start_date) } : {}),
								...(params.end_date ? { lte: new Date(params.end_date) } : {}),
							},
						}
					: {}),
			},
			include: {
				patient: { select: { firstName: true, lastName: true, patronymic: true } },
				doctor: { include: { staff: { select: { firstName: true, lastName: true, patronymic: true } } } },
			},
		});

		const result = operations.map((operation) => ({
			id: operation.id,
			patient: formatShortName(operation.patient.lastName, operation.patient.firstName, operation.patient.patronymic),
			doctor: formatShortName(operation.doctor.staff.lastName, operation.doctor.staff.firstName, operation.doctor.staff.patronymic),
			date: formatDate(operation.date),
			isSuccess: operation.isSuccess !== null ? (operation.isSuccess ? "Да" : "Нет") : "Ещё не известно",
		}));

		return this.renderService.render("partials/table", {
			data: {
				columns: this.QUERY_COLUMNS,
				data: result,
				result: {},
			},
		});
	}

	async findAll(params: PageParamsDto, req: Request) {
		const operations = await this.prisma.operation.findMany({
			include: {
				patient: { select: { firstName: true, lastName: true, patronymic: true } },
				doctor: { include: { staff: { select: { firstName: true, lastName: true, patronymic: true } } } },
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: operations.map((operation) => ({
					id: operation.id,
					date: formatDate(operation.date),
					report: operation.report,
					isSuccess: operation.isSuccess !== null ? (operation.isSuccess ? "Да" : "Нет") : "Ещё не известно",
					patient: formatShortName(operation.patient.lastName, operation.patient.firstName, operation.patient.patronymic),
					doctor: formatShortName(operation.doctor.staff.lastName, operation.doctor.staff.firstName, operation.doctor.staff.patronymic),
				})),
				totalPages: Math.ceil((await this.prisma.operation.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const operation = await this.prisma.operation.findFirst({ where: { id } });
		if (!operation) throw new NotFoundException(`Операция c ID ${id} не найдена`);

		return {
			id: operation.id,
			date: formatDate(operation.date, "en-CA"),
			report: operation.report,
			isSuccess: operation.isSuccess,
			hospitalizationId: operation.hospitalizationId,
			patientId: operation.patientId,
			doctor: operation.doctorId,
		};
	}

	async update(id: number, dto: UpdateOperationDto) {
		const data = { ...dto };
		const operation = await this.prisma.operation.findFirst({ select: { id: true, isSuccess: true }, where: { id } });
		if (!operation) throw new NotFoundException(`Операция c ID ${id} не найдена`);

		if (data.hospitalizationId) await this.hospitalizationsService.findOne(data.hospitalizationId);
		if (data.patientId) await this.patientsService.findOne(data.patientId);
		if (data.doctorId) await this.doctorsService.findOne(data.doctorId);

		if (operation.isSuccess !== null && dto.isSuccess === undefined) data.isSuccess = null;

		return await this.prisma.operation.update({ where: { id }, data: { ...data, date: data.date ? new Date(data.date) : undefined } });
	}

	async remove(id: number) {
		const operation = await this.prisma.operation.findFirst({ select: { id: true }, where: { id } });
		if (!operation) throw new NotFoundException(`Операция c ID ${id} не найдена`);

		return await this.prisma.operation.delete({ select: { id: true }, where: { id } });
	}
}
