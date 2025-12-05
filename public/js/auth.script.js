$(document).ready(function () {
	$("#login-form").submit(function (e) {
		e.preventDefault();

		const data = $(this)
			.serializeArray()
			.reduce((obj, item) => {
				const field = $(this).find(`[name="${item.name}"]`);

				if (item.value === "") return obj;
				if (field.is('input[type="checkbox"]')) obj[item.name] = item.value === "on";
				else obj[item.name] = item.value;
				return obj;
			}, {});

		ajaxPromise("/auth/login", "POST", data).then(() => location.reload(true));
	});

	$("#signup-form").submit(function (e) {
		e.preventDefault();

		const data = $(this)
			.serializeArray()
			.reduce((obj, item) => {
				if (item.value === "") return obj;
				obj[item.name] = item.value;
				return obj;
			}, {});

		ajaxPromise("/auth/signup", "POST", data).then(() => location.reload(true));
	});

	$(".togglePassword").click(function () {
		const closest_passw = $(this).siblings("input.password");

		closest_passw.attr("type", closest_passw.attr("type") === "password" ? "text" : "password");
		$(this).html(closest_passw.attr("type") === "password" ? '<i class="fa fa-eye-slash"></i>' : '<i class="fa fa-eye"></i>');
	});

	$("#login_btn").click(() => {
		if (!$("#login-form")[0].checkValidity()) {
			$("#login-form").addClass("was-validated");
			return;
		}

		$("#login-form").submit();
	});

	$("#signup_btn").click(() => {
		if (!$("#signup-form")[0].checkValidity()) {
			$("#signup-form").addClass("was-validated");
			return;
		}

		$("#signup-form").submit();
	});

	$("#signup_password").on("input", function () {
		const hasNumber = /[0-9]+/;
		const hasLetter = /[a-zA-Z]+/;
		const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/;

		const isPasswordLongEnough = $(this).val().length >= 8;
		const containsNumber = hasNumber.test($(this).val());
		const containsLetter = hasLetter.test($(this).val());
		const containsSpecialChar = hasSpecialChar.test($(this).val());

		if (!isPasswordLongEnough || !containsNumber || !containsLetter || !containsSpecialChar) {
			$(this)[0].setCustomValidity("Введите надёжный пароль");
		} else $(this)[0].setCustomValidity("");

		if ($(this).val() !== $("#signup_password2")?.val()) {
			$("#signup_password2")[0]?.setCustomValidity("Пароли не совпадают");
		} else $("#signup_password2")[0]?.setCustomValidity("");
	});

	$("#signup_password2").on("input", function () {
		if ($(this).val() !== $("#signup_password")?.val()) {
			$(this)[0].setCustomValidity("Пароли не совпадают");
		} else $(this)[0].setCustomValidity("");
	});

	$("#logout_btn").click(() => {
		ajaxPromise("/auth/logout", "POST", {}).then(() => {
			location.reload(true);
		});
	});
});
