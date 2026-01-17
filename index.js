class User {
  constructor(id, name) {
    if (this.constructor === User) {
      throw new Error("Cannot instantiate abstract class User");
    }
    this.id = id;
    this.name = name;
  }

  getBorrowLimit() {
    throw new Error("Method must be implemented");
  }

  notify(message) {
    console.log(`📢 Notification for ${this.name}: ${message}`);
  }
}


class Student extends User {
  getBorrowLimit() {
    return 3;
  }
}


class Teacher extends User {
  getBorrowLimit() {
    return 5;
  }
}


class UserFactory {
  static createUser(type, id, name) {
    switch (type.toLowerCase()) {
      case "student":
        return new Student(id, name);
      case "teacher":
        return new Teacher(id, name);
      default:
        throw new Error("Invalid user type");
    }
  }
}

class Book {
  constructor(isbn, title) {
    this.isbn = isbn;
    this.title = title;
    this.available = true;
  }

  borrow() {
    this.available = false;
  }

  returnBook() {
    this.available = true;
  }
}

/***********************
 * BORROW TRANSACTION
 ***********************/
class BorrowTransaction {
  constructor(user, book) {
    this.user = user;
    this.book = book;
    this.overdue = false;
  }

  markOverdue() {
    this.overdue = true;
  }
}

class NotificationService {
  static notifyOverdue(transactions) {
    transactions.forEach(tx => {
      if (tx.overdue) {
        tx.user.notify(
          `The book "${tx.book.title}" is overdue!`
        );
      }
    });
  }
}


class LibrarySystem {
  constructor() {
    if (LibrarySystem.instance) {
      return LibrarySystem.instance;
    }

    this.users = [];
    this.books = [];
    this.transactions = [];

    LibrarySystem.instance = this;
  }

  static getInstance() {
    if (!LibrarySystem.instance) {
      LibrarySystem.instance = new LibrarySystem();
    }
    return LibrarySystem.instance;
  }

  addUser(user) {
    this.users.push(user);
  }

  addBook(book) {
    this.books.push(book);
  }

  borrowBook(user, book) {
    if (!book.available) {
      console.log("❌ Book not available");
      return;
    }

    const borrowedCount = this.transactions.filter(
      tx => tx.user === user
    ).length;

    if (borrowedCount >= user.getBorrowLimit()) {
      console.log("❌ Borrow limit reached");
      return;
    }

    book.borrow();
    this.transactions.push(new BorrowTransaction(user, book));
    console.log(`✅ ${user.name} borrowed "${book.title}"`);
  }

  returnBook(book) {
    book.returnBook();
    this.transactions = this.transactions.filter(
      tx => tx.book !== book
    );
    console.log(`🔁 "${book.title}" returned`);
  }

  viewBorrowedBooks(user) {
    return this.transactions
      .filter(tx => tx.user === user)
      .map(tx => tx.book.title);
  }

  simulateOverdue(book) {
    this.transactions.forEach(tx => {
      if (tx.book === book) {
        tx.markOverdue();
      }
    });
    NotificationService.notifyOverdue(this.transactions);
  }
}

/***********************
 * DEMO / USAGE
 ***********************/
const library = LibrarySystem.getInstance();

const student = UserFactory.createUser("student", "U1", "John");
const teacher = UserFactory.createUser("teacher", "U2", "Mrs Smith");

const book1 = new Book("ISBN001", "Clean Code");
const book2 = new Book("ISBN002", "Design Patterns");

library.addUser(student);
library.addUser(teacher);

library.addBook(book1);
library.addBook(book2);

library.borrowBook(student, book1);
library.borrowBook(teacher, book2);

console.log("📚 Student borrowed:", library.viewBorrowedBooks(student));

library.simulateOverdue(book1);
