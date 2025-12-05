import { TimestampsParamsDto } from "@app/common/dto";
import { Transform } from "class-transformer";
import { IsNumber, IsOptional, Min } from "class-validator";

export class FindAllCabinets extends TimestampsParamsDto {
	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID поликлиники должен быть числом" })
	@Min(1, { message: "ID поликлиники должен быть больше или равен 1" })
	readonly polyclinic_id?: number;
}
