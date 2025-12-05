import { Transform } from "class-transformer";
import { IsNumber, IsOptional, Min } from "class-validator";

export class PageParamsDto {
	@IsOptional()
	@Transform(({ value }) => Number(value))
	@IsNumber({}, { message: "Страница должна быть числом" })
	@Min(1, { message: "Страница должна быть больше или равен 1" })
	readonly page?: number;
}
