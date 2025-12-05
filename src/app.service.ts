import { CabinetsService } from "@api/cabinets/cabinets.service";
import { DepartmentsService } from "@api/departments/departments.service";
import { DoctorsService } from "@api/doctors/doctors.service";
import { HospitalizationsService } from "@api/hospitalizations/hospitalizations.service";
import { HospitalsService } from "@api/hospitals/hospitals.service";
import { LabsService } from "@api/labs/labs.service";
import { OperationsService } from "@api/operations/operations.service";
import { PatientsService } from "@api/patients/patients.service";
import { PolyclinicsService } from "@api/polyclinics/polyclinics.service";
import { ServiceStaffService } from "@api/service_staff/service_staff.service";
import { SpecialtiesService } from "@api/specialties/specialties.service";
import { WardsService } from "@api/wards/wards.service";
import { Injectable } from "@nestjs/common";
import type { Request } from "express";

@Injectable()
export class AppService {
	constructor(
		private readonly hospitalsService: HospitalsService,
		private readonly departmentsService: DepartmentsService,
		private readonly wardsService: WardsService,
		private readonly polyclinicsService: PolyclinicsService,
		private readonly doctorsService: DoctorsService,
		private readonly labsService: LabsService,
		private readonly patientsService: PatientsService,
		private readonly hospitalizationsService: HospitalizationsService,
		private readonly operationsService: OperationsService,
		private readonly cabinetsService: CabinetsService,
		private readonly specialtiesService: SpecialtiesService,
		private readonly serviceStaffService: ServiceStaffService,
	) {}

	async hospitals(req: Request) {
		return {
			currentPage: "home",
			title: "Главная",
			user: req.user,
			hospitals: {
				data: await this.hospitalsService.queryAll(),
				filters: {},
			},
		};
	}

