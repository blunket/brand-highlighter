(() => {
    const scannedClass = 'ext-brand-highlighter-scanned';
    const flaggedClass = 'ext-brand-highlighter-flagged';
    const safeClass = 'ext-brand-highlighter-safe';

    const hostname = window.location.hostname;
    const retailers = [walmartRetailer, amazonRetailer];
    const retailer = retailers.find(({ domain }) =>
        hostname === domain || hostname.endsWith('.' + domain)
    );

    if (!retailer) {
        return;
    }

    function createWarningRenderer() {
        const region = document.createElement('div');
        region.setAttribute('aria-live', 'polite');
        document.body.append(region);

        return (message, brand) => {
            const warning = document.createElement('div');
            warning.className = 'ext-brand-highlighter-warning';

            const heading = document.createElement('strong');
            heading.textContent = 'Warning';

            const text = document.createElement('span');
            text.textContent = message + ': "' + brand + '"';

            warning.append(heading, text);
            region.append(warning);
            setTimeout(() => warning.remove(), 6000);
        };
    }

    async function start() {
        const brandsPath = 'data/brands.json';
        const response = await fetch(chrome.runtime.getURL(brandsPath));
        if (!response.ok) {
            throw new Error('Brand Highlighter could not load ' + brandsPath + ' (HTTP ' + response.status + ')');
        }

        const findBrand = createBrandMatcher(await response.json());
        const showWarning = createWarningRenderer();
        const wiredCartButtons = new WeakSet();

        function scanProducts() {
            for (const title of document.querySelectorAll(retailer.titleSelector)) {
                if (title.classList.contains(scannedClass)) {
                    continue;
                }

                const text = title.innerText.trim();
                if (!text) {
                    continue;
                }

                const brand = findBrand(text);
                title.classList.add(scannedClass, brand ? flaggedClass : safeClass);
                if (!brand) {
                    continue;
                }

                const { card, cartButton, warnOnMatch } = retailer.getProduct(title);
                card?.classList.add(flaggedClass);

                if (warnOnMatch) {
                    showWarning('Product matches a flagged brand name', brand);
                }

                if (cartButton && !wiredCartButtons.has(cartButton)) {
                    wiredCartButtons.add(cartButton);
                    cartButton.addEventListener('click', () => {
                        showWarning('Product added to cart matches a flagged brand name', brand);
                    });
                }
            }
        }

        scanProducts();
        setInterval(scanProducts, 5000);
        window.navigation?.addEventListener('navigate', scanProducts);
    }

    start().catch(error => {
        console.error('Brand Highlighter could not start:', error);
    });
})();
