import { OmitType, PartialType } from "@nestjs/mapped-types";
import { CreateServiceStaffDto } from "./create-service_staff.dto";

export class UpdateServiceStaffDto extends PartialType(OmitType(CreateServiceStaffDto, ["staffId"])) {}
