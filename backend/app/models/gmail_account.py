from datetime import datetime, timezone

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class GmailAccount(Base):
    __tablename__ = "gmail_accounts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)

    # The Gmail address — one row per connected account
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False, index=True)

    # Fernet-encrypted OAuth tokens — never stored in plaintext
    access_token_enc: Mapped[str | None] = mapped_column(String, nullable=True)
    refresh_token_enc: Mapped[str | None] = mapped_column(String, nullable=True)

    # Token health — surfaced in the UI
    # ACTIVE | EXPIRED | REFRESH_FAILED
    token_status: Mapped[str] = mapped_column(String, default="ACTIVE", nullable=False)

    connected_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Updated every time we successfully refresh the token
    last_refreshed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    def __repr__(self) -> str:
        return f"<GmailAccount email={self.email} status={self.token_status}>"