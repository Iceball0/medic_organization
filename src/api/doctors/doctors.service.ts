import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateDoctorDto } from "./dto/create-doctor.dto";
import { UpdateDoctorDto } from "./dto/update-doctor.dto";
import { PrismaService, RenderService } from "@app/common";
import { FindAllDoctors } from "./dto/doctors-params.dto";
import { formatDate, formatShortName, fullYearsDiff, tableResults } from "@app/common/utils";
import { StaffService } from "@api/staff/staff.service";
import { SpecialtiesService } from "@api/specialties/specialties.service";
import { DoctorDegree, DoctorRank } from "@prisma/client";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

export enum DoctorDegreeEnum {
	candidate = "Кандидат",
	doctor = "Доктор",
}

export enum DoctorRankEnum {
	docent = "Доцент",
	professor = "Профессор",
}

const min_experience_filter = (employmentDate: Date, min_experience_year?: Date) => (min_experience_year ? employmentDate <= min_experience_year : true);
const min_operations_filter = (operationsCount: number, min_operations?: number) => (min_operations ? operationsCount >= min_operations : true);

@Injectable()
export class DoctorsService {
	readonly QUERY_COLUMNS = ["Имя", "Специальность", "Место работы", "Опыт работы", "Степень", "Звание", "Кол-во операций", "Кол-во госпитализаций", "Загрузка", "Среднее пациентов в день"];
	readonly COLUMNS = ["Имя", "Специальность", "Степень", "Звание", "Кол-во отпускных"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly staffService: StaffService,
		private readonly specialtiesService: SpecialtiesService,
	) {}

	async create(dto: CreateDoctorDto) {
		await this.staffService.findOne(dto.staffId);
		await this.specialtiesService.findOne(dto.specialtyId);

		return await this.prisma.doctor.create({ data: dto });
	}

	async queryAll(params: FindAllDoctors) {
		const curr_date = new Date();
		const min_experience_year = params.min_experience ? new Date() : undefined;
		if (min_experience_year && params.min_experience) min_experience_year.setFullYear(min_experience_year.getFullYear() - params.min_experience);

		const query = await this.prisma.doctor.findMany({
			where: {
				staff: {
					employment: {
						some: {
							dismissalDate: null,
							...(params.hospital_id ? { department: { building: { hospitalId: params.hospital_id } } } : {}),
							...(params.polyclinic_id ? { cabinet: { polyclinicId: params.polyclinic_id } } : {}),
						},
					},
				},
				specialtyId: params.specialty_id,
				degree: params.degree as DoctorDegree,
				rank: params.rank as DoctorRank,
			},
			include: {
				staff: {
					select: {
						firstName: true,
						lastName: true,
						patronymic: true,
						employment: {
							select: {
								employmentDate: true,
								dismissalDate: true,
								cabinet: { select: { id: true, polyclinic: { select: { title: true } } } },
								department: { select: { building: { select: { hospital: { select: { title: true } } } } } },
							},
							orderBy: { employmentDate: "asc" },
						},
					},
				},
				specialty: { select: { title: true } },
				hospitalizations: { select: { patientId: true }, where: { dischargeDate: null } },
				_count: {
					select: { operations: true, hospitalizations: true },
				},
			},
		});

		const patientsByDayMap = new Map<string, number>();

		const doctors = await Promise.all(
			query.map(async (el) => {
				const cabinetsId = el.staff.employment.map((emp) => emp.cabinet?.id).filter(Boolean) as number[];
				const patientsByDay = await this.prisma.ambulatoryVisit.groupBy({
					by: ["date"],
					where: {
						cabinetId: { in: cabinetsId },
						date: { ...(params.start_date ? { gte: new Date(params.start_date) } : {}), ...(params.end_date ? { lte: new Date(params.end_date) } : {}) },
					},
					_count: {
						patientId: true,
					},
				});

				let totalPatients = 0;
				for (const pbd of patientsByDay) {
					const date = formatDate(pbd.date);
					if (!patientsByDayMap.has(date)) patientsByDayMap.set(date, 0);
					patientsByDayMap.set(date, patientsByDayMap.get(date)! + pbd._count.patientId);
					totalPatients += pbd._count.patientId;
				}

				return { ...el, patientsAvg: patientsByDay?.length ? Math.floor(totalPatients / patientsByDay.length) : 0 };
			}),
		);

		const result = doctors
			.filter((doctor) => min_experience_filter(doctor.staff.employment[0].employmentDate, min_experience_year) && min_operations_filter(doctor._count.operations, params.min_operations))
			.map((doctor) => ({
				id: doctor.staffId,
				name: formatShortName(doctor.staff.lastName, doctor.staff.firstName, doctor.staff.patronymic),
				specialty: doctor.specialty.title,
				employments: doctor.staff.employment.filter((emp) => emp.dismissalDate === null).map((emp) => emp.cabinet?.polyclinic.title ?? emp.department?.building.hospital.title),
				experience: fullYearsDiff(doctor.staff.employment[0].employmentDate, curr_date),
				degree: doctor.degree ? DoctorDegreeEnum[doctor.degree] : "",
				rank: doctor.rank ? DoctorRankEnum[doctor.rank] : "",
				operationsCount: doctor._count.operations,
				hospitalizationsCount: doctor._count.hospitalizations,
				workload: doctor.hospitalizations.reduce((acc: number[], hosp) => {
					const patient = hosp.patientId;
					if (!acc.find((hp) => hp === patient)) acc.push(patient);
					return acc;
				}, []).length,
				patientsAvg: doctor.patientsAvg,
			}));

		return this.renderService.render("partials/table", {
			data: {
				columns: this.QUERY_COLUMNS,
				data: result,
				result: tableResults(result, {
					excludeFields: ["id", "experience"],
					manual_value: { patientsAvg: patientsByDayMap.size ? Math.floor(Array.from(patientsByDayMap.values()).reduce((acc, val) => acc + val, 0) / patientsByDayMap.size) : 0 },
				}),
				link: "/doctors/",
				isClickable: true,
			},
		});
	}

