import { AmbulatoryCardsService } from "@api/ambulatory_cards/ambulatory_cards.service";
import { AmbulatoryVisitsService } from "@api/ambulatory_visits/ambulatory_visits.service";
import { BuildingsService } from "@api/buildings/buildings.service";
import { CabinetsService } from "@api/cabinets/cabinets.service";
import { DepartmentsService } from "@api/departments/departments.service";
import { DoctorsService } from "@api/doctors/doctors.service";
import { EmploymentService } from "@api/employment/employment.service";
import { HospitalizationsService } from "@api/hospitalizations/hospitalizations.service";
import { HospitalsService } from "@api/hospitals/hospitals.service";
import { LabContractsService } from "@api/lab_contracts/lab_contracts.service";
import { LabProfilesService } from "@api/lab_profiles/lab_profiles.service";
import { LabTestsService } from "@api/lab_tests/lab_tests.service";
import { LabsService } from "@api/labs/labs.service";
import { OperationsService } from "@api/operations/operations.service";
import { PatientsService } from "@api/patients/patients.service";
import { PolyclinicsService } from "@api/polyclinics/polyclinics.service";
import { ServiceStaffService } from "@api/service_staff/service_staff.service";
import { SpecialtiesService } from "@api/specialties/specialties.service";
import { StaffService } from "@api/staff/staff.service";
import { UsersService } from "@api/users/users.service";
import { WardsService } from "@api/wards/wards.service";
import { PageParamsDto } from "@app/common/dto";
import { Injectable } from "@nestjs/common";
import type { Request } from "express";

@Injectable()
export class CrudService {
	readonly TABS = [
		{ label: "Больницы", value: "hospitals" },
		{ label: "Корпуса", value: "buildings" },
		{ label: "Отделения", value: "departments" },
		{ label: "Палаты", value: "wards" },

		{ label: "Поликлиники", value: "polyclinics" },
		{ label: "Кабинеты", value: "cabinets" },

		{ label: "Амбулаторные карточки", value: "ambulatory-cards" },
		{ label: "Амбулаторные посещения", value: "ambulatory-visits" },
		{ label: "Госпитализации", value: "hospitalizations" },
		{ label: "Операции", value: "operations" },

		{ label: "Трудоустройство", value: "employment" },
		{ label: "Сотрудники", value: "staff" },
		{ label: "Обслуживающий персонал", value: "service-staff" },
		{ label: "Доктора", value: "doctors" },
		{ label: "Специальности", value: "specialties" },

		{ label: "Лаборатории", value: "labs" },
		{ label: "Профили лабораторий", value: "lab-profiles" },
		{ label: "Тесты лабораторий", value: "lab-tests" },
		{ label: "Контракты лабораторий", value: "lab-contracts" },

		{ label: "Пациенты", value: "patients" },
	];

	constructor(
		private readonly hospitalsService: HospitalsService,
		private readonly buildingsService: BuildingsService,
		private readonly departmentsService: DepartmentsService,
		private readonly wardsService: WardsService,

		private readonly polyclinicsService: PolyclinicsService,
		private readonly cabinetsService: CabinetsService,

		private readonly ambulatoryCardsService: AmbulatoryCardsService,
		private readonly ambulatoryVisitsService: AmbulatoryVisitsService,
		private readonly hospitalizationsService: HospitalizationsService,
		private readonly operationsService: OperationsService,

		private readonly employmentService: EmploymentService,
		private readonly staffService: StaffService,
		private readonly serviceStaffService: ServiceStaffService,
		private readonly doctorsService: DoctorsService,
		private readonly specialtiesService: SpecialtiesService,

		private readonly labsService: LabsService,
		private readonly labProfilesService: LabProfilesService,
		private readonly labTestsService: LabTestsService,
		private readonly labContractsService: LabContractsService,

		private readonly patientsService: PatientsService,

		private readonly usersService: UsersService,
	) {}

