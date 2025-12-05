import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateAmbulatoryVisitDto {
	@IsNotEmpty({ message: "Дата посещения не должна быть пустой" })
	@IsString({ message: "Дата посещения должна быть строкой" })
	@IsDateString({}, { message: "Дата посещения должна быть формата YYYY-MM-DD" })
	readonly date: string;

	@IsOptional()
	@IsString({ message: "Заключение должно быть строкой" })
	readonly report?: string;

	@IsOptional()
	@IsString({ message: "Рецепт должен быть строкой" })
	readonly prescription?: string;

	@IsOptional({ message: "ID амбулаторной карточки не должен быть пустым" })
	@IsNumber({}, { message: "ID амбулаторной карточки должен быть числом" })
	@Min(1, { message: "ID амбулаторной карточки должен быть не меньше 1" })
	readonly ambulatoryCardId: number;

	@IsOptional({ message: "ID пациента не должен быть пустым" })
	@IsNumber({}, { message: "ID пациента должен быть числом" })
	@Min(1, { message: "ID пациента должен быть не меньше 1" })
	readonly patientId: number;

	@IsOptional({ message: "ID кабинета не должен быть пустым" })
	@IsNumber({}, { message: "ID кабинета должен быть числом" })
	@Min(1, { message: "ID кабинета должен быть не меньше 1" })
	readonly cabinetId: number;
}
