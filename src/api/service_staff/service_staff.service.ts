import { PrismaService, RenderService } from "@app/common";
import { formatShortName } from "@app/common/utils";
import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateServiceStaffDto } from "./dto/create-service_staff.dto";
import { FindAllServiceStaff } from "./dto/service_staff-params.dto";
import { UpdateServiceStaffDto } from "./dto/update-service_staff.dto";
import { StaffService } from "@api/staff/staff.service";
import { ServiceStaffPosition } from "@prisma/client";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

export enum ServiceStaffPositionEnum {
	nurse = "Медсестра",
	orderly = "Санитар",
	cleaner = "Уборщик",
}

@Injectable()
export class ServiceStaffService {
	readonly COLUMNS = ["Имя", "Специальность", "Квалификация"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly staffService: StaffService,
	) {}

	async create(dto: CreateServiceStaffDto) {
		await this.staffService.findOne(dto.staffId);
		return await this.prisma.serviceStaff.create({ data: dto });
	}

	async queryAll(params: FindAllServiceStaff) {
		const serviceStaff = await this.prisma.serviceStaff.findMany({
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
				...(params.position ? { position: params.position as ServiceStaffPosition } : {}),
			},
			include: {
				staff: {
					select: {
						firstName: true,
						lastName: true,
						patronymic: true,
					},
				},
			},
		});

		const result = serviceStaff.map((staff) => ({
			id: staff.staffId,
			name: formatShortName(staff.staff.lastName, staff.staff.firstName, staff.staff.patronymic),
			position: staff.position ? ServiceStaffPositionEnum[staff.position as keyof typeof ServiceStaffPositionEnum] : "",
			qualification: staff.qualification,
		}));

		return this.renderService.render("partials/table", {
			data: {
				columns: this.COLUMNS,
				data: result,
				result: {},
				link: "/doctors/",
				isClickable: true,
			},
		});
	}

	filters() {
		return [
			{ value: "nurse", text: ServiceStaffPositionEnum.nurse },
			{ value: "orderly", text: ServiceStaffPositionEnum.orderly },
			{ value: "cleaner", text: ServiceStaffPositionEnum.cleaner },
		];
	}

	async queryOne(id: number) {
		const serviceStaff = await this.prisma.serviceStaff.findFirst({
			where: { staffId: id },
			include: {
				staff: {
					select: {
						firstName: true,
						lastName: true,
						patronymic: true,
					},
				},
			},
		});
		if (!serviceStaff) throw new NotFoundException(`Обслуживающий персонал c ID ${id} не найден`);

		return {
			id: serviceStaff.staffId,
			name: formatShortName(serviceStaff.staff.lastName, serviceStaff.staff.firstName, serviceStaff.staff.patronymic),
			position: serviceStaff.position ? ServiceStaffPositionEnum[serviceStaff.position as keyof typeof ServiceStaffPositionEnum] : "",
			qualification: serviceStaff.qualification,
		};
	}

	async findAll(params: PageParamsDto, req: Request) {
		const serviceStaff = await this.prisma.serviceStaff.findMany({
			include: {
				staff: {
					select: {
						firstName: true,
						lastName: true,
						patronymic: true,
					},
				},
			},
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: serviceStaff.map((sStaff) => ({
					id: sStaff.staffId,
					name: formatShortName(sStaff.staff.lastName, sStaff.staff.firstName, sStaff.staff.patronymic),
					position: sStaff.position ? ServiceStaffPositionEnum[sStaff.position as keyof typeof ServiceStaffPositionEnum] : "",
					qualification: sStaff.qualification,
				})),
				totalPages: Math.ceil((await this.prisma.serviceStaff.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const serviceStaff = await this.prisma.serviceStaff.findFirst({ where: { staffId: id } });
		if (!serviceStaff) throw new NotFoundException(`Обслуживающий персонал c ID ${id} не найден`);

		return {
			id: serviceStaff.staffId,
			staffId: serviceStaff.staffId,
			position: serviceStaff.position,
			qualification: serviceStaff.qualification,
		};
	}

	async update(id: number, dto: UpdateServiceStaffDto) {
		const serviceStaff = await this.prisma.serviceStaff.findFirst({ select: { staffId: true }, where: { staffId: id } });
		if (!serviceStaff) throw new NotFoundException(`Обслуживающий персонал c ID ${id} не найден`);

		return await this.prisma.serviceStaff.update({ where: { staffId: id }, data: dto });
	}

	async remove(id: number) {
		const serviceStaff = await this.prisma.serviceStaff.findFirst({ select: { staffId: true }, where: { staffId: id } });
		if (!serviceStaff) throw new NotFoundException(`Обслуживающий персонал c ID ${id} не найден`);

		return { id: (await this.prisma.serviceStaff.delete({ select: { staffId: true }, where: { staffId: id } })).staffId };
	}
}
