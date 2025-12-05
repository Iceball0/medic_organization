import { Transform } from "class-transformer";
import { IsNumber, IsOptional, Min } from "class-validator";

export class FindAllDepartments {
	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "ID больницы должен быть числом" })
	@Min(1, { message: "ID больницы должен быть больше или равен 1" })
	readonly hospital_id?: number;
}
