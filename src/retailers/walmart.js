const walmartRetailer = {
    domain: 'walmart.com',
    titleSelector: '.main-content section a[link-identifier] span, [data-dca-ctx="productTitle"] h1',
    getProduct(title) {
        if (title.closest('[data-dca-ctx="productTitle"]')) {
            let container = title.parentElement;
            const main = title.closest('main');
            while (container && container !== main && !container.querySelector('.buy-box-container')) {
                container = container.parentElement;
            }
            if (!container || container === main) {
                return {};
            }
            return {
                card: container,
                cartButton: container.querySelector('.buy-box-container button[data-automation-id="atc"]'),
            };
        }

        const card = title.parentElement?.parentElement;
        return {
            card,
            cartButton: card?.querySelector('button[data-automation-id="add-to-cart"]'),
        };
    },
};
