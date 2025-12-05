import { PatientCondition } from "@prisma/client";
import { IsNotEmpty, IsNumber, Min, IsEnum, IsDateString, IsOptional, IsString, IsBoolean, Max } from "class-validator";

export class CreateHospitalizationDto {
	@IsNotEmpty({ message: "Температура тела не должна быть пустой" })
	@IsNumber({ maxDecimalPlaces: 1 }, { message: "Температура тела должна быть числом" })
	@Min(9, { message: "Температура тела должна быть не меньше 9 градусов" })
	@Max(46.5, { message: "Температура тела должна быть не больше 46.5 градусов" })
	readonly temperature: number;

	@IsNotEmpty({ message: "Состояние не должно быть пустым" })
	@IsEnum(PatientCondition, { message: "Несуществующее состояние" })
	readonly condition: PatientCondition;

	@IsNotEmpty({ message: "Дата поступления не должна быть пустой" })
	@IsString({ message: "Дата поступления должна быть строкой" })
	@IsDateString({}, { message: "Дата поступления должна быть формата YYYY-MM-DD" })
	readonly admissionDate: string;

	@IsOptional()
	@IsString({ message: "Дата выписки должна быть строкой" })
	@IsDateString({}, { message: "Дата выписки должна быть формата YYYY-MM-DD" })
	readonly dischargeDate?: string;

	@IsOptional()
	@IsString({ message: "Отчёт должен быть строкой" })
	readonly report?: string;

	@IsOptional()
	@IsBoolean({ message: "Выписан ли должен быть булевым" })
	readonly isDischarged?: boolean;

	@IsNotEmpty({ message: "ID пациента не должен быть пустой" })
	@IsNumber({}, { message: "ID пациента должен быть числом" })
	@Min(1, { message: "ID пациента должен быть не меньше 1" })
	readonly patientId: number;

	@IsNotEmpty({ message: "ID палаты не должен быть пустой" })
	@IsNumber({}, { message: "ID палаты должен быть числом" })
	@Min(1, { message: "ID палаты должен быть не меньше 1" })
	readonly wardId: number;

	@IsNotEmpty({ message: "ID доктора не должен быть пустой" })
	@IsNumber({}, { message: "ID доктора должен быть числом" })
	@Min(1, { message: "ID доктора должен быть не меньше 1" })
	readonly doctorId: number;
}
