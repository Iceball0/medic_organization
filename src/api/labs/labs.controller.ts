import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { LabsService } from "./labs.service";
import { CreateLabDto } from "./dto/create-lab.dto";
import { UpdateLabDto } from "./dto/update-lab.dto";
import { FindAllLabs } from "./dto/labs-params.dto";
import { PageParamsDto } from "@app/common/dto";
import { Public } from "@app/common/decorators";
import type { Request } from "express";

@Controller()
export class LabsController {
	constructor(private readonly labsService: LabsService) {}

	@Post()
	create(@Body() dto: CreateLabDto) {
		return this.labsService.create(dto);
	}

	@Get("filters")
	async filters() {
		return await this.labsService.filters();
	}

	@Public()
	@Get("query")
	queryAll(@Query() params: FindAllLabs) {
		return this.labsService.queryAll(params);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.labsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.labsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateLabDto) {
		return this.labsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.labsService.remove(id);
	}
}
