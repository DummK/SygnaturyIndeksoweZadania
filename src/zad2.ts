class GradeBook {
    [key: string]: {
        [subject: string]: number[]
    }

    addStudent(studentId: string): void {
        if (!studentId.trim()) {
            throw new Error("studentId nie może być puste");
        }
        if (studentId in this) {
            throw new Error("student już istnieje");
        }
        this[studentId] = {};
    }

    removeStudent(studentId: string): boolean {
        if (!studentId.trim() || !(studentId in this)) {
            throw new Error("studentId nie może być puste lub nie istnieć");
        }
        delete this[studentId];
        return true;
    }

    addGrade(studentId: string, subject: string, grade: number): void {
        if (!studentId.trim() || !(studentId in this)) {
            throw new Error("studentId nie może być puste lub nie istnieć");
        }
        if (!subject.trim()) {
            throw new Error("subject nie może być puste");
        }

        if (!this[studentId][subject]) {
            this[studentId][subject] = [];
        }
        this[studentId][subject].push(grade);
    }

    getGrades(studentId: string, subject: string): number[] {
        if (!studentId.trim() || !(studentId in this)) {
            throw new Error("studentId nie może być puste lub nie istnieć");
        }
        if (!subject.trim() || !(subject in this[studentId])) {
            throw new Error("subject nie może być puste lub nie istnieć");
        }
        return this[studentId][subject];
    }

    getAllSubjects(studentId: string): string[] {
        if (!studentId.trim() || !(studentId in this)) {
            throw new Error("studentId nie może być puste lub nie istnieć");
        }
        return Object.keys(this[studentId]);
    }

    getAverage(studentId: string, subject: string): number {
        const grades = this.getGrades(studentId, subject);
        if (grades.length === 0) {
            throw new Error("Brak ocen dla tego przedmiotu");
        }
        const sum = grades.reduce((acc, g) => acc + g, 0);
        return sum / grades.length;
    }

    getOverallAverage(studentId: string): number {
        const subjects = this.getAllSubjects(studentId);
        if (subjects.length === 0) {
            throw new Error("Student nie ma żadnych przedmiotów");
        }
        let sum = 0;
        let count = 0;
        subjects.forEach(subject => {
            const grades = this[studentId][subject];
            sum += grades.reduce((acc, g) => acc + g, 0);
            count += grades.length;
        });
        if (count === 0) {
            throw new Error("Brak ocen dla tego studenta");
        }
        return sum / count;
    }

    getClassAverage(subject: string): number {
        if (!subject.trim()) {
            throw new Error("subject nie może być puste");
        }
        let sum = 0;
        let count = 0;
        Object.keys(this).forEach(studentId => {
            if (!(subject in this[studentId])) return;
            const grades = this[studentId][subject];
            sum += grades.reduce((acc, g) => acc + g, 0);
            count += grades.length;
        });
        if (count === 0) {
            throw new Error("Brak ocen dla tego przedmiotu w klasie");
        }
        return sum / count;
    }

    getTopStudents(limit: number): { studentId: string, average: number }[] {
        if (limit <= 0) {
            throw new Error("limit nie może być mniejszy lub równy 0");
        }
        const studentsTab: { studentId: string, average: number }[] = [];
        Object.keys(this).forEach(studentId => {
            try {
                const avg = this.getOverallAverage(studentId);
                studentsTab.push({ studentId, average: avg });
            } catch {}
        });
        studentsTab.sort((a, b) => b.average - a.average);
        return studentsTab.slice(0, limit);
    }
}


const gb = new GradeBook();

gb.addStudent("s1");
gb.addStudent("s2");
gb.addStudent("s3");

gb["s1"]["math"] = [];
gb["s1"]["physics"] = [];

gb["s2"]["math"] = [];
gb["s2"]["physics"] = [];

gb["s3"]["math"] = [];

gb.addGrade("s1", "math", 5);
gb.addGrade("s1", "math", 4);
gb.addGrade("s1", "physics", 3);

gb.addGrade("s2", "math", 2);
gb.addGrade("s2", "physics", 4);
gb.addGrade("s2", "physics", 5);

gb.addGrade("s3", "math", 5);
gb.addGrade("s3", "math", 5);

// testy
console.log(gb.getGrades("s1", "math"));
console.log(gb.getAllSubjects("s1"));
console.log(gb.getAverage("s1", "math"));
console.log(gb.getOverallAverage("s1"));
console.log(gb.getClassAverage("math"));
console.log(gb.getTopStudents(2));