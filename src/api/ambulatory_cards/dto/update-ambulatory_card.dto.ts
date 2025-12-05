import { PartialType } from "@nestjs/mapped-types";
import { CreateAmbulatoryCardDto } from "./create-ambulatory_card.dto";

export class UpdateAmbulatoryCardDto extends PartialType(CreateAmbulatoryCardDto) {}
