class Dictionary {
    [key: string]: string;

    addTranslation(word: string, translation: string): void {
        if (!translation.trim()) {
            throw new Error('Tlumaczenie nie moze byc puste');
        }
        else if(!word.trim()) {
            throw new Error('Klucz nie moze byc pusty');
        }

        this[word] = translation;
    }

    getTranslation(word: string): string | undefined {
        return this[word];
    }

    hasTranslation(word: string): boolean {
        return this[word] !== undefined;
    }

    removeTranslation(word: string): boolean {
        try {
            delete this[word];
            return true;
        }catch {
            return false;
        }
    }

    getAllWords(): string[] {
        return Object.keys(this)
    }
}

const dictionary = new Dictionary();
dictionary.addTranslation("kot", "cat")
dictionary.addTranslation("pies", "dog")
dictionary.addTranslation("telewizor", "tv")
dictionary.addTranslation("zlew", "sink")

console.log(dictionary.getAllWords());
console.log(dictionary.getTranslation("kot"));
console.log(dictionary.removeTranslation("kot"));
console.log(dictionary.getAllWords());
console.log(dictionary.getTranslation("kot"));
dictionary.addTranslation("kot", "cat")
console.log(dictionary.hasTranslation("kot"));