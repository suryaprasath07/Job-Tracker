# Import all models here so SQLAlchemy's metadata knows about them
# before init_db.py calls Base.metadata.create_all()
from app.models.base import Base
from app.models.gmail_account import GmailAccount
from app.models.job import Job
from app.models.processed_email import ProcessedEmail
 
__all__ = ["Base", "GmailAccount", "Job", "ProcessedEmail"]
 