import { IsArray, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString, IsStrongPassword, Min } from "class-validator";

export class CreateUserDto {
	@IsNotEmpty({ message: "Имя пользователя не должно быть пустым" })
	@IsString({ message: "Имя пользователя должно быть строкой" })
	readonly username: string;

	@IsNotEmpty({ message: "Электронная почта не должна быть пустой" })
	@IsString({ message: "Электронная почта должна быть строкой" })
	@IsEmail({}, { message: "Неверный формат электронной почты" })
	readonly email: string;

	@IsNotEmpty({ message: "Пароль не должен быть пустым" })
	@IsString({ message: "Пароль должен быть строкой" })
	@IsStrongPassword({}, { message: "Пароль недостаточно надёжный" })
	readonly password: string;

	@IsOptional()
	@IsArray({ message: "ID ролей должны быть массивом" })
	@IsNumber({}, { each: true, message: "ID ролей должны быть числами" })
	@Min(1, { each: true, message: "ID ролей должны быть не меньше 1" })
	readonly roles_ids?: number[];
}
