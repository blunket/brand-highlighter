const amazonRetailer = {
    domains: ['amazon.com'],
    rules: [
        {
            label: 'Product page',
            brandSources: ['#productTitle'],
            parentContainers: [{ parentLevels: 2 }],
            warnOnMatch: '#add-to-cart-button',
        },
        {
            label: 'Product listings',
            brandSources: ['.s-result-item h2 > a > span'],
            parentContainers: [{ parentLevels: 2 }],
        },
    ],
};
