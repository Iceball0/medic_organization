import { IsNotEmpty, IsNumber, IsString, Min } from "class-validator";

export class CreateDepartmentDto {
	@IsNotEmpty({ message: "Название не должно быть пустым" })
	@IsString({ message: "Название должно быть строкой" })
	readonly title: string;

	@IsNotEmpty({ message: "Специализация не должна быть пустой" })
	@IsString({ message: "Специализация должна быть строкой" })
	readonly specialization: string;

	@IsNotEmpty({ message: "ID корпуса не должен быть пустой" })
	@IsNumber({}, { message: "ID корпуса должен быть числом" })
	@Min(1, { message: "ID корпуса должен быть не меньше 1" })
	readonly buildingId: number;
}
