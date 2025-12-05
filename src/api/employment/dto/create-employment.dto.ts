import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateEmploymentDto {
	@IsNotEmpty({ message: "Должность не должно быть пустым" })
	@IsString({ message: "Должность должно быть строкой" })
	readonly position: string;

	@IsNotEmpty({ message: "Дата трудоустройства не должна быть пустой" })
	@IsString({ message: "Дата трудоустройства должна быть строкой" })
	@IsDateString({}, { message: "Дата трудоустройства должна быть формата YYYY-MM-DD" })
	readonly employmentDate: string;

	@IsOptional()
	@IsString({ message: "Дата увольнения должна быть строкой" })
	@IsDateString({}, { message: "Дата увольнения должна быть формата YYYY-MM-DD" })
	readonly dismissalDate?: string;

	@IsNotEmpty({ message: "ID сотрудника не должен быть пустым" })
	@IsNumber({}, { message: "ID сотрудника должен быть числом" })
	@Min(1, { message: "ID сотрудника должен быть не меньше 1" })
	readonly staffId: number;

	@IsOptional()
	@IsNumber({}, { message: "ID отделения должен быть числом" })
	@Min(1, { message: "ID отделения должен быть не меньше 1" })
	readonly departmentId?: number | null;

	@IsOptional()
	@IsNumber({}, { message: "ID кабинета должен быть числом" })
	@Min(1, { message: "ID кабинета должен быть не меньше 1" })
	readonly cabinetId?: number | null;
}
