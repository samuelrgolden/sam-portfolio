import { mount } from "../boot.jsx";
import source from "../content/projects/pairs-trading.md?raw";
import { parseArticle } from "../lib/article.js";
import ArticlePage from "../views/ArticlePage.jsx";

const article = parseArticle(source);
mount("projects", () => <ArticlePage article={article} />);
