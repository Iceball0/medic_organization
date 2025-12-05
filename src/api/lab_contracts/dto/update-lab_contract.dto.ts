import { PartialType } from "@nestjs/mapped-types";
import { CreateLabContractDto } from "./create-lab_contract.dto";

export class UpdateLabContractDto extends PartialType(CreateLabContractDto) {}
