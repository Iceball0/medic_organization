import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { LabProfilesService } from "./lab_profiles.service";
import { CreateLabProfileDto } from "./dto/create-lab_profile.dto";
import { UpdateLabProfileDto } from "./dto/update-lab_profile.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class LabProfilesController {
	constructor(private readonly labProfilesService: LabProfilesService) {}

	@Post()
	create(@Body() dto: CreateLabProfileDto) {
		return this.labProfilesService.create(dto);
	}

	@Get("filters")
	async filters() {
		return (await this.labProfilesService.filters()).profiles;
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.labProfilesService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.labProfilesService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateLabProfileDto) {
		return this.labProfilesService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.labProfilesService.remove(id);
	}
}
