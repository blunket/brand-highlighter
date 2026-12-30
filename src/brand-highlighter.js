(() => {
    const scannedClass = 'ext-brand-highlighter-scanned';
    const flaggedClass = 'ext-brand-highlighter-flagged';
    const flaggedContainerClass = 'ext-brand-highlighter-flagged-container';
    const flaggedCartButtonClass = 'ext-brand-highlighter-flagged-cart-button';
    const safeClass = 'ext-brand-highlighter-safe';

    const hostname = window.location.hostname;
    const retailers = [walmartRetailer, amazonRetailer];
    const retailer = retailers.find(({ domains }) =>
        domains.some(domain => {
            const pattern = domain.replace(/^\*\./, '')
                .split('*')
                .map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
                .join('.*');
            return new RegExp('(?:^|\\.)' + pattern + '$', 'i').test(hostname);
        })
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
        const warnedContainers = new WeakSet();
        let appliedBodyClasses = new Set();

        function findParentContainer(source, rule) {
            if (typeof rule === 'string') {
                return source.closest(rule);
            }

            if (rule.parentLevels) {
                let container = source;
                for (let level = 0; level < rule.parentLevels; level++) {
                    container = container?.parentElement;
                }
                return container;
            }

            const boundary = source.closest(rule.boundary);
            if (!boundary) {
                return null;
            }
            let container = source.parentElement;
            while (container && container !== boundary) {
                if (container.querySelector(rule.closestContaining)) {
                    return container;
                }
                container = container.parentElement;
            }
            return null;
        }

        function scanProducts() {
            const matchingRules = retailer.rules.filter(rule =>
                !rule.pageSelector || rule.pageSelector(document)
            );
            const bodyClasses = new Set();
            for (const rule of matchingRules) {
                if (rule.bodyClass) {
                    bodyClasses.add(rule.bodyClass);
                }
            }
            for (const className of appliedBodyClasses) {
                if (!bodyClasses.has(className)) {
                    document.body.classList.remove(className);
                }
            }
            for (const className of bodyClasses) {
                document.body.classList.add(className);
            }
            appliedBodyClasses = bodyClasses;

            for (const rule of matchingRules) {
                for (const source of document.querySelectorAll(rule.brandSources.join(', '))) {
                    if (source.classList.contains(scannedClass)) {
                        continue;
                    }

                    const text = source.innerText.trim();
                    if (!text) {
                        continue;
                    }

                    const brand = findBrand(text);
                    if (!brand) {
                        source.classList.add(scannedClass, safeClass);
                        continue;
                    }

                    const containers = rule.parentContainers
                        .map(parent => findParentContainer(source, parent))
                        .filter(Boolean);
                    if (containers.length !== rule.parentContainers.length) {
                        continue;
                    }

                    source.classList.add(flaggedClass);
                    containers.forEach(container => container.classList.add(flaggedContainerClass));
                    const card = containers[0];
                    const cartButton = rule.cartButton && card.querySelector(rule.cartButton);
                    const pageCartButton = rule.warnOnMatch && document.querySelector(rule.warnOnMatch);
                    if (cartButton) {
                        cartButton.classList.add(flaggedCartButtonClass);
                    }
                    if (pageCartButton) {
                        pageCartButton.classList.add(flaggedCartButtonClass);
                    }
                    if ((!rule.cartButton || cartButton) && (!rule.warnOnMatch || pageCartButton)) {
                        source.classList.add(scannedClass);
                    }

                    if (pageCartButton && !warnedContainers.has(card)) {
                        warnedContainers.add(card);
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
        }

        scanProducts();
        setInterval(scanProducts, 5000);
        window.navigation?.addEventListener('navigate', scanProducts);
    }

    start().catch(error => {
        console.error('Brand Highlighter could not start:', error);
    });
})();
