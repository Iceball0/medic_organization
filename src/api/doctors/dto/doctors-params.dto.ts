import { TimestampsParamsDto } from "@app/common/dto";
import { Transform } from "class-transformer";
import { IsNumber, IsOptional, IsString, Min } from "class-validator";

export class FindAllDoctors extends TimestampsParamsDto {
	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID больницы должен быть числом" })
	@Min(1, { message: "ID больницы должен быть больше или равен 1" })
	readonly hospital_id?: number;

	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID поликлиники должен быть числом" })
	@Min(1, { message: "ID поликлиники должен быть больше или равен 1" })
	readonly polyclinic_id?: number;

	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID профиля должен быть числом" })
	@Min(1, { message: "ID профиля должен быть больше или равен 1" })
	readonly specialty_id?: number;

	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "Минимальный стаж должен быть числом" })
	@Min(0, { message: "Минимальный стаж должен быть неотрицательным" })
	readonly min_experience?: number;

	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "Минимальное число операций должно быть числом" })
	@Min(0, { message: "Минимальное число операций должно быть неотрицательным" })
	readonly min_operations?: number;

	@IsOptional()
	@IsString({ message: "Степень должна быть строкой" })
	readonly degree?: string;

	@IsOptional()
	@IsString({ message: "Звание должно быть строкой" })
	readonly rank?: string;
}
