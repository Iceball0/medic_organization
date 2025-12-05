import { IsNotEmpty, IsNumber, IsString, Min } from "class-validator";

export class CreateCabinetDto {
	@IsNotEmpty({ message: "Номер не должен быть пустым" })
	@IsNumber({}, { message: "Номер должен быть числом" })
	@Min(1, { message: "Номер должен быть не меньше 1" })
	readonly number: number;

	@IsNotEmpty({ message: "Специализация не должна быть пустой" })
	@IsString({ message: "Специализация должна быть строкой" })
	readonly specialization: string;

	@IsNotEmpty({ message: "ID поликлиники не должен быть пустым" })
	@IsNumber({}, { message: "ID поликлиники должен быть числом" })
	@Min(1, { message: "ID поликлиники должен быть не меньше 1" })
	readonly polyclinicId: number;
}
