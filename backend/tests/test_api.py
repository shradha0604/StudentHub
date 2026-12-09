import os
import sys
import uuid
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402

client = TestClient(app)


def _signup_and_login(email: str, password: str = "Secret123!") -> dict[str, str]:
    signup_res = client.post(
        "/auth/signup",
        json={
            "full_name": "Test Student",
            "email": email,
            "password": password,
            "college_name": "Test University",
            "course": "Computer Science",
            "year_of_study": "2nd Year",
            "date_of_birth": "2003-05-15",
        },
    )
    assert signup_res.status_code == 200, signup_res.text

    login_res = client.post(
        "/auth/login",
        json={"email": email, "password": password},
    )
    assert login_res.status_code == 200, login_res.text
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_auth_and_library_crud_and_isolation():
    uid = uuid.uuid4().hex[:8]
    headers_a = _signup_and_login(f"user_a_{uid}@example.com")
    headers_b = _signup_and_login(f"user_b_{uid}@example.com")

    # /auth/me
    me = client.get("/auth/me", headers=headers_a)
    assert me.status_code == 200
    assert me.json()["email"] == f"user_a_{uid}@example.com"

    # Unauthenticated /library rejected
    assert client.get("/library").status_code in (401, 403)

    # Create book
    book_res = client.post(
        "/library/books",
        headers=headers_a,
        json={
            "title": "Clean Architecture",
            "author": "Robert C. Martin",
            "code": "CS301",
            "category": "Software Engineering",
            "totalPages": 400,
            "pagesRead": 50,
            "spineColor": "amber",
            "height": "lg",
            "description": "Architecture principles",
            "chapters": ["Intro", "SOLID"],
        },
    )
    assert book_res.status_code == 201, book_res.text
    book = book_res.json()
    assert book["status"] == "reading"
    book_id = book["id"]

    # Update book progress to completed
    patch_book = client.patch(
        f"/library/books/{book_id}",
        headers=headers_a,
        json={"pagesRead": 400},
    )
    assert patch_book.status_code == 200
    assert patch_book.json()["status"] == "completed"

    # Create note
    note_res = client.post(
        "/library/notes",
        headers=headers_a,
        json={
            "title": "SOLID Notes",
            "content": "Single responsibility principle",
            "subject": "Software Engineering",
            "bookId": book_id,
            "tags": ["solid", "design"],
            "pinned": True,
        },
    )
    assert note_res.status_code == 201
    note_id = note_res.json()["id"]

    # Create resource
    res_create = client.post(
        "/library/resources",
        headers=headers_a,
        json={
            "title": "MIT Lecture 1",
            "category": "Video Lecture",
            "subject": "CS",
            "format": "Video",
            "url": "https://example.com/lecture1",
            "description": "Intro lecture",
            "bookId": book_id,
        },
    )
    assert res_create.status_code == 201
    resource_id = res_create.json()["id"]

    # Fetch library snapshot for User A
    snap_a = client.get("/library", headers=headers_a)
    assert snap_a.status_code == 200
    data_a = snap_a.json()
    assert len(data_a["books"]) == 1
    assert len(data_a["notes"]) == 1
    assert len(data_a["resources"]) == 1

    # User B isolation check
    snap_b = client.get("/library", headers=headers_b)
    assert snap_b.status_code == 200
    assert snap_b.json() == {"books": [], "notes": [], "resources": []}
    assert client.delete(f"/library/books/{book_id}", headers=headers_b).status_code == 404

    # Delete resources/notes/books for User A
    assert client.delete(f"/library/resources/{resource_id}", headers=headers_a).status_code == 204
    assert client.delete(f"/library/notes/{note_id}", headers=headers_a).status_code == 204
    assert client.delete(f"/library/books/{book_id}", headers=headers_a).status_code == 204
