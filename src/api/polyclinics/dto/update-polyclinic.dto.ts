import { PartialType } from "@nestjs/mapped-types";
import { CreatePolyclinicDto } from "./create-polyclinic.dto";

export class UpdatePolyclinicDto extends PartialType(CreatePolyclinicDto) {}
