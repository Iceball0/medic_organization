import { LabsService } from "@api/labs/labs.service";
import { PrismaService, RenderService } from "@app/common";
import { forwardRef, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { CreateLabProfileDto } from "./dto/create-lab_profile.dto";
import { UpdateLabProfileDto } from "./dto/update-lab_profile.dto";
import { PageParamsDto } from "@app/common/dto";
import { elPerPage } from "@app/common/constants";
import { Request } from "express";

export enum LabProfileTypeEnum {
	biochemical = "биохимический",
	physiological = "физиологический",
	chemical = "химический",
}

@Injectable()
export class LabProfilesService {
	readonly COLUMNS = ["Лаборатория", "Профиль"];

	constructor(
		private readonly prisma: PrismaService,
		private readonly renderService: RenderService,
		@Inject(forwardRef(() => LabsService)) private readonly labsService: LabsService,
	) {}

	async create(dto: CreateLabProfileDto) {
		await this.labsService.findOne(dto.labId);
		return await this.prisma.labProfile.create({ data: dto });
	}

	async filters() {
		const labProfiles = await this.prisma.labProfile.findMany({ include: { laboratory: { select: { title: true } } } });

		return {
			types: [
				{ value: "biochemical", text: LabProfileTypeEnum.biochemical },
				{ value: "physiological", text: LabProfileTypeEnum.physiological },
				{ value: "chemical", text: LabProfileTypeEnum.chemical },
			],
			profiles: labProfiles.map((el) => ({ value: el.id, text: `${el.laboratory.title} ${LabProfileTypeEnum[el.profile_type]}` })),
		};
	}

	async findAll(params: PageParamsDto, req: Request) {
		const labProfiles = await this.prisma.labProfile.findMany({
			include: { laboratory: { select: { title: true } } },
			skip: ((params?.page ?? 1) - 1) * elPerPage,
			take: elPerPage,
		});

		return this.renderService.render("partials/crud/table", {
			data: {
				columns: this.COLUMNS,
				user: req.user,
				data: labProfiles.map((labProfile) => ({
					id: labProfile.id,
					lab: labProfile.laboratory.title,
					profile_type: LabProfileTypeEnum[labProfile.profile_type],
				})),
				totalPages: Math.ceil((await this.prisma.labProfile.count()) / elPerPage),
			},
		});
	}

	async findOne(id: number) {
		const labProfile = await this.prisma.labProfile.findFirst({ where: { id } });
		if (!labProfile) throw new NotFoundException(`Профиль больницы c ID ${id} не найден`);

		return {
			id: labProfile.id,
			labId: labProfile.labId,
			profile_type: labProfile.profile_type,
		};
	}

	async update(id: number, dto: UpdateLabProfileDto) {
		const labProfile = await this.prisma.labProfile.findFirst({ select: { id: true }, where: { id } });
		if (!labProfile) throw new NotFoundException(`Профиль больницы c ID ${id} не найден`);

		return await this.prisma.labProfile.update({ where: { id }, data: dto });
	}

	async remove(id: number) {
		const labProfile = await this.prisma.labProfile.findFirst({ select: { id: true }, where: { id } });
		if (!labProfile) throw new NotFoundException(`Профиль больницы c ID ${id} не найден`);

		return await this.prisma.labProfile.delete({ select: { id: true }, where: { id } });
	}
}
