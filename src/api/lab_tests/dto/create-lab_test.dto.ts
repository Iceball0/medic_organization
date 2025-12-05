import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateLabTestDto {
	@IsNotEmpty({ message: "Дата теста не должна быть пустой" })
	@IsString({ message: "Дата теста должна быть строкой" })
	@IsDateString({}, { message: "Дата теста должна быть формата YYYY-MM-DD" })
	readonly date: string;

	@IsOptional()
	@IsString({ message: "Отчёт должен быть строкой" })
	readonly report?: string;

	@IsNotEmpty({ message: "ID профиля не должен быть пустым" })
	@IsNumber({}, { message: "ID профиля должен быть числом" })
	@Min(1, { message: "ID профиля должен быть не меньше 1" })
	readonly labProfileId: number;

	@IsNotEmpty({ message: "ID пациента не должен быть пустым" })
	@IsNumber({}, { message: "ID пациента должен быть числом" })
	@Min(1, { message: "ID пациента должен быть не меньше 1" })
	readonly patientId: number;
}
