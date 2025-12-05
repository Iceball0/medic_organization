import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, Req } from "@nestjs/common";
import { AmbulatoryCardsService } from "./ambulatory_cards.service";
import { CreateAmbulatoryCardDto } from "./dto/create-ambulatory_card.dto";
import { UpdateAmbulatoryCardDto } from "./dto/update-ambulatory_card.dto";
import { PageParamsDto } from "@app/common/dto";
import type { Request } from "express";

@Controller()
export class AmbulatoryCardsController {
	constructor(private readonly ambulatoryCardsService: AmbulatoryCardsService) {}

	@Post()
	create(@Body() dto: CreateAmbulatoryCardDto) {
		return this.ambulatoryCardsService.create(dto);
	}

	@Get("filters")
	async filters() {
		return (await this.ambulatoryCardsService.filters()).cards;
	}

	@Get()
	findAll(@Query() params: PageParamsDto, @Req() req: Request) {
		return this.ambulatoryCardsService.findAll(params, req);
	}

	@Get(":id")
	findOne(@Param("id", ParseIntPipe) id: number) {
		return this.ambulatoryCardsService.findOne(id);
	}

	@Patch(":id")
	update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateAmbulatoryCardDto) {
		return this.ambulatoryCardsService.update(id, dto);
	}

	@Delete(":id")
	remove(@Param("id", ParseIntPipe) id: number) {
		return this.ambulatoryCardsService.remove(id);
	}
}