	async filters() {
		const doctors = await this.prisma.doctor.findMany({ include: { staff: { select: { lastName: true, firstName: true, patronymic: true } } } });

		return {
			ranks: [
				{ value: "docent", text: DoctorRankEnum.docent },
				{ value: "professor", text: DoctorRankEnum.professor },
			],
			degrees: [
				{ value: "candidate", text: DoctorDegreeEnum.candidate },
				{ value: "doctor", text: DoctorDegreeEnum.doctor },
			],
			doctors: doctors.map((el) => ({ value: el.staffId, text: formatShortName(el.staff.lastName, el.staff.firstName, el.staff.patronymic) })),
		};
	}

	async queryOne(id: number) {
		const doctor = await this.prisma.doctor.findFirst({
			where: { staffId: id },
			include: {
				staff: {
					select: {
						firstName: true,
						lastName: true,
						patronymic: true,
					},
				},
				specialty: { select: { title: true } },
			},
		});
		if (!doctor) throw new NotFoundException(`Доктор c ID ${id} не найден`);

		return {
			id: doctor.staffId,
			name: formatShortName(doctor.staff.lastName, doctor.staff.firstName, doctor.staff.patronymic),
			specialty: doctor.specialty.title,
			degree: doctor.degree ? DoctorDegreeEnum[doctor.degree] : "",
			rank: doctor.rank ? DoctorRankEnum[doctor.rank] : "",
			vacationDays: doctor.vacationDays,
		};
	}

	async findAll(params: PageParamsDto, req: Request) {
		const doctors = await this.prisma.doctor.findMany({
			include: {
				staff: {
					select: {
						firstName: true,
						lastName: true,
						patronymic: true,
					},
				},
				specialty: { select: { title: true } },
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: doctors.map((doctor) => ({
					id: doctor.staffId,
					name: formatShortName(doctor.staff.lastName, doctor.staff.firstName, doctor.staff.patronymic),
					specialty: doctor.specialty.title,
					degree: doctor.degree ? DoctorDegreeEnum[doctor.degree] : "",
					rank: doctor.rank ? DoctorRankEnum[doctor.rank] : "",
					vacationDays: doctor.vacationDays,
				})),
				totalPages: Math.ceil((await this.prisma.doctor.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const doctor = await this.prisma.doctor.findFirst({ where: { staffId: id } });
		if (!doctor) throw new NotFoundException(`Доктор c ID ${id} не найден`);

		return {
			id: doctor.staffId,
			staffId: doctor.staffId,
			specialtyId: doctor.specialtyId,
			degree: doctor.degree ? doctor.degree : "",
			rank: doctor.rank ? doctor.rank : "",
			vacationDays: doctor.vacationDays,
		};
	}

	async update(id: number, dto: UpdateDoctorDto) {
		const doctor = await this.prisma.doctor.findFirst({ select: { staffId: true }, where: { staffId: id } });
		if (!doctor) throw new NotFoundException(`Доктор c ID ${id} не найден`);

		if (dto.specialtyId) await this.specialtiesService.findOne(dto.specialtyId);

		return await this.prisma.doctor.update({ where: { staffId: id }, data: dto });
	}

	async remove(id: number) {
		const doctor = await this.prisma.doctor.findFirst({ select: { staffId: true }, where: { staffId: id } });
		if (!doctor) throw new NotFoundException(`Доктор c ID ${id} не найден`);

		return { id: (await this.prisma.doctor.delete({ select: { staffId: true }, where: { staffId: id } })).staffId };
	}
}
