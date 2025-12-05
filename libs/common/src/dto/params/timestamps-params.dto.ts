import { IsDateString, IsOptional, IsString } from "class-validator";

export class TimestampsParamsDto {
	@IsOptional()
	@IsString({ message: "Дата начала должна быть строкой" })
	@IsDateString({}, { message: "Дата начала должна быть формата YYYY-MM-DD" })
	readonly start_date?: string;

	@IsOptional()
	@IsString({ message: "Дата конца должна быть строкой" })
	@IsDateString({}, { message: "Дата конца должна быть формата YYYY-MM-DD" })
	readonly end_date?: string;
}
