const amazonRetailer = {
    domain: 'amazon.com',
    titleSelector: '#productTitle, .s-result-item h2 > a > span',
    getProduct(title) {
        return {
            card: title.parentElement?.parentElement,
            warnOnMatch: title.id === 'productTitle' &&
                Boolean(document.getElementById('add-to-cart-button')),
        };
    },
};
