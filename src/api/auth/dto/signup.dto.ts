import { CreateUserDto } from "@api/users/dto/create-user.dto";
import { Match } from "@app/common/decorators";
import { IsNotEmpty, IsString } from "class-validator";

export class SignupDto extends CreateUserDto {
	@IsNotEmpty({ message: "Повторный пароль не должен быть пустым" })
	@IsString({ message: "Повторный пароль должен быть строкой" })
	@Match("password", { message: "Пароли не совпадают" })
	readonly passwordConfirm?: string;
}
