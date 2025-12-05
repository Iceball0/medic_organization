import { IsNotEmpty, IsNumber, IsOptional, Min } from "class-validator";

export class CreateLabContractDto {
	@IsNotEmpty({ message: "ID лаборатории не должен быть пустым" })
	@IsNumber({}, { message: "ID лаборатории должен быть числом" })
	@Min(1, { message: "ID лаборатории должен быть не меньше 1" })
	readonly labId: number;

	@IsOptional()
	@IsNumber({}, { message: "ID больницы должен быть числом" })
	@Min(1, { message: "ID больницы должен быть не меньше 1" })
	readonly hospitalId?: number | null;

	@IsOptional()
	@IsNumber({}, { message: "ID поликлиники должен быть числом" })
	@Min(1, { message: "ID поликлиники должен быть не меньше 1" })
	readonly polyclinicId?: number | null;
}
