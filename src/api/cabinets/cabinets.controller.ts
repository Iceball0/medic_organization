import { PageParamsDto } from "@app/common/dto";
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req } from "@nestjs/common";
import { CabinetsService } from "./cabinets.service";
import { FindAllCabinets } from "./dto/cabinets-params.dto";
import { CreateCabinetDto } from "./dto/create-cabinet.dto";
import { UpdateCabinetDto } from "./dto/update-cabinet.dto";
import { Public } from "@app/common/decorators";
import type { Request } from "express";

@Controller()
export class CabinetsController {
	constructor(private readonly cabinetsService: CabinetsService) {}

	@Post()
	create(@Body() createCabinetDto: CreateCabinetDto) {
		return this.cabinetsService.create(createCabinetDto);
	}

	@Get("filters")
	async filters(@Query("polyclinicId") polyclinic_id?: string) {
		return await this.cabinetsService.filters(polyclinic_id ? +polyclinic_id : undefined);
	}

	@Public()
	@Get("query")
	queryAll(@Query() params: FindAllCabinets) {
		return this.cabinetsService.queryAll(params);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.cabinetsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.cabinetsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateCabinetDto) {
		return this.cabinetsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.cabinetsService.remove(id);
	}
}
