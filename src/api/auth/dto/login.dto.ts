import { IsBoolean, IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class LoginDto {
	@IsNotEmpty({ message: "Логин не должен быть пустым" })
	@IsString({ message: "Логин должен быть строкой" })
	@IsEmail({}, { message: "Неверный формат логина" })
	readonly login: string;

	@IsNotEmpty({ message: "Пароль не должен быть пустым" })
	@IsString({ message: "Пароль должен быть строкой" })
	readonly password: string;

	@IsOptional()
	@IsBoolean({ message: "Запомнить ли должен быть булевым" })
	readonly remember?: boolean;
}
