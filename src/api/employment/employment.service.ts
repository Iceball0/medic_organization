import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateEmploymentDto } from "./dto/create-employment.dto";
import { UpdateEmploymentDto } from "./dto/update-employment.dto";
import { PrismaService, RenderService } from "@app/common";
import { StaffService } from "@api/staff/staff.service";
import { DepartmentsService } from "@api/departments/departments.service";
import { CabinetsService } from "@api/cabinets/cabinets.service";
import { formatDate, formatShortName } from "@app/common/utils";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class EmploymentService {
	readonly COLUMNS = ["Сотрудник", "Должность", "Дата трудоустройства", "Дата увольнения", "Отделение", "Кабинет", "Мед учреждение"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly staffService: StaffService,
		private readonly departmentsService: DepartmentsService,
		private readonly cabinetsService: CabinetsService,
	) {}

	async create(dto: CreateEmploymentDto) {
		await this.staffService.findOne(dto.staffId);
		if (!dto.departmentId && !dto.cabinetId) throw new BadRequestException(`Должен быть ID отделения или кабинета`);

		if (dto.departmentId) await this.departmentsService.findOne(dto.departmentId);
		else if (dto.cabinetId) await this.cabinetsService.findOne(dto.cabinetId);

		return await this.prisma.employment.create({
			data: { ...dto, employmentDate: new Date(dto.employmentDate), dismissalDate: dto.dismissalDate ? new Date(dto.dismissalDate) : undefined },
		});
	}

	async findAll(params: PageParamsDto, req: Request) {
		const employment = await this.prisma.employment.findMany({
			include: {
				staff: { select: { firstName: true, lastName: true, patronymic: true } },
				department: { select: { title: true, building: { select: { hospital: { select: { title: true } } } } } },
				cabinet: { select: { number: true, polyclinic: { select: { title: true } } } },
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: employment.map((emp) => ({
					id: emp.id,
					staff: formatShortName(emp.staff.lastName, emp.staff.firstName, emp.staff.patronymic),
					position: emp.position,
					employmentDate: formatDate(emp.employmentDate),
					dismissalDate: emp.dismissalDate ? formatDate(emp.dismissalDate) : "",
					department: emp.department?.title,
					cabinet: emp.cabinet?.number,
					institution: emp.department?.building.hospital.title ?? emp.cabinet?.polyclinic.title,
				})),
				totalPages: Math.ceil((await this.prisma.employment.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const employment = await this.prisma.employment.findFirst({
			where: { id },
			include: {
				department: { select: { building: { select: { hospitalId: true } } } },
				cabinet: { select: { polyclinicId: true } },
			},
		});
		if (!employment) throw new NotFoundException(`Трудоустройство c ID ${id} не найдена`);

		return {
			id: employment.id,
			staffId: employment.staffId,
			position: employment.position,
			employmentDate: formatDate(employment.employmentDate, "en-CA"),
			dismissalDate: employment.dismissalDate ? formatDate(employment.dismissalDate, "en-CA") : "",
			departmentId: employment.departmentId,
			cabinet: employment.cabinetId,
			hospitalId: employment.department?.building.hospitalId,
			polyclinicId: employment.cabinet?.polyclinicId,
		};
	}

	async update(id: number, dto: UpdateEmploymentDto) {
		const data = { ...dto };
		const employment = await this.prisma.employment.findFirst({ select: { id: true, departmentId: true, cabinetId: true }, where: { id } });
		if (!employment) throw new NotFoundException(`Трудоустройство c ID ${id} не найдена`);

		if (data.departmentId) {
			if (employment.cabinetId) data.cabinetId = null;
			await this.departmentsService.findOne(data.departmentId);
		} else if (data.cabinetId) {
			if (employment.departmentId) data.departmentId = null;
			await this.cabinetsService.findOne(data.cabinetId);
		}

		return await this.prisma.employment.update({
			where: { id },
			data: { ...data, employmentDate: data.employmentDate ? new Date(data.employmentDate) : undefined, dismissalDate: data.dismissalDate ? new Date(data.dismissalDate) : undefined },
		});
	}

	async remove(id: number) {
		const employment = await this.prisma.employment.findFirst({ select: { id: true }, where: { id } });
		if (!employment) throw new NotFoundException(`Трудоустройство c ID ${id} не найдена`);

		return await this.prisma.employment.delete({ select: { id: true }, where: { id } });
	}
}
