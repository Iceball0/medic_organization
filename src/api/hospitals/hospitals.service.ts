import { PrismaService, RenderService } from "@app/common";
import { tableResults } from "@app/common/utils";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateHospitalDto } from "./dto/create-hospital.dto";
import { UpdateHospitalDto } from "./dto/update-hospital.dto";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class HospitalsService {
	readonly QUERY_COLUMNS = ["Название", "Адрес", "Телефон", "Электронная почта", "Кол-во корпусов", "Кол-во отделений"];
	readonly COLUMNS = this.QUERY_COLUMNS.slice(0, -2);

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
	) {}

	async create(dto: CreateHospitalDto) {
		if (dto.phone) {
			const hospitalByPhone = await this.prisma.hospital.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (hospitalByPhone) throw new BadRequestException(`Больница с телефоном ${dto.phone} уже существует`);
		}

		if (dto.email) {
			const hospitalByEmail = await this.prisma.hospital.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (hospitalByEmail) throw new BadRequestException(`Больница с почтой ${dto.email} уже существует`);
		}

		return await this.prisma.hospital.create({ data: dto });
	}

	async filters() {
		const hospitals = await this.prisma.hospital.findMany({ select: { id: true, title: true } });
		return hospitals.map((el) => ({ value: el.id, text: el.title }));
	}

	async queryAll() {
		const hospitals = await this.prisma.hospital.findMany({
			include: {
				_count: { select: { buildings: true } },
				buildings: { select: { _count: { select: { departments: true } } } },
			},
		});

		const result = hospitals.map((hospital) => ({
			id: hospital.id,
			title: hospital.title,
			address: hospital.address,
			phone: hospital.phone,
			email: hospital.email,
			buildingsCount: hospital._count.buildings,
			departmentsCount: hospital.buildings.reduce((sum, b) => sum + b._count.departments, 0),
		}));

		return this.renderService.render("partials/table", {
			data: {
				columns: this.QUERY_COLUMNS,
				data: result,
				result: tableResults(result),
				link: "/hospitals/",
				isClickable: true,
			},
		});
	}

	queryOne(id: number) {
		return this.findOne(id);
	}

	async findAll(params: PageParamsDto, req: Request) {
		const hospitals = await this.prisma.hospital.findMany({ skip: ((params?.page ?? 1) - 1) * elPerPage, take: elPerPage });

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: hospitals.map((hospital) => ({
					id: hospital.id,
					title: hospital.title,
					address: hospital.address,
					phone: hospital.phone,
					email: hospital.email,
				})),
				totalPages: Math.ceil((await this.prisma.hospital.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const hospital = await this.prisma.hospital.findFirst({ where: { id } });
		if (!hospital) throw new NotFoundException(`Больница c ID ${id} не найдена`);

		return {
			id: hospital.id,
			title: hospital.title,
			address: hospital.address,
			phone: hospital.phone,
			email: hospital.email,
		};
	}

	async update(id: number, dto: UpdateHospitalDto) {
		const hospital = await this.prisma.hospital.findFirst({ select: { id: true, phone: true, email: true }, where: { id } });
		if (!hospital) throw new NotFoundException(`Больница c ID ${id} не найдена`);

		if (dto.phone && dto.phone !== hospital.phone) {
			const hospitalByPhone = await this.prisma.hospital.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (hospitalByPhone) throw new BadRequestException(`Больница с телефоном ${dto.phone} уже существует`);
		}

		if (dto.email && dto.email !== hospital.email) {
			const hospitalByEmail = await this.prisma.hospital.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (hospitalByEmail) throw new BadRequestException(`Больница с почтой ${dto.email} уже существует`);
		}

		return await this.prisma.hospital.update({ where: { id }, data: dto });
	}

	async remove(id: number) {
		const hospital = await this.prisma.hospital.findFirst({ select: { id: true }, where: { id } });
		if (!hospital) throw new NotFoundException(`Больница c ID ${id} не найдена`);

		return await this.prisma.hospital.delete({ select: { id: true }, where: { id } });
	}
}
