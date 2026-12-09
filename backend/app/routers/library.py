from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.models.library_model import Book, Note, Resource
from app.models.library_schemas import (
    CreateBookRequest,
    CreateNoteRequest,
    CreateResourceRequest,
    LearningResourceSchema,
    LibraryBookSchema,
    LibraryNoteSchema,
    LibrarySnapshotSchema,
    UpdateBookRequest,
    UpdateNoteRequest,
    iso_str,
)
from app.models.user_model import User
from app.routers.auth import get_current_user
from app.utils.database import get_db

router = APIRouter(prefix="/library", tags=["Personal Library"])


def _derive_status(pages_read: int, total_pages: int, explicit: str | None = None) -> str:
    if explicit in ("not_started", "reading", "completed"):
        return explicit
    if pages_read <= 0:
        return "not_started"
    if pages_read >= total_pages:
        return "completed"
    return "reading"


def _book_to_schema(b: Book) -> LibraryBookSchema:
    return LibraryBookSchema(
        id=b.id,
        title=b.title,
        author=b.author,
        code=b.code,
        category=b.category,
        totalPages=b.total_pages,
        pagesRead=b.pages_read,
        status=b.status,
        spineColor=b.spine_color,
        height=b.height,
        description=b.description,
        chapters=b.chapters or [],
        updatedAt=iso_str(b.updated_at),
    )


def _note_to_schema(n: Note) -> LibraryNoteSchema:
    return LibraryNoteSchema(
        id=n.id,
        title=n.title,
        content=n.content,
        subject=n.subject,
        bookId=n.book_id,
        tags=n.tags or [],
        pinned=bool(n.pinned),
        updatedAt=iso_str(n.updated_at),
    )


def _resource_to_schema(r: Resource) -> LearningResourceSchema:
    return LearningResourceSchema(
        id=r.id,
        title=r.title,
        category=r.category,
        subject=r.subject,
        format=r.format,
        url=r.url,
        description=r.description,
        bookId=r.book_id,
        addedAt=iso_str(r.added_at),
    )


@router.get("", response_model=LibrarySnapshotSchema)
def get_library(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    books = (
        db.query(Book)
        .filter(Book.user_id == current_user.id)
        .order_by(Book.updated_at.desc())
        .all()
    )
    notes = (
        db.query(Note)
        .filter(Note.user_id == current_user.id)
        .order_by(Note.pinned.desc(), Note.updated_at.desc())
        .all()
    )
    resources = (
        db.query(Resource)
        .filter(Resource.user_id == current_user.id)
        .order_by(Resource.added_at.desc())
        .all()
    )
    return LibrarySnapshotSchema(
        books=[_book_to_schema(b) for b in books],
        notes=[_note_to_schema(n) for n in notes],
        resources=[_resource_to_schema(r) for r in resources],
    )


@router.post("/books", response_model=LibraryBookSchema, status_code=status.HTTP_201_CREATED)
def create_book(
    payload: CreateBookRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pages_read = min(payload.pagesRead, payload.totalPages)
    book = Book(
        user_id=current_user.id,
        title=payload.title,
        author=payload.author,
        code=payload.code,
        category=payload.category,
        total_pages=payload.totalPages,
        pages_read=pages_read,
        status=_derive_status(pages_read, payload.totalPages, payload.status),
        spine_color=payload.spineColor,
        height=payload.height,
        description=payload.description,
        chapters=payload.chapters,
        updated_at=datetime.utcnow(),
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return _book_to_schema(book)


@router.patch("/books/{book_id}", response_model=LibraryBookSchema)
def update_book(
    book_id: str,
    payload: UpdateBookRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    book = db.query(Book).filter(Book.id == book_id, Book.user_id == current_user.id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    if payload.title is not None:
        book.title = payload.title
    if payload.author is not None:
        book.author = payload.author
    if payload.code is not None:
        book.code = payload.code
    if payload.category is not None:
        book.category = payload.category
    if payload.totalPages is not None:
        book.total_pages = payload.totalPages
    if payload.pagesRead is not None:
        book.pages_read = min(payload.pagesRead, book.total_pages)
    if payload.spineColor is not None:
        book.spine_color = payload.spineColor
    if payload.height is not None:
        book.height = payload.height
    if payload.description is not None:
        book.description = payload.description
    if payload.chapters is not None:
        book.chapters = payload.chapters

    book.status = _derive_status(book.pages_read, book.total_pages, payload.status)
    book.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(book)
    return _book_to_schema(book)


@router.delete("/books/{book_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_book(
    book_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    book = db.query(Book).filter(Book.id == book_id, Book.user_id == current_user.id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    db.delete(book)
    db.commit()


@router.post("/notes", response_model=LibraryNoteSchema, status_code=status.HTTP_201_CREATED)
def create_note(
    payload: CreateNoteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    note = Note(
        user_id=current_user.id,
        title=payload.title,
        content=payload.content,
        subject=payload.subject,
        book_id=payload.bookId,
        tags=payload.tags,
        pinned=payload.pinned,
        updated_at=datetime.utcnow(),
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return _note_to_schema(note)


@router.patch("/notes/{note_id}", response_model=LibraryNoteSchema)
def update_note(
    note_id: str,
    payload: UpdateNoteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    note = db.query(Note).filter(Note.id == note_id, Note.user_id == current_user.id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    if payload.title is not None:
        note.title = payload.title
    if payload.content is not None:
        note.content = payload.content
    if payload.subject is not None:
        note.subject = payload.subject
    if payload.bookId is not None:
        note.book_id = payload.bookId
    if payload.tags is not None:
        note.tags = payload.tags
    if payload.pinned is not None:
        note.pinned = payload.pinned

    note.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(note)
    return _note_to_schema(note)


@router.delete("/notes/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(
    note_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    note = db.query(Note).filter(Note.id == note_id, Note.user_id == current_user.id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()


@router.post("/resources", response_model=LearningResourceSchema, status_code=status.HTTP_201_CREATED)
def create_resource(
    payload: CreateResourceRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resource = Resource(
        user_id=current_user.id,
        title=payload.title,
        category=payload.category,
        subject=payload.subject,
        format=payload.format,
        url=payload.url,
        description=payload.description,
        book_id=payload.bookId,
        added_at=datetime.utcnow(),
    )
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return _resource_to_schema(resource)


@router.delete("/resources/{resource_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resource(
    resource_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resource = (
        db.query(Resource)
        .filter(Resource.id == resource_id, Resource.user_id == current_user.id)
        .first()
    )
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    db.delete(resource)
    db.commit()
