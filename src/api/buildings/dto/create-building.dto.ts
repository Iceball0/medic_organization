import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateBuildingDto {
	@IsNotEmpty({ message: "Название не должно быть пустым" })
	@IsString({ message: "Название должно быть строкой" })
	readonly title: string;

	@IsOptional()
	@IsString({ message: "Адрес должен быть строкой" })
	readonly address?: string;

	@IsNotEmpty({ message: "Количество этажей не должно быть пустым" })
	@IsNumber({}, { message: "Количество этажей должно быть числом" })
	@Min(1, { message: "Количество этажей должно быть не меньше 1" })
	readonly floors: number;

	@IsNotEmpty({ message: "ID больницы не должен быть пустым" })
	@IsNumber({}, { message: "ID больницы должен быть числом" })
	@Min(1, { message: "ID больницы должен быть не меньше 1" })
	readonly hospitalId: number;
}
