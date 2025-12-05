import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { OperationsService } from "./operations.service";
import { CreateOperationDto } from "./dto/create-operation.dto";
import { UpdateOperationDto } from "./dto/update-operation.dto";
import { FindAllOperations } from "./dto/operations-params.dto";
import { PageParamsDto } from "@app/common/dto";
import { Public } from "@app/common/decorators";
import type { Request } from "express";

@Controller()
export class OperationsController {
	constructor(private readonly operationsService: OperationsService) {}

	@Post()
	create(@Body() dto: CreateOperationDto) {
		return this.operationsService.create(dto);
	}

	@Public()
	@Get("query")
	queryAll(@Query() params: FindAllOperations) {
		return this.operationsService.queryAll(params);
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.operationsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.operationsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateOperationDto) {
		return this.operationsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.operationsService.remove(id);
	}
}
