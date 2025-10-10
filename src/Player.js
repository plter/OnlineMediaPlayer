/*
@author https://yunp.top
 */

export default class Player {

    constructor(url, query) {
        this._url = url;
        this._query = query;

        // Load dependencies and play
        (async () => {
            let dep = this.dependencies();

            if (dep && dep.length) {
                let loadingContainer = document.createElement("div");
                loadingContainer.style.width = "100%";
                loadingContainer.style.height = "100%";
                loadingContainer.style.position = "fixed";
                loadingContainer.style.overflow = "hidden";
                document.body.appendChild(loadingContainer);
                loadingContainer.innerHTML = "<div style='display: block;text-align: center;width: 100%;position: absolute;top: 48%'>Loading...</div>"

                for (let su of dep) {
                    await this.loadScript(su);
                }

                loadingContainer.remove();
            }

            this.play();
        })();
    }

    static _scriptMap = new Map();

    /**
     *
     * @return {String}
     */
    get url() {
        return this._url;
    }

    /**
     *
     * @return {any}
     */
    get query() {
        return this._query;
    }

    /**
     * @private
     * @param url {String}
     * @return {Promise<unknown>}
     */
    loadScript(url) {
        return new Promise((resolve, reject) => {
            if (Player._scriptMap.has(url)) {
                resolve(Player._scriptMap[url]);
                return;
            }

            let s = document.createElement("script");
            s.onerror = reject;
            s.onload = () => {
                Player._scriptMap[url] = s;
                resolve(s);
            };
            s.src = url;
            document.body.appendChild(s);
        });
    }

    /**
     * Return script urls
     * @abstract
     * @protected
     * @return {Array<String>}
     */
    dependencies() {
        return [];
    }


    /**
     * @abstract
     * @protected
     */
    play() {

    }
}