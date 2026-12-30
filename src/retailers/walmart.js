const walmartRetailer = {
    domain: 'walmart.com',
    titleSelector: '.main-content section a[link-identifier] span',
    getProduct(title) {
        const card = title.parentElement?.parentElement;
        return {
            card,
            cartButton: card?.querySelector('button[data-automation-id="add-to-cart"]'),
        };
    },
};
