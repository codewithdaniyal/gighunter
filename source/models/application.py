from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Optional
import uuid

class Platform(Enum):
    LINKEDIN = "LinkedIn"
    UPWORK = "Upwork"
    FIVERR = "Fiverr"
    INDEED = "Indeed"
    DIRECT = "Direct"
    OTHER = "Other"

class Status(Enum):
    APPLIED = "Applied"
    SCREENING = "Screening"
    INTERVIEW = "Interview"
    OFFER = "Offer"
    ACCEPTED = "Accepted"
    REJECTED = "Rejected"

@dataclass
class Application:
    """
    Represents a job application in the GigHunter system.
    """
    company: str
    position: str
    platform: Platform
    date_applied: datetime.date
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    currency: str = "USD"
    status: Status = Status.APPLIED
    follow_up_date: Optional[datetime.date] = None
    notes: Optional[str] = None
    url: Optional[str] = None
    created_at: datetime = field(default_factory=datetime.now)
    updated_at: datetime = field(default_factory=datetime.now)

    def to_dict(self) -> dict:
        """Converts the application instance to a dictionary for JSON serialization."""
        return {
            "id": self.id,
            "company": self.company,
            "position": self.position,
            "platform": self.platform.value,
            "salary_min": self.salary_min,
            "salary_max": self.salary_max,
            "currency": self.currency,
            "status": self.status.value,
            "date_applied": self.date_applied.isoformat(),
            "follow_up_date": self.follow_up_date.isoformat() if self.follow_up_date else None,
            "notes": self.notes,
            "url": self.url,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat()
        }

    @classmethod
    def from_dict(cls, data: dict) -> 'Application':
        """Creates an Application instance from a dictionary."""
        return cls(
            id=data["id"],
            company=data["company"],
            position=data["position"],
            platform=Platform(data["platform"]),
            salary_min=data.get("salary_min"),
            salary_max=data.get("salary_max"),
            currency=data.get("currency", "USD"),
            status=Status(data["status"]),
            date_applied=datetime.fromisoformat(data["date_applied"]).date(),
            follow_up_date=datetime.fromisoformat(data["follow_up_date"]).date() if data.get("follow_up_date") else None,
            notes=data.get("notes"),
            url=data.get("url"),
            created_at=datetime.fromisoformat(data["created_at"]),
            updated_at=datetime.fromisoformat(data["updated_at"])
        )
