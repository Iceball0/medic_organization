import { PrismaService, RenderService } from "@app/common";
import { formatDate, formatShortName, fullYearsDiff } from "@app/common/utils";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreatePatientDto } from "./dto/create-patient.dto";
import { FindAllPatients } from "./dto/patients-params.dto";
import { UpdatePatientDto } from "./dto/update-patient.dto";
import { SexEnum } from "@api/staff/staff.service";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

export enum PatientConditionEnum {
	satisfactory = "Удовлитворительное",
	moderate_severity = "Средней тяжести",
	severe = "Тяжёлое",
	extremely_severe = "Крайне тяжёлое",
}

@Injectable()
export class PatientsService {
	readonly QUERY_COLUMNS = ["Имя", "Возраст", "Телефон", "Электронная почта", "Дата поступления", "Температура", "Состояние", "Лечащий врач(-и)"];
	readonly COLUMNS = ["Фамилия", "Имя", "Отчество", "Дата рождения", "Пол", "Адрес", "Телефон", "Электронная почта"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
	) {}

	async create(dto: CreatePatientDto) {
		if (dto.phone) {
			const patientByPhone = await this.prisma.patient.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (patientByPhone) throw new BadRequestException(`Пациент с телефоном ${dto.phone} уже существует`);
		}
		if (dto.email) {
			const patientByEmail = await this.prisma.patient.findFirst({ select: { id: true }, where: { email: dto.email } });
			if (patientByEmail) throw new BadRequestException(`Пациент с почтой ${dto.email} уже существует`);
		}

		return await this.prisma.patient.create({ data: { ...dto, birthday: new Date(dto.birthday) } });
	}

	async filters() {
		const patients = await this.prisma.patient.findMany({ select: { id: true, lastName: true, firstName: true, patronymic: true } });
		return patients.map((el) => ({ value: el.id, text: formatShortName(el.lastName, el.firstName, el.patronymic) }));
	}

	async queryAll(params: FindAllPatients) {
		const isPolyclinicPage = !!params.polyclinic_id;

		const patients = await this.prisma.patient.findMany({
			where: Object.keys(params).length
				? {
						...(isPolyclinicPage
							? {
									ambulatoryCards: {
										some: {
											...(params.polyclinic_id ? { polyclinicId: params.polyclinic_id } : {}),
											...(params.end_date ? { admissionDate: { lte: new Date(params.end_date) } } : {}),
											...(params.start_date ? { OR: [{ dischargeDate: { gte: new Date(params.start_date) } }, { dischargeDate: null }] } : {}),
											...(params.doctor_id || params.specialty_id
												? {
														ambulatoryVisits: {
															some: {
																cabinet: {
																	employment: {
																		some: {
																			dismissalDate: null,
																			...(params.doctor_id ? { staffId: params.doctor_id } : {}),
																			...(params.specialty_id ? { staff: { doctor: { specialtyId: params.specialty_id } } } : {}),
																		},
																	},
																},
															},
														},
													}
												: {}),
										},
									},
								}
							: params.hospital_id || params.department_id || params.ward_id || params.doctor_id
								? {
										hospitalizations: {
											some: {
												...(params.hospital_id || params.department_id
													? {
															ward: {
																...(params.hospital_id ? { department: { building: { hospitalId: params.hospital_id } } } : {}),
																...(params.department_id ? { departmentId: params.department_id } : {}),
															},
														}
													: {}),
												...(params.doctor_id ? { doctorId: params.doctor_id } : {}),
												...(params.specialty_id ? { doctor: { specialtyId: params.specialty_id } } : {}),
												...(params.ward_id ? { wardId: params.ward_id } : {}),
												...(params.end_date ? { admissionDate: { lte: new Date(params.end_date) } } : {}),
												...(params.start_date ? { OR: [{ dischargeDate: { gte: new Date(params.start_date) } }, { dischargeDate: null }] } : {}),
											},
										},
									}
								: {}),
					}
				: {},
			include: {
				_count: {
					select: { hospitalizations: true, ambulatoryCards: true },
				},
				hospitalizations: {
					select: { condition: true, temperature: true, admissionDate: true, doctor: { select: { staff: { select: { firstName: true, lastName: true, patronymic: true } } } } },
					orderBy: { admissionDate: "desc" },
					take: 1,
				},
				ambulatoryCards: {
					select: {
						condition: true,
						temperature: true,
						admissionDate: true,
						ambulatoryVisits: {
							select: {
								cabinet: {
									select: {
										employment: {
											select: { staff: { select: { id: true, firstName: true, lastName: true, patronymic: true } } },
											where: { dismissalDate: null },
											orderBy: { employmentDate: "desc" },
											take: 1,
										},
									},
								},
							},
						},
					},
					orderBy: { admissionDate: "desc" },
					take: 1,
				},
			},
		});

		const result = patients.map((patient) => {
			const doctors = isPolyclinicPage
				? patient.ambulatoryCards[0].ambulatoryVisits.reduce(
						(
							acc: Array<{
								id: number;
								firstName: string;
								lastName: string;
								patronymic: string | null;
							}>,
							visit,
						) => {
							const doctor = visit.cabinet.employment[0]?.staff;
							if (doctor && !acc.find((itm) => itm.id === doctor.id)) acc.push(doctor);
							return acc;
						},
						[],
					)
				: [patient.hospitalizations[0]?.doctor.staff];

			return {
				id: patient.id,
				name: formatShortName(patient.lastName, patient.firstName, patient.patronymic),
				age: fullYearsDiff(patient.birthday),
				phone: patient.phone,
				email: patient.email,
				admissionDate: formatDate(isPolyclinicPage ? patient.ambulatoryCards[0].admissionDate : patient.hospitalizations[0].admissionDate),
				temperature: isPolyclinicPage ? patient.ambulatoryCards[0].temperature : patient.hospitalizations[0].temperature,
				condition: PatientConditionEnum[isPolyclinicPage ? patient.ambulatoryCards[0].condition : patient.hospitalizations[0].condition],
				doctor: doctors.length ? doctors.map((doctor) => formatShortName(doctor.lastName, doctor.firstName, doctor.patronymic)).join(", ") : "",
			};
		});

		return this.renderService.render("partials/table", {
			data: {
				columns: this.QUERY_COLUMNS,
				data: result,
				result: {},
				isClickable: false,
			},
		});
	}

