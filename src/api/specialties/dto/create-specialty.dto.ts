import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateSpecialtyDto {
	@IsNotEmpty({ message: "Название не должно быть пустым" })
	@IsString({ message: "Название должно быть строкой" })
	readonly title: string;

	@IsOptional()
	@IsNumber({}, { message: "Коэффициент вреда должен быть числом" })
	@Min(0, { message: "Коэффициент вреда должен быть не отрицательным" })
	readonly harmCoef?: number;

	@IsOptional()
	@IsNumber({}, { message: "Дополнительные отпускные должны быть числом" })
	@Min(0, { message: "Дополнительные отпускные должны быть не отрицательными" })
	readonly additionalVacation?: number;

	@IsNotEmpty({ message: "Может ли оперировать не должно быть пустым" })
	@IsBoolean({ message: "Может ли оперировать должно быть булевым" })
	readonly canOperate?: boolean;
}
