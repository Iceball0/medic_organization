function createPagination(totalPages) {
	const container = document.getElementById("pagination");
	container.innerHTML = "";

	const url = new URL(window.location.href);
	let currentPage = parseInt(url.searchParams.get("page")) || 1;

	function goToPage(page) {
		url.searchParams.set("page", page);
		window.location.href = url.toString();
	}

	function createBtn(label, page, disabled = false, active = false) {
		const btn = document.createElement("button");
		btn.textContent = label;

		btn.style.cssText = `
            width: 40px;
            height: 40px;
            margin: 0 4px;
            border-radius: 50%;
            border: none;
            cursor: pointer;
            font-size: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: ${active ? "#0d6efd" : "#f0f0f0"};
            color: ${active ? "white" : "black"};
        `;

		if (!disabled && !active) {
			btn.addEventListener("click", () => goToPage(page));
		} else {
			btn.style.opacity = ".5";
			btn.style.cursor = "default";
		}

		container.appendChild(btn);
	}

	container.style.cssText = `
        display: flex; 
        justify-content: center; 
        align-items: center; 
        padding: 20px 0;
    `;

	// стрелка назад
	createBtn("‹", currentPage - 1, currentPage === 1);

	// показать 1
	if (currentPage > 3) createBtn("1", 1);

	// ... слева
	if (currentPage > 4) {
		const dots = document.createElement("span");
		dots.textContent = "...";
		dots.style.margin = "0 6px";
		container.appendChild(dots);
	}

	// диапазон вокруг текущей страницы
	let start = Math.max(1, currentPage - 1);
	let end = Math.min(totalPages, currentPage + 1);

	for (let i = start; i <= end; i++) {
		createBtn(i, i, false, i === currentPage);
	}

	// ... справа
	if (currentPage < totalPages - 3) {
		const dots = document.createElement("span");
		dots.textContent = "...";
		dots.style.margin = "0 6px";
		container.appendChild(dots);
	}

	// показать последняя
	if (currentPage < totalPages - 2) createBtn(totalPages, totalPages);

	// стрелка вперёд
	createBtn("›", currentPage + 1, currentPage === totalPages);
}