	async hospital(id: number, req: Request) {
		const hospital = await this.hospitalsService.queryOne(id);

		return {
			currentPage: "hospital",
			title: `Больница ${hospital.title}`,
			user: req.user,
			hospital: {
				columns: this.hospitalsService.COLUMNS.slice(1),
				title: hospital.title,
				data: hospital,
				excludeFields: ["id", "title"],
			},
			departments: {
				data: await this.departmentsService.queryAll({ hospital_id: id }),
				filters: {},
			},
			doctors: {
				data: await this.doctorsService.queryAll({ hospital_id: id }),
				filters: {
					url: "/doctors",
					filters: [
						{
							type: "hidden",
							name: "hospital_id",
							value: id,
						},
						{
							type: "select",
							label: "Профиль",
							name: "specialty_id",
							values: await this.specialtiesService.filters(),
						},
						{
							type: "select",
							label: "Звание",
							name: "rank",
							values: (await this.doctorsService.filters()).ranks,
						},
						{
							type: "select",
							label: "Степень",
							name: "degree",
							values: (await this.doctorsService.filters()).degrees,
						},
						{
							type: "number",
							label: "Минимально операций",
							name: "min_operations",
							placeholder: 1,
						},
						{
							type: "number",
							label: "Минимальный стаж",
							name: "min_experience",
							placeholder: 1,
						},
					],
				},
			},
			hospitalizations: {
				data: await this.hospitalizationsService.queryAll({ hospital_id: id }),
				filters: {},
			},
			operations: {
				data: await this.operationsService.queryAll({ hospital_id: id }),
				filters: {
					url: "/operations",
					filters: [
						{
							type: "hidden",
							name: "hospital_id",
							value: id,
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
			service_staff: {
				data: await this.serviceStaffService.queryAll({ hospital_id: id }),
				filters: {
					url: "/service-staff",
					filters: [
						{
							type: "hidden",
							name: "hospital_id",
							value: id,
						},
						{
							type: "select",
							label: "Специальность",
							name: "position",
							values: this.serviceStaffService.filters(),
						},
					],
				},
			},
			patients: {
				data: await this.patientsService.queryAll({ hospital_id: id }),
				filters: {
					url: "/patients",
					filters: [
						{
							type: "hidden",
							name: "hospital_id",
							value: id,
						},
						{
							type: "select",
							label: "Отделение",
							name: "department_id",
							values: await this.departmentsService.filters(),
						},
						{
							type: "select",
							label: "Палата",
							name: "ward_id",
							values: await this.wardsService.filters(),
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
			labs: {
				data: await this.labsService.queryAll({ hospital_id: id }),
				filters: {
					url: "/labs",
					filters: [
						{
							type: "hidden",
							name: "hospital_id",
							value: id,
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
		};
	}

	async polyclinics(req: Request) {
		return {
			currentPage: "polyclinics",
			title: "Поликлиники",
			user: req.user,
			polyclinics: {
				data: await this.polyclinicsService.queryAll(),
				filters: {},
			},
		};
	}

	async polyclinic(id: number, req: Request) {
		const polyclinic = await this.polyclinicsService.queryOne(id);

		return {
			currentPage: "polyclinic",
			title: `Поликлиника ${polyclinic.title}`,
			user: req.user,
			polyclinic: {
				columns: this.polyclinicsService.COLUMNS.slice(1),
				title: polyclinic.title,
				data: polyclinic,
				excludeFields: ["id", "title"],
			},
			cabinets: {
				data: await this.cabinetsService.queryAll({ polyclinic_id: id }),
				filters: {
					url: "/cabinets",
					filters: [
						{
							type: "hidden",
							name: "polyclinic_id",
							value: id,
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
			doctors: {
				data: await this.doctorsService.queryAll({ polyclinic_id: id }),
				filters: {
					url: "/doctors",
					filters: [
						{
							type: "hidden",
							name: "polyclinic_id",
							value: id,
						},
						{
							type: "select",
							label: "Профиль",
							name: "specialty_id",
							values: await this.specialtiesService.filters(),
						},
						{
							type: "select",
							label: "Звание",
							name: "rank",
							values: (await this.doctorsService.filters()).ranks,
						},
						{
							type: "select",
							label: "Степень",
							name: "degree",
							values: (await this.doctorsService.filters()).degrees,
						},
						{
							type: "number",
							label: "Минимально операций",
							name: "min_operations",
							placeholder: 1,
						},
						{
							type: "number",
							label: "Минимальный стаж",
							name: "min_experience",
							placeholder: 1,
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
			operations: {
				data: await this.operationsService.queryAll({ polyclinic_id: id }),
				filters: {
					url: "/operations",
					filters: [
						{
							type: "hidden",
							name: "polyclinic_id",
							value: id,
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
			patients: {
				data: await this.patientsService.queryAll({ polyclinic_id: id }),
				filters: {
					url: "/patients",
					filters: [
						{
							type: "hidden",
							name: "polyclinic_id",
							value: id,
						},
						{
							type: "select",
							label: "Профиль врача",
							name: "specialty_id",
							values: await this.specialtiesService.filters(),
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
			service_staff: {
				data: await this.serviceStaffService.queryAll({ polyclinic_id: id }),
				filters: {
					url: "/service-staff",
					filters: [
						{
							type: "hidden",
							name: "polyclinic_id",
							value: id,
						},
						{
							type: "select",
							label: "Специальность",
							name: "position",
							values: this.serviceStaffService.filters(),
						},
					],
				},
			},
			labs: {
				data: await this.labsService.queryAll({ polyclinic_id: id }),
				filters: {
					url: "/labs",
					filters: [
						{
							type: "hidden",
							name: "hospital_id",
							value: id,
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
		};
	}

	async doctors(req: Request) {
		return {
			currentPage: "doctors",
			title: "Доктора",
			user: req.user,
			doctors: {
				data: await this.doctorsService.queryAll({}),
				filters: {
					url: "/doctors",
					filters: [
						{
							type: "select",
							label: "Профиль",
							name: "specialty_id",
							values: await this.specialtiesService.filters(),
						},
						{
							type: "select",
							label: "Звание",
							name: "rank",
							values: (await this.doctorsService.filters()).ranks,
						},
						{
							type: "select",
							label: "Степень",
							name: "degree",
							values: (await this.doctorsService.filters()).degrees,
						},
						{
							type: "number",
							label: "Минимально операций",
							name: "min_operations",
							placeholder: 1,
						},
						{
							type: "number",
							label: "Минимальный стаж",
							name: "min_experience",
							placeholder: 1,
						},
					],
				},
			},
		};
	}

	async doctor(id: number, req: Request) {
		const doctor = await this.doctorsService.queryOne(id);

		return {
			currentPage: "doctor",
			title: `Доктор ${doctor.name}`,
			user: req.user,
			doctor: {
				columns: this.doctorsService.COLUMNS.slice(1),
				title: doctor.name,
				data: doctor,
				excludeFields: ["id", "name"],
			},
			patients: {
				data: await this.patientsService.queryAll({ doctor_id: id }),
				filters: {
					url: "/patients",
					filters: [
						{
							type: "hidden",
							name: "doctor_id",
							value: id,
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
			operations: {
				data: await this.operationsService.queryAll({ doctor_id: id }),
				filters: {
					url: "/operations",
					filters: [
						{
							type: "hidden",
							name: "doctor_id",
							value: id,
						},
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
		};
	}

	async labs(req: Request) {
		return {
			currentPage: "labs",
			title: "Лаборатории",
			user: req.user,
			labs: {
				data: await this.labsService.queryAll({}),
				filters: {
					url: "/labs",
					filters: [
						{
							type: "date",
							label: "Начальная дата",
							name: "start_date",
							placeholder: "",
						},
						{
							type: "date",
							label: "Конечная дата",
							name: "end_date",
							placeholder: "",
						},
					],
				},
			},
		};
	}

	async lab(id: number, req: Request) {
		const lab = await this.labsService.queryOne(id);

		return {
			currentPage: "lab",
			title: `Лаборатория ${lab.title}`,
			user: req.user,
			lab: {
				columns: this.labsService.COLUMNS.slice(1),
				title: lab.title,
				data: lab,
				excludeFields: ["id", "title"],
			},
		};
	}

	async service_staffs(req: Request) {
		return {
			currentPage: "service_staffs",
			title: "Обслуживающий персонал",
			user: req.user,
			service_staff: {
				data: await this.serviceStaffService.queryAll({}),
				filters: {
					url: "/service-staff",
					filters: [
						{
							type: "select",
							label: "Специальность",
							name: "position",
							values: this.serviceStaffService.filters(),
						},
					],
				},
			},
		};
	}

	async service_staff(id: number, req: Request) {
		const service_staff = await this.serviceStaffService.queryOne(id);

		return {
			currentPage: "service_staff",
			title: `Обслуживающий персонал ${service_staff.name}`,
			user: req.user,
			service_staff: {
				columns: this.serviceStaffService.COLUMNS.slice(1),
				title: service_staff.name,
				data: service_staff,
				excludeFields: ["id", "name"],
			},
		};
	}

	about(req: Request) {
		return { currentPage: "about", title: "Об авторе", user: req.user };
	}
}
