$(document).ready(function () {
	let params = new URLSearchParams(window.location.search);

	if (params.has("hash"))
		ajaxPromise("confirm_mail.php", "POST", { hash: params.get("hash"), action: "confirm" }).then(() => {
			$("#confirm_email__title").text("Почта успешно подтверждена!");
			$("#confirm_email__subtitle").text("Вернитесь на главную страницу и авторизуйтесь");
		});
});
