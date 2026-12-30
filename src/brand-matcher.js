function createBrandMatcher(brands) {
    const entries = brands.map(brand => ({ brand, normalized: brand.toLowerCase() }));

    return title => {
        const normalizedTitle = title.toLowerCase();
        if (normalizedTitle.includes('compatible')) {
            // TODO: this was initially intended to exclude things like
            // products "compatible with nespresso" or something, but this will
            // not be reliable, so we either need to rethink the strategy here or
            // just allow the user figure it out
            return null;
        }

        return entries.find(({ normalized }) => normalizedTitle.includes(normalized))?.brand ?? null;
    };
}
