from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)

    company_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    job_title: Mapped[str] = mapped_column(String(255), nullable=False)

    # Cleaned job description text extracted by Playwright
    jd: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Source URL where the JD was found via browser history
    jd_url: Mapped[str | None] = mapped_column(String(2048), nullable=True)

    # applied | interviewing | rejected | offer | ghosted
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="applied", index=True)

    applied_date: Mapped[date | None] = mapped_column(Date, nullable=True, index=True)

    # Auto-updated whenever the AI processes a new email for this job
    updated_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Gmail message ID that first created this record
    source_email_id: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Short snippet from the triggering email — useful for debugging
    raw_email_snippet: Mapped[str | None] = mapped_column(Text, nullable=True)

    def __repr__(self) -> str:
        return f"<Job {self.company_name} — {self.job_title} [{self.status}]>"