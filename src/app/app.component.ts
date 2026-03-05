import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  readonly APIUrl = "http://localhost:5038/api/books/";
  books: any = [];
  searchText: string = "";

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.refreshBooks();
  }

  refreshBooks() {
    const url = this.searchText ? `${this.APIUrl}GetBooks?title=${this.searchText}` : this.APIUrl + 'GetBooks';
    this.http.get(url).subscribe(data => {
      this.books = data;
    });
  }

  saveBook() {
    const id = (<HTMLInputElement>document.getElementById("bookId")).value;
    const formData = new FormData();
    formData.append("title", (<HTMLInputElement>document.getElementById("newBook")).value);
    formData.append("author", (<HTMLInputElement>document.getElementById("newAuthor")).value);
    formData.append("year", (<HTMLInputElement>document.getElementById("newYear")).value);
    formData.append("price", (<HTMLInputElement>document.getElementById("newPrice")).value);
    formData.append("description", (<HTMLInputElement>document.getElementById("newDesc")).value);

    if (id === "") {
      this.http.post(this.APIUrl + 'AddBook', formData).subscribe(res => {
        alert(res); this.refreshBooks(); this.clearForm();
      });
    } else {
      formData.append("id", id);
      this.http.put(this.APIUrl + 'UpdateBook', formData).subscribe(res => {
        alert(res); this.refreshBooks(); this.clearForm();
      });
    }
  }

  editBook(book: any) {
    (<HTMLInputElement>document.getElementById("bookId")).value = book.id;
    (<HTMLInputElement>document.getElementById("newBook")).value = book.title;
    (<HTMLInputElement>document.getElementById("newAuthor")).value = book.author || "";
    (<HTMLInputElement>document.getElementById("newYear")).value = book.year || "";
    (<HTMLInputElement>document.getElementById("newPrice")).value = book.price;
    (<HTMLInputElement>document.getElementById("newDesc")).value = book.desc;
  }

  deleteBook(id: any) {
    if(confirm("Are you sure?")) {
      this.http.delete(this.APIUrl + 'DeleteBook?id=' + id).subscribe(res => {
        alert(res); this.refreshBooks();
      });
    }
  }

  clearForm() {
    ["bookId", "newBook", "newAuthor", "newYear", "newPrice", "newDesc"].forEach(id => {
      (<HTMLInputElement>document.getElementById(id)).value = "";
    });
  }
}
