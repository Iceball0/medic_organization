import { IsNotEmpty, IsNumber, IsOptional, Min } from "class-validator";

export class CreateWardDto {
	@IsNotEmpty({ message: "Номер не должен быть пустым" })
	@IsNumber({}, { message: "Номер должен быть числом" })
	@Min(1, { message: "Номер должен быть не меньше 1" })
	readonly number: number;

	@IsOptional()
	@IsNumber({}, { message: "Число свободных коек должно быть числом" })
	@Min(1, { message: "Число свободных коек должно быть не меньше 1" })
	readonly bedsAvailable?: number;

	@IsNotEmpty({ message: "Вместительность не должно быть пустым" })
	@IsNumber({}, { message: "Вместительность должно быть числом" })
	@Min(1, { message: "Вместительность должно быть не меньше 1" })
	readonly capacity: number;

	@IsNotEmpty({ message: "ID отделения не должен быть пустым" })
	@IsNumber({}, { message: "ID отделения должен быть числом" })
	@Min(1, { message: "ID отделения должен быть не меньше 1" })
	readonly departmentId: number;
}