	async findAll(params: PageParamsDto, req: Request) {
		const patients = await this.prisma.patient.findMany({ skip: ((params?.page ?? 1) - 1) * elPerPage, take: elPerPage });

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: patients.map((patient) => ({
					id: patient.id,
					firstName: patient.firstName,
					lastName: patient.lastName,
					patronymic: patient.patronymic,
					birthday: formatDate(patient.birthday),
					sex: SexEnum[patient.sex],
					address: patient.address,
					phone: patient.phone,
					email: patient.email,
				})),
				totalPages: Math.ceil((await this.prisma.patient.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const patient = await this.prisma.patient.findFirst({ where: { id } });
		if (!patient) throw new NotFoundException(`Пациент c ID ${id} не найден`);

		return {
			id: patient.id,
			firstName: patient.firstName,
			lastName: patient.lastName,
			patronymic: patient.patronymic,
			birthday: formatDate(patient.birthday, "en-CA"),
			sex: patient.sex,
			address: patient.address,
			phone: patient.phone,
			email: patient.email,
		};
	}

	async update(id: number, dto: UpdatePatientDto) {
		const patient = await this.prisma.patient.findFirst({ select: { id: true, phone: true, email: true }, where: { id } });
		if (!patient) throw new NotFoundException(`Пациент c ID ${id} не найден`);

		if (dto.phone && dto.phone !== patient.phone) {
			const patientByPhone = await this.prisma.patient.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (patientByPhone) throw new BadRequestException(`Пациент с телефоном ${dto.phone} уже существует`);
		}
		if (dto.email && dto.email !== patient.email) {
			const patientByEmail = await this.prisma.patient.findFirst({ select: { id: true }, where: { email: dto.email } });
			if (patientByEmail) throw new BadRequestException(`Пациент с почтой ${dto.email} уже существует`);
		}

		return await this.prisma.patient.update({ where: { id }, data: { ...dto, birthday: dto.birthday ? new Date(dto.birthday) : undefined } });
	}

	async remove(id: number) {
		const patient = await this.prisma.patient.findFirst({ select: { id: true }, where: { id } });
		if (!patient) throw new NotFoundException(`Пациент c ID ${id} не найден`);

		return await this.prisma.patient.delete({ select: { id: true }, where: { id } });
	}
}
