import { TimestampsParamsDto } from "@app/common/dto";
import { Transform } from "class-transformer";
import { IsNumber, IsOptional, Min } from "class-validator";

export class FindAllPatients extends TimestampsParamsDto {
	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID больницы должен быть числом" })
	@Min(1, { message: "ID больницы должен быть больше или равен 1" })
	readonly hospital_id?: number;

	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID отделения должен быть числом" })
	@Min(1, { message: "ID отделения должен быть больше или равен 1" })
	readonly department_id?: number;

	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID палаты должен быть числом" })
	@Min(1, { message: "ID палаты должен быть больше или равен 1" })
	readonly ward_id?: number;

	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID поликлиники должен быть числом" })
	@Min(1, { message: "ID поликлиники должен быть больше или равен 1" })
	readonly polyclinic_id?: number;

	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID доктора должен быть числом" })
	@Min(1, { message: "ID доктора должен быть больше или равен 1" })
	readonly doctor_id?: number;

	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID профиля врача должен быть числом" })
	@Min(1, { message: "ID профиля врача должен быть больше или равен 1" })
	readonly specialty_id?: number;
}
