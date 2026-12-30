const walmartRetailer = {
    domains: ['walmart.com'],
    rules: [
        {
            label: 'Product page',
            bodyClass: 'ext-brand-highlighter-walmart-product-page',
            pageSelector: (document) => {
                const pageContextTag = document.querySelector('meta[name="pageContext"][content="itemPage"]');
                return pageContextTag !== null;
            },
            brandSources: [
                '[data-dca-ctx="brandLink"] a',
                '[data-dca-ctx="productTitle"] h1',
            ],
            parentContainers: [
                { closestContaining: '.buy-box-container', boundary: 'main' },
            ],
            cartButton: '.buy-box-container button[data-automation-id="atc"]',
        },
        {
            label: 'Product listings',
            bodyClass: 'ext-brand-highlighter-walmart-search-results',
            pageSelector: (document) => {
                const pageContextTag = document.querySelector('meta[name="pageContext"][content="searchResults"]');
                return pageContextTag !== null;
            },
            brandSources: [
                '.main-content section a[link-identifier] span'
            ],
            parentContainers: [
                { parentLevels: 2 }
            ],
            cartButton: 'button[data-automation-id="add-to-cart"]',
        },
    ],
};