	async hospitals(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_hospitals",
			title: "Таблица Больницы",
			user: req.user,
			tabs: this.TABS,
			url: "/hospitals",
			data: await this.hospitalsService.findAll(params, req),
			fields: [
				{
					type: "text",
					label: "Название",
					name: "title",
					invalid_message: "Введите название",
					required: true,
				},
				{
					type: "text",
					label: "Адрес",
					name: "address",
					invalid_message: "Введите адрес",
					required: true,
				},
				{
					type: "tel",
					label: "Телефон",
					name: "phone",
					invalid_message: "Введите телефон",
				},
				{
					type: "email",
					label: "Электронная почта",
					name: "email",
					invalid_message: "Введите электронную почту",
				},
			],
		};
	}

	async buildings(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_buildings",
			title: "Таблица Корпуса",
			user: req.user,
			tabs: this.TABS,
			url: "/buildings",
			data: await this.buildingsService.findAll(params, req),
			fields: [
				{
					type: "text",
					label: "Название",
					name: "title",
					invalid_message: "Введите название",
					required: true,
				},
				{
					type: "text",
					label: "Адрес",
					name: "address",
					invalid_message: "Введите адрес",
				},
				{
					type: "number",
					label: "Кол-во этажей",
					name: "floors",
					invalid_message: "Введите кол-во этажей",
				},
				{
					type: "select",
					label: "Больница",
					name: "hospitalId",
					values: await this.hospitalsService.filters(),
					invalid_message: "Выберите больницу",
					required: true,
				},
			],
		};
	}

	async departments(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_departments",
			title: "Таблица Отделения",
			user: req.user,
			tabs: this.TABS,
			url: "/departments",
			data: await this.departmentsService.findAll(params, req),
			fields: [
				{
					type: "text",
					label: "Название",
					name: "title",
					invalid_message: "Введите название",
					required: true,
				},
				{
					type: "text",
					label: "Специализация",
					name: "specialization",
					invalid_message: "Введите специализацию",
					required: true,
				},
				{
					type: "select",
					label: "Больница",
					id: "hospitalId",
					filter: "buildingId",
					filter_url: "/buildings/filters",
					values: await this.hospitalsService.filters(),
				},
				{
					type: "select",
					label: "Корпус",
					name: "buildingId",
					values: await this.buildingsService.filters(),
					invalid_message: "Выберите корпус",
					required: true,
				},
			],
		};
	}

	async wards(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_wards",
			title: "Таблица Палаты",
			user: req.user,
			tabs: this.TABS,
			url: "/wards",
			data: await this.wardsService.findAll(params, req),
			fields: [
				{
					type: "number",
					label: "Номер",
					name: "number",
					invalid_message: "Введите номер",
					required: true,
				},
				{
					type: "number",
					label: "Кол-во свободных коек",
					name: "bedsAvailable",
					invalid_message: "Введите кол-во свободных коек",
					required: true,
				},
				{
					type: "number",
					label: "Вместительность",
					name: "capacity",
					invalid_message: "Введите вместительность",
					required: true,
				},
				{
					type: "select",
					label: "Больница",
					id: "hospitalId",
					filter: "buildingId",
					filter_url: "/buildings/filters",
					values: await this.hospitalsService.filters(),
				},
				{
					type: "select",
					label: "Корпус",
					id: "buildingId",
					filter: "departmentId",
					filter_url: "/departments/filters",
					values: await this.buildingsService.filters(),
				},
				{
					type: "select",
					label: "Отделение",
					name: "departmentId",
					values: await this.departmentsService.filters(),
					invalid_message: "Выберите отделение",
					required: true,
				},
			],
		};
	}

	async polyclinics(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_polyclinics",
			title: "Таблица Поликлиники",
			user: req.user,
			tabs: this.TABS,
			url: "/polyclinics",
			data: await this.polyclinicsService.findAll(params, req),
			fields: [
				{
					type: "text",
					label: "Название",
					name: "title",
					invalid_message: "Введите название",
					required: true,
				},
				{
					type: "text",
					label: "Адрес",
					name: "address",
					invalid_message: "Введите адрес",
				},
				{
					type: "tel",
					label: "Телефон",
					name: "phone",
					invalid_message: "Введите телефон",
				},
				{
					type: "email",
					label: "Электронная почта",
					name: "email",
					invalid_message: "Введите электронную почту",
				},
				{
					type: "select",
					label: "Больница",
					name: "hospitalId",
					values: await this.hospitalsService.filters(),
					invalid_message: "Выберите больницу",
				},
			],
		};
	}

	async cabinets(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_cabinets",
			title: "Таблица Кабинеты",
			user: req.user,
			tabs: this.TABS,
			url: "/cabinets",
			data: await this.cabinetsService.findAll(params, req),
			fields: [
				{
					type: "number",
					label: "Номер",
					name: "number",
					invalid_message: "Введите номер",
					required: true,
				},
				{
					type: "text",
					label: "Специализация",
					name: "specialization",
					invalid_message: "Введите специализацию",
					required: true,
				},
				{
					type: "select",
					label: "Поликлиника",
					name: "polyclinicId",
					values: await this.polyclinicsService.filters(),
					invalid_message: "Выберите поликлинику",
					required: true,
				},
			],
		};
	}

	async ambulatoryCards(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_ambulatory-cards",
			title: "Таблица Амбулаторные карточки",
			user: req.user,
			tabs: this.TABS,
			url: "/ambulatory-cards",
			data: await this.ambulatoryCardsService.findAll(params, req),
			fields: [
				{
					type: "number",
					isFloat: true,
					label: "Температура",
					name: "temperature",
					invalid_message: "Введите температуру",
					required: true,
				},
				{
					type: "select",
					label: "Состояние",
					name: "condition",
					values: (await this.ambulatoryCardsService.filters()).conditions,
					invalid_message: "Выберите состоние",
					required: true,
				},
				{
					type: "textarea",
					label: "Заключение",
					name: "report",
					invalid_message: "Введите заключение",
				},
				{
					type: "date",
					label: "Дата поступления",
					name: "admissionDate",
					invalid_message: "Введите дату поступления",
					required: true,
				},
				{
					type: "date",
					label: "Дата выписки",
					name: "dischargeDate",
					invalid_message: "Введите дату выписки",
				},
				{
					type: "select",
					label: "Поликлиника",
					name: "polyclinicId",
					values: await this.polyclinicsService.filters(),
					invalid_message: "Выберите поликлинику",
					required: true,
				},
				{
					type: "select",
					label: "Пациент",
					name: "patientId",
					values: await this.patientsService.filters(),
					invalid_message: "Выберите пациента",
					required: true,
				},
			],
		};
	}

	async ambulatoryVisits(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_ambulatory-visits",
			title: "Таблица Амбулаторные посещения",
			user: req.user,
			tabs: this.TABS,
			url: "/ambulatory-visits",
			data: await this.ambulatoryVisitsService.findAll(params, req),
			fields: [
				{
					type: "date",
					label: "Дата посещения",
					name: "date",
					invalid_message: "Введите дату посещения",
					required: true,
				},
				{
					type: "textarea",
					label: "Заключение",
					name: "report",
					invalid_message: "Введите заключение",
				},
				{
					type: "textarea",
					label: "Рецепт",
					name: "prescription",
					invalid_message: "Введите рецепт",
				},
				{
					type: "select",
					label: "Амбулаторная карточка",
					name: "ambulatoryCardId",
					values: (await this.ambulatoryCardsService.filters()).cards,
					invalid_message: "Выберите амбулаторную карточку",
					required: true,
				},
				{
					type: "select",
					label: "Пациент",
					name: "patientId",
					values: await this.patientsService.filters(),
					invalid_message: "Выберите пациента",
					required: true,
				},
				{
					type: "select",
					label: "Поликлиника",
					id: "polyclinicId",
					filter: "cabinetId",
					filter_url: "/cabinets/filters",
					values: await this.polyclinicsService.filters(),
				},
				{
					type: "select",
					label: "Кабинет",
					name: "cabinetId",
					values: await this.cabinetsService.filters(),
					invalid_message: "Выберите кабинет",
					required: true,
				},
			],
		};
	}

	async hospitalizations(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_hospitalizations",
			title: "Таблица Госпитализации",
			user: req.user,
			tabs: this.TABS,
			url: "/hospitalizations",
			data: await this.hospitalizationsService.findAll(params, req),
			fields: [
				{
					type: "number",
					isFloat: true,
					label: "Температура",
					name: "temperature",
					invalid_message: "Введите температуру",
					required: true,
				},
				{
					type: "select",
					label: "Состояние",
					name: "condition",
					values: (await this.hospitalizationsService.filters()).conditions,
					invalid_message: "Выберите состоние",
					required: true,
				},
				{
					type: "date",
					label: "Дата поступления",
					name: "admissionDate",
					invalid_message: "Введите дату поступления",
					required: true,
				},
				{
					type: "date",
					label: "Дата выписки",
					name: "dischargeDate",
					invalid_message: "Введите дату выписки",
				},
				{
					type: "textarea",
					label: "Заключение",
					name: "report",
					invalid_message: "Введите заключение",
				},
				{
					type: "checkbox",
					label: "Выписан ли",
					name: "isDischarged",
					invalid_message: "Выберите выписан ли",
				},
				{
					type: "select",
					label: "Пациент",
					name: "patientId",
					values: await this.patientsService.filters(),
					invalid_message: "Выберите пациента",
					required: true,
				},
				{
					type: "select",
					label: "Лечащий врач",
					name: "doctorId",
					values: (await this.doctorsService.filters()).doctors,
					invalid_message: "Выберите лечащего врача",
					required: true,
				},
				{
					type: "select",
					label: "Больница",
					id: "hospitalId",
					filter: "departmentId",
					filter_url: "/departments/filters",
					values: await this.hospitalsService.filters(),
				},
				{
					type: "select",
					label: "Отделение",
					id: "departmentId",
					filter: "wardId",
					filter_url: "/wards/filters",
					values: await this.departmentsService.filters(),
				},
				{
					type: "select",
					label: "Палата",
					name: "wardId",
					values: await this.wardsService.filters(),
					invalid_message: "Выберите палату",
					required: true,
				},
			],
		};
	}

	async operations(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_operations",
			title: "Таблица Операции",
			user: req.user,
			tabs: this.TABS,
			url: "/operations",
			data: await this.operationsService.findAll(params, req),
			fields: [
				{
					type: "date",
					label: "Дата",
					name: "date",
					invalid_message: "Введите дату",
					required: true,
				},
				{
					type: "textarea",
					label: "Заключение",
					name: "report",
					invalid_message: "Введите заключение",
				},
				{
					type: "checkbox",
					label: "Успешна ли",
					name: "isSuccess",
					invalid_message: "Выберите успешна ли",
				},
				{
					type: "select",
					label: "Госпитализаци",
					name: "hospitalizationId",
					values: (await this.hospitalizationsService.filters()).hospitalizations,
					invalid_message: "Выберите госпитализацию",
					required: true,
				},
				{
					type: "select",
					label: "Пациент",
					name: "patientId",
					values: await this.patientsService.filters(),
					invalid_message: "Выберите пациента",
					required: true,
				},
				{
					type: "select",
					label: "Врач",
					name: "doctorId",
					values: (await this.doctorsService.filters()).doctors,
					invalid_message: "Выберите врача",
					required: true,
				},
			],
		};
	}

	async employment(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_employment",
			title: "Таблица Трудоустройства",
			user: req.user,
			tabs: this.TABS,
			url: "/employment",
			data: await this.employmentService.findAll(params, req),
			fields: [
				{
					type: "select",
					onlyCreate: true,
					label: "Сотрудник",
					name: "staffId",
					values: (await this.staffService.filters()).staff,
					invalid_message: "Выберите сотрудника",
					required: true,
				},
				{
					type: "text",
					label: "Должность",
					name: "position",
					invalid_message: "Введите должность",
					required: true,
				},
				{
					type: "date",
					label: "Дата трудоустройства",
					name: "employmentDate",
					invalid_message: "Введите дату трудоустройства",
					required: true,
				},
				{
					type: "date",
					label: "Дата увольнения",
					name: "dismissalDate",
					invalid_message: "Введите дату увольнения",
				},
				{
					type: "select",
					label: "Больница",
					id: "hospitalId",
					filter: "departmentId",
					filter_url: "/departments/filters",
					values: await this.hospitalsService.filters(),
				},
				{
					type: "select",
					label: "Отделение",
					name: "departmentId",
					values: await this.departmentsService.filters(),
					invalid_message: "Выберите отделение",
				},
				{
					type: "select",
					label: "Поликлиника",
					id: "polyclinicId",
					filter: "cabinetId",
					filter_url: "/cabinets/filters",
					values: await this.polyclinicsService.filters(),
				},
				{
					type: "select",
					label: "Кабинет",
					name: "cabinetId",
					values: await this.cabinetsService.filters(),
					invalid_message: "Выберите кабинет",
				},
			],
		};
	}

	async staff(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_staff",
			title: "Таблица Сотрудники",
			user: req.user,
			tabs: this.TABS,
			url: "/staff",
			data: await this.staffService.findAll(params, req),
			fields: [
				{
					type: "text",
					label: "Имя",
					name: "firstName",
					invalid_message: "Введите имя",
					required: true,
				},
				{
					type: "text",
					label: "Фамилия",
					name: "lastName",
					invalid_message: "Введите фамилию",
					required: true,
				},
				{
					type: "text",
					label: "Отчество",
					name: "patronymic",
					invalid_message: "Введите отчество",
				},
				{
					type: "date",
					label: "Дата рождения",
					name: "birthday",
					invalid_message: "Введите дату рождения",
					required: true,
				},
				{
					type: "radio",
					label: "Пол",
					name: "sex",
					values: (await this.staffService.filters()).sex,
					invalid_message: "Выберите пол",
					required: true,
				},
				{
					type: "text",
					label: "Адрес",
					name: "address",
					invalid_message: "Введите адрес",
				},
				{
					type: "tel",
					label: "Телефон",
					name: "phone",
					invalid_message: "Введите телефон",
				},
				{
					type: "email",
					label: "Электронная почта",
					name: "email",
					invalid_message: "Введите электронную почту",
				},
				{
					type: "number",
					isFloat: true,
					label: "Зарплата",
					name: "salary",
					invalid_message: "Введите зарплата",
					required: true,
				},
				{
					type: "radio",
					label: "Категория",
					name: "category",
					values: (await this.staffService.filters()).category,
					invalid_message: "Выберите категорию",
					required: true,
				},
			],
		};
	}

	async serviceStaff(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_service-staff",
			title: "Таблица Обслуживающий персонал",
			user: req.user,
			tabs: this.TABS,
			url: "/service-staff",
			data: await this.serviceStaffService.findAll(params, req),
			fields: [
				{
					type: "select",
					onlyCreate: true,
					label: "Сотрудник",
					name: "staffId",
					values: (await this.staffService.filters("service")).staff,
					invalid_message: "Выберите сотрудника",
					required: true,
				},
				{
					type: "select",
					label: "Специальность",
					name: "position",
					values: this.serviceStaffService.filters(),
					invalid_message: "Выберите специальность",
					required: true,
				},
				{
					type: "text",
					label: "Квалификация",
					name: "qualification",
					invalid_message: "Введите квалификацию",
					required: true,
				},
			],
		};
	}

	async doctors(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_doctors",
			title: "Таблица Доктора",
			user: req.user,
			tabs: this.TABS,
			url: "/doctors",
			data: await this.doctorsService.findAll(params, req),
			fields: [
				{
					type: "select",
					onlyCreate: true,
					label: "Сотрудник",
					name: "staffId",
					values: (await this.staffService.filters("doctor")).staff,
					invalid_message: "Выберите сотрудника",
					required: true,
				},
				{
					type: "select",
					label: "Специальность",
					name: "specialtyId",
					values: await this.specialtiesService.filters(),
					invalid_message: "Выберите специальность",
					required: true,
				},
				{
					type: "radio",
					label: "Степень",
					name: "degree",
					values: (await this.doctorsService.filters()).degrees,
					invalid_message: "Выберите степень",
					required: true,
				},
				{
					type: "radio",
					label: "Звание",
					name: "rank",
					values: (await this.doctorsService.filters()).ranks,
					invalid_message: "Выберите звание",
					required: true,
				},
				{
					type: "number",
					label: "Кол-во отпускных",
					name: "vacationDays",
					invalid_message: "Введите кол-во отпускных",
				},
			],
		};
	}

	async specialties(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_specialties",
			title: "Таблица Специальности",
			user: req.user,
			tabs: this.TABS,
			url: "/specialties",
			data: await this.specialtiesService.findAll(params, req),
			fields: [
				{
					type: "text",
					label: "Название",
					name: "title",
					invalid_message: "Введите название",
					required: true,
				},
				{
					type: "number",
					label: "Коэффициент вреда",
					name: "harmCoef",
					invalid_message: "Введите коэффициент вреда",
				},
				{
					type: "number",
					label: "Дополнительные отпускные",
					name: "additionalVacation",
					invalid_message: "Введите дополнительные отпускные",
				},
				{
					type: "checkbox",
					label: "Может ли оперировать",
					name: "canOperate",
					invalid_message: "Выберите может ли оперировать",
				},
			],
		};
	}

	async labs(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_labs",
			title: "Таблица Лаборатории",
			user: req.user,
			tabs: this.TABS,
			url: "/labs",
			data: await this.labsService.findAll(params, req),
			fields: [
				{
					type: "text",
					label: "Название",
					name: "title",
					invalid_message: "Введите название",
					required: true,
				},
			],
		};
	}

	async labProfiles(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_lab-profiles",
			title: "Таблица Лабораторные профили",
			user: req.user,
			tabs: this.TABS,
			url: "/lab-profiles",
			data: await this.labProfilesService.findAll(params, req),
			fields: [
				{
					type: "select",
					label: "Лаборатория",
					name: "labId",
					values: await this.labsService.filters(),
					invalid_message: "Выберите лабораторию",
					required: true,
				},
				{
					type: "select",
					label: "Профиль",
					name: "profile_type",
					values: (await this.labProfilesService.filters()).types,
					invalid_message: "Выберите профиль",
					required: true,
				},
			],
		};
	}

	async labTests(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_lab-tests",
			title: "Таблица Лабораторные тесты",
			user: req.user,
			tabs: this.TABS,
			url: "/lab-tests",
			data: await this.labTestsService.findAll(params, req),
			fields: [
				{
					type: "date",
					label: "Дата теста",
					name: "date",
					invalid_message: "Введите дату теста",
					required: true,
				},
				{
					type: "textarea",
					label: "Заключение",
					name: "report",
					invalid_message: "Введите заключение",
				},
				{
					type: "select",
					label: "Профиль",
					name: "labProfileId",
					values: (await this.labProfilesService.filters()).profiles,
					invalid_message: "Выберите профиль",
					required: true,
				},
				{
					type: "select",
					label: "Пациент",
					name: "patientId",
					values: await this.patientsService.filters(),
					invalid_message: "Выберите пациента",
					required: true,
				},
			],
		};
	}

	async labContracts(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_lab-contracts",
			title: "Таблица Лабораторные контракты",
			user: req.user,
			tabs: this.TABS,
			url: "/lab-contracts",
			data: await this.labContractsService.findAll(params, req),
			fields: [
				{
					type: "select",
					label: "Лаборатория",
					name: "labId",
					values: await this.labsService.filters(),
					invalid_message: "Выберите лабораторию",
					required: true,
				},
				{
					type: "select",
					label: "Больница",
					name: "hospitalId",
					values: await this.hospitalsService.filters(),
					invalid_message: "Выберите больницу",
				},
				{
					type: "select",
					label: "Поликлиника",
					name: "polyclinicId",
					values: await this.polyclinicsService.filters(),
					invalid_message: "Выберите поликлинику",
				},
			],
		};
	}

	async patients(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_patients",
			title: "Таблица Пациенты",
			user: req.user,
			tabs: this.TABS,
			url: "/patients",
			data: await this.patientsService.findAll(params, req),
			fields: [
				{
					type: "text",
					label: "Имя",
					name: "firstName",
					invalid_message: "Введите имя",
					required: true,
				},
				{
					type: "text",
					label: "Фамилия",
					name: "lastName",
					invalid_message: "Введите фамилию",
					required: true,
				},
				{
					type: "text",
					label: "Отчество",
					name: "patronymic",
					invalid_message: "Введите отчество",
				},
				{
					type: "date",
					label: "Дата рождения",
					name: "birthday",
					invalid_message: "Введите дату рождения",
					required: true,
				},
				{
					type: "radio",
					label: "Пол",
					name: "sex",
					values: (await this.staffService.filters()).sex,
					invalid_message: "Выберите пол",
					required: true,
				},
				{
					type: "text",
					label: "Адрес",
					name: "address",
					invalid_message: "Введите адрес",
				},
				{
					type: "tel",
					label: "Телефон",
					name: "phone",
					invalid_message: "Введите телефон",
				},
				{
					type: "email",
					label: "Электронная почта",
					name: "email",
					invalid_message: "Введите электронную почту",
				},
			],
		};
	}

	async users(params: PageParamsDto, req: Request) {
		return {
			currentPage: "crud_users",
			title: "Пользователи",
			user: req.user,
			url: "/users",
			data: await this.usersService.findAll(params, req),
			fields: [
				{
					type: "text",
					label: "Имя",
					name: "username",
					invalid_message: "Введите имя",
					required: true,
				},
				{
					type: "email",
					label: "Электронная почта",
					name: "email",
					invalid_message: "Введите электронную почту",
					required: true,
				},
				{
					type: "password",
					label: "Изменить пароль",
					name: "password",
					invalid_message: "Введите пароль",
				},
				{
					type: "select",
					isMultiple: true,
					label: "Роли",
					name: "roles_ids",
					values: await this.usersService.filters(),
					invalid_message: "Выберите роли",
				},
			],
		};
	}
}
