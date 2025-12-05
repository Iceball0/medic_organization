import { DoctorDegree, DoctorRank } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, Min } from "class-validator";

export class CreateDoctorDto {
	@IsNotEmpty({ message: "ID больницы не должен быть пустым" })
	@IsNumber({}, { message: "ID больницы должен быть числом" })
	@Min(1, { message: "ID больницы должен быть не меньше 1" })
	readonly staffId: number;

	@IsNotEmpty({ message: "ID специальности не должен быть пустым" })
	@IsNumber({}, { message: "ID специальности должен быть числом" })
	@Min(1, { message: "ID специальности должен быть не меньше 1" })
	readonly specialtyId: number;

	@IsOptional()
	@IsEnum(DoctorDegree, { message: "Несуществующая степень" })
	readonly degree?: DoctorDegree;

	@IsOptional()
	@IsEnum(DoctorRank, { message: "Несуществующее звание" })
	readonly rank?: DoctorRank;

	@IsOptional()
	@IsNumber({}, { message: "Количество отпускных дней должно быть числом" })
	@Min(1, { message: "Количество отпускных дней должно быть не меньше 1" })
	readonly vacationDays?: number;
}
