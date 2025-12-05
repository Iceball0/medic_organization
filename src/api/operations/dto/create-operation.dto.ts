import { IsNotEmpty, IsString, IsDateString, IsOptional, IsNumber, Min, IsBoolean } from "class-validator";

export class CreateOperationDto {
	@IsNotEmpty({ message: "Дата операции не должна быть пустой" })
	@IsString({ message: "Дата операции должна быть строкой" })
	@IsDateString({}, { message: "Дата операции должна быть формата YYYY-MM-DD" })
	readonly date: string;

	@IsOptional()
	@IsString({ message: "Заключение должно быть строкой" })
	readonly report?: string;

	@IsOptional()
	@IsBoolean({ message: "Успешно ли должно быть булевым" })
	readonly isSuccess?: boolean | null;

	@IsNotEmpty({ message: "ID госпитализации не должен быть пустым" })
	@IsNumber({}, { message: "ID госпитализации должен быть числом" })
	@Min(1, { message: "ID госпитализации должен быть не меньше 1" })
	readonly hospitalizationId: number;

	@IsNotEmpty({ message: "ID пациента не должен быть пустым" })
	@IsNumber({}, { message: "ID пациента должен быть числом" })
	@Min(1, { message: "ID пациента должен быть не меньше 1" })
	readonly patientId: number;

	@IsNotEmpty({ message: "ID доктора не должен быть пустым" })
	@IsNumber({}, { message: "ID доктора должен быть числом" })
	@Min(1, { message: "ID доктора должен быть не меньше 1" })
	readonly doctorId: number;
}
