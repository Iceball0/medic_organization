import { PartialType } from "@nestjs/mapped-types";
import { CreateAmbulatoryVisitDto } from "./create-ambulatory_visit.dto";

export class UpdateAmbulatoryVisitDto extends PartialType(CreateAmbulatoryVisitDto) {}
