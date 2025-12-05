import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { LabContractsService } from "./lab_contracts.service";
import { CreateLabContractDto } from "./dto/create-lab_contract.dto";
import { UpdateLabContractDto } from "./dto/update-lab_contract.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class LabContractsController {
	constructor(private readonly labContractsService: LabContractsService) {}

	@Post()
	create(@Body() dto: CreateLabContractDto) {
		return this.labContractsService.create(dto);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.labContractsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.labContractsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateLabContractDto) {
		return this.labContractsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.labContractsService.remove(id);
	}
}
