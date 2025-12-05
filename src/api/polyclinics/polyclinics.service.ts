import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreatePolyclinicDto } from "./dto/create-polyclinic.dto";
import { UpdatePolyclinicDto } from "./dto/update-polyclinic.dto";
import { PrismaService, RenderService } from "@app/common";
import { tableResults } from "@app/common/utils";
import { HospitalsService } from "@api/hospitals/hospitals.service";
import { elPerPage } from "@app/common/constants";
import { PageParamsDto } from "@app/common/dto";
import { Request } from "express";

@Injectable()
export class PolyclinicsService {
	readonly QUERY_COLUMNS = ["Название", "Адрес", "Телефон", "Электронная почта", "Больница", "Кол-во кабинетов"];
	readonly COLUMNS = this.QUERY_COLUMNS.slice(0, -1);

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		private readonly hospitalsService: HospitalsService,
	) {}

	async create(dto: CreatePolyclinicDto) {
		if (dto.phone) {
			const hospitalByPhone = await this.prisma.hospital.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (hospitalByPhone) throw new BadRequestException(`Поликлиника с телефоном ${dto.phone} уже существует`);
		}

		if (dto.email) {
			const hospitalByEmail = await this.prisma.hospital.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (hospitalByEmail) throw new BadRequestException(`Поликлиника с почтой ${dto.email} уже существует`);
		}

		if (dto.hospitalId) await this.hospitalsService.findOne(dto.hospitalId);

		return await this.prisma.polyclinic.create({ data: dto });
	}

	async filters() {
		const polyclinics = await this.prisma.polyclinic.findMany({ select: { id: true, title: true } });
		return polyclinics.map((el) => ({ value: el.id, text: el.title }));
	}

	async queryAll() {
		const polyclinics = await this.prisma.polyclinic.findMany({
			include: {
				hospital: { select: { title: true } },
				_count: { select: { cabinets: true } },
			},
		});

		const result = polyclinics.map((polyclinic) => ({
			id: polyclinic.id,
			title: polyclinic.title,
			address: polyclinic.address,
			phone: polyclinic.phone,
			email: polyclinic.email,
			hospital: polyclinic.hospital?.title,
			cabinetsCount: polyclinic._count.cabinets,
		}));

		return this.renderService.render("partials/table", {
			data: {
				columns: this.QUERY_COLUMNS,
				data: result,
				result: tableResults(result),
				link: "/polyclinics/",
				isClickable: true,
			},
		});
	}

	async queryOne(id: number) {
		const polyclinic = await this.prisma.polyclinic.findFirst({
			where: { id },
			include: { hospital: { select: { title: true } } },
		});
		if (!polyclinic) throw new NotFoundException(`Поликлиника c ID ${id} не найдена`);

		return {
			id: polyclinic.id,
			title: polyclinic.title,
			address: polyclinic.address,
			phone: polyclinic.phone,
			email: polyclinic.email,
			hospital: polyclinic.hospital?.title,
		};
	}

	async findAll(params: PageParamsDto, req: Request) {
		const polyclinics = await this.prisma.polyclinic.findMany({
			include: { hospital: { select: { title: true } } },
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: polyclinics.map((polyclinic) => ({
					id: polyclinic.id,
					title: polyclinic.title,
					address: polyclinic.address,
					phone: polyclinic.phone,
					email: polyclinic.email,
					hospital: polyclinic.hospital?.title,
				})),
				totalPages: Math.ceil((await this.prisma.polyclinic.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const polyclinic = await this.prisma.polyclinic.findFirst({ where: { id } });
		if (!polyclinic) throw new NotFoundException(`Поликлиника c ID ${id} не найдена`);

		return {
			id: polyclinic.id,
			title: polyclinic.title,
			address: polyclinic.address,
			phone: polyclinic.phone,
			email: polyclinic.email,
			hospitalId: polyclinic.hospitalId,
		};
	}

	async update(id: number, dto: UpdatePolyclinicDto) {
		const polyclinic = await this.prisma.polyclinic.findFirst({ select: { id: true, phone: true, email: true }, where: { id } });
		if (!polyclinic) throw new NotFoundException(`Поликлиника c ID ${id} не найдена`);

		if (dto.phone && dto.phone !== polyclinic.phone) {
			const hospitalByPhone = await this.prisma.hospital.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (hospitalByPhone) throw new BadRequestException(`Поликлиника с телефоном ${dto.phone} уже существует`);
		}

		if (dto.email && dto.email !== polyclinic.email) {
			const hospitalByEmail = await this.prisma.hospital.findFirst({ select: { id: true }, where: { phone: dto.phone } });
			if (hospitalByEmail) throw new BadRequestException(`Поликлиника с почтой ${dto.email} уже существует`);
		}

		if (dto.hospitalId) await this.hospitalsService.findOne(dto.hospitalId);

		return await this.prisma.polyclinic.update({ where: { id }, data: dto });
	}

	async remove(id: number) {
		const polyclinic = await this.prisma.polyclinic.findFirst({ select: { id: true }, where: { id } });
		if (!polyclinic) throw new NotFoundException(`Поликлиника c ID ${id} не найдена`);

		return await this.prisma.polyclinic.delete({ select: { id: true }, where: { id } });
	}
}
