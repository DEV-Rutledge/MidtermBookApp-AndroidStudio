const apiUrl = "https://us-central1-sp25-41200-rutledge-new.cloudfunctions.net/api"; 
async function fetchBooks() {
    try {
        const response = await fetch(`${apiUrl}/getBooks`);
        if (!response.ok) throw new Error('Failed to fetch books');
        const books = await response.json();
        const bookList = document.getElementById("bookList");
        bookList.innerHTML = "";
        books.forEach(book => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${book.title}</td>
                <td>${book.price}</td>
                <td>${book.genre}</td>
                <td><img src="${book.imageUrl}" width="50"></td>
                <td>
                    <button onclick="editBook('${book.id}', '${book.title}', '${book.price}', '${book.genre}', '${book.imageUrl}')">Edit</button>
                    <button onclick="deleteBook('${book.id}', '${book.imageUrl}')">Delete</button>
                </td>
            `;
            bookList.appendChild(row);
        });
    } catch (error) {
        console.error('Error fetching books:', error);
    }
}

// Add or update a book
async function addOrUpdateBook(event) {
    event.preventDefault();
    const bookId = document.getElementById("bookId").value;
    const title = document.getElementById("title").value;
    const price = document.getElementById("price").value;
    const genre = document.getElementById("genre").value;
    const imageFile = document.getElementById("image").files[0];

    let imageUrl = "";
    if (imageFile) {
        imageUrl = await uploadImage(imageFile);
    } else if (bookId) {
        
        const existingBook = await fetchBookById(bookId);
        imageUrl = existingBook.imageUrl;
    }

    const book = { title, price, genre, imageUrl };

    const endpoint = bookId ? `${apiUrl}/updateBook/${bookId}` : `${apiUrl}/addBook`;
    const method = bookId ? "PUT" : "POST";

    try {
        const response = await fetch(endpoint, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(book),
        });
        if (!response.ok) throw new Error('Failed to add/update book');
        document.getElementById("bookForm").reset();
        fetchBooks();
    } catch (error) {
        console.error('Error adding/updating book:', error);
    }
}

// Upload image to the server
async function uploadImage(imageFile) {
    const formData = new FormData();
    formData.append("image", imageFile);
    try {
        const response = await fetch(`${apiUrl}/uploadImage`, {
            method: "POST",
            body: formData,
        });
        if (!response.ok) throw new Error('Failed to upload image');
        const data = await response.json();
        return data.imageUrl;
    } catch (error) {
        console.error('Error uploading image:', error);
        return "";
    }
}

// Fetch a single book by ID
async function fetchBookById(id) {
    try {
        const response = await fetch(`${apiUrl}/getBook/${id}`);
        if (!response.ok) throw new Error('Failed to fetch book');
        return await response.json();
    } catch (error) {
        console.error('Error fetching book:', error);
        return {};
    }
}

// Delete a book
async function deleteBook(id, imageUrl) {
    try {
        const response = await fetch(`${apiUrl}/deleteBook/${id}`, { method: "DELETE" });
        if (!response.ok) throw new Error('Failed to delete book');
        // Optionally, delete the image associated with the book
        if (imageUrl) {
            const fileName = imageUrl.split('/').pop();
            await deleteImage(fileName);
        }
        fetchBooks();
    } catch (error) {
        console.error('Error deleting book:', error);
    }
}

// Delete image from the server
async function deleteImage(fileName) {
    try {
        const response = await fetch(`${apiUrl}/deleteImage/${fileName}`, { method: "DELETE" });
        if (!response.ok) throw new Error('Failed to delete image');
    } catch (error) {
        console.error('Error deleting image:', error);
    }
}

// Populate form for editing a book
function editBook(id, title, price, genre, imageUrl) {
    document.getElementById("bookId").value = id;
    document.getElementById("title").value = title;
    document.getElementById("price").value = price;
    document.getElementById("genre").value = genre;
    // Note: Image preview is not handled here; it can be implemented if needed
}

// Event listener for form submission
document.getElementById("bookForm").addEventListener("submit", addOrUpdateBook);

// Initial fetch of books when the page loads
fetchBooks();
