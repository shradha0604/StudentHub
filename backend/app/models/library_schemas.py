from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, Field

ReadingStatus = Literal["not_started", "reading", "completed"]
ResourceCategory = Literal[
    "Lecture Notes",
    "Research Paper",
    "Video Lecture",
    "Reference Link",
    "Study Guide",
]


class LibraryBookSchema(BaseModel):
    id: str
    title: str
    author: str
    code: str
    category: str
    totalPages: int
    pagesRead: int
    status: ReadingStatus
    spineColor: str
    height: str
    description: str
    chapters: List[str]
    updatedAt: str


class CreateBookRequest(BaseModel):
    title: str = Field(..., min_length=1)
    author: str = ""
    code: str = ""
    category: str = "General"
    totalPages: int = Field(default=100, ge=1)
    pagesRead: int = Field(default=0, ge=0)
    status: Optional[ReadingStatus] = None
    spineColor: str = "amber"
    height: str = "md"
    description: str = ""
    chapters: List[str] = Field(default_factory=list)


class UpdateBookRequest(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    code: Optional[str] = None
    category: Optional[str] = None
    totalPages: Optional[int] = Field(default=None, ge=1)
    pagesRead: Optional[int] = Field(default=None, ge=0)
    status: Optional[ReadingStatus] = None
    spineColor: Optional[str] = None
    height: Optional[str] = None
    description: Optional[str] = None
    chapters: Optional[List[str]] = None


class LibraryNoteSchema(BaseModel):
    id: str
    title: str
    content: str
    subject: str
    bookId: Optional[str] = None
    tags: List[str]
    pinned: bool
    updatedAt: str


class CreateNoteRequest(BaseModel):
    title: str = Field(..., min_length=1)
    content: str = ""
    subject: str = "General"
    bookId: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    pinned: bool = False


class UpdateNoteRequest(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    subject: Optional[str] = None
    bookId: Optional[str] = None
    tags: Optional[List[str]] = None
    pinned: Optional[bool] = None


class LearningResourceSchema(BaseModel):
    id: str
    title: str
    category: ResourceCategory
    subject: str
    format: str
    url: Optional[str] = None
    description: str
    bookId: Optional[str] = None
    addedAt: str


class CreateResourceRequest(BaseModel):
    title: str = Field(..., min_length=1)
    category: ResourceCategory = "Reference Link"
    subject: str = "General"
    format: str = "Link"
    url: Optional[str] = None
    description: str = ""
    bookId: Optional[str] = None


class LibrarySnapshotSchema(BaseModel):
    books: List[LibraryBookSchema]
    notes: List[LibraryNoteSchema]
    resources: List[LearningResourceSchema]


def iso_str(dt: Optional[datetime]) -> str:
    return (dt or datetime.utcnow()).isoformat() + "Z"
