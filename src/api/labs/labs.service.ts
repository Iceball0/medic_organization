import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateLabDto } from "./dto/create-lab.dto";
import { UpdateLabDto } from "./dto/update-lab.dto";
import { PrismaService, RenderService } from "@app/common";
import { formatDate, tableResults } from "@app/common/utils";
import { FindAllLabs } from "./dto/labs-params.dto";
import { LabProfileTypeEnum } from "@api/lab_profiles/lab_profiles.service";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

@Injectable()
export class LabsService {
	readonly QUERY_COLUMNS = ["Название", "Профиль", "Кол-во контрактов", "Среднее тестов в день"];
	readonly COLUMNS = ["Название"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
	) {}

	async create(dto: CreateLabDto) {
		return this.prisma.laboratory.create({ data: dto });
	}

	async filters() {
		const labs = await this.prisma.laboratory.findMany({ select: { id: true, title: true } });
		return labs.map((el) => ({ value: el.id, text: el.title }));
	}

	async queryAll(params: FindAllLabs) {
		const query = await this.prisma.laboratory.findMany({
			where: {
				...(params.hospital_id ? { contracts: { some: { hospitalId: params.hospital_id } } } : {}),
				...(params.polyclinic_id ? { contracts: { some: { polyclinicId: params.polyclinic_id } } } : {}),
			},
			include: {
				profiles: { select: { profile_type: true } },
				_count: { select: { contracts: true } },
			},
		});

		const testsByDayMap = new Map<string, number>();

		const labs = await Promise.all(
			query.map(async (el) => {
				const testsByDay = await this.prisma.labTest.groupBy({
					by: ["date"],
					where: {
						labProfile: { labId: el.id },
						date: { ...(params.start_date ? { gte: new Date(params.start_date) } : {}), ...(params.end_date ? { lte: new Date(params.end_date) } : {}) },
					},
					_count: {
						id: true,
					},
				});

				let totalTests = 0;
				for (const lpd of testsByDay) {
					const date = formatDate(lpd.date);
					if (!testsByDayMap.has(date)) testsByDayMap.set(date, 0);
					testsByDayMap.set(date, testsByDayMap.get(date)! + lpd._count.id);
					totalTests += lpd._count.id;
				}

				return { ...el, testsAvg: testsByDay?.length ? Math.floor(totalTests / testsByDay.length) : 0 };
			}),
		);

		const result = labs.map((lab) => ({
			id: lab.id,
			title: lab.title,
			profiles: lab.profiles.map((profile) => LabProfileTypeEnum[profile.profile_type]).join(", "),
			contractsCount: lab._count.contracts,
			testsAvg: lab.testsAvg,
		}));

		return this.renderService.render("partials/table", {
			data: {
				columns: this.QUERY_COLUMNS,
				data: result,
				result: tableResults(result, {
					manual_value: { patientsAvg: testsByDayMap.size ? Math.floor(Array.from(testsByDayMap.values()).reduce((acc, val) => acc + val, 0) / testsByDayMap.size) : 0 },
				}),
				link: "/labs/",
				isClickable: true,
			},
		});
	}

	queryOne(id: number) {
		return this.findOne(id);
	}

	async findAll(params: PageParamsDto, req: Request) {
		const labs = await this.prisma.laboratory.findMany({ skip: ((params?.page ?? 1) - 1) * elPerPage, take: elPerPage });

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: labs.map((lab) => ({
					id: lab.id,
					title: lab.title,
				})),
				totalPages: Math.ceil((await this.prisma.laboratory.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const lab = await this.prisma.laboratory.findFirst({ where: { id } });
		if (!lab) throw new NotFoundException(`Лаборатория c ID ${id} не найдена`);

		return {
			id: lab.id,
			title: lab.title,
		};
	}

	async update(id: number, dto: UpdateLabDto) {
		const lab = await this.prisma.laboratory.findFirst({ select: { id: true }, where: { id } });
		if (!lab) throw new NotFoundException(`Лаборатория c ID ${id} не найдена`);

		return await this.prisma.laboratory.update({ where: { id }, data: dto });
	}

	async remove(id: number) {
		const lab = await this.prisma.laboratory.findFirst({ select: { id: true }, where: { id } });
		if (!lab) throw new NotFoundException(`Лаборатория c ID ${id} не найдена`);

		return await this.prisma.laboratory.delete({ select: { id: true }, where: { id } });
	}
}
