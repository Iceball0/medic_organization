import { PartialType } from "@nestjs/mapped-types";
import { CreateLabProfileDto } from "./create-lab_profile.dto";

export class UpdateLabProfileDto extends PartialType(CreateLabProfileDto) {}
