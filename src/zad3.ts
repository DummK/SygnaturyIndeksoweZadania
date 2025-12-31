interface Product {
    quantity: number;
    price: number;
    supplier: string;
    lastRestocked?: Date;
    minThreshold?: number;
}

class InventoryManager {
    private inventory: {
        [category: string]: {
            [productName: string]: Product
        }
    } = {};

    createCategory(category: string): void {
        if (this.inventory[category]) throw new Error(`Kategoria "${category}" już istnieje.`);
        this.inventory[category] = {};
    }

    removeCategory(category: string): boolean {
        if (!this.inventory[category]) throw new Error(`Kategoria "${category}" nie istnieje.`);
        if (Object.keys(this.inventory[category]).length > 0) return false;
        delete this.inventory[category];
        return true;
    }

    getAllCategories(): string[] {
        return Object.keys(this.inventory);
    }

    getCategorySize(category: string): number {
        if (!this.inventory[category]) throw new Error(`Kategoria "${category}" nie istnieje.`);
        return Object.keys(this.inventory[category]).length;
    }

    addProduct(category: string, productName: string, product: Product): void {
        if (!this.inventory[category]) throw new Error(`Kategoria "${category}" nie istnieje.`);
        if (product.price <= 0) throw new Error("Cena musi być większa od 0.");
        if (product.quantity < 0) throw new Error("Ilość nie może być ujemna.");
        product.lastRestocked = new Date();
        this.inventory[category][productName] = product;
    }

    updateProduct(category: string, productName: string, updates: Partial<Product>): void {
        const product = this.getProduct(category, productName);
        if (!product) throw new Error(`Produkt "${productName}" nie istnieje w kategorii "${category}".`);
        if (updates.price !== undefined && updates.price <= 0) throw new Error("Cena musi być większa od 0.");
        if (updates.quantity !== undefined && updates.quantity < 0) throw new Error("Ilość nie może być ujemna.");
        Object.assign(product, updates);
        if (updates.quantity !== undefined) product.lastRestocked = new Date();
    }

    removeProduct(category: string, productName: string): boolean {
        if (!this.inventory[category] || !this.inventory[category][productName]) return false;
        delete this.inventory[category][productName];
        return true;
    }

    getProduct(category: string, productName: string): Product | undefined {
        return this.inventory[category]?.[productName];
    }

    getAllProducts(category?: string): { category: string; name: string; product: Product }[] {
        const results: { category: string; name: string; product: Product }[] = [];
        for (const cat in this.inventory) {
            if (category && cat !== category) continue;
            for (const name in this.inventory[cat]) {
                results.push({ category: cat, name, product: this.inventory[cat][name] });
            }
        }
        return results;
    }

    restockProduct(category: string, productName: string, quantity: number): void {
        if (quantity < 0) throw new Error("Ilość do uzupełnienia nie może być ujemna.");
        const product = this.getProduct(category, productName);
        if (!product) throw new Error(`Produkt "${productName}" nie istnieje w kategorii "${category}".`);
        product.quantity += quantity;
        product.lastRestocked = new Date();
    }

    sellProduct(category: string, productName: string, quantity: number): boolean {
        const product = this.getProduct(category, productName);
        if (!product) throw new Error(`Produkt "${productName}" nie istnieje w kategorii "${category}".`);
        if (quantity <= 0 || product.quantity < quantity) return false;
        product.quantity -= quantity;
        return true;
    }

    getLowStockItems(): { category: string; name: string; quantity: number; threshold: number }[] {
        const results: { category: string; name: string; quantity: number; threshold: number }[] = [];
        for (const cat in this.inventory) {
            for (const name in this.inventory[cat]) {
                const prod = this.inventory[cat][name];
                if (prod.minThreshold !== undefined && prod.quantity < prod.minThreshold) {
                    results.push({ category: cat, name, quantity: prod.quantity, threshold: prod.minThreshold });
                }
            }
        }
        return results;
    }

    getInventoryValue(category?: string): number {
        let total = 0;
        for (const cat in this.inventory) {
            if (category && cat !== category) continue;
            for (const name in this.inventory[cat]) {
                const prod = this.inventory[cat][name];
                total += prod.price * prod.quantity;
            }
        }
        return total;
    }

    generateInventoryReport(): string {
        let report = 'INWENTARYZACJA MAGAZYNU\n';
        for (const cat in this.inventory) {
            report += `\nKategoria: ${cat}\n`;
            for (const name in this.inventory[cat]) {
                const prod = this.inventory[cat][name];
                report += `  Produkt: ${name}, Ilość: ${prod.quantity}, Cena: ${prod.price.toFixed(2)}, Dostawca: ${prod.supplier}\n`;
            }
        }
        return report;
    }

    searchProducts(searchTerm: string) {
        const results: { category: string; name: string; product: Product }[] = [];
        for (const cat in this.inventory) {
            for (const name in this.inventory[cat]) {
                if (name.toLowerCase().includes(searchTerm.toLowerCase())) {
                    results.push({ category: cat, name, product: this.inventory[cat][name] });
                }
            }
        }
        return results;
    }

    filterBySupplier(supplier: string) {
        const results: { category: string; name: string; product: Product }[] = [];
        for (const cat in this.inventory) {
            for (const name in this.inventory[cat]) {
                const prod = this.inventory[cat][name];
                if (prod.supplier === supplier) results.push({ category: cat, name, product: prod });
            }
        }
        return results;
    }

    filterByPriceRange(min: number, max: number) {
        const results: { category: string; name: string; product: Product }[] = [];
        for (const cat in this.inventory) {
            for (const name in this.inventory[cat]) {
                const prod = this.inventory[cat][name];
                if (prod.price >= min && prod.price <= max) results.push({ category: cat, name, product: prod });
            }
        }
        return results;
    }
}

const manager = new InventoryManager();
manager.createCategory("Elektronika");
manager.createCategory("Meble");

manager.addProduct("Elektronika", "Laptop", { quantity: 10, price: 3000, supplier: "ABC" });
manager.addProduct("Elektronika", "Smartfon", { quantity: 25, price: 1500, supplier: "XYZ", minThreshold: 5 });
manager.addProduct("Meble", "Krzesło", { quantity: 50, price: 100, supplier: "MebleCo", minThreshold: 10 });

manager.sellProduct("Elektronika", "Laptop", 2);

manager.restockProduct("Elektronika", "Laptop", 5);

console.log(manager.generateInventoryReport());
console.log(manager.searchProducts("lap"));
console.log(manager.filterBySupplier("XYZ"));
console.log(manager.filterByPriceRange(1000, 2000));
console.log(manager.getLowStockItems());
console.log(manager.removeCategory("Meble"));
