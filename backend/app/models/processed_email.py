from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class ProcessedEmail(Base):
    """
    Idempotency table — every Gmail message ID that we've processed
    is recorded here so re-runs of the poller never double-process.
    """
    __tablename__ = "processed_emails"

    # Gmail's globally unique message ID is the primary key
    gmail_message_id: Mapped[str] = mapped_column(String(255), primary_key=True)

    # Which connected account this email came from
    gmail_account: Mapped[str] = mapped_column(String(255), nullable=False, index=True)

    processed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # What the AI classified this email as
    # job_application | rejection | interview | offer | not_job_related
    classification: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # FK to the job row this email created or updated — nullable for non-job emails
    job_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("jobs.id", ondelete="SET NULL"), nullable=True
    )

    def __repr__(self) -> str:
        return f"<ProcessedEmail msg={self.gmail_message_id} class={self.classification}>"