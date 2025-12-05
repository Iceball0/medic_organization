import { PatientCondition } from "@prisma/client";
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from "class-validator";

export class CreateAmbulatoryCardDto {
	@IsNotEmpty({ message: "Температура тела не должна быть пустой" })
	@IsNumber({ maxDecimalPlaces: 1 }, { message: "Температура тела должна быть числом" })
	@Min(9, { message: "Температура тела должна быть не меньше 9 градусов" })
	@Max(46.5, { message: "Температура тела должна быть не больше 46.5 градусов" })
	readonly temperature: number;

	@IsNotEmpty({ message: "Состояние не должно быть пустым" })
	@IsEnum(PatientCondition, { message: "Несуществующее состояние" })
	readonly condition: PatientCondition;

	@IsOptional()
	@IsString({ message: "Отчёт должен быть строкой" })
	readonly report?: string;

	@IsNotEmpty({ message: "Дата поступления не должна быть пустой" })
	@IsString({ message: "Дата поступления должна быть строкой" })
	@IsDateString({}, { message: "Дата поступления должна быть формата YYYY-MM-DD" })
	readonly admissionDate: string;

	@IsOptional()
	@IsString({ message: "Дата выписки должна быть строкой" })
	@IsDateString({}, { message: "Дата выписки должна быть формата YYYY-MM-DD" })
	readonly dischargeDate?: string;

	@IsNotEmpty({ message: "ID пациента не должен быть пустой" })
	@IsNumber({}, { message: "ID пациента должен быть числом" })
	@Min(1, { message: "ID пациента должен быть не меньше 1" })
	readonly patientId: number;

	@IsNotEmpty({ message: "ID поликлиники не должен быть пустой" })
	@IsNumber({}, { message: "ID поликлиники должен быть числом" })
	@Min(1, { message: "ID поликлиники должен быть не меньше 1" })
	readonly polyclinicId: number;
}
