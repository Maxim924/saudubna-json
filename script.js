async function loadNews() {
    const response = await fetch("m24_yandex.json");
    const data = await response.json();

    const items = data.rss.channel.item;
    const list = document.getElementById("news-list");

    items.forEach(item => {

        // Категория
        const category = item.category || "";

        // Заголовок + ссылка
        const title = item.title || "";
        const link = item.link || "#";

        // Дата
        const pubDate = item.pubDate || "";

        // Изображение (enclosure)
        let image = "";
        if (item.enclosure && item.enclosure["-url"]) {
            image = item.enclosure["-url"];
        }

        // Полный текст — пытаемся брать в правильном порядке
        let fullText = "";

        if (item["turbo:content"] && item["turbo:content"]["#cdata-section"]) {
            fullText = item["turbo:content"]["#cdata-section"];
        } else if (item["yandex:full-text"] && item["yandex:full-text"]["#cdata-section"]) {
            fullText = item["yandex:full-text"]["#cdata-section"];
        } else if (item.description && item.description["#cdata-section"]) {
            fullText = item.description["#cdata-section"];
        }

        // Сопутствующие материалы
        let related = [];
        if (item["yandex:related"] && item["yandex:related"].link) {

            // Бывает один объект или массив
            let links = item["yandex:related"].link;
            if (!Array.isArray(links)) {
                links = [links];
            }

            related = links.map(r => ({
                url: r["-url"],
                img: r["-img"],
                title: r["#text"]
            }));
        }

        // Создаём элемент новости
        const div = document.createElement("div");
        div.className = "news-item";

        div.innerHTML = `
            <div class="news-title">
                <a href="${link}" target="_blank">${title}</a>
            </div>

            <div class="news-meta">
                <strong>${category}</strong> • ${pubDate}
            </div>

            ${image ? `<div class="news-image"><img src="${image}"></div>` : ""}

            <div class="news-full">${fullText}</div>

            ${related.length ? `<div class="related-block"><h4>Сопутствующие материалы:</h4></div>` : ""}
        `;

        // Добавляем related внутрь
        const relatedBlock = div.querySelector(".related-block");

        if (relatedBlock) {
            related.forEach(r => {
                const el = document.createElement("div");
                el.className = "related-item";

                el.innerHTML = `
                    <img src="${r.img}">
                    <a href="${r.url}" target="_blank">${r.title}</a>
                `;

                relatedBlock.appendChild(el);
            });
        }

        list.appendChild(div);
    });
}

loadNews();
